"use client";

import { useState } from "react";

// Σχέδια κυττάρων για τη Βιολογία Α΄ Γυμνασίου (δικά μας σχέδια, όχι του βιβλίου).
// CellExplorer: πατάς ένα μέρος και βλέπεις τι κάνει.
// PlantCellNumbered: το φυτικό κύτταρο με αριθμούς 1–7, όπως η άσκ. 3 της σελ. 24.

type PartId = "wall" | "membrane" | "cytoplasm" | "vacuole" | "nucleus" | "chloroplast" | "mitochondrion";

export const PARTS: Record<PartId, { name: string; color: string; text: string; plantOnly?: boolean; house: string }> = {
  membrane: {
    name: "Πλασματική μεμβράνη",
    color: "#a0895a",
    text: "Περιβάλλει το κύτταρο και το ξεχωρίζει από το περιβάλλον. Αφήνει να μπαίνουν και να βγαίνουν μόνο ορισμένες ουσίες.",
    house: "🚪 Σαν τις πόρτες και τα παράθυρα του σπιτιού.",
  },
  cytoplasm: {
    name: "Κυτταρόπλασμα",
    color: "#c9b27a",
    text: "Ζελατινώδης μάζα που γεμίζει τον χώρο ανάμεσα στη μεμβράνη και στον πυρήνα. Μέσα του βρίσκονται τα οργανίδια.",
    house: "🏠 Σαν τα δωμάτια, όπου γίνονται όλες οι δουλειές.",
  },
  nucleus: {
    name: "Πυρήνας",
    color: "#6b4fa0",
    text: "Περιέχει το DNA, δηλαδή το γενετικό υλικό. Εκεί είναι αποθηκευμένες οι πληροφορίες που ρυθμίζουν τη δομή και τις λειτουργίες του κυττάρου.",
    house: "📚 Σαν τη βιβλιοθήκη με τις οδηγίες για όλο το σπίτι.",
  },
  mitochondrion: {
    name: "Μιτοχόνδριο",
    color: "#c0603a",
    text: "Σχετίζεται με την αναπνοή. Εξασφαλίζει ενέργεια για τις ανάγκες του κυττάρου. Υπάρχει ΚΑΙ στο ζωικό ΚΑΙ στο φυτικό.",
    house: "🔥 Σαν το καλοριφέρ, τις πρίζες και το τζάκι.",
  },
  wall: {
    name: "Κυτταρικό τοίχωμα",
    color: "#4f8a3a",
    text: "Αποτελείται κυρίως από κυτταρίνη. Περιβάλλει εξωτερικά την πλασματική μεμβράνη και προσφέρει στήριξη στο κύτταρο.",
    plantOnly: true,
    house: "🧱 Σαν τον γερό εξωτερικό τοίχο και τη σκεπή.",
  },
  chloroplast: {
    name: "Χλωροπλάστης",
    color: "#2f6e28",
    text: "Περιέχει την πράσινη χρωστική χλωροφύλλη, που δεσμεύει την ηλιακή ενέργεια. Εδώ γίνεται η φωτοσύνθεση. Υπάρχει μόνο στα πράσινα μέρη του φυτού.",
    plantOnly: true,
    house: "☀️ Σαν τον ηλιακό θερμοσίφωνα.",
  },
  vacuole: {
    name: "Χυμοτόπιο",
    color: "#3d86b8",
    text: "Αποθήκη νερού, αλάτων και άλλων ουσιών του φυτικού κυττάρου.",
    plantOnly: true,
    house: "🫙 Σαν την αποθήκη ή το ντεπόζιτο νερού.",
  },
};

const CHLORO: [number, number, number][] = [
  [45, 60, 20], [48, 205, -15], [130, 38, 10], [250, 36, -8], [330, 36, 12], [385, 90, 80], [385, 172, 100], [300, 224, -10], [200, 224, 6], [128, 222, -12],
];
const MITO_PLANT: [number, number][] = [[40, 132], [95, 62], [250, 224]];
const MITO_ANIMAL: [number, number][] = [[112, 92], [300, 78], [310, 182], [120, 182], [255, 210]];

function Mito({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={13} ry={7} fill="#f4a97f" stroke="#c0603a" strokeWidth={on ? 3 : 1.6} />
      <path d="M-9,0 q2,-5 4,0 t4,0 t4,0 t4,0" fill="none" stroke="#c0603a" strokeWidth={1.3} />
    </g>
  );
}

