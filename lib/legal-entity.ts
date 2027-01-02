import { businessData } from "@/lib/structured-data";

/**
 * Who runs the business, as shown on the legal pages (π.δ. 131/2003 art. 4, GDPR art. 13).
 * Name as on the operating licences. A row stays hidden until its value is filled in.
 */
export const legalEntity = {
  name: { el: "Ευστράτιος Βουλαμάνδης", latin: "Efstratios Voulamandis" },
  address: { el: "Δημάρχου Καλβοκορέση 117, 82100 Χίος", latin: "Dimarchou Kalvokoressi 117, 82100 Chios, Greece" },
  phone: businessData.telephone,
  email: businessData.email,
  vatNumber: "141719755" as string | null,
  gemiNumber: null as string | null,
};
