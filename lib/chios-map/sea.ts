import "server-only";
import { getBeachSeaOutlook, type SeaState } from "@/lib/beach-conditions/outlook";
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

const TIMEZONE = "Europe/Athens";

function dayLabel(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)))
    .replace(",", "");
}

function shortState(state: SeaState): "calm" | "some" | "wavy" {
  return state === "some-waves" ? "some" : state;
}

function metres(value: number | null) {
  return value === null || !Number.isFinite(value) ? "–" : `${value.toFixed(1)} m`;
}

export async function getChiosMapSea(): Promise<ChiosMapSea> {
  const outlook = await getBeachSeaOutlook();
  const now = new Date();
  const updated =
    new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TIMEZONE })
      .format(outlook ? new Date(outlook.generatedAt) : now)
      + " (Chios time)";

  if (!outlook) {
    const base = new Date();
    const days = [0, 1, 2].map((offset) => {
      const d = new Date(base.getTime() + offset * 86400000);
      return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: TIMEZONE }).format(d).replace(",", "");
    });
    return { updated, days, beaches: {} };
  }

  const beaches: ChiosMapSea["beaches"] = {};
  for (const [id, faces] of Object.entries(MAP_BEACH_FACES)) {
    const f = outlook.days.map((day) => {
      const row = day.byId[id];
      if (!row) return null;
      const max = row.waveHeightMaxM !== null && row.waveHeightM !== null && row.waveHeightMaxM > row.waveHeightM + 0.05
        ? ` (up to ${row.waveHeightMaxM.toFixed(1)})`
        : "";
      const dir = directionFromDegrees(row.windDirectionDeg) ?? "";
      const bft = row.beaufort === null ? "" : `${row.beaufort} Bft`;
      const gusts = row.windGustsKmh === null ? "" : `, gusts ${Math.round(row.windGustsKmh)} km/h`;
      return { s: shortState(row.state), w: metres(row.waveHeightM) + max, wind: `${dir} ${bft}`.trim() + gusts };
    });
    if (f.every(Boolean)) beaches[id] = { faces, f: f as ChiosMapSea["beaches"][string]["f"] };
  }

  return { updated, days: outlook.days.map((day) => dayLabel(day.date)), beaches };
}
