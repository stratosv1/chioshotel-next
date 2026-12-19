/**
 * Builds the Greek Chios map from the English one.
 *   node scripts/build-chios-map-el.mjs
 * Reads public/chios-map/map.js, content/chios-map/markup.ts and content/chios-map/places-el.json,
 * writes public/chios-map/map.el.js and content/chios-map/markup-el.ts.
 * Run it again whenever the English map changes. It fails if an English text it
 * expects is gone, so a changed sentence can never stay untranslated silently.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const el = JSON.parse(readFileSync("content/chios-map/places-el.json", "utf8"));
const data = JSON.parse(readFileSync("public/chios-map/places.json", "utf8"));
const missing = [];

function apply(source, pairs) {
  for (const [from, to] of pairs) {
    if (!source.includes(from)) missing.push(from);
    source = source.split(from).join(to);
  }
  return source;
}

// ── Script ───────────────────────────────────────────────────────────
const overlay = `const EL=${JSON.stringify(el)};
for(const b of D.beaches){b.areaEn=b.area;if(b.area)b.area=EL.areas[b.area].name;b.gr='';Object.assign(b,EL.places[b.id])}
for(const a of D.areas){const n=EL.areas[a.name];a.name=n.name;a.in=n.in}
const CH=c=>EL.chips[c]||c,FACES={'North':'βόρεια','North-east':'βορειοανατολικά','East':'ανατολικά','South-east':'νοτιοανατολικά','South':'νότια','South-west':'νοτιοδυτικά','West':'δυτικά','North-west':'βορειοδυτικά'};
`;

let js = readFileSync("public/chios-map/map.js", "utf8");
js = apply(js, [
  ["const byId=Object.fromEntries(", `${overlay}const byId=Object.fromEntries(`],
  ["{beach:'● Beach',village:'◆ Village',taverna:'■ Taverna',museum:'▲ Museum',sight:'✦ Sight',bar:'● Drinks'}", "{beach:'● Παραλία',village:'◆ Χωριό',taverna:'■ Ταβέρνα',museum:'▲ Μουσείο',sight:'✦ Αξιοθέατο',bar:'● Ποτό'}"],
  ["t.gname+', '+t.area+', Chios'", "t.gname+', '+t.areaEn+', Chios'"],
  ["{calm:'Calm sea',some:'Some waves',wavy:'Wavy'}", "{calm:'Ήρεμη θάλασσα',some:'Λίγο κύμα',wavy:'Κύμα'}"],
  ["const fkm=k=>k<10?k.toFixed(1):String(Math.round(k));", "const fkm=k=>k<10?k.toFixed(1).replace('.',','):String(Math.round(k));"],
  ["m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60:'')", "m<60?m+' λεπτά':Math.floor(m/60)+(m<120?' ώρα':' ώρες')+(m%60?' και '+m%60+' λεπτά':'')"],
  [".rating.toFixed(1)", ".rating.toFixed(1).replace('.',',')"],
  [".toLocaleString('en')", ".toLocaleString('el')"],
  ["Sea &amp; wind, beach hours 10:00–18:00 · faces ${esc(SEA.beaches[b.id].faces.toLowerCase())}", "Θάλασσα και άνεμος, ώρες μπάνιου 10:00–18:00 · βλέπει ${esc(FACES[SEA.beaches[b.id].faces]||'')}"],
  ["Waves ${esc(", "Κύμα ${esc("],
  ["<br>Wind ${esc(", "<br>Άνεμος ${esc("],
  ['aria-label="Close"', 'aria-label="Κλείσιμο"'],
  ["<h3>Museums in Chios Town</h3>", "<h3>Μουσεία στη Χώρα</h3>"],
  ["Four places a few minutes' walk apart · <b>${a.min} min</b> by car from us (Google Maps)", "Τέσσερα μέρη, λίγα λεπτά με τα πόδια το ένα από το άλλο · <b>${a.min} λεπτά</b> με το αυτοκίνητο από εμάς (Google Maps)"],
  ["'✓ In my day':'+ Add'}", "'✓ Στη μέρα μου':'+ Πρόσθεσε'}"],
  ["Our tip: park once near the port and walk between them. Check opening days before you go, many close on Mondays or in winter.", "Η συμβουλή μας: πάρκαρε μία φορά κοντά στο λιμάνι και πήγαινε με τα πόδια. Δες πρώτα τις μέρες λειτουργίας, πολλά κλείνουν Δευτέρα ή τον χειμώνα."],
  ["<h3>Drinks in ${esc(a.name)}</h3>", "<h3>Ποτό ${esc(a.in)}</h3>"],
  ["${ts.length===1?'A place':'Places'} for a drink that we like, with good Google reviews", "${ts.length===1?'Ένα μέρος για ποτό που μας αρέσει':'Μέρη για ποτό που μας αρέσουν'}, με καλές κριτικές στη Google"],
  [" reviews · ≈ <b>${t.min} min</b> by car", " κριτικές · ≈ <b>${t.min} λεπτά</b> με το αυτοκίνητο"],
  ["We put drinks at the end of your day. Ratings from Google Maps, December 2026. Beach bars open in summer only. Please don't drink and drive: take a taxi back to Kampos.", "Το ποτό το βάζουμε στο τέλος της μέρας. Βαθμολογίες από το Google Maps, Δεκέμβριος 2026. Τα beach bar ανοίγουν μόνο το καλοκαίρι. Αν πιεις, μην οδηγήσεις: γύρνα στον Κάμπο με ταξί."],
  ["<h3>Tavernas in ${esc(a.name)}</h3>", "<h3>Ταβέρνες ${esc(a.in)}</h3>"],
  ["${ts.length===1?'A place':'Places'} we picked, with good Google reviews", "${ts.length===1?'Μία δική μας επιλογή':'Δικές μας επιλογές'}, με καλές κριτικές στη Google"],
  [" Google reviews · ${t.est?'≈ ':''}<b>${t.min} min</b> by car", " κριτικές στη Google · ${t.est?'≈ ':''}<b>${t.min} λεπτά</b> με το αυτοκίνητο"],
  ["Ratings from Google Maps, December 2026. In winter call ahead: some places open only at weekends.", "Βαθμολογίες από το Google Maps, Δεκέμβριος 2026. Τον χειμώνα πάρε πρώτα τηλέφωνο: κάποιες ανοίγουν μόνο Σαββατοκύριακα."],
  ['alt="${esc(b.name)}, Chios"', 'alt="${esc(b.name)}, Χίος"'],
  ["Photo: <a", "Φωτογραφία: <a"],
  ["· <b>${b.min} min</b> by car${", "· <b>${b.min} λεπτά</b> με το αυτοκίνητο${"],
  ["${fkm(b.km)} km from us (Google Maps)", "${fkm(b.km)} χλμ. από εμάς (Google Maps)"],
  ["b.chips.map(c=>`<span>${esc(c)}</span>`)", "b.chips.map(c=>`<span>${esc(CH(c))}</span>`)"],
  ["Our tip: ${esc(b.tip)}", "Συμβουλή ντόπιων: ${esc(b.tip)}"],
  ["'✓ In my day':'+ Add to my day'", "'✓ Στη μέρα μου':'+ Πρόσθεσε στη μέρα μου'"],
  ["b.kind==='village'?'Village guide':b.kind==='museum'?'Museum guide':b.kind==='sight'?(b.site?'Our guide':'Google Maps'):'Beach guide'", "b.kind==='village'?'Οδηγός χωριού':b.kind==='museum'?'Οδηγός μουσείου':b.kind==='sight'?(b.site?'Ο οδηγός μας':'Google Maps'):'Οδηγός παραλίας'"],
  ["Museum guide ↗", "Οδηγός μουσείου ↗"],
  ["${shown===1?'place matches':'places match'}", "${shown===1?'μέρος ταιριάζει':'μέρη ταιριάζουν'}"],
  ["Clear filters</button>", "Καθάρισε τα φίλτρα</button>"],
  ["<b>No place matches all of these.</b> Remove a filter", "<b>Κανένα μέρος δεν ταιριάζει σε όλα.</b> Βγάλε ένα φίλτρο"],
  ["Your day is empty. Pick any place on the map and press <b>Add to my day</b>, or start from one of our favourite days:", "Η μέρα σου είναι άδεια. Διάλεξε ένα μέρος στον χάρτη και πάτα <b>Πρόσθεσε στη μέρα μου</b>, ή ξεκίνα από μια αγαπημένη μας μέρα:"],
  ["'Lazy day close to home','Karfas, then Agia Fotia for dinner'", "'Χαλαρή μέρα κοντά στο σπίτι','Καρφάς και μετά Αγία Φωτιά για φαγητό'"],
  ["'The south coast','Komi, Mavra Volia and Vroulidia'", "'Οι παραλίες του νότου','Κώμη, Μαύρα Βόλια και Βρουλίδια'"],
  ["'Wild west and fish','Elinta, then lunch at Lithi'", "'Άγρια δύση και ψάρι','Ελίντα και μετά φαγητό στο Λιθί'"],
  ["'Medieval villages and turquoise bays','Avlonia and Agia Dynami near Mesta and Olympoi'", "'Μεσαιωνικά χωριά και τιρκουάζ όρμοι','Αυλωνιά και Αγία Δύναμη, κοντά σε Μεστά και Ολύμπους'"],
  ["'Painted village and black pebbles','Armolia, Pyrgi, then a swim at Mavra Volia'", "'Ζωγραφιστό χωριό και μαύρα βότσαλα','Αρμόλια, Πυργί και μετά μπάνιο στα Μαύρα Βόλια'"],
  ["'Medieval west and sunset','Anavatos, Lithi, then dinner in Avgonyma'", "'Μεσαιωνική δύση και ηλιοβασίλεμα','Ανάβατος, Λιθί και μετά φαγητό στα Αυγώνυμα'"],
  ["'Green north','Nagos, then fish at Stou Gerou in Lagada'", "'Ο πράσινος βορράς','Ναγός και μετά ψάρι στου Γέρου, στη Λαγκάδα'"],
  ["'Sea and grill near home','Karfas, then lunch at To Bachari'", "'Θάλασσα και φαγητό κοντά στο σπίτι','Καρφάς και μετά μεσημεριανό στο Μπαχάρι'"],
  ["'Mastic day','Mastic Museum, Pyrgi, Olympoi and a swim at Mavra Volia'", "'Η μέρα της μαστίχας','Μουσείο Μαστίχας, Πυργί, Ολύμποι και μπάνιο στα Μαύρα Βόλια'"],
  ["'Nea Moni and the medieval villages','Nea Moni, Anavatos, then dinner at To Asteri in Avgonyma'", "'Νέα Μονή και μεσαιωνικά χωριά','Νέα Μονή, Ανάβατος και φαγητό στο Αστέρι, στα Αυγώνυμα'"],
  ["'Sunset in Vrontados','Daskalopetra, the windmills, then The Mills ouzeri'", "'Ηλιοβασίλεμα στον Βροντάδο','Δασκαλόπετρα, ανεμόμυλοι και μετά ουζερί Οι Μύλοι'"],
  ["'Rainy day in town','Archaeological and Byzantine museums, lunch at Vradipus'", "'Βροχερή μέρα στη Χώρα','Αρχαιολογικό και Βυζαντινό Μουσείο, φαγητό στον Βραδύποδα'"],
  ["Leave Voulamandis House after breakfast", "Ξεκινάς από το Voulamandis House μετά το πρωινό"],
  ["${dur(l.min)} drive · ${fkm(l.km)} km", "${dur(l.min)} οδήγηση · ${fkm(l.km)} χλμ."],
  ["`drinks ${dur(st)}", "`ποτό ${dur(st)}"],
  ["`eat ${dur(st)}", "`φαγητό ${dur(st)}"],
  ["${b.kind==='village'?'walk':b.kind==='museum'||b.kind==='sight'?'visit':'swim'} ${dur(st)}", "${b.kind==='village'?'βόλτα':b.kind==='museum'||b.kind==='sight'?'επίσκεψη':'μπάνιο'} ${dur(st)}"],
  ["' · lunch here'", "' · φαγητό εδώ'"],
  ["} on ${esc(SEA.days[fday])}</span>", "}, ${esc(SEA.days[fday])}</span>"],
  ['aria-label="Remove ${esc(b.name)}"', 'aria-label="Αφαίρεσε: ${esc(b.name)}"'],
  ["${dur(back.min)} drive · ${fkm(back.km)} km", "${dur(back.min)} οδήγηση · ${fkm(back.km)} χλμ."],
  ["Back home in Kampos", "Πίσω στον Κάμπο"],
  ["${esc(rough.join(', '))} ${rough.length>1?'look':'looks'} wavy on ${esc(SEA.days[fday])}. Try another day, or swap for a calm beach (use the Calm sea filter).", "Κύμα (${esc(SEA.days[fday])}): ${esc(rough.join(', '))}. Δοκίμασε άλλη μέρα ή διάλεξε παραλία με το φίλτρο «Ήρεμη θάλασσα»."],
  ["That is a lot for one day. We suggest two or three stops, so you have time to swim, walk and eat well.", "Είναι πολλά για μία μέρα. Προτείνουμε δύο ή τρεις στάσεις, για να προλάβεις μπάνιο, βόλτα και καλό φαγητό."],
  ["Over three hours in the car. Maybe keep the far ones for another day?", "Πάνω από τρεις ώρες στο αυτοκίνητο. Μήπως να αφήσεις τα μακρινά για άλλη μέρα;"],
  ["Leave at <select", "Ξεκινάμε στις <select"],
  ["${n===1?'stop':'stops'}", "${n===1?'στάση':'στάσεις'}"],
  ["<span>driving</span>", "<span>οδήγηση</span>"],
  ["${Math.round(km)} km</b><span>round trip</span>", "${Math.round(km)} χλμ.</b><span>συνολικά</span>"],
  ["Open route in Google Maps ↗", "Άνοιξε τη διαδρομή στο Google Maps ↗"],
  ['id="clear">Clear</button>', 'id="clear">Καθάρισε</button>'],
  ["Send my day to my email", "Στείλε τη μέρα μου στο email μου"],
  ["You get one email with your stops, times and a button that opens the whole route in Google Maps on your phone.", "Θα λάβεις ένα email με τις στάσεις, τις ώρες και ένα κουμπί που ανοίγει όλη τη διαδρομή στο Google Maps του κινητού σου."],
  ['aria-label="Your email"', 'aria-label="Το email σου"'],
  ['type="submit">Send</button>', 'type="submit">Αποστολή</button>'],
  ["Email me this day plan. We send it once and keep your email only for that.", "Στείλτε μου το πρόγραμμα της μέρας. Το στέλνουμε μία φορά και κρατάμε το email μόνο γι’ αυτό."],
  ["Also send me news and offers from Voulamandis House (optional, unsubscribe any time).", "Θέλω και νέα και προσφορές από το Voulamandis House (προαιρετικό, διαγραφή όποτε θέλεις)."],
  ["Drive times and distances come from Google Maps (usual traffic, checked 19 Dec 2026); ≈ marks a leg added up from two Google routes. Swim, walk and meal times are our suggestion. Taverna ratings from Google Maps (Dec 2026). Sea forecast from our beach pages, updated ${esc(SEA.updated)}; wave and wind data Open-Meteo.com (CC BY 4.0). It is an estimate, not a safety guarantee: always judge the sea on site.", "Οι χρόνοι και οι αποστάσεις είναι από το Google Maps (συνηθισμένη κίνηση, έλεγχος 19 Δεκ 2026)· το ≈ δείχνει διαδρομή που προκύπτει από δύο διαδρομές της Google. Οι χρόνοι για μπάνιο, βόλτα και φαγητό είναι δική μας πρόταση. Βαθμολογίες ταβερνών από το Google Maps (Δεκ 2026). Πρόγνωση θάλασσας από τις σελίδες μας για τις παραλίες, ενημέρωση ${esc(SEA.updated)}· δεδομένα κύματος και ανέμου Open-Meteo.com (CC BY 4.0). Είναι εκτίμηση και όχι εγγύηση ασφάλειας: κρίνε πάντα τη θάλασσα επί τόπου."],
  ["label:'Open my day in Google Maps'", "label:'Άνοιξε τη μέρα μου στο Google Maps'"],
  ["`Morning route (stops 1–${h})`", "`Πρωινή διαδρομή (στάσεις 1–${h})`"],
  ["`Afternoon route (stops ${h+1}–${st.length})`", "`Απογευματινή διαδρομή (στάσεις ${h+1}–${st.length})`"],
  ["msg.textContent='Sending…'", "msg.textContent='Στέλνουμε…'"],
  ["const payload={email:em,", "const payload={lang:'el',email:em,"],
  ["language:'en',consent:true", "language:'el',consent:true"],
  ["'Sent. Check your inbox (and the spam folder, just in case).'", "'Στάλθηκε. Δες τα εισερχόμενα (και τα ανεπιθύμητα, για καλό και για κακό).'"],
  ["'Too many emails from here. Please try again later.'", "'Στάλθηκαν πολλά email από εδώ. Δοκίμασε ξανά αργότερα.'"],
  ["'Sorry, we could not send it. Please try again.'", "'Δεν μπορέσαμε να το στείλουμε. Δοκίμασε ξανά.'"],
]);

// ── Markup ───────────────────────────────────────────────────────────
const markupSource = readFileSync("content/chios-map/markup.ts", "utf8");
const markupLine = markupSource.split("\n").find((line) => line.startsWith("export const chiosMapMarkup = "));
let html = JSON.parse(markupLine.slice("export const chiosMapMarkup = ".length).trim().replace(/;$/, ""));

const button = (filter, from, to) => [`data-f="${filter}">${from}</button>`, `data-f="${filter}">${to}</button>`];
html = apply(html, [
  ["Voulamandis House <b>·</b> Kampos, Chios", "Voulamandis House <b>·</b> Κάμπος, Χίος"],
  ["Mastic tree, the symbol of south Chios", "Σχίνος, το δέντρο της μαστίχας και σύμβολο της νότιας Χίου"],
  ["Σχίνος · Mastic tree", "Σχίνος"],
  ["Show places that are", "Δείξε μέρη"],
  button("beach", "Beaches", "Παραλίες"),
  button("village", "Villages", "Χωριά"),
  button("taverna", "Tavernas", "Ταβέρνες"),
  button("museum", "Museums", "Μουσεία"),
  button("sight", "Sights", "Αξιοθέατα"),
  button("bar", "Drinks", "Ποτό"),
  button("Sand", "Sandy", "Άμμος"),
  button("Organized", "Sunbeds", "Ξαπλώστρες"),
  button("Tavernas", "Food nearby", "Φαγητό κοντά"),
  button("Quiet", "Quiet", "Ησυχία"),
  button("Snorkel", "Snorkelling", "Μάσκα"),
  button("Family", "Families", "Οικογένειες"),
  button("near", "Under 30 min", "Κάτω από 30΄"),
  button("calm", "Calm sea", "Ήρεμη θάλασσα"),
  ['aria-label="Sea forecast day"', 'aria-label="Ημέρα πρόγνωσης θάλασσας"'],
  ["Sea forecast for <span", "Θάλασσα για <span"],
  ["</span>Beach</span>", "</span>Παραλία</span>"],
  ["</span>Village</span>", "</span>Χωριό</span>"],
  ["</span>Taverna</span>", "</span>Ταβέρνα</span>"],
  ["</span>Museum</span>", "</span>Μουσείο</span>"],
  ["</span>Sight</span>", "</span>Αξιοθέατο</span>"],
  ["</span>Drinks</span>", "</span>Ποτό</span>"],
  ["</span>Calm</span>", "</span>Ήρεμη</span>"],
  ["</span>Some waves</span>", "</span>Λίγο κύμα</span>"],
  ["</span>Wavy</span>", "</span>Κύμα</span>"],
  ['aria-label="Map of Chios beaches"', 'aria-label="Χάρτης της Χίου"'],
  ['aria-label="Chios island with beach hotspots"', 'aria-label="Η Χίος με σημεία για παραλίες, χωριά και αξιοθέατα"'],
  ["Drive times are from Voulamandis House", "Οι χρόνοι οδήγησης είναι από το Voulamandis House"],
  ["My wonderful day", "Η όμορφη μέρα μου"],
  ["Your places, put in the best driving order.", "Τα μέρη που διάλεξες, στην καλύτερη σειρά."],
  [">AEGEAN SEA<", ">ΑΙΓΑΙΟ ΠΕΛΑΓΟΣ<"],
  [">TURKEY<", ">ΤΟΥΡΚΙΑ<"],
  [">Oinousses<", ">Οινούσσες<"],
  [">KAMPOS<", ">ΚΑΜΠΟΣ<"],
  [">MASTIC VILLAGES<", ">ΜΑΣΤΙΧΟΧΩΡΙΑ<"],
  [">Emporios<", ">Εμπορειός<"],
  [">Kardamyla<", ">Καρδάμυλα<"],
  [">Chios Town<", ">Χώρα<"],
  [">Kallimasia<", ">Καλλιμασιά<"],
]);

// Map labels and the accessible name of every spot.
for (const place of data.beaches) {
  const name = el.places[place.id]?.name;
  if (!name) continue;
  html = html.split(`>${place.name}</text>`).join(`>${name}</text>`);
  for (const suffix of ["", " beach", " village"]) {
    html = html.split(`aria-label="${place.name}${suffix}"`).join(`aria-label="${name}"`);
  }
}
for (const [area, text] of Object.entries(el.areas)) {
  for (const [from, to] of [["Tavernas", "Ταβέρνες"], ["Drinks", "Ποτό"], ["Museums", "Μουσεία"]]) {
    html = html.split(`aria-label="${from} in ${area}"`).join(`aria-label="${to} ${text.in}"`);
  }
}

const left = [...html.matchAll(/(?:aria-label="|<text[^>]*>)([^"<]*[A-Za-z]{3,}[^"<]*)/g)]
  .map((match) => match[1])
  .filter((text) => text !== "Voulamandis House");
if (missing.length || left.length) {
  console.error("Text not found in the English map:", missing, "\nStill in English:", [...new Set(left)]);
  process.exit(1);
}

const version = createHash("sha256").update(js).digest("hex").slice(0, 8);
writeFileSync("public/chios-map/map.el.js", js);
writeFileSync(
  "content/chios-map/markup-el.ts",
  `// Generated by scripts/build-chios-map-el.mjs. Do not edit by hand.\nexport const chiosMapVersionEl = "${version}";\nexport const chiosMapMarkupEl = ${JSON.stringify(html)};\n`,
);
console.log("Greek Chios map written", version);
