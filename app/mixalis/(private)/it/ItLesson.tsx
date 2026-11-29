"use client";

import { useEffect, useState } from "react";

type Question = { topic: number; prompt: string; choices: string[]; correct: number; why: string };
const q = (topic: number, prompt: string, choices: string[], correct: number, why: string): Question => ({topic,prompt,choices,correct,why});
const tf = (topic: number,prompt:string,truth:boolean,why:string) => q(topic,prompt,["Σωστό","Λάθος"],truth?0:1,why);
const lessons = [
 {title:"Τι είναι αλγόριθμος",page:"1",summary:"Ορισμός, τρόποι αναπαράστασης, δομή",notes:[
 ["Ορισμός","Πεπερασμένη σειρά ενεργειών, αυστηρά καθορισμένων και εκτελέσιμων σε πεπερασμένο χρόνο, που στοχεύουν στην επίλυση ενός προβλήματος."],
 ["Τι πρέπει να θυμάσαι","Η αλληλουχία των ενεργειών δεν είναι απαραίτητα μοναδική. Οι αλγόριθμοι δεν αφορούν αποκλειστικά την Πληροφορική."],
 ["4 τρόποι αναπαράστασης","Φυσική γλώσσα (ενδέχεται να έχει ασάφειες), διαγραμματικές τεχνικές (π.χ. διάγραμμα ροής), ψευδοκώδικας ή ψευδογλώσσα (παραλείπει μη ουσιώδεις λεπτομέρειες) και γλώσσα προγραμματισμού (οπτική ή κειμενική)."],
 ["4 στοιχεία αλγορίθμου","Τελεστέοι, τελεστές, εκφράσεις, εντολές."]]},
 {title:"Διαγράμματα ροής",page:"1, 3",summary:"Σχήματα, συνθήκες και εντολές",notes:[
 ["Διάγραμμα ροής","Γεωμετρικά σχήματα που συνδέονται με βέλη. Κάθε σχήμα δηλώνει ενέργεια ή λειτουργία και τα βέλη τη σειρά εκτέλεσης."],
 ["Σχήματα","Έλλειψη: αρχή/τέλος. Ρόμβος: συνθήκη με δύο εξόδους (αληθής/ψευδής). Ορθογώνιο: πράξεις. Πλάγιο παραλληλόγραμμο: είσοδος/έξοδος."],
 ["Εντολή","Λέξη που προσδιορίζει σαφή ενέργεια. Δηλωτικές (π.χ. Αλγόριθμος) και εκτελέσιμες (π.χ. Διάβασε Χ)."],
 ["3 βασικές αλγοριθμικές δομές","Ακολουθία: εντολές στη σειρά. Επιλογή: ανάλογα με συνθήκη. Επανάληψη: εντολές που εκτελούνται ξανά. Οι σύντομες εξηγήσεις είναι παραδείγματα για κατανόηση."]]},
 {title:"Μεταβλητές και τύποι",page:"1–2, 4, 7–8",summary:"Σταθερές, τελεστέοι, τύποι δεδομένων",notes:[
 ["Τελεστέοι","Σταθερές: προκαθορισμένες τιμές που μένουν αμετάβλητες. Μεταβλητές: συμβολικά ονόματα για δεδομένα, των οποίων η τιμή μπορεί να αλλάξει."],
 ["Αριθμητικοί","Ακέραιοι, π.χ. 12, -49, και πραγματικοί, π.χ. 3.14, -0.7, 1.0. Μετράμε μαθητές με ακέραιο, ύψος με πραγματικό."],
 ["Αλφαριθμητικοί","Σειρές χαρακτήρων μέσα σε εισαγωγικά, ακόμη και όταν περιέχουν αριθμούς ή λέξεις όπως ΑΛΗΘΗΣ."],
 ["Λογικοί","Ακριβώς δύο τιμές: ΑΛΗΘΗΣ και ΨΕΥΔΗΣ (χωρίς εισαγωγικά). Χρησιμοποιούνται π.χ. στο αποτέλεσμα μιας σύγκρισης."]]},
 {title:"Ονόματα μεταβλητών",page:"2–4, 8",summary:"Τι επιτρέπεται και τι όχι",notes:[
 ["Κανόνας 1","Το όνομα αρχίζει από γράμμα, ελληνικό ή λατινικό, πεζό ή κεφαλαίο."],
 ["Κανόνας 2","Περιέχει μόνο γράμματα, αριθμούς και κάτω παύλα (_). Όχι κενά, τελείες, εισαγωγικά ή σύμβολα πράξεων."],
 ["Κανόνας 3","Δεν χρησιμοποιούμε δεσμευμένες λέξεις, π.χ. Διάβασε, Εμφάνισε, ΨΕΥΔΗΣ. Στις ασκήσεις της ΓΛΩΣΣΑΣ, ΑΚΕΡΑΙΟΣ επίσης θεωρείται δεσμευμένη λέξη."],
 ["Παραδείγματα","X1, temp, Ηλικία, έτος1973, αριθμός_παιδιών: αποδεκτά. 1X, temp Fun, a+b, Φ.Π.Α.: μη αποδεκτά."]]},
 {title:"Τελεστές και ιεραρχία",page:"2–3, 5–8",summary:"Αριθμητικοί, συγκριτικοί, λογικοί",notes:[
 ["Τρεις κατηγορίες","Αριθμητικοί: ^, *, /, DIV, MOD, +, -. Συγκριτικοί: =, <>, >, <, >=, <=. Λογικοί: ΟΧΙ (άρνηση), ΚΑΙ (σύζευξη), Ή (διάζευξη)."],
 ["Ιεραρχία","Πρώτα παρενθέσεις, μετά δυνάμεις, μετά *, /, DIV, MOD, μετά + και -, μετά συγκρίσεις, τέλος λογικές πράξεις."],
 ["Ίδια προτεραιότητα","Οι πράξεις στο ίδιο επίπεδο εκτελούνται από αριστερά προς τα δεξιά, σύμφωνα με τη φωτοτυπία. 18/2*3 = 9*3 = 27."],
 ["Εκφράσεις","Τελεστές και τελεστέοι σχηματίζουν εκφράσεις. Αριθμητική: X+2. Λογική συνθήκη: X+2>0. Η αποτίμηση δίνει αριθμό ή λογική τιμή. Πρέπει να έχουν δοθεί τιμές στις μεταβλητές."]]},
 {title:"DIV και MOD",page:"2–3, 5",summary:"Ακέραιο πηλίκο, υπόλοιπο και εφαρμογές",notes:[
 ["DIV","Πόσες ολόκληρες φορές χωρά ο δεύτερος αριθμός στον πρώτο. 10 DIV 4 = 2."],
 ["MOD","Το υπόλοιπο της ακέραιας διαίρεσης. α MOD β = α - β*(α DIV β). 10 MOD 4 = 2."],
 ["Περιορισμοί","Στη φωτοτυπία οι τελεστές DIV και MOD εφαρμόζονται σε θετικούς ακέραιους. Ο διαιρέτης δεν μπορεί να είναι 0. Αν α<β, τότε α DIV β=0 και α MOD β=α."],
 ["Εφαρμογές MOD","Άρτιος: X MOD 2 = 0. Περιττός: X MOD 2 <> 0 (ή =1). Πολλαπλάσιο του α: X MOD α = 0. Τελευταίο ψηφίο: X MOD 10."],
 ["Διόρθωση στη διατύπωση","Η φωτοτυπία λέει «θετικός ακέραιος» για το αποτέλεσμα. Ακριβέστερα είναι μη αρνητικός, καθώς 5 DIV 10=0 και 10 MOD 5=0."]]},
 {title:"Αλγοριθμική γραφή",page:"5–6",summary:"Από τα μαθηματικά στον ψευδοκώδικα",notes:[
 ["Πολλαπλασιασμός","Πάντα γράφουμε *. Το 2x γίνεται 2*x και το (x-3)(2+x) γίνεται (x-3)*(2+x)."],
 ["Κλάσματα","Χρησιμοποιούμε / και βάζουμε παρενθέσεις γύρω από σύνθετο αριθμητή ή παρονομαστή. α + β/(γ+δ)."],
 ["Δυνάμεις","Χρησιμοποιούμε ^. Το α² - β³ γίνεται α^2 - β^3. Το 25^1/2 ισούται με 12.5, ενώ 25^(1/2)=5."],
 ["Συνδυασμός","Το κλάσμα με αριθμητή (x-3)(2+x) και παρονομαστή 2x γράφεται ((x-3)*(2+x))/(2*x). Χωρίς τις παρενθέσεις στον παρονομαστή αλλάζει το αποτέλεσμα."]]}
];

