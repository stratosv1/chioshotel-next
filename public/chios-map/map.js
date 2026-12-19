(async function(){
'use strict';
{
const D=await fetch('/chios-map/places.json?v=f0210bd4').then(r=>r.json());D.sea=JSON.parse(document.getElementById('chios-map-sea').textContent);
const byId=Object.fromEntries([...D.beaches,...D.areas].map(b=>[b.id,b]));
const FORK='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 3v7a3 3 0 0 0 6 0V3M10 3v18M17 3c-1.7 1.2-2.5 3.5-2.5 6.5V13H17v8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const KL={beach:'● Beach',village:'◆ Village',taverna:'■ Taverna',museum:'▲ Museum',sight:'✦ Sight',bar:'● Drinks'};
const GLASS='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 4h14l-7 8zM12 12v7M8 20h8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M7.5 6.8h9" stroke="currentColor" stroke-width="1.3"/></svg>';
const STAR='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z" fill="currentColor"/></svg>';
const gq=t=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t.gname+', '+t.area+', Chios');
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SEA=D.sea,stLabel={calm:'Calm sea',some:'Some waves',wavy:'Wavy'};let fday=0;
let day=[],start='10:00',filters=new Set(),openId=null,pinned=false,hideT=null;
try{const s=JSON.parse(localStorage.getItem('chios-wonderful-day')||'{}');if(Array.isArray(s.day))day=s.day.filter(i=>byId[i]&&!/area$/.test(byId[i].kind));if(s.start)start=s.start;if(s.fday>=0&&s.fday<3)fday=s.fday}catch(e){}
const save=()=>{try{localStorage.setItem('chios-wonderful-day',JSON.stringify({day,start,fday}))}catch(e){}};
const hav=(a,b)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lng-a.lng);const h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const leg=(a,b)=>{if(a.id===b.id)return{km:0,min:0,est:false};const g=D.G[a.id+'>'+b.id]||[0,0,0];return{km:g[1],min:g[0],est:!g[2]}};
const fkm=k=>k<10?k.toFixed(1):String(Math.round(k));
function order(ids){const left=ids.map(i=>byId[i]);const out=[];let cur=D.house;
  // go to the farthest first if it is on the way, else nearest-neighbour from home
  while(left.length){left.sort((a,b)=>leg(cur,a).min-leg(cur,b).min);cur=left.shift();out.push(cur)}
  // try reversed: compare total
  const tot=arr=>{let t=0,c=D.house;for(const s of arr){t+=leg(c,s).min;c=s}return t+leg(c,D.house).min};
  const rev=[...out].reverse();return tot(rev)<tot(out)?rev:out}
function plan_(ids){const bars=ids.filter(i=>byId[i].kind==='bar');ids=ids.filter(i=>byId[i].kind!=='bar');if(!ids.length)return order(bars);const p0=plan0(ids);let cur=p0[p0.length-1];const left=bars.map(i=>byId[i]),tail=[];while(left.length){left.sort((a,b)=>leg(cur,a).min-leg(cur,b).min);cur=left.shift();tail.push(cur)}return [...p0,...tail]}
function plan0(ids){const tv=ids.filter(i=>byId[i].kind==='taverna'),rest=ids.filter(i=>byId[i].kind!=='taverna');let p=rest.length?order(rest):order(tv.splice(0,1));
  const tot=arr=>{let t=0,c=D.house;for(const s of arr){t+=leg(c,s).min;c=s}return t+leg(c,D.house).min};
  for(const id of tv){const b=byId[id];let best=null,bi=0;for(let k=rest.length?1:0;k<=p.length;k++){const q=[...p.slice(0,k),b,...p.slice(k)];const v=tot(q);if(best===null||v<best){best=v;bi=k}}p=[...p.slice(0,bi),b,...p.slice(bi)]}
  return p}
const fmt=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const dur=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60:'');
function stay(n){return n===1?300:n===2?150:n===3?110:90}
function seaHTML(b){const sb=SEA.beaches[b.id];if(!sb)return '';return `<div class="seah">Sea &amp; wind, beach hours 10:00–18:00 · faces ${esc(SEA.beaches[b.id].faces.toLowerCase())}</div>
<div class="sea3">${SEA.beaches[b.id].f.map((f,i)=>`<div class="${f.s}${i===fday?' sel':''}"><i>${esc(SEA.days[i])}</i><b>${stLabel[f.s]}</b>Waves ${esc(f.w.split(' (')[0])}<br>Wind ${esc(f.wind.split(',')[0])}</div>`).join('')}</div>
`}
function mareaHTML(a){const ms=a.ids.map(i=>byId[i]);return `<button class="x" type="button" aria-label="Close" data-close>×</button>
<div class="in"><span class="kind museum">${KL.museum}</span><h3>Museums in Chios Town</h3>
<div class="meta">Four places a few minutes' walk apart · <b>${a.min} min</b> by car from us (Google Maps)</div>
<ul class="tlist mlist">${ms.map(m=>{const inDay=day.includes(m.id);return `<li><img src="/images/chios-map/${esc(m.id)}.webp" alt="" onerror="this.style.visibility='hidden'"><b>${esc(m.name)}</b><button class="add${inDay?' done':''}" type="button" data-toggle="${esc(m.id)}">${inDay?'✓ In my day':'+ Add'}</button><small>${esc(m.short||'')} · <a href="${esc(m.url)}" target="_blank" rel="noopener">Museum guide ↗</a></small></li>`}).join('')}</ul>
<div class="tip">Our tip: park once near the port and walk between them. Check opening days before you go, many close on Mondays or in winter.</div></div>`}
function barHTML(a){const ts=a.ids.map(i=>byId[i]);return `<button class="x" type="button" aria-label="Close" data-close>×</button>
<div class="in"><span class="kind bar">${KL.bar}</span><h3>Drinks in ${esc(a.name)}</h3>
<div class="meta">${ts.length===1?'A place':'Places'} for a drink that we like, with good Google reviews</div>
<ul class="tlist">${ts.map(t=>{const inDay=day.includes(t.id);return `<li><b>${esc(t.name)}</b><button class="add${inDay?' done':''}" type="button" data-toggle="${esc(t.id)}">${inDay?'✓ In my day':'+ Add'}</button><small>${esc(t.type)} · <span class="stars">★ ${t.rating.toFixed(1)}</span> · ${t.reviews.toLocaleString('en')} reviews · ≈ <b>${t.min} min</b> by car · <a href="${gq(t)}" target="_blank" rel="noopener">Google Maps ↗</a></small></li>`}).join('')}</ul>
<div class="tip">We put drinks at the end of your day. Ratings from Google Maps, December 2026. Beach bars open in summer only. Please don't drink and drive: take a taxi back to Kampos.</div></div>`}
function areaHTML(a){const ts=a.ids.map(i=>byId[i]);return `<button class="x" type="button" aria-label="Close" data-close>×</button>
<div class="in"><span class="kind taverna">${KL.taverna}</span><h3>Tavernas in ${esc(a.name)}</h3>
<div class="meta">${ts.length===1?'A place':'Places'} we picked, with good Google reviews</div>
<ul class="tlist">${ts.map(t=>{const inDay=day.includes(t.id);return `<li><b>${esc(t.name)}</b><button class="add${inDay?' done':''}" type="button" data-toggle="${esc(t.id)}">${inDay?'✓ In my day':'+ Add'}</button><small><span class="stars">★ ${t.rating.toFixed(1)}</span> · ${t.reviews.toLocaleString('en')} Google reviews · ${t.est?'≈ ':''}<b>${t.min} min</b> by car · <a href="${gq(t)}" target="_blank" rel="noopener">Google Maps ↗</a></small></li>`}).join('')}</ul>
<div class="tip">Ratings from Google Maps, December 2026. In winter call ahead: some places open only at weekends.</div></div>`}
function cardHTML(b){if(b.kind==='tarea')return areaHTML(b);if(b.kind==='barea')return barHTML(b);if(b.kind==='marea')return mareaHTML(b);const inDay=day.includes(b.id);return `<button class="x" type="button" aria-label="Close" data-close>×</button>
${b.kind==='sight'&&!b.img?'':`<img src="/images/chios-map/${esc(b.id)}.webp" alt="${esc(b.name)}, Chios" width="640" height="427" onerror="this.style.display='none'">`}${b.credit?`<div class="credit">Photo: <a href="${esc(b.credit[2])}" target="_blank" rel="noopener">${esc(b.credit[0])}</a>, ${esc(b.credit[1])}, Wikimedia Commons</div>`:''}
<div class="in"><span class="kind ${b.kind}">${KL[b.kind]}</span><h3>${esc(b.name)}<span class="gr">${esc(b.gr)}</span></h3>
<div class="meta">${esc(b.region)} · <b>${b.min} min</b> by car${b.kind==='sight'&&b.rating?` · <span class="stars">★ ${b.rating.toFixed(1)}</span> (${b.reviews.toLocaleString('en')})`:''} · ${fkm(b.km)} km from us (Google Maps)</div>
<div class="chips">${b.chips.map(c=>`<span>${esc(c)}</span>`).join('')}</div>
${seaHTML(b)}<p>${esc(b.blurb)}</p><div class="tip">Our tip: ${esc(b.tip)}</div>
<div class="row"><button class="add${inDay?' done':''}" type="button" data-toggle="${esc(b.id)}">${inDay?'✓ In my day':'+ Add to my day'}</button><a href="${esc(b.url)}" target="_blank" rel="noopener">${b.kind==='village'?'Village guide':b.kind==='museum'?'Museum guide':b.kind==='sight'?(b.site?'Our guide':'Google Maps'):'Beach guide'} ↗</a></div></div>`}
function place(b){if(innerWidth<=600)return;const box=$('#mapbox').getBoundingClientRect(),svg=$('#map').getBoundingClientRect(),c=$('#card');
  const x=svg.left-box.left+b.px/100*svg.width,y=svg.top-box.top+b.py/100*svg.height;const w=c.offsetWidth,h=c.offsetHeight;
  let L=x<box.width/2?x+18:x-18-w;L=Math.max(8,Math.min(L,box.width-w-8));let T=Math.max(8,Math.min(y-h/2,box.height-h-8));
  if(box.width<520){L=(box.width-w)/2;T=Math.max(8,Math.min(y+18,box.height-h-8));if(y>box.height*.55)T=Math.max(8,y-h-18)}
  c.style.left=L+'px';c.style.top=T+'px'}
