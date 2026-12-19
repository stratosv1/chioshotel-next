"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Πυκνωτές: η παρουσίαση (public/mixalis/pyknotis-intro.html) και το quiz (public/mixalis/pyknotis-quiz.html).
 * Κάθε iframe στέλνει το ύψος του. Το «Δες το ξανά στη θεωρία» του quiz ανοίγει τη σωστή διαφάνεια εδώ.
 */
function useFrame(kind: "pyknotis-intro" | "pyknotis-quiz", initial: number) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(initial);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      const h = e.data?.type === `${kind}-height` ? Number(e.data.height) : 0;
      if (h > 150 && h < 5000) setHeight(h);
    };
    window.addEventListener("message", onMessage);
    ref.current?.contentWindow?.postMessage(`${kind}-ping`, "*");
    return () => window.removeEventListener("message", onMessage);
  }, [kind]);
  const ping = () => ref.current?.contentWindow?.postMessage(`${kind}-ping`, "*");
  return { ref, height, ping };
}

export function PyknotisTheory() {
  const { ref, height, ping } = useFrame("pyknotis-intro", 900);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== "pyknotis-theory") return;
      ref.current?.contentWindow?.postMessage({ type: "pyknotis-intro-go", id: String(e.data.scene) }, "*");
      document.getElementById("theoria")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [ref]);
  return (
    <iframe ref={ref} src="/mixalis/pyknotis-intro.html" title="Πυκνωτές: η θεωρία με κίνηση" onLoad={ping} className="block w-full rounded-2xl bg-[#f4f1ea]" style={{ height }} />
  );
}

export function PyknotisQuiz() {
  const { ref, height, ping } = useFrame("pyknotis-quiz", 620);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || e.data?.type !== "pyknotis-quiz-top") return;
      document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [ref]);
  return (
    <iframe ref={ref} src="/mixalis/pyknotis-quiz.html" title="Πυκνωτές: quiz θεωρίας" onLoad={ping} className="block w-full rounded-2xl bg-[#f4f1ea]" style={{ height }} />
  );
}