const questions: Question[] = [
 tf(0,"Για να αναπαραστήσουμε δεδομένα και αποτελέσματα χρησιμοποιούμε μόνο σταθερές.",false,"Χρησιμοποιούμε και μεταβλητές."),
 tf(1,"Το διάγραμμα ροής είναι τρόπος περιγραφής αλγορίθμου.",true,"Είναι διαγραμματική τεχνική."),
 tf(1,"Ο ρόμβος δηλώνει το τέλος του αλγορίθμου.",false,"Ο ρόμβος δηλώνει συνθήκη. Η έλλειψη δηλώνει αρχή/τέλος."),
 tf(2,"Η τιμή μιας μεταβλητής δεν μπορεί να αλλάξει.",false,"Αυτό ισχύει για σταθερές, όχι μεταβλητές."),
 tf(0,"Ένας αλγόριθμος είναι πεπερασμένη σειρά ενεργειών.",true,"Είναι μέρος του ορισμού."),
 tf(0,"Οι ενέργειες ενός αλγορίθμου είναι αυστηρά καθορισμένες.",true,"Δεν πρέπει να υπάρχει ασάφεια."),
 tf(0,"Η έννοια του αλγορίθμου συνδέεται αποκλειστικά με την Πληροφορική.",false,"Υπάρχουν αλγόριθμοι και στην καθημερινή ζωή."),
 tf(0,"Ο αλγόριθμος τελειώνει ύστερα από πεπερασμένα βήματα.",true,"Πρέπει να τερματίζει."),
 tf(0,"Ο καλύτερος τρόπος παρουσίασης είναι πάντα η φυσική γλώσσα.",false,"Η φυσική γλώσσα μπορεί να είναι ασαφής."),
 tf(0,"Ένας αλγόριθμος στοχεύει στην επίλυση προβλήματος.",true,"Αυτός είναι ο σκοπός του."),
 tf(1,"Κάθε γεωμετρικό σχήμα στο διάγραμμα ροής δηλώνει συγκεκριμένη ενέργεια ή λειτουργία.",true,"Τα σχήματα έχουν συγκεκριμένη σημασία."),
 tf(4,"Όταν αριθμητικοί και συγκριτικοί τελεστές συνδυάζονται χωρίς αλλαγή προτεραιότητας από παρενθέσεις, εκτελούνται πρώτα οι αριθμητικοί.",true,"Πρώτα υπολογισμός, μετά σύγκριση."),
 tf(0,"Οι αλγόριθμοι αφορούν μόνο προβλήματα Πληροφορικής.",false,"Όχι, π.χ. μια συνταγή είναι ακολουθία οδηγιών."),
 tf(5,"Ο MOD υπολογίζει το πηλίκο μιας ακέραιας διαίρεσης.",false,"MOD = υπόλοιπο, DIV = πηλίκο."),
 tf(0,"Κάθε εντολή πρέπει να καθορίζεται χωρίς αμφιβολία.",true,"Απαιτείται σαφής εκτέλεση."),
 tf(4,"Στην έκφραση A+B*Γ εκτελείται πρώτα η πρόσθεση.",false,"Πρώτα B*Γ και μετά πρόσθεση."),
 tf(4,"Οι μεταβλητές μιας έκφρασης πρέπει να έχουν τιμή πριν από τον υπολογισμό.",true,"Αλλιώς δεν μπορεί να υπολογιστεί η έκφραση."),
 q(0,"Ποιο ΔΕΝ είναι στοιχείο αλγορίθμου;",["Τελεστές","Τελεστέοι","Οθόνη","Εντολές"],2,"Τα στοιχεία είναι τελεστέοι, τελεστές, εκφράσεις και εντολές."),
 q(0,"Ποια αναπαράσταση χρησιμοποιεί υποθετική γλώσσα;",["Φυσική γλώσσα","Ψευδογλώσσα","Διάγραμμα ροής","Οπτική γλώσσα προγραμματισμού"],1,"Η ψευδογλώσσα περιγράφει τη λογική χωρίς όλες τις λεπτομέρειες μιας πραγματικής γλώσσας."),
 q(1,"Ποιο σχήμα δηλώνει είσοδο ή έξοδο;",["Έλλειψη","Ορθογώνιο","Ρόμβος","Πλάγιο παραλληλόγραμμο"],3,"Το πλάγιο παραλληλόγραμμο δηλώνει είσοδο/έξοδο."),
 q(1,"Ποιο σχήμα δηλώνει πράξεις;",["Ορθογώνιο","Ρόμβος","Έλλειψη"],0,"Το ορθογώνιο δηλώνει εκτέλεση πράξεων."),
 q(1,"Ποια είναι εκτελέσιμη εντολή;",["Αλγόριθμος","Διάβασε Χ"],1,"Η εντολή Διάβασε εκτελεί είσοδο δεδομένου."),
 q(1,"Ποιες είναι οι τρεις βασικές δομές;",["Είσοδος, έξοδος, τέλος","Ακολουθία, επιλογή, επανάληψη","Ακέραιος, πραγματικός, λογικός"],1,"Αυτές είναι οι δομές του δομημένου προγραμματισμού."),
 ...[["-3",0],["1.0",1],['"10"',2],["ΑΛΗΘΗΣ",3],['"ΨΕΥΔΗΣ"',2],["-32.0",1],["0.42",1],['"X"',2],["Πλήθος επιβατών",0],["Ύψος μαθητή",1],["Επώνυμο μαθητή",2],["Αποτέλεσμα X>Y",3]].map(([v,i])=>q(2,"Τι τύπου είναι: "+v+";",["Ακέραιος","Πραγματικός","Αλφαριθμητικός","Λογικός"],Number(i),["Ακέραιος: πλήθος ή αριθμός χωρίς δεκαδικό μέρος.","Πραγματικός: μέτρηση ή γραφή με δεκαδική τελεία, ακόμη και .0.","Αλφαριθμητικός: κείμενο ή τιμή σε εισαγωγικά.","Λογικός: ΑΛΗΘΗΣ ή ΨΕΥΔΗΣ, π.χ. αποτέλεσμα σύγκρισης."][Number(i)])),
 ...[["αριθμός",true,"Αρχίζει με γράμμα."],["1_όνομα",false,"Αρχίζει με ψηφίο."],["έτος γέννησης",false,"Περιέχει κενό."],["άθροισμα2+3",false,"Περιέχει σύμβολο +."],["έτος1973",true,"Επιτρέπονται αριθμοί μετά το αρχικό γράμμα."],["υπόλοιπο_διαίρεσης",true,"Η κάτω παύλα επιτρέπεται."],["Ψευδής",false,"Δεσμευμένη λογική τιμή."],["Φ.Π.Α.",false,"Οι τελείες απαγορεύονται."],["A32",true,"Αρχίζει με γράμμα."],['"ΜΙΣΘΟΣ"',false,"Δεν επιτρέπονται εισαγωγικά."],["ΑΚΕΡΑΙΟΣ",false,"Δεσμευμένη λέξη της ΓΛΩΣΣΑΣ."],["temp",true,"Μόνο γράμματα."]].map(([v,t,w])=>tf(3,"Το όνομα "+v+" είναι αποδεκτό.",Boolean(t),String(w))),
 ...[["MOD",0],["*",0],["<>",1],["=",1],["ΚΑΙ",2],["ΟΧΙ",2],["Ή",2],[">=",1]].map(([v,i])=>q(4,"Τι είδους τελεστής είναι ο "+v+";",["Αριθμητικός","Συγκριτικός","Λογικός"],Number(i),["Κάνει αριθμητική πράξη.","Συγκρίνει τιμές.","Συνδυάζει ή αρνείται λογικές τιμές."][Number(i)])),
 q(4,"18/2*3 = ?",["3","27","12"],1,"18/2=9, μετά 9*3=27."),
 q(4,"25^1/2 = ?",["5","12.5","25"],1,"Πρώτα 25^1=25, μετά διαίρεση με 2."),
 q(4,"3 + 28 DIV 3^2 - 12 = ?",["-6","-5","0"],0,"3^2=9, 28 DIV 9=3, 3+3-12=-6."),
 q(4,"15 MOD 8 * 3 + 2^3 DIV 2 = ?",["25","11","7"],0,"2^3=8. 15 MOD 8=7, 7*3=21, 8 DIV 2=4, άρα 25."),
 q(4,"Αν Χ=4, Χ+2>0 ΚΑΙ Χ<>8 είναι:",["ΑΛΗΘΗΣ","ΨΕΥΔΗΣ","6"],0,"6>0 και 4<>8 είναι και τα δύο αληθή."),
 ...[["10 DIV 2",5,3,0,"10/2=5."],["30 DIV 14",2,3,14,"30=14*2+2."],["20 DIV 25",0,1,20,"Το 25 δεν χωρά ούτε μία φορά στο 20."],["10 MOD 3",1,3,0,"10=3*3+1."],["40 MOD 25",15,25,1,"40=25*1+15."],["40 MOD 50",40,10,0,"40=50*0+40. Το υπόλοιπο είναι ο διαιρετέος."],["20 MOD 8 DIV 4",1,4,0,"20 MOD 8=4, 4 DIV 4=1."],["40+30 DIV 14",42,5,40,"30 DIV 14=2, μετά 40+2=42."],["40*2 DIV 8",10,2,80,"40*2=80, 80 DIV 8=10."],["137 MOD 10",7,13,3,"Το MOD 10 δίνει το τελευταίο ψηφίο."]].map(([v,a,b,c,w],i)=>{const choices=[String(a),String(b),String(c)];const shift=i%3;return q(5,v+" = ?",choices.slice(shift).concat(choices.slice(0,shift)),(3-shift)%3,String(w))}),
 q(5,"Πώς ελέγχουμε αν Χ είναι περιττός;",["X DIV 2 = 0","X MOD 2 = 1","X MOD 2 = 0"],1,"Ο περιττός αφήνει υπόλοιπο 1 όταν διαιρείται με 2."),
 q(5,"Πώς ελέγχουμε αν Χ είναι πολλαπλάσιο του 7;",["X MOD 7 = 0","X DIV 7 = 0","X MOD 7 = 7"],0,"Η διαίρεση είναι ακριβής όταν το υπόλοιπο είναι 0."),
 q(6,"Πώς γράφεται α + β/(γ+δ);",["(α+β)/γ+δ","α+β/(γ+δ)","α+β/γ+δ"],1,"Ο παρονομαστής γ+δ χρειάζεται παρενθέσεις."),
 q(6,"Πώς γράφεται α + β²;",["(α+β)^2","α+β*2","α+β^2"],2,"Η δύναμη αφορά μόνο το β."),
 q(6,"Κλάσμα: αριθμητής (x-3)(2+x), παρονομαστής 2x",["((x-3)*(2+x))/(2*x)","(x-3)(2+x)/2x","(x-3)*(2+x)/2*x"],0,"Χρειάζονται * και παρενθέσεις στον σύνθετο παρονομαστή."),
 q(6,"Κλάσμα (α+β²)/(α²+1), επί γ",["(α+β^2)/(α^2+1)*γ","α+β^2/α^2+1*γ","(α+β)^2/(α^2+1)*γ"],0,"Ο αριθμητής και ο παρονομαστής μπαίνουν σε παρενθέσεις."),
 q(6,"Πώς γράφεται α²−β³;",["α*2-β*3","α^2-β^3","(α-β)^3"],1,"Ο τελεστής ^ δηλώνει δύναμη."),
 q(6,"Πώς γράφεται α² + γ/(β+δ);",["α^2+γ/β+δ","(α^2+γ)/(β+δ)","α^2+γ/(β+δ)"],2,"Η πρόσθεση β+δ είναι ο παρονομαστής.")
];

