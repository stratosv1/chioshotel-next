import "server-only";
import { getBeds24WriteToken } from "@/lib/crm/booking-notes";
import { buildSnapshotFromBeds24, type ProducerResult } from "./beds24-producer-core";

export { compareWithScript, fingerprintRows, UNITS, type CoreRow, type ProducerResult } from "./beds24-producer-core";

// Server side of the Booking Core producer (Beds24 → rows), see beds24-producer-core.ts.

export async function produceBookingCoreSnapshot(): Promise<ProducerResult> {
  const token = process.env.BEDS24_API_TOKEN?.trim() || (await getBeds24WriteToken());
  return buildSnapshotFromBeds24(token);
}
