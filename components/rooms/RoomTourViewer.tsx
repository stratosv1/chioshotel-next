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

export default function RoomTourViewer({ roomId: firstRoomId, language, onClose }: RoomTourViewerProps) {
  const [roomId, setRoomId] = useState(firstRoomId);
  const tour = roomTours[roomId];
  const text = tourLabels[language];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const markRefs = useRef<(HTMLDivElement | null)[]>([]);
  const markPoints = useRef<({ x: number; y: number } | null)[]>([]);
  const viewRef = useRef<View>({ ...tour.scenes[tour.first].start });
  const closeTimer = useRef(0);
  const pointerKind = useRef("");
  const holdRef = useRef(false);

  const [sceneId, setSceneId] = useState(tour.first);
  const [status, setStatus] = useState<"loading" | "ready" | "unsupported">("loading");
  const [openMark, setOpenMark] = useState<{ index: number; left: boolean } | null>(null);
  const [touched, setTouched] = useState(false);
  const touchedRef = useRef(false);
  const [mouse, setMouse] = useState(false);

  const scene: TourScene = tour.scenes[sceneId];

  // The photo stands still while a box is open, so that it can be read.
  useEffect(() => {
    holdRef.current = openMark !== null;
  }, [openMark]);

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

    function placeMarks(width: number, height: number) {
      scene.marks.forEach((mark, index) => {
        const element = markRefs.current[index];
        if (!element) return;
        const point = ready ? project(mark.yaw, 0, Math.sin(mark.pitch * RAD), Math.cos(mark.pitch * RAD), width, height) : null;
        const visible = point !== null && point.x > 0 && point.x < width && point.y > 0 && point.y < height;
        element.style.visibility = visible ? "visible" : "hidden";
        markPoints.current[index] = visible ? point : null;
        if (visible) element.style.transform = `translate(${point.x.toFixed(1)}px,${point.y.toFixed(1)}px)`;
      });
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

      const ratio = Math.min(window.devicePixelRatio || 1, 3);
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
      placeMarks(canvas.clientWidth, canvas.clientHeight);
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
    // Phones get the full photo too, unless their GPU cannot hold it.
    image.src = (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) >= 6080 ? scene.src : scene.srcSmall;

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

  // The box opens to the side where it fits and covers no other mark.
  function showMark(index: number) {
    window.clearTimeout(closeTimer.current);
    if (openMark?.index === index) return;
    const point = markPoints.current[index];
    const width = canvasRef.current?.clientWidth ?? 0;
    const cardWidth = markRefs.current[index]?.querySelector<HTMLElement>("[data-card]")?.offsetWidth ?? 0;
    const cost = (left: boolean) => {
      if (!point) return 0;
      const from = left ? point.x - cardWidth : point.x;
      const to = from + cardWidth;
      const covered = markPoints.current.filter((other, i) => other && i !== index && i < scene.marks.length && other.x > from - 10 && other.x < to + 10 && Math.abs(other.y - point.y) < 32).length;
      return Math.max(0, 8 - from, to - width + 8) * 50 + covered * 100;
    };
    setOpenMark({ index, left: cost(true) < cost(false) });
  }

  function onMarkClick(mark: TourMark, index: number) {
    const kind = pointerKind.current;
    pointerKind.current = "";
    if (kind === "mouse") {
      if (mark.goTo) goTo(mark.goTo);
      else showMark(index);
    } else if (openMark?.index === index) setOpenMark(null);
    else showMark(index);
  }

  const title = `${tour.scenes[tour.first].wall?.title[language] ?? ""} · 360°`;
  const showHint = status === "ready" && !touched && !hintOver;

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onCancel={(event) => {
        event.preventDefault();
        if (openMark) setOpenMark(null);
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
          if (mark.goToRoom) {
            const target = mark.goToRoom;
            return (
              <div key={`${roomId}-${sceneId}-${index}`} ref={(element) => { markRefs.current[index] = element; }} className="invisible absolute left-0 top-0 h-0 w-0">
                <button
                  type="button"
                  onClick={() => goToRoom(target)}
                  className="pointer-events-auto absolute flex w-max max-w-[230px] -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center gap-2.5 rounded-2xl bg-[#2b211a]/90 px-4 py-2.5 text-left text-sm font-semibold leading-snug text-white shadow-lg transition hover:bg-[#2b211a] focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400 sm:max-w-[330px]"
                >
                  {mark.title[language]}
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 flex-none fill-none stroke-amber-300" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
                </button>
              </div>
            );
          }
          const open = openMark?.index === index;
          const left = open && openMark.left;
          const markTitle = mark.title[language];
          const box = (
            <>
              <b className="block text-[15px] font-semibold">{markTitle}</b>
              {mark.text ? <span className={mark.goTo ? "text-amber-300 underline underline-offset-4" : ""}>{mark.text[language]}</span> : null}
            </>
          );
          const boxClass = "block w-max max-w-[158px] rounded-md bg-[#2b211a]/90 px-3.5 py-2 text-left text-sm leading-tight text-white sm:max-w-none sm:whitespace-nowrap";
          return (
            <div
              key={`${roomId}-${sceneId}-${index}`}
              ref={(element) => { markRefs.current[index] = element; }}
              className={`invisible absolute left-0 top-0 h-0 w-0 ${open ? "z-10" : ""}`}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") showMark(index); }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "mouse") return;
                window.clearTimeout(closeTimer.current);
                closeTimer.current = window.setTimeout(() => setOpenMark(null), 180);
              }}
            >
              <button
                type="button"
                aria-label={`${text.info}: ${markTitle}`}
                aria-expanded={open}
                onPointerDown={(event) => { pointerKind.current = event.pointerType; takeOver(); }}
                onClick={() => onMarkClick(mark, index)}
                className="pointer-events-auto absolute z-10 -left-[22px] -top-[22px] flex h-11 w-11 touch-manipulation items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {mark.goTo && mark.goTo !== tour.first ? (
                  <>
                    <span aria-hidden="true" className="absolute h-7 w-7 animate-ping rounded-full bg-[#f0a04b]/80 motion-reduce:animate-none" />
                    <span aria-hidden="true" className="relative h-[22px] w-[22px] rounded-full bg-[#f0a04b] shadow-[0_0_0_2.5px_#fff,0_0_0_4px_rgba(43,33,26,0.4)]" />
                  </>
                ) : (
                  <span aria-hidden="true" className={`relative h-3.5 w-3.5 rounded-full shadow-[0_0_0_1.5px_rgba(43,33,26,0.6),0_0_0_5px_rgba(255,255,255,0.35)] ${mark.goTo ? "bg-[#f0a04b]" : "bg-white"}`} />
                )}
              </button>
              <div
                data-card=""
                className={`absolute top-0 flex -translate-y-1/2 items-center transition-opacity duration-150 motion-reduce:transition-none ${left ? "right-0 flex-row-reverse pr-3.5" : "left-0 pl-3.5"} ${open ? "opacity-100" : "invisible opacity-0"} ${open && mark.goTo ? "pointer-events-auto" : ""}`}
              >
                <svg aria-hidden="true" viewBox="0 0 38 14" className={`h-3.5 w-[38px] flex-none fill-none stroke-white drop-shadow-[0_0_1.5px_#2b211a] ${left ? "-scale-x-100" : ""}`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M37 7H2M7 2L2 7l5 5" /></svg>
                {mark.goTo ? <button type="button" onClick={() => goTo(mark.goTo as string)} className={`${boxClass} cursor-pointer hover:bg-[#2b211a]`}>{box}</button> : <div className={boxClass}>{box}</div>}
              </div>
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
