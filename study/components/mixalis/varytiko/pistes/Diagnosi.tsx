"use client";

// Διάγνωση πριν από το κεφάλαιο: 8 σύντομες ερωτήσεις, μία τη φορά, χωρίς βαθμό και χωρίς χρόνο.
// Οι 5 πρώτες είναι προηγούμενη ύλη που χρειάζεται, οι 3 τελευταίες δείχνουν τι ξέρει ήδη από το κεφάλαιο.
import { useEffect, useState } from "react";
import { Rich } from "../thema2/Thema2Gym";

const KEY = "mixalis-varytiko-diagnosi-v1";

type DQ = {
  /** Τι ελέγχει. */
  skill: string;
  stem: string;
  opts: [string, string, string];
  ok: 0 | 1 | 2;
  /** Για κάθε λάθος επιλογή: τι δεν κατάλαβε. */
  wrong: Record<number, string>;
  /** Σύντομη υπενθύμιση. */
  remind: string;
  /** Πού θα το χρειαστεί. */
  need: string;
  /** Μόνο στις ερωτήσεις του κεφαλαίου: η πίστα (0 = πρώτη). */
  pista?: number;
};

const QS: DQ[] = [
  {
    skill: "Το τετράγωνο στον παρονομαστή",
    stem: "Στον τύπο y = 100/x², το x από 1 γίνεται 2. Το y:",
    opts: ["γίνεται το μισό", "γίνεται το ένα τέταρτο", "διπλασιάζεται"],
    ok: 1,
    wrong: { 0: "Διαίρεσες με το 2 και όχι με το 2² = 4.", 2: "Το x είναι στον παρονομαστή: όταν μεγαλώνει, το y μικραίνει." },
    remind: "Για x = 1: 100/1 = 100.\nΓια x = 2: 100/4 = 25, δηλαδή το ένα τέταρτο.\nΤο τετράγωνο δουλεύει και στο 2: 2² = 4.",
    need: "παντού, από την Πίστα 1",
  },
  {
    skill: "Αρνητικοί αριθμοί",
    stem: "Μια ποσότητα πάει από −64 σε −32. Η ποσότητα:",
    opts: ["μειώθηκε", "έμεινε ίδια", "αυξήθηκε"],
    ok: 2,
    wrong: { 0: "Κοίταξες τους αριθμούς χωρίς το μείον. Το −32 είναι πιο κοντά στο μηδέν, άρα είναι μεγαλύτερο.", 1: "Οι δύο τιμές είναι διαφορετικές: το −32 είναι πιο κοντά στο μηδέν." },
    remind: "Σκέψου θερμόμετρο: από −64 σε −32 βαθμούς ζεστάθηκε.\nΤο ίδιο και ένα χρέος: από 64 έγινε 32, άρα είσαι σε καλύτερη θέση.",
    need: "στο δυναμικό και στις ενέργειες, από την Πίστα 2",
  },
  {
    skill: "Δύναμη και επιτάχυνση",
    stem: "Η ίδια δύναμη σπρώχνει δύο κιβώτια, 1 kg και 10 kg, χωρίς τριβή. Μεγαλύτερη επιτάχυνση παίρνει:",
    opts: ["το κιβώτιο του 1 kg", "το κιβώτιο των 10 kg", "έχουν την ίδια επιτάχυνση"],
    ok: 0,
    wrong: { 1: "Η μεγάλη μάζα αντιστέκεται περισσότερο, άρα επιταχύνεται λιγότερο.", 2: "Ίδια είναι η δύναμη. Η επιτάχυνση είναι δύναμη διά μάζα." },
    remind: "a = F/m.\nΜε F = 10 N: το 1 kg παίρνει 10 m/s², τα 10 kg παίρνουν 1 m/s².",
    need: "στην Πίστα 1 (Γη και μήλο) και στην Πίστα 5 (δορυφόροι)",
  },
  {
    skill: "Διατήρηση της ενέργειας",
    stem: "Αφήνουμε μια πέτρα από ψηλά, χωρίς αέρα. Καθώς πέφτει, η κινητική και η δυναμική ενέργεια μαζί:",
    opts: ["μεγαλώνουν", "μένουν ίδιες", "μικραίνουν"],
    ok: 1,
    wrong: { 0: "Μεγαλώνει μόνο η κινητική. Τόσο ακριβώς μικραίνει η δυναμική.", 2: "Μικραίνει μόνο η δυναμική. Τόσο ακριβώς μεγαλώνει η κινητική." },
    remind: "Ψηλά: κινητική 0 J και δυναμική 50 J, σύνολο 50.\nΣτη μέση: 25 και 25, σύνολο 50.\nΚάτω: 50 και 0, σύνολο 50.\nΌταν δουλεύει μόνο το βάρος, το σύνολο μένει ίδιο.",
    need: "στις Πίστες 3, 4 και 5",
  },
  {
    skill: "Κυκλική κίνηση",
    stem: "Μια μπάλα δεμένη με σχοινί κάνει κύκλο με σταθερή ταχύτητα. Η συνολική δύναμη που δέχεται έχει κατεύθυνση:",
    opts: ["προς τα εκεί που κινείται", "προς τα έξω", "προς το κέντρο του κύκλου"],
    ok: 2,
    wrong: { 0: "Μια τέτοια δύναμη θα την έκανε να πηγαίνει όλο και πιο γρήγορα. Εδώ η ταχύτητα μένει σταθερή και αλλάζει μόνο η κατεύθυνση.", 1: "Αν κόψεις το σχοινί, η μπάλα φεύγει ευθεία. Άρα το σχοινί την τραβούσε προς τα μέσα." },
    remind: "Για να στρίβει συνεχώς, κάτι πρέπει να την τραβάει προς το κέντρο.\nΑυτή λέγεται κεντρομόλος δύναμη και έχει μέτρο m·υ²/r. Στον δορυφόρο, τη δουλειά του σχοινιού την κάνει το βάρος.",
    need: "στους δορυφόρους, στην Πίστα 5",
  },
  {
    skill: "Ο νόμος της έλξης",
    stem: "Δύο σώματα έλκονται με δύναμη 36 N. Αν η απόστασή τους γίνει 3 φορές μεγαλύτερη, έλκονται με:",
    opts: ["12 N", "4 N", "108 N"],
    ok: 1,
    wrong: { 0: "Διαίρεσες με 3. Η απόσταση είναι στο τετράγωνο, άρα διαιρώ με 9.", 2: "Πολλαπλασίασες. Όσο απομακρύνονται, η έλξη μικραίνει." },
    remind: "F = G·m₁·m₂/r².\nΤριπλάσια απόσταση: 3² = 9 φορές μικρότερη δύναμη. 36/9 = 4 N.",
    need: "στην Πίστα 1",
    pista: 0,
  },
  {
    skill: "Η ένταση ψηλά",
    stem: "Στο έδαφος g₀ = 10 N/kg. Σε ύψος όσο η ακτίνα της Γης, η ένταση είναι:",
    opts: ["5 N/kg", "10 N/kg", "2,5 N/kg"],
    ok: 2,
    wrong: { 0: "Η απόσταση από το κέντρο διπλασιάστηκε, σωστά. Θέλει όμως και τετράγωνο: 10/4.", 1: "Το g είναι σταθερό μόνο κοντά στο έδαφος. Εδώ έχεις ανέβει 6.400 km." },
    remind: "Από το κέντρο της Γης απέχεις τώρα 2R_Γ.\nΔιπλάσια απόσταση, 4 φορές μικρότερη ένταση: 10/4 = 2,5 N/kg.",
    need: "στην Πίστα 2",
    pista: 1,
  },
  {
    skill: "Ταχύτητα δορυφόρου",
    stem: "Δύο δορυφόροι, ένας ελαφρύς και ένας βαρύς, κάνουν τον ίδιο κύκλο γύρω από τη Γη. Πιο γρήγορα πάει:",
    opts: ["κανένας, έχουν ίδια ταχύτητα", "ο ελαφρύς", "ο βαρύς"],
    ok: 0,
    wrong: { 1: "Η μάζα του δορυφόρου διαγράφεται. Η ταχύτητα εξαρτάται μόνο από την απόσταση και τη μάζα της Γης.", 2: "Ο βαρύς δέχεται μεγαλύτερη έλξη, αλλά είναι και πιο δύσκολο να στρίψει. Τα δύο σβήνουν." },
    remind: "Έλξη = κεντρομόλος: G·M_Γ·m/r² = m·υ²/r. Η μάζα m είναι και στις δύο πλευρές και φεύγει.\nΈνας αστροναύτης έξω από τον σταθμό πάει δίπλα του με την ίδια ταχύτητα.",
    need: "στην Πίστα 5",
    pista: 4,
  },
];