const button = "rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-40";
const primary = "rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-40";
const panel = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6";

function DivisionLab(){
 const [a,setA]=useState(17); const [b,setB]=useState(5); const [shown,setShown]=useState(17); const [playing,setPlaying]=useState(false);
 const quotient=Math.floor(a/b), remainder=a%b;
 useEffect(()=>{if(!playing)return; if(shown>=a){setPlaying(false);return;}const timer=setTimeout(()=>setShown(v=>Math.min(a,v+1)),170);return()=>clearTimeout(timer);},[playing,shown,a]);
 function change(n:number,d:number){setPlaying(false);setA(n);setB(d);setShown(n);}
 return <div className="space-y-4">
 <div className="grid gap-3 sm:grid-cols-2"><label className="block font-semibold">Διαιρετέος: {a}<input type="range" min="1" max="60" value={a} onChange={e=>change(Number(e.target.value),b)} className="mt-2 w-full accent-blue-800"/></label><label className="block font-semibold">Διαιρέτης: {b}<input type="range" min="1" max="60" value={b} onChange={e=>change(a,Number(e.target.value))} className="mt-2 w-full accent-blue-800"/></label></div>
 <div className="flex flex-wrap gap-2"><button className={primary} onClick={()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setShown(a);setPlaying(false);}else{setShown(0);setPlaying(true);}}}>Δες τη διαίρεση</button><button className={button} onClick={()=>{setPlaying(false);setShown(a);}}>Δείξε αμέσως</button></div>
 <div className="flex flex-wrap gap-2 rounded-xl bg-slate-50 p-3" aria-label="Ομάδες και υπόλοιπο">{Array.from({length:quotient+(remainder?1:0)},(_,i)=>{const left=i===quotient;return <div key={i} className={ "rounded-lg border p-2 "+(left?"border-amber-400 bg-amber-50":"border-blue-300 bg-blue-50")}><div className="mb-1 text-xs font-semibold">{left?"Υπόλοιπο":"Ομάδα "+(i+1)}</div><div className="flex max-w-32 flex-wrap gap-1">{Array.from({length:left?remainder:b},(_,j)=><span key={j} className={"h-3.5 w-3.5 rounded-full motion-safe:transition-opacity "+(left?"bg-amber-600":"bg-blue-700")+" "+(i*b+j<shown?"opacity-100":"opacity-10")}/>)}</div></div>})}</div>
 <div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-blue-50 p-3"><div className="text-sm">Πλήρεις ομάδες</div><strong className="text-xl text-blue-900">{a} DIV {b} = {quotient}</strong></div><div className="rounded-xl bg-amber-50 p-3"><div className="text-sm">Όσα περισσεύουν</div><strong className="text-xl text-amber-900">{a} MOD {b} = {remainder}</strong></div></div>
 <p className="font-mono text-sm">{a} = {b} × {quotient} + {remainder}</p><p>{a<b?"Προσοχή: ο διαιρέτης είναι μεγαλύτερος, άρα DIV=0 και MOD="+a+".":remainder===0?"Δεν περισσεύει τίποτα: MOD=0.":"Το υπόλοιπο είναι πάντα μικρότερο από τον διαιρέτη."}</p>
 <div className="flex flex-wrap gap-2">{[[5,10],[40,50],[10,5],[13,2],[47,10]].map(([n,d])=><button key={n+"-"+d} className={button} onClick={()=>change(n,d)}>{n} ÷ {d}</button>)}</div>
 </div>
}

