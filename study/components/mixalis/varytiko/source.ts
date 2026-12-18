/**
 * Από πού είναι κάθε άσκηση: πηγή, αριθμός, είδος. Το src των ασκήσεων είναι
 * σύντομο (π.χ. «Βιβλίο 10.68», «Τράπεζα 16461 · Θέμα 4»)· εδώ γίνεται
 * κατανοητό για τον μαθητή.
 */
export type SrcInfo = {
  /** Πηγή, π.χ. «Καρατζίκος» ή «Τράπεζα Θεμάτων». */
  from: string;
  /** Αριθμός ή περιγραφή, π.χ. «άσκηση 10.68» ή «θέμα 16461 · Θέμα Δ». */
  num: string;
  /** Σύντομη ετικέτα για λίστες παρόμοιων, π.χ. «Καρατζίκος 10.68». */
  short: string;
};

const OWN: Record<string, { from: string; num: string }> = {
  // Giancoli, Physics: Principles with Applications, κεφ. 5 (δική μας διατύπωση και νούμερα)
  "Γη και Σελήνη · 3ος νόμος": { from: "Giancoli, κεφ. 5", num: "παρανόηση 8 (δική μας διατύπωση)" },
  "Αντίστροφο πρόβλημα": { from: "Giancoli, κεφ. 5", num: "πρόβλημα 31 (δικά μας νούμερα)" },
  "Εργαλείο που ξεφεύγει": { from: "Giancoli, κεφ. 5", num: "ερώτηση 16 (δική μας διατύπωση)" },
  "Εκτόξευση προς ανατολάς": { from: "Giancoli, κεφ. 5", num: "ερώτηση 15 (δική μας διατύπωση)" },
  "Τεχνητή βαρύτητα": { from: "Giancoli, κεφ. 5", num: "πρόβλημα 55 (δικά μας νούμερα)" },
  "Δορυφόρος «ξυστά» · μόνο η πυκνότητα μετράει": { from: "Giancoli, κεφ. 5", num: "πρόβλημα 56 (δικά μας νούμερα)" },
  // OpenStax University Physics 1, κεφ. 13
  "mgh σε ύψος R": { from: "OpenStax, κεφ. 13.3", num: "παράδειγμα 13.6 (δικά μας νούμερα)" },
  "Πότε «αρκεί» το mgh": { from: "OpenStax, κεφ. 13.3", num: "ερώτηση ελέγχου 13.3 (δική μας διατύπωση)" },
  "mgh · θεωρία": { from: "OpenStax, κεφ. 13.3", num: "δική μας ερώτηση θεωρίας" },
  "Άλλος πλανήτης": { from: "OpenStax, κεφ. 13.2", num: "παράδειγμα 13.5 (δικά μας νούμερα)" },
  "Ζυγαριά: πόλοι και Ισημερινός": { from: "OpenStax, κεφ. 13.2", num: "δική μας ερώτηση θεωρίας" },
  "Σύνδεση με δορυφόρο": { from: "OpenStax, κεφ. 13.2", num: "παράδειγμα 13.5 (δική μας διατύπωση)" },
  "Σε ύψος R": { from: "OpenStax, κεφ. 13.4", num: "παράδειγμα 13.12 (δικά μας νούμερα)" },
  "Τροχιά ή διαφυγή;": { from: "OpenStax, κεφ. 13.4", num: "παράδειγμα 13.12 (δικά μας νούμερα)" },
  "Παγίδα": { from: "OpenStax, κεφ. 13.4", num: "δική μας ερώτηση θεωρίας" },
  // Υλικονέτ (ylikonet.gr)
  "Αβαρία · θεωρία": { from: "Υλικονέτ", num: "δική μας ερώτηση θεωρίας" },
  "Ζυγαριά στον διαστημικό σταθμό": { from: "Υλικονέτ", num: "δική μας άσκηση" },
  "Τραπέζι σε δορυφόρο": { from: "Υλικονέτ", num: "«Ο δορυφόρος, η ταχύτητα διαφυγής και οι τριβές» (δικά μας νούμερα)" },
  "Συνάντηση δύο δορυφόρων": { from: "Υλικονέτ", num: "«Έκλειψη ηλίου σε δορυφόρο» (δικά μας νούμερα)" },
  "Αντίθετες φορές": { from: "Υλικονέτ", num: "«Έκλειψη ηλίου σε δορυφόρο» (δικά μας νούμερα)" },
  "Kepler + συνάντηση": { from: "Υλικονέτ", num: "«Έκλειψη ηλίου σε δορυφόρο» (δικά μας νούμερα)" },
  "Γεωστατικός δορυφόρος": { from: "Υλικονέτ", num: "«Διαστημικός ανελκυστήρας» (δικά μας νούμερα)" },
  "Γεωστατικός · θεωρία": { from: "Υλικονέτ", num: "δική μας ερώτηση θεωρίας" },
  // Διαγράμματα: στο ύφος των Θεμάτων Β της Τράπεζας
  "Διάγραμμα g–r": { from: "Στο ύφος της Τράπεζας", num: "δική μας ερώτηση διαγράμματος" },
  "Διάγραμμα V–r": { from: "Στο ύφος της Τράπεζας", num: "δική μας ερώτηση διαγράμματος" },
  "Ευθεία από την αρχή": { from: "Στο ύφος της Τράπεζας", num: "δική μας ερώτηση διαγράμματος" },
  "Ενέργειες δορυφόρου": { from: "Στο ύφος της Τράπεζας", num: "δική μας ερώτηση διαγράμματος" },
  "Διαβάζω τιμή από διάγραμμα": { from: "Στο ύφος της Τράπεζας", num: "δική μας ερώτηση διαγράμματος" },
};

