export type OfferIdentity = {
  roomId: string;
  unitId: string;
  alternativeCheckin?: string;
  alternativeCheckout?: string;
  alternativeShiftDays?: number;
  alternativeNightsLess?: number;
};

export function roomOfferKey(offer: OfferIdentity) {
  // Check-out is part of the key: a shorter stay and a shifted one can start on the same day.
  return `${offer.roomId}:${offer.unitId}:${offer.alternativeCheckin || ""}:${offer.alternativeCheckout || ""}`;
}

/**
 * Nearby-date offers of the same room form one group (one card with its
 * periods); every other offer stays on its own. Groups keep the order in which
 * they first appear. Within a group the closest period comes first: one night
 * less on the guest's own dates, then the smallest shift.
 */
export function groupOffersByRoom<T extends OfferIdentity>(offers: readonly T[]) {
  const groups = new Map<string, T[]>();
  for (const offer of offers) {
    const key = offer.alternativeCheckin ? `${offer.roomId}:${offer.unitId}:nearby` : roomOfferKey(offer);
    const group = groups.get(key);
    if (group) group.push(offer);
    else groups.set(key, [offer]);
  }
  const distance = (offer: T) => offer.alternativeNightsLess ? 0 : Math.abs(offer.alternativeShiftDays || 0);
  return [...groups.values()].map(group => group.sort((left, right) => distance(left) - distance(right)));
}

function distinctKeys(group: readonly OfferIdentity[], reserved: ReadonlySet<string>) {
  const keys: string[] = [];
  const seen = new Set<string>();

  for (const offer of group) {
    const key = roomOfferKey(offer);
    if (reserved.has(key) || seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
  }

  return keys;
}

export function hasDistinctOfferPlan(
  groups: readonly (readonly OfferIdentity[])[],
  reserved: ReadonlySet<string> = new Set<string>(),
) {
  if (groups.length === 0) return true;

  const options = groups
    .map(group => distinctKeys(group, reserved))
    .sort((left, right) => left.length - right.length);

  if (options.some(group => group.length === 0)) return false;

  const used = new Set(reserved);

  function assign(groupIndex: number): boolean {
    if (groupIndex >= options.length) return true;

    for (const key of options[groupIndex]) {
      if (used.has(key)) continue;
      used.add(key);
      if (assign(groupIndex + 1)) return true;
      used.delete(key);
    }

    return false;
  }

  return assign(0);
}

export function feasibleOffersForGroup<T extends OfferIdentity>(
  groups: readonly (readonly T[])[],
  groupIndex: number,
  reserved: ReadonlySet<string>,
) {
  const current = groups[groupIndex] || [];
  const remaining = groups.slice(groupIndex + 1);
  const seen = new Set<string>();

  return current.filter(offer => {
    const key = roomOfferKey(offer);
    if (reserved.has(key) || seen.has(key)) return false;
    seen.add(key);

    const nextReserved = new Set(reserved);
    nextReserved.add(key);
    return hasDistinctOfferPlan(remaining, nextReserved);
  });
}