function Chloro({ x, y, r, on }: { x: number; y: number; r: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <ellipse rx={15} ry={8} fill="#5fb252" stroke="#2f6e28" strokeWidth={on ? 3 : 1.6} />
      <path d="M-8,-2 h16 M-8,2 h16" stroke="#2f6e28" strokeWidth={1} opacity={0.7} />
    </g>
  );
}

function PlantShapes({ sel, pick }: { sel: PartId | null; pick?: (p: PartId) => void }) {
  const on = (p: PartId) => sel === p;
  const click = (p: PartId) => (pick ? { onClick: (e: React.MouseEvent) => (e.stopPropagation(), pick(p)), style: { cursor: "pointer" } } : {});
  return (
    <g>
      <rect x={8} y={8} width={404} height={244} rx={28} fill="#cfe8c4" stroke="#4f8a3a" strokeWidth={on("wall") ? 9 : 5} {...click("wall")} />
      <rect x={22} y={22} width={376} height={216} rx={20} fill={on("cytoplasm") ? "#efe2b8" : "#f6f2e1"} {...click("cytoplasm")} />
      <rect
        x={22}
        y={22}
        width={376}
        height={216}
        rx={20}
        fill="none"
        stroke={on("membrane") ? "#7a5f25" : "#a0895a"}
        strokeWidth={on("membrane") ? 5 : 2.5}
        {...click("membrane")}
      />
      <rect x={150} y={50} width={220} height={160} rx={50} fill="#d6ecfa" stroke="#6aa6cf" strokeWidth={on("vacuole") ? 5 : 2} {...click("vacuole")} />
      <g {...click("nucleus")}>
        <circle cx={90} cy={130} r={36} fill="#c7b2e6" stroke="#6b4fa0" strokeWidth={on("nucleus") ? 5 : 2.5} />
        <circle cx={98} cy={124} r={9} fill="#7d5bb5" />
      </g>
      <g {...click("chloroplast")}>
        {CHLORO.map(([x, y, r], i) => (
          <Chloro key={i} x={x} y={y} r={r} on={on("chloroplast")} />
        ))}
      </g>
      <g {...click("mitochondrion")}>
        {MITO_PLANT.map(([x, y], i) => (
          <Mito key={i} x={x} y={y} on={on("mitochondrion")} />
        ))}
      </g>
    </g>
  );
}

function AnimalShapes({ sel, pick }: { sel: PartId | null; pick?: (p: PartId) => void }) {
  const on = (p: PartId) => sel === p;
  const click = (p: PartId) => (pick ? { onClick: (e: React.MouseEvent) => (e.stopPropagation(), pick(p)), style: { cursor: "pointer" } } : {});
  const blob = "M60,130 C50,60 140,22 220,28 C310,32 380,60 378,120 C376,190 320,238 220,232 C130,228 70,200 60,130 Z";
  return (
    <g>
      <path d={blob} fill={on("cytoplasm") ? "#f6cfdd" : "#fbe6ee"} {...click("cytoplasm")} />
      <path d={blob} fill="none" stroke={on("membrane") ? "#8f3f5f" : "#c8708f"} strokeWidth={on("membrane") ? 6 : 3} {...click("membrane")} />
      <g {...click("nucleus")}>
        <circle cx={212} cy={130} r={44} fill="#c7b2e6" stroke="#6b4fa0" strokeWidth={on("nucleus") ? 5 : 2.5} />
        <circle cx={222} cy={122} r={11} fill="#7d5bb5" />
      </g>
      <g {...click("mitochondrion")}>
        {MITO_ANIMAL.map(([x, y], i) => (
          <Mito key={i} x={x} y={y} on={on("mitochondrion")} />
        ))}
      </g>
    </g>
  );
}

