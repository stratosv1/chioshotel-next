"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

/* ------------------------------------------------------------------ */
/* Χημεία: σκελετοί 7 C, δεσμοί, συμμετρία                            */
/* ------------------------------------------------------------------ */

type Edge = [number, number];
type Skeleton = { name: string; chain: number; branches: Edge[] };
const skeletons: Skeleton[] = [
  {name:"Επτάνιο",chain:7,branches:[]},
  {name:"2-μεθυλεξάνιο",chain:6,branches:[[1,6]]},
  {name:"3-μεθυλεξάνιο",chain:6,branches:[[2,6]]},
  {name:"2,2-διμεθυλοπεντάνιο",chain:5,branches:[[1,5],[1,6]]},
  {name:"2,3-διμεθυλοπεντάνιο",chain:5,branches:[[1,5],[2,6]]},
  {name:"2,4-διμεθυλοπεντάνιο",chain:5,branches:[[1,5],[3,6]]},
  {name:"3,3-διμεθυλοπεντάνιο",chain:5,branches:[[2,5],[2,6]]},
  {name:"3-αιθυλοπεντάνιο",chain:5,branches:[[2,5],[5,6]]},
  {name:"2,2,3-τριμεθυλοβουτάνιο",chain:4,branches:[[1,4],[1,5],[2,6]]},
];
/** Τι λέει ο καθηγητής όταν εμφανίζεται κάθε σκελετός. */
const skeletonTalk = [
  "Ξεκινάμε πάντα από το πιο απλό: και οι 7 άνθρακες σε μία ευθεία γραμμή.",
  "Κόβω έναν C από την άκρη και τον κρεμάω στον 2ο. Όχι στον 1ο: εκεί απλώς θα ξαναμάκραινε η ευθεία αλυσίδα.",
  "Τον ίδιο C τον πάω στον 3ο. Στον 4ο θα ήταν ίδιο με τον 3ο, αν το κοιτάξεις από την άλλη άκρη. Άρα σταματάω.",
  "Κόβω δύο C. Τους κρεμάω και τους δύο στον ίδιο άνθρακα, τον 2ο.",
  "Δύο μεθύλια σε γειτονικούς άνθρακες: 2 και 3.",
  "Δύο μεθύλια με έναν άνθρακα ανάμεσα: 2 και 4. Από την άλλη άκρη είναι πάλι 2,4.",
  "Και τα δύο μεθύλια στον μεσαίο άνθρακα, τον 3ο.",
  "Τους δύο C τους κρεμάω ενωμένους, σαν αιθύλιο. Μόνο στον 3ο: στον 2ο θα έβγαινε μεγαλύτερη αλυσίδα.",
  "Κόβω τρεις C. Μόνο έτσι χωράνε: τρία μεθύλια πάνω σε αλυσίδα 4 C. Τελειώσαμε: 9 σκελετοί.",
];
const groupLabel: Record<number, string> = {7:"7 στη σειρά",6:"6 + 1",5:"5 + 2",4:"4 + 3"};

const modes = [
  {label:"Μόνο απλοί δεσμοί",order:1,oh:false,formula:"C₇H₁₆"},
  {label:"Ένας διπλός δεσμός",order:2,oh:false,formula:"C₇H₁₄"},
  {label:"Ένας τριπλός δεσμός",order:3,oh:false,formula:"C₇H₁₂"},
  {label:"Ένα –OH",order:1,oh:true,formula:"C₇H₁₆O"},
  {label:"Διπλός δεσμός + –OH",order:2,oh:true,formula:"C₇H₁₄O"},
];
type Mode = (typeof modes)[number];
function edges(s:Skeleton):Edge[]{return [...Array.from({length:s.chain-1},(_,i):Edge=>[i,i+1]),...s.branches];}
function atomCount(s:Skeleton){return s.chain+s.branches.length;}
function hydrogens(es:Edge[], bond:number, order:number, oh:number, n=7){
  const h=Array<number>(n).fill(4);
  es.forEach(([a,b],i)=>{const k=i===bond?order:1;h[a]-=k;h[b]-=k;});
  if(oh>=0)h[oh]--;
  return h;
}
// Κανονική κωδικοποίηση του δέντρου από όλες τις δυνατές ρίζες: ίδιος κωδικός = ίδια συνδεσμολογία.
function canonical(es:Edge[],bond:number,order:number,oh:number,n=7){
  function visit(v:number,parent:number):string{
    const children=es.flatMap(([a,b],i)=>{
      const w=a===v?b:b===v?a:-1;
      return w<0||w===parent?[]:[String(i===bond?order:1)+visit(w,v)];
    }).sort();
    return "("+(v===oh?"OH":"C")+children.join("")+")";
  }
  return Array.from({length:n},(_,i)=>visit(i,-1)).sort()[0];
}
function isValid(s:Skeleton,m:Mode,b:number,o:number,enols:boolean){
  const es=edges(s);
  return hydrogens(es,b,m.order,o).every(v=>v>=0)&&(enols||m.order!==2||o<0||!es[b]?.includes(o));
}
function allArrangements(s:Skeleton,m:Mode,enols:boolean){
  const es=edges(s),keys=new Set<string>();
  for(const b of m.order===1?[-1]:es.map((_,i)=>i))
    for(const o of m.oh?Array.from({length:7},(_,i)=>i):[-1])
      if(isValid(s,m,b,o,enols))keys.add(canonical(es,b,m.order,o));
  return keys;
}
function coordinates(s:Skeleton){
  const p=Array.from({length:s.chain},(_,i)=>({x:48+i*76+(7-s.chain)*38,y:138}));
  s.branches.forEach(([a,b])=>{
    const v=p[a]; const count=s.branches.filter(([parent,child])=>parent===a&&child<b).length;
    p[b]={x:v.x,y:v.y+(count===0?-68:68)};
  });
  return p;
}
const sub=["","₁","₂","₃","₄"];
function Molecule({s,bond=-1,order=1,oh=-1,showH=false,onAtom,onBond,compact=false}:{s:Skeleton;bond?:number;order?:number;oh?:number;showH?:boolean;onAtom?:(i:number)=>void;onBond?:(i:number)=>void;compact?:boolean}){
  const es=edges(s),p=coordinates(s),n=atomCount(s),h=hydrogens(es,bond,order,oh,n);
  return <svg viewBox="0 -22 552 290" role="img" aria-label={s.name+" · ανθρακικός σκελετός"} className={"mx-auto w-full "+(compact?"max-w-md":"max-w-2xl")}>
    {es.map(([a,b],i)=>{
      const k=i===bond?order:1; const x=p[a],y=p[b]; const dx=y.x-x.x,dy=y.y-x.y,len=Math.hypot(dx,dy);
      return <g key={i} className={onBond?"cursor-pointer":undefined} onClick={onBond?()=>onBond(i):undefined}>
        {Array.from({length:k},(_,j)=>{const d=(j-(k-1)/2)*5;return <line key={j} x1={x.x-d*dy/len} y1={x.y+d*dx/len} x2={y.x-d*dy/len} y2={y.y+d*dx/len} stroke={k>1?"#2563eb":"#64748b"} strokeWidth={k>1?3:2.2}/>;})}
        {onBond&&<line x1={x.x} y1={x.y} x2={y.x} y2={y.y} stroke="transparent" strokeWidth={20}><title>{`Δεσμός C${a+1}–C${b+1}`}</title></line>}
      </g>;
    })}
    {p.map((v,i)=><g key={i} className={onAtom?"cursor-pointer":undefined} onClick={onAtom?()=>onAtom(i):undefined}>
      <rect x={v.x-27} y={v.y-16} width={54} height={32} rx={8} fill={i===oh?"#ccfbf1":h[i]<0?"#fee2e2":"#fff"} stroke={i===oh?"#0f766e":h[i]<0?"#dc2626":"#cbd5e1"} strokeWidth={i===oh||h[i]<0?2:1}/>
      <text x={v.x} y={v.y+5} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#172554">{showH&&h[i]>=0?(h[i]===0?"C":h[i]===1?"CH":"CH"+sub[h[i]]):"C"}</text>
      <text x={v.x} y={v.y+28} textAnchor="middle" fontSize="11" fill="#475569">{i+1}</text>
      {i===oh&&<g><rect x={v.x-22} y={v.y-37} width="44" height="19" rx="6" fill="#0f766e"/><text x={v.x} y={v.y-23} textAnchor="middle" fill="white" fontSize="12">–OH</text></g>}
    </g>)}
  </svg>;
}

