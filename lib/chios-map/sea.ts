import "server-only";
import { getBeachSeaOutlook, type SeaState } from "@/lib/beach-conditions/outlook";
import { type ChiosMapLocale } from "@/content/chios-map/launch";
import de from "@/content/chios-map/i18n/de.json";
import es from "@/content/chios-map/i18n/es.json";
import fr from "@/content/chios-map/i18n/fr.json";
import it from "@/content/chios-map/i18n/it.json";
import tr from "@/content/chios-map/i18n/tr.json";
import { directionFromDegrees } from "@/lib/beach-conditions/beach-meta";

/** Sea forecast in the compact shape the Chios map script reads (window data, 3 days). */
export type ChiosMapSea = {
  updated: string;
  days: string[];
  beaches: Record<string, { faces: string; f: { s: "calm" | "some" | "wavy"; w: string; wind: string }[] }>;
};

/** The 13 beaches on the map, with the direction each one faces (from the beach guide pages). */
const MAP_BEACH_FACES: Record<string, string> = {
  karfas: "East",
  "agia-fotia": "South-east",
  komi: "South-east",
  "mavra-volia": "South-east",
  vroulidia: "South",
  "kato-fana": "South-west",
  "agia-dynami": "North-west",
  salagona: "South-west",
  avlonia: "South",
  lithi: "North-west",
  elinta: "South",
  lefkathia: "South-west",
  nagos: "North-east",
};

/** Wording per language; the script keeps the English state keys. */
type SeaText = {
  intl: string;
  m: string;
  upTo: string;
  gusts: string;
  kmh: string;
  bft: string;
  time: string;
  dir: Record<string, string> | null;
};
const SEA_TEXT: Record<ChiosMapLocale, SeaText> = {
  en: { intl: "en-GB", m: "m", upTo: "up to", gusts: "gusts", kmh: "km/h", bft: "Bft", time: "Chios time", dir: null },
  el: {
    intl: "el-GR", m: "μ.", upTo: "έως", gusts: "ριπές", kmh: "χλμ./ώρα", bft: "Μποφόρ", time: "ώρα Χίου",
    dir: { N: "Β", NE: "ΒΑ", E: "Α", SE: "ΝΑ", S: "Ν", SW: "ΝΔ", W: "Δ", NW: "ΒΔ" },
  },
  fr: fr.sea,
  de: de.sea,
  it: it.sea,
  es: es.sea,
  tr: tr.sea,
};

const TIMEZONE = "Europe/Athens";

function dayLabel(isoDate: string, intl: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat(intl, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)))
    .replace(",", "");
}

function shortState(state: SeaState): "calm" | "some" | "wavy" {
  return state === "some-waves" ? "some" : state;
}

function decimal(value: number, locale: ChiosMapLocale) {
  return locale === "en" ? value.toFixed(1) : value.toFixed(1).replace(".", ",");
}

function metres(value: number | null, locale: ChiosMapLocale) {
  return value === null || !Number.isFinite(value) ? "–" : `${decimal(value, locale)} ${SEA_TEXT[locale].m}`;
}

export async function getChiosMapSea(locale: ChiosMapLocale = "en"): Promise<ChiosMapSea> {
  const t = SEA_TEXT[locale];
  const outlook = await getBeachSeaOutlook();
  const now = new Date();
  const updated =
    new Intl.DateTimeFormat(t.intl, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TIMEZONE })
      .format(outlook ? new Date(outlook.generatedAt) : now)
      + ` (${t.time})`;

  if (!outlook) {
    const base = new Date();
    const days = [0, 1, 2].map((offset) => {
      const d = new Date(base.getTime() + offset * 86400000);
      return new Intl.DateTimeFormat(t.intl, { weekday: "short", day: "numeric", month: "short", timeZone: TIMEZONE }).format(d).replace(",", "");
    });
    return { updated, days, beaches: {} };
  }

  const beaches: ChiosMapSea["beaches"] = {};
  for (const [id, faces] of Object.entries(MAP_BEACH_FACES)) {
    const f = outlook.days.map((day) => {
      const row = day.byId[id];
      if (!row) return null;
      const max = row.waveHeightMaxM !== null && row.waveHeightM !== null && row.waveHeightMaxM > row.waveHeightM + 0.05
        ? ` (${t.upTo} ${decimal(row.waveHeightMaxM, locale)})`
        : "";
      const direction = directionFromDegrees(row.windDirectionDeg) ?? "";
      const dir = t.dir?.[direction] ?? direction;
      const bft = row.beaufort === null ? "" : `${row.beaufort} ${t.bft}`;
      const gusts = row.windGustsKmh === null ? "" : `, ${t.gusts} ${Math.round(row.windGustsKmh)} ${t.kmh}`;
      return { s: shortState(row.state), w: metres(row.waveHeightM, locale) + max, wind: `${dir} ${bft}`.trim() + gusts };
    });
    if (f.every(Boolean)) beaches[id] = { faces, f: f as ChiosMapSea["beaches"][string]["f"] };
  }

  return { updated, days: outlook.days.map((day) => dayLabel(day.date, t.intl)), beaches };
}