function FlowLab(){
 const [x,setX]=useState(7);const [step,setStep]=useState(0); const even=x%2===0;
 const color=(i:number)=>step===i?"#bfdbfe": "#f8fafc";
 const stroke=(i:number)=>step===i?"#1d4ed8":"#64748b";
 return <div className="space-y-3">
 <label className="block font-semibold">Τιμή του Χ: {x}<input className="mt-2 w-full accent-blue-800" type="range" min="1" max="20" value={x} onChange={e=>{setX(Number(e.target.value));setStep(0);}}/></label>
 <svg viewBox="0 0 340 345" role="img" aria-label="Διάγραμμα ροής ελέγχου άρτιου αριθμού" className="mx-auto w-full max-w-md text-slate-900">
 <defs><marker id="it-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="#64748b"/></marker></defs>
 <g fill="none" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#it-arrow)"><path d="M170 47 V66"/><path d="M170 103 V124"/><path d="M170 161 V181"/><path d="M85 217 H78 V253"/><path d="M255 217 H262 V253"/><path d="M78 289 V308 H170 V316"/><path d="M262 289 V308 H170 V316"/></g>
 <g className="motion-safe:transition-colors" strokeWidth="2"><ellipse cx="170" cy="28" rx="61" ry="18" fill={color(0)} stroke={stroke(0)}/><polygon points="108,67 244,67 232,103 96,103" fill={color(1)} stroke={stroke(1)}/><rect x="97" y="125" width="146" height="36" rx="0" fill={color(2)} stroke={stroke(2)}/><polygon points="170,182 255,217 170,252 85,217" fill={color(3)} stroke={stroke(3)}/><polygon points="17,254 145,254 133,289 5,289" fill={step===4&&even?"#bbf7d0":"#f8fafc"} stroke={step===4&&even?"#15803d":"#64748b"}/><polygon points="201,254 329,254 317,289 189,289" fill={step===4&&!even?"#bbf7d0":"#f8fafc"} stroke={step===4&&!even?"#15803d":"#64748b"}/><ellipse cx="170" cy="330" rx="58" ry="14" fill={color(5)} stroke={stroke(5)}/></g>
 <g fill="currentColor" fontSize="12" textAnchor="middle"><text x="170" y="32">Αρχή</text><text x="170" y="89">Διάβασε Χ</text><text x="170" y="147">Υ ← Χ MOD 2</text><text x="170" y="221">Υ = 0;</text><text x="52" y="209" fontSize="10">Αληθής</text><text x="285" y="209" fontSize="10">Ψευδής</text><text x="75" y="275">Εμφάνισε «Άρτιος»</text><text x="259" y="275">Εμφάνισε «Περιττός»</text><text x="170" y="334">Τέλος</text></g>
 </svg>
 <p aria-live="polite" className="rounded-xl bg-blue-50 p-3 font-semibold">{["Αρχή: ξεκινά ο αλγόριθμος.","Είσοδος: Χ = "+x,"Πράξη: Υ = "+x+" MOD 2 = "+(x%2),"Συνθήκη Υ = 0: "+(even?"ΑΛΗΘΗΣ":"ΨΕΥΔΗΣ"),"Έξοδος: "+(even?"Άρτιος":"Περιττός"),"Τέλος: ο αλγόριθμος ολοκληρώθηκε."][step]}</p>
 <div className="flex flex-wrap gap-2"><button className={button} disabled={step===0} onClick={()=>setStep(s=>s-1)}>Προηγούμενο</button><button className={primary} disabled={step===5} onClick={()=>setStep(s=>s+1)}>Επόμενο βήμα</button><button className={button} onClick={()=>setStep(0)}>Αρχή</button></div>
 </div>
}