/* ------------------------------------------------------------------ */
/* Περιεχόμενο                                                        */
/* ------------------------------------------------------------------ */

type Family = {f:string;name:string;detail:string;o:number;h:(n:number)=>number;min:number};
const families:Family[]=[
  {f:"CₙH₂ₙ₊₂",name:"Αλκάνια",detail:"Μόνο απλοί δεσμοί",o:0,h:n=>2*n+2,min:1},
  {f:"CₙH₂ₙ",name:"Αλκένια (ή κυκλοαλκάνια)",detail:"Ένας C=C ή ένας δακτύλιος",o:0,h:n=>2*n,min:2},
  {f:"CₙH₂ₙ₋₂",name:"Αλκίνια, αλκαδιένια",detail:"Ένας C≡C ή δύο C=C",o:0,h:n=>2*n-2,min:2},
  {f:"CₙH₂ₙ₊₂O",name:"Αλκοόλες ΚΑΙ αιθέρες",detail:"–OH ή –O–",o:1,h:n=>2*n+2,min:1},
  {f:"CₙH₂ₙO",name:"Αλδεΰδες ΚΑΙ κετόνες",detail:"–CHO ή >C=O (κορεσμένες άκυκλες)",o:1,h:n=>2*n,min:1},
  {f:"CₙH₂ₙO₂",name:"Οξέα ΚΑΙ εστέρες",detail:"–COOH ή –COO– (κορεσμένα άκυκλα)",o:2,h:n=>2*n,min:1},
];
const formulaPresets:[number,number,number][]=[[6,14,0],[5,10,0],[4,6,0],[4,10,1],[3,6,1],[3,6,2]];
const digits="₀₁₂₃₄₅₆₇₈₉";
const subNum=(k:number)=>String(k).split("").map(d=>digits[Number(d)]).join("");
const formulaText=(c:number,h:number,o:number)=>`C${c>1?subNum(c):""}H${subNum(h)}${o?"O"+(o>1?subNum(o):""):""}`;

const traps=[
  {name:"«1-μεθυλεξάνιο»",s:{name:"1-μεθυλεξάνιο",chain:6,branches:[[0,6]]} as Skeleton,a:["Νέος σκελετός","Είναι το επτάνιο","Είναι το 2-μεθυλεξάνιο"],correct:1,why:"Μεθύλιο στο άκρο δεν είναι διακλάδωση: απλώς μακραίνει η αλυσίδα και έχεις πάλι 7 C στη σειρά."},
  {name:"«4-μεθυλεξάνιο»",s:{name:"4-μεθυλεξάνιο",chain:6,branches:[[3,6]]} as Skeleton,a:["Νέος σκελετός","Είναι το 3-μεθυλεξάνιο","Είναι το 2-μεθυλεξάνιο"],correct:1,why:"Γύρισε το μόριο ανάποδα και αρίθμησε από την άλλη άκρη: 7 − 4 = 3. Είναι το 3-μεθυλεξάνιο."},
  {name:"«2-αιθυλοπεντάνιο»",s:{name:"2-αιθυλοπεντάνιο",chain:5,branches:[[1,5],[5,6]]} as Skeleton,a:["Νέος σκελετός","Είναι το 3-αιθυλοπεντάνιο","Είναι το 3-μεθυλεξάνιο"],correct:2,why:"Ακολούθησε τη μεγαλύτερη αλυσίδα: περνάει μέσα από το αιθύλιο και έχει 6 C. Το μεθύλιο βγαίνει στον 3ο. Άρα 3-μεθυλεξάνιο."},
  {name:"3-αιθυλοπεντάνιο",s:skeletons[7],a:["Σωστός, ένας από τους 9","Είναι το επτάνιο","Είναι το 3-μεθυλεξάνιο"],correct:0,why:"Από όποια μεριά κι αν μετρήσεις, η μεγαλύτερη αλυσίδα έχει 5 C. Το αιθύλιο είναι στη μέση. Είναι γνήσιος νέος σκελετός."},
];

const missions=[
  {si:0,mi:3,title:"Επτάνιο με ένα –OH"},
  {si:0,mi:1,title:"Επτάνιο με έναν διπλό δεσμό"},
  {si:1,mi:3,title:"2-μεθυλεξάνιο με ένα –OH"},
  {si:2,mi:1,title:"3-μεθυλεξάνιο με έναν διπλό"},
  {si:8,mi:3,title:"2,2,3-τριμεθυλοβουτάνιο με –OH"},
];

const hRounds=[
  {d:"C στην άκρη της αλυσίδας, με 1 απλό δεσμό προς C",used:1,f:"–CH₃"},
  {d:"C στη μέση, με 2 απλούς δεσμούς προς C",used:2,f:"–CH₂–"},
  {d:"C σε διακλάδωση, με 3 απλούς δεσμούς προς C",used:3,f:">CH–"},
  {d:"C με 1 διπλό δεσμό και 1 απλό προς C",used:3,f:"=CH–"},
  {d:"C στην άκρη ενός διπλού δεσμού (μόνο ο διπλός)",used:2,f:"=CH₂"},
  {d:"C στην άκρη ενός τριπλού δεσμού (μόνο ο τριπλός)",used:3,f:"≡CH"},
  {d:"C με 2 απλούς δεσμούς προς C και ένα –OH",used:3,f:"–CH(OH)–"},
  {d:"C με 4 απλούς δεσμούς προς C",used:4,f:">C<"},
];

type Example={formula:string;title:string;steps:[string,string,string];items:[string,string][]};
const examples:Example[]=[
  {formula:"C₅H₁₂",title:"3 ισομερή",steps:[
    "n = 5 και 2·5 + 2 = 12. Ταιριάζει με CₙH₂ₙ₊₂: αλκάνια. Μόνο απλοί δεσμοί.",
    "Με 5 C: 5 στη σειρά · 4 + 1 (μεθύλιο στον 2ο) · 3 + 2 (δύο μεθύλια στον μεσαίο C). Τρεις σκελετοί.",
    "Δεν έχω ούτε ομάδα ούτε διπλό δεσμό να μετακινήσω. Κάθε σκελετός δίνει ακριβώς ένα ισομερές."],
    items:[["CH₃–CH₂–CH₂–CH₂–CH₃","πεντάνιο"],["CH₃–CH(CH₃)–CH₂–CH₃","2-μεθυλοβουτάνιο"],["C(CH₃)₄","2,2-διμεθυλοπροπάνιο"]]},
  {formula:"C₅H₁₀",title:"5 άκυκλα αλκένια",steps:[
    "n = 5 και 2·5 = 10. Ταιριάζει με CₙH₂ₙ: αλκένια (άκυκλα), άρα ένας διπλός δεσμός.",
    "Οι ίδιοι 3 σκελετοί με το C₅H₁₂: 5 · 4 + 1 · 3 + 2.",
    "Ευθεία: διπλός στο 1–2 ή στο 2–3 (το 3–4 είναι ίδιο με το 2–3) → 2. Σκελετός 4 + 1: διπλός στο 1–2, στο 2–3 ή στο 3–4 → 3. Σκελετός 3 + 2: ο μεσαίος C έχει ήδη 4 δεσμούς, δεν χωρά διπλός → 0."],
    items:[["CH₂=CH–CH₂–CH₂–CH₃","1-πεντένιο"],["CH₃–CH=CH–CH₂–CH₃","2-πεντένιο"],["CH₂=C(CH₃)–CH₂–CH₃","2-μεθυλο-1-βουτένιο"],["CH₃–C(CH₃)=CH–CH₃","2-μεθυλο-2-βουτένιο"],["CH₂=CH–CH(CH₃)–CH₃","3-μεθυλο-1-βουτένιο"]]},
  {formula:"C₄H₁₀O",title:"7 ισομερή (4 αλκοόλες + 3 αιθέρες)",steps:[
    "n = 4 και 2·4 + 2 = 10, με ένα O. Ταιριάζει με CₙH₂ₙ₊₂O: δύο οικογένειες, αλκοόλες ΚΑΙ αιθέρες. Ψάχνω και στις δύο!",
    "Με 4 C: 4 στη σειρά και 3 + 1.",
    "Αλκοόλες: στην ευθεία το –OH μπαίνει στον 1ο ή στον 2ο C (2). Στο 3 + 1, στην άκρη ή στον μεσαίο C (2). Αιθέρες: μοιράζω τους 4 C δεξιά κι αριστερά από το O: 1 + 3 (με προπύλιο ή ισοπροπύλιο) και 2 + 2 (3)."],
    items:[["CH₃–CH₂–CH₂–CH₂–OH","1-βουτανόλη"],["CH₃–CH(OH)–CH₂–CH₃","2-βουτανόλη"],["(CH₃)₂CH–CH₂–OH","2-μεθυλο-1-προπανόλη"],["(CH₃)₃C–OH","2-μεθυλο-2-προπανόλη"],["CH₃–O–CH₂–CH₂–CH₃","μεθυλοπροπυλαιθέρας"],["CH₃–O–CH(CH₃)₂","ισοπροπυλομεθυλαιθέρας"],["CH₃CH₂–O–CH₂CH₃","διαιθυλαιθέρας"]]},
  {formula:"C₄H₈O",title:"3 κορεσμένες αλδεΰδες και κετόνες",steps:[
    "n = 4 και 2·4 = 8, με ένα O. Ταιριάζει με CₙH₂ₙO: η άσκηση ζητά αλδεΰδες ΚΑΙ κετόνες.",
    "Με 4 C (μετράει κι ο C της ομάδας): 4 στη σειρά και 3 + 1.",
    "Η –CHO μπαίνει μόνο στην άκρη: ένα ισομερές σε κάθε σκελετό (2). Η κετόνη θέλει το C=O στη μέση: μόνο στην ευθεία, στον 2ο C (1)."],
    items:[["CH₃–CH₂–CH₂–CHO","βουτανάλη"],["(CH₃)₂CH–CHO","2-μεθυλοπροπανάλη"],["CH₃–CO–CH₂–CH₃","βουτανόνη"]]},
  {formula:"C₅H₈",title:"3 άκυκλα αλκίνια",steps:[
    "n = 5 και 2·5 − 2 = 8. Ταιριάζει με CₙH₂ₙ₋₂. Η άσκηση ζητά μόνο αλκίνια: ένας τριπλός δεσμός.",
    "Οι 3 σκελετοί του C₅.",
    "Ευθεία: τριπλός στο 1–2 ή στο 2–3 (2). Σκελετός 4 + 1: μόνο στο 3–4, γιατί ο C της διακλάδωσης έχει ήδη 3 δεσμούς (1). Σκελετός 3 + 2: αδύνατο (0)."],
    items:[["HC≡C–CH₂–CH₂–CH₃","1-πεντίνιο"],["CH₃–C≡C–CH₂–CH₃","2-πεντίνιο"],["HC≡C–CH(CH₃)–CH₃","3-μεθυλο-1-βουτίνιο"]]},
];

