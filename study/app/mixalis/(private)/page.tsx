import Link from "next/link";
import { Monitor } from "lucide-react";
import { listPhysicsCourses } from "@/lib/mixalis/db";
import { LessonProgress, StudyOverview } from "@/components/mixalis/study/StudyOverview";

type SubLink = { label: string; href: string };
type Lesson = {
  title: string;
  subtitle: string;
  href: string;
  links: SubLink[];
  pdf?: string;
  plain?: boolean; // served outside Next routing (static HTML route)
  study?: string; // key used by the ✓ / ★ study marks
};
type Subject = {
  key: string;
  name: string;
  badge: string;
  accent: string; // tailwind classes for the accent bar / badge
  soft: string;
  lessons: Lesson[];
};

const SUBJECTS: Subject[] = [
  {
    key: "fysiki-prosanatolismou",
    name: "Φυσική Προσανατολισμού",
    badge: "Φ",
    accent: "bg-[#2f5d8a] text-white",
    soft: "bg-[#e6eef6] text-[#24496d]",
    lessons: [
      {
        title: "Ομαλή κυκλική κίνηση",
        subtitle: "Το βασικό μάθημα: επιτάχυνση, κεντρομόλος δύναμη, στροφές με κλίση, λυμένα, ασκήσεις και Τράπεζα Θεμάτων.",
        href: "/mixalis/omali",
        links: [
          { label: "Επιτάχυνση", href: "/mixalis/omali#epitaxynsi" },
          { label: "Δύναμη", href: "/mixalis/omali#dynami" },
          { label: "Κλίση", href: "/mixalis/omali#klisi" },
          { label: "Δίσκος & τροχοί", href: "/mixalis/omali#diskos" },
          { label: "Εργαστήριο", href: "/mixalis/omali#lab" },
          { label: "Λυμένα", href: "/mixalis/omali#paradeigmata" },
          { label: "Ασκήσεις", href: "/mixalis/omali#askiseis" },
          { label: "Θέμα 2", href: "/mixalis/omali#thema2" },
          { label: "Τράπεζα Θεμάτων", href: "/mixalis/omali#trapeza" },
          { label: "Τυπολόγιο", href: "/mixalis/omali#typologio" },
          { label: "Τεστ", href: "/mixalis/omali#test" },
        ],
      },
      {
        title: "Κυκλική κίνηση · τυπολόγιο",
        subtitle: "Όλοι οι τύποι της κυκλικής κίνησης με κινούμενα σχέδια.",
        href: "/mixalis/omali2",
        links: [],
        pdf: "/mixalis/omali-typologio-A4.pdf",
      },
      {
        title: "Βολές · τυπολόγιο",
        subtitle: "Πλάγια και οριζόντια βολή: σχέδιο τροχιάς, όλοι οι τύποι και εξήγηση με αριθμούς για τον καθένα.",
        href: "/mixalis/voli",
        links: [
          { label: "Μέγιστο ύψος", href: "/mixalis/voli#k6" },
          { label: "Βεληνεκές", href: "/mixalis/voli#k7" },
          { label: "Οριζόντια βολή", href: "/mixalis/voli#k8" },
        ],
      },
      {
        title: "Έργο, Ενέργεια και Ισχύς",
        subtitle: "Τυπολόγιο 20 περιπτώσεων με κινούμενο σχέδιο για κάθε κουτάκι, εργαστήριο, 8 λυμένες ασκήσεις και τεστ. Εκτυπώνεται σε A4.",
        href: "/mixalis/ergo",
        study: "ergo",
        links: [
          { label: "Τυπολόγιο", href: "/mixalis/ergo#typoi" },
          { label: "Εργαστήριο", href: "/mixalis/ergo#ergastirio" },
          { label: "Λυμένες ασκήσεις", href: "/mixalis/ergo#askiseis" },
          { label: "Τεστ", href: "/mixalis/ergo#test" },
        ],
      },
      {
        title: "Ορμή και κρούσεις",
        subtitle: "Σε 4 βήματα: θεωρία και τυπολόγιο, εξάσκηση, Τράπεζα Θεμάτων, σύνθετες ασκήσεις.",
        href: "/mixalis/ormi",
        study: "ormi",
        links: [
          { label: "1 · Θεωρία & τυπολόγιο", href: "/mixalis/ormi" },
          { label: "2 · Εξάσκηση", href: "/mixalis/ormi/askiseis" },
          { label: "3 · Τράπεζα Θεμάτων", href: "/mixalis/ormi/trapeza" },
          { label: "4 · Σύνθετες", href: "/mixalis/ormi2" },
        ],
        pdf: "/mixalis/ormi-typologio-A4.pdf",
      },
    ],
  },
  {
    key: "fysiki-genikis",
    name: "Φυσική Γενικής Παιδείας",
    badge: "Φ",
    accent: "bg-[#6a4c93] text-white",
    soft: "bg-[#efe9f6] text-[#4f3772]",
    lessons: [
      {
        title: "Ηλεκτρικό πεδίο",
        subtitle: "Ένταση, ομογενές πεδίο, δυναμική ενέργεια, δυναμικό και πυκνωτής, με εισαγωγή και κινούμενα σχέδια.",
        href: "/mixalis/pedio",
        study: "pedio",
        links: [{ label: "Εισαγωγή", href: "/mixalis/pedio#eisagogi" }],
        pdf: "/mixalis/pedio-typologio-A4.pdf",
      },
      {
        title: "Πυκνωτές",
        subtitle: "Η θεωρία με κίνηση σε 24 διαφάνειες και quiz με όλες τις ερωτήσεις θεωρίας του Σαββάλα και του Καρατζίκου.",
        href: "/mixalis/pyknotis",
        study: "pyknotis",
        links: [
          { label: "1. Θεωρία", href: "/mixalis/pyknotis#theoria" },
          { label: "2. Quiz", href: "/mixalis/pyknotis#quiz" },
        ],
      },
      {
        title: "Φυλλάδιο Καρδάμυλα",
        subtitle: "Ηλεκτρικό πεδίο · 1.3 Δυναμικό: οι 22 ασκήσεις του φυλλαδίου για να τις ξαναλύσεις.",
        href: "/mixalis/pedio/kardamyla",
        study: "kardamyla",
        links: [],
      },
      {
        title: "Βαρυτικό πεδίο · Πίστες",
        subtitle: "7 πίστες και τελική μάχη: θεωρία βήμα-βήμα, παραδείγματα, μάχες με αστέρια και ασκήσεις.",
        href: "/mixalis/varytiko-pistes",
        links: [],
      },
      {
        title: "Βαρυτικό πεδίο",
        subtitle: "5 βήματα: θεωρία με κίνηση, εύκολες ασκήσεις, 15 περιπτώσεις θεωρίας, 18 περιπτώσεις προβλημάτων (βιβλίο + Τράπεζα) και 6 τεστ με χρονόμετρο.",
        href: "/mixalis/varytiko",
        study: "varytiko",
        links: [
          { label: "★ Οι 6 ιστορίες", href: "/mixalis/varytiko#istories" },
          { label: "1. Θεωρία", href: "/mixalis/varytiko#theoria" },
          { label: "Θεωρία βιβλίου", href: "/mixalis/varytiko#vivlio" },
          { label: "2. Ασκήσεις", href: "/mixalis/varytiko#askiseis" },
          { label: "3. Θεωρία-περιπτώσεις", href: "/mixalis/varytiko#periptoseis-theorias" },
          { label: "4. Προβλήματα", href: "/mixalis/varytiko#periptoseis-provlimaton" },
          { label: "★ Παγίδες", href: "/mixalis/varytiko#pagides" },
          { label: "5. Τεστ", href: "/mixalis/varytiko#tests" },
        ],
      },
      {
        title: "Βαρυτικό πεδίο · Θέμα 2: προπόνηση",
        subtitle: "Επιλογή και αιτιολόγηση όπως στην Τράπεζα: από εύκολες σε δύσκολες, βρίσκει τι μπερδεύεις και σου δίνει ασκήσεις ίδιας λογικής μέχρι να το ξεπεράσεις.",
        href: "/mixalis/varytiko/thema2",
        links: [],
      },
      {
        title: "Βαρυτικό πεδίο · Quiz Θέματος 2",
        subtitle: "40 ερωτήσεις από όλη την ύλη σε μορφή Τράπεζας Θεμάτων: εύκολες, μέτριες και δύσκολες, με λύση βήμα βήμα.",
        href: "/mixalis/varytiko/quiz",
        links: [],
      },
    ],
  },
  {
    key: "mathimatika",
    name: "Μαθηματικά",
    badge: "Μ",
    accent: "bg-[#b5562a] text-white",
    soft: "bg-[#f8e9e0] text-[#86391a]",
    lessons: [
      {
        title: "Η Ευθεία στο Επίπεδο",
        subtitle: "Κεφάλαιο 2 (σχολικό §2.1–2.3 και Μπάρλας 6–8): κλίση, παραλληλία-καθετότητα, εξίσωση, γενική μορφή, παράμετροι, απόσταση και εμβαδόν. Ζωντανά σχήματα που σέρνεις, παγίδες, μάχες με αστέρια και ασκήσεις από εύκολες μέχρι πολύ δύσκολες με πλήρεις λύσεις.",
        href: "/mixalis/efthia",
        plain: true,
        links: [],
      },
      {
        title: "Εσωτερικό γινόμενο: οι περιπτώσεις ασκήσεων",
        subtitle: "25 περιπτώσεις: τι θα σου ζητήσουν, τι σκέφτεσαι και τι κάνεις, με λυμένο παράδειγμα για καθεμία. Μαζί προβολή και σύνδεση με τη Φυσική.",
        href: "/mixalis/esoteriko",
        study: "esoteriko",
        links: [
          { label: "Τι σου ζητάνε", href: "/mixalis/esoteriko#protakinisi" },
          { label: "Τυπολόγιο", href: "/mixalis/esoteriko#typologio" },
          { label: "Τι σημαίνει", href: "/mixalis/esoteriko#noima" },
          { label: "Φυσική", href: "/mixalis/esoteriko#fysiki" },
          { label: "Α · Συντεταγμένες", href: "/mixalis/esoteriko#syntetagmenes" },
          { label: "Β · Μέτρα και γωνίες", href: "/mixalis/esoteriko#metra" },
          { label: "Γ · Θέμα 4", href: "/mixalis/esoteriko#thema4" },
          { label: "Τράπεζα Θεμάτων", href: "/mixalis/esoteriko#trapeza" },
        ],
      },
      {
        title: "Διανύσματα: συντεταγμένες",
        subtitle: "Θεωρία με κινούμενα σχέδια, θέματα Τράπεζας Θεμάτων λυμένα βήμα-βήμα και εξάσκηση.",
        href: "/mixalis/dianismata",
        links: [
          { label: "Θεωρία", href: "/mixalis/dianismata#theoria" },
          { label: "Τράπεζα Θεμάτων", href: "/mixalis/dianismata#trapeza" },
          { label: "Εξάσκηση", href: "/mixalis/dianismata#eksaskisi" },
        ],
      },
      {
        title: "Διάνυσμα: πέρα από το βέλος",
        subtitle: "Συνιστώσες Fx, Fy με τριγωνομετρία: κανόνας της γωνίας, κεκλιμένο, λυμένα παραδείγματα και προπόνηση με απεριόριστες ασκήσεις.",
        href: "/mixalis/dianisma",
        links: [
          { label: "12 ιδέες", href: "/mixalis/dianisma#ideas" },
          { label: "Τριγωνομετρία", href: "/mixalis/dianisma#trig" },
          { label: "Εργαστήριο", href: "/mixalis/dianisma#lab" },
          { label: "Πότε ημ, πότε συν", href: "/mixalis/dianisma#rule" },
          { label: "Παραδείγματα", href: "/mixalis/dianisma#examples" },
          { label: "Προπόνηση Fx/Fy", href: "/mixalis/dianisma#trainer" },
          { label: "Τεστ", href: "/mixalis/dianisma#quiz" },
          { label: "Τυπολόγιο", href: "/mixalis/dianisma#summary" },
        ],
      },
    ],
  },
  {
    key: "biologia",
    name: "Βιολογία",
    badge: "Β",
    accent: "bg-[#2453d4] text-white",
    soft: "bg-[#dcefff] text-[#1c3f9e]",
    lessons: [
      {
        title: "Η επίθεση του μικροβίου",
        subtitle: "Ύλη ωριαίου διαγωνίσματος (σ. 9–14, 18, 23–26, 31–40): ομοιόσταση, μικροοργανισμοί, μετάδοση και αντιβιοτικά, μη ειδική και ειδική άμυνα. Πίστες με κινούμενα σχήματα, μάχες με αστέρια και 27 θέματα της Τράπεζας Θεμάτων με λύσεις βήμα βήμα.",
        href: "/mixalis/biologia1",
        plain: true,
        links: [],
      },
    ],
  },
  {
    key: "ximeia",
    name: "Χημεία",
    badge: "Χ",
    accent: "bg-[#0b7a6a] text-white",
    soft: "bg-[#ddf0ec] text-[#08584d]",
    lessons: [
      {
        title: "Οργανική χημεία · όλα σε μία σελίδα",
        subtitle: "Σαββάλας κεφάλαια 1–4 σε 28 σταθμούς: με απλά λόγια, 🔬 εργαστήριο (χτίσε μόριο, σκάλα ομόλογης σειράς, πάτα άνθρακα για την ταγή, χτίσε όνομα, βρες όλα τα ισομερή), 🎮 παιχνίδι και κουίζ σε κάθε σταθμό, κάρτες με 54 ασκήσεις και τελικό τεστ.",
        href: "/mixalis/organiki",
        study: "organiki",
        plain: true,
        links: [
          { label: "1 · Εισαγωγή", href: "/mixalis/organiki#s1-1" },
          { label: "Χαρακτηριστικές ομάδες", href: "/mixalis/organiki#s1-6" },
          { label: "2 · Ομόλογες σειρές", href: "/mixalis/organiki#s2-1" },
          { label: "Αλκύλια", href: "/mixalis/organiki#s2-6" },
          { label: "Πρωτοταγές…", href: "/mixalis/organiki#s2-7" },
          { label: "3 · Ονοματολογία", href: "/mixalis/organiki#s3-1" },
          { label: "4 · Ισομέρεια", href: "/mixalis/organiki#s4-1" },
          { label: "Τελικό τεστ", href: "/mixalis/organiki#test" },
          { label: "Λάθη στις σημειώσεις", href: "/mixalis/organiki#lathi" },
        ],
      },
      {
        title: "Ισομέρεια · η μεθοδολογία του καθηγητή",
        subtitle: "Η συνταγή ΣΣΘΟ (Σειρά → Σκελετοί → Θέσεις → Ονόματα) με τον καθηγητή να εξηγεί: ανιχνευτής οικογένειας, οι 9 σκελετοί ένας-ένας, παιχνίδι παγίδων, εργαστήριο με αποστολές, παιχνίδι «πόσα H;», λυμένα βήμα-βήμα, τεστ και κάρτες μνήμης.",
        href: "/mixalis/isomereia-methodos",
        links: [
          { label: "1 · Ομόλογες σειρές", href: "/mixalis/isomereia-methodos#step1" },
          { label: "2 · Σκελετοί", href: "/mixalis/isomereia-methodos#step2" },
          { label: "3 · Εργαστήριο θέσεων", href: "/mixalis/isomereia-methodos#step3" },
          { label: "4 · Ονοματολογία", href: "/mixalis/isomereia-methodos#step4" },
          { label: "Λυμένα", href: "/mixalis/isomereia-methodos#examples" },
          { label: "Τεστ", href: "/mixalis/isomereia-methodos#quiz" },
          { label: "Κάρτες μνήμης", href: "/mixalis/isomereia-methodos#kartes" },
        ],
      },
      {
        title: "Ισομέρεια · μάθημα βήμα-βήμα",
        subtitle: "Ίδια κομμάτια, διαφορετικές κατασκευές: απλή εξήγηση, 🎮 παιχνίδι «Ποιο είδος;», η μέθοδος σε 4 βήματα (οικογένεια → σκελετοί → θέσεις → ονόματα), 5 λυμένα παραδείγματα βήμα-βήμα, ασκήσεις με υπόδειξη και λύση, τελικό τεστ.",
        href: "/mixalis/isomereia",
        plain: true,
        links: [
          { label: "Η ιδέα", href: "/mixalis/isomereia#idea" },
          { label: "Τα είδη", href: "/mixalis/isomereia#eidi" },
          { label: "Παιχνίδι", href: "/mixalis/isomereia#paixnidi" },
          { label: "Η μέθοδος", href: "/mixalis/isomereia#methodos" },
          { label: "Βήμα-βήμα", href: "/mixalis/isomereia#paradeigmata" },
          { label: "Ασκήσεις", href: "/mixalis/isomereia#askiseis" },
          { label: "Τεστ", href: "/mixalis/isomereia#test" },
        ],
      },
    ],
  },
  {
    key: "pliroforiki",
    name: "Πληροφορική",
    badge: "IT",
    accent: "bg-[#235b80] text-white",
    soft: "bg-[#e0eef6] text-[#235b80]",
    lessons: [
      {
        title: "Βασικές έννοιες αλγορίθμων",
        subtitle: "Ενότητα 2 · 7 διαδραστικά μαθήματα, διαγράμματα ροής, DIV/MOD, τελεστές, ασκήσεις και διαγωνίσματα.",
        href: "/mixalis/it",
        links: [],
      },
    ],
  },
  {
    key: "diploma",
    name: "Δίπλωμα μηχανής",
    badge: "🏍",
    accent: "bg-[#2c2825] text-white",
    soft: "bg-[#e9e2d8] text-[#4a3f36]",
    lessons: [
      {
        title: "Ερωτήσεις θεωρίας",
        subtitle: "Εξάσκηση στις ερωτήσεις του βιβλίου. Κρατάει τα λάθη και τα ξαναρωτάει μέχρι να τα μάθεις.",
        href: "/mixalis/drive",
        links: [],
      },
    ],
  },
];

