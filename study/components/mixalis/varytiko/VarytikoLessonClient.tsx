"use client";

import dynamic from "next/dynamic";

// Τα κινούμενα σχέδια υπολογίζονται μόνο στον browser (αποφυγή hydration mismatch από δεκαδικούς).
const loading = () => <p className="py-10 text-center text-sm font-semibold text-[#857261]">Φόρτωση…</p>;

export const TheoryCasesClient = dynamic(() => import("./VarytikoCases").then((m) => m.TheoryCases), { ssr: false, loading });
export const ProblemCasesClient = dynamic(() => import("./VarytikoCases").then((m) => m.ProblemCases), { ssr: false, loading });
export const DrillsClient = dynamic(() => import("./Drills").then((m) => m.Drills), { ssr: false, loading });
export const TestsClient = dynamic(() => import("./Tests").then((m) => m.Tests), { ssr: false, loading });
export const PagidesClient = dynamic(() => import("./Pagides").then((m) => m.Pagides), { ssr: false, loading });
export const VideoNotesClient = dynamic(() => import("./VideoNotes").then((m) => m.VideoNotes), { ssr: false, loading });
