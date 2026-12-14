import Link from "next/link";

// Official facts: LRN "Qualification Specification – LRN Level 1 Certificate in ESOL International (CEF B2)",
// qualification 601/8051/1 (lrnglobal.org). Section layout and practice tasks: LRN B2 past paper, January 2020.

const PARTS = [
  {
    name: "Listening",
    when: "30 λεπτά · 20 ερωτήσεις · 1 μονάδα η καθεμία = 20",
    sections: [
      "Section 1: 9 σύντομοι διάλογοι, μία ερώτηση ο καθένας (A, B ή C).",
      "Section 2: μεγαλύτεροι διάλογοι με δύο ερωτήσεις ο καθένας.",
      "Section 3: ένα μεγαλύτερο μήνυμα ή μονόλογος. Το ξανακούς στο Writing, Task 1.",
      "Κάθε κομμάτι το ακούς δύο φορές.",
    ],
  },
  {
    name: "Reading and Use of English",
    when: "60 λεπτά · 40 ερωτήσεις · 0,5 μονάδα η καθεμία = 20",
    sections: [
      "Section 1 και 2: κείμενα με ερωτήσεις κατανόησης (TRUE / FALSE, σημασία λέξης, τι λείπει από το κενό).",
      "Section 3: 15 προτάσεις γραμματικής (A, B ή C).",
      "Section 4: cloze, ένα κείμενο με 10 κενά (A, B ή C).",
    ],
  },
  {
    name: "Writing",
    when: "60 λεπτά · 2 κείμενα · 10 μονάδες το καθένα = 20",
    sections: [
      "Task 1 (υποχρεωτικό): email σε φίλο, 100–120 λέξεις, με βάση τις σημειώσεις σου από το Listening Section 3.",
      "Section 2: διαλέγεις ΕΝΑ από τρία, 120–170 λέξεις: email/γράμμα, ιστορία ή έκθεση (essay).",
    ],
  },
  {
    name: "Speaking",
    when: "16 λεπτά · σε ζευγάρια · 20 μονάδες",
    sections: [
      "Section 1 (2–3 λεπτά): ερωτήσεις για σένα: χόμπι, ελεύθερος χρόνος, σχολείο, η γειτονιά σου, σχέδια για το μέλλον. Δεν ρωτούν για την οικογένεια.",
      "Section 2 (6–7 λεπτά): μιλάς 1 λεπτό για το θέμα που έχεις προετοιμάσει, μετά απαντάς σε ερώτηση και συζητάς με τον συνυποψήφιο.",
      "Section 3 (5–6 λεπτά): απαντάς σε μια δήλωση με βοηθητικές ιδέες και σχολιάζεις ό,τι είπε ο άλλος.",
      "Τα θέματα του Section 2 τα παίρνεις από το κέντρο 5 εργάσιμες μέρες πριν. Το Speaking γίνεται 1–3 μέρες πριν ή μετά τη γραπτή εξέταση.",
    ],
  },
];

const PART_GRADES = [
  { range: "0–9", grade: "Fail", tone: "bg-[#f6e3d8] text-[#86391a]" },
  { range: "10–12", grade: "Pass", tone: "bg-[#e6eef6] text-[#24496d]" },
  { range: "13–15", grade: "Merit", tone: "bg-[#dcebd2] text-[#3d6328]" },
  { range: "16–20", grade: "Distinction", tone: "bg-[#2f5d8a] text-white" },
];

const TOTAL_GRADES = [
  { range: "0–39", grade: "Fail", width: "49%", tone: "bg-[#e9c3ad]" },
  { range: "40–51", grade: "Pass", width: "15%", tone: "bg-[#b9cde3]" },
  { range: "52–63", grade: "Merit", width: "15%", tone: "bg-[#a9cf98]" },
  { range: "64–80", grade: "Distinction", width: "21%", tone: "bg-[#2f5d8a]" },
];

const WRITING_TASKS = [
  {
    title: "Task 1 (υποχρεωτικό) · email, 100–120 λέξεις",
    text: "Write an email to a friend of yours telling him/her about the survival weekend your Scout Group organised in a forest. In your email, talk about the activities which your Scout Group participated in during the survival weekend.",
    points: ["Saturday morning: going to the camp, dividing into groups, first survival activity, breakfast, second survival activity", "Saturday afternoon: lunch, third survival activity, activities after returning to the camp", "Sunday morning: changing plans, returning home"],
  },
  {
    title: "Task 2 · email, 120–170 λέξεις",
    text: "Write an email to a friend of yours telling him/her about a dream you had last night.",
    points: ["who was in your dream", "where the dream took place", "what happened in your dream", "how the dream made you feel"],
  },
  {
    title: "Task 3 · ιστορία, 120–170 λέξεις",
    text: "Write a story that begins: ‘When I looked out of my bedroom window, I saw my best friend running towards my house.’ Continue the story.",
    points: [],
  },
  {
    title: "Task 4 · έκθεση (essay), 120–170 λέξεις",
    text: "Write an essay about the advantages of eating at home and the advantages of eating out at a restaurant.",
    points: [
      "At home: use healthy ingredients, save money, feel more comfortable, learn how to cook",
      "At a restaurant: choose from a variety of dishes, avoid cooking and cleaning, eat in a pleasant environment, meet people",
    ],
  },
];

const SPEAKING_TOPICS = [
  "How can we stay active in our free time?",
  "Have your childhood friendships changed? Why? Why not?",
  "Can teachers change the lives of their students? Why? Why not?",
  "What does your community do to help the elderly?",
  "What can be done to reduce traffic in a city?",
];