function MemoryLab(){
 const [value,setValue]=useState(10);const [kind,setKind]=useState(0);
 return <div className="space-y-4"><div className="grid grid-cols-2 gap-3"><div className="rounded-2xl border-2 border-slate-300 p-4 text-center"><p className="text-sm">Σταθερά ΦΠΑ</p><strong className="text-3xl">0.24</strong><p className="text-xs">Αμετάβλητη</p></div><div className="rounded-2xl border-2 border-blue-500 p-4 text-center"><p className="text-sm">Μεταβλητή Χ</p><strong key={value} className="block text-3xl text-blue-800 motion-safe:animate-pulse">{value}</strong><p className="text-xs">Μπορεί να αλλάξει</p></div></div><div className="flex flex-wrap gap-2"><button className={primary} onClick={()=>setValue(v=>v+1)}>Χ ← Χ + 1</button><button className={button} onClick={()=>setValue(10)}>Επαναφορά</button></div><p>Η εντολή εκχώρησης αλλάζει την τιμή στο κουτί Χ. Η σταθερά παραμένει ίδια.</p><div className="flex flex-wrap gap-2">{["32","32.0",'"32"',"ΑΛΗΘΗΣ",'"ΑΛΗΘΗΣ"'].map((v,i)=><button key={v} className={kind===i?primary:button} onClick={()=>setKind(i)}>{v}</button>)}</div><div className="rounded-xl bg-slate-100 p-4"><strong>{["Ακέραιος","Πραγματικός","Αλφαριθμητικός","Λογικός","Αλφαριθμητικός"][kind]}</strong><p>{["Χωρίς δεκαδική τελεία.","Η μορφή .0 δηλώνει πραγματικό.","Τα εισαγωγικά δηλώνουν κείμενο.","Λογική τιμή χωρίς εισαγωγικά.","Με εισαγωγικά είναι κείμενο, όχι λογική τιμή."][kind]}</p></div></div>
}