export function CellExplorer() {
  const [kind, setKind] = useState<"animal" | "plant">("animal");
  const [sel, setSel] = useState<PartId | null>(null);
  const parts = (Object.keys(PARTS) as PartId[]).filter((p) => kind === "plant" || !PARTS[p].plantOnly);
  const info = sel ? PARTS[sel] : null;
  const tab = (k: "animal" | "plant", label: string) => (
    <button
      type="button"
      onClick={() => (setKind(k), setSel(null))}
      className={`min-h-[44px] flex-1 rounded-xl px-4 py-2 font-bold transition ${
        kind === k ? (k === "animal" ? "bg-[#c8708f] text-white" : "bg-[#4f8a3a] text-white") : "bg-white text-[#4d4138] hover:bg-[#f7f4ef]"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex gap-2 rounded-2xl bg-[#f3efe8] p-1.5">
        {tab("animal", "🐾 Ζωικό κύτταρο")}
        {tab("plant", "🌿 Φυτικό κύτταρο")}
      </div>
      <svg viewBox="0 0 420 260" className="w-full" role="img" aria-label={kind === "animal" ? "Ζωικό κύτταρο" : "Φυτικό κύτταρο"} onClick={() => setSel(null)}>
        {kind === "plant" ? <PlantShapes sel={sel} pick={setSel} /> : <AnimalShapes sel={sel} pick={setSel} />}
      </svg>
      <p className="mt-2 text-center text-sm text-[#857a70]">👆 Πάτησε πάνω στο σχέδιο ή σε ένα κουμπί</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {parts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setSel(p)}
            className={`min-h-[40px] rounded-full border-2 px-3 py-1.5 text-sm font-semibold transition ${
              sel === p ? "text-white" : "bg-white hover:bg-[#f7f4ef]"
            }`}
            style={sel === p ? { background: PARTS[p].color, borderColor: PARTS[p].color } : { borderColor: PARTS[p].color, color: PARTS[p].color }}
          >
            {PARTS[p].name}
          </button>
        ))}
      </div>
      {info ? (
        <div key={sel} className="sx-pop mt-4 rounded-2xl border-l-8 bg-[#fbfaf7] p-4" style={{ borderColor: info.color }}>
          <p className="text-lg font-bold" style={{ color: info.color }}>
            {info.name} {info.plantOnly ? <span className="ml-1 rounded-full bg-[#e5f3e0] px-2 py-0.5 text-xs font-bold text-[#2f6e28]">μόνο στο φυτικό</span> : null}
          </p>
          <p className="mt-1 text-[16px] leading-7">{info.text}</p>
          <p className="mt-2 text-[15px] leading-7 text-[#6b625b]">{info.house}</p>
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-[#fbfaf7] p-4 text-[15px] leading-7 text-[#6b625b]">
          {kind === "animal"
            ? "Το ζωικό κύτταρο έχει 4 βασικά μέρη: μεμβράνη, κυτταρόπλασμα, πυρήνα, μιτοχόνδρια. Γύρνα στο φυτικό να δεις τι έχει παραπάνω!"
            : "Το φυτικό έχει ό,τι και το ζωικό ΣΥΝ 3 ακόμα: τοίχωμα, χλωροπλάστες, μεγάλο χυμοτόπιο."}
        </p>
      )}
    </div>
  );
}

/** Φυτικό κύτταρο με αριθμούς 1–7 (σειρά όπως η άσκηση 3 της σελ. 24). */
export function PlantCellNumbered() {
  // [αριθμός, στόχος x, y, θέση αριθμού x, y]
  const marks: [number, number, number, number, number][] = [
    [1, 14, 90, -34, 90],
    [2, 190, 36, 190, -26],
    [3, 290, 120, 456, 120],
    [4, 385, 172, 456, 172],
    [5, 22, 190, -34, 190],
    [6, 90, 160, 90, 292],
    [7, 250, 224, 250, 292],
  ];
  return (
    <svg viewBox="-60 -52 540 370" className="w-full max-w-xl" role="img" aria-label="Φυτικό κύτταρο με αριθμούς 1 έως 7">
      <PlantShapes sel={null} />
      {marks.map(([n, tx, ty, nx, ny]) => (
        <g key={n}>
          <line x1={nx} y1={ny} x2={tx} y2={ty} stroke="#2c2825" strokeWidth={1.6} />
          <circle cx={tx} cy={ty} r={3.5} fill="#2c2825" />
          <circle cx={nx} cy={ny} r={17} fill="#2c2825" />
          <text x={nx} y={ny + 6} textAnchor="middle" fontSize={18} fontWeight={800} fill="#fff">
            {n}
          </text>
        </g>
      ))}
    </svg>
  );
}
