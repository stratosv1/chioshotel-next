import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import de from "@/content/chios-map/i18n/de.json";
import es from "@/content/chios-map/i18n/es.json";
import fr from "@/content/chios-map/i18n/fr.json";
import it from "@/content/chios-map/i18n/it.json";
import tr from "@/content/chios-map/i18n/tr.json";
import { chiosMapPaths, type ChiosMapLocale } from "@/content/chios-map/launch";
import elText from "@/content/chios-map/places-el.json";
import places from "@/content/chios-map/places-mail.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * "Send my day to my email" for the Chios map (all languages).
 * The email is built only from our own place data: the visitor sends place ids and times,
 * never free text or HTML, so this cannot be used to mail arbitrary content.
 */

type Place = { id: string; kind: string; name: string; area?: string; gname?: string; lat: number; lng: number; rating?: number; img?: boolean };
const PLACES = places as Record<string, Place>;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 3;
const MAX_STOPS = 20;
const EMAIL_PATTERN = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const ACTS = new Set(["swim", "walk", "visit", "eat", "drinks"]);
const HOUSE_Q = "Voulamandis House, Chios";

type Lang = ChiosMapLocale;
type Names = Record<string, { name?: string }>;
const NAMES: Partial<Record<Lang, Names>> = {
  el: elText.places as Names,
  fr: fr.places as Names,
  de: de.places as Names,
  it: it.places as Names,
  es: es.places as Names,
  tr: tr.places as Names,
};

/** Email text of the languages kept in content/chios-map/i18n/<lang>.json. */
function textFrom({ mail: m, duration: d }: typeof fr) {
  const fill = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));

  return {
    ...m,
    kinds: m.kinds as Record<string, string>,
    acts: m.acts as Record<string, string>,
    dur: (min: number) =>
      min < 60 ? `${min}${d.min}` : `${Math.floor(min / 60)}${min < 120 ? d.h1 : d.h}${min % 60 ? `${d.sep}${min % 60}${d.after}` : ""}`,
    num: (n: string) => n.replace(".", ","),
    morning: (to: number) => fill(m.morning, { a: 1, b: to }),
    afternoon: (from: number, to: number) => fill(m.afternoon, { a: from, b: to }),
    intro: (start: string, n: number, drive: string, km: number) =>
      fill(m.intro, { start, n, stops: n === 1 ? m.stop1 : m.stopN, drive, km }),
    textLeave: (start: string) => fill(m.textLeave, { t: start }),
    textHome: (time: string) => fill(m.textHome, { t: time }),
  };
}

