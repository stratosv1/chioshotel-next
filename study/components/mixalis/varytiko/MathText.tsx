import { type ReactNode } from "react";

// Μετατρέπει «γραμμικούς» τύπους σε κανονικά κλάσματα και ρίζες:
//   "F = G·m₁·m₂/r²"      → F = G·m₁·m₂ πάνω από r²
//   "υ_δ = √(2G·M/R)"     → ρίζα με γραμμή, κλάσμα μέσα
//   "W_{Α→∞}/m", "10^{-11}" → δείκτες και εκθέτες
// Μονάδες (J/kg, N/kg, m/s², km/h, N·m²/kg²) μένουν με κάθετο.

const STOP = new Set([" ", "+", "−", "-", "=", "⇒", "≈", "<", ">", "≤", "≥", ",", ";", ":", "(", ")", "[", "]", "«", "»", "∝", "→", "!", "?", "\u00a0", "∕"]);
const SUP = "²³⁴⁵⁶⁷⁸⁹¹⁰⁻ⁿ";

const UNIT_NUM = /^(J|N|m|km|kg|cm|N·m²|m³|g|kg·m|rad|m²)$/;
const UNIT_DEN = /^(kg²?|s²?|h|m|m²|m³|mol|min|C)$/;

function isDecimalComma(s: string, i: number) {
  if (s[i] !== ",") return false;
  // δεκαδικό (0,4) ή δείκτης με κόμμα (g₀,₁)
  return (/\d/.test(s[i - 1] ?? "") && /\d/.test(s[i + 1] ?? "")) || (/[₀-₉]/.test(s[i - 1] ?? "") && /[₀-₉]/.test(s[i + 1] ?? ""));
}

function matchBack(s: string, i: number, open: string, close: string): number {
  // s[i] === close → επιστρέφει τη θέση του αντίστοιχου open
  let depth = 0;
  for (let k = i; k >= 0; k--) {
    if (s[k] === close) depth++;
    else if (s[k] === open) {
      depth--;
      if (depth === 0) return k;
    }
  }
  return -1;
}

function matchFwd(s: string, i: number, open: string, close: string): number {
  let depth = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === open) depth++;
    else if (s[k] === close) {
      depth--;
      if (depth === 0) return k;
    }
  }
  return -1;
}

/** Η γραμμή | στη θέση i ανοίγει απόλυτη τιμή (αλλιώς την κλείνει); */
const opensBar = (s: string, i: number) => (s.slice(0, i).split("|").length - 1) % 2 === 0;

/** Βρίσκει την αρχή του αριθμητή, ξεκινώντας από τον χαρακτήρα πριν από το «/». */
function numStart(s: string, slash: number): number {
  let i = slash - 1;
  while (i >= 0) {
    const c = s[i];
    if (c === ")") {
      const j = matchBack(s, i, "(", ")");
      if (j < 0) break;
      i = j - 1;
      continue;
    }
    if (c === "}") {
      const j = matchBack(s, i, "{", "}");
      if (j < 1) break;
      i = j - 2; // και το _ ή ^ πριν από το {
      continue;
    }
    if (c === "," && isDecimalComma(s, i)) {
      i--;
      continue;
    }
    if (c === "|") {
      // |q|·E/m: η απόλυτη τιμή είναι όλη στον αριθμητή. |Δυ/Δt|: η γραμμή μένει έξω από το κλάσμα.
      if (opensBar(s, i)) break;
      i = s.lastIndexOf("|", i - 1) - 1;
      continue;
    }
    if (STOP.has(c)) break;
    i--;
  }
  let start = i + 1;
  while (s[start] === "·" && start < slash - 1) start++;
  return start;
}

/** Βρίσκει το τέλος (αποκλειστικό) του παρονομαστή, ξεκινώντας μετά το «/». */
function denEnd(s: string, slash: number): number {
  let i = slash + 1;
  if (s[i] === "(") {
    const j = matchFwd(s, i, "(", ")");
    if (j < 0) return i;
    i = j + 1;
    while (i < s.length && SUP.includes(s[i])) i++;
    return i;
  }
  if (s[i] === "√") {
    i++;
    if (s[i] === "(") {
      const j = matchFwd(s, i, "(", ")");
      return j < 0 ? i : j + 1;
    }
  }
  while (i < s.length) {
    const c = s[i];
    if (c === "_" || c === "^") {
      if (s[i + 1] === "{") {
        const j = matchFwd(s, i + 1, "{", "}");
        if (j < 0) break;
        i = j + 1;
      } else i += 2;
      continue;
    }
    if (c === "," && isDecimalComma(s, i)) {
      i++;
      continue;
    }
    if (c === "|") {
      const j = opensBar(s, i) ? s.indexOf("|", i + 1) : -1;
      if (j < 0) break;
      i = j + 1;
      continue;
    }
    if (STOP.has(c) || c === "·" || c === "." || c === "/") break;
    i++;
  }
  return i;
}

function stripParens(t: string): string {
  if (t.startsWith("(") && t.endsWith(")") && matchFwd(t, 0, "(", ")") === t.length - 1) return t.slice(1, -1);
  return t;
}