function open(id,pin){clearTimeout(hideT);if(byId[id]&&byId[id].area_id)id=byId[id].area_id;const b=byId[id];if(!b)return;openId=id;pinned=pinned||pin;const c=$('#card');c.innerHTML=cardHTML(b);c.hidden=false;
  document.querySelectorAll('.spot').forEach(s=>s.classList.toggle('on',s.dataset.id===id));
  const img=c.querySelector('img');place(b);if(img)img.addEventListener('load',()=>place(b),{once:true})}
function close(){openId=null;pinned=false;$('#card').hidden=true;document.querySelectorAll('.spot.on').forEach(s=>s.classList.remove('on'))}
function toggle(id){const i=day.indexOf(id);if(i>=0)day.splice(i,1);else day.push(id);save();render();if(openId)open(openId,false)}
const KINDS=['beach','village','taverna','museum','sight','bar'],BEACHF=['Sand','Organized','Tavernas','Quiet','Snorkel','Family','calm'];
// Kinds are OR'd ("Beaches" + "Villages" = both). Beach features are AND'd and only narrow beaches;
// with a feature on and no kind chosen, only beaches show. "Under 30 min" applies to every kind.
function passF(b,kd,st){const F=[...filters],ks=F.filter(f=>KINDS.includes(f)),bf=F.filter(f=>BEACHF.includes(f));
  if(ks.length?!ks.includes(kd):(bf.length&&kd!=='beach'))return false;
  if(kd==='beach'&&!bf.every(f=>f==='calm'?(!st||st==='calm'):(b.chips||[]).includes(f)))return false;
  if(filters.has('near')&&!(b.min<30))return false;return true}
