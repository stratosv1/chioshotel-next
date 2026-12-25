// Shared with the browser, so no voucher codes here.

/**
 * Up to 3 guests Beds24 and the site charge the same. From 4 guests the site adds a supplement
 * that Beds24 does not have (or Beds24 refuses the party), so those stays go through a request.
 */
export const MAX_ONLINE_GUESTS = 3;

/** Climate / municipal tax per room and night, added by Beds24 on top of the room price. */
export const CITY_TAX_PER_NIGHT = 2;