function NameLab(){
 const [v,setV]=useState("1_όνομα");
 const reserved=["αλγοριθμος","τελος","διαβασε","εμφανισε","γραψε","αληθης","ψευδης","ακεραιος","πραγματικος","χαρακτηρας","λογικος","ακεραιες","πραγματικες","χαρακτηρες","λογικες","αν","τοτε","αλλιως","οσο","για","μεχρι","div","mod","και","η","οχι","προγραμμα","μεταβλητες","σταθερες","αρχη","τελος_αν","τελος_επαναληψης","τελος_προγραμματος"];
 const normalized=v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ς/g,"σ");
 const start=/^[A-Za-zΑ-Ωα-ωΆΈΉΊΌΎΏάέήίόύώϊϋΐΰ]/u.test(v);
 const chars=/^[A-Za-zΑ-Ωα-ωΆΈΉΊΌΎΏάέήίόύώϊϋΐΰ0-9_]+$/u.test(v);
 const free=!reserved.some(w=>w.replace(/ς/g,"σ")===normalized);
 return <div className="space-y-3"><label className="block font-semibold" htmlFor="it-name">Δοκίμασε ένα όνομα</label><input id="it-name" value={v} onChange={e=>setV(e.target.value)} className="w-full rounded-xl border border-slate-400 bg-white p-3 font-mono text-lg"/><div className="grid gap-2">{[[start,"Ξεκινά από γράμμα"],[chars,"Μόνο γράμματα, ψηφία και κάτω παύλα"],[free,"Δεν είναι συνηθισμένη δεσμευμένη λέξη"]].map(([ok,label])=><div key={String(label)} className={"rounded-lg p-3 "+(ok?"bg-green-50 text-green-900":"bg-red-50 text-red-900")}>{ok?"✓":"×"} {label}</div>)}</div><p className="font-bold">{start&&chars&&free?"Αποδεκτό σύμφωνα με τους παραπάνω κανόνες":"Μη αποδεκτό"}</p><p className="text-xs text-slate-600">Ο έλεγχος καλύπτει τους κανόνες και τις βασικές δεσμευμένες λέξεις του μαθήματος, όχι πλήρες λεξιλόγιο κάθε γλώσσας.</p><div className="flex flex-wrap gap-2">{["X1","1X","έτος γέννησης","έτος1973","Φ.Π.Α.","Ψευδής","αριθμός_παιδιών"].map(n=><button key={n} className={button} onClick={()=>setV(n)}>{n}</button>)}</div></div>
}

const worked = [
 {expr:"15 MOD 8 * 3 + 2^3 DIV 2",steps:[["15 MOD 8 * 3 + 2^3 DIV 2","Βρες τη δύναμη πρώτα."],["15 MOD 8 * 3 + 8 DIV 2","Εκτέλεσε MOD, *, DIV από αριστερά."],["7 * 3 + 8 DIV 2","15 MOD 8 = 7."],["21 + 8 DIV 2","7*3 = 21."],["21 + 4","8 DIV 2 = 4."],["25","Τελευταία η πρόσθεση."]]},
 {expr:"3 + 28 DIV 3^2 - 12",steps:[["3 + 28 DIV 3^2 - 12","Πρώτα δύναμη."],["3 + 28 DIV 9 - 12","Μετά DIV."],["3 + 3 - 12","Πρόσθεση και αφαίρεση από αριστερά."],["6 - 12","Τελική αφαίρεση."],["-6","Τελικό αποτέλεσμα."]]},
 {expr:"18 / 2 * 3",steps:[["18 / 2 * 3","Ίδια προτεραιότητα: από αριστερά."],["9 * 3","Πρώτα 18/2."],["27","Έπειτα 9*3."]]},
 {expr:"25^1/2",steps:[["25^1/2","Πρώτα δύναμη, όχι ρίζα."],["25/2","25^1=25."],["12.5","Με / παίρνουμε πραγματικό πηλίκο."]]}
];
function ExpressionLab(){
 const [ex,setEx]=useState(0);const [s,setS]=useState(0);const w=worked[ex];
 const [a,setA]=useState(true);const [b,setB]=useState(false);const [op,setOp]=useState("ΚΑΙ");
 const result=op==="ΚΑΙ"?a&&b:op==="Ή"?a||b:!a;
 return <div className="space-y-4"><div className="flex flex-wrap gap-2">{worked.map((v,i)=><button key={v.expr} className={i===ex?primary:button} onClick={()=>{setEx(i);setS(0);}}>{v.expr}</button>)}</div><div className="rounded-xl bg-slate-900 p-4 text-white"><p className="text-xs text-slate-300">Βήμα {s+1} / {w.steps.length}</p><p key={ex+"-"+s} className="my-3 break-words font-mono text-lg motion-safe:animate-pulse sm:text-2xl">{w.steps[s][0]}</p><p>{w.steps[s][1]}</p></div><div className="flex gap-2"><button className={button} disabled={s===0} onClick={()=>setS(v=>v-1)}>Πίσω</button><button className={primary} disabled={s===w.steps.length-1} onClick={()=>setS(v=>v+1)}>Επόμενη πράξη</button></div><div className="rounded-xl border border-slate-200 p-3"><h3 className="font-bold">Λογικοί τελεστές · δοκίμασε</h3><div className="my-3 flex flex-wrap items-center gap-2"><button className={button} onClick={()=>setA(v=>!v)}>Α: {a?"ΑΛΗΘΗΣ":"ΨΕΥΔΗΣ"}</button><select aria-label="Λογικός τελεστής" className="rounded-lg border p-2" value={op} onChange={e=>setOp(e.target.value)}><option>ΚΑΙ</option><option>Ή</option><option>ΟΧΙ</option></select>{op!=="ΟΧΙ"&&<button className={button} onClick={()=>setB(v=>!v)}>Β: {b?"ΑΛΗΘΗΣ":"ΨΕΥΔΗΣ"}</button>}</div><p className={"font-bold "+(result?"text-green-800":"text-red-800")}>{op==="ΟΧΙ"?"ΟΧΙ Α":"Α "+op+" Β"} = {result?"ΑΛΗΘΗΣ":"ΨΕΥΔΗΣ"}</p><p className="text-sm">{op==="ΚΑΙ"?"Αληθής μόνο αν και οι δύο τιμές είναι αληθείς.":op==="Ή"?"Αληθής αν τουλάχιστον μία τιμή είναι αληθής.":"Αντιστρέφει την τιμή του Α."}</p></div></div>
}
function FormulaLab(){
 const examples=[["α + β/(γ+δ)","α+β/(γ+δ)","Ο παρονομαστής γ+δ έχει δύο όρους."],["α + β²","α+β^2","Η δύναμη αφορά μόνο το β."],["(x−3)(2+x) / (2x)","((x-3)*(2+x))/(2*x)","Πρόσθεσε * και ομαδοποίησε τον παρονομαστή."],["(α+β²)/(α²+1) · γ","(α+β^2)/(α^2+1)*γ","Βάλε παρενθέσεις σε αριθμητή και παρονομαστή."],["α² − β³","α^2-β^3","Δύναμη με ^."],["α² + γ/(β+δ)","α^2+γ/(β+δ)","Μόνο το β+δ είναι ο παρονομαστής."]];
 const [i,setI]=useState(0);const [answer,setAnswer]=useState(false);
 return <div className="space-y-3"><p className="text-sm">Άσκηση {i+1}/{examples.length}. Γράψε την παράσταση στο χαρτί πριν δεις τη λύση.</p><div className="rounded-xl bg-slate-100 p-4 text-center text-2xl font-semibold">{examples[i][0]}</div>{answer?<div className="rounded-xl bg-green-50 p-4"><code className="break-all text-lg font-bold text-green-900">{examples[i][1]}</code><p>{examples[i][2]}</p></div>:<button className={primary} onClick={()=>setAnswer(true)}>Δες αλγοριθμική γραφή</button>}<button className={button} onClick={()=>{setI(v=>(v+1)%examples.length);setAnswer(false);}}>Επόμενο παράδειγμα</button></div>
}
function AlgorithmLab(){
 const [i,setI]=useState(0);const steps=["Πάρε δύο αριθμούς, 4 και 7.","Πρόσθεσε τους δύο αριθμούς.","Εμφάνισε το άθροισμα: 11.","Τέλος."];
 return <div className="space-y-3"><p>Πρόβλημα: να υπολογίσουμε το άθροισμα δύο αριθμών. Δες τη σειρά των ενεργειών.</p>{steps.map((s,j)=><div key={s} className={"rounded-xl border p-3 motion-safe:transition-colors "+(i===j?"border-blue-600 bg-blue-50 font-bold":"border-slate-200")}>{j+1}. {s}</div>)}<button className={primary} onClick={()=>setI(v=>(v+1)%steps.length)}>{i===3?"Ξανά":"Επόμενο βήμα"}</button></div>
}
const demos=[AlgorithmLab,FlowLab,MemoryLab,NameLab,ExpressionLab,DivisionLab,FormulaLab];

