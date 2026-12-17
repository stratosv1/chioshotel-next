import {
  isStrictIsoDate,
  todayInAthensIso,
  upcomingEasterDates,
} from "./room-finder-date";
import type {
  RoomFinderAction,
  RoomFinderCommand,
  RoomFinderConversationContext,
  RoomFinderPreference,
} from "./room-finder-types";

// The year group must not swallow the day of a following date ("10/10-12/10").
const DATE_TOKEN = /\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4})(?![\/.\-]\d))?\b/g;

const MONTH_ALIASES: Record<string, number> = {
  january: 1, januar: 1, janvier: 1, gennaio: 1, enero: 1, ocak: 1, ιανουαριος: 1, ιανουαριου: 1,
  february: 2, februar: 2, fevrier: 2, febbraio: 2, febrero: 2, subat: 2, φεβρουαριος: 2, φεβρουαριου: 2,
  march: 3, marz: 3, mars: 3, marzo: 3, mart: 3, μαρτιος: 3, μαρτιου: 3,
  april: 4, avril: 4, aprile: 4, abril: 4, nisan: 4, απριλιος: 4, απριλιου: 4,
  may: 5, mai: 5, maggio: 5, mayo: 5, mayis: 5, μαιος: 5, μαιου: 5,
  june: 6, juni: 6, juin: 6, giugno: 6, junio: 6, haziran: 6, ιουνιος: 6, ιουνιου: 6,
  july: 7, juli: 7, juillet: 7, luglio: 7, julio: 7, temmuz: 7, ιουλιος: 7, ιουλιου: 7,
  august: 8, aout: 8, agosto: 8, agustos: 8, αυγουστος: 8, αυγουστου: 8,
  september: 9, septembre: 9, settembre: 9, septiembre: 9, eylul: 9, σεπτεμβριος: 9, σεπτεμβριου: 9,
  october: 10, oktober: 10, octobre: 10, ottobre: 10, octubre: 10, ekim: 10, οκτωβριος: 10, οκτωβριου: 10,
  november: 11, novembre: 11, noviembre: 11, kasim: 11, νοεμβριος: 11, νοεμβριου: 11,
  december: 12, dezember: 12, decembre: 12, dicembre: 12, diciembre: 12, aralik: 12, δεκεμβριος: 12, δεκεμβριου: 12,
};

const MONTH_PATTERN = Object.keys(MONTH_ALIASES)
  .sort((left, right) => right.length - left.length)
  .join("|");

const TIME_WORDS = new Set([
  "next", "this", "the", "summer", "winter", "spring", "autumn", "fall", "week", "weekend", "month",
  "sommer", "winter", "fruhling", "herbst", "woche", "wochenende", "monat", "nachsten", "diesem",
]);

function isTimeExpression(value: string) {
  const words = value.toLowerCase().split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every(word => word in MONTH_ALIASES || TIME_WORDS.has(word) || /^\d+$/.test(word));
}