const questions=[
  {q:"C₆H₁₄: ποια σειρά για άκυκλους υδρογονάνθρακες;",a:["Αλκάνια","Αλκένια","Αλκίνια"],correct:0,why:"2·6 + 2 = 14. Άρα αλκάνια.",step:"step1"},
  {q:"Με 7 C και κύρια αλυσίδα 5 C, πώς μοιράζονται οι άλλοι δύο;",a:["Μόνο δύο μεθύλια","Δύο μεθύλια ή ένα αιθύλιο","Ένα μεθύλιο και ένα αιθύλιο"],correct:1,why:"2 = 1 + 1 ή 2. Εξετάζουμε και τους δύο τρόπους.",step:"step2"},
  {q:"Στην αλυσίδα των 6 C, το «5-μεθυλεξάνιο» είναι στην πραγματικότητα:",a:["3-μεθυλεξάνιο","2-μεθυλεξάνιο","4-μεθυλεξάνιο"],correct:1,why:"Αν αριθμήσω από την άλλη άκρη: 7 − 5 = 2.",step:"step2"},
  {q:"Μπορώ να βάλω διπλό δεσμό σε C που έχει ήδη 4 απλούς δεσμούς προς άλλους C;",a:["Ναι","Όχι","Μόνο αν βάλω OH"],correct:1,why:"Θα είχε 5 μονάδες συγγένειας. Ο C κάνει μόνο 4.",step:"step4"},
  {q:"Για το 1-πεντένιο, το «4-πεντένιο» είναι:",a:["Νέο ισομερές","Η ίδια ένωση","Αλκίνιο"],correct:1,why:"Γυρίζω ολόκληρη την αλυσίδα και αριθμώ από το κοντινότερο άκρο.",step:"step3"},
  {q:"Πόσα συντακτικά ισομερή έχουν οι άκυκλες κορεσμένες μονοσθενείς αλκοόλες C₄H₁₀O;",a:["2","3","4"],correct:2,why:"Δύο στον ευθύγραμμο σκελετό και δύο στον διακλαδισμένο.",step:"examples"},
  {q:"Στον αιθέρα C₄H₁₀O, ποια κατανομή C ελέγχω;",a:["1 + 3 και 2 + 2","0 + 4","Μόνο 2 + 2"],correct:0,why:"Το O βρίσκεται ανάμεσα σε δύο ανθρακικές ομάδες. Το 3 + 1 είναι ίδιο με το 1 + 3.",step:"step3"},
  {q:"Ένας C έχει έναν διπλό δεσμό C=C και έναν απλό προς άλλον C. Πόσα H συμπληρώνω;",a:["0","1","2"],correct:1,why:"4 − 2 − 1 = 1.",step:"step4"},
  {q:"Με έναν C=C και ένα OH, αρκεί να ελέγξω τη συμμετρία μόνο του σκελετού;",a:["Ναι","Όχι"],correct:1,why:"Όταν γυρίζω το μόριο, ο δεσμός και η ομάδα μετακινούνται μαζί.",step:"step3"},
  {q:"Αν δύο σχέδια δίνουν το ίδιο σωστό όνομα, τι κάνω;",a:["Κρατώ και τα δύο","Κρατώ ένα","Αλλάζω το όνομα του ενός"],correct:1,why:"Ίδιο όνομα σημαίνει ίδια ένωση. Το ένα είναι διπλότυπο.",step:"step4"},
];

const flashcards=[
  ["Ποια είναι τα 4 βήματα;","Σειρά → Σκελετοί → Θέσεις → Ονόματα. Θυμήσου: ΣΣΘΟ."],
  ["Πώς βρίσκω την οικογένεια;","Βάζω n = αριθμός των C στους γενικούς τύπους και κοιτάζω ποιος δίνει τόσα H."],
  ["Ποιοι τύποι κρύβουν δύο οικογένειες;","CₙH₂ₙ₊₂O: αλκοόλες–αιθέρες. CₙH₂ₙO: αλδεΰδες–κετόνες. CₙH₂ₙO₂: οξέα–εστέρες."],
  ["Πόσοι σκελετοί για 4, 5, 6, 7 C;","2, 3, 5, 9."],
  ["Γιατί δεν κρεμάω μεθύλιο στον 1ο C;","Γιατί απλώς μακραίνει η αλυσίδα. Δεν είναι διακλάδωση."],
  ["Πόσα H βάζω σε κάθε C;","4 μείον τους δεσμούς που ήδη έχει (απλός 1, διπλός 2, τριπλός 3, –OH 1)."],
  ["Πώς πιάνω τα διπλότυπα;","Γυρίζω το μόριο ανάποδα και δίνω όνομα. Ίδιο όνομα = ίδια ένωση."],
];

const progressSteps=[
  {id:"step1",label:"1 · Σειρά"},
  {id:"step2",label:"2 · Σκελετοί"},
  {id:"step3",label:"3 · Θέσεις"},
  {id:"step4",label:"4 · Ονόματα"},
  {id:"examples",label:"Λυμένα"},
  {id:"quiz",label:"Τεστ"},
];
const STORAGE_KEY="mixalis-isomereia-methodos-progress";

/* ------------------------------------------------------------------ */
/* Μικρά κομμάτια σχεδίασης                                           */
/* ------------------------------------------------------------------ */

const section="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8";
const btnBase="rounded-xl border px-3 py-2 text-sm font-semibold hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:cursor-default";
const btn=btnBase+" border-slate-300 bg-white";
const STATE_STYLE={ok:{background:"#0d9488",borderColor:"#0d9488",color:"#fff",opacity:1},bad:{background:"#ef4444",borderColor:"#ef4444",color:"#fff",opacity:1},on:{background:"#0f766e",borderColor:"#0f766e",color:"#fff",opacity:1}} as const;
function choice(state:"ok"|"bad"|"on"|null){return {className:btnBase+" border-slate-300 bg-white",style:state?STATE_STYLE[state]:undefined};}
const primary="rounded-xl bg-teal-800 px-4 py-2 text-sm font-bold text-white hover:bg-teal-900 disabled:opacity-40";