function Quiz({topic,onClose}:{topic:number|null;onClose:()=>void}){
 const [mode,setMode]=useState<"all"|"exam"|"missed">("all");
 const pool=topic===null?questions:questions.filter(v=>v.topic===topic);
 const [items,setItems]=useState<Question[]>(pool);const [answers,setAnswers]=useState<number[]>([]);const [idx,setIdx]=useState(0);
 const [selected,setSelected]=useState<number|null>(null);const [done,setDone]=useState(false);
 const current=items[idx];const score=answers.filter((v,i)=>v===items[i].correct).length;
 function reset(next:Question[],m:"all"|"exam"|"missed"){setItems(next);setMode(m);setAnswers([]);setIdx(0);setSelected(null);setDone(false);}
 function exam(){const groups=lessons.map((_,i)=>questions.filter(v=>v.topic===i));const picked=groups.flatMap((g,i)=>{const shuffled=[...g];for(let j=shuffled.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[shuffled[j],shuffled[k]]=[shuffled[k],shuffled[j]];}return shuffled.slice(0,i===4||i===5?4:i===2||i===3?3:2);});reset(picked,"exam");}
 if(done)return <div className="space-y-4"><h3 className="text-2xl font-bold">Αποτέλεσμα: {score}/{items.length}</h3><p className="text-3xl font-bold text-blue-900">{(20*score/items.length).toFixed(1)} / 20</p><p>{score===items.length?"Όλες οι απαντήσεις σωστές.":"Δες τις ερωτήσεις που χρειάζονται επανάληψη."}</p>{items.map((v,i)=>answers[i]!==v.correct&&<details key={i} className="rounded-xl border border-red-200 p-3"><summary className="cursor-pointer font-semibold">{v.prompt}</summary><p className="mt-2">Απάντησες: {v.choices[answers[i]]}</p><p className="font-bold text-green-800">Σωστό: {v.choices[v.correct]}</p><p>{v.why}</p></details>)}<div className="flex flex-wrap gap-2">{score<items.length&&<button className={primary} onClick={()=>reset(items.filter((v,i)=>answers[i]!==v.correct),"missed")}>Επανάληψη μόνο λαθών</button>}<button className={button} onClick={()=>reset(pool,"all")}>Από την αρχή</button>{topic===null&&<button className={button} onClick={exam}>Νέο διαγώνισμα</button>}<button className={button} onClick={onClose}>Επιστροφή</button></div></div>;
 return <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold">{mode==="exam"?"Διαγώνισμα":mode==="missed"?"Επανάληψη λαθών":"Εξάσκηση"} · {idx+1}/{items.length}</span>{topic===null&&idx===0&&selected===null&&mode!=="exam"&&<button className={button} onClick={exam}>Διαγώνισμα 20 ερωτήσεων</button>}</div><progress className="h-2 w-full accent-blue-800" max={items.length} value={answers.length}/><h3 className="text-xl font-bold">{current.prompt}</h3><div className="grid gap-2">{current.choices.map((v,i)=><button key={i} disabled={selected!==null} onClick={()=>{setSelected(i);setAnswers(a=>[...a,i]);}} className={"rounded-xl border p-3 text-left font-semibold focus-visible:outline-2 focus-visible:outline-blue-800 "+(selected===null?"border-slate-300 hover:bg-blue-50":mode==="exam"?(selected===i?"border-blue-600 bg-blue-50":"border-slate-200"):i===current.correct?"border-green-600 bg-green-50 text-green-900":i===selected?"border-red-500 bg-red-50 text-red-900":"border-slate-200")}>{v}</button>)}</div>{selected!==null&&<><div aria-live="polite" className={"rounded-xl p-3 "+(mode==="exam"?"bg-slate-100":selected===current.correct?"bg-green-50 text-green-900":"bg-red-50 text-red-900")}><strong>{mode==="exam"?"Η απάντηση καταχωρήθηκε.":selected===current.correct?"Σωστά!":"Λάθος."}</strong>{mode!=="exam"&&<p>{current.why}</p>}</div><button className={primary} onClick={()=>{if(idx===items.length-1)setDone(true);else{setIdx(v=>v+1);setSelected(null);}}}>{idx===items.length-1?"Δες αποτέλεσμα":"Επόμενη ερώτηση"}</button></>}<button className="block text-sm font-semibold text-slate-600 underline" onClick={onClose}>Επιστροφή στη θεωρία</button></div>
}

