// The season (owner, 2026-12-29): 1 April – 31 October. Whatever exists in March counts in April
// and whatever exists in November counts in October. Capacity and free nights are April–October
// only. Pure, one place for every staff number.

export const SEASON_MONTHS = [4, 5, 6, 7, 8, 9, 10];

/** Nights and arrivals that count: from 1 March up to (not including) 1 December. */
export const countFrom = (season: number) => `${season}-03-01`;
export const countTo = (season: number) => `${season}-12-01`;

/** The season itself, for capacity and free nights: 1 April up to (not including) 1 November. */
export const seasonFrom = (season: number) => `${season}-04-01`;
export const seasonTo = (season: number) => `${season}-11-01`;

/** Season month of a day that counts: March → April, November → October. */
export const seasonMonth = (day: string) => Math.min(10, Math.max(4, Number(day.slice(5, 7))));

export const SEASON_NOTE = "Ο Μάρτιος μετράει στον Απρίλιο και ο Νοέμβριος στον Οκτώβριο.";
