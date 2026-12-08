"use client";

import { useState } from "react";
import Link from "next/link";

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
const modes = [
  {label:"Μόνο απλοί δεσμοί",order:1,oh:false,formula:"C₇H₁₆"},
  {label:"Ένας διπλός δεσμός",order:2,oh:false,formula:"C₇H₁₄"},
  {label:"Ένας τριπλός δεσμός",order:3,oh:false,formula:"C₇H₁₂"},
  {label:"Ένα –OH",order:1,oh:true,formula:"C₇H₁₆O"},
  {label:"Διπλός δεσμός + –OH",order:2,oh:true,formula:"C₇H₁₄O"},
];
function edges(s:Skeleton):Edge[]{return [...Array.from({length:s.chain-1},(_,i):Edge=>[i,i+1]),...s.branches];}
function hydrogens(es:Edge[], bond:number, order:number, oh:number){
  const h=Array<number>(7).fill(4);
  es.forEach(([a,b],i)=>{const k=i===bond?order:1;h[a]-=k;h[b]-=k;});
  if(oh>=0)h[oh]--;
  return h;
}
// Canonical encoding of a marked tree: all possible roots, sorted children.
// Equal encodings mean equal connectivity, including bond order and OH position.
function canonical(es:Edge[],bond:number,order:number,oh:number){
  function visit(v:number,parent:number):string{
    const children=es.flatMap(([a,b],i)=>{
      const w=a===v?b:b===v?a:-1;
      return w<0||w===parent?[]:[String(i===bond?order:1)+visit(w,v)];
    }).sort();
    return "("+(v===oh?"OH":"C")+children.join("")+")";
  }
  return Array.from({length:7},(_,i)=>visit(i,-1)).sort()[0];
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
function Molecule({s,bond=-1,order=1,oh=-1,showH=false}:{s:Skeleton;bond?:number;order?:number;oh?:number;showH?:boolean}){
  const es=edges(s),p=coordinates(s),h=hydrogens(es,bond,order,oh);
  return <svg viewBox="0 -22 552 290" role="img" aria-label={s.name+" · ανθρακικός σκελετός"} className="mx-auto w-full max-w-2xl">
    {es.map(([a,b],i)=>{
      const k=i===bond?order:1; const x=p[a],y=p[b]; const dx=y.x-x.x,dy=y.y-x.y,len=Math.hypot(dx,dy);
      return <g key={i}>{Array.from({length:k},(_,j)=>{const d=(j-(k-1)/2)*5;return <line key={j} x1={x.x-d*dy/len} y1={x.y+d*dx/len} x2={y.x-d*dy/len} y2={y.y+d*dx/len} stroke={k>1?"#2563eb":"#64748b"} strokeWidth={2.2}/>;})}</g>;
    })}
    {p.map((v,i)=><g key={i}>
      <rect x={v.x-27} y={v.y-16} width={54} height={32} rx={8} fill={i===oh?"#ccfbf1":h[i]<0?"#fee2e2":"#fff"} stroke={i===oh?"#0f766e":"#cbd5e1"}/>
      <text x={v.x} y={v.y+5} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#172554">{showH&&h[i]>=0?(h[i]===0?"C":h[i]===1?"CH":"CH"+sub[h[i]]):"C"}</text>
      <text x={v.x} y={v.y+28} textAnchor="middle" fontSize="11" fill="#475569">{i+1}</text>
      {i===oh&&<g><rect x={v.x-22} y={v.y-37} width="44" height="19" rx="6" fill="#0f766e"/><text x={v.x} y={v.y-23} textAnchor="middle" fill="white" fontSize="12">–OH</text></g>}
    </g>)}
  </svg>;
}
const families=[
 ["CₙH₂ₙ₊₂","Αλκάνια","Μόνο απλοί δεσμοί"],
 ["CₙH₂ₙ","Αλκένια (ή κυκλοαλκάνια)","Ένας C=C ή ένας δακτύλιος"],
 ["CₙH₂ₙ₋₂","Αλκίνια, αλκαδιένια","Ένας C≡C ή δύο C=C, αν είναι άκυκλες ενώσεις"],
 ["CₙH₂ₙ₊₂O","Αλκοόλες, αιθέρες","–OH ή –O–"],
 ["CₙH₂ₙO","Αλδεΰδες, κετόνες","–CHO ή >C=O, αν ζητούνται κορεσμένες άκυκλες καρβονυλικές ενώσεις"],
 ["CₙH₂ₙO₂","Καρβοξυλικά οξέα, εστέρες","–COOH ή –COO–, αν ζητούνται κορεσμένες άκυκλες ενώσεις αυτών των σειρών"],
];
const examples=[
 {formula:"C₅H₁₂",title:"Αλκάνια · 3 ισομερή",reason:"2·5+2=12. Μόνο απλοί δεσμοί. Σκελετοί 5, 4+1, 3+2. Δεν μετακινώ χαρακτηριστική ομάδα.",items:[["CH₃–CH₂–CH₂–CH₂–CH₃","πεντάνιο"],["CH₃–CH(CH₃)–CH₂–CH₃","2-μεθυλοβουτάνιο"],["C(CH₃)₄","2,2-διμεθυλοπροπάνιο"]]},
 {formula:"C₅H₁₀",title:"Άκυκλα αλκένια · 5 ισομερή",reason:"2·5=10. Βάζω έναν διπλό δεσμό στους τρεις σκελετούς του C₅. Στον τρίτο δεν χωρά διπλός δεσμός: ο κεντρικός C έχει ήδη τέσσερις δεσμούς.",items:[["CH₂=CH–CH₂–CH₂–CH₃","1-πεντένιο"],["CH₃–CH=CH–CH₂–CH₃","2-πεντένιο"],["CH₂=C(CH₃)–CH₂–CH₃","2-μεθυλο-1-βουτένιο"],["CH₂=CH–CH(CH₃)–CH₃","3-μεθυλο-1-βουτένιο"],["CH₃–C(CH₃)=CH–CH₃","2-μεθυλο-2-βουτένιο"]]},
 {formula:"C₄H₁₀O",title:"Αλκοόλες και αιθέρες · 7 ισομερή",reason:"2·4+2=10. Για τις αλκοόλες: 4 C στη σειρά, μετά 3+1 και μετακινώ το OH. Για τους αιθέρες: χωρίζω τους C στα δύο μέρη του O (1+3 και 2+2). Το 1+3 έχει δύο προπυλικές ομάδες.",items:[["CH₃–CH₂–CH₂–CH₂–OH","1-βουτανόλη"],["CH₃–CH(OH)–CH₂–CH₃","2-βουτανόλη"],["(CH₃)₂CH–CH₂–OH","2-μεθυλο-1-προπανόλη"],["(CH₃)₃C–OH","2-μεθυλο-2-προπανόλη"],["CH₃–O–CH₂–CH₂–CH₃","μεθυλοπροπυλαιθέρας"],["CH₃–O–CH(CH₃)₂","ισοπροπυλομεθυλαιθέρας"],["CH₃CH₂–O–CH₂CH₃","διαιθυλαιθέρας"]]},
 {formula:"C₄H₈O",title:"Κορεσμένες άκυκλες αλδεΰδες και κετόνες · 3",reason:"2·4=8. Η –CHO μπαίνει στο άκρο και ο άνθρακας της ομάδας μετρά στους 4. Στις κετόνες μοιράζω τους υπόλοιπους 3 C σε 1+2. Άλλες οικογένειες έχουν επίσης αυτόν τον τύπο αλλά δεν ζητούνται εδώ.",items:[["CH₃–CH₂–CH₂–CHO","βουτανάλη"],["(CH₃)₂CH–CHO","2-μεθυλοπροπανάλη"],["CH₃–CO–CH₂–CH₃","βουτανόνη"]]},
 {formula:"C₅H₈",title:"Άκυκλα αλκίνια · 3",reason:"2·5−2=8. Ζητούνται μόνο αλκίνια. Βάζω τριπλό δεσμό μόνο όπου και οι δύο C μπορούν να έχουν συνολικά 4 μονάδες συγγένειας.",items:[["HC≡C–CH₂–CH₂–CH₃","1-πεντίνιο"],["CH₃–C≡C–CH₂–CH₃","2-πεντίνιο"],["HC≡C–CH(CH₃)–CH₃","3-μεθυλο-1-βουτίνιο"]]},
];
const questions=[
 {q:"C₆H₁₄: ποια σειρά για άκυκλους υδρογονάνθρακες;",a:["Αλκάνια","Αλκένια","Αλκίνια"],correct:0,why:"2·6+2=14. Άρα αλκάνια."},
 {q:"Με 7 C και κύρια αλυσίδα 5 C, πώς μοιράζονται οι άλλοι δύο;",a:["Μόνο δύο μεθύλια","Δύο μεθύλια ή ένα αιθύλιο","Ένα μεθύλιο και ένα αιθύλιο"],correct:1,why:"2=1+1 ή 2. Εξετάζουμε και τους δύο τρόπους."},
 {q:"Στο ευθύγραμμο επτάνιο, το μεθύλιο δεν προστίθεται (έχουμε ήδη 7 C). Στην εξάδα, το 5-μεθυλεξάνιο ταυτίζεται με:",a:["3-μεθυλεξάνιο","2-μεθυλεξάνιο","4-μεθυλεξάνιο"],correct:1,why:"Αν αριθμήσω από την αντίθετη άκρη: 7−5=2."},
 {q:"Μπορώ να βάλω διπλό δεσμό σε C που έχει ήδη 4 απλούς δεσμούς προς άλλους C;",a:["Ναι","Όχι","Μόνο αν βάλω OH"],correct:1,why:"Θα προέκυπταν 5 μονάδες συγγένειας στον C."},
 {q:"Για το 1-πεντένιο, το 4-πεντένιο είναι:",a:["Νέο ισομερές","Η ίδια ένωση","Αλκίνιο"],correct:1,why:"Αναστρέφω ολόκληρη την αλυσίδα και αριθμώ από το κοντινότερο άκρο."},
 {q:"Πόσα συντακτικά ισομερή έχουν οι άκυκλες κορεσμένες μονοσθενείς αλκοόλες C₄H₁₀O;",a:["2","3","4"],correct:2,why:"Δύο στον ευθύγραμμο σκελετό και δύο στον διακλαδισμένο."},
 {q:"Στον αιθέρα C₄H₁₀O, ποια κατανομή C ελέγχω;",a:["1+3 και 2+2","0+4","Μόνο 2+2"],correct:0,why:"Το O βρίσκεται ανάμεσα σε δύο ανθρακικές ομάδες. Το 3+1 είναι ίδιο με 1+3."},
 {q:"Ένας C έχει έναν διπλό δεσμό C=C και έναν απλό προς άλλον C. Πόσα Η συμπληρώνω (χωρίς άλλη ομάδα);",a:["0","1","2"],correct:1,why:"4−2−1=1."},
 {q:"Με έναν C=C και ένα OH, αρκεί να ελέγξω τη συμμετρία του σκελετού μόνο;",a:["Ναι","Όχι"],correct:1,why:"Η αναστροφή πρέπει να μεταφέρει και τον δεσμό και την ομάδα μαζί."},
 {q:"Αν δύο σχέδια δίνουν την ίδια σωστή συστηματική ονομασία, τι κάνω;",a:["Κρατώ και τα δύο","Κρατώ ένα","Αλλάζω το όνομα του ενός"],correct:1,why:"Για συντακτική ισομέρεια είναι η ίδια σύνδεση ατόμων. Δεν μετρώ στερεοϊσομερή."},
];
const section="scroll-mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8";
const btn="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-700";
export default function IsomerMethodPage(){
  const [si,setSi]=useState(0),[mi,setMi]=useState(0),[bi,setBi]=useState(0),[oi,setOi]=useState(0);
  const [enols,setEnols]=useState(false),[showH,setShowH]=useState(false),[found,setFound]=useState<string[]>([]),[message,setMessage]=useState("");
  const [answers,setAnswers]=useState<Record<number,number>>({});
  const s=skeletons[si],m=modes[mi],es=edges(s),bond=m.order===1?-1:bi,oh=m.oh?oi:-1;
  function valid(b:number,o:number){
    return hydrogens(es,b,m.order,o).every(v=>v>=0)&&
      (enols||m.order!==2||o<0||!es[b]?.includes(o));
  }
  const ok=valid(bond,oh),key=canonical(es,bond,m.order,oh);
  const allKeys=new Set<string>();
  for(const b of m.order===1?[-1]:es.map((_,i)=>i)){
    for(const o of m.oh?Array.from({length:7},(_,i)=>i):[-1]){
      if(valid(b,o))allKeys.add(canonical(es,b,m.order,o));
    }
  }
  function reset(){setFound([]);setMessage("");}
  function save(){if(!ok){setMessage("Η διάταξη δεν είναι επιτρεπτή με τους κανόνες που επέλεξες.");return;}if(found.includes(key)){setMessage("Ίδια ένωση! Η συμμετρία του σκελετού δίνει ήδη καταχωρισμένο συνδυασμό.");return;}setFound([...found,key]);setMessage(found.length+1===allKeys.size?"Βρήκες όλες τις διαφορετικές διατάξεις αυτού του σκελετού!":"Νέα διαφορετική συνδεσμολογία καταχωρίστηκε.");}
  const score=questions.filter((q,i)=>answers[i]===q.correct).length;
  return <main className="min-h-screen bg-[#f3efe8] px-3 py-5 text-slate-900 sm:px-7">
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="rounded-3xl bg-[#08584d] p-6 text-white sm:p-9">
        <Link href="/mixalis#ximeia" className="text-sm font-semibold text-teal-100 underline">← Επιστροφή στη Χημεία</Link>
        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-teal-100">Β΄ Λυκείου · Οργανική Χημεία</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Βρες όλα τα ισομερή χωρίς να μαντεύεις</h1>
        <p className="mt-3 max-w-2xl leading-7 text-teal-50">Μιχάλη, στόχος δεν είναι να θυμάσαι τα ισομερή απ' έξω. Στόχος είναι να ξέρεις τι να δοκιμάζεις, με ποια σειρά, γιατί σταματάς και πώς καταλαβαίνεις ότι δεν ξέχασες κανένα.</p>
        <div className="mt-5 flex flex-wrap gap-2">{[["#step1","1. Σειρές"],["#step2","2. Σκελετοί"],["#step3","3. Θέσεις"],["#step4","4. Ονόματα"],["#examples","Λυμένα"],["#quiz","Τεστ"]].map(([href,label])=><a key={href} href={href} className="rounded-full bg-white/15 px-3 py-2 text-sm font-semibold">{label}</a>)}</div>
      </header>
      <aside className="rounded-2xl border border-teal-200 bg-teal-50 p-4 leading-7"><b>Τι ψάχνουμε;</b> Συντακτικά ισομερή: ίδιος μοριακός τύπος, διαφορετική συνδεσμολογία. Εδώ δουλεύουμε κυρίως άκυκλες ενώσεις των σχολικών ομόλογων σειρών. Δακτύλιοι, άλλες λειτουργικές ομάδες και στερεοϊσομέρεια χρειάζονται ξεχωριστή εξέταση αν ζητηθούν.</aside>
      <section id="step1" className={section}>
        <h2 className="text-2xl font-bold">1 · Αναγνωρίζω την ομόλογη σειρά</h2>
        <p className="mt-3 leading-7">Μετράω C, αντικαθιστώ το n στους γενικούς τύπους και κοιτάζω ποιοι ταιριάζουν. Για C₄H₁₀O: n=4, 2n+2=10. Άρα ψάχνω αλκοόλες ΚΑΙ αιθέρες. Ο τύπος μόνος του δεν αρκεί πάντα για να προσδιορίσει μία μοναδική σειρά.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">{families.map(([f,note,detail])=><div key={f} className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="font-mono text-lg font-bold text-teal-800">{f}</p><p className="font-semibold">{note}</p><p className="text-sm text-slate-600">{detail}</p></div>)}</div>
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm leading-6"><b>Παγίδα:</b> CₙH₂ₙO δεν σημαίνει αναγκαστικά αλδεΰδη ή κετόνη. Μπορεί να είναι και ακόρεστη αλκοόλη ή αιθέρας, μεταξύ άλλων. Διάβασε τι ακριβώς ζητά η εκφώνηση.</p>
      </section>
      <section id="step2" className={section}>
        <h2 className="text-2xl font-bold">2 · Φτιάχνω όλες τις ανθρακικές αλυσίδες</h2>
        <p className="mt-3 leading-7">Σκέψου τους άνθρακες σαν 7 κομμάτια. Ξεκινάς με 7 στη σειρά. Κόβεις έναν, μετά δύο, μετά τρεις, και δοκιμάζεις τις διαφορετικές διακλαδώσεις. Δεν προσθέτεις άνθρακες: το σύνολο παραμένει 7.</p>
        <div className="mt-4 space-y-3">{[[7,"7 στη σειρά · 1 σκελετός","Δεν υπάρχει διακλάδωση."],[6,"6 + 1 · 2 σκελετοί","Μεθύλιο στη θέση 2 ή 3. Η 4 είναι ίδια με 3, η 5 ίδια με 2. Στο άκρο θα γίνει αλυσίδα 7 C."],[5,"5 + 2 · 5 σκελετοί","Δύο μεθύλια: 2,2 / 2,3 / 2,4 / 3,3. Ή ένα αιθύλιο στη θέση 3. Αλλού δημιουργείται μεγαλύτερη αλυσίδα."],[4,"4 + 3 · 1 σκελετός","Μόνο 2,2,3-τριμεθυλοβουτάνιο. Μεθύλιο + αιθύλιο ή πρόπυλο οδηγούν σε μεγαλύτερη αλυσίδα. Σε άκυκλο σκελετό 7 C δεν γίνεται η μεγαλύτερη αλυσίδα να έχει μόνο 3 C."]].map(([n,title,desc])=><div key={n} className="rounded-2xl border border-slate-200 p-3"><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-700">{desc}</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{skeletons.map((sk,i)=>sk.chain===n?<div key={i} className="rounded-xl bg-slate-50 p-2 text-center"><Molecule s={sk}/><p className="text-sm font-semibold">{sk.name}</p><button className={btn+" mt-2"} onClick={()=>{setSi(i);setBi(0);setOi(0);reset();document.getElementById("step3")?.scrollIntoView();}}>Δοκίμασε θέσεις</button></div>:null)}</div></div>)}</div>
        <p className="mt-4 font-bold text-teal-800">Σύνολο 1 + 2 + 5 + 1 = 9 ανθρακικοί σκελετοί.</p>
        <p className="mt-3 leading-7">Για 3 C που αφαιρώ, δοκιμάζω 1+1+1, 1+2, 3 (πρόπυλο ή ισοπρόπυλο). Για 4 C: 1+1+1+1, 1+1+2, 2+2, 1+3, 4. Δεν είναι όλοι οι συνδυασμοί αποδεκτοί· ελέγχω πάντα τη μεγαλύτερη αλυσίδα και το σθένος. Στις ενώσεις με χαρακτηριστική ομάδα ο κανόνας της κύριας αλυσίδας λαμβάνει υπόψη και την ομάδα/τους πολλαπλούς δεσμούς.</p>
      </section>
      <section id="step3" className={section}>
        <h2 className="text-2xl font-bold">3 · Κρατώ σταθερό τον δεσμό, μετακινώ την ομάδα</h2>
        <p className="mt-3 leading-7">Διαλέγω έναν σκελετό. Αν ζητείται διπλός δεσμός, τον βάζω πρώτα στην πρώτη δυνατή θέση. Δοκιμάζω όλα τα C για την ομάδα –OH, μετά μεταφέρω τον δεσμό στην επόμενη θέση και επαναλαμβάνω. Ελέγχω και τους δεσμούς των διακλαδώσεων, όχι μόνο της οριζόντιας αλυσίδας.</p>
        <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-3 sm:p-5">
          <h3 className="text-lg font-bold">Διαδραστικό εργαστήριο 7 C</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">Σκελετός<select className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" value={si} onChange={e=>{setSi(Number(e.target.value));setBi(0);setOi(0);reset();}}>{skeletons.map((x,i)=><option key={i} value={i}>{x.name}</option>)}</select></label>
            <label className="text-sm font-semibold">Τι ψάχνω<select className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" value={mi} onChange={e=>{setMi(Number(e.target.value));setBi(0);setOi(0);reset();}}>{modes.map((x,i)=><option key={i} value={i}>{x.label}</option>)}</select></label>
            {m.order>1&&<label className="text-sm font-semibold">Θέση πολλαπλού δεσμού<select className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" value={bi} onChange={e=>{setBi(Number(e.target.value));setMessage("");}}>{es.map(([a,b],i)=><option key={i} value={i}>C{a+1} – C{b+1}</option>)}</select></label>}
            {m.oh&&<label className="text-sm font-semibold">Θέση –OH<select className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" value={oi} onChange={e=>{setOi(Number(e.target.value));setMessage("");}}>{Array.from({length:7},(_,i)=><option key={i} value={i}>C{i+1}</option>)}</select></label>}
          </div>
          {mi===4&&<label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={enols} onChange={e=>{setEnols(e.target.checked);reset();}}/> Συμπερίλαβε ενόλες (OH απευθείας σε C=C)</label>}
          <div className="mt-3 rounded-xl bg-white"><Molecule s={s} bond={bond} order={m.order} oh={oh} showH={showH}/></div>
          <p className="mt-2 text-center text-xs text-slate-600">Οι αριθμοί στο σχήμα είναι ετικέτες των ατόμων, όχι πάντα η αρίθμηση IUPAC.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className={btn+" bg-white"} onClick={()=>setShowH(!showH)}>{showH?"Κρύψε τα Η":"Συμπλήρωσε τα Η"}</button>
            <button type="button" disabled={!ok} className="rounded-xl bg-teal-800 px-4 py-2 text-sm font-bold text-white disabled:opacity-40" onClick={save}>Καταχώρισε ισομερές</button>
            <button className={btn+" bg-white"} onClick={reset}>Νέα προσπάθεια</button>
          </div>
          <p className="mt-3 text-sm font-bold">{ok?"Επιτρεπτή συνδεσμολογία · "+m.formula:hydrogens(es,bond,m.order,oh).some(v=>v<0)?"Μη επιτρεπτή: τουλάχιστον ένας C ξεπερνά το σθένος 4.":"Ενόλη: εξαιρείται με την τρέχουσα επιλογή."}</p>
          <p className="mt-2 font-semibold">Διαφορετικές διατάξεις που βρήκες: {found.length} / {allKeys.size}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-teal-200"><div className="h-full bg-teal-700 transition-all" style={{width:allKeys.size?100*found.length/allKeys.size+"%":"0%"}}/></div>
          <p aria-live="polite" className="mt-2 min-h-6 text-sm text-teal-900">{message}</p>
          <p className="text-xs leading-5 text-slate-600">Ο έλεγχος συγκρίνει την πλήρη συνδεσμολογία, μαζί με τον πολλαπλό δεσμό και την ομάδα. Το πλήθος αφορά αυτόν τον σκελετό και τη συγκεκριμένη οικογένεια, όχι όλα τα ισομερή του μοριακού τύπου. Δεν μετρά στερεοϊσομέρεια.</p>
        </div>
        <p className="mt-4 leading-7"><b>Συμμετρία:</b> σε ευθύγραμμη αλυσίδα 7 C, ο δεσμός 1–2 αντιστοιχεί στον 6–7 αν γυρίσω όλο το μόριο. Αν όμως υπάρχει OH στον C3, πρέπει να μεταφερθεί μαζί στον C5. Γι' αυτό δεν διαγράφω συνδυασμούς εξετάζοντας μόνο τον διπλό δεσμό.</p>
        <p className="mt-3 rounded-xl bg-slate-100 p-3 text-sm leading-6"><b>Άλλη περίπτωση:</b> στους αιθέρες R–O–R′ και στους εστέρες R–COO–R′ το O χωρίζει τα ανθρακικά τμήματα. Μοιράζω πρώτα τους διαθέσιμους C στα δύο τμήματα (στον εστέρα μετράω και τον καρβονυλικό C), μετά εξετάζω τις διακλαδώσεις τους. Η –CHO και η –COOH περιέχουν C και βρίσκονται στο άκρο της αλυσίδας.</p>
      </section>
      <section id="step4" className={section}>
        <h2 className="text-2xl font-bold">4 · Συμπληρώνω Η, ελέγχω και ονομάζω</h2>
        <p className="mt-3 leading-7">Κάθε C έχει συνολικά 4 μονάδες συγγένειας. Απλός δεσμός = 1, διπλός = 2, τριπλός = 3. Αφαιρώ από το 4 τις μονάδες που ήδη χρησιμοποιώ. Όσες περισσεύουν γίνονται δεσμοί με Η.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">{[["–CH₃","1 δεσμός προς C → 3 H"],["–CH₂–","2 απλοί δεσμοί → 2 H"],["=CH–","1 διπλός + 1 απλός → 1 H"],["≡C–","1 τριπλός + 1 απλός → 0 H"],[">C<","4 απλοί δεσμοί → 0 H"],["–CH(OH)–","2 δεσμοί C + 1 O → 1 H"]].map(([f,d])=><div key={f} className="rounded-xl bg-slate-100 p-3"><b className="text-lg">{f}</b><p className="text-sm">{d}</p></div>)}</div>
        <p className="mt-4 leading-7">Μετράω ξανά όλα τα C, H και O (και το H του OH). Βρίσκω τη σωστή κύρια αλυσίδα και αριθμώ σύμφωνα με τους κανόνες της οικογένειας, με προτεραιότητα στην κύρια χαρακτηριστική ομάδα. Ονομάζω ακόμη κι αν δεν ζητείται, για να βρω διπλότυπα. Το 1,3-διμεθυλοβουτάνιο π.χ. πρέπει να ονομαστεί 2-μεθυλοπεντάνιο.</p>
        <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4"><p className="font-bold">Έλεγχος πριν παραδώσω</p>{["Βρήκα όλες τις ζητούμενες ομόλογες σειρές;","Δοκίμασα όλους τους ανθρακικούς σκελετούς;","Εξάντλησα όλες τις επιτρεπτές θέσεις δεσμών και ομάδων;","Κάθε C έχει σθένος 4 και ο μοριακός τύπος είναι σωστός;","Έδωσα σωστά ονόματα και έσβησα τα διπλότυπα;"].map(t=><label key={t} className="mt-2 flex gap-2 text-sm"><input type="checkbox"/>{t}</label>)}</div>
      </section>
      <section id="examples" className={section}>
        <h2 className="text-2xl font-bold">5 λυμένα παραδείγματα</h2>
        <p className="mt-2 text-sm text-slate-600">Λύσε τα πρώτα στο χαρτί και άνοιξε μετά τη λύση. Μετράμε συντακτικά ισομερή.</p>
        {examples.map(e=><details key={e.formula} className="mt-3 rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer font-bold">{e.formula} · {e.title.split(" · ")[0]} — άνοιξε τη λύση</summary><p className="mt-3 leading-7">{e.reason}</p><div className="mt-3 divide-y divide-slate-200">{e.items.map(([f,n])=><div className="py-2" key={f}><p className="break-words font-mono font-semibold text-teal-900">{f}</p><p className="text-sm text-slate-600">{n}</p></div>)}</div><p className="mt-2 font-bold">{e.title}</p></details>)}
        <details className="mt-3 rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer font-bold">Πρόκληση: C₄H₈O, άκυκλες αλκοόλες με ένα C=C (χωρίς ενόλες)</summary><p className="mt-3 leading-7">Σκελετός 4 C: με διπλό στην άκρη, OH στον τρίτο ή τέταρτο C. Με διπλό στη μέση, OH στο άκρο (τα δύο άκρα ισοδύναμα). Σκελετός 3+1: διπλός προς ένα από τα τρία ισοδύναμα άκρα, OH σε ένα από τα υπόλοιπα δύο. Σύνολο 4.</p><div className="mt-2 space-y-2 font-mono text-sm"><p>CH₂=CH–CH(OH)–CH₃ · 3-βουτεν-2-όλη</p><p>CH₂=CH–CH₂–CH₂OH · 3-βουτεν-1-όλη</p><p>CH₃–CH=CH–CH₂OH · 2-βουτεν-1-όλη</p><p>CH₂=C(CH₃)–CH₂OH · 2-μεθυλο-2-προπεν-1-όλη</p></div></details>
      </section>
      <section id="quiz" className={section}>
        <h2 className="text-2xl font-bold">Τεστ κατανόησης · 10 ερωτήσεις</h2>
        <p className="mt-2 font-semibold text-teal-800">Σωστές: {score}/{questions.length} · Απαντημένες: {Object.keys(answers).length}/{questions.length}</p>
        {questions.map((q,i)=><div key={i} className="mt-4 rounded-xl border border-slate-200 p-4"><p className="font-semibold">{i+1}. {q.q}</p><div className="mt-3 flex flex-wrap gap-2">{q.a.map((a,j)=><button key={j} type="button" className={btn+(answers[i]!==undefined&&j===q.correct?" border-teal-600 bg-teal-100":answers[i]===j?" border-red-500 bg-red-100":" bg-white")} disabled={answers[i]!==undefined} onClick={()=>setAnswers({...answers,[i]:j})}>{a}</button>)}</div>{answers[i]!==undefined&&<p className="mt-3 text-sm leading-6" role="status">{answers[i]===q.correct?"Σωστά. ":"Όχι. "}{q.why}</p>}</div>)}
        <button className={btn+" mt-4"} onClick={()=>setAnswers({})}>Ξανά από την αρχή</button>
      </section>
      <footer className="rounded-2xl bg-[#08584d] p-5 text-center font-semibold text-white">Σειρά → σκελετοί → θέσεις → υδρογόνα → ονόματα. Πρώτα η μέθοδος, μετά το πλήθος.</footer>
    </div>
  </main>;
}