function Teacher({children}:{children:ReactNode}){
  return <div className="mt-4 flex gap-3">
    <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-100 text-2xl">👨‍🏫</span>
    <div className="relative flex-1 rounded-2xl rounded-tl-sm bg-amber-50 p-4 text-[15px] leading-7 text-slate-800 ring-1 ring-amber-200">
      <p className="mb-1 text-xs font-bold uppercase tracking-widest text-amber-700">Ο καθηγητής εξηγεί</p>
      {children}
    </div>
  </div>;
}
function Remember({children}:{children:ReactNode}){
  return <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/60 p-4">
    <span aria-hidden className="text-2xl">🧠</span>
    <p className="text-[15px] leading-7"><b className="text-teal-900">Να το θυμάσαι: </b>{children}</p>
  </div>;
}
function StepHeader({n,title,goal}:{n:string;title:string;goal:string}){
  return <div className="flex items-start gap-4">
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#08584d] text-xl font-bold text-white">{n}</span>
    <div><h2 className="text-2xl font-bold sm:text-3xl">{title}</h2><p className="mt-1 text-slate-600">🎯 {goal}</p></div>
  </div>;
}
function QuickCheck({q,a,correct,why}:{q:string;a:string[];correct:number;why:string}){
  const [pick,setPick]=useState<number|null>(null);
  return <div className="mt-5 rounded-2xl border border-violet-200 bg-violet-50 p-4">
    <p className="text-xs font-bold uppercase tracking-widest text-violet-700">Γρήγορος έλεγχος</p>
    <p className="mt-1 font-semibold">{q}</p>
    <div className="mt-3 flex flex-wrap gap-2">{a.map((x,j)=><button key={j} type="button" disabled={pick!==null}
      {...choice(pick!==null&&j===correct?"ok":pick===j?"bad":null)}
      onClick={()=>setPick(j)}>{x}</button>)}</div>
    {pick!==null&&<p role="status" className="mt-3 text-sm leading-6">{pick===correct?"✅ Μπράβο! ":"❌ Όχι ακριβώς. "}{why}{pick!==correct&&<button type="button" className="ml-2 font-semibold text-violet-700 underline" onClick={()=>setPick(null)}>Ξαναδοκίμασε</button>}</p>}
  </div>;
}
function DoneButton({id,done,toggle}:{id:string;done:boolean;toggle:(id:string)=>void}){
  return <div className="mt-6 flex justify-end">
    <button type="button" onClick={()=>toggle(id)} className={done?"rounded-full bg-teal-100 px-4 py-2 text-sm font-bold text-teal-900 ring-1 ring-teal-300":"rounded-full bg-[#08584d] px-5 py-2 text-sm font-bold text-white hover:bg-teal-900"}>
      {done?"✓ Το κατάλαβα (πάτα για αναίρεση)":"Το κατάλαβα ✓"}
    </button>
  </div>;
}

/* ------------------------------------------------------------------ */
/* Βήμα 1: ανιχνευτής οικογένειας                                     */
/* ------------------------------------------------------------------ */

function FamilyFinder(){
  const [c,setC]=useState(4),[h,setH]=useState(10),[o,setO]=useState(1);
  const matches=families.filter(f=>f.o===o&&f.h(c)===h&&c>=f.min);
  const stepper=(label:string,v:number,set:(n:number)=>void,min:number,max:number)=><div className="flex items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-slate-200">
    <span className="w-8 text-center text-lg font-bold text-slate-700">{label}</span>
    <button type="button" aria-label={"Λιγότερα "+label} className={btn} onClick={()=>set(Math.max(min,v-1))}>−</button>
    <span className="w-8 text-center text-xl font-bold tabular-nums">{v}</span>
    <button type="button" aria-label={"Περισσότερα "+label} className={btn} onClick={()=>set(Math.min(max,v+1))}>+</button>
  </div>;
  return <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-4 sm:p-5">
    <h3 className="text-lg font-bold">🔎 Ο ανιχνευτής οικογένειας</h3>
    <p className="mt-1 text-sm text-slate-700">Διάλεξε έναν μοριακό τύπο ή φτιάξε δικό σου. Δες πώς σκέφτεται ο καθηγητής.</p>
    <div className="mt-3 flex flex-wrap gap-2">{formulaPresets.map(([pc,ph,po])=><button key={pc+"-"+ph+"-"+po} type="button" onClick={()=>{setC(pc);setH(ph);setO(po);}}
      {...choice(pc===c&&ph===h&&po===o?"on":null)}>{formulaText(pc,ph,po)}</button>)}</div>
    <div className="mt-3 flex flex-wrap gap-2">{stepper("C",c,setC,1,10)}{stepper("H",h,setH,2,22)}{stepper("O",o,setO,0,2)}</div>
    <div className="mt-4 rounded-xl bg-white p-4 ring-1 ring-slate-200">
      <p className="font-mono text-2xl font-bold text-teal-900">{formulaText(c,h,o)}</p>
      <ol className="mt-3 space-y-2 text-[15px] leading-6">
        <li><b>①</b> Μετράω τους άνθρακες: <b>n = {c}</b>.</li>
        <li><b>②</b> Βάζω το n στους τύπους: 2n + 2 = <b>{2*c+2}</b> · 2n = <b>{2*c}</b> · 2n − 2 = <b>{2*c-2}</b>.</li>
        <li><b>③</b> Τα H είναι <b>{h}</b>{o?<> και έχω <b>{o} O</b></>:<> και δεν έχω O</>}.{" "}
          {matches.length===0?<span className="font-semibold text-red-700">Δεν ταιριάζει σε καμία σχολική οικογένεια. Ξαναμέτρησε!</span>
            :<span className="font-semibold text-teal-800">Ψάχνω ισομερή σε: {matches.map(m=>m.name.toLowerCase()).join(" · ")}.</span>}</li>
      </ol>
      {matches.some(m=>m.name.includes("ΚΑΙ"))&&<p className="mt-3 rounded-lg bg-amber-100 p-2 text-sm font-semibold text-amber-900">⚠️ Δύο οικογένειες! Τα ισομερή θα είναι και στις δύο. Εδώ χάνουν οι περισσότεροι μονάδες.</p>}
    </div>
    <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{families.map(f=>{const on=matches.includes(f);return <div key={f.f}
      className={"rounded-xl border p-3 transition "+(on?"border-teal-600 bg-white shadow-md ring-2 ring-teal-500":"border-slate-200 bg-white/60 opacity-60")}>
      <p className="font-mono text-lg font-bold text-teal-800">{f.f}{on&&" ✓"}</p><p className="font-semibold">{f.name}</p><p className="text-sm text-slate-600">{f.detail}</p></div>;})}</div>
  </div>;
}

/* ------------------------------------------------------------------ */
/* Βήμα 2: σκελετοί ένας-ένας και παιχνίδι παγίδων                    */
/* ------------------------------------------------------------------ */

function SkeletonBuilder({onTry}:{onTry:(i:number)=>void}){
  const [shown,setShown]=useState(1);
  const cur=skeletons[shown-1];
  const done=shown===skeletons.length;
  return <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-lg font-bold">✂️ Κόβω και κρεμάω: φτιάχνουμε μαζί τους 9 σκελετούς του C₇</h3>
      <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-teal-900 ring-1 ring-teal-300">{shown} / 9</span>
    </div>
    <div className="mt-3 flex gap-1">{skeletons.map((sk,i)=><span key={i} className={"h-2 flex-1 rounded-full "+(i<shown?"bg-teal-700":"bg-teal-200")}/>)}</div>
    <div className="mt-4 rounded-xl bg-white p-3 ring-1 ring-slate-200">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Ομάδα {groupLabel[cur.chain]}</p>
      <Molecule s={cur}/>
      <p className="text-center text-lg font-bold">{cur.name}</p>
      <p className="mx-auto mt-2 max-w-2xl text-center leading-7 text-slate-700">{skeletonTalk[shown-1]}</p>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button type="button" className={btn} disabled={shown===1} onClick={()=>setShown(shown-1)}>◂ Προηγούμενος</button>
      {!done?<button type="button" className={primary} onClick={()=>setShown(shown+1)}>Επόμενος σκελετός ▸</button>
        :<span className="font-bold text-teal-800">🎉 1 + 2 + 5 + 1 = 9 σκελετοί!</span>}
      <button type="button" className={btn} onClick={()=>onTry(shown-1)}>Δοκίμασε θέσεις σε αυτόν ↓</button>
    </div>
    {shown>1&&<div className="mt-4">
      <p className="text-sm font-semibold text-slate-600">Όσοι έχουν βγει μέχρι τώρα:</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{skeletons.slice(0,shown).map((sk,i)=><button key={i} type="button" onClick={()=>setShown(i+1)}
        className={"rounded-xl bg-white p-1 text-center ring-1 "+(i===shown-1?"ring-2 ring-teal-600":"ring-slate-200")}><Molecule s={sk} compact/><span className="block text-xs font-semibold">{sk.name}</span></button>)}</div>
    </div>}
  </div>;
}