function L({ href, plain, className, children }: { href: string; plain?: boolean; className: string; children: React.ReactNode }) {
  // The organic chemistry lesson is a standalone HTML route, so use a plain anchor for it.
  if (plain) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} prefetch={false} className={className}>
      {children}
    </Link>
  );
}

export default async function MixalisDashboardPage() {
  const courses = await listPhysicsCourses();

  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col gap-5 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">Β΄ Λυκείου</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Τα μαθήματα του Μιχάλη</h1>
          </div>
          <form action="/mixalis/auth/logout" method="post">
            <button type="submit" className="rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm font-medium transition hover:bg-[#f7f4ef]">
              Αποσύνδεση
            </button>
          </form>
        </header>

        <StudyOverview />

        <nav aria-label="Αντικείμενα" className="mb-8 flex flex-wrap gap-2">
          <Link href="/mixalis/it" prefetch={false} className="inline-flex items-center gap-2 rounded-full bg-[#235b80] px-4 py-2 text-sm font-semibold text-white hover:bg-[#19435f]">
            <Monitor className="h-5 w-5" aria-hidden="true" /> Πληροφορική
          </Link>
          {SUBJECTS.filter((s) => s.key !== "pliroforiki").map((s) => (
            <a key={s.key} href={`#${s.key}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${s.soft}`}>
              {s.name}
            </a>
          ))}
        </nav>

        <div className="space-y-10">
          {SUBJECTS.map((s) => (
            <section key={s.key} id={s.key} className="scroll-mt-6">
              <div className="mb-4 flex items-center gap-3">
                <span className={`grid h-10 w-10 place-items-center rounded-xl text-lg font-bold ${s.accent}`}>{s.key === "pliroforiki" ? <Link href="/mixalis/it" prefetch={false} aria-label="Άνοιγμα Πληροφορικής" className="grid h-full w-full place-items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"><Monitor className="h-6 w-6" aria-hidden="true" /></Link> : s.badge}</span>
                <h2 className="text-2xl font-semibold tracking-tight">{s.name}</h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {s.lessons.map((lesson) => (
                  <article key={lesson.href} className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:shadow-md">
                    <div className={`h-1.5 ${s.accent}`} />
                    <div className="flex flex-col gap-3 p-5">
                      <div className="flex items-start justify-between gap-2">
                        <L href={lesson.href} plain={lesson.plain} className="group">
                          <h3 className="text-lg font-semibold tracking-tight group-hover:underline sm:text-xl">{lesson.title}</h3>
                        </L>
                        {lesson.pdf ? (
                          <a
                            href={lesson.pdf}
                            target="_blank"
                            rel="noopener"
                            className="shrink-0 rounded-full border border-black/10 bg-[#fbf8f3] px-2.5 py-0.5 text-xs font-semibold text-[#5f5045] hover:bg-[#f3efe8]"
                            aria-label={`Τυπολόγιο A4: ${lesson.title}`}
                          >
                            A4
                          </a>
                        ) : null}
                      </div>
                      {lesson.study ? <LessonProgress lesson={lesson.study} /> : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <details className="mt-12 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
          <summary className="cursor-pointer text-sm font-semibold uppercase tracking-[0.15em] text-[#857261]">
            Χώρος εργασίας (δημιουργία μαθημάτων Φυσικής)
          </summary>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/mixalis/sources"
              prefetch={false}
              className="rounded-xl bg-[#e9e0d5] px-4 py-2.5 text-sm font-semibold text-[#4d4138] transition hover:bg-[#ddd1c3]"
            >
              Βιβλιοθήκη πηγών
            </Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/mixalis/courses/${course.code}`}
                prefetch={false}
                className="group flex flex-col rounded-2xl border border-black/10 bg-[#faf8f5] p-5 transition hover:shadow-md"
              >
                <span className="text-xs font-medium text-[#8a817a]">
                  {course.chapterCount} κεφάλαια · {course.subchapterCount} υποκεφάλαια
                </span>
                <span className="mt-2 text-lg font-semibold group-hover:text-[#6d5848]">{course.title}</span>
                <span className="mt-3 text-sm font-semibold text-[#5f5045]">Άνοιγμα →</span>
              </Link>
            ))}
          </div>
        </details>
      </div>
    </main>
  );
}
