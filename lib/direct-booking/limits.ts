// Shared by the Book now page and its API.

/** A 5th guest (Apartment 10) is only possible by prior agreement, so that stay goes through a request. */
export const MAX_ONLINE_GUESTS = 4;

/** Climate / municipal tax per room and night. */
export const CITY_TAX_PER_NIGHT = 2;

export const BREAKFAST_ADULT = 12;
export const BREAKFAST_CHILD = 7;

export function breakfastTotal(nights: number, adults: number, children: number) {
  return nights * (adults * BREAKFAST_ADULT + children * BREAKFAST_CHILD);
}