const DESTINATION_PATTERNS = [
  /(?:μειν\p{L}*|διαμον\p{L}*)\s+(?:(?:στον|στην|στο|στη|στα)\s+)+([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?=\s+(?:για|απο|στις|\d)|[,.!?]|$)/iu,
  /(?:stay(?:ing)?|accommodation)\s+(?:in|at)\s+([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?=\s+(?:for|from|between|on|\d)|[,.!?]|$)/iu,
  /(?:ubernachten|bleiben|wohnen)\s+(?:in|im)\s+([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?=\s+(?:fur|vom|von|zwischen|\d)|[,.!?]|$)/iu,
  /(?:in|im)\s+([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?=\s+(?:ubernachten|bleiben|wohnen|fur|vom|von|zwischen|\d)|[,.!?]|$)/iu,
  /(?:sejourner|rester|loger)\s+(?:a|au|aux|dans)\s+([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?=\s+(?:pour|du|de|entre|\d)|[,.!?]|$)/iu,
  /(?:soggiornare|restare|alloggiare)\s+(?:a|ad|nel|nella|nei|nelle)\s+([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?=\s+(?:per|dal|da|tra|\d)|[,.!?]|$)/iu,
  /(?:alojarnos|alojarse|quedarnos|quedarse|hospedarnos|hospedarse)\s+en\s+([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?=\s+(?:por|del|desde|entre|\d)|[,.!?]|$)/iu,
  /([\p{L}][\p{L}'-]*(?:\s+[\p{L}][\p{L}'-]*){0,3}?)(?:'da|'de|da|de)\s+(?:kalmak|konaklamak|kalacagiz|konaklayacagiz)/iu,
];

const NIGHT_WORDS = /(διανυκτερε\p{L}*|βράδ\p{L}*|βραδ\p{L}*|νύχτ\p{L}*|νυχτ\p{L}*|nights?|nächte|nachte|übernachtungen|nuits?|notti|noches|gece)/iu;
const ROOM_WORDS = /(δωμάτι(?:ο|α)|δωματι(?:ο|α)|rooms?|zimmer|chambres?|camere?|habitaciones?|odas?)/iu;
const GUEST_WORDS = /(άτομα|ατομα|επισκέπτες|επισκεπτες|guests?|people|persons?|gäste|personen|personnes?|persone|personas?|kişi)/iu;
const COUNT_AFTER_TOKEN = new RegExp(`^\\s*(?:${GUEST_WORDS.source}|${ROOM_WORDS.source}|${NIGHT_WORDS.source})`, "iu");
const EASTER_WORDS = /(πάσχα|πασχα|πασχαλ\p{L}*|μεγάλη εβδομάδα|μεγαλη εβδομαδα|easter|ostern|pâques|paques|pasqua|pascua|semana santa|paskalya)/iu;
const RESTART_WORDS = /(από την αρχή|απο την αρχη|νέα αναζήτηση|νεα αναζητηση|start over|new search|restart|neu beginnen|nouvelle recherche|ricomincia|nueva búsqueda|yeniden başla|yeni arama)/iu;
const CONTACT_INTENT_WORDS = /(θα\s+(?:σας\s+)?(?:καλέσω|τηλεφωνήσω|τηλεφωνησω|επικοινωνήσω|επικοινωνησω|γράψω|γραψω|στείλω|στειλω)|θα\s+πάρω\s+τηλέφωνο|i(?:'|’)ll\s+(?:call|contact|message|write)|i\s+will\s+(?:call|contact|message|write)|i(?:'|’)ll\s+get\s+in\s+touch|ich\s+(?:rufe|melde)|werde\s+(?:anrufen|kontaktieren|schreiben)|je\s+vais\s+(?:appeler|contacter|écrire)|j(?:'|’)appellerai|je\s+vous\s+contacterai|(?:vi\s+)?(?:chiamerò|contatterò|scriverò)|voy\s+a\s+(?:llamar|contactar|escribir)|(?:les\s+)?(?:llamaré|contactaré|escribiré)|(?:sizi\s+)?arayacağım|iletişime\s+geçeceğim|mesaj\s+atacağım|yazacağım)/iu;
const CHECKIN_WORDS = /(check\s*-?\s*in|άφιξ|αφιξ|arrival|ankunft|arrivée|arrivo|llegada|giriş)/iu;
const CHECKOUT_WORDS = /(check\s*-?\s*out|αναχώρ|αναχωρ|departure|abreise|départ|partenza|salida|çıkış)/iu;
const PREFERENCE_REMOVAL_WORDS = /(δεν\s+(?:με\s+)?νοιάζ|δεν\s+θέλω\s+πια|όχι\s+πια|χωρίς\s+προτίμηση|don['’]?t\s+care|do\s+not\s+care|no\s+longer|don['’]?t\s+want|do\s+not\s+want|nicht\s+mehr|nicht\s+wichtig|peu\s+importe|ne\s+veux\s+plus|non\s+importa|non\s+voglio\s+più|ya\s+no|no\s+me\s+importa|no\s+quiero|artık\s+önemli\s+değil|istemiyorum)/iu;

const PREFERENCE_PATTERNS: Array<[RoomFinderPreference, RegExp]> = [
  ["no_stairs", /(χωρίς σκάλ|χωρις σκαλ|no stairs|without stairs|keine treppen|sans escalier|senza scale|sin escaleras|merdivensiz)/iu],
  ["ground_floor", /(ισόγει|ισογει|ground floor|erdgeschoss|rez-de-chaussée|rez de chaussée|piano terra|planta baja|zemin kat)/iu],
  ["kitchen", /(κουζίν|κουζιν|kitchen|kitchenette|küche|küchenzeile|cuisine|angolo cottura|cucina|cocina|mutfak)/iu],
  ["balcony", /(μπαλκόν|μπαλκον|balcony|balkon|balcon|balcone|balcón)/iu],
  ["garden", /(κήπ|κηπ|αυλή|αυλη|garden|courtyard|garten|jardin|giardino|jardín|bahçe)/iu],
  ["budget", /(οικονομικ|φθην|budget|economy|cheap|preisgünst|économ|economica|económ|uygun fiyat|ekonomik)/iu],
  ["family", /(οικογέν|οικογεν|family|familie|famille|famiglia|familia|aile)/iu],
];

function isoFromParts(day: number, month: number, year: number) {
  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) return "";
  const value = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return isStrictIsoDate(value) ? value : "";
}

/**
 * Year of a date written without one: the first occurrence on or after
 * `from` (today, or the arrival for a departure: "28/12 – 3/1"). Up to four
 * years ahead so 29/2 finds the next leap year.
 */
function normalizeYear(rawYear: string | undefined, day: number, month: number, from: string) {
  const startYear = Number(from.slice(0, 4));
  if (rawYear) {
    const parsed = Number(rawYear);
    return rawYear.length === 2 ? 2000 + parsed : parsed;
  }
  for (let year = startYear; year <= startYear + 4; year += 1) {
    const candidate = isoFromParts(day, month, year);
    if (candidate && candidate >= from) return year;
  }
  return startYear + 1;
}

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/\s+/g, " ")
    .trim();
}

function restoreDestination(text: string, normalizedDestination: string) {
  const words = [...text.matchAll(/[\p{L}][\p{L}'’-]*/gu)];
  for (let start = 0; start < words.length; start += 1) {
    for (let end = start; end < Math.min(words.length, start + 4); end += 1) {
      const firstIndex = words[start].index ?? 0;
      const lastIndex = (words[end].index ?? 0) + words[end][0].length;
      const candidate = text.slice(firstIndex, lastIndex);
      if (normalizeText(candidate) === normalizedDestination) return candidate;
    }
  }
  return normalizedDestination.charAt(0).toLocaleUpperCase() + normalizedDestination.slice(1);
}

function destinationKind(destination: string): "property" | "island" | "other" {
  const normalized = normalizeText(destination);
  if (/(?:^|\s)(?:voulamandis|καμπο(?:ς|υ|ν)?|kampos|kambos|campos)(?:\s|$)/u.test(normalized)) return "property";
  if (/^(?:η\s+)?(?:χιος|chios(?:\s+island)?|island\s+of\s+chios|sakiz(?:\s+adasi)?|scio)$/u.test(normalized)) return "island";
  return "other";
}

function extractStayDestination(text: string, context: RoomFinderConversationContext) {
  const normalized = normalizeText(text);
  for (const pattern of DESTINATION_PATTERNS) {
    const match = normalized.match(pattern);
    const extracted = match?.[1]?.trim();
    // "in May 2027" / "im August" is a travel period, not a place to stay.
    if (extracted && isTimeExpression(extracted)) continue;
    if (extracted) return restoreDestination(text, extracted);
  }

  if (context.currentStep === "destination") {
    const knownDestination = normalized.match(/(?:voulamandis(?:\s+house)?|καμπο(?:ς|υ|ν)?|kampos|kambos|campos|χιος|chios(?:\s+island)?|sakiz(?:\s+adasi)?|scio)/u)?.[0];
    if (knownDestination) return restoreDestination(text, knownDestination);
    if (/^[\p{L}\s'’.-]{2,80}$/u.test(text)) {
      return text.replace(/[.!?]+$/g, "").trim();
    }
  }

  return "";
}

// JavaScript's \b only treats ASCII letters as word characters, so a \b after
// a Greek month name ("13 Αυγούστου" at the end of a message) never matches.
// These Unicode-aware boundaries work for every script.
// No lookbehind here: Safari before iOS 16.4 cannot parse it and the whole
// Room Finder would fail to load. WORD_START therefore consumes the character
// before the word; wordIndex() gives the position of the word itself.
const WORD_START = "(?:^|[^\\p{L}\\p{N}])";
const WORD_END = "(?![\\p{L}\\p{N}])";

function wordIndex(match: RegExpMatchArray) {
  return (match.index ?? 0) + Math.max(0, match[0].search(/[\p{L}\p{N}]/u));
}

type FoundDate = { value: string; index: number; explicitYear?: boolean };

function extractNamedDates(text: string, today: string) {
  const normalized = normalizeText(text);
  const values: FoundDate[] = [];
  const occupied: Array<[number, number]> = [];
  const rangePattern = new RegExp(
    `${WORD_START}(\\d{1,2})\\.?\\s*(?:-|–|—|εως|to|bis|au|al|hasta|a|ile)\\s*(\\d{1,2})\\.?\\s*(?:de\\s+)?(${MONTH_PATTERN})(?:\\s+(?:de\\s+)?(\\d{4}))?${WORD_END}`,
    "giu",
  );

  for (const match of normalized.matchAll(rangePattern)) {
    const month = MONTH_ALIASES[match[3]];
    const firstDay = Number(match[1]);
    const secondDay = Number(match[2]);
    const year = normalizeYear(match[4], firstDay, month, today);
    const checkin = isoFromParts(firstDay, month, year);
    const checkout = isoFromParts(secondDay, month, year);
    if (checkin && checkout) {
      const index = wordIndex(match);
      const end = (match.index ?? 0) + match[0].length;
      const explicitYear = Boolean(match[4]);
      values.push({ value: checkin, index, explicitYear }, { value: checkout, index: end - 1, explicitYear });
      occupied.push([index, end]);
    }
  }

  const singlePattern = new RegExp(
    `${WORD_START}(\\d{1,2})\\.?\\s+(?:de\\s+)?(${MONTH_PATTERN})(?:\\s+(?:de\\s+)?(\\d{4}))?${WORD_END}`,
    "giu",
  );
  for (const match of normalized.matchAll(singlePattern)) {
    const index = wordIndex(match);
    if (occupied.some(([start, end]) => index >= start && index < end)) continue;
    const day = Number(match[1]);
    const month = MONTH_ALIASES[match[2]];
    const year = normalizeYear(match[3], day, month, today);
    const value = isoFromParts(day, month, year);
    if (value) values.push({ value, index, explicitYear: Boolean(match[3]) });
  }

  return values;
}

// "2027-08-29"
const ISO_TOKEN = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g;

/** "August 29, 2027" / "Aug 29" (month first, as written in English). */
function extractMonthFirstDates(text: string, today: string) {
  const normalized = normalizeText(text);
  const values: FoundDate[] = [];
  const pattern = new RegExp(
    `${WORD_START}(${MONTH_PATTERN})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?${WORD_END}`,
    "giu",
  );
  for (const match of normalized.matchAll(pattern)) {
    const month = MONTH_ALIASES[match[1]];
    const day = Number(match[2]);
    const year = normalizeYear(match[3], day, month, today);
    const value = isoFromParts(day, month, year);
    if (value) values.push({ value, index: wordIndex(match), explicitYear: Boolean(match[3]) });
  }
  return values;
}

function extractDates(text: string, today: string, arrival = "") {
  const values: FoundDate[] = [];
  const isoSpans: Array<[number, number]> = [];
  for (const match of text.matchAll(ISO_TOKEN)) {
    const value = isoFromParts(Number(match[3]), Number(match[2]), Number(match[1]));
    const index = match.index ?? 0;
    isoSpans.push([index, index + match[0].length]);
    if (value) values.push({ value, index, explicitYear: true });
  }
  for (const match of text.matchAll(DATE_TOKEN)) {
    if (isoSpans.some(([start, end]) => (match.index ?? 0) >= start && (match.index ?? 0) < end)) continue;
    // "7-8 άτομα" or "2-3 nights" is a count range, not 7 August.
    const after = text.slice((match.index ?? 0) + match[0].length, (match.index ?? 0) + match[0].length + 24);
    if (COUNT_AFTER_TOKEN.test(after)) continue;
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = normalizeYear(match[3], day, month, today);
    const value = isoFromParts(day, month, year);
    if (value) values.push({ value, index: match.index ?? 0, explicitYear: Boolean(match[3]) });
  }
  values.push(...extractNamedDates(text, today));
  const named = new Set(values.map(date => date.index));
  for (const date of extractMonthFirstDates(text, today)) {
    if (!named.has(date.index)) values.push(date);
  }
  const sorted = values
    .sort((left, right) => left.index - right.index)
    .filter((date, index, dates) => index === 0 || date.value !== dates[index - 1].value || date.index !== dates[index - 1].index);

  // A departure written without a year belongs after its arrival
  // ("28/12 – 3/1", or "3/1" answering the check-out question after a
  // 28 December arrival), not merely after today.
  const reference = sorted.length >= 2 ? sorted[0].value : arrival;
  if (reference) {
    for (let index = sorted.length >= 2 ? 1 : 0; index < sorted.length; index += 1) {
      while (!sorted[index].explicitYear && sorted[index].value < reference) {
        const next = `${Number(sorted[index].value.slice(0, 4)) + 1}${sorted[index].value.slice(4)}`;
        if (!isStrictIsoDate(next) || Number(next.slice(0, 4)) > Number(reference.slice(0, 4)) + 1) break;
        sorted[index] = { ...sorted[index], value: next };
      }
    }
  }
  return sorted;
}

const RANGE_SEPARATOR = "(?:-|–|—|/|ή|η|or|oder|ou|o|y|veya|bis|à|a|έως|εως|to)";

/**
 * Reads "N <words>". A range or alternative such as "7-8 άτομα" or "3 ή 4
 * δωμάτια" is never read as just its last number: with rangeMode "max" the
 * higher value is used (guest capacity must not be underestimated), with
 * "skip" no value is returned so the flow asks for it explicitly.
 */
function numberBeforeWords(text: string, words: RegExp, max: number, rangeMode: "max" | "skip" = "skip") {
  const source = words.source;
  const range = text.match(new RegExp(`\\b(\\d{1,2})\\s*${RANGE_SEPARATOR}\\s*(\\d{1,2})\\s*(?:${source})`, "iu"));
  if (range) {
    if (rangeMode === "skip") return null;
    const value = Math.max(Number(range[1]), Number(range[2]));
    return Number.isInteger(value) && value >= 1 && value <= max ? value : null;
  }
  const match = text.match(new RegExp(`\\b(\\d{1,2})\\s*(?:${source})`, "iu"));
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isInteger(value) && value >= 1 && value <= max ? value : null;
}

function preferencesFromText(text: string) {
  if (PREFERENCE_REMOVAL_WORDS.test(text)) return [];
  return PREFERENCE_PATTERNS
    .filter(([, pattern]) => pattern.test(text))
    .map(([preference]) => preference);
}

function uniqueActions(actions: RoomFinderAction[]) {
  const seen = new Set<string>();
  return actions.filter(action => {
    const key = JSON.stringify(action);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function dayMonth(iso: string) {
  return `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
}

function easterArrivalQuestion(language: string, orthodox: string, western: string) {
  const o = dayMonth(orthodox);
  const w = dayMonth(western);
  const same = orthodox === western;
  switch (language) {
    case "el":
      return `Το Πάσχα είναι την Κυριακή ${o}. Ποια ημέρα θα φτάσετε; Π.χ. ${dayMonth(shiftIso(orthodox, -3))} (Μεγάλη Πέμπτη).`;
    case "de":
      return same
        ? `Ostersonntag ist am ${o}. An welchem Tag möchten Sie anreisen? Z. B. ${dayMonth(shiftIso(orthodox, -3))}.`
        : `Das orthodoxe Ostern ist am ${o}, das westliche am ${w}. An welchem Tag möchten Sie anreisen? Z. B. ${dayMonth(shiftIso(orthodox, -3))}.`;
    case "fr":
      return same
        ? `Le dimanche de Pâques est le ${o}. Quel jour souhaitez-vous arriver ? Par ex. ${dayMonth(shiftIso(orthodox, -3))}.`
        : `La Pâque orthodoxe est le ${o}, la Pâque occidentale le ${w}. Quel jour souhaitez-vous arriver ? Par ex. ${dayMonth(shiftIso(orthodox, -3))}.`;
    case "it":
      return same
        ? `La domenica di Pasqua è il ${o}. In quale giorno volete arrivare? Per es. ${dayMonth(shiftIso(orthodox, -3))}.`
        : `La Pasqua ortodossa è il ${o}, quella occidentale il ${w}. In quale giorno volete arrivare? Per es. ${dayMonth(shiftIso(orthodox, -3))}.`;
    case "es":
      return same
        ? `El domingo de Pascua es el ${o}. ¿Qué día desean llegar? Por ejemplo ${dayMonth(shiftIso(orthodox, -3))}.`
        : `La Pascua ortodoxa es el ${o} y la occidental el ${w}. ¿Qué día desean llegar? Por ejemplo ${dayMonth(shiftIso(orthodox, -3))}.`;
    case "tr":
      return same
        ? `Paskalya Pazarı ${o} tarihinde. Hangi gün varmak istersiniz? Örneğin ${dayMonth(shiftIso(orthodox, -3))}.`
        : `Ortodoks Paskalya ${o}, Batı Paskalyası ${w} tarihinde. Hangi gün varmak istersiniz? Örneğin ${dayMonth(shiftIso(orthodox, -3))}.`;
    default:
      return same
        ? `Easter Sunday is on ${o}. Which day would you like to arrive? For example ${dayMonth(shiftIso(orthodox, -3))}.`
        : `Orthodox Easter is on ${o} and Western Easter on ${w}. Which day would you like to arrive? For example ${dayMonth(shiftIso(orthodox, -3))}.`;
  }
}

function shiftIso(iso: string, days: number) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// No dates yet, or a general question about the room types: show the four
// room types instead of asking for the check-in again.
const NO_DATES_WORDS = /^\s*(?:i\s+)?(?:don[’']?t|do not|dont)\s+know(?:\s+yet)?\b|\bnot\s+sure\s+(?:yet|about\s+(?:the\s+)?dates)\b|\bno\s+dates?\s+yet\b|\b(?:flexible|undecided)\b|δεν\s+(?:το\s+)?ξέρω|δεν\s+έχω\s+(?:ακόμα\s+)?(?:αποφασίσει|ημερομηνίες)|ακόμα\s+δεν\s+ξέρω|weiß\s+(?:ich\s+)?(?:noch\s+)?nicht|je\s+ne\s+sais\s+pas|non\s+(?:lo\s+)?so|no\s+(?:lo\s+)?sé|bilmiyorum/iu;
const ROOM_OVERVIEW_WORDS = /\b(?:what|which)\s+(?:kind\s+of\s+|types?\s+of\s+)?rooms?\b(?![^?]*\d{1,2}[\/.]\d{1,2})|\bgenerally\s+available\b|\binfo(?:rmation)?\s+(?:about|on)\s+(?:the\s+)?rooms\b|τι\s+δωμάτια|τα\s+δωμάτια\s*;|πληροφορίες\s+για\s+τα\s+δωμάτια|τι\s+ξέρεις\s+για\s+τα\s+δωμάτια|welche\s+zimmer|quelles?\s+chambres|quali\s+camere|qué\s+habitaciones|hangi\s+odalar/iu;

// Ref 9/10: questions the Room Finder answers with the four room types.
const ROOM_COUNT_OR_LOOK_WORDS = /πόσα\s+δωμάτια\s+(?:έχει|έχετε|εχει|εχετε)|ποσα\s+δωματια\s+(?:εχει|εχετε)|θέλω\s+να\s+δω\s+(?:και\s+)?τα\s+δωμάτια|θελω\s+να\s+δω\s+(?:και\s+)?τα\s+δωματια|φωτογραφ|φοτογραφ|\bhow\s+many\s+rooms\s+(?:do\s+you|does\s+it)\s+have|\b(?:photos?|pictures?|pics)\b|wie\s+viele\s+zimmer\s+(?:haben|hat)|\bfotos?\b|\bbilder\b|combien\s+de\s+chambres|quante\s+camere\s+(?:avete|ha)|cuántas\s+habitaciones\s+(?:tienen|tiene)|kaç\s+oda(?:nız)?\s+var|fotoğraf/iu;
const ROOM_PRICE_WORDS = /(τιμ[ήηέε]|κοστ[ίι]ζ|πόσο\s+(?:κάνει|έχει|πάει)|ποσο\s+(?:κανει|εχει|παει)|\bprices?\b|\bcosts?\b|how\s+much|\brates?\b|preis|kostet|\bprix\b|co[uû]te|prezz|\bcosta\b|precio|cuesta|fiyat|ücret|ne\s+kadar)/iu;
const BREAKFAST_WORDS = /(πρωιν|breakfast|frühstück|fruhstuck|petit[- ]d[ée]jeuner|colazione|desayuno|kahvalt)/iu;

/** "How many rooms do you have?", "I want to see the rooms", "photos". */
export function asksRoomOverview(text: string) {
  return ROOM_COUNT_OR_LOOK_WORDS.test(text) || ROOM_OVERVIEW_WORDS.test(text);
}

/** A room/stay price question (not about breakfast). */
export function asksRoomPrice(text: string) {
  return ROOM_PRICE_WORDS.test(text) && !BREAKFAST_WORDS.test(text);
}

export function mentionsBreakfast(text: string) {
  return BREAKFAST_WORDS.test(text);
}

export function fallbackRoomFinderCommand(
  message: string,
  context: RoomFinderConversationContext = {},
): RoomFinderCommand | null {
  const text = message.trim();
  if (!text) return null;

  const language = context.language || "en";
  if (RESTART_WORDS.test(text)) {
    return { language, replyMode: "execute", actions: [{ type: "restart_search" }] };
  }
  if (CONTACT_INTENT_WORDS.test(text)) {
    return { language, replyMode: "execute", actions: [{ type: "acknowledge_contact" }] };
  }

  const today = todayInAthensIso();
  const parsedDates = extractDates(text, today, context.currentStep === "checkout" ? context.checkin || "" : "");
  // A rescue parser must never reinterpret a partly past range as a different future stay.
  const dates = parsedDates.some(date => date.value < today) ? [] : parsedDates;
  const actions: RoomFinderAction[] = [];

  const stayDestination = extractStayDestination(text, context);
  if (stayDestination) {
    actions.push({
      type: "set_stay_destination",
      destination: stayDestination,
      destinationKind: destinationKind(stayDestination),
    });
  }

  if (dates.length >= 2) {
    actions.push({ type: "set_stay_dates", checkin: dates[0].value, checkout: dates[1].value });
  } else if (dates.length === 1) {
    const value = dates[0].value;
    if (CHECKOUT_WORDS.test(text) || context.currentStep === "checkout") {
      actions.push({ type: "set_stay_dates", checkout: value });
    } else if (CHECKIN_WORDS.test(text) || context.currentStep === "checkin") {
      actions.push({ type: "set_stay_dates", checkin: value });
    }
  }

  const nights = numberBeforeWords(text, NIGHT_WORDS, 365, "skip");
  if (nights && !actions.some(action => action.type === "set_stay_dates" && action.checkout)) {
    const dateAction = actions.find(action => action.type === "set_stay_dates");
    if (dateAction) dateAction.nights = nights;
    else actions.push({ type: "set_stay_dates", nights });
  }

  const roomCount = numberBeforeWords(text, ROOM_WORDS, 99, "skip");
  if (roomCount) {
    actions.push({ type: "set_room_count", roomCount });
  } else if (context.currentStep === "rooms" && /^\s*\d{1,2}\s*$/.test(text)) {
    const value = Number(text);
    if (value >= 1 && value <= 99) actions.push({ type: "set_room_count", roomCount: value });
  }

  const explicitGuests = numberBeforeWords(text, GUEST_WORDS, 99, "max");
  if (explicitGuests) {
    if (context.currentStep === "guests" && context.currentRoom && explicitGuests <= 5) {
      actions.push({ type: "set_guest_count", guestRoom: context.currentRoom, guests: explicitGuests });
    } else {
      actions.push({ type: "set_guest_count", totalGuests: explicitGuests });
    }
  } else if (context.currentStep === "guests" && /^\s*[1-5]\s*$/.test(text)) {
    const guests = Number(text);
    actions.push(context.currentRoom
      ? { type: "set_guest_count", guestRoom: context.currentRoom, guests }
      : { type: "set_guest_count", totalGuests: guests });
  }

  const preferences = preferencesFromText(text);
  if (preferences.length) {
    const merged = Array.from(new Set([...(context.preferences || []), ...preferences]));
    actions.push({ type: "set_preferences", preferences: merged });
  }

  if (EASTER_WORDS.test(text) && !actions.some(action => action.checkin)) {
    const easter = upcomingEasterDates(today)[0];
    if (easter) {
      actions.push({
        type: "ask_clarification",
        query: easterArrivalQuestion(language, easter.orthodox, easter.western),
        missingFields: ["checkin"],
      });
    }
  }

  const hasDates = actions.some(action => action.checkin || action.checkout);
  const asksOverview = !hasDates && (NO_DATES_WORDS.test(text) || asksRoomOverview(text));
  if (asksOverview) actions.push({ type: "browse_rooms" });
  else if (asksRoomPrice(text)) actions.push({ type: "request_live_availability" });

  const normalized = uniqueActions(actions);
  if (!normalized.length) return null;
  return { language, replyMode: "execute", actions: normalized };
}

// Words that may surround dates in a plain date answer ("from 29/8 to 2/9",
// "Κυριακή 29 Αυγούστου", "29. August bis 2. September").
const DATE_ANSWER_FILLERS = new Set([
  "from", "to", "till", "until", "the", "of", "on", "st", "nd", "rd", "th",
  "απο", "εως", "μεχρι", "στις", "στη", "την", "τον",
  "vom", "von", "ab", "bis", "zum", "am",
  "du", "au", "le", "jusqu", "dal", "al", "il", "fino", "del", "desde", "hasta", "el", "ile",
  "mon", "tue", "tues", "wed", "thu", "thur", "thurs", "fri", "sat", "sun",
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "δευ", "τρι", "τετ", "πεμ", "παρ", "σαβ", "κυρ",
  "δευτερα", "τριτη", "τεταρτη", "πεμπτη", "παρασκευη", "σαββατο", "κυριακη",
  "mo", "di", "mi", "do", "fr", "sa", "so",
  "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag",
]);

/**
 * A message that is nothing but one or two dates, answering the check-in or
 * check-out question ("29.08.2027", "29/8 - 2/9", "Sun, 29 August 2027").
 * The app applies it directly: no wait for the AI interpreter, and the date
 * goes to the field that was asked. Past dates are kept so the booking flow
 * can ask "did you mean next year?". Anything else returns null.
 */
export function plainDateAnswerCommand(
  message: string,
  context: RoomFinderConversationContext = {},
): RoomFinderCommand | null {
  const step = context.currentStep;
  if (step !== "checkin" && step !== "checkout") return null;
  const text = message.trim();
  if (!text || text.length > 80) return null;

  const leftover = normalizeText(text)
    .replace(new RegExp(`${WORD_START}(?:${MONTH_PATTERN})${WORD_END}`, "gu"), match => `${match.slice(0, match.search(/[\p{L}\p{N}]/u))} `)
    .replace(/[\d\s\/.,\-–—:'’()]+/gu, " ")
    .split(/\s+/)
    .filter(word => word && !DATE_ANSWER_FILLERS.has(word));
  if (leftover.length) return null;

  const dates = extractDates(text, todayInAthensIso(), step === "checkout" ? context.checkin || "" : "");
  const language = context.language || "en";
  if (dates.length === 2) {
    return { language, replyMode: "execute", actions: [{ type: "set_stay_dates", checkin: dates[0].value, checkout: dates[1].value }] };
  }
  if (dates.length === 1) {
    return { language, replyMode: "execute", actions: [{ type: "set_stay_dates", [step]: dates[0].value }] };
  }
  return null;
}