/** Απάντηση: 0–2 η επιλογή, −1 «δεν ξέρω». */
type Saved = number[];
export const diagnosiDone = (): boolean => {
  try {
    return (JSON.parse(window.localStorage.getItem(KEY) || "[]") as Saved).length === QS.length;
  } catch {
    return false;
  }
};

function Lines({ t }: { t: string }) {
  return (
    <>
      {t.split("\n").map((x) => (
        <p key={x} className="mt-1">
          <Rich t={x} />
        </p>
      ))}
    </>
  );
}

export function Diagnosi({ onStart }: { onStart: (pista: number) => void }) {
  const [ans, setAns] = useState<Saved>([]);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => {
    try {
      const a = JSON.parse(window.localStorage.getItem(KEY) || "[]");
      if (Array.isArray(a)) setAns(a.slice(0, QS.length));
    } catch {
      /* ιδιωτική περιήγηση */
    }
  }, []);
  const save = (a: Saved) => {
    setAns(a);
    setPicked(null);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(a));
    } catch {
      /* ιδιωτική περιήγηση */
    }
  };

  if (ans.length >= QS.length) {
    const miss = QS.filter((q, k) => ans[k] !== q.ok);
    const old = miss.filter((q) => q.pista === undefined);
    const start = miss.find((q) => q.pista !== undefined)?.pista ?? null;
    const known = QS.filter((q, k) => ans[k] === q.ok);
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h3 className="text-2xl font-semibold">Από εδώ ξεκινάς</h3>
        <div className="rounded-2xl bg-[#fbf8f3] p-4 text-[16px] leading-7">
          {start === null ? (
            <p>Ξέρεις ήδη τις βασικές ιδέες. Πήγαινε με τη σειρά, αλλά ξεκίνα κάθε πίστα από τη Μάχη. Όπου κάνεις λάθος, διάβασε το βήμα που σου δείχνει.</p>
          ) : start === 0 ? (
            <p>Ξεκίνα από την Πίστα 1, από το πρώτο βήμα, και πήγαινε με τη σειρά.</p>
          ) : (
            <p>
              Τα πρώτα τα ξέρεις. Κάνε τη Μάχη {start === 1 ? "της Πίστας 1" : `στις Πίστες 1 ως ${start}`} για να βεβαιωθείς, και μετά διάβασε κανονικά από την Πίστα {start + 1}.
            </p>
          )}
          <button type="button" onClick={() => onStart(start === null ? 0 : start)} className="mt-3 min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
            Πάμε στην Πίστα {(start ?? 0) + 1} ▶
          </button>
        </div>
        {old.length ? (
          <div>
            <p className="font-semibold">Από παλιότερη ύλη, δες πρώτα αυτά:</p>
            <ul className="mt-2 space-y-2">
              {old.map((q) => (
                <li key={q.skill} className="rounded-2xl bg-[#eef3fc] px-4 py-3 text-[16px] leading-7">
                  <p className="font-bold">{q.skill}</p>
                  <Lines t={q.remind} />
                  <p className="mt-1 text-sm text-[#5b6577]">Θα το χρειαστείς {q.need}.</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {known.length ? (
          <p className="text-[16px] leading-7">
            <b>Τα ξέρεις ήδη:</b> {known.map((q) => q.skill.charAt(0).toLowerCase() + q.skill.slice(1)).join(", ")}.
          </p>
        ) : null}
        <button type="button" onClick={() => save([])} className="min-h-11 rounded-2xl border-2 border-black/15 px-4 py-2 font-semibold">
          Κάν’ το ξανά
        </button>
      </div>
    );
  }

  const i = ans.length;
  const q = QS[i];
  const right = picked === q.ok;
  return (
    <div className={`mx-auto max-w-3xl ${picked === null ? "" : "items-start gap-8 lg:grid lg:max-w-none lg:grid-cols-2"}`}>
      <div>
        {i === 0 && picked === null ? <p className="mb-3 rounded-2xl bg-[#fbf8f3] px-4 py-3 text-[16px] leading-7">8 σύντομες ερωτήσεις, χωρίς βαθμό και χωρίς χρόνο. Δείχνουν τι ξέρεις ήδη και από πού να ξεκινήσεις. Αν δεν ξέρεις κάτι, πες το: βοηθάει περισσότερο από το να μαντέψεις.</p> : null}
        <p className="text-sm font-semibold text-[#857261]">
          Ερώτηση {i + 1} από {QS.length} · {q.skill}
        </p>
        <p className="mt-2 text-[19px] leading-8">
          <Rich t={q.stem} />
        </p>
        <div className="mt-3 grid gap-2">
          {q.opts.map((t, k) => (
            <button
              key={`${i}-${k}`}
              type="button"
              disabled={picked !== null}
              onClick={() => setPicked(k)}
              className={`flex gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] leading-7 ${
                picked === null ? "border-black/10 bg-white hover:border-[#c9822f]" : k === q.ok ? "border-[#1f8a70] bg-[#e9f6f1]" : k === picked ? "border-[#d9342b] bg-[#fcecea]" : "border-black/5 opacity-60"
              }`}
            >
              <b>{["α", "β", "γ"][k]}</b>
              <span>
                <Rich t={t} />
              </span>
            </button>
          ))}
          {picked === null ? (
            <button type="button" onClick={() => setPicked(-1)} className="min-h-11 rounded-2xl px-4 py-2 text-left font-semibold text-[#5c534c] underline underline-offset-4">
              Δεν ξέρω
            </button>
          ) : null}
        </div>
      </div>
      {picked !== null ? (
        <div className="mt-4 space-y-3 text-[16px] leading-7 lg:mt-0" aria-live="polite">
          {right ? (
            <p className="rounded-2xl bg-[#e9f6f1] px-4 py-3 text-[#155c4b]">
              <b>Σωστά.</b> Έλεγξε αν το σκέφτηκες για τον ίδιο λόγο.
            </p>
          ) : picked >= 0 ? (
            <div className="rounded-2xl bg-[#fcecea] px-4 py-3 text-[#7c1d17]">
              <p className="font-bold">Τι πήγε στραβά</p>
              <p className="mt-1">
                <Rich t={q.wrong[picked]} />
              </p>
            </div>
          ) : null}
          <div className="rounded-2xl bg-[#eef3fc] px-4 py-3">
            <p className="font-bold">Γιατί</p>
            <Lines t={q.remind} />
          </div>
          <button type="button" onClick={() => save([...ans, picked])} className="min-h-11 rounded-2xl bg-[#c9822f] px-5 py-2 font-semibold text-white">
            {i + 1 < QS.length ? "Επόμενη ερώτηση ▶" : "Από πού ξεκινάω; ▶"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