function TrapGame(){
  const [i,setI]=useState(0),[pick,setPick]=useState<number|null>(null),[score,setScore]=useState(0);
  const t=traps[i]; const finished=i>=traps.length-1&&pick!==null;
  return <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-lg font-bold">🕵️ Πιάσε την παγίδα</h3>
      <span className="text-sm font-bold text-rose-800">Γύρος {i+1} / {traps.length} · Σωστές: {score}</span>
    </div>
    <p className="mt-1 text-sm text-slate-700">Ένας συμμαθητής σου έγραψε αυτόν τον σκελετό. Είναι νέος ή τον έχουμε ήδη με άλλο όνομα;</p>
    <div className="mt-3 rounded-xl bg-white p-2 ring-1 ring-slate-200"><Molecule s={t.s}/><p className="text-center font-bold">{t.name}</p></div>
    <div className="mt-3 flex flex-wrap gap-2">{t.a.map((x,j)=><button key={j} type="button" disabled={pick!==null}
      {...choice(pick!==null&&j===t.correct?"ok":pick===j?"bad":null)}
      onClick={()=>{setPick(j);if(j===t.correct)setScore(score+1);}}>{x}</button>)}</div>
    {pick!==null&&<p role="status" className="mt-3 leading-7">{pick===t.correct?"✅ ":"❌ "}{t.why}</p>}
    <div className="mt-3">{pick!==null&&!finished&&<button type="button" className={primary} onClick={()=>{setI(i+1);setPick(null);}}>Επόμενη παγίδα ▸</button>}
      {finished&&<p className="font-bold text-rose-900">Τέλος! {score}/{traps.length}. {score===traps.length?"Δεν σε ξεγελάει κανείς! 💪":"Ξανά, για να μη σου ξεφεύγει στο διαγώνισμα."} <button type="button" className="ml-2 underline" onClick={()=>{setI(0);setPick(null);setScore(0);}}>Από την αρχή</button></p>}</div>
  </div>;
}

/* ------------------------------------------------------------------ */
/* Βήμα 4: πόσα H;                                                    */
/* ------------------------------------------------------------------ */

function HydrogenGame(){
  const [i,setI]=useState(0),[pick,setPick]=useState<number|null>(null),[score,setScore]=useState(0);
  const r=hRounds[i],ans=4-r.used,finished=i===hRounds.length-1&&pick!==null;
  return <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-lg font-bold">🧮 Πόσα H θέλει αυτός ο άνθρακας;</h3>
      <span className="text-sm font-bold text-teal-900">{i+1} / {hRounds.length} · Σωστές: {score}</span>
    </div>
    <p className="mt-3 rounded-xl bg-white p-4 text-lg font-semibold ring-1 ring-slate-200">{r.d}</p>
    <div className="mt-3 flex flex-wrap gap-2">{[0,1,2,3].map(n=><button key={n} type="button" disabled={pick!==null}
      {...choice(pick!==null&&n===ans?"ok":pick===n?"bad":null)}
      onClick={()=>{setPick(n);if(n===ans)setScore(score+1);}}>{n}</button>)}</div>
    {pick!==null&&<p role="status" className="mt-3 leading-7">{pick===ans?"✅ ":"❌ "}Έχει ήδη <b>{r.used}</b> {r.used===1?"μονάδα":"μονάδες"} συγγένειας. 4 − {r.used} = <b>{ans} H</b>. Γράφεται <span className="font-mono font-bold">{r.f}</span>.</p>}
    <div className="mt-3">{pick!==null&&!finished&&<button type="button" className={primary} onClick={()=>{setI(i+1);setPick(null);}}>Επόμενος ▸</button>}
      {finished&&<p className="font-bold text-teal-900">Τέλος! {score}/{hRounds.length}. <button type="button" className="ml-2 underline" onClick={()=>{setI(0);setPick(null);setScore(0);}}>Ξανά</button></p>}</div>
  </div>;
}

/* ------------------------------------------------------------------ */
/* Λυμένα βήμα-βήμα, κάρτες μνήμης                                    */
/* ------------------------------------------------------------------ */

const exampleStepNames=["1 · Σειρά","2 · Σκελετοί","3 · Θέσεις","4 · Τα ισομερή"];
function StepExample({e}:{e:Example}){
  const [shown,setShown]=useState(0);
  return <div className="mt-4 rounded-2xl border border-slate-200 p-4 sm:p-5">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <p className="font-mono text-2xl font-bold text-teal-900">{e.formula}</p>
      <p className="text-sm text-slate-500">{shown===0?"Λύσ' το πρώτα στο χαρτί ✏️":`Βήμα ${Math.min(shown,4)} από 4`}</p>
    </div>
    <div className="mt-3 space-y-3">
      {e.steps.slice(0,Math.min(shown,3)).map((s,k)=><div key={k} className="flex gap-3"><span className="mt-0.5 shrink-0 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">{exampleStepNames[k]}</span><p className="leading-7">{s}</p></div>)}
      {shown>=4&&<div className="flex gap-3"><span className="mt-0.5 shrink-0 rounded-full bg-teal-700 px-2.5 py-0.5 text-xs font-bold text-white">{exampleStepNames[3]}</span>
        <div className="flex-1"><div className="grid gap-2 sm:grid-cols-2">{e.items.map(([f,n])=><div className="rounded-xl bg-slate-50 p-3" key={f}><p className="break-words font-mono font-semibold text-teal-900">{f}</p><p className="text-sm text-slate-600">{n}</p></div>)}</div>
          <p className="mt-2 font-bold">Σύνολο: {e.title}</p></div></div>}
    </div>
    <div className="mt-3 flex gap-2">
      {shown<4&&<button type="button" className={primary} onClick={()=>setShown(shown+1)}>{shown===0?"Ξεκίνα τη λύση ▸":"Επόμενο βήμα ▸"}</button>}
      {shown>0&&<button type="button" className={btn} onClick={()=>setShown(0)}>Κρύψε</button>}
    </div>
  </div>;
}

function Flashcards(){
  const [i,setI]=useState(0),[flip,setFlip]=useState(false);
  const [q,a]=flashcards[i];
  return <div className="mt-4">
    <button type="button" onClick={()=>setFlip(!flip)} className={"flex min-h-44 w-full flex-col items-center justify-center rounded-3xl p-6 text-center shadow-sm ring-1 transition "+(flip?"bg-teal-800 text-white ring-teal-900":"bg-amber-50 ring-amber-200")}>
      <span className={"text-xs font-bold uppercase tracking-widest "+(flip?"text-teal-100":"text-amber-700")}>{flip?"Απάντηση":"Ερώτηση · πάτα για να γυρίσει"}</span>
      <span className="mt-3 text-xl font-semibold leading-8">{flip?a:q}</span>
    </button>
    <div className="mt-3 flex items-center justify-between">
      <button type="button" className={btn} onClick={()=>{setI((i+flashcards.length-1)%flashcards.length);setFlip(false);}}>◂</button>
      <span className="text-sm font-semibold text-slate-600">Κάρτα {i+1} / {flashcards.length}</span>
      <button type="button" className={btn} onClick={()=>{setI((i+1)%flashcards.length);setFlip(false);}}>▸</button>
    </div>
  </div>;
}

/* ------------------------------------------------------------------ */
/* Σελίδα                                                             */
/* ------------------------------------------------------------------ */

