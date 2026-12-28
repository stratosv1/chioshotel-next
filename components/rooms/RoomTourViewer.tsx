"use client";

import { useEffect, useRef, useState } from "react";
import type { TourLanguage } from "@/content/room-tour-covers";
import { roomTours, tourLabels, type TourMark, type TourScene } from "@/content/room-tours";

/**
 * 360° tour in a window over the page, for equirectangular (2:1) panoramas, e.g. Insta360 exports.
 * Dependency-free WebGL 2: one full-screen triangle, the fragment shader maps each pixel to
 * a viewing direction and samples the panorama. Loaded on demand via next/dynamic, so it
 * adds nothing to the page until a guest opens it.
 *
 * The guest turns the photo (drag, touch, arrow keys). There is no zoom, on purpose.
 * The window has a largest size, also on purpose: spread over a big screen the photo gets blurry.
 */

type RoomTourViewerProps = {
  roomId: string;
  language: TourLanguage;
  onClose: () => void;
  /** "always": the names of the things in view stay on screen. "touch": only the dots, a name opens when its dot is pointed at. */
  labels?: "always" | "touch";
};

type View = { yaw: number; pitch: number };

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
out vec2 vPos;
void main() { vPos = aPos; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vPos;
out vec4 outColor;
uniform sampler2D uPhoto;
uniform sampler2D uText;
uniform vec2 uScale;
uniform float uWide; // 0 = ordinary lens, 1 = Pannini
uniform float uLod;
uniform float uYaw;
uniform float uPitch;
uniform float uWallYaw;
uniform vec4 uWall; // x, y, width, height on the wall plane; width 0 = no text
const float PI = 3.14159265359;
void main() {
  vec2 p = vPos * uScale;
  float k = p.x * p.x / ((uWide + 1.0) * (uWide + 1.0));
  float cosLon = (sqrt(max(0.0, k * k * uWide * uWide - (k + 1.0) * (k * uWide * uWide - 1.0))) - k * uWide) / (k + 1.0);
  vec3 d = normalize(vec3(p * (uWide + cosLon) / (uWide + 1.0), cosLon));
  float c = cos(uPitch); float s = sin(uPitch);
  d = vec3(d.x, d.y * c + d.z * s, d.z * c - d.y * s);
  vec2 uv = vec2(fract((atan(d.x, d.z) + uYaw) / (2.0 * PI) + 0.5), 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI);
  outColor = vec4(textureLod(uPhoto, uv, uLod).rgb, 1.0);

  float turn = uYaw - uWallYaw;
  float depth = d.z * cos(turn) - d.x * sin(turn);
  float side = d.x * cos(turn) + d.z * sin(turn);
  vec2 onWall = (vec2(side, d.y) / max(depth, 0.001) - uWall.xy) / vec2(max(uWall.z, 0.001), -max(uWall.w, 0.001));
  float ink = texture(uText, onWall).a;
  if (uWall.z > 0.0 && depth > 0.05 && all(greaterThan(onWall, vec2(0.0))) && all(lessThan(onWall, vec2(1.0)))) {
    outColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.35, 0.25), ink * 0.93);
  }
}
`;

const RAD = Math.PI / 180;
const MAX_PITCH = 85;
const KEY_STEP = 6;
const AUTO_ROTATE_SPEED = 3.5; // degrees per second, until the guest takes over
const HINT_DURATION = 7000;
const TITLE_GAP = 16; // px kept free around the label in the corner

type Box = { left: number; top: number; right: number; bottom: number };
/** Where a name stands now: the place in LABEL_PLACES, and until when it stays hidden before it moves. */
type LabelState = { place: number; shown: boolean; wait: number; width: number };

/** End of the thin line, from its dot: right, down (px). The name stands on that end, away from the dot. Best first. */
const LABEL_PLACES = [
  [30, -34], [-30, -34], [52, -62], [-52, -62], [34, 52], [-34, 52], [80, -96], [-80, -96], [58, 84], [-58, 84],
] as const;
const LABEL_FADE = 160;
const LABEL_FONT = "room-tour-labels";
const labelFontFiles = [
  ["/fonts/sofia-sans-semi-condensed-greek.woff2", "U+0384-03CE"],
  ["/fonts/sofia-sans-semi-condensed-latin.woff2", "U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2026"],
  ["/fonts/sofia-sans-semi-condensed-latin-ext.woff2", "U+0100-0130,U+0132-0151,U+0154-017E,U+0218-021B"],
] as const;

function loadLabelFont() {
  if ([...document.fonts].some((face) => face.family.replace(/["']/g, "") === LABEL_FONT)) return;
  for (const [url, unicodeRange] of labelFontFiles) {
    document.fonts.add(new FontFace(LABEL_FONT, `url(${url}) format("woff2")`, { unicodeRange, weight: "500", display: "swap" }));
  }
}

const overlap = (a: Box, b: Box, gap: number) => a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap;

/** True when the line from (x, y) to its end passes over the box. */
function lineCrosses(x: number, y: number, [dx, dy]: readonly [number, number], box: Box) {
  for (let step = 0.2; step <= 1; step += 0.2) {
    const px = x + dx * step;
    const py = y + dy * step;
    if (px > box.left - 3 && px < box.right + 3 && py > box.top - 3 && py < box.bottom + 3) return true;
  }
  return false;
}

type Line = { x: number; y: number; end: readonly [number, number] };

function linesCross(a: Line, b: Line) {
  const cross = a.end[0] * b.end[1] - a.end[1] * b.end[0];
  if (Math.abs(cross) < 1e-6) return false;
  const x = b.x - a.x;
  const y = b.y - a.y;
  const onA = (x * b.end[1] - y * b.end[0]) / cross;
  const onB = (x * a.end[1] - y * a.end[0]) / cross;
  return onA >= 0 && onA <= 1.05 && onB >= 0 && onB <= 1.05;
}

// GFS Didot has no Turkish or Polish letters, so those two languages use a similar face.
const wallFonts = {
  didot: [
    ["/fonts/gfs-didot-greek.woff2", "U+0370-03FF,U+1F00-1FFF"],
    ["/fonts/gfs-didot-latin.woff2", "U+0000-00FF,U+2000-206F"],
  ],
  oldStandard: [
    ["/fonts/old-standard-latin.woff2", "U+0000-00FF,U+0131,U+2000-206F"],
    ["/fonts/old-standard-latin-ext.woff2", "U+0100-0130,U+0132-024F"],
  ],
} as const;

async function loadWallFont(language: TourLanguage, sample: string) {
  const name = language === "tr" || language === "pl" ? "oldStandard" : "didot";
  const family = `room-tour-${name}`;
  if (![...document.fonts].some((face) => face.family.replace(/["']/g, "") === family)) {
    for (const [url, unicodeRange] of wallFonts[name]) {
      document.fonts.add(new FontFace(family, `url(${url}) format("woff2")`, { unicodeRange }));
    }
  }
  await document.fonts.load(`80px "${family}"`, sample).catch(() => undefined);
  return family;
}

/** Big letters: every line stays whole and the longest one sets the size. */
function drawLargeWallText(title: string, lines: string[], family: string, ratio: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = Math.round(2048 * ratio);
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const fit = (texts: string[], largest: number) => {
    context.font = `100px "${family}", serif`;
    const size = Math.min(largest, (100 * 1960) / Math.max(...texts.map((text) => context.measureText(text).width)));
    context.font = `${size}px "${family}", serif`;
    return size;
  };

  const titleSize = fit([title], 340);
  context.fillText(title, 30, titleSize);
  const rule = titleSize * 1.42;
  context.fillRect(34, rule, 420, 11);
  const size = fit(lines, 250);
  const step = Math.min(size * 1.32, (canvas.height - rule - size * 0.6) / lines.length);
  lines.forEach((line, index) => context.fillText(line, 30, rule + step * (index + 1) + size * 0.1));
  return canvas;
}

function drawWallText(title: string, paragraphs: string[], family: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1536;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const wrap = (text: string) => {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && context.measureText(next).width > 1960) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return [...lines, line];
  };

  context.font = `168px "${family}", serif`;
  context.fillText(title, 30, 170);
  context.fillRect(34, 285, 240, 5);
  context.font = `85px "${family}", serif`;
  let y = 410;
  for (const paragraph of paragraphs) {
    for (const line of wrap(paragraph)) {
      context.fillText(line, 30, y);
      y += 112;
    }
    y += 48;
  }
  return canvas;
}

function sceneFov(scene: TourScene, width: number, height: number) {
  return (height > width && scene.fovTall) || scene.fov;
}

/** First view of a scene, framed for the shape of the window. */
function startView(scene: TourScene, canvas: HTMLCanvasElement | null) {
  return (canvas && canvas.clientHeight > canvas.clientWidth && scene.startTall) || scene.start;
}

/** Half of the longest screen side, on the projection plane. */
function halfExtent(scene: TourScene, width: number, height: number) {
  const angle = (sceneFov(scene, width, height) * RAD) / 2;
  const wide = scene.wide ?? 0;
  return height > width ? Math.tan(angle) : ((wide + 1) * Math.sin(angle)) / (wide + Math.cos(angle));
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]] as const) {
    const shader = gl.createShader(type);
    if (!shader || !program) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  if (!program) return null;
  gl.bindAttribLocation(program, 0, "aPos");
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function fitToTexture(image: HTMLImageElement, maxSize: number): HTMLImageElement | HTMLCanvasElement {
  if (image.naturalWidth <= maxSize) return image;
  const canvas = document.createElement("canvas");
  canvas.width = maxSize;
  canvas.height = Math.floor((image.naturalHeight * maxSize) / image.naturalWidth);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export default function RoomTourViewer({ roomId: firstRoomId, language, onClose, labels = "always" }: RoomTourViewerProps) {
  const [roomId, setRoomId] = useState(firstRoomId);
  const tour = roomTours[roomId];
  const text = tourLabels[language];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const markRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelStates = useRef<LabelState[]>([]);
  const viewRef = useRef<View>({ ...tour.scenes[tour.first].start });
  const closeTimer = useRef(0);
  const pointerKind = useRef("");
  const holdRef = useRef(false);

  const [sceneId, setSceneId] = useState(tour.first);
  const [status, setStatus] = useState<"loading" | "ready" | "unsupported">("loading");
  const [openMark, setOpenMark] = useState<number | null>(null);
  const openMarkRef = useRef<number | null>(null);
  const labelsRef = useRef(labels);
  const [touched, setTouched] = useState(false);
  const touchedRef = useRef(false);
  const [mouse, setMouse] = useState(false);

  const scene: TourScene = tour.scenes[sceneId];

  // The photo stands still while the guest is on a mark, so that its name can be read.
  useEffect(() => {
    holdRef.current = openMark !== null;
    openMarkRef.current = openMark;
    labelsRef.current = labels;
  }, [openMark, labels]);

  function takeOver() {
    if (touchedRef.current) return;
    touchedRef.current = true;
    setTouched(true);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const firstTour = roomTours[firstRoomId];
    Object.assign(viewRef.current, startView(firstTour.scenes[firstTour.first], canvasRef.current));
    canvasRef.current?.focus({ preventScroll: true });
    loadLabelFont();
    setMouse(window.matchMedia("(pointer: fine)").matches);
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`; // the page behind must not shift
    return () => {
      Object.assign(document.body.style, { overflow, paddingRight });
      window.clearTimeout(closeTimer.current);
    };
  }, [firstRoomId]);

  // A name on two lines keeps its full width in CSS: narrow it to its longest line, so that the line under it fits.
  useEffect(() => {
    if (status !== "ready") return;
    const fit = () => {
      for (const element of markRefs.current) {
        const card = element?.querySelector<HTMLElement>("[data-card]");
        if (!card) continue;
        card.style.width = "";
        const range = document.createRange();
        const widths = [...card.children].map((line) => {
          range.selectNodeContents(line);
          return range.getBoundingClientRect().width;
        });
        const { paddingLeft, paddingRight } = getComputedStyle(card);
        card.style.width = `${Math.ceil(Math.max(...widths) + parseFloat(paddingLeft) + parseFloat(paddingRight)) + 1}px`;
      }
    };
    let current = true;
    fit();
    void document.fonts.ready.then(() => { if (current) fit(); });
    window.addEventListener("resize", fit);
    return () => {
      current = false;
      window.removeEventListener("resize", fit);
    };
  }, [status, sceneId, roomId, language]);

  const [hintOver, setHintOver] = useState(false);
  useEffect(() => {
    if (status !== "ready") return;
    const timer = window.setTimeout(() => setHintOver(true), HINT_DURATION);
    return () => window.clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    const program = gl && !gl.isContextLost() ? createProgram(gl) : null;
    if (!gl || !program) {
      setStatus("unsupported");
      return;
    }

    let disposed = false;
    let ready = false;
    let frame = 0;
    let lastTime = 0;
    labelStates.current = [];
    const view = viewRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uScale = uniform("uScale");
    const uYaw = uniform("uYaw");
    const uPitch = uniform("uPitch");
    const uLod = uniform("uLod");
    gl.uniform1f(uniform("uWide"), scene.wide ?? 0);
    let photoWidth = 0;
    const uWall = uniform("uWall");
    gl.uniform1i(uniform("uPhoto"), 0);
    gl.uniform1i(uniform("uText"), 1);
    gl.uniform4f(uWall, 0, 0, 0, 0);

    const photoTexture = gl.createTexture();
    const textTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.generateMipmap(gl.TEXTURE_2D);

    /** Where a direction (right, up and ahead of `yaw`) falls on the screen, or null when it is behind. */
    function project(yaw: number, right: number, up: number, ahead: number, width: number, height: number) {
      const focal = Math.max(width, height) / 2 / halfExtent(scene, width, height);
      const wide = scene.wide ?? 0;
      const cosPitch = Math.cos(view.pitch * RAD);
      const sinPitch = Math.sin(view.pitch * RAD);
      const a = (yaw - view.yaw) * RAD;
      const length = Math.hypot(right, up, ahead);
      const dx = (ahead * Math.sin(a) + right * Math.cos(a)) / length;
      const dy = up / length;
      const dz = (ahead * Math.cos(a) - right * Math.sin(a)) / length;
      const depth = dy * sinPitch + dz * cosPitch;
      if (depth <= 0.15) return null;
      const flat = Math.hypot(dx, depth);
      const spread = (wide + 1) / (wide + depth / flat);
      return {
        x: width / 2 + (dx / flat) * spread * focal,
        y: height / 2 - ((dy * cosPitch - dz * sinPitch) / flat) * spread * focal,
      };
    }

    /** Screen box around the text on the wall, which the names leave free. */
    function wallBox(width: number, height: number): Box | null {
      const wall = scene.wall;
      if (!wall) return null;
      const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
      for (let i = 0; i < 36; i++) {
        const point = project(wall.yaw, wall.x + (wall.width * (i % 6)) / 5, wall.y - (wall.height * Math.floor(i / 6)) / 5, 1, width, height);
        if (!point || point.x < -50 || point.x > width + 50 || point.y < -50 || point.y > height + 50) continue;
        box.left = Math.min(box.left, point.x);
        box.right = Math.max(box.right, point.x);
        box.top = Math.min(box.top, point.y);
        box.bottom = Math.max(box.bottom, point.y);
      }
      return box.left < box.right ? box : null;
    }

    function placeMarks(width: number, height: number, time: number) {
      const points = scene.marks.map((mark) => {
        const point = ready ? project(mark.yaw, 0, Math.sin(mark.pitch * RAD), Math.cos(mark.pitch * RAD), width, height) : null;
        return point !== null && point.x > 0 && point.x < width && point.y > 0 && point.y < height ? point : null;
      });
      const cards = scene.marks.map((_, index) => markRefs.current[index]?.querySelector<HTMLElement>("[data-card]"));
      const sizes = cards.map((card) => ({ width: card?.offsetWidth ?? 0, height: card?.offsetHeight ?? 0 }));

      const open = openMarkRef.current;
      const wall = wallBox(width, height);
      const taken: Box[] = [{ left: width - 68, top: 0, right: width, bottom: 64 }]; // close button
      const corner = titleRef.current ?? backRef.current;
      if (corner && corner.style.opacity !== "0") {
        taken.push({ left: 0, top: 0, right: corner.offsetLeft + corner.offsetWidth, bottom: corner.offsetTop + corner.offsetHeight });
      }
      const lines: Line[] = [];

      const boxAt = (index: number, place: number): Box => {
        const point = points[index] ?? { x: 0, y: 0 };
        const [dx, dy] = LABEL_PLACES[place];
        const left = dx > 0 ? point.x + dx : point.x + dx - sizes[index].width;
        return { left, top: point.y + dy - sizes[index].height, right: left + sizes[index].width, bottom: point.y + dy };
      };
      const inside = (box: Box) => box.left > 6 && box.right < width - 6 && box.top > 6 && box.bottom < height - 6;
      const free = (index: number, place: number, gap: number, overWall = false) => {
        const box = boxAt(index, place);
        const point = points[index];
        if (!point || !sizes[index].width || !inside(box)) return false;
        if (taken.some((other) => overlap(box, other, gap) || lineCrosses(point.x, point.y, LABEL_PLACES[place], other))) return false;
        const own: Line = { ...point, end: LABEL_PLACES[place] };
        if (lines.some((line) => lineCrosses(line.x, line.y, line.end, box) || linesCross(line, own))) return false;
        if (wall && !overWall && overlap(box, wall, 0)) return false;
        return !points.some((other, i) => {
          if (!other || i === index) return false;
          const dot = { left: other.x, top: other.y, right: other.x, bottom: other.y };
          const size = scene.marks[i].goTo || scene.marks[i].goToRoom ? 16 : 6;
          return overlap(box, dot, 8 + gap / 2) || lineCrosses(point.x, point.y, own.end, { left: other.x - size, top: other.y - size, right: other.x + size, bottom: other.y + size });
        });
      };

      // The mark in use comes first, then the ways to other spaces, then the rest.
      const rank = (index: number) => (index === open ? 0 : scene.marks[index].goToRoom || scene.marks[index].goTo ? 1 : 2);
      const order = scene.marks.map((_, index) => index).sort((a, b) => rank(a) - rank(b) || a - b);

      for (const index of order) {
        const element = markRefs.current[index];
        const card = cards[index];
        const point = points[index];
        if (!element || !card) continue;
        element.style.visibility = point ? "visible" : "hidden";
        const state = (labelStates.current[index] ??= { place: -1, shown: false, wait: 0, width: 0 });
        if (!point) {
          Object.assign(state, { place: -1, shown: false });
          element.dataset.label = "";
          continue;
        }
        element.style.transform = `translate(${point.x.toFixed(1)}px,${point.y.toFixed(1)}px)`;

        let place = -1;
        if (index === open || labelsRef.current === "always" || scene.marks[index].goToRoom) {
          // A name keeps its place as long as it can, so that it does not jump about while the photo turns.
          const room = Boolean(scene.marks[index].goToRoom);
          if (state.place >= 0 && free(index, state.place, 2, room)) place = state.place;
          else place = LABEL_PLACES.findIndex((_, i) => free(index, i, 8));
          if (place < 0 && room) place = [4, 5, 0, 1].find((i) => free(index, i, 4, true)) ?? -1;
          if (place < 0 && index === open) place = Math.max(LABEL_PLACES.findIndex((_, i) => inside(boxAt(index, i))), 0);
        }
        if (place !== state.place) {
          if (state.shown) {
            state.shown = false;
            state.wait = time + LABEL_FADE;
          }
          if (time >= state.wait) state.place = place;
        }
        if (state.place >= 0 && state.place === place) {
          if (!state.shown || state.width !== sizes[index].width) {
            state.shown = true;
            state.width = sizes[index].width;
            const [dx, dy] = LABEL_PLACES[place];
            const length = Math.hypot(dx, dy);
            const start = (scene.marks[index].goTo || scene.marks[index].goToRoom ? 9 : 6) / length;
            const path = `M${(dx * start).toFixed(1)} ${(dy * start).toFixed(1)}L${dx} ${dy}h${dx > 0 ? sizes[index].width : -sizes[index].width}`;
            element.querySelectorAll("[data-line]").forEach((line) => line.setAttribute("d", path));
            card.style.transform = `translate(${dx}px,${dy}px) translate(${dx > 0 ? "0" : "-100%"},-100%)`;
          }
          taken.push(boxAt(index, place));
          lines.push({ x: point.x, y: point.y, end: LABEL_PLACES[place] });
        }
        element.dataset.label = state.shown ? "on" : "";
      }
    }

    /** The label in the corner steps aside while the text on the wall passes under it. */
    function placeTitle(width: number, height: number) {
      const element = titleRef.current;
      if (!element) return;
      const wall = scene.wall;
      const right = element.offsetLeft + element.offsetWidth + TITLE_GAP;
      const bottom = element.offsetTop + element.offsetHeight + TITLE_GAP;
      let covered = false;
      for (let i = 0; wall && i < 144 && !covered; i++) {
        const point = project(wall.yaw, wall.x + (wall.width * (i % 12)) / 11, wall.y - (wall.height * Math.floor(i / 12)) / 11, 1, width, height);
        covered = point !== null && point.x > 0 && point.x < right && point.y > 0 && point.y < bottom;
      }
      element.style.opacity = covered ? "0" : "1";
    }

    function draw(time: number) {
      if (disposed || !gl || !canvas) return;
      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0;
      lastTime = time;
      if (ready && !touchedRef.current && !holdRef.current && !reducedMotion) view.yaw += AUTO_ROTATE_SPEED * delta;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (ready) {
        const half = halfExtent(scene, width, height);
        const longest = Math.max(width, height);
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uScale, (half * width) / longest, (half * height) / longest);
        // Smaller copy of the photo when it has more detail than the screen, so that fine lines do not flicker.
        gl.uniform1f(uLod, Math.max(0, Math.log2((photoWidth / (2 * Math.PI)) / (longest / 2 / half)) - 0.4));
        gl.uniform1f(uYaw, view.yaw * RAD);
        gl.uniform1f(uPitch, view.pitch * RAD);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      placeMarks(canvas.clientWidth, canvas.clientHeight, time);
      placeTitle(canvas.clientWidth, canvas.clientHeight);
      frame = requestAnimationFrame(draw);
    }

    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (disposed) return;
      const photo = fitToTexture(image, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
      photoWidth = photo.width;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, photoTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      ready = true;
      setStatus("ready");
      if (sceneId !== tour.first) backRef.current?.focus({ preventScroll: true });
    };
    image.onerror = () => {
      if (!disposed) setStatus("unsupported");
    };
    image.src = Math.max(window.innerWidth, window.innerHeight) < 1000 ? scene.srcSmall : scene.src;

    const wall = scene.wall;
    if (wall) {
      const title = wall.title[language];
      const paragraphs = wall.text[language];
      void loadWallFont(language, `${title} ${paragraphs.join(" ")}`).then((family) => {
        if (disposed) return;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wall.large ? drawLargeWallText(title, paragraphs, family, wall.height / wall.width) : drawWallText(title, paragraphs, family));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.uniform1f(uniform("uWallYaw"), wall.yaw * RAD);
        gl.uniform4f(uWall, wall.x, wall.y, wall.width, wall.height);
      });
    }

    frame = requestAnimationFrame(draw);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      image.onload = null;
      image.onerror = null;
      // Free GPU resources but keep the context: the next scene uses the same canvas.
      gl.deleteTexture(photoTexture);
      gl.deleteTexture(textTexture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [scene, sceneId, language, tour.first]);

  function look(yaw: number, pitch: number) {
    takeOver();
    const view = viewRef.current;
    view.yaw += yaw;
    view.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, view.pitch + pitch));
  }

  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);

  function onPointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    takeOver();
    setOpenMark(null);
    if (dragRef.current) return; // a second finger does nothing: no zoom
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function onPointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const canvas = event.currentTarget;
    const degrees = sceneFov(scene, canvas.clientWidth, canvas.clientHeight) / Math.max(canvas.clientWidth, canvas.clientHeight);
    look((drag.x - event.clientX) * degrees, (event.clientY - drag.y) * degrees);
    drag.x = event.clientX;
    drag.y = event.clientY;
  }

  function onPointerEnd(event: React.PointerEvent<HTMLCanvasElement>) {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLCanvasElement>) {
    const step = { ArrowLeft: [-KEY_STEP, 0], ArrowRight: [KEY_STEP, 0], ArrowUp: [0, KEY_STEP], ArrowDown: [0, -KEY_STEP] }[event.key];
    if (!step) return;
    event.preventDefault();
    look(step[0], step[1]);
  }

  function goTo(target: string) {
    takeOver();
    window.clearTimeout(closeTimer.current);
    const next = tour.scenes[target];
    Object.assign(viewRef.current, next.back ?? startView(next, canvasRef.current));
    setOpenMark(null);
    setStatus("loading");
    setSceneId(target);
  }

  function goToRoom(target: string) {
    takeOver();
    window.clearTimeout(closeTimer.current);
    const next = roomTours[target];
    Object.assign(viewRef.current, startView(next.scenes[next.first], canvasRef.current));
    setOpenMark(null);
    setStatus("loading");
    setRoomId(target);
    setSceneId(next.first);
    canvasRef.current?.focus({ preventScroll: true });
  }

  function showMark(index: number) {
    window.clearTimeout(closeTimer.current);
    setOpenMark(index);
  }

  function enter(mark: TourMark) {
    if (mark.goToRoom) goToRoom(mark.goToRoom);
    else if (mark.goTo) goTo(mark.goTo);
  }

  // A mark that leads somewhere opens at once when its name is already on screen, so guests know where they are going.
  function onMarkClick(mark: TourMark, index: number) {
    const kind = pointerKind.current;
    pointerKind.current = "";
    if ((mark.goTo || mark.goToRoom) && (kind === "mouse" || labelStates.current[index]?.shown)) enter(mark);
    else if (kind !== "mouse" && openMark === index) setOpenMark(null);
    else showMark(index);
  }

  const title = `${tour.scenes[tour.first].wall?.title[language] ?? ""} · 360°`;
  const showHint = status === "ready" && !touched && !hintOver;

  return (
    <dialog
      ref={dialogRef}
      lang={language}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onCancel={(event) => {
        event.preventDefault();
        if (openMark !== null) setOpenMark(null);
        else onClose();
      }}
      className="fixed inset-0 m-auto h-[min(560px,calc(100dvh-2rem))] max-h-none w-[calc(100vw-1.5rem)] max-w-none overflow-hidden rounded-2xl bg-[#1c1611] p-0 text-white shadow-2xl backdrop:bg-black/70 sm:aspect-[16/10] sm:h-auto sm:w-[min(1100px,calc(100vw-3rem),calc((100dvh-3rem)*1.6))]"
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label={`${title}. ${text.hint}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        className="block h-full w-full cursor-grab touch-none select-none bg-[#1c1611] outline-none active:cursor-grabbing focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-400"
      />
      {scene.wall ? <p className="sr-only">{scene.wall.title[language]}. {scene.wall.text[language].join(" ")}</p> : null}

      <div className={`pointer-events-none absolute inset-0 overflow-hidden ${status === "ready" ? "" : "hidden"}`}>
        {scene.marks.map((mark, index) => {
          const leads = Boolean(mark.goTo || mark.goToRoom);
          const markTitle = mark.title[language];
          const cardClass = "invisible absolute left-0 top-0 block w-max max-w-[180px] bg-[#1c1611]/60 px-2 pb-1 pt-[5px] text-left text-white opacity-0 transition-[opacity,visibility] duration-150 group-data-[label=on]:visible group-data-[label=on]:opacity-100 motion-reduce:transition-none sm:max-w-[290px]";
          const name = (
            <>
              <span className="block text-balance text-[15px] font-medium uppercase leading-[1.15] tracking-[0.05em] sm:text-[17px]">{markTitle}</span>
              {mark.text ? <span className="mt-0.5 block text-[14px] font-medium leading-tight tracking-[0.02em] text-white/90">{mark.text[language]}</span> : null}
            </>
          );
          return (
            <div
              key={`${roomId}-${sceneId}-${index}`}
              ref={(element) => { markRefs.current[index] = element; }}
              className={`group invisible absolute left-0 top-0 h-0 w-0 ${openMark === index ? "z-10" : ""}`}
              style={{ fontFamily: `"${LABEL_FONT}", "Arial Narrow", Arial, sans-serif` }}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") showMark(index); }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "mouse") return;
                window.clearTimeout(closeTimer.current);
                closeTimer.current = window.setTimeout(() => setOpenMark(null), 180);
              }}
            >
              <svg aria-hidden="true" className="absolute left-0 top-0 h-px w-px overflow-visible fill-none opacity-0 transition-opacity duration-150 group-data-[label=on]:opacity-100 motion-reduce:transition-none">
                <path data-line="" className="stroke-[#1c1611]/40" strokeWidth="3.4" />
                <path data-line="" className="stroke-white" strokeWidth="1.3" />
              </svg>
              {leads ? (
                <button type="button" data-card="" tabIndex={-1} onPointerDown={takeOver} onClick={() => enter(mark)} className={`${cardClass} pointer-events-auto cursor-pointer touch-manipulation hover:bg-[#1c1611]/80`}>{name}</button>
              ) : (
                <div data-card="" className={cardClass}>{name}</div>
              )}
              <button
                type="button"
                aria-label={leads ? [markTitle, mark.text?.[language]].filter(Boolean).join(". ") : `${text.info}: ${markTitle}`}
                onPointerDown={(event) => { pointerKind.current = event.pointerType; takeOver(); }}
                onClick={() => onMarkClick(mark, index)}
                className="pointer-events-auto absolute -left-[22px] -top-[22px] flex h-11 w-11 touch-manipulation items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {leads ? (
                  <>
                    {mark.goTo === tour.first ? null : <span aria-hidden="true" className="absolute h-9 w-9 animate-ping rounded-full border-2 border-white [animation-duration:2.2s] motion-reduce:hidden" />}
                    <span aria-hidden="true" className="absolute h-[38px] w-[38px] rounded-full border border-white/70 shadow-[0_0_0_1px_rgba(28,22,17,0.3),inset_0_0_0_1px_rgba(28,22,17,0.3)]" />
                    <span aria-hidden="true" className="absolute h-[26px] w-[26px] rounded-full border-[1.5px] border-white shadow-[0_0_0_1px_rgba(28,22,17,0.35),inset_0_0_0_1px_rgba(28,22,17,0.35)]" />
                    <span aria-hidden="true" className="relative h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_0_1px_rgba(28,22,17,0.5),0_0_8px_rgba(255,255,255,0.8)]" />
                  </>
                ) : (
                  <span aria-hidden="true" className="relative h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_1.5px_rgba(28,22,17,0.55),0_0_0_4px_rgba(255,255,255,0.3)]" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 motion-reduce:transition-none ${showHint ? "opacity-100" : "opacity-0"}`}
      >
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#1c1611]/75 px-7 py-5 text-center">
          <span className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
            {mouse ? (
              <svg viewBox="0 0 24 24" className="h-11 w-11 fill-none stroke-white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="6" /><path d="M12 2.5v7M6 9.5h12" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-11 w-11 fill-none stroke-white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11.5V4.75a1.75 1.75 0 0 1 3.5 0V10M12.5 10V8.75a1.75 1.75 0 0 1 3.5 0V11M16 11v-.75a1.75 1.75 0 0 1 3.5 0V15a6.5 6.5 0 0 1-6.5 6.5h-.8a6 6 0 0 1-4.6-2.15L4.4 15.5a1.7 1.7 0 0 1 2.5-2.3L9 15.2v-3.7" /></svg>
            )}
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
          </span>
          <span className="max-w-[230px] text-base font-semibold leading-snug">{mouse ? text.hintMouse : text.hint}</span>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4">
        {sceneId === tour.first ? (
          <p ref={titleRef} className="rounded-full bg-[#2b211a]/85 px-4 py-2 text-sm font-semibold transition-opacity duration-200 motion-reduce:transition-none">{title}</p>
        ) : (
          <button
            ref={backRef}
            type="button"
            onClick={() => goTo(tour.first)}
            className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-white/95 px-4 text-sm font-semibold text-[#2f261f] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
            {text.back}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="pointer-events-auto flex h-11 w-11 flex-none items-center justify-center rounded-full bg-white/95 text-[#2f261f] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400"
          aria-label={text.close}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>

      {status === "loading" ? (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#1c1611] text-sm font-bold text-white/85" role="status">{text.loading}</p>
      ) : null}
      {status === "unsupported" ? (
        <p className="absolute inset-0 flex items-center justify-center bg-[#1c1611] px-8 text-center text-sm font-bold text-white/85" role="alert">{text.unsupported}</p>
      ) : null}
    </dialog>
  );
}