function render(){
  const plan=plan_(day);const n=plan.length;$('#count').textContent=n;$('#fabn').textContent=n;
  const nums=Object.fromEntries(plan.map((b,i)=>[b.id,i+1]));
  for(const a of D.areas){const k=a.ids.map(i=>nums[i]).filter(Boolean);if(k.length)nums[a.id]=k.join(',')}
  document.querySelectorAll('.spot').forEach(s=>{const k=nums[s.dataset.id];s.classList.toggle('in',!!k);s.querySelector('.num').textContent=k||''});
  // route on map
  const pts=[D.house,...plan,D.house];$('#route').innerHTML=n?`<path d="M${pts.map(p=>p.x+','+p.y).join(' L')}"/>`:'';
  // filters
  let shown=0;document.querySelectorAll('.spot').forEach(s=>{const b=byId[s.dataset.id];const sb=SEA.beaches[b.id];const st=sb?sb.f[fday].s:null;s.classList.remove('calm','some','wavy');if(st)s.classList.add(st);const kd=b.kind==='tarea'?'taverna':b.kind==='marea'?'museum':b.kind==='barea'?'bar':b.kind;const ok=passF(b,kd,st);s.classList.toggle('dim',!ok);if(ok)shown++});
  const fc=$('#fcount');if(filters.size){fc.hidden=false;fc.innerHTML=shown?`<b>${shown}</b> ${shown===1?'place matches':'places match'} <button type="button" id="fclear">Clear filters</button>`:`<b>No place matches all of these.</b> Remove a filter <button type="button" id="fclear">Clear filters</button>`;fc.classList.toggle('none',!shown)}else fc.hidden=true;
  $('#daybtns').innerHTML=SEA.days.map((d,i)=>`<button type="button" data-day="${i}" aria-pressed="${i===fday}">${esc(d)}</button>`).join(' ');
  const P=$('#plan');
  if(!n){P.innerHTML=`<div class="empty">Your day is empty. Pick any place on the map and press <b>Add to my day</b>, or start from one of our favourite days:</div>
  <div class="presets">${[['Lazy day close to home','Karfas, then Agia Fotia for dinner',['karfas','agia-fotia']],['The south coast','Komi, Mavra Volia and Vroulidia',['komi','mavra-volia','vroulidia']],['Wild west and fish','Elinta, then lunch at Lithi',['elinta','lithi']],['Medieval villages and turquoise bays','Avlonia and Agia Dynami near Mesta and Olympoi',['avlonia','agia-dynami']],['Painted village and black pebbles','Armolia, Pyrgi, then a swim at Mavra Volia',['armolia','pyrgi','mavra-volia']],['Medieval west and sunset','Anavatos, Lithi, then dinner in Avgonyma',['anavatos','lithi','avgonyma']],['Green north','Nagos, then fish at Stou Gerou in Lagada',['nagos','lagada','tv-stou-gerou']],['Sea and grill near home','Karfas, then lunch at To Bachari',['karfas','bachari']],['Mastic day','Mastic Museum, Pyrgi, Olympoi and a swim at Mavra Volia',['mastic-museum','pyrgi','olympoi','mavra-volia']],['Nea Moni and the medieval villages','Nea Moni, Anavatos, then dinner at To Asteri in Avgonyma',['nea-moni','anavatos','tv-to-asteri']],['Sunset in Vrontados','Daskalopetra, the windmills, then The Mills ouzeri',['daskalopetra','windmills','mills']],['Rainy day in town','Archaeological and Byzantine museums, lunch at Vradipus',['archaeological-museum','byzantine-museum','vradipus']]].map((p,i)=>`<button type="button" data-preset="${p[2].join(',')}"><b>${esc(p[0])}</b>${esc(p[1])}</button>`).join('')}</div>`;return}
  MAILSTOPS=[];const s0=+start.slice(0,2)*60+ +start.slice(3);let t=s0,cur=D.house,drive=0,km=0,rows=[];const nb=plan.filter(b=>b.kind==='beach').length;const nv=plan.filter(b=>b.kind==='village').length;const hasT=plan.some(b=>b.kind==='taverna');const bst=nb?Math.max(90,Math.round((stay(nb)*nb-((n-nb)*40))/nb/10)*10):0;
  rows.push(`<li class="home"><i>${fmt(t)}</i>Leave Voulamandis House after breakfast</li>`);
  plan.forEach((b,i)=>{const l=leg(cur,b);t+=l.min;drive+=l.min;km+=l.km;
    rows.push(`<li class="leg">${l.est?'≈ ':''}${dur(l.min)} drive · ${fkm(l.km)} km</li>`);
    const st=b.kind==='bar'?60:b.kind==='village'?75:b.kind==='taverna'?75:b.kind==='museum'?60:b.kind==='sight'?b.stay:bst;const tv=b.kind==='taverna';
    rows.push(`<li class="stop">${tv?`<span class="tico" data-open="${esc(b.id)}">${FORK}</span>`:b.kind==='bar'?`<span class="tico bar" data-open="${esc(b.id)}">${GLASS}</span>`:b.kind==='sight'&&!b.img?`<span class="tico sig" data-open="${esc(b.id)}">${STAR}</span>`:`<img src="/images/chios-map/${esc(b.id)}.webp" alt="" onerror="this.style.visibility='hidden'" data-open="${esc(b.id)}">`}<div><span class="kind ${b.kind}">${KL[b.kind]}</span><h4><button class="sname" type="button" data-open="${esc(b.id)}">${i+1}. ${esc(b.name)}</button></h4><small><span class="t">${fmt(t)}–${fmt(t+st)}</span> · ${b.kind==='bar'?`drinks ${dur(st)} · <span class="stars">★ ${b.rating.toFixed(1)}</span> ${esc(b.area)}`:tv?`eat ${dur(st)} · <span class="stars">★ ${b.rating.toFixed(1)}</span> ${esc(b.area)}`:`${b.kind==='village'?'walk':b.kind==='museum'||b.kind==='sight'?'visit':'swim'} ${dur(st)}${!hasT&&b.chips.includes('Tavernas')?' · lunch here':''}`}${SEA.beaches[b.id]?`<br><span class="badge ${SEA.beaches[b.id].f[fday].s}">${stLabel[SEA.beaches[b.id].f[fday].s]} on ${esc(SEA.days[fday])}</span>`:''}</small></div><button class="rm" type="button" aria-label="Remove ${esc(b.name)}" data-toggle="${esc(b.id)}">×</button></li>`);
    MAILSTOPS.push({b,from:t,to:t+st,act:b.kind==='bar'?'drinks':tv?'eat':b.kind==='village'?'walk':b.kind==='museum'||b.kind==='sight'?'visit':'swim',st,drive:l.min,km:l.km,est:l.est});
    t+=st;cur=b});
  const back=leg(cur,D.house);t+=back.min;drive+=back.min;km+=back.km;
  rows.push(`<li class="leg">${dur(back.min)} drive · ${fkm(back.km)} km</li><li class="home"><i>${fmt(t)}</i>Back home in Kampos</li>`);
  const wps=plan.map(b=>b.lat+','+b.lng).join('|');
  const gm=`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Voulamandis House, Chios')}&destination=${encodeURIComponent('Voulamandis House, Chios')}&waypoints=${encodeURIComponent(wps)}&travelmode=driving`;
  const rough=plan.filter(b=>SEA.beaches[b.id]&&SEA.beaches[b.id].f[fday].s==='wavy').map(b=>b.name);
  const warn=rough.length?`<div class="warn">${esc(rough.join(', '))} ${rough.length>1?'look':'looks'} wavy on ${esc(SEA.days[fday])}. Try another day, or swap for a calm beach (use the Calm sea filter).</div>`:n>3?`<div class="warn">That is a lot for one day. We suggest two or three stops, so you have time to swim, walk and eat well.</div>`:drive>200?`<div class="warn">Over three hours in the car. Maybe keep the far ones for another day?</div>`:'';
  P.innerHTML=`<label class="start">Leave at <select id="start">${['08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00'].map(v=>`<option${v===start?' selected':''}>${v}</option>`).join('')}</select></label>
  <ol class="plan">${rows.join('')}</ol>
  <div class="sum"><div><b>${n}</b><span>${n===1?'stop':'stops'}</span></div><div><b>${dur(drive)}</b><span>driving</span></div><div><b>${Math.round(km)} km</b><span>round trip</span></div></div>
  ${warn}<div class="acts"><a class="go" href="${gm}" target="_blank" rel="noopener">Open route in Google Maps ↗</a><button class="ghost" type="button" id="clear">Clear</button></div>
  <form class="mailme" id="mailme" novalidate><h3>Send my day to my email</h3><p>You get one email with your stops, times and a button that opens the whole route in Google Maps on your phone.</p><div class="row"><input type="email" id="mailto" required autocomplete="email" placeholder="your@email.com" aria-label="Your email"><button class="send" type="submit">Send</button></div><label class="chk"><input type="checkbox" id="mailok" required> <span>Email me this day plan. We send it once and keep your email only for that.</span></label><label class="chk"><input type="checkbox" id="mailnews"> <span>Also send me news and offers from Voulamandis House (optional, unsubscribe any time).</span></label><input class="hp" id="mailhp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="mailmsg" id="mailmsg" role="status"></div></form>
  <div class="note">Drive times and distances come from Google Maps (usual traffic, checked 19 Dec 2026); ≈ marks a leg added up from two Google routes. Swim, walk and meal times are our suggestion. Taverna ratings from Google Maps (Dec 2026). Sea forecast from our beach pages, updated ${esc(SEA.updated)}; wave and wind data Open-Meteo.com (CC BY 4.0). It is an estimate, not a safety guarantee: always judge the sea on site.</div>`;
  $('#start').addEventListener('change',e=>{start=e.target.value;save();render()});
  $('#clear').addEventListener('click',()=>{day=[];save();render();if(openId)open(openId,false)});
  MAILINFO={start,back:t,drive,km,n};
  $('#mailme').addEventListener('submit',e=>{e.preventDefault();const em=$('#mailto'),ok=$('#mailok');if(!em.checkValidity()||!em.value){em.reportValidity();return}if(!ok.checked){ok.reportValidity();return}sendMail(em.value.trim(),$('#mailnews').checked)});
}
let MAILSTOPS=[],MAILINFO={};
const HOUSEQ='Voulamandis House, Chios';
function routeLinks(){const st=MAILSTOPS.map(m=>m.b),max=9,out=[];
  const u=(o,d,w)=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o)}&destination=${encodeURIComponent(d)}${w.length?'&waypoints='+encodeURIComponent(w.map(b=>b.lat+','+b.lng).join('|')):''}&travelmode=driving`;
  if(st.length<=max)return[{label:'Open my day in Google Maps',url:u(HOUSEQ,HOUSEQ,st)}];
  const h=Math.ceil(st.length/2),a=st.slice(0,h),b=st.slice(h),mid=a[a.length-1];
  out.push({label:`Morning route (stops 1–${h})`,url:u(HOUSEQ,mid.lat+','+mid.lng,a.slice(0,-1))});
  out.push({label:`Afternoon route (stops ${h+1}–${st.length})`,url:u(mid.lat+','+mid.lng,HOUSEQ,b)});return out}

async function sendMail(em,news){const btn=$('#mailme .send'),msg=$('#mailmsg');btn.disabled=true;msg.className='mailmsg';msg.textContent='Sending…';
  const payload={email:em,start:MAILINFO.start,back:MAILINFO.back,drive:MAILINFO.drive,km:MAILINFO.km,website:$('#mailhp').value,
    stops:MAILSTOPS.map(m=>({id:m.b.id,from:m.from,to:m.to,act:m.act,stay:m.st,drive:m.drive,km:m.km,est:!!m.est}))};
  try{const r=await fetch('/api/chios-map/send-day/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const j=await r.json().catch(()=>({}));
    if(!r.ok||!j.ok)throw new Error(j.error||'error');
    if(news){fetch('/api/newsletter/subscribe/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:em,language:'en',consent:true,source:'chios-map',consentText:$('#mailnews').parentElement.textContent.trim()})}).catch(()=>{})}
    msg.className='mailmsg ok';msg.textContent='Sent. Check your inbox (and the spam folder, just in case).'}
  catch(e){msg.className='mailmsg err';msg.textContent=e.message==='rate'?'Too many emails from here. Please try again later.':'Sorry, we could not send it. Please try again.'}
  finally{btn.disabled=false}}
// map events
const map=$('#map');
map.addEventListener('click',e=>{const s=e.target.closest('.spot');if(s){pinned=false;open(s.dataset.id,true)}else close()});
map.addEventListener('keydown',e=>{const s=e.target.closest('.spot');if(s&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pinned=false;open(s.dataset.id,true);$('#card .add').focus()}});
const card=$('#card');
card.addEventListener('click',e=>{const t=e.target.closest('[data-toggle]');if(t){const adding=!day.includes(t.dataset.toggle);toggle(t.dataset.toggle);if(adding){close();return}}if(e.target.closest('[data-close]'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
$('#plan').addEventListener('click',e=>{const op=e.target.closest('[data-open]');if(op){const r=$('#mapbox').getBoundingClientRect();if(innerWidth>600&&(r.top<0||r.top>innerHeight*.6))$('#mapbox').scrollIntoView({behavior:'smooth',block:'start'});open(op.dataset.open,true);return}const t=e.target.closest('[data-toggle]');if(t)toggle(t.dataset.toggle);const p=e.target.closest('[data-preset]');if(p){day=p.dataset.preset.split(',');save();render()}});
$('#fcount').addEventListener('click',e=>{if(e.target.id==='fclear'){filters.clear();document.querySelectorAll('#filters button[data-f]').forEach(b=>b.setAttribute('aria-pressed','false'));render()}});
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;const f=b.dataset.f;filters.has(f)?filters.delete(f):filters.add(f);b.setAttribute('aria-pressed',filters.has(f));render()});
$('#seabar').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(!b)return;fday=+b.dataset.day;save();render();if(openId)open(openId,false)});
$('#fab').addEventListener('click',()=>$('#day').scrollIntoView({behavior:'smooth'}));
addEventListener('resize',()=>{if(openId)place(byId[openId])});
addEventListener('claude:export',e=>e.detail.setRows('#plan',plan_(day).map((b,i)=>({Stop:String(i+1),Beach:b.name,'Drive from house':b.min+' min',Link:b.url}))));
const boot=d=>{if(d&&Array.isArray(d.day)){day=d.day.filter(i=>byId[i]&&!/area$/.test(byId[i].kind));if(d.start)start=d.start;if(d.fday>=0&&d.fday<3)fday=d.fday}render()};
render();}
})();