export function describeSrc(src: string): SrcInfo {
  const own = OWN[src];
  if (own) return { ...own, short: `${own.from}: ${src}` };

  const isaac = src.match(/^Isaac (F[\d.]+(?:, F[\d.]+)*(?: και F[\d.]+)?)(?: · (.+))?$/);
  if (isaac) {
    const [, ids, note] = isaac;
    const many = /,| και /.test(ids);
    return {
      from: "Isaac Science (Cambridge)",
      num: `${many ? "ερωτήσεις" : "ερώτηση"} ${ids} του βιβλίου Essential Pre-University Physics${note ? ` (${note})` : ""}`,
      short: `Isaac ${ids}`,
    };
  }

  const gia = src.match(/^Giancoli §([\d-]+)(?: · (.+))?$/);
  if (gia) {
    const [, sec, note] = gia;
    return {
      from: "Giancoli, Physics: Principles with Applications",
      num: `κεφ. 5, §${sec}${note ? ` (${note})` : ""}`,
      short: `Giancoli §${sec}`,
    };
  }

  const cam = src.match(/^Cambridge (.+?)(?: · (.+))?$/);
  if (cam) {
    const [, id, note] = cam;
    return {
      from: "Cambridge International AS & A Level Physics",
      num: `κεφ. 18, ${id}${note ? ` (${note})` : ""}`,
      short: `Cambridge ${id}`,
    };
  }

  const pvl = src.match(/^(?:Αφίσα )?PVL(?: ([^·]+?))?(?: · (.+))?$/);
  if (pvl) {
    const [, topic, note] = pvl;
    return {
      from: "Αφίσες φυσικής PVL",
      num: `${topic ? `αφίσα «${topic}»` : "αφίσα"}${note ? ` (${note})` : ""}`,
      short: `PVL${topic ? ` ${topic}` : ""}`,
    };
  }

  const book = src.match(/^Βιβλίο (.+)$/);
  if (book) {
    const rest = book[1];
    if (/λυμένη/.test(rest)) {
      const n = rest.match(/^[\d.]+/)?.[0] ?? rest;
      const same = rest.match(/ίδια μορφή: ([\d.]+)/)?.[1];
      return {
        from: "Καρατζίκος",
        num: `λυμένο παράδειγμα ${n}${same ? ` (ίδια μορφή με την άσκηση ${same})` : ""}`,
        short: `Καρατζίκος ${n}`,
      };
    }
    const many = / και /.test(rest);
    return { from: "Καρατζίκος", num: `${many ? "ασκήσεις" : "άσκηση"} ${rest}`, short: `Καρατζίκος ${rest}` };
  }

  const tr = src.match(/^Τράπεζα (.+?) · (.+)$/);
  if (tr) {
    const [, ids, part] = tr;
    const many = / και /.test(ids);
    let what = part;
    let tag = `Β ${part}`;
    if (/^Θέμα 4$/.test(part)) {
      what = "Θέμα Δ (πρόβλημα)";
      tag = "Δ";
    } else if (/^4\./.test(part)) {
      what = `Θέμα Δ, ερωτήματα ${part}`;
      tag = `Δ ${part}`;
    } else if (/^2\./.test(part)) {
      what = `Θέμα Β, ερώτημα ${part}`;
    }
    return { from: "Τράπεζα Θεμάτων", num: `${many ? "θέματα" : "θέμα"} ${ids} · ${what}`, short: `Τράπεζα ${ids} (${tag})` };
  }

  const tr0 = src.match(/^Τράπεζα (\d+)$/);
  if (tr0) return { from: "Τράπεζα Θεμάτων", num: `θέμα ${tr0[1]}`, short: `Τράπεζα ${tr0[1]}` };

  return { from: "Δική μας άσκηση", num: src, short: src };
}

/** Το src της λυμένης άσκησης μιας περίπτωσης, από το πεδίο «given» (π.χ. «… (Βιβλίο 10.42).»). */
export function workedSrc(given: string): string | null {
  const m = given.match(/\(((?:Βιβλίο|Τράπεζα|Isaac|Giancoli|Cambridge|Αφίσα PVL) [^()]*?)\)\.?\s*$/);
  return m ? m[1] : null;
}