export default function IsomerMethodPage(){
  const [si,setSi]=useState(0),[mi,setMi]=useState(0),[bi,setBi]=useState(0),[oi,setOi]=useState(0);
  const [enols,setEnols]=useState(false),[showH,setShowH]=useState(false),[found,setFound]=useState<string[]>([]),[message,setMessage]=useState("");
  const [answers,setAnswers]=useState<Record<number,number>>({});
  const [done,setDone]=useState<string[]>([]);
  const [missionsDone,setMissionsDone]=useState<string[]>([]);

  useEffect(()=>{try{const raw=localStorage.getItem(STORAGE_KEY);if(raw)setDone(JSON.parse(raw));}catch{}},[]);
  function toggleDone(id:string){
    const next=done.includes(id)?done.filter(x=>x!==id):[...done,id];
    setDone(next);try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next));}catch{}
  }

  const s=skeletons[si],m=modes[mi],es=edges(s),bond=m.order===1?-1:bi,oh=m.oh?oi:-1;
  const ok=isValid(s,m,bond,oh,enols),key=canonical(es,bond,m.order,oh);
  const allKeys=allArrangements(s,m,enols);
  const missionKey=`${si}-${mi}`;
  function reset(){setFound([]);setMessage("");}
  function choose(nsi:number,nmi:number){setSi(nsi);setMi(nmi);setBi(0);setOi(0);reset();setShowH(false);}
  function save(){
    if(!ok){setMessage("❌ Αυτή η διάταξη δεν επιτρέπεται: κάποιος C ξεπερνά τους 4 δεσμούς (ή είναι ενόλη).");return;}
    if(found.includes(key)){setMessage("🔁 Την έχεις ήδη! Γύρισε νοερά το μόριο ανάποδα: είναι η ίδια ένωση με άλλη αρίθμηση.");return;}
    const next=[...found,key];setFound(next);
    if(next.length===allKeys.size){setMessage("🎉 Τις βρήκες όλες! Δεν ξέχασες καμία.");if(!enols&&missions.some(x=>`${x.si}-${x.mi}`===missionKey)&&!missionsDone.includes(missionKey))setMissionsDone([...missionsDone,missionKey]);}
    else setMessage(`✅ Νέα! Σου μένουν ${allKeys.size-next.length}.`);
  }
  function onAtom(i:number){if(m.oh){setOi(i);setMessage("");}}
  function onBond(i:number){if(m.order>1){setBi(i);setMessage("");}}
  function tryOn(i:number){choose(i,mi===0?3:mi);document.getElementById("lab")?.scrollIntoView({behavior:"smooth"});}

  const score=questions.filter((q,i)=>answers[i]===q.correct).length;
  const answered=Object.keys(answers).length;
  const pct=Math.round(100*done.length/progressSteps.length);

  return <main className="min-h-screen bg-[#f3efe8] px-3 py-5 text-slate-900 sm:px-7">
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="rounded-3xl bg-[#08584d] p-6 text-white sm:p-9">
        <Link href="/mixalis#ximeia" className="text-sm font-semibold text-teal-100 underline">← Επιστροφή στη Χημεία</Link>
        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-teal-100">Β΄ Λυκείου · Οργανική Χημεία · Η μέθοδος του καθηγητή</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-5xl">Βρες όλα τα ισομερή χωρίς να μαντεύεις</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-teal-50">Μιχάλη, δεν χρειάζεται να θυμάσαι τα ισομερή απ' έξω. Θα μάθεις <b>μια συνταγή 4 βημάτων</b>. Αν την ακολουθείς, τα βρίσκεις όλα και ξέρεις ότι δεν ξέχασες κανένα.</p>
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Σ","Σειρά","Ποια οικογένεια;"],["Σ","Σκελετοί","Πώς στήνω τους C;"],["Θ","Θέσεις","Πού μπαίνει ο δεσμός / το –OH;"],["Ο","Ονόματα","Βάζω H, δίνω όνομα, σβήνω διπλά"]].map(([l,t,d],i)=><a key={i} href={"#step"+(i+1)} className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/20 hover:bg-white/20">
          <span className="text-3xl font-black text-amber-300">{l}</span><span className="ml-2 font-bold">{i+1}. {t}</span><span className="mt-1 block text-sm text-teal-100">{d}</span></a>)}</div>
        <p className="mt-4 text-teal-100">🧠 Το κόλπο για να τα θυμάσαι: <b className="text-amber-300">ΣΣΘΟ</b>, Σειρά · Σκελετοί · Θέσεις · Ονόματα.</p>
      </header>

      <nav className="sticky top-2 z-20 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-sm backdrop-blur" aria-label="Πρόοδος">
        <div className="flex items-center gap-3 px-1">
          <div className="flex flex-1 gap-1.5 overflow-x-auto text-sm font-semibold">{progressSteps.map(p=><a key={p.id} href={"#"+p.id}
            className={"shrink-0 rounded-full px-3 py-1.5 "+(done.includes(p.id)?"bg-teal-100 text-teal-900":"text-slate-600 hover:bg-slate-100")}>{done.includes(p.id)?"✓ ":""}{p.label}</a>)}</div>
          <span className="hidden shrink-0 text-sm font-bold text-teal-800 sm:block">{pct}%</span>
        </div>
        <div className="mx-1 mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal-600 transition-all" style={{width:pct+"%"}}/></div>
      </nav>

      <aside className="rounded-2xl border border-teal-200 bg-teal-50 p-4 leading-7"><b>Τι ψάχνουμε;</b> Συντακτικά ισομερή: <b>ίδιος μοριακός τύπος</b>, <b>διαφορετική σύνδεση</b> των ατόμων. Δουλεύουμε άκυκλες ενώσεις των σχολικών ομόλογων σειρών. Στερεοϊσομέρεια δεν μετράμε.</aside>

      {/* ---------------- ΒΗΜΑ 1 ---------------- */}
      <section id="step1" className={section}>
        <StepHeader n="1" title="Σειρά: ποια οικογένεια ψάχνω;" goal="Από τον μοριακό τύπο να καταλάβεις σε ποιες ομόλογες σειρές θα ψάξεις."/>
        <Teacher>Πριν σχεδιάσεις οτιδήποτε, ρώτα: <b>«σε ποια οικογένεια ανήκει;»</b>. Μετράς τους άνθρακες, αυτό είναι το <b>n</b>. Το βάζεις στους γενικούς τύπους και κοιτάς ποιος βγάζει τόσα H όσα έχεις. Προσοχή: κάποιοι τύποι ταιριάζουν σε <b>δύο οικογένειες ταυτόχρονα</b>. Τότε τα ισομερή είναι και στις δύο, και αυτή είναι η πιο συχνή παγίδα.</Teacher>
        <FamilyFinder/>
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm leading-6 ring-1 ring-amber-200"><b>Παγίδα:</b> CₙH₂ₙO δεν σημαίνει πάντα αλδεΰδη ή κετόνη. Μπορεί να είναι και ακόρεστη αλκοόλη ή αιθέρας. Διάβασε <b>τι ακριβώς ζητά η εκφώνηση</b>.</p>
        <QuickCheck q="C₃H₆O₂: σε ποιες οικογένειες ψάχνω;" a={["Αλκοόλες και αιθέρες","Οξέα και εστέρες","Αλδεΰδες και κετόνες"]} correct={1} why="n = 3, 2n = 6 και δύο O. Ταιριάζει με CₙH₂ₙO₂: καρβοξυλικά οξέα ΚΑΙ εστέρες."/>
        <Remember>Μετράω C → βάζω n → ποιος τύπος δίνει τα H; Αν ταιριάζουν δύο οικογένειες, ψάχνω και στις δύο.</Remember>
        <DoneButton id="step1" done={done.includes("step1")} toggle={toggleDone}/>
      </section>

      {/* ---------------- ΒΗΜΑ 2 ---------------- */}
      <section id="step2" className={section}>
        <StepHeader n="2" title="Σκελετοί: όλες οι ανθρακικές αλυσίδες" goal="Να φτιάχνεις όλους τους σκελετούς με σειρά, χωρίς να ξεχνάς ή να διπλασιάζεις."/>
        <Teacher>Φαντάσου τους άνθρακες σαν <b>τουβλάκια Lego</b>. Ξεκινάς με όλα σε μία ευθεία. Μετά <b>κόβεις ένα</b> από την άκρη και το κρεμάς πιο μέσα. Μετά <b>κόβεις δύο</b>, μετά <b>τρία</b>. Δύο χρυσοί κανόνες: <b>ποτέ στον πρώτο άνθρακα</b> (εκεί απλώς μακραίνει η αλυσίδα) και <b>μέχρι τη μέση</b> (μετά είναι τα ίδια από την άλλη μεριά).</Teacher>
        <SkeletonBuilder onTry={tryOn}/>
        <TrapGame/>
        <p className="mt-4 leading-7 text-slate-700">Για 3 C που κόβω δοκιμάζω 1 + 1 + 1, 1 + 2 και 3 (πρόπυλο ή ισοπρόπυλο). Για 4 C: 1 + 1 + 1 + 1, 1 + 1 + 2, 2 + 2, 1 + 3, 4. Δεν είναι όλοι αποδεκτοί: κάθε φορά ελέγχω τη <b>μεγαλύτερη αλυσίδα</b> και το <b>σθένος</b>.</p>
        <QuickCheck q="Πόσοι σκελετοί υπάρχουν με 6 C;" a={["3","5","9"]} correct={1} why="6 στη σειρά (1) · 5 + 1, μεθύλιο στον 2ο ή στον 3ο (2) · 4 + 2, 2,2 και 2,3 (2). Σύνολο 5."/>
        <Remember>Ευθεία → κόβω 1 → κόβω 2 → κόβω 3. Ποτέ στον 1ο άνθρακα, μόνο μέχρι τη μέση. Σκελετοί: 4 C → 2 · 5 C → 3 · 6 C → 5 · 7 C → 9.</Remember>
        <DoneButton id="step2" done={done.includes("step2")} toggle={toggleDone}/>
      </section>

      {/* ---------------- ΒΗΜΑ 3 ---------------- */}
      <section id="step3" className={section}>
        <StepHeader n="3" title="Θέσεις: πού μπαίνει ο δεσμός και το –OH" goal="Να μετακινείς με σύστημα τον δεσμό ή την ομάδα και να καταλαβαίνεις πότε κάτι είναι ίδιο."/>
        <Teacher>Πάρε έναν σκελετό τη φορά. Βάλε τον διπλό δεσμό (ή το –OH) <b>στην πρώτη θέση</b>. Μετά πήγαινέ τον <b>μία θέση πιο μέσα</b>, και πάλι, μέχρι τη μέση. Όταν έχεις και διπλό και –OH: <b>κρατάς τον δεσμό σταθερό και μετακινείς το –OH</b> παντού. Μετά πας τον δεσμό στην επόμενη θέση και ξανά από την αρχή. Για κάθε σχέδιο ρωτάς: <i>«αν το γυρίσω ανάποδα, το έχω ήδη;»</i></Teacher>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{missions.map(x=>{const k=`${x.si}-${x.mi}`,d=missionsDone.includes(k),on=k===missionKey;return <button key={k} type="button" onClick={()=>{choose(x.si,x.mi);setEnols(false);}}
          className={"rounded-2xl p-3 text-left text-sm ring-1 transition "+(d?"bg-teal-700 text-white ring-teal-800":on?"bg-amber-50 ring-2 ring-amber-400":"bg-white ring-slate-200 hover:bg-slate-50")}>
          <span className="block text-xs font-bold uppercase tracking-widest opacity-70">{d?"✓ Ολοκληρώθηκε":"Αποστολή"}</span><span className="mt-1 block font-semibold">{x.title}</span></button>;})}</div>
        <p className="mt-2 text-sm text-slate-600">Αποστολές που έκανες: <b>{missionsDone.length} / {missions.length}</b></p>

        <div id="lab" className="mt-4 scroll-mt-24 rounded-2xl border border-teal-200 bg-teal-50 p-3 sm:p-5">
          <h3 className="text-lg font-bold">🧪 Εργαστήριο θέσεων · 7 C</h3>
          <p className="mt-1 text-sm text-slate-700">{m.oh&&m.order>1?"Πάτα πάνω σε δεσμό για να βάλεις τον διπλό και πάνω σε άνθρακα για το –OH.":m.oh?"Πάτα πάνω σε έναν άνθρακα για να βάλεις εκεί το –OH.":m.order>1?`Πάτα πάνω σε έναν δεσμό για να γίνει ${m.order===2?"διπλός":"τριπλός"}.`:"Μόνο απλοί δεσμοί: κάθε σκελετός δίνει ένα ισομερές. Διάλεξε κάτι άλλο στο «Τι ψάχνω»."}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">Σκελετός<select className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" value={si} onChange={e=>choose(Number(e.target.value),mi)}>{skeletons.map((x,i)=><option key={i} value={i}>{x.name}</option>)}</select></label>
            <label className="text-sm font-semibold">Τι ψάχνω<select className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" value={mi} onChange={e=>choose(si,Number(e.target.value))}>{modes.map((x,i)=><option key={i} value={i}>{x.label}</option>)}</select></label>
          </div>
          {mi===4&&<label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={enols} onChange={e=>{setEnols(e.target.checked);reset();}}/> Μέτρα και τις ενόλες (–OH πάνω σε άνθρακα του C=C)</label>}
          <div className="mt-3 rounded-xl bg-white p-1 ring-1 ring-slate-200"><Molecule s={s} bond={bond} order={m.order} oh={oh} showH={showH} onAtom={m.oh?onAtom:undefined} onBond={m.order>1?onBond:undefined}/></div>
          <p className="mt-1 text-center text-xs text-slate-500">Οι αριθμοί κάτω από τους άνθρακες είναι ετικέτες, όχι πάντα η αρίθμηση IUPAC.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" disabled={!ok} className={primary} onClick={save}>Κατοχύρωσε ✓</button>
            <button type="button" className={btn} onClick={()=>setShowH(!showH)}>{showH?"Κρύψε τα H":"Συμπλήρωσε τα H"}</button>
            <button type="button" className={btn} onClick={reset}>Από την αρχή</button>
          </div>
          <p className={"mt-3 text-sm font-bold "+(ok?"text-teal-800":"text-red-700")}>{ok?"Επιτρεπτή διάταξη · "+m.formula:hydrogens(es,bond,m.order,oh).some(v=>v<0)?"Δεν επιτρέπεται: ο κόκκινος C ξεπερνά τους 4 δεσμούς.":"Ενόλη: δεν τη μετράμε με την τρέχουσα επιλογή."}</p>
          <div className="mt-3 flex items-center gap-3">
            <p className="shrink-0 font-semibold">Βρήκες {found.length} / {allKeys.size}</p>
            <div className="flex flex-1 gap-1">{Array.from({length:allKeys.size},(_,k)=><span key={k} className={"h-3 flex-1 rounded-full transition "+(k<found.length?"bg-teal-600":"bg-teal-200")}/>)}</div>
          </div>
          <p aria-live="polite" className="mt-2 min-h-6 font-semibold text-teal-900">{message}</p>
          <p className="text-xs leading-5 text-slate-600">Ο έλεγχος συγκρίνει όλη τη σύνδεση των ατόμων, μαζί με τον δεσμό και την ομάδα. Το πλήθος είναι για αυτόν τον σκελετό και αυτή την οικογένεια μόνο.</p>
        </div>

        <Teacher><b>Γιατί δεν αρκεί να κοιτάξω μόνο τον δεσμό;</b> Στο επτάνιο ο δεσμός 1–2 είναι ίδιος με τον 6–7, αν γυρίσεις το μόριο. Αν όμως υπάρχει και –OH στον C3, όταν γυρίσεις το μόριο το –OH πάει στον C5. Ο δεσμός και η ομάδα <b>ταξιδεύουν μαζί</b>.</Teacher>
        <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm leading-6"><b>Αιθέρες και εστέρες:</b> το O χωρίζει το μόριο σε δύο κομμάτια. Πρώτα μοιράζεις τους C στα δύο κομμάτια (1 + 3, 2 + 2…). Μετά κοιτάς αν κάποιο κομμάτι διακλαδίζεται. Η –CHO και η –COOH μπαίνουν <b>μόνο στην άκρη</b> και ο C τους μετράει.</p>
        <QuickCheck q="Επτάνιο με ένα –OH: πόσες διαφορετικές θέσεις υπάρχουν;" a={["7","4","3"]} correct={1} why="C1, C2, C3, C4. Ο C5 είναι ίδιος με τον C3, ο C6 με τον C2 και ο C7 με τον C1. Δοκίμασέ το στην πρώτη αποστολή!"/>
        <Remember>Πρώτη θέση → μία πιο μέσα → … → μέχρι τη μέση. Δεσμός σταθερός, το –OH κάνει τον γύρο. Γύρισε το μόριο: ίδιο = διπλότυπο.</Remember>
        <DoneButton id="step3" done={done.includes("step3")} toggle={toggleDone}/>
      </section>

      {/* ---------------- ΒΗΜΑ 4 ---------------- */}
      <section id="step4" className={section}>
        <StepHeader n="4" title="Ονόματα: βάζω H, ελέγχω, ονομάζω" goal="Να συμπληρώνεις σωστά τα H και να βρίσκεις τα διπλότυπα από το όνομα."/>
        <Teacher>Κάθε άνθρακας έχει <b>4 «χέρια»</b>. Απλός δεσμός πιάνει 1 χέρι, διπλός 2, τριπλός 3, το –OH 1. <b>Όσα χέρια μένουν ελεύθερα, κρατούν από ένα H.</b> Δηλαδή: <span className="font-mono font-bold">H = 4 − (χέρια που ήδη πιάνει)</span>.</Teacher>
        <HydrogenGame/>
        <Teacher>Στο τέλος <b>δίνεις όνομα σε κάθε ισομερές</b>, ακόμη κι αν η άσκηση δεν το ζητά. Είναι ο καλύτερος έλεγχος. Αν δύο σχέδια βγάζουν το ίδιο όνομα, είναι η ίδια ένωση και σβήνεις το ένα. Π.χ. το «1,3-διμεθυλοβουτάνιο» είναι λάθος όνομα: η μεγαλύτερη αλυσίδα έχει 5 C, άρα είναι <b>2-μεθυλοπεντάνιο</b>.</Teacher>
        <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-4"><p className="font-bold">✅ Έλεγχος πριν παραδώσεις</p>{["Βρήκα όλες τις ομόλογες σειρές που ταιριάζουν;","Έφτιαξα όλους τους σκελετούς με τη σειρά;","Πέρασα όλες τις θέσεις δεσμών και ομάδων μέχρι τη μέση;","Κάθε C έχει 4 δεσμούς και ο μοριακός τύπος βγαίνει σωστός;","Έδωσα όνομα σε όλα και έσβησα τα διπλότυπα;"].map(t=><label key={t} className="mt-2 flex items-start gap-2 text-[15px]"><input type="checkbox" className="mt-1.5"/>{t}</label>)}</div>
        <QuickCheck q="Πόσα H έχει ο άνθρακας της –CHO;" a={["0","1","2"]} correct={1} why="Διπλός με O (2 χέρια) + απλός με C (1 χέρι) = 3. Άρα 4 − 3 = 1 H."/>
        <Remember>H = 4 − δεσμοί. Όνομα σε όλα: ίδιο όνομα = ίδια ένωση = σβήνω.</Remember>
        <DoneButton id="step4" done={done.includes("step4")} toggle={toggleDone}/>
      </section>

      {/* ---------------- ΛΥΜΕΝΑ ---------------- */}
      <section id="examples" className={section}>
        <StepHeader n="★" title="Λυμένα παραδείγματα, βήμα-βήμα" goal="Να δεις τη συνταγή ΣΣΘΟ να δουλεύει σε 5 ασκήσεις."/>
        <Teacher>Πρώτα <b>λύσε στο χαρτί</b>. Μετά πάτα «Επόμενο βήμα» και σύγκρινε τη σκέψη σου με τη δική μου, ένα βήμα τη φορά. Μην πας κατευθείαν στο τέλος!</Teacher>
        {examples.map(e=><StepExample key={e.formula} e={e}/>)}
        <details className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 p-4"><summary className="cursor-pointer font-bold">🏆 Πρόκληση: C₄H₈O, άκυκλες αλκοόλες με έναν C=C (χωρίς ενόλες)</summary><p className="mt-3 leading-7">Σκελετός 4 C: διπλός στην άκρη και –OH στον 3ο ή 4ο C, ή διπλός στη μέση και –OH στην άκρη (τα δύο άκρα είναι ίδια). Σκελετός 3 + 1: διπλός προς ένα από τα τρία ίδια άκρα, –OH σε ένα από τα άλλα δύο. Σύνολο 4.</p><div className="mt-2 space-y-2 font-mono text-sm"><p>CH₂=CH–CH(OH)–CH₃ · 3-βουτεν-2-όλη</p><p>CH₂=CH–CH₂–CH₂OH · 3-βουτεν-1-όλη</p><p>CH₃–CH=CH–CH₂OH · 2-βουτεν-1-όλη</p><p>CH₂=C(CH₃)–CH₂OH · 2-μεθυλο-2-προπεν-1-όλη</p></div></details>
        <DoneButton id="examples" done={done.includes("examples")} toggle={toggleDone}/>
      </section>

      {/* ---------------- ΤΕΣΤ ---------------- */}
      <section id="quiz" className={section}>
        <StepHeader n="✎" title="Τεστ κατανόησης · 10 ερωτήσεις" goal="Να δεις αν το κατάλαβες. Όπου κάνεις λάθος, σε στέλνω στο σωστό βήμα."/>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <span className="text-2xl font-black text-teal-800">{score}/{questions.length}</span>
          <div className="flex flex-1 gap-1">{questions.map((q,i)=><span key={i} className={"h-3 flex-1 rounded-full "+(answers[i]===undefined?"bg-slate-200":answers[i]===q.correct?"bg-teal-500":"bg-red-400")}/>)}</div>
          <span className="text-sm text-slate-600">{answered}/{questions.length}</span>
        </div>
        {questions.map((q,i)=><div key={i} className="mt-4 rounded-2xl border border-slate-200 p-4"><p className="font-semibold">{i+1}. {q.q}</p>
          <div className="mt-3 flex flex-wrap gap-2">{q.a.map((a,j)=><button key={j} type="button" {...choice(answers[i]!==undefined&&j===q.correct?"ok":answers[i]===j?"bad":null)} disabled={answers[i]!==undefined} onClick={()=>setAnswers({...answers,[i]:j})}>{a}</button>)}</div>
          {answers[i]!==undefined&&<p className="mt-3 text-sm leading-6" role="status">{answers[i]===q.correct?"✅ Σωστά. ":"❌ Όχι. "}{q.why}{answers[i]!==q.correct&&<> <a href={"#"+q.step} className="font-semibold text-teal-800 underline">Δες ξανά: {progressSteps.find(p=>p.id===q.step)?.label}</a></>}</p>}
        </div>)}
        {answered===questions.length&&<div className="mt-5 rounded-2xl bg-[#08584d] p-5 text-white"><p className="text-2xl font-bold">{score>=9?"🏆 Άριστα!":score>=7?"👍 Πολύ καλά!":"💪 Συνέχισε!"} {score}/{questions.length}</p>
          <p className="mt-1 text-teal-50">{score>=9?"Ξέρεις τη μέθοδο. Κάνε τις κάρτες μνήμης σε 2 μέρες για να μην την ξεχάσεις.":score>=7?"Ξαναδές τα βήματα όπου έκανες λάθος και ξανακάνε το τεστ αύριο.":"Πήγαινε πάλι στα βήματα όπου έκανες λάθος, κάνε τα παιχνίδια, και ξανακάνε το τεστ."}</p></div>}
        <button className={btn+" mt-4"} onClick={()=>setAnswers({})}>Ξανά από την αρχή</button>
        <DoneButton id="quiz" done={done.includes("quiz")} toggle={toggleDone}/>
      </section>

      {/* ---------------- ΚΑΡΤΕΣ ΜΝΗΜΗΣ ---------------- */}
      <section id="kartes" className={section}>
        <StepHeader n="🧠" title="Κάρτες μνήμης" goal="Να μη το ξεχάσεις. Κάν' τες ξανά σε 2 μέρες και πάλι σε μία εβδομάδα."/>
        <Teacher>Το μυαλό θυμάται καλύτερα ό,τι <b>προσπαθεί να ανακαλέσει</b>, όχι ό,τι ξαναδιαβάζει. Πριν γυρίσεις την κάρτα, πες την απάντηση δυνατά.</Teacher>
        <Flashcards/>
      </section>

      <footer className="rounded-2xl bg-[#08584d] p-5 text-center text-lg font-semibold text-white"><span className="text-amber-300">ΣΣΘΟ</span>: Σειρά → Σκελετοί → Θέσεις → Ονόματα. Πρώτα η μέθοδος, μετά το πλήθος.</footer>
    </div>
  </main>;
}