/** Every sentence of the email, per language. */
const TEXT = {
  en: {
    kinds: { beach: "Beach", village: "Village", taverna: "Taverna", museum: "Museum", sight: "Sight", bar: "Drinks" } as Record<string, string>,
    acts: { swim: "swim", walk: "walk", visit: "visit", eat: "eat", drinks: "drinks" } as Record<string, string>,
    dur: (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`),
    num: (n: string) => n,
    km: "km",
    drive: "drive",
    map: "map",
    openDay: "Open my day in Google Maps",
    morning: (to: number) => `Morning route (stops 1–${to})`,
    afternoon: (from: number, to: number) => `Afternoon route (stops ${from}–${to})`,
    place: "Voulamandis House · Kampos, Chios",
    title: "Your wonderful day on Chios",
    intro: (start: string, n: number, drive: string, km: number) =>
      `Here is the day you planned on our map. Leave at <b>${start}</b> · ${n} ${n === 1 ? "stop" : "stops"} · ${drive} driving · ${km} km round trip.`,
    phone: "On your phone the button opens the Google Maps app with all your stops, starting and ending at our gate in Kampos.",
    leave: "Leave Voulamandis House after breakfast",
    home: "Back home in Kampos",
    sea: ["The sea changes from day to day. On the morning you go, check the live sea and wind on our ", "beach pages", "."],
    seaUrl: "https://chioshotel.gr/chios/chios-beaches/",
    taxi: " If you go out for drinks, please take a taxi back to Kampos.",
    notStaying: "Not staying with us yet?",
    pitch: "Rooms and apartments in a family-run mansion in the citrus gardens of Kampos, 3 km from the airport.",
    book: "Book direct at chioshotel.gr",
    bookUrl: "https://chioshotel.gr/",
    why: "You get this email because you asked for your day plan on chioshotel.gr. We sent it once.",
    textLeave: (start: string) => `Leave Voulamandis House at ${start}`,
    textHome: (time: string) => `Back home in Kampos at ${time}`,
  },
  el: {
    kinds: { beach: "Παραλία", village: "Χωριό", taverna: "Ταβέρνα", museum: "Μουσείο", sight: "Αξιοθέατο", bar: "Ποτό" } as Record<string, string>,
    acts: { swim: "μπάνιο", walk: "βόλτα", visit: "επίσκεψη", eat: "φαγητό", drinks: "ποτό" } as Record<string, string>,
    dur: (m: number) =>
      m < 60 ? `${m} λεπτά` : `${Math.floor(m / 60)} ${m < 120 ? "ώρα" : "ώρες"}${m % 60 ? ` και ${m % 60} λεπτά` : ""}`,
    num: (n: string) => n.replace(".", ","),
    km: "χλμ.",
    drive: "οδήγηση",
    map: "χάρτης",
    openDay: "Άνοιξε τη μέρα μου στο Google Maps",
    morning: (to: number) => `Πρωινή διαδρομή (στάσεις 1–${to})`,
    afternoon: (from: number, to: number) => `Απογευματινή διαδρομή (στάσεις ${from}–${to})`,
    place: "Voulamandis House · Κάμπος, Χίος",
    title: "Η όμορφη μέρα σου στη Χίο",
    intro: (start: string, n: number, drive: string, km: number) =>
      `Αυτή είναι η μέρα που έφτιαξες στον χάρτη μας. Αναχώρηση στις <b>${start}</b> · ${n} ${n === 1 ? "στάση" : "στάσεις"} · ${drive} οδήγηση · ${km} χλμ. συνολικά.`,
    phone: "Στο κινητό το κουμπί ανοίγει το Google Maps με όλες τις στάσεις, με αρχή και τέλος την πόρτα μας στον Κάμπο.",
    leave: "Ξεκινάς από το Voulamandis House μετά το πρωινό",
    home: "Πίσω στον Κάμπο",
    sea: ["Η θάλασσα αλλάζει από μέρα σε μέρα. Το πρωί που θα ξεκινήσεις, δες την πρόγνωση για κύμα και άνεμο στις ", "σελίδες μας για τις παραλίες", "."],
    seaUrl: "https://chioshotel.gr/el/paralies-xios/",
    taxi: " Αν βγεις για ποτό, γύρνα στον Κάμπο με ταξί.",
    notStaying: "Δεν μένεις ακόμα μαζί μας;",
    pitch: "Δωμάτια και διαμερίσματα σε οικογενειακό αρχοντικό, μέσα στα περιβόλια του Κάμπου, 3 χλμ. από το αεροδρόμιο.",
    book: "Κλείσε απευθείας στο chioshotel.gr",
    bookUrl: "https://chioshotel.gr/el/",
    why: "Λαμβάνεις αυτό το email επειδή ζήτησες το πρόγραμμα της μέρας σου στο chioshotel.gr. Το στείλαμε μία φορά.",
    textLeave: (start: string) => `Αναχώρηση από το Voulamandis House στις ${start}`,
    textHome: (time: string) => `Πίσω στον Κάμπο στις ${time}`,
  },
  fr: textFrom(fr),
  de: textFrom(de),
  it: textFrom(it),
  es: textFrom(es),
  tr: textFrom(tr),
};

type RateLimitEntry = { count: number; resetAt: number };
const globalStore = globalThis as typeof globalThis & { __chiosMapMailRateLimit?: Map<string, RateLimitEntry> };
const rateLimitStore = globalStore.__chiosMapMailRateLimit ?? new Map<string, RateLimitEntry>();
globalStore.__chiosMapMailRateLimit = rateLimitStore;

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function rateLimited(ip: string) {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore) if (entry.resetAt <= now) rateLimitStore.delete(key);
  const current = rateLimitStore.get(ip);
  if (!current) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > RATE_LIMIT_MAX_REQUESTS;
}

const esc = (value: unknown) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const int = (value: unknown, min: number, max: number) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};
const num = (value: unknown, max: number) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
};
const fmt = (m: number) => {
  m = ((m % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const fkm = (k: number) => (k < 10 ? k.toFixed(1) : String(Math.round(k)));

type Stop = { place: Place; from: number; to: number; act: string; stay: number; drive: number; km: number; est: boolean };

function directionsUrl(origin: string, destination: string, waypoints: Place[]) {
  const wp = waypoints.length ? `&waypoints=${encodeURIComponent(waypoints.map((p) => `${p.lat},${p.lng}`).join("|"))}` : "";
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}${wp}&travelmode=driving`;
}

function routeLinks(stops: Place[], lang: Lang) {
  const t = TEXT[lang];
  if (stops.length <= 9) return [{ label: t.openDay, url: directionsUrl(HOUSE_Q, HOUSE_Q, stops) }];
  const half = Math.ceil(stops.length / 2);
  const a = stops.slice(0, half);
  const b = stops.slice(half);
  const mid = a[a.length - 1];
  return [
    { label: t.morning(half), url: directionsUrl(HOUSE_Q, `${mid.lat},${mid.lng}`, a.slice(0, -1)) },
    { label: t.afternoon(half + 1, stops.length), url: directionsUrl(`${mid.lat},${mid.lng}`, HOUSE_Q, b) },
  ];
}

function placeLink(p: Place) {
  if (p.kind === "taverna" || p.kind === "bar") {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.gname || p.name}, ${p.area || ""}, Chios`)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
}

function buildEmail(site: string, start: string, back: number, drive: number, km: number, stops: Stop[], lang: Lang) {
  const t = TEXT[lang];
  const nameOf = (p: Place) => NAMES[lang]?.[p.id]?.name || p.name;
  const F = "font-family:Helvetica,Arial,sans-serif";
  const S = "font-family:Georgia,'Times New Roman',serif";
  const btn = (label: string, url: string, bg: string) =>
    `<a href="${esc(url)}" style="display:inline-block;margin:4px 6px 4px 0;padding:13px 22px;border-radius:999px;background:${bg};color:#ffffff;text-decoration:none;font-weight:700;${F};font-size:15px">${esc(label)} &#8599;</a>`;
  const rows = stops
    .map((s, i) => {
      const p = s.place;
      const icon = p.kind === "bar" ? "&#127864;" : p.kind === "taverna" ? "&#127860;" : "&#10022;";
      const noImg = p.kind === "taverna" || p.kind === "bar" || (p.kind === "sight" && !p.img);
      const pic = noImg
        ? `<div style="width:72px;height:54px;border-radius:8px;background:#F1E3C6;color:#A8701C;text-align:center;line-height:54px;font-size:22px">${icon}</div>`
        : `<img src="${esc(`${site}/images/chios-map/${p.id}.webp`)}" width="72" height="54" alt="" style="display:block;width:72px;height:54px;object-fit:cover;border-radius:8px;background:#EFE7D6">`;
      const rating = (p.kind === "taverna" || p.kind === "bar") && p.rating ? ` · &#9733; ${t.num(p.rating.toFixed(1))}` : "";
      return `<tr><td colspan="2" style="padding:6px 0 6px 86px;${F};font-size:12.5px;color:#7A7468">${s.est ? "≈ " : ""}${t.dur(s.drive)} ${t.drive} · ${t.num(fkm(s.km))} ${t.km}</td></tr>
<tr><td width="84" valign="top" style="padding:6px 12px 10px 0">${pic}</td><td valign="top" style="padding:4px 0 10px;border-bottom:1px solid #E6DCC8">
<div style="${F};font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#7A7468">${esc(t.kinds[p.kind] || "")}</div>
<div style="${S};font-size:19px;font-weight:700;color:#2F2E2A">${i + 1}. ${esc(nameOf(p))}</div>
<div style="${F};font-size:14px;color:#2F2E2A"><b style="color:#B4603E">${fmt(s.from)}–${fmt(s.to)}</b> · ${esc(t.acts[s.act])} ${t.dur(s.stay)}${rating} · <a href="${esc(placeLink(p))}" style="color:#36597A">${t.map}</a></div></td></tr>`;
    })
    .join("");
  const links = routeLinks(stops.map((s) => s.place), lang);
  const n = stops.length;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;padding:16px 8px;background:#EFE7D6">
<div style="max-width:600px;margin:0 auto;background:#FBF7EE;border-radius:14px;overflow:hidden;border:1px solid #DCCDB0">
<div style="height:8px;background:#2F2E2A"></div>
<div style="padding:24px 26px 8px"><div style="${S};font-size:15px;color:#7A7468">${t.place}</div>
<h1 style="${S};font-size:30px;line-height:1.15;margin:6px 0 8px;color:#2F2E2A">${t.title}</h1>
<p style="${F};font-size:15px;color:#2F2E2A;margin:0 0 14px">${t.intro(esc(start), n, t.dur(drive), Math.round(km))}</p>
${links.map((l) => btn(l.label, l.url, "#EE8424")).join("")}
<p style="${F};font-size:12.5px;color:#7A7468;margin:8px 0 0">${t.phone}</p></div>
<div style="padding:8px 26px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
<tr><td colspan="2" style="padding:8px 0;${F};font-size:14px"><b style="color:#EE8424">${esc(start)}</b> &nbsp;${t.leave}</td></tr>${rows}
<tr><td colspan="2" style="padding:10px 0;${F};font-size:14px"><b style="color:#EE8424">${fmt(back)}</b> &nbsp;${t.home}</td></tr></table></div>
<div style="margin:10px 26px 18px;padding:12px 14px;border-radius:10px;background:#E3F0EE;${F};font-size:13.5px;color:#2F2E2A">${t.sea[0]}<a href="${t.seaUrl}" style="color:#36597A">${t.sea[1]}</a>${t.sea[2]}${stops.some((s) => s.place.kind === "bar") ? t.taxi : ""}</div>
<div style="padding:18px 26px 22px;background:#2F2E2A;color:#F4EEE2;${F};font-size:14px"><div style="${S};font-size:20px;margin-bottom:6px">${t.notStaying}</div>${t.pitch}<br>${btn(t.book, t.bookUrl, "#7A2E3A")}</div>
<div style="padding:12px 26px 18px;${F};font-size:11.5px;color:#7A7468">Voulamandis House · Dimarchou Kalvokoressi 117, Kambos, Chios, Greece<br>${t.why}</div></div></body></html>`;
  const text = [
    t.title,
    t.textLeave(start),
    ...stops.map((s, i) => `${i + 1}. ${nameOf(s.place)} (${t.kinds[s.place.kind] || ""}) ${fmt(s.from)}-${fmt(s.to)}`),
    t.textHome(fmt(back)),
    "",
    ...links.map((l) => `${l.label}: ${l.url}`),
    "",
    `${t.place} · ${t.bookUrl}`,
  ].join("\n");
  return { html, text };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (String(body.website ?? "").trim()) return NextResponse.json({ ok: true });

  const email = String(body.email ?? "").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return NextResponse.json({ ok: false, error: "email" }, { status: 400 });

  const start = String(body.start ?? "");
  if (!/^\d{2}:\d{2}$/.test(start)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });

  const rawStops = Array.isArray(body.stops) ? body.stops.slice(0, MAX_STOPS) : [];
  const stops: Stop[] = [];
  for (const raw of rawStops as Record<string, unknown>[]) {
    const place = PLACES[String(raw?.id ?? "")];
    if (!place) continue;
    const act = String(raw.act ?? "");
    stops.push({
      place,
      from: int(raw.from, 0, 3000),
      to: int(raw.to, 0, 3000),
      act: ACTS.has(act) ? act : "visit",
      stay: int(raw.stay, 0, 600),
      drive: int(raw.drive, 0, 600),
      km: num(raw.km, 500),
      est: raw.est === true,
    });
  }
  if (!stops.length) return NextResponse.json({ ok: false, error: "empty" }, { status: 400 });

  if (rateLimited(clientIp(request))) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });

  const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || "465");
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM || smtpUser;
  if (!smtpUser || !smtpPass || !smtpFrom) {
    console.error("chios-map send-day: email service is not configured");
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }

  const lang: Lang = typeof body.lang === "string" && Object.hasOwn(chiosMapPaths, body.lang) ? (body.lang as Lang) : "en";
  const site = new URL(request.url).origin;
  const { html, text } = buildEmail(site, start, int(body.back, 0, 3000), int(body.drive, 0, 3000), num(body.km, 2000), stops, lang);

  try {
    const transporter = nodemailer.createTransport({ host: smtpHost, port: smtpPort, secure: smtpPort === 465, auth: { user: smtpUser, pass: smtpPass } });
    await transporter.sendMail({
      from: `"Voulamandis House" <${smtpFrom}>`,
      to: email,
      subject: TEXT[lang].title,
      text,
      html,
    });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("chios-map send-day failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