const SPEAKING_STATEMENTS = [
  { text: "Every city should have public sports centres.", points: ["bring people together", "keep people physically active", "promote a healthy lifestyle"] },
  { text: "A lack of good friends can cause us serious problems.", points: ["feel lonely and depressed", "develop unhealthy habits", "hang out with the wrong people"] },
  { text: "Teachers should encourage their students.", points: ["make them feel proud", "motivate them to study more", "create a friendlier class environment"] },
  { text: "The elderly may feel happier in the countryside.", points: ["more peaceful environment to live in", "easier to ask for help", "closer to nature"] },
  { text: "Too much traffic in the city causes serious problems.", points: ["creates air and noise pollution", "leads to long traffic delays", "causes stress and anger"] },
];

const card = "rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-6";

export default function LrnExamPage() {
  return (
    <main className="min-h-screen bg-[#f3efe8] px-4 py-5 text-[#2c2825] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/sideris/agglika/lrn" prefetch={false} className="text-sm font-semibold text-[#5f5045] hover:underline">
          ← Προετοιμασία LRN
        </Link>
        <header className="mt-3 mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#857261]">LRN B2</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Η εξέταση</h1>
          <p className="mt-2 max-w-2xl text-[#6f665f] sm:text-lg">
            4 μέρη, το καθένα στα 20. Σύνολο 80 μονάδες και περνάς με 40. Η γραπτή εξέταση (Listening, Reading and Use, Writing)
            γίνεται την ίδια μέρα και κρατάει 2,5 ώρες με μικρά διαλείμματα.
          </p>
        </header>

        <nav aria-label="Ενότητες" className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {[
            ["#meri", "Τα 4 μέρη"],
            ["#vathmoi", "Βαθμολογία"],
            ["#writing", "Writing για εξάσκηση"],
            ["#speaking", "Speaking για εξάσκηση"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="shrink-0 rounded-full bg-[#e6eef6] px-4 py-2 text-sm font-semibold text-[#24496d]">
              {label}
            </a>
          ))}
        </nav>

        <section id="meri" className="mb-8 scroll-mt-6">
          <h2 className="mb-3 text-2xl font-semibold tracking-tight">Τα 4 μέρη</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {PARTS.map((part) => (
              <article key={part.name} className={card}>
                <h3 className="text-xl font-semibold">{part.name}</h3>
                <p className="mt-1 text-sm font-semibold text-[#2f5d8a]">{part.when}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-[#4d4138]">
                  {part.sections.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="vathmoi" className="mb-8 scroll-mt-6">
          <h2 className="mb-3 text-2xl font-semibold tracking-tight">Βαθμολογία</h2>
          <div className={card}>
            <h3 className="font-semibold">Συνολικός βαθμός (στα 80)</h3>
            <div className="mt-3 flex h-10 overflow-hidden rounded-xl text-xs font-semibold sm:text-sm">
              {TOTAL_GRADES.map((g) => (
                <div
                  key={g.grade}
                  style={{ width: g.width }}
                  className={`flex items-center justify-center px-1 text-center ${g.tone} ${g.grade === "Distinction" ? "text-white" : "text-[#2c2825]"}`}
                >
                  {g.range}
                </div>
              ))}
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              {TOTAL_GRADES.map((g) => (
                <li key={g.grade}>
                  <strong>{g.grade}</strong>: {g.range}
                </li>
              ))}
            </ul>

            <h3 className="mt-6 font-semibold">Κάθε μέρος χωριστά (στα 20)</h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PART_GRADES.map((g) => (
                <li key={g.grade} className={`rounded-xl px-3 py-2 text-sm ${g.tone}`}>
                  <strong className="block">{g.grade}</strong>
                  {g.range}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-6 text-[#6f665f]">
              Ο τελικός χαρακτηρισμός βγαίνει από το άθροισμα και των 4 μερών. Με 40/80 περνάς (Pass), με 64/80 παίρνεις
              Distinction. Τα αποτελέσματα βγαίνουν σε 4–6 εβδομάδες.
            </p>
          </div>
        </section>

        <section id="writing" className="mb-8 scroll-mt-6">
          <h2 className="text-2xl font-semibold tracking-tight">Writing για εξάσκηση</h2>
          <p className="mt-1 mb-3 text-sm text-[#6f665f]">Από το Past Paper του Ιανουαρίου 2020. Γράψε το Task 1 και ένα από τα Task 2, 3 ή 4.</p>
          <div className="grid gap-3">
            {WRITING_TASKS.map((task) => (
              <article key={task.title} className={card}>
                <h3 className="font-semibold text-[#2f5d8a]">{task.title}</h3>
                <p className="mt-2 leading-7">{task.text}</p>
                {task.points.length ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-[#4d4138]">
                    {task.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section id="speaking" className="mb-8 scroll-mt-6">
          <h2 className="text-2xl font-semibold tracking-tight">Speaking για εξάσκηση</h2>
          <p className="mt-1 mb-3 text-sm text-[#6f665f]">Από το Past Paper του Ιανουαρίου 2020.</p>
          <div className={card}>
            <h3 className="font-semibold">Section 2 · Θέματα για ομιλία 1 λεπτού</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-7">
              {SPEAKING_TOPICS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <h3 className="mt-6 font-semibold">Section 3 · Απάντησε στη δήλωση</h3>
            <ol className="mt-2 list-decimal space-y-3 pl-5">
              {SPEAKING_STATEMENTS.map((s) => (
                <li key={s.text}>
                  <span className="font-medium leading-7">{s.text}</span>
                  <span className="block text-sm text-[#6f665f]">{s.points.join(" · ")}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <p className="text-xs leading-5 text-[#857a70]">
          Πηγές: LRN, Qualification Specification – LRN Level 1 Certificate in ESOL International (CEF B2), και LRN B2 Exam Paper,
          Ιανουάριος 2020.
        </p>
      </div>
    </main>
  );
}
