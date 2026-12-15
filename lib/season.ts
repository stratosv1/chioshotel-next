// The property's season runs March-October. Outside it there are normally no
// rooms for "this week", so the homepage points to the coming spring instead.
export function offSeasonSpringYear(now: Date = new Date()): number | null {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Athens",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  if (month >= 11) return year + 1;
  if (month <= 2) return year;
  return null;
}
