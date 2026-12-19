/**
 * Builds the translated Chios maps from the English one:
 *   node scripts/build-chios-map-i18n.mjs
 * Greek has its own script (build-chios-map-el.mjs), which this one runs first, so this single
 * command rebuilds every language. Run it whenever the English map changes.
 * Texts: content/chios-map/i18n/<lang>.json. Output: public/chios-map/map.<lang>.js and
 * content/chios-map/markup-<lang>.ts. It fails if an English text it expects is gone.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const LANGUAGES = ["tr", "de", "fr", "it", "es"];

execFileSync(process.execPath, ["scripts/build-chios-map-el.mjs"], { stdio: "inherit" });

const englishJs = readFileSync("public/chios-map/map.js", "utf8");
const data = JSON.parse(readFileSync("public/chios-map/places.json", "utf8"));
const markupLine = readFileSync("content/chios-map/markup.ts", "utf8")
  .split("\n")
  .find((line) => line.startsWith("export const chiosMapMarkup = "));
const englishHtml = JSON.parse(markupLine.slice("export const chiosMapMarkup = ".length).trim().replace(/;$/, ""));

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);

function assertSafe(value, lang) {
  if (typeof value === "string") {
    if (/['"`\\]|\$\{/.test(value)) throw new Error(`${lang}: use typographic quotes in "${value}"`);
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => assertSafe(item, lang));
  }
}

function scriptPairs(t, lang) {
  const { map: m, duration: d } = t;
  const faces = ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"];
  const overlayData = JSON.stringify({ places: t.places, areas: t.areas, chips: t.chips });
  const overlay = `const L=${overlayData};
for(const b of D.beaches){b.areaEn=b.area;if(b.area)b.area=L.areas[b.area];Object.assign(b,L.places[b.id])}
for(const a of D.areas)a.name=L.areas[a.name];
const CH=c=>L.chips[c]||c,FACES=${JSON.stringify(Object.fromEntries(faces.map((face, i) => [face, m.faces[i]])))};
`;
  const presets = [
    ["Lazy day close to home", "Karfas, then Agia Fotia for dinner"],
    ["The south coast", "Komi, Mavra Volia and Vroulidia"],
    ["Wild west and fish", "Elinta, then lunch at Lithi"],
    ["Medieval villages and turquoise bays", "Avlonia and Agia Dynami near Mesta and Olympoi"],
    ["Painted village and black pebbles", "Armolia, Pyrgi, then a swim at Mavra Volia"],
    ["Medieval west and sunset", "Anavatos, Lithi, then dinner in Avgonyma"],
    ["Green north", "Nagos, then fish at Stou Gerou in Lagada"],
    ["Sea and grill near home", "Karfas, then lunch at To Bachari"],
    ["Mastic day", "Mastic Museum, Pyrgi, Olympoi and a swim at Mavra Volia"],
    ["Nea Moni and the medieval villages", "Nea Moni, Anavatos, then dinner at To Asteri in Avgonyma"],
    ["Sunset in Vrontados", "Daskalopetra, the windmills, then The Mills ouzeri"],
    ["Rainy day in town", "Archaeological and Byzantine museums, lunch at Vradipus"],
  ];
  const area = { a: "${esc(a.name)}" };
  const day = "${esc(SEA.days[fday])}";

  return [
    ["const byId=Object.fromEntries(", `${overlay}const byId=Object.fromEntries(`],
    ["{beach:'● Beach',village:'◆ Village',taverna:'■ Taverna',museum:'▲ Museum',sight:'✦ Sight',bar:'● Drinks'}", `{beach:'● ${m.k[0]}',village:'◆ ${m.k[1]}',taverna:'■ ${m.k[2]}',museum:'▲ ${m.k[3]}',sight:'✦ ${m.k[4]}',bar:'● ${m.k[5]}'}`],
    ["t.gname+', '+t.area+', Chios'", "t.gname+', '+t.areaEn+', Chios'"],
    ["{calm:'Calm sea',some:'Some waves',wavy:'Wavy'}", `{calm:'${m.st[0]}',some:'${m.st[1]}',wavy:'${m.st[2]}'}`],
    ["const fkm=k=>k<10?k.toFixed(1):String(Math.round(k));", "const fkm=k=>k<10?k.toFixed(1).replace('.',','):String(Math.round(k));"],
    ["m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60:'')", `m<60?m+'${d.min}':Math.floor(m/60)+(m<120?'${d.h1}':'${d.h}')+(m%60?'${d.sep}'+m%60+'${d.after}':'')`],
    [".rating.toFixed(1)", ".rating.toFixed(1).replace('.',',')"],
    [".toLocaleString('en')", `.toLocaleString('${lang}')`],
    ["Sea &amp; wind, beach hours 10:00–18:00 · faces ${esc(SEA.beaches[b.id].faces.toLowerCase())}", fill(m.seaH, { f: "${esc(FACES[SEA.beaches[b.id].faces]||'')}" })],
    ["Waves ${esc(", `${m.wave} \${esc(`],
    ["<br>Wind ${esc(", `<br>${m.wind} \${esc(`],
    ['aria-label="Close"', `aria-label="${m.close}"`],
    ["<h3>Museums in Chios Town</h3>", `<h3>${m.musT}</h3>`],
    ["Four places a few minutes' walk apart · <b>${a.min} min</b> by car from us (Google Maps)", fill(m.musM, { m: "${a.min}" })],
    ["'✓ In my day':'+ Add'}", `'✓ ${m.inDay}':'+ ${m.add}'}`],
    ["Our tip: park once near the port and walk between them. Check opening days before you go, many close on Mondays or in winter.", m.musTip],
    ["<h3>Drinks in ${esc(a.name)}</h3>", `<h3>${fill(m.drinksIn, area)}</h3>`],
    ["${ts.length===1?'A place':'Places'} for a drink that we like, with good Google reviews", `\${ts.length===1?'${m.drink1}':'${m.drinkN}'}, ${m.good}`],
    [" reviews · ≈ <b>${t.min} min</b> by car", ` ${m.reviews} · ≈ <b>\${t.min} ${m.min}</b> ${m.byCar}`],
    ["We put drinks at the end of your day. Ratings from Google Maps, December 2026. Beach bars open in summer only. Please don't drink and drive: take a taxi back to Kampos.", m.drinkTip],
    ["<h3>Tavernas in ${esc(a.name)}</h3>", `<h3>${fill(m.tavIn, area)}</h3>`],
    ["${ts.length===1?'A place':'Places'} we picked, with good Google reviews", `\${ts.length===1?'${m.tav1}':'${m.tavN}'}, ${m.good}`],
    [" Google reviews · ${t.est?'≈ ':''}<b>${t.min} min</b> by car", ` ${m.gReviews} · \${t.est?'≈ ':''}<b>\${t.min} ${m.min}</b> ${m.byCar}`],
    ["Ratings from Google Maps, December 2026. In winter call ahead: some places open only at weekends.", m.tavTip],
    ['alt="${esc(b.name)}, Chios"', `alt="\${esc(b.name)}, ${m.chios}"`],
    ["Photo: <a", `${m.photo}: <a`],
    ["· <b>${b.min} min</b> by car${", `· <b>\${b.min} ${m.min}</b> ${m.byCar}\${`],
    ["${fkm(b.km)} km from us (Google Maps)", `\${fkm(b.km)} ${m.km} ${m.fromUs} (Google Maps)`],
    ["b.chips.map(c=>`<span>${esc(c)}</span>`)", "b.chips.map(c=>`<span>${esc(CH(c))}</span>`)"],
    ["Our tip: ${esc(b.tip)}", `${m.tip}: \${esc(b.tip)}`],
    ["'✓ In my day':'+ Add to my day'", `'✓ ${m.inDay}':'+ ${m.addDay}'`],
    ["b.kind==='village'?'Village guide':b.kind==='museum'?'Museum guide':b.kind==='sight'?(b.site?'Our guide':'Google Maps'):'Beach guide'", `b.kind==='village'?'${m.guides[0]}':b.kind==='museum'?'${m.guides[1]}':b.kind==='sight'?(b.site?'${m.guides[2]}':'Google Maps'):'${m.guides[3]}'`],
    ["Museum guide ↗", `${m.guides[1]} ↗`],
    ["${shown===1?'place matches':'places match'}", `\${shown===1?'${m.match1}':'${m.matchN}'}`],
    ["Clear filters</button>", `${m.clearF}</button>`],
    ["<b>No place matches all of these.</b> Remove a filter", `<b>${m.noMatch}</b> ${m.remF}`],
    ["Your day is empty. Pick any place on the map and press <b>Add to my day</b>, or start from one of our favourite days:", m.empty],
    ...presets.map(([title, text], i) => [`'${title}','${text}'`, `'${m.pre[i][0]}','${m.pre[i][1]}'`]),
    ["Leave Voulamandis House after breakfast", m.leave],
    ["${dur(l.min)} drive · ${fkm(l.km)} km", `\${dur(l.min)} ${m.drive} · \${fkm(l.km)} ${m.km}`],
    ["`drinks ${dur(st)}", `\`${m.acts.drinks} \${dur(st)}`],
    ["`eat ${dur(st)}", `\`${m.acts.eat} \${dur(st)}`],
    ["${b.kind==='village'?'walk':b.kind==='museum'||b.kind==='sight'?'visit':'swim'} ${dur(st)}", `\${b.kind==='village'?'${m.acts.walk}':b.kind==='museum'||b.kind==='sight'?'${m.acts.visit}':'${m.acts.swim}'} \${dur(st)}`],
    ["' · lunch here'", `' · ${m.lunch}'`],
    ["} on ${esc(SEA.days[fday])}</span>", "}, ${esc(SEA.days[fday])}</span>"],
    ['aria-label="Remove ${esc(b.name)}"', `aria-label="${m.remove}: \${esc(b.name)}"`],
    ["${dur(back.min)} drive · ${fkm(back.km)} km", `\${dur(back.min)} ${m.drive} · \${fkm(back.km)} ${m.km}`],
    ["Back home in Kampos", m.home],
    ["${esc(rough.join(', '))} ${rough.length>1?'look':'looks'} wavy on ${esc(SEA.days[fday])}. Try another day, or swap for a calm beach (use the Calm sea filter).", fill(m.rough, { d: day, p: "${esc(rough.join(', '))}" })],
    ["That is a lot for one day. We suggest two or three stops, so you have time to swim, walk and eat well.", m.lot],
    ["Over three hours in the car. Maybe keep the far ones for another day?", m.far],
    ["Leave at <select", `${m.leaveAt} <select`],
    ["${n===1?'stop':'stops'}", `\${n===1?'${m.stop1}':'${m.stopN}'}`],
    ["<span>driving</span>", `<span>${m.driving}</span>`],
    ["${Math.round(km)} km</b><span>round trip</span>", `\${Math.round(km)} ${m.km}</b><span>${m.round}</span>`],
    ["Open route in Google Maps ↗", `${m.openG} ↗`],
    ['id="clear">Clear</button>', `id="clear">${m.clear}</button>`],
    ["Send my day to my email", m.mailH],
    ["You get one email with your stops, times and a button that opens the whole route in Google Maps on your phone.", m.mailP],
    ['aria-label="Your email"', `aria-label="${m.mailA}"`],
    ['type="submit">Send</button>', `type="submit">${m.send}</button>`],
    ["Email me this day plan. We send it once and keep your email only for that.", m.mailOk],
    ["Also send me news and offers from Voulamandis House (optional, unsubscribe any time).", m.mailNews],
    ["Drive times and distances come from Google Maps (usual traffic, checked 19 Dec 2026); ≈ marks a leg added up from two Google routes. Swim, walk and meal times are our suggestion. Taverna ratings from Google Maps (Dec 2026). Sea forecast from our beach pages, updated ${esc(SEA.updated)}; wave and wind data Open-Meteo.com (CC BY 4.0). It is an estimate, not a safety guarantee: always judge the sea on site.", fill(m.note, { u: "${esc(SEA.updated)}" })],
    ["label:'Open my day in Google Maps'", `label:'${m.openDay}'`],
    ["`Morning route (stops 1–${h})`", `\`${fill(m.morning, { a: "1", b: "${h}" })}\``],
    ["`Afternoon route (stops ${h+1}–${st.length})`", `\`${fill(m.afternoon, { a: "${h+1}", b: "${st.length}" })}\``],
    ["msg.textContent='Sending…'", `msg.textContent='${m.sending}'`],
    ["const payload={email:em,", `const payload={lang:'${lang}',email:em,`],
    ["language:'en',consent:true", `language:'${lang}',consent:true`],
    ["'Sent. Check your inbox (and the spam folder, just in case).'", `'${m.sent}'`],
    ["'Too many emails from here. Please try again later.'", `'${m.many}'`],
    ["'Sorry, we could not send it. Please try again.'", `'${m.fail}'`],
  ];
}

function markupPairs({ map: m, areas }) {
  const filters = [
    ["beach", "Beaches"], ["village", "Villages"], ["taverna", "Tavernas"], ["museum", "Museums"], ["sight", "Sights"],
    ["bar", "Drinks"], ["Sand", "Sandy"], ["Organized", "Sunbeds"], ["Tavernas", "Food nearby"], ["Quiet", "Quiet"],
    ["Snorkel", "Snorkelling"], ["Family", "Families"], ["near", "Under 30 min"], ["calm", "Calm sea"],
  ];
  const legend = ["Beach", "Village", "Taverna", "Museum", "Sight", "Drinks"];

  return [
    ["Voulamandis House <b>·</b> Kampos, Chios", `Voulamandis House <b>·</b> ${m.place}`],
    ["Mastic tree, the symbol of south Chios", m.tree],
    ["Σχίνος · Mastic tree", m.treeCap],
    ["Show places that are", m.show],
    ...filters.map(([key, label], i) => [`data-f="${key}">${label}</button>`, `data-f="${key}">${m.f[i]}</button>`]),
    ['aria-label="Sea forecast day"', `aria-label="${m.seaDay}"`],
    ["Sea forecast for <span", `${m.seaFor} <span`],
    ...legend.map((label, i) => [`</span>${label}</span>`, `</span>${m.k[i]}</span>`]),
    ...["Calm", "Some waves", "Wavy"].map((label, i) => [`</span>${label}</span>`, `</span>${m.s[i]}</span>`]),
    ['aria-label="Map of Chios beaches"', `aria-label="${m.mapAria}"`],
    ['aria-label="Chios island with beach hotspots"', `aria-label="${m.mapAria2}"`],
    ["Drive times are from Voulamandis House", m.hint],
    ["My wonderful day", m.myDay],
    ["Your places, put in the best driving order.", m.daySub],
    [">AEGEAN SEA<", `>${m.lab[0]}<`],
    [">TURKEY<", `>${m.lab[1]}<`],
    [">KAMPOS<", `>${m.lab[2]}<`],
    [">MASTIC VILLAGES<", `>${m.lab[3]}<`],
    [">Chios Town<", `>${areas["Chios Town"]}<`],
  ];
}

for (const lang of LANGUAGES) {
  const t = JSON.parse(readFileSync(`content/chios-map/i18n/${lang}.json`, "utf8"));
  assertSafe(t.map, lang);
  assertSafe(t.duration, lang);

  const missing = [];
  const apply = (source, pairs) => {
    for (const [from, to] of pairs) {
      if (!source.includes(from)) missing.push(from);
      source = source.split(from).join(to);
    }
    return source;
  };

  const js = apply(englishJs, scriptPairs(t, lang));
  let html = apply(englishHtml, markupPairs(t));

  for (const place of data.beaches) {
    const name = t.places[place.id]?.name ?? place.name;
    html = html.split(`>${place.name}</text>`).join(`>${name}</text>`);
    for (const suffix of ["", " beach", " village"]) {
      html = html.split(`aria-label="${place.name}${suffix}"`).join(`aria-label="${name}"`);
    }
  }
  for (const [area, name] of Object.entries(t.areas)) {
    html = html.split(`aria-label="Tavernas in ${area}"`).join(`aria-label="${fill(t.map.tavIn, { a: name })}"`);
    html = html.split(`aria-label="Drinks in ${area}"`).join(`aria-label="${fill(t.map.drinksIn, { a: name })}"`);
    html = html.split(`aria-label="Museums in ${area}"`).join(`aria-label="${t.map.musT}"`);
  }
  if (/aria-label="[^"]*( in |Monastery of|Castle of)/.test(html.replace(/ in (Chios|[A-Z])/g, lang === "de" ? "" : "$&"))) {
    missing.push("an accessible name is still in English");
  }

  if (missing.length) {
    console.error(`${lang}: not found in the English map or left untranslated:`, missing);
    process.exit(1);
  }

  const version = createHash("sha256").update(js).digest("hex").slice(0, 8);
  writeFileSync(`public/chios-map/map.${lang}.js`, js);
  writeFileSync(
    `content/chios-map/markup-${lang}.ts`,
    `// Generated by scripts/build-chios-map-i18n.mjs. Do not edit by hand.\nexport const version = "${version}";\nexport const markup = ${JSON.stringify(html)};\n`,
  );
  console.log(`${lang} Chios map written`, version);
}