/** Βρίσκει το πρώτο «/» που δεν είναι μέσα σε παρένθεση ή άγκιστρο και δεν είναι μονάδα. */
function topSlash(s: string): { at: number; a: number; b: number } | null {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "(" || c === "{") depth++;
    // το «α)» μιας απαρίθμησης δεν κλείνει καμία παρένθεση
    else if (c === ")" || c === "}") depth = Math.max(0, depth - 1);
    else if (c === "/" && depth === 0) {
      const a = numStart(s, i);
      const b = denEnd(s, i);
      const num = s.slice(a, i);
      const den = s.slice(i + 1, b);
      if (!num || !den) continue;
      if (UNIT_NUM.test(num) && UNIT_DEN.test(den)) continue;
      return { at: i, a, b };
    }
  }
  return null;
}

export function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="mx-[0.1em] inline-flex flex-col items-center text-center align-middle leading-none" style={{ verticalAlign: "middle" }}>
      <span className="px-[0.15em] pb-[0.12em] text-[0.92em]">{n}</span>
      <span className="w-full border-t border-current" />
      <span className="px-[0.15em] pt-[0.12em] text-[0.92em]">{d}</span>
    </span>
  );
}

export function Sqrt({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-stretch" style={{ verticalAlign: "middle" }}>
      <span className="relative shrink-0" style={{ width: "0.62em" }} aria-hidden="true">
        <svg viewBox="0 0 10 24" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <path d="M0.5 14 L3 12.5 L6 23 L10 0.6" fill="none" stroke="currentColor" strokeWidth="1.3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="sr-only">ρίζα του</span>
      <span className="border-t border-current px-[0.12em] pt-[0.12em]" style={{ borderTopWidth: 1.3 }}>
        {children}
      </span>
    </span>
  );
}

/** Χωρίς κλάσματα: ρίζες, παρενθέσεις (με αναδρομή), δείκτες και εκθέτες. */
function inline(s: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let buf = "";
  let k = 0;
  const flush = () => {
    if (buf) out.push(buf.replace(/∕/g, "/"));
    buf = "";
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "√" && s[i + 1] === "(") {
      const j = matchFwd(s, i + 1, "(", ")");
      if (j > 0) {
        flush();
        out.push(<Sqrt key={`${key}r${k++}`}>{render(s.slice(i + 2, j), `${key}r${k}`)}</Sqrt>);
        i = j;
        continue;
      }
    }
    if (c === "(") {
      const j = matchFwd(s, i, "(", ")");
      if (j > 0 && /[/√_^]/.test(s.slice(i + 1, j))) {
        flush();
        // μικρές παρενθέσεις, π.χ. (20/3), δεν σπάνε σε δύο γραμμές
        out.push(
          <span key={`${key}p${k++}`} className={j - i < 16 ? "whitespace-nowrap" : undefined}>
            ({render(s.slice(i + 1, j), `${key}p${k}`)})
          </span>,
        );
        i = j;
        continue;
      }
    }
    if ((c === "_" || c === "^") && i + 1 < s.length) {
      let content: string;
      if (s[i + 1] === "{") {
        const j = matchFwd(s, i + 1, "{", "}");
        if (j < 0) {
          buf += c;
          continue;
        }
        content = s.slice(i + 2, j);
        i = j;
      } else {
        content = s[i + 1];
        i += 1;
      }
      flush();
      out.push(c === "_" ? <sub key={`${key}s${k++}`}>{render(content, `${key}s${k}`)}</sub> : <sup key={`${key}u${k++}`}>{render(content, `${key}u${k}`)}</sup>);
      continue;
    }
    buf += c;
  }
  flush();
  return out;
}

export function render(s: string, key = "m"): ReactNode {
  const hit = topSlash(s);
  if (!hit) return <>{inline(s, key)}</>;
  const { at, a, b } = hit;
  let num = s.slice(a, at);
  let den = s.slice(at + 1, b);
  num = stripParens(num);
  if (!SUP.includes(den[den.length - 1])) den = stripParens(den);
  return (
    <>
      {inline(s.slice(0, a), `${key}a`)}
      <Frac n={render(num, `${key}n`)} d={render(den, `${key}d`)} />
      {render(s.slice(b), `${key}b`)}
    </>
  );
}

/** Κείμενο με τύπους: κλάσματα, ρίζες, δείκτες, εκθέτες. */
export function M({ t }: { t: string }) {
  return <>{render(t)}</>;
}

/** Μεγάλος τύπος σε ξεχωριστή γραμμή: σπάει μόνο στα « = », « ⇒ », « · », ποτέ μέσα σε κλάσμα. */
export function MBlock({ t }: { t: string }) {
  // « · » ανάμεσα σε δύο τύπους = νέος τύπος σε νέα γραμμή (όχι πολλαπλασιασμός)
  const formulas = t.split(" · ");
  const one = (f: string, k: number) =>
    f.split(/(?= = | ⇒ )/).map((p, i) => (
      <span key={`${k}-${i}`} className="inline-block whitespace-nowrap py-1">
        {render(p.replace(/^ /, "\u00a0"), `b${k}-${i}`)}
      </span>
    ));
  if (formulas.length === 1) return <>{one(t, 0)}</>;
  return (
    <>
      {formulas.map((f, k) => (
        <span key={k} className="block">
          {one(f, k)}
        </span>
      ))}
    </>
  );
}