export default function ItLesson(){
 const [active,setActive]=useState(0);const [view,setView]=useState<"lesson"|"quiz"|"all">("lesson");const [complete,setComplete]=useState<number[]>([]);
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem("mixalis-it-progress-v1")||"[]");if(Array.isArray(saved))setComplete(saved.filter(x=>Number.isInteger(x)&&x>=0&&x<lessons.length));}catch{}},[]);
 function mark(){const next=[...new Set([...complete,active])];setComplete(next);try{localStorage.setItem("mixalis-it-progress-v1",JSON.stringify(next));}catch{}}
 function go(n:number){setActive(n);setView("lesson");}
 const Demo=demos[active];const lesson=lessons[active];
 return <main className="min-h-screen bg-slate-100 px-3 py-6 text-slate-900 sm:px-6"><div className="mx-auto max-w-6xl space-y-5">
 <header className="rounded-3xl bg-slate-900 p-5 text-white sm:p-8"><a href="/mixalis/" className="text-sm text-blue-200 underline">← Χώρος μελέτης</a><p className="mt-4 text-xs font-semibold uppercase tracking-widest text-blue-200">Πληροφορική · Β΄ Λυκείου · Ενότητα 2</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Βασικές έννοιες αλγορίθμων</h1><p className="mt-3 max-w-2xl text-slate-200">Μαθαίνω τη θεωρία, βλέπω τι συμβαίνει, δοκιμάζω μόνος μου. Βασισμένο στις 8 φωτοτυπίες του μαθήματος.</p><div className="mt-5 flex flex-wrap gap-3"><span className="rounded-full bg-slate-700 px-3 py-2 text-sm">7 μαθήματα</span><span className="rounded-full bg-slate-700 px-3 py-2 text-sm">{questions.length} ερωτήσεις</span><span className="rounded-full bg-slate-700 px-3 py-2 text-sm">{complete.length}/7 ολοκληρωμένα</span></div></header>
 <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]"><aside className={panel}><h2 className="mb-3 font-bold">Περιεχόμενα</h2><nav className="grid gap-2" aria-label="Μαθήματα">{lessons.map((l,i)=><button key={l.title} onClick={()=>go(i)} aria-current={active===i&&view!=="all"?"step":undefined} className={"rounded-xl border px-3 py-3 text-left text-sm "+(active===i&&view!=="all"?"border-blue-700 bg-blue-50 font-bold":"border-slate-200 hover:bg-slate-50")}><span>{complete.includes(i)?"✓ ":i+1+". "}{l.title}</span><span className="mt-1 block text-xs text-slate-600">{l.summary}</span></button>)}</nav><button className={primary+" mt-4 w-full"} onClick={()=>setView("all")}>Γενική επανάληψη / τεστ</button><p className="mt-3 text-xs text-slate-600">Η πρόοδος μαθημάτων μένει τοπικά σε αυτή τη συσκευή.</p></aside>
 <div className="min-w-0 space-y-4">{view==="lesson"?<><section className={panel}><p className="text-xs font-semibold text-blue-800">Μάθημα {active+1} / 7 · Φωτοτυπίες σελ. {lesson.page}</p><h2 className="mt-2 text-2xl font-bold">{lesson.title}</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{lesson.notes.map(([t,body])=><article key={t} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><h3 className="font-bold text-blue-900">{t}</h3><p className="mt-2 text-sm leading-relaxed sm:text-base">{body}</p></article>)}</div></section><section className={panel}><p className="text-xs font-semibold uppercase tracking-wide text-blue-800">Διαδραστικό εργαστήριο</p><h2 className="mb-4 mt-1 text-xl font-bold">Δες το στην πράξη</h2><Demo key={active}/></section><section className={panel}><h2 className="text-lg font-bold">Έλεγξε τι έμαθες</h2><p className="my-2 text-sm">Απάντησε στις ερωτήσεις της ενότητας. Κάθε λάθος συνοδεύεται από εξήγηση.</p><div className="flex flex-wrap gap-2"><button className={primary} onClick={()=>setView("quiz")}>Εξάσκηση ({questions.filter(v=>v.topic===active).length})</button><button className={button} onClick={mark}>{complete.includes(active)?"✓ Ολοκληρώθηκε":"Σημείωσε ως ολοκληρωμένο"}</button>{active<lessons.length-1&&<button className={button} onClick={()=>go(active+1)}>Επόμενο μάθημα →</button>}</div></section></>:<section className={panel}><h2 className="mb-4 text-2xl font-bold">{view==="all"?"Γενική επανάληψη":lesson.title+" · Εξάσκηση"}</h2><Quiz key={view+"-"+active} topic={view==="all"?null:active} onClose={()=>setView("lesson")}/></section>}</div></div>
 <footer className="text-center text-xs text-slate-600">Πηγή: Ενότητα 2, Βασικές έννοιες αλγορίθμων, σελ. 1–8. Τα διαδραστικά παραδείγματα και οι πρόσθετες ερωτήσεις είναι εκπαιδευτικές επεκτάσεις.</footer></div></main>
}
