{
const {RES,COST,T,pip,sum,clone,has}=C,$=i=>document.getElementById(i),U=100;
const TC=['#2f6b3c','#b9552f','#9ac552','#ecbc31','#818c99','#dfc88f'],TN=['Foresta','Colline','Pascolo','Campi','Montagne','Deserto'];
const PC=['#d62f1d','#2358bd','#ffffff','#8d3fc0'],PN=['Tu','Blu','Bianco','Viola'];
const DEV=['Cavaliere','Punto vittoria','Costruzione di strade','Anno dell’abbondanza','Monopolio'];
const pick=a=>a[Math.floor(Math.random()*a.length)],iso=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mix=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const pc=x=>Math.round(x*100)+'%',pl=(n,a,b)=>n+' '+(n===1?a:b);

// ================= progressi: copia nel browser + copia sul tuo account =================
const S0=()=>({v:1,days:{},pl:[],ms:[],cs:{},ck:{},tour:[],gt:{}});
let S=S0(),remote=null,saveT;
try{S={...S0(),...JSON.parse(localStorage.getItem('catan-prog')||'{}')}}catch(e){}
const byT=(a,b)=>[...new Map([...a,...b].map(x=>[x.t,x])).values()].sort((x,y)=>x.t-y.t);
function merge(a,b){const o={...S0(),...a};
  for(const d in b.days||{}){const x={...(o.days[d]||{})};for(const k in b.days[d])x[k]=Math.max(x[k]||0,b.days[d][k]);o.days={...o.days,[d]:x}}
  o.cs={...o.cs};for(const k in b.cs||{}){const x=o.cs[k],y=b.cs[k];if(!x||y[0]+y[1]>x[0]+x[1])o.cs[k]=y}
  o.gt={...o.gt};for(const k in b.gt||{}){const x=o.gt[k];if(!x||b.gt[k][1]>x[1])o.gt[k]=b.gt[k]}
  o.ck={...(b.ck||{}),...o.ck};o.pl=byT(o.pl,b.pl||[]).slice(-200);o.ms=byT(o.ms,b.ms||[]).slice(-200);
  if((b.tour||[]).length>o.tour.length)o.tour=b.tour;return clone(o)}
function save(){try{localStorage.setItem('catan-prog',JSON.stringify(S))}catch(e){}
  if(remote){clearTimeout(saveT);saveT=setTimeout(()=>remote.set(clone(S)).catch(()=>info('Il salvataggio sul tuo account non è riuscito: i progressi restano in questo browser.')),900)}}
let saveMsg='';const info=t=>{saveMsg=t};
info('I progressi sono salvati in questo browser.');
(async()=>{try{const db=await window.claude?.use?.('db'),user=await window.claude?.use?.('user');if(!db||!user)return;
  const ref=db.doc('data/users/'+await user.id()+'/progress');const s=await ref.get();if(!s.exists&&s.metadata?.fromCache)return;
  if(s.exists)S=merge(S,s.data());remote=ref;save();info('I progressi sono salvati sul tuo account: li ritrovi anche dal telefono.');if(tab==='piano'&&!shk)piano()}catch(e){}})();
function log(k,n=1){const d=S.days[iso()]=S.days[iso()]||{};d[k]=(d[k]||0)+n;save()}
const tot=(k,a='0',b='9')=>Object.entries(S.days).reduce((s,[d,x])=>s+(d>=a&&d<=b?x[k]||0:0),0);

// ================= disegno =================
const ART=[
 [[-48,-22],[-20,-52],[16,-50],[46,-24],[-52,20],[50,22]].map(([x,y])=>`<path d="M${x-3} ${y+16}h6v9h-6z" fill="#5a3b20"/><path d="M${x} ${y-20}l15 38h-30z" fill="#1c4d2b"/><path d="M${x} ${y-20}l0 38h-15z" fill="#438a50"/>`).join(''),
 `<path d="M-72 -8q30-52 62-18q30-40 74 10l0 14q-60-22-136 6z" fill="#8e3a1d"/><path d="M-72 -8q30-52 62-18q-34 6-62 32z" fill="#d97a4c"/>`+[[-54,38],[24,42],[-14,54]].map(([x,y])=>`<path d="M${x} ${y}h28v12h-28z" fill="#e08a5b" stroke="#7c3116" stroke-width="2"/>`).join(''),
 [[-34,-42],[28,-46],[-54,16],[50,20]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+15}" rx="17" ry="4" fill="#6f9a33"/><path d="M${x-9} ${y+5}v9M${x+7} ${y+5}v9" stroke="#333" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="16" ry="11" fill="#fff"/><ellipse cx="${x-15}" cy="${y-3}" rx="6" ry="7" fill="#333"/>`).join(''),
 [-58,-36,-14,8,30,52].map((x,i)=>{const y=i%2?-34:-24;return`<path d="M${x} ${y+36}V${y-14}" stroke="#a87406" stroke-width="3"/>`+[0,9,18].map(k=>`<ellipse cx="${x-5}" cy="${y-14+k}" rx="4" ry="7" transform="rotate(-28 ${x-5} ${y-14+k})" fill="#c98d10"/><ellipse cx="${x+5}" cy="${y-14+k}" rx="4" ry="7" transform="rotate(28 ${x+5} ${y-14+k})" fill="#fbe07f"/>`).join('')}).join('')+`<path d="M-62 44q30-12 62 0t62 0" fill="none" stroke="#c98d10" stroke-width="5"/>`,
 `<path d="M-70 14l34-66 24 34 20-44 58 76z" fill="#59636f"/><path d="M-70 14l34-66 4 66zM-12 14l20-68 6 68z" fill="#a4afba"/><path d="M-36 -52l-11 21 11-5 9 6 4-7zM8 -70l-10 24 11-6 10 8 5-6z" fill="#fff"/>`,
 `<path d="M-70 -14q34-28 66-4t70-8v20h-136z" fill="#cdb070"/><path d="M-62 44q30-20 60 0t60-4" fill="none" stroke="#bd9e5c" stroke-width="5"/><path d="M34 -14v-38M34 -28h-12v-12M34 -22h12v-14" stroke="#4d7d3c" stroke-width="8" stroke-linecap="round" fill="none"/>`];
const hexP=r=>[0,1,2,3,4,5].map(k=>{const a=Math.PI/180*(60*k-90);return(r*Math.cos(a)).toFixed(1)+','+(r*Math.sin(a)).toFixed(1)}).join(' ');
const card=r=>`<svg viewBox="-50 -60 100 120" aria-hidden="true"><rect x="-46" y="-56" width="92" height="112" rx="12" fill="${TC[r]}" stroke="#0005" stroke-width="3"/><g transform="translate(0 8) scale(.62)">${ART[r]}</g></svg>`;
const chip=(r,t)=>`<span class="chip">${card(r)}${t??RES[r]}</span>`;
const chips=a=>a.map((n,i)=>n?chip(i,n+' '+RES[i]):'').join('');
const house=c=>`<path d="M-17 16v-19l17-16 17 16v19z" fill="${c}" stroke="#14110f" stroke-width="4" stroke-linejoin="round"/><path d="M0-19l17 16v19h-10z" fill="#0002"/>`;
const city=c=>`<path d="M-27 19v-24h20v-13l15-15 17 15v37z" fill="${c}" stroke="#14110f" stroke-width="4" stroke-linejoin="round"/><path d="M8-33l17 15v37h-11z" fill="#0002"/>`;
const vdesc=(G,v)=>T.v[v].h.map(h=>G.hex[h].t<5?RES[G.hex[h].t]+' '+G.hex[h].n:'deserto').join(', ');
// o: {tv,te,th: bersagli; on(tipo,id); marks:[{v,l,c}]; heat; glow}
function board(svg,G,o={}){
  let h='';const V=T.v;
  h+=T.h.map(x=>`<polygon points="${hexP(112)}" transform="translate(${x.x*U} ${x.y*U})" fill="#f0dcaa"/>`).join('');
  for(const p of G.ports){const a=V[T.e[p.e].a],b=V[T.e[p.e].b],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,k=1+.62/Math.hypot(mx,my),x=mx*k*U,y=my*k*U;
    h+=`<path d="M${a.x*U} ${a.y*U}L${x} ${y}L${b.x*U} ${b.y*U}" fill="none" stroke="#7a5228" stroke-width="7" stroke-dasharray="9 4"/><g transform="translate(${x} ${y})"><circle r="33" fill="${p.t<5?TC[p.t]:'#fff'}" stroke="#fff" stroke-width="4"/>${p.t<5?`<g transform="translate(0 5) scale(.33)">${ART[p.t]}</g><rect x="-20" y="12" width="40" height="21" rx="6" fill="#fff"/>`:''}<text y="${p.t<5?29:8}" text-anchor="middle" font-size="${p.t<5?20:24}" font-weight="800" fill="#10242e">${p.t<5?'2:1':'3:1'}</text></g>`}
  T.h.forEach((x,i)=>{const H=G.hex[i];h+=`<g transform="translate(${x.x*U} ${x.y*U})"><polygon points="${hexP(97)}" fill="${TC[H.t]}"/><g>${ART[H.t]}</g>${H.n&&o.glow===H.n&&G.rob!==i?`<polygon class="gl" points="${hexP(90)}" fill="#ffe04d33" stroke="#ffe04d" stroke-width="11"/>`:''}`;
    if(H.n){const red=H.n===6||H.n===8,c=red?'#c22c1b':'#1a1a1a',n=pip(H.n);h+=`<circle cy="3" r="30" fill="#0003"/><circle r="30" fill="${o.glow===H.n?'#ffe98a':'#fffaf0'}"/><text y="8" text-anchor="middle" font-size="31" font-weight="800" fill="${c}">${H.n}</text>`+Array.from({length:n},(_,k)=>`<circle cx="${(k-(n-1)/2)*8}" cy="18" r="2.9" fill="${c}"/>`).join('')}
    if(G.rob===i)h+=`<g transform="translate(${H.n?34:0} ${H.n?-18:8})"><ellipse cy="27" rx="21" ry="7" fill="#0004"/><path d="M-18 27q0-32 11-36a14 14 0 1 1 14 0q11 4 11 36z" fill="#23272b" stroke="#fff" stroke-width="3"/></g>`;h+='</g>'});
  G.eo.forEach((p,e)=>{if(p>=0){const a=V[T.e[e].a],b=V[T.e[e].b],l=(q,t)=>(q[0]+(q[1]-q[0])*t)*U,c=t=>`${l([a.x,b.x],t)} ${l([a.y,b.y],t)}`;h+=`<path d="M${c(.2)}L${c(.8)}" stroke="#14110f" stroke-width="20" stroke-linecap="round"/><path d="M${c(.2)}L${c(.8)}" stroke="${PC[p]}" stroke-width="12" stroke-linecap="round"/>`}});
  G.vo.forEach((p,v)=>{if(p>=0)h+=`<g transform="translate(${V[v].x*U} ${V[v].y*U})">${G.vc[v]===2?city(PC[p]):house(PC[p])}</g>`});
  if(o.fx){const f=o.fx,q=f.v!==undefined?[V[f.v].x,V[f.v].y]:f.e!==undefined?[(V[T.e[f.e].a].x+V[T.e[f.e].b].x)/2,(V[T.e[f.e].a].y+V[T.e[f.e].b].y)/2]:[T.h[f.h].x,T.h[f.h].y];h+=`<g transform="translate(${q[0]*U} ${q[1]*U})" pointer-events="none"><circle class="fx" r="44" fill="none" stroke="#ffe04d" stroke-width="10"/></g>`}
  if(o.heat)for(const x of o.heat)h+=`<g transform="translate(${V[x.v].x*U} ${V[x.v].y*U})"><circle r="21" fill="${x.n>=80?'#fff':x.n>=50?'#ffe08a':'#33464f'}" stroke="#14110f" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="${x.n>=50?'#10242e':'#fff'}">${x.n}</text></g>`;
  const tg=(k,i,x,y,l,r,d)=>`<g class="tg" data-k="${k}" data-i="${i}" tabindex="0" role="button" aria-label="${l}" transform="translate(${x*U} ${y*U})"><circle class="hit" r="${r}"/><circle class="dot" r="${d}" fill="#ffffffb8" stroke="#14110f" stroke-width="3.5"/></g>`;
  (o.th||[]).forEach(i=>h+=tg('h',i,T.h[i].x,T.h[i].y+.52,'Brigante su '+TN[G.hex[i].t]+' '+(G.hex[i].n||''),60,17));
  (o.te||[]).forEach(i=>{const a=V[T.e[i].a],b=V[T.e[i].b];h+=tg('e',i,(a.x+b.x)/2,(a.y+b.y)/2,'Strada '+i,44,14)});
  (o.tv||[]).forEach(i=>h+=G.vo[i]>=0?`<g class="tg" data-k="v" data-i="${i}" tabindex="0" role="button" aria-label="Città su ${vdesc(G,i)}" transform="translate(${V[i].x*U} ${V[i].y*U})"><circle class="hit" r="48"/><circle r="36" fill="none" stroke="#fff" stroke-width="6"/></g>`:tg('v',i,V[i].x,V[i].y,'Incrocio: '+vdesc(G,i),48,13));
  for(const e of o.path||[]){const a=V[T.e[e].a],b=V[T.e[e].b];h+=`<path d="M${a.x*U} ${a.y*U}L${b.x*U} ${b.y*U}" stroke="#ffe04d" stroke-width="8" stroke-linecap="round" pointer-events="none"/>`}
  for(const m of o.em||[]){const a=V[T.e[m.e].a],b=V[T.e[m.e].b],x=(a.x+b.x)/2*U,y=(a.y+b.y)/2*U;h+=`<g pointer-events="none"><path d="M${a.x*U} ${a.y*U}L${b.x*U} ${b.y*U}" stroke="#14110f" stroke-width="13" stroke-linecap="round"/><path d="M${a.x*U} ${a.y*U}L${b.x*U} ${b.y*U}" stroke="${m.c}" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="25" fill="${m.c}" stroke="#14110f" stroke-width="4"/><text x="${x}" y="${y+9}" text-anchor="middle" font-size="26" font-weight="800" fill="#10242e">${m.l}</text></g>`}
  for(const m of o.hm||[])h+=`<g ${m.k?`class="tg" data-k="h" data-i="${m.h}" tabindex="0" role="button" aria-label="${m.l}: ${TN[G.hex[m.h].t]} ${G.hex[m.h].n}"`:''} transform="translate(${T.h[m.h].x*U} ${T.h[m.h].y*U+58})"><circle class="hit" r="60" cy="-40"/><circle r="24" fill="${m.c}" stroke="#14110f" stroke-width="4"/><text y="9" text-anchor="middle" font-size="27" font-weight="800" fill="#10242e">${m.l}</text></g>`;
  for(const m of o.marks||[])h+=`<g ${m.k?`class="tg" data-k="v" data-i="${m.v}" tabindex="0" role="button" aria-label="${m.l}: ${vdesc(G,m.v)}"`:'pointer-events="none"'} transform="translate(${V[m.v].x*U} ${V[m.v].y*U})">${m.ring?`<circle r="38" fill="none" stroke="#14110f" stroke-width="13"/><circle r="38" fill="none" stroke="${m.c}" stroke-width="7"/>`:`<circle r="27" fill="${m.c}" stroke="#14110f" stroke-width="4"/>`}${m.l?`<g transform="translate(0 ${m.ring?-48:0})">${m.ring?`<rect x="-30" y="-17" width="60" height="30" rx="8" fill="${m.c}" stroke="#14110f" stroke-width="3"/>`:''}<text y="${m.ring?6:10}" text-anchor="middle" font-size="${m.ring?21:29}" font-weight="800" fill="#10242e">${m.l}</text></g>`:''}</g>`;
  svg.setAttribute('viewBox','-548 -500 1096 1000');svg.setAttribute('font-family',"'Alegreya Sans',sans-serif");svg.innerHTML=h;
  svg.onclick=ev=>{const t=ev.target.closest('.tg');if(t&&o.on)o.on(t.dataset.k,+t.dataset.i)};
  svg.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){const t=ev.target.closest('.tg');if(t&&o.on){ev.preventDefault();o.on(t.dataset.k,+t.dataset.i)}}}}
const die=n=>`<svg viewBox="0 0 40 40" aria-label="${n}"><rect x="1" y="1" width="38" height="38" rx="8" fill="#fff" stroke="#14110f" stroke-width="2"/>${[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n].map(k=>`<circle cx="${10+10*(k%3)}" cy="${10+10*Math.floor(k/3)}" r="3.6" fill="#c22c1b"/>`).join('')}</svg>`;
const acts=(el,f)=>{el.onclick=e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)f(b.dataset.a,b.dataset.x)}};

// ================= pezzi comuni dell'interfaccia =================
const IC={oggi:'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 15l3 2 5-4"/>',piazza:'<path d="M4 20V11l8-7 8 7v9zM10 20v-6h4v6"/>',gioca:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 15.5h.01M15.5 8.5h.01M8.5 15.5h.01M12 12h.01" stroke-width="3"/>',casi:'<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.4c-.6.3-.9.7-.9 1.6M12 16.5h.01"/>',guida:'<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>',
 road:'<path d="M4 20L20 4" stroke-width="5"/>',sett:'<path d="M5 20v-9l7-6 7 6v9z"/>',city:'<path d="M3 20v-9h7V6l5-3 6 4v13z"/>',card:'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 8v8M8 12h8"/>',cards:'<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M5 7v12a2 2 0 0 0 2 2h9"/>',swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',help:'<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-.8.7-1 1.300-1 2H9c0-.7-.2-1.300-1-2z"/>',val:'<path d="M4 12l5 5L20 6"/>',bolt:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',menu:'<path d="M15 5l-7 7 7 7"/>',play:'<path d="M8 5l11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',prev:'<path d="M15 5l-7 7 7 7"/>',undo:'<path d="M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const bt=(a,t,x='',c='',d=0)=>`<button data-a="${a}" data-x="${x}" class="${c}" ${d?'disabled':''}>${t}</button>`;
const act=(a,i,t,x='',c='',d=0,n=0)=>bt(a,ic(i)+t+(n?`<sup>${n}</sup>`:''),x,'act '+c,d);
let shk=null,shRe=null;
// foglio dal basso: f() restituisce [titolo, html]; h gestisce i tocchi
// questi pannelli lasciano visibile il tabellone, che si restringe sopra
const SPLIT=['setupV','valA','valM','whyL','whyB'];
function sheetOn(k,f,h){shk=k;$('app').classList.toggle('split',SPLIT.includes(k));shRe=()=>{const [t,b]=f(),y=$('sh').scrollTop;$('sh').innerHTML=`<header><h2>${t}</h2><button data-a="x" aria-label="Chiudi">×</button></header>${b}`;$('sh').scrollTop=y};$('ov').hidden=false;$('sh').scrollTop=0;shRe();acts($('ov'),(a,x)=>a==='x'?sheetOff():h?.(a,x))}
function sheetOff(nav){if(!shk)return;const was=shk;shk=null;$('ov').hidden=true;$('app').classList.remove('split');if(nav===true||tab!=='partita'||!M){}else if(was==='setupV'){M.pause=false;step()}else if(was==='valM')step();if(tab==='piazzamento'&&A){A.show=null;drawA()}}
addEventListener('keydown',e=>{if(e.key==='Escape')sheetOff()});
const NAV=[['piano','oggi','Oggi',['piano']],['piazzamento','piazza','Piazza',['piazzamento','lampo']],['partita','gioca','Gioca',['partita']],['tabellone','casi','Casi',['tabellone','casi']],['strategie','guida','Guida',['strategie']]];
const seg=(el,l,extra='')=>{$(el).innerHTML=`<div class="seg">${l.map(([h,t])=>`<button data-a="tab" data-x="${h}" class="${tab===h?'on':''}">${t}</button>`).join('')}</div>${extra}`};
const LV={ok:['Mossa migliore','ok'],good:['Buona, ma c’era di meglio','mid'],bad:['Da rivedere','bad']};
const lvOf=s=>s>=99.5?'ok':s>=80?'good':'bad';

// ================= oggi =================
let tab='piano';
const KN={p:['Piazzamenti','piazzamento','piazza'],c:['Casi','tabellone','casi'],f:['Spezzoni','partita','bolt'],m:['Partite','partita','gioca'],l:['Lampo','lampo','bolt']};
const bar=(a,v,m,t,c='')=>`<div class="bar ${c}"><span>${a}</span><i><b style="width:${Math.min(100,m?v/m*100:0)}%"></b></i><span>${t}</span></div>`;
const homeG=C.newGame();
function piano(){
  const now=new Date(),d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),days=Math.round((new Date(...EVENT)-d0)/864e5),td=iso(),w=PLAN.find(x=>td>=x.a&&td<=x.b);let t='';
  if(w){const left=Math.round((new Date(w.b+'T12:00')-new Date(td+'T12:00'))/864e5)+1;
    t=Object.keys(KN).filter(k=>w.go[k]).map(k=>{const done=tot(k,td,td),before=tot(k,w.a,w.b)-done;return[k,Math.ceil(Math.max(0,w.go[k]-before)/left),done]}).filter(x=>x[1]>0).map(([k,n,d])=>`<button class="task ${d>=n?'dn':''}" data-a="go" data-x="${KN[k][1]}">${ic(d>=n?'val':KN[k][2])}<span>${KN[k][0]}</span><b>${Math.min(d,n)}/${n}</b></button>`).join('')||'<p>Obiettivi della settimana completati.</p>'}
  const L=S.pl.slice(-20),cs=Object.values(S.cs).filter(x=>x[2]).length;
  $('s-piano').innerHTML=`<div class="hero"><div><h1>Palestra di Catan</h1><span class="n0">${Math.max(0,days)}</span>${days===1?'giorno':'giorni'} al torneo</div><svg id="b-home" role="img" aria-label="Tabellone"></svg></div>
   <div class="sheet"><h2>${w?'Oggi: '+w.n.toLowerCase():'Allenamento libero'}</h2>${t}
   <div class="nums"><div><b>${L.length?Math.round(sum(L.map(x=>x.s))/L.length):'–'}</b>voto piazzamenti</div><div><b>${S.ms.filter(x=>x.w).length}/${S.ms.length}</b>partite vinte</div><div><b>${cs}</b>casi imparati</div></div>
   <div class="g2">${bt('plan','Piano completo')}${bt('inst','Metti sul telefono')}</div></div>`;
  board($('b-home'),homeG);
  acts($('s-piano'),(a,x)=>{if(a==='go')location.hash=x;if(a==='plan')plan();if(a==='inst')install()})}
let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function install(){if(ask){ask.prompt();ask=null;return}
  sheetOn('inst',()=>['Metti sul telefono',installed()?'<p>È già installata.</p>':`<p><b>Android, Chrome:</b> tocca ⋮, poi <b>Aggiungi a schermata Home</b> e <b>Installa</b>.</p><p><b>iPhone, Safari:</b> tocca Condividi, poi <b>Aggiungi alla schermata Home</b>.</p>`])}
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker.register('sw.js').catch(()=>{});
function plan(){const f=s=>new Date(s+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'short'}),td=iso();
  sheetOn('plan',()=>['Piano',PLAN.map((x,i)=>`<details ${td>=x.a&&td<=x.b?'open':''}><summary>${f(x.a)} – ${f(x.b)} · ${x.n}</summary>${Object.keys(KN).filter(k=>x.go[k]).map(k=>{const v=tot(k,x.a,x.b);return bar(KN[k][0],v,x.go[k],v+'/'+x.go[k])}).join('')}${x.x.map((t,j)=>`<label class="ck"><input type="checkbox" id="ck-${i}-${j}" ${S.ck[i+'-'+j]?'checked':''}>${t}</label>`).join('')}</details>`).join('')+`<p class="mut sm">${saveMsg}</p>`]);
  $('sh').onchange=e=>{if(e.target.id.startsWith('ck-')){S.ck[e.target.id.slice(3)]=e.target.checked;save()}}}

let A=null,aSeat='r',SR=null;
const SC=(r,s)=>{const b=r[0].s,m=r[Math.floor(r.length/2)].s;return Math.max(0,Math.min(100,Math.round(100-75*(b-s)/Math.max(.5,b-m))))};
const tally=(G,vs)=>{const o=[0,0,0,0,0];vs.forEach(v=>C.prodOf(G,v).forEach((x,i)=>o[i]+=x));return o};
function newA(o={}){const G=C.newGame(),seat=o.seat??(SR?SR.sc.length:aSeat==='r'?Math.floor(Math.random()*4):+aSeat);if(o.map){G.hex=clone(o.map.hex);G.ports=clone(o.map.ports);G.rob=G.hex.findIndex(x=>x.t===5)}G.start=(4-seat)%4;G.cur=G.start;A={G,seat,picks:[],snap:null,done:false,heat:false,sim:null};goA()}
function goA(){const G=A.G;while(G.phase==='setup'&&G.cur!==0)C.act(G,C.botAct(G,G.cur));
  if(G.phase!=='setup'){A.done=true;log('p');const sc=Math.round(sum(A.picks.map(x=>x.sc))/2);S.pl.push({t:Date.now(),s:sc,k:A.seat});if(SR&&!A.re)SR.sc.push(sc);S.pl=S.pl.slice(-200);save()}else if(!A.snap)A.snap=clone(G);drawA()}
function clickA(k,i){const G=A.G;if(k==='v'){A.un=clone(G);const r=C.rank(G,0),q=r.findIndex(x=>x.v===i);A.picks.push({v:i,r:q+1,of:r.length,sc:SC(r,r[q].s),top:r.slice(0,3).map(x=>x.v),mine:C.owned(G,0),g:clone(G)});C.act(G,{k:'sett',v:i});drawA()}else{A.picks[A.picks.length-1].road=roadCmp(G,G.last,i);C.act(G,{k:'road',e:i});goA()}}
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
// Confronto fra due incroci: le due o tre voci che pesano di piu', e che cosa si perde.
function cmp(G,mine,a,b){const A1=C.parts(G,[...mine,a]),B1=C.parts(G,[...mine,b]),pa=A1.pr,pb=B1.pr,k=x=>x.filter(n=>n).length,d=Object.keys(A1.o).map(n=>[n,A1.o[n]-B1.o[n]]);
  const po=v=>G.ports.filter(o=>T.e[o.e].a===v||T.e[o.e].b===v).map(o=>o.t===5?'porto 3:1':'porto 2:1 di '+RES[o.t])[0];
  const say=(n,x,y,v,w)=>{const nw=RES.filter((_,i)=>x[i]&&!y[i]);return{
    pips:sum(x)>sum(y)&&`<b>Rende di più:</b> ${sum(x)} pallini contro ${sum(y)}.`,
    qual:(()=>{const r=[0,1,2,3,4].filter(i=>x[i]>y[i]).sort((p,q)=>A1.sc[q]*(x[q]-y[q])-A1.sc[p]*(x[p]-y[p]))[0];return r!==undefined&&`<b>Risorsa più preziosa qui:</b> ${RES[r]}, ${x[r]} pallini contro ${y[r]}.`})(),
    div:k(x)>k(y)?`<b>Più varietà:</b> ${k(x)} risorse contro ${k(y)}${nw.length?', aggiunge '+lst(nw):''}.`:'<b>Più equilibrio:</b> nessuna risorsa resta troppo debole.',
    exp:'<b>Legno e argilla insieme:</b> strade e colonie senza scambi.',
    cit:'<b>Grano e minerale insieme:</b> città prima.',
    rep:'<b>Numeri più vari:</b> meno turni a vuoto.',
    port:po(v)&&`<b>Ha un ${po(v)}:</b> cambi a prezzo migliore.`}[n]};
  const pro=d.filter(x=>x[1]>.25).sort((x,y)=>y[1]-x[1]).map(x=>say(x[0],pa,pb,a,b)).filter(Boolean).slice(0,3),con=d.filter(x=>x[1]<-.6).sort((x,y)=>x[1]-y[1]).map(x=>say(x[0],pb,pa,b,a)).filter(Boolean)[0];
  return(pro.length?`<ul>${pro.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>Valgono quasi uguale.</p>')+(con?`<p class="sm mut">A favore dell’altro: ${con.replace(/<\/?b>/g,'').replace(/^./,c=>c.toLowerCase())}</p>`:'')}
function why(G,p){const ok=p.r===1,a=p.top[0],b=ok?p.top[1]:p.v;
  return`<p><b>${ok?'':'Meglio '+vdesc(G,a)+'.'}</b> ${ok?`Perché batte il 2° (${vdesc(G,b)})`:`Perché batte il tuo (${vdesc(G,b)})`}${p.mine.length?', contando anche la prima colonia':''}:</p>${cmp(G,p.mine,a,b)}`}
const fair=g=>{g=clone(g);g.deck=mix(g.deck);return g};
function simA(){const me=A,base=clone(A.G),bs=clone(A.snap);while(bs.phase==='setup')C.act(bs,C.botAct(bs,bs.cur));me.sim={a:0,b:0,n:0};
  const step=()=>{if(A!==me)return;const t=Date.now();while(me.sim.n<100&&Date.now()-t<120){me.sim.a+=C.playout(fair(base))===0;me.sim.b+=C.playout(fair(bs))===0;me.sim.n++}if(shk==='simA')shRe();if(me.sim.n<100)setTimeout(step,20)};setTimeout(step,30)}

let L=null;
function newL(){L={i:0,ok:0,done:false};nextL()}
function nextL(){const G=C.newGame(),r=C.rank(G,0),n=r.length,at=(a,b)=>r[Math.floor(a+Math.random()*(b-a))];
  const s=[at(0,2),at(6,12),at(12,22),at(20,32)];L.G=G;L.q=mix(s);L.best=s[0].v;L.r=r;L.a=null;drawL()}
function ansL(v){if(L.a!=null)return;L.a=v;if(v===L.best)L.ok++;drawL()}
let M=null,timer=null;
const blank=()=>[0,0,0,0,0],list=a=>a.map((n,i)=>n?n+' '+RES[i]:'').filter(Boolean).join(' e ');
// Posizioni di partenza: partite vere fra bot, fermate quando la situazione corrisponde.
function posM(k){let bk=null;for(let n=0;n<150;n++){const G=C.newGame();G.start=G.cur=Math.floor(Math.random()*4);
    while(G.phase!=='over'&&G.turn<100){if(G.cur===0&&G.phase==='roll'){const v=[0,1,2,3].map(p=>C.vp(G,p,p===0)),o=Math.max(...v.slice(1));
        if(k==='me'&&G.turn>=26&&G.turn<=44&&v[0]>=4&&v[0]<=6&&o<=6&&Math.abs(o-v[0])<=1)return G;
        if(k==='ri'&&G.turn>=30&&o>=6&&o<=7&&o-v[0]>=3)return G;
        if(k==='fi'&&v[0]>=7&&v[0]<=8&&o>=7&&o<=8)return G;bk=bk||(G.turn>=30?clone(G):null)}
      C.act(G,C.botAct(G,C.actor(G)))}}return bk}
function newF(k,seat,g){const G=g?clone(g):k==='ap'?C.newGame():posM(k);if(!g&&k==='ap'){const s=seat==='r'?Math.floor(Math.random()*4):+seat;G.start=G.cur=(4-s)%4}
  G.deck=mix(G.deck);newM('t',false,G);M.frag={k,seat,left:FRAGS[k].r,g0:clone(G),base:k==='ap'?null:clone(G),v0:k==='ap'?2:C.vp(G,0)};M.log=[FRAGS[k].o];step()}
function estF(){const me=M,f=me.frag,G=clone(me.G),done=G.phase==='over';f.est={a:0,b:0,n:0};
  const go=()=>{if(M!==me)return;const t=Date.now();while(f.est.n<100&&Date.now()-t<120){f.est.a+=C.playout(fair(f.base))===0;if(!done)f.est.b+=C.playout(fair(G))===0;f.est.n++}
    if(shk==='res')shRe();if(f.est.n<100)setTimeout(go,20);else keepM()};setTimeout(go,40)}
function newM(lv,tour,G0){clearTimeout(timer);const G=G0||C.newGame();if(!G0)G.start=G.cur=Math.floor(Math.random()*4);if(lv==='f')for(let i=1;i<4;i++)G.P[i].noise=.3;M={G,lv,tour,log:[],mode:null,off:null,ref:[],gv:blank(),gt:blank(),ans:null,undo:[],hint:'',hints:0,fast:M?.fast||false,rec:false,rev:[],myT:0};if(!G0){say('Comincia '+(G.start?'il '+PN[G.start]:'tu')+'.');step()}}
const say=t=>{M.log.unshift(t);M.log=M.log.slice(0,80)};
function keepM(){try{localStorage.setItem('catan-match',JSON.stringify(M))}catch(e){}}
const who=p=>p?'Il '+PN[p]:'Tu',vb=(p,a,b)=>p?a:b;
function doM(a){const G=M.G,p=a.k==='disc'?a.p:G.cur,lr=G.lr,la=G.la,setup=G.phase==='setup';if(a.k==='end'&&p===0)M.myT++;const r0=[...G.P[0].res],r=C.act(G,a),W=who(p)+' ',ms=(setup?650:EVT[a.k])*[1,.4,.04][+M.fast||0];M.up=G.P[0].res.map((x,i)=>x-r0[i]);M.fx=posOf(a);M.wait=ms;if(setup&&G.phase!=='setup')M.pause=true;if(!setup)showEv('ev-ma',a.k==='end'?(G.cur===0&&G.phase!=='over'?'<b class="tot">Tocca a te!</b>':''):evOf(G,a,r,p),a.k==='end'?900:ms+(p?0:500));
  if(a.k==='roll'){const n=G.dice[0]+G.dice[1];M.glow=n;say(`${W}${vb(p,'tira','tiri')} ${n}.`+(n!==7&&r?r.map((x,i)=>sum(x)?` ${PN[i]}: ${list(x)}.`:'').join('')||' Nessuno riceve carte.':''))}
  else if(a.k==='sett')say(`${W}${vb(p,'costruisce','costruisci')} una colonia (${vdesc(G,a.v)}).`);
  else if(a.k==='city')say(`${W}${vb(p,'costruisce','costruisci')} una città (${vdesc(G,a.v)}).`);
  else if(a.k==='road'&&!setup)say(`${W}${vb(p,'costruisce','costruisci')} una strada.`);
  else if(a.k==='buy')say(p?`${W}compra una carta sviluppo.`:`Hai pescato: ${DEV[r]}.`);
  else if(a.k==='rob'||a.k==='kn')say(`${W}${a.k==='kn'?vb(p,'gioca','giochi')+' un cavaliere e ':''}${vb(p,'mette','metti')} il brigante su ${TN[G.hex[a.h].t].toLowerCase()} ${G.hex[a.h].n||''}`+(a.q>=0&&r>=0?`, ${vb(p,'ruba','rubi')} ${p===0||a.q===0?'1 '+RES[r]:'una carta'} ${a.q?'al '+PN[a.q]:'a te'}.`:'.'));
  else if(a.k==='disc')say(`${W}${vb(p,'scarta','scarti')} ${list(a.d)}.`);
  else if(a.k==='bank')say(`${W}${vb(p,'cambia','cambi')} con la banca ${RES[a.g]} per 1 ${RES[a.w]}.`);
  else if(a.k==='swap')say(`${W}${vb(p,'dà','dai')} ${list(a.g)} ${a.q?'al '+PN[a.q]:'a te'} per ${list(a.w)}.`);
  else if(a.k==='mono')say(`${W}${vb(p,'gioca','giochi')} Monopolio su ${RES[a.r]}: ${r} carte.`);
  else if(a.k==='yop')say(`${W}${vb(p,'gioca','giochi')} Anno dell’abbondanza: ${a.r.map(x=>RES[x]).join(', ')}.`);
  else if(a.k==='rb')say(`${W}${vb(p,'gioca','giochi')} Costruzione di strade.`);
  if(G.lr!==lr)say(G.lr<0?'Nessuno ha più la strada più lunga.':`Strada più lunga ${G.lr?'al '+PN[G.lr]:'a te'}: 2 punti.`);
  if(G.la!==la)say(`Esercito più grande ${G.la?'al '+PN[G.la]:'a te'}: 2 punti.`);
  if(M.frag){if(setup&&G.phase!=='setup')M.frag.base=clone(G);if(a.k==='end'&&p===0&&M.frag.left&&--M.frag.left===0)M.fin=true}
  if(a.k==='end'){M.ref=[];M.ans=null;M.undo=[];M.gv=blank();M.gt=blank()}
  M.hint=''}
let skip=null;
function step(){clearTimeout(timer);skip=null;if(F)return;const G=M.G;if(G.phase==='setup'&&!M.g0)M.g0=clone(G);keepM();if(M.pause)return setupV();if(shk==='valM')return drawM();
  if(M.frag&&(M.fin||G.phase==='over')){M.fin=true;if(!M.rec){M.rec=true;log('f');say(G.phase==='over'?(G.win?`Vince il ${PN[G.win]}.`:'Hai vinto!'):'Fine dello spezzone.');keepM()}drawM();if((M.frag.est?.n||0)<100)estF();return}
  if(G.phase==='over'){if(!M.rec){M.rec=true;const v=[0,1,2,3].map(p=>C.vp(G,p));const x={t:Date.now(),w:G.win===0?1:0,vp:v[0],pos:1+v.filter((y,i)=>i&&(y>v[0]||i===G.win)).length,pct:v[0]/sum(v),h:M.hints};S.ms.push(x);if(M.tour)S.tour.push(x);log('m');say(G.win?`Vince il ${PN[G.win]}.`:'Hai vinto!');keepM()}return drawM()}
  drawM();if(C.actor(G)===0||M.off||tab!=='partita')return;
  skip=()=>{clearTimeout(timer);skip=null;const p=C.actor(G),a=C.botAct(G,p,{human:0,refused:M.ref});
    if(a.k==='swap'&&a.q===0){M.off=a;return step()}doM(a);step()};timer=setTimeout(()=>skip&&skip(),M.wait||60)}
let JB=null;
// le posizioni pesano: le tengo solo per i piazzamenti e le ultime mosse
const rec=r=>{if(r)M.rev=[...M.rev,r].map((x,i,l)=>x.g&&i>3&&i<l.length-6?{...x,g:null}:x).slice(0,120)};
function mine(a){if(['sett','road','city','bank'].includes(a.k)&&!(M.G.phase==='setup'&&a.k==='road')){M.undo.push(JSON.stringify([M.G,M.log,M.rev.length]))}else M.undo=[];M.mode=null;M.rq=null;JB=null;{const g=clone(M.G),r=judge(a);if(r)rec({...r,g,a:{...a,goal:undefined},b:JB&&{...JB,goal:undefined}})}doM(a);if(M.G.free>0)M.mode='road';step()}
function think(off){const G=M.G,o=G.P[0].noise,f=G.offers;G.P[0].noise=0;G.offers=off;const a=C.botAct(G,0);G.offers=f;G.P[0].noise=o;return a}
function tell(a){const G=M.G;return{sett:()=>`Colonia su ${vdesc(G,a.v)}.`,road:()=>{const v=[T.e[a.e].a,T.e[a.e].b].find(x=>G.vo[x]!==0&&!T.v[x].e.some(e=>e!==a.e&&G.eo[e]===0));return'Strada verso '+(v===undefined?'la tua rete':vdesc(G,v))+'.'},city:()=>`Città su ${vdesc(G,a.v)}.`,buy:()=>'Compra una carta sviluppo.',roll:()=>'Tira i dadi.',end:()=>'Chiudi il turno.',swap:()=>`Offri ${list(a.g)} per ${list(a.w)}: ${a.q?'il '+PN[a.q]:''} dovrebbe accettare.`,bank:()=>`Cambia ${C.rates(G,0)[a.g]} ${RES[a.g]} con la banca per 1 ${RES[a.w]}.`,kn:()=>`Gioca il cavaliere e sposta il brigante su ${TN[G.hex[a.h].t].toLowerCase()} ${G.hex[a.h].n||''}.`,rob:()=>`Brigante su ${TN[G.hex[a.h].t].toLowerCase()} ${G.hex[a.h].n||''}${a.q>0?', ruba al '+PN[a.q]:''}.`,disc:()=>`Scarta ${list(a.d)}.`,mono:()=>`Gioca Monopolio su ${RES[a.r]}.`,yop:()=>`Gioca Anno dell’abbondanza: ${a.r.map(x=>RES[x]).join(' e ')}.`,rb:()=>'Gioca Costruzione di strade.'}[a.k]()}
// motivo della mossa in una frase
function reason(a){const G=M.G,me=G.P[0],g=a.goal,P=v=>sum(C.prodOf(G,v)),mp=C.income(G,0),nw=v=>RES.filter((_,i)=>C.prodOf(G,v)[i]&&!mp[i]);
  const aim=g=>!g?'':g.k==='city'?`la città vale 1 punto e raddoppia ${P(g.v)} pallini`:g.k==='sett'?`la colonia vale 1 punto e aggiunge ${P(g.v)} pallini${nw(g.v).length?', con '+lst(nw(g.v))+' che non produci':''}`:g.k==='lr'?'la strada più lunga vale 2 punti':`oltre metà del mazzo iniziale sono cavalieri e un quinto punti vittoria${me.kn+me.dev[0]+me.fresh[0]>=2&&G.la!==0?', e sei vicino all’esercito più grande':''}`;
  const block=()=>{const h=G.hex[a.h],q=[1,2,3].map(p=>[p,sum(T.h[a.h].v.map(v=>G.vo[v]===p?G.vc[v]*pip(h.n):0))]).sort((x,y)=>y[1]-x[1])[0];return q[1]?`toglie ${q[1]} pallini al ${PN[q[0]]}, che ha ${pl(C.vp(G,q[0],false),'punto','punti')}`:'è l’esagono che ti costa meno'};
  if(G.phase==='setup')return a.k==='sett'?`è l’incrocio con il valore più alto: ${P(a.v)} pallini`:'porta verso il miglior incrocio libero a due passi';
  const miss=g?RES.map((r,i)=>[r,g.cost[i]-me.res[i]]).filter(x=>x[1]>0).map(x=>x[1]+' '+x[0]):[];const ms=lst(miss),mv=miss.length>1||!/^1 /.test(miss[0]||'1 ')?'mancano':'manca',gn=g?{city:'una città',sett:'una colonia',buy:'una carta sviluppo',lr:'la strada più lunga'}[g.k]:'';
  switch(a.k){case'roll':return'prima dei dadi non hai carte utili da giocare';case'disc':return'tieni le carte del prossimo acquisto';
    case'rob':return block();case'kn':return(T.h[G.rob].v.some(v=>G.vo[v]===0)?'libera il tuo esagono bloccato e ':G.la!==0&&me.kn+1>=3&&(G.la<0||me.kn+1>G.P[G.la].kn)?'prendi l’esercito più grande (2 punti) e ':'')+block();
    case'end':return miss.length?`ti ${mv} ancora ${ms} per ${gn}, e spendere altro ti rallenterebbe`:'spendere adesso ti rallenterebbe';
    case'mono':return`gli altri ne hanno ${sum(G.P.map((p,q)=>q?p.res[a.r]:0))} in tutto`;
    case'swap':case'bank':return miss.length?`ti ${mv} ${ms} per ${gn}, e quello che cedi ti avanza`:'quello che cedi ti avanza';
    default:return aim(g)}}
function hint(){const G=M.G,a=think(0),t=tell(a);M.hints++;const g=a.goal;
  const wy=reason(a);M.hint=t+(wy?' '+cap(wy)+'.':'');M.hm=a.k==='road'?{e:a.e}:a.v!==undefined?{v:a.v}:null;drawM()}
// un caso appena visto (giusto o sbagliato) non torna prima di altri cinque
let recent=[];const fresh=l=>{const f=l.filter(x=>!recent.includes(x.id));return f.length?f:l.filter(x=>x.id!==recent[0])},seen=id=>{recent=[id,...recent.filter(x=>x!==id)].slice(0,5)};
// ================= casi =================
let Q=null,qc='*';
function nextQ(){const z=Math.random()<.4?0:1.5,ls=CASES.filter(x=>qc==='*'||x.c===qc),st=x=>{const s=S.cs[x.id];return!s?1:s[2]?2+s[0]:z};
  const f=fresh(ls),min=Math.min(...f.map(st)),q=pick(f.filter(x=>st(x)===min));seen(q.id);Q={q,o:mix([0,1,2,3]),a:null};drawQ()}
let B=null,bm='inf',bk='*',bs=0;
function nextB(){let c;if(bm==='rac'){const z=Math.random()<.4?0:1.5,st=x=>{const v=S.cs[x.id];return!v?1:v[2]?2+v[0]:z},l=BOARDS.filter(x=>(bk==='*'||x.k===bk)),r=l.length>1?fresh(l):l,m=Math.min(...r.map(st));c=clone(r.find(x=>st(x)===m));seen(c.id)}
  else{let k=bk;if(k==='*'){ // piu' spesso i tipi in cui sbagli
      const ks=Object.keys(GN.KINDS).filter(x=>x!==B?.c.k),w=ks.map(x=>{const g=S.gt[x]||[0,0];return .25+1-(g[0]+1)/(g[1]+2)});let r=Math.random()*sum(w);k=ks[ks.length-1];for(let i=0;i<ks.length;i++)if((r-=w[i])<0){k=ks[i];break}}
    c=GN.make(k)}
  B={c,a:null,sim:null};drawB()}
function ansB(i){if(B.a!==null)return;const c=B.c,ok=i===c.b;B.a=i;bs=ok?bs+1:0;const g=S.gt[c.k]||[0,0];S.gt[c.k]=[g[0]+ok,g[1]+1];
  if(c.id){const v=S.cs[c.id]||[0,0,0];v[ok?0:1]++;v[2]=ok?1:0;S.cs[c.id]=v}log('c');drawB()}
function whyB(c,a){const g=c.o[c.b],wrong=a===c.b?null:c.o[a];
  if(['p1','p2','exp'].includes(c.k)){const mine=C.owned(c.G,0),o=wrong||c.o.filter(x=>x!==g).sort((x,y)=>C.setVal(c.G,[...mine,y.v])-C.setVal(c.G,[...mine,x.v]))[0],L=x=>'ABCD'[c.o.indexOf(x)];
    const dist=c.k==='exp'&&g.d<o.d?`<p><b>È più vicino:</b> ${g.d?pl(g.d,'strada','strade'):'nessuna strada'} da costruire, contro ${o.d}.</p>`:'',better=C.setVal(c.G,[...mine,g.v])>=C.setVal(c.G,[...mine,o.v]);
    return`<p>Perché ${L(g)} batte ${L(o)}${mine.length?', contando ciò che hai già':''}:</p>${dist}${dist&&!better?'<p>L’altro rende di più, ma arrivarci costa troppo tempo.</p>':dist?cmp(c.G,mine,g.v,o.v).replace('<p>Valgono quasi uguale.</p>',''):cmp(c.G,mine,g.v,o.v)}`}
  return GN.why(c)}
function simB(){const me=B,c=B.c;B.sim={w:c.o.map(()=>0),n:0};shRe();const go=()=>{if(B!==me||tab!=='tabellone')return;const t=Date.now();while(me.sim.n<80&&Date.now()-t<120){c.o.forEach((_,i)=>me.sim.w[i]+=GN.trial(c,i));me.sim.n++}if(shk==='whyB')shRe();if(me.sim.n<80)setTimeout(go,20)};setTimeout(go,30)}

// ================= piazzamento: schermo =================
const roadGoal=(G,v,e)=>{const w=T.e[e].a===v?T.e[e].b:T.e[e].a;let b=null;if(G.vo[w]<0)for(const x of T.v[w].n)if(x!==v&&C.freeV(G,x)){const s=C.setVal(G,[x]);if(!b||s>b.s)b={v:x,s}}return b};
function roadCmp(G,v,e){const l=T.v[v].e.filter(x=>G.eo[x]<0).map(x=>({e:x,g:roadGoal(G,v,x)})).filter(x=>x.g).sort((a,b)=>b.g.s-a.g.s),m=l.find(x=>x.e===e),b=l[0];if(!b)return{lv:'ok',why:'Nessuna direzione utile rimasta.'};
  const ps=x=>sum(C.prodOf(G,x)),lv=!m?'bad':m.g.s>=b.g.s-1e-9?'ok':m.g.s>=b.g.s*.85?'good':'bad';
  return{lv,e:b.e,why:lv==='ok'?`Punta a ${vdesc(G,b.g.v)}: ${ps(b.g.v)} pallini.`:`Meglio verso ${vdesc(G,b.g.v)} (${ps(b.g.v)} pallini)${m?`: la tua porta a ${vdesc(G,m.g.v)} (${ps(m.g.v)})`:': la tua non porta a un incrocio libero'}.`}}
function drawA(){const G=A.G,mt=!A.done,k=G.last<0?'sett':'road',o={on:clickA},sh=A.show!=null?A.picks[A.show]:null;
  if(sh){o.marks=sh.top.map((v,j)=>({v,l:(j+1)+'°',c:j?'#d8f0f5':'#ffe04d',ring:1})).reverse()}
  else if(mt){if(k==='road')o.te=C.legal(G,0,'road');else if(A.heat){const r=C.rank(G,0);o.heat=r.map(x=>({v:x.v,n:SC(r,x.s)})).filter(x=>x.n>=25);o.tv=C.legal(G,0,'sett')}else o.tv=C.legal(G,0,'sett')}
  board($('b-pl'),G,o);
  seg('t-pl',[['piazzamento','Piazzamento'],['lampo','Lampo']],bt('seats',SR?`Serie ${Math.min(4,SR.sc.length+(A.done&&!A.re?0:1))}/4`:`Posto ${aSeat==='r'?'casuale':+aSeat+1+'°'}`));
  $('o-pl').innerHTML=`<div class="ord" aria-label="Ordine di piazzamento: tu sei il ${A.seat+1}°">${[0,1,2,3,3,2,1,0].map((p,i)=>`<i class="${mt&&G.step===i?'cur':G.step>i?'dn':''}" style="background:${PC[(p-A.seat+4)%4]}"></i>`).join('')}</div>`;
  const n=A.picks.length,val=act('val','val','Valuta','','',!n);let h;
  if(mt)h=`<p class="msg">Sei il ${A.seat+1}° · ${k==='road'?'scegli la strada':(n?'seconda':'prima')+' colonia'}</p>${n&&k==='sett'?`<div>${chips(tally(G,[A.picks[0].v]))}</div>`:''}<div class="g4">${val}${act('heat','help','Valori','',A.heat?'on':'',k==='road')}${act('un','undo','Annulla','','',k!=='road')}${act('new','swap','Nuovo')}</div>`;
  else{const s=Math.round(sum(A.picks.map(x=>x.sc))/2),t=tally(G,A.picks.map(p=>p.v));
    h=`<div class="row"><span class="sc">${s}</span><div style="flex:1"><p class="msg">${s>=90?'Da torneo':s>=70?'Buono':s>=45?'Discreto':'Da rivedere'}</p><span class="sm mut">${sum(t)} pallini, ${t.filter(x=>x).length} risorse</span></div></div><div>${chips(t)}</div><div class="g4">${val}${act('sim','gioca','Simula')}${act('again','undo','Riprova')}${act('new','menu',SR&&SR.sc.length>=4?'Fine serie':'Avanti','','go').replace('<svg','<svg style="transform:scaleX(-1)"')}</div>`}
  $('p-pl').innerHTML=h;
  const f=(a,x)=>{if(a==='tab')location.hash=x;if(a==='seats')seats();if(a==='new'){if(SR&&SR.sc.length>=4)serEnd();else newA()}if(a==='un'){A.G=A.un;A.picks.pop();drawA()}if(a==='heat'){A.heat=!A.heat;drawA()}if(a==='again'){A={G:clone(A.snap),seat:A.seat,picks:[],snap:A.snap,heat:false,re:true};drawA()}if(a==='val')valA(A.picks.length-1);if(a==='sim')simS()};acts($('p-pl'),f);acts($('t-pl'),f)}
function valA(i){A.show=i;drawA();sheetOn('valA',()=>{const p=A.picks[A.show],lv=p.r===1?'ok':p.sc>=80?'good':'bad';return['Valuta',`${A.picks.length>1?`<div class="g2">${[0,1].map(j=>bt('pk',(j?'Seconda':'Prima')+' colonia',j,A.show===j?'on':'')).join('')}</div>`:''}<h3 class="${LV[lv][1]}" style="margin-top:12px">${LV[lv][0]} · ${p.sc}/100</h3><p class="sm mut">${p.r}ª scelta su ${p.of}. Sul tabellone vedi le prime tre.</p>${why(A.G,p)}${bt('film',`<span class="row">${ic('play')} ${lv==='ok'?'Guarda che cosa succede dopo':'Simula: la tua contro la migliore'}</span>`,'','fb')}${p.road?`<h3 class="${LV[p.road.lv][1]}">Strada: ${LV[p.road.lv][0].toLowerCase()}</h3><p>${p.road.why}</p>`:''}<details><summary>Da ${SEATS[A.seat].n}</summary><p>${SEATS[A.seat].g}</p></details>`]},(a,x)=>{if(a==='pk'){A.show=+x;drawA();shRe()}if(a==='film'){const p=A.picks[A.show];filmCmp(p.g,{k:'sett',v:p.v},p.r===1?null:{k:'sett',v:p.top[0]})}})}
function simS(){if(!A.sim)simA();sheetOn('simA',()=>{const m=A.sim;return['Prova sul campo',`${bar('Il tuo',m.a,Math.max(1,m.n/2),m.n?pc(m.a/m.n):'–','r')}${bar('Consigliato',m.b,Math.max(1,m.n/2),m.n?pc(m.b/m.n):'–')}<p class="mut sm">${m.n<100?m.n*2+' partite su 200…':'Vittorie su 100 partite ciascuno. '+(Math.abs(m.a-m.b)<13?'Differenza piccola: può essere fortuna.':m.b>m.a?'Differenza netta: studia l’alternativa.':'Il tuo ha reso di più.')}</p>`]})}
function seats(){const av=i=>{const l=S.pl.filter(x=>x.k===i).slice(-10);return l.length?Math.round(sum(l.map(x=>x.s))/l.length)+'/100':'da provare'};
  sheetOn('seats',()=>['Da quale posto?',`<div class="li" style="display:grid;gap:8px">${SEATS.map((x,i)=>bt('seat',`<span>${x.n} a piazzare</span><span class="mut">${av(i)}</span>`,i,!SR&&aSeat===String(i)?'on':'')).join('')}${bt('seat','Casuale','r',!SR&&aSeat==='r'?'on':'')}${bt('series','Serie: tutti e quattro','','go')}${A.snap?bt('same',`Stesso tabellone da ${(A.seat+1)%4+1}°`):''}</div>`],(a,x)=>{A.show=null;const y=A;sheetOff();if(a==='seat'){SR=null;aSeat=x;newA()}if(a==='series'){SR={sc:[]};newA()}if(a==='same'){SR=null;newA({seat:(y.seat+1)%4,map:y.snap})}})}
function serEnd(){const w=SR.sc.indexOf(Math.min(...SR.sc)),sc=SR.sc;sheetOn('ser',()=>['Serie finita',`${sc.map((v,j)=>bar(SEATS[j].n+' a piazzare',v,100,v+'/100',j===w?'r':'')).join('')}<p>Media ${Math.round(sum(sc)/4)}. Allena di più il ${SEATS[w].n} posto.</p>${bt('series','Altra serie','','go')}`],()=>{SR={sc:[]};sheetOff();newA()})}

// ================= lampo: schermo =================
function drawL(){seg('t-la',[['piazzamento','Piazzamento'],['lampo','Lampo']]);const an=L.a!=null&&!L.done,f=(a,x)=>{if(a==='tab')location.hash=x;if(a==='new')newL();if(a==='v')ansL(+x);if(a==='why')whyL();if(a==='next'){L.i++;if(L.i>9){L.done=true;log('l');drawL()}else nextL()}};acts($('t-la'),f);acts($('p-la'),f);
  if(L.done){board($('b-la'),L.G);$('p-la').innerHTML=`<div class="row"><span class="sc">${L.ok}/10</span><p class="msg">${L.ok>=9?'Occhio da torneo':L.ok>=7?'Buon occhio':'Conta i pallini, poi la varietà'}</p></div>${bt('new','Altra serie','','go')}`;return}
  board($('b-la'),L.G,{marks:L.q.map((x,i)=>({v:x.v,l:'ABCD'[i],c:an?(x.v===L.best?'#8be0a6':x.v===L.a?'#ff9d8c':'#fff'):'#ffe04d',k:!an})),on:(k,v)=>ansL(v)});
  $('p-la').innerHTML=`<div class="row sp"><p class="msg">${an?(L.a===L.best?'<span class="ok">Giusto</span>':`<span class="bad">Era ${'ABCD'[L.q.findIndex(x=>x.v===L.best)]}</span>`):'Quale incrocio vale di più?'}</p><span class="mut sm">${L.i+1}/10 · ${L.ok} giuste</span></div>${an?`<div class="g2">${bt('why','Perché?')}${bt('next',L.i<9?'Avanti':'Risultato','','go')}</div>`:`<div class="g4">${L.q.map((x,i)=>bt('v','ABCD'[i],x.v)).join('')}</div>`}`}
function whyL(){const o=L.a===L.best?L.q.filter(x=>x.v!==L.best).sort((x,y)=>y.s-x.s)[0].v:L.a,n=v=>'ABCD'[L.q.findIndex(x=>x.v===v)];
  sheetOn('whyL',()=>[`Perché ${n(L.best)} batte ${n(o)}`,cmp(L.G,[],L.best,o)+L.q.map((x,i)=>{const p=C.prodOf(L.G,x.v);return`<p><b>${'ABCD'[i]}</b> · ${SC(L.r,x.s)}/100 · ${chips(p)}</p>`}).join('')])}

// ================= valutazione delle mosse in partita =================
function judge(a){let bp=null,sc;const G=M.G,me=G.P[0],t=a.k==='end'?'Fine turno.':a.k==='swap'?`Dai ${list(a.g)} al ${PN[a.q]} per ${list(a.w)}.`:tell(a),R=(lv,b,w,html)=>({n:M.myT+1,sc,lv,at:posOf(a),to:lv==='ok'?null:bp,me:t,best:lv==='ok'?'':b,why:w,html});
  if(G.phase==='setup'){if(a.k==='sett'){const r=C.rank(G,0),q=r.findIndex(x=>x.v===a.v),s=SC(r,r[q].s);bp={v:r[0].v};JB={k:'sett',...bp};sc=s;return R(q?s>=80?'good':'bad':'ok','Colonia su '+vdesc(G,r[0].v)+'.','',cmp(G,C.owned(G,0),r[0].v,q?a.v:r[1].v))}
    const c=roadCmp(G,G.last,a.e);if(c.e!==undefined){bp={e:c.e};JB={k:'road',e:c.e}}return R(c.lv,c.e!==undefined?tell({k:'road',e:c.e}):'',c.why)}
  if(a.k==='roll'){const b=think(0);JB=b;return b.k==='kn'?{...R('bad',tell(b),reason(b)),me:'Dadi tirati subito.'}:null}
  if(a.k==='rob'||a.k==='kn'){const r=G.hex.map((_,i)=>i).filter(i=>i!==G.rob).map(i=>C.robScore(G,0,i)).sort((x,y)=>y.s-x.s),m=r.find(x=>x.h===a.h),b={k:'rob',h:r[0].h,q:r[0].q};bp={h:r[0].h};JB={k:a.k,...bp,q:r[0].q};return R(m.s>=r[0].s-1e-9?'ok':m.s>=r[0].s*.75?'good':'bad',tell(b),reason(b))}
  const hs=h=>C.handScore(G,0,h);
  if(a.k==='disc'){const d=C.bestDisc(G,0),x=hs(C.addC(me.res,a.d,-1)),y=hs(C.addC(me.res,d,-1));JB={k:'disc',p:0,d};return R(x>=y*.995?'ok':x>=y*.93?'good':'bad',tell({k:'disc',d}),reason({k:'disc'}))}
  const b=think(a.k==='bank'||a.k==='swap'?0:3),same=b.k===a.k&&b.v===a.v&&b.e===a.e;bp=posOf(b);JB=b;
  if(a.k==='end')return R(same?'ok':'bad',tell(b),reason(b));
  if(a.k==='bank'||a.k==='swap'){const af=z=>z.k==='bank'?C.addC(C.addC(me.res,[0,1,2,3,4].map(i=>i===z.g?C.rates(G,0)[i]:0),-1),[0,1,2,3,4].map(i=>+(i===z.w))):C.addC(C.addC(me.res,z.g,-1),z.w),x=hs(af(a)),y=b.k==='bank'||b.k==='swap'?hs(af(b)):0,z=hs(me.res);
    return R(x>=y*.98&&x>z*1.01?'ok':x>z*1.01?'good':'bad',tell(b),x>z*1.01&&x>=y*.98?'ti avvicina al prossimo obiettivo':reason(b))}
  if(['mono','yop','rb'].includes(a.k))return R(same&&JSON.stringify(b.r)===JSON.stringify(a.r)?'ok':'good',tell(b),reason(b));
  const gs=C.goals(G,0),g=gs.filter(x=>a.k==='road'?(x.k==='lr'&&x.e===a.e)||(x.k==='sett'&&x.path[0]===a.e):x.k===a.k&&x.v===a.v)[0];if(!gs.length)return null;
  const own=g?reason({...a,goal:g}):'non porta a nessun obiettivo vicino',cost=a.k==='buy'?COST.dev:COST[a.k],bc={city:COST.city,sett:COST.sett,road:COST.road,buy:COST.dev}[b.k],both=bc&&!G.free&&has(C.addC(me.res,cost,-1),bc),r=g?g.s/gs[0].s:0;
  return same||r>=.97?R('ok','',own):R(both||r>=.8?'good':'bad',tell(b),reason(b))}
function judgeOffer(f,yes){const G=M.G,q=G.cur,ok=C.accepts(G,0,q,f.g,f.w),L=C.vp(G,q,false)>=8;return{n:M.myT,lv:ok===yes?'ok':'bad',me:(yes?'Accettato':'Rifiutato')+`: ${list(f.g)} per ${list(f.w)} dal ${PN[q]}.`,best:ok===yes?'':ok?'Accettare.':'Rifiutare.',why:ok?'quella carta ti avvicina al prossimo obiettivo':L?`il ${PN[q]} è a ${C.vp(G,q,false)} punti, non va aiutato`:'non ti avvicina al tuo obiettivo'}}
const cap=s=>s.replace(/^./,c=>c.toUpperCase());
const dot=(c,l)=>`<b class="dt" style="background:${c}">${l}</b>`;
const rv=(r,i)=>`<h3 class="${LV[r.lv][1]}">${LV[r.lv][0]}</h3>${rvB(r,i)}`;
const rvB=(r,i)=>`<p>${r.at?dot('#fff','Tu')+' ':'<b>Tu:</b> '}${r.me}</p>${r.best?`<p>${r.to?dot('#ffe04d','★')+' ':''}<b>Meglio:</b> ${r.best}</p>`:''}${r.html?r.html:r.why?`<p><b>Perché:</b> ${r.why.replace(/\.$/,'')}.</p>`:''}${r.g?bt('film',`<span class="row">${ic('play')} ${r.lv==='ok'?'Guarda che cosa succede dopo':'Simula: la tua contro la migliore'}</span>`,i,'fb'):''}`;
function valM(){M.rs=null;sheetOn('valM',()=>{const l=M.rev||[];if(!l.length)return['Valuta','<p>Fai una mossa, poi torna qui: ti dico se era la migliore e perché.</p>'];const b=l.filter(x=>x.lv==='ok').length;
  return['Valuta',`<p class="mut sm">${b} mosse migliori su ${l.length}</p>${rv(l[l.length-1],l.length-1)}${l.length>1?`<h3 style="margin-top:14px">Mosse precedenti</h3>${l.slice(0,-1).reverse().slice(0,40).map((r,i)=>`<details><summary data-a="rv" data-x="${l.length-2-i}"><span class="${LV[r.lv][1]}">${{ok:'✓',good:'~',bad:'✗'}[r.lv]}&nbsp;</span>${r.me}</summary>${rv(r,l.length-2-i)}</details>`).join('')}`:''}<p class="mut sm">Giudizio del computer: buon riferimento, non una certezza.</p>`]},(a,x)=>{if(a==='rv'){M.rs=+x;drawM()}if(a==='film')filmR(M.rev[+x])});drawM()}

// ================= avvisi animati sul tabellone =================
const cds=a=>`<span class="cds">${a.flatMap((n,i)=>Array(Math.min(n,6)).fill(i)).map(card).join('')}</span>`;
const av=p=>`<span class="av" style="background:${PC[p]};color:${p===2?'#10242e':'#fff'}">${PN[p]}</span>`;
const posOf=z=>z.v!==undefined?{v:z.v}:z.e!==undefined?{e:z.e}:z.h>=0?{h:z.h}:null;
const one=(i,n=1)=>[0,1,2,3,4].map(k=>k===i?n:0);
const EVT={roll:2100,swap:2300,bank:1900,sett:1300,city:1400,road:900,buy:1200,rob:1800,kn:1900,mono:2200,yop:1900,rb:1200,disc:1000,end:120};
// a: azione gia' eseguita, r: esito, p: chi l'ha fatta
function evOf(G,a,r,p){const w=(t,x='')=>`<div class="evr">${av(p)}<b>${t}</b>${x}</div>`,pc=(f,t)=>w(t,`<svg class="pc" viewBox="-34 -40 68 66">${f(PC[p])}</svg>`);
  switch(a.k){
    case'roll':{const n=G.dice[0]+G.dice[1],g=Array.isArray(r)?r.map((x,i)=>sum(x)?`<div class="evr">${av(i)}${cds(x)}</div>`:'').join(''):'';return`<div class="evr dc">${die(G.dice[0])}${die(G.dice[1])}<b class="tot ${n===7?'sv':''}">${n}</b></div>${n===7?'<b>Brigante!</b>':g||'<span>Nessuna carta</span>'}`}
    case'swap':return`<div class="evr deal">${av(p)}${cds(a.g)}${ic('swap')}${cds(a.w)}${av(a.q)}</div>`;
    case'bank':return`<div class="evr deal">${av(p)}${cds(one(a.g,C.rates(G,p)[a.g]))}${ic('swap')}${cds(one(a.w))}<b>Banca</b></div>`;
    case'sett':return pc(house,'Colonia');case'city':return pc(city,'Città');case'road':return G.phase==='setup'?'':w('Strada');
    case'buy':return w(p?'Compra una carta sviluppo':DEV[r]);
    case'rob':case'kn':return w(a.k==='kn'?'Cavaliere!':'Sposta il brigante',a.q>=0&&r>=0?`<span>ruba</span>${p===0||a.q===0?cds(one(r)):'<span>1 carta</span>'}<span>a</span>${av(a.q)}`:'');
    case'mono':return w('Monopolio',cds(one(a.r))+`<b>×${r}</b>`);case'yop':return w('Anno dell’abbondanza',a.r.map(x=>cds(one(x))).join(''));
    case'rb':return w('2 strade gratis');case'disc':return w('Scarta',cds(a.d))}return''}
const evT={};
function showEv(id,h,ms){const el=$(id);clearTimeout(evT[id]);if(!h){el.innerHTML='';return}el.innerHTML=`<div class="evb">${h}</div>`;evT[id]=setTimeout(()=>{el.innerHTML=''},Math.max(ms,250))}
const handC=(res,up)=>`<div class="g5 hc">${RES.map((r,i)=>`<div class="${res[i]?'':'z'} ${res[i]>1?'pi':''} ${up&&up[i]>0?'up':''}" aria-label="${r}: ${res[i]}">${card(i)}<b>${res[i]}</b>${up&&up[i]>0?`<em>+${up[i]}</em>`:''}</div>`).join('')}</div>`;

// ================= simulazioni animate =================
// generatore casuale con seme: la stessa simulazione si ripete identica
function seeded(s,f){const R=Math.random;let t=s>>>0;Math.random=()=>{t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=R}}
function withG(G,f){const m=M;M={G};try{return f()}finally{M=m}}
const told=(G,a,p)=>a.k==='swap'?(p?`Accetti: dai ${list(a.w)}, ricevi ${list(a.g)}.`:`Dai ${list(a.g)} al ${PN[a.q]} per ${list(a.w)}.`):a.k==='end'?'Chiudi il turno.':withG(G,()=>tell(a));
// domanda per lo spettatore prima di una mossa importante
function askOf(G,a){const L=(o,q)=>o.length>1?{q,o}:null;
  if(a.k==='sett'&&G.phase==='setup'){const r=C.rank(G,0).filter(x=>x.v!==a.v);return L([a.v,r[6]?.v,r[14]?.v].filter(x=>x!==undefined).map(v=>({v})),'Tocca a te: dove piazzi?')}
  if(a.k==='rob'||a.k==='kn'){const r=G.hex.map((_,i)=>i).filter(i=>i!==G.rob&&i!==a.h).map(i=>C.robScore(G,0,i)).sort((x,y)=>y.s-x.s);return L([a.h,r[4].h,r[9].h].map(h=>({h})),'Dove metti il brigante?')}
  if(['sett','city','buy'].includes(a.k)){const c=k=>has(G.P[0].res,COST[k])&&(k==='dev'?G.deck.length:C.legal(G,0,k).length),nm={sett:'Colonia',city:'Città',buy:'Carta sviluppo'},o=[a.k,...['city','sett','buy'].filter(k=>k!==a.k&&c(k==='buy'?'dev':k))];return o.length>1?L([...o.map(k=>({t:nm[k]})),{t:'Tengo le carte'}],'Che cosa compri?'):null}
  return null}
function reel(G0,{first,turns=3,seed=1,ask=false}){return seeded(seed,()=>{const G=clone(G0),fr=[],dice=Array.from({length:400},()=>[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]);let dn=0,got=blank(),rolls=[],notes=[],mt=0,na=0,la=-9,noS=false;
  const push=(cap,x={})=>fr.push({G:clone(G),cap,rolls:[],...x}),flush=()=>{if(rolls.length)push((sum(got)?`Raccogli ${list(got)}.`:'Nessuna carta per te.')+notes.map(x=>' '+x).join(''),{rolls,glow:rolls[rolls.length-1],up:got});rolls=[];got=blank();notes=[]};
  for(let n=0;n<3000&&G.phase!=='over';n++){const p=C.actor(G),F=!!first,a=first||C.botAct(G,p,{noSwap:noS});first=null;
    if(a.k==='no'){G.offers++;noS=true;push('Rifiuti lo scambio.');continue}
    if(a.k==='roll'){if(F)push('Tiri subito i dadi.');const r=C.act(G,{k:'roll',d:dice[dn++%400]});rolls.push(G.dice[0]+G.dice[1]);if(Array.isArray(r))got=got.map((x,i)=>x+r[0][i]);continue}
    if(a.k==='end'){if(F)push('Chiudi il turno.');C.act(G,a);noS=false;if(p===0&&++mt>=turns)break;continue}
    if(p&&!F&&!(a.k==='swap'&&a.q===0)){const r=C.act(G,a);if((a.k==='rob'||a.k==='kn')&&a.q===0&&r>=0)notes.push(`Il ${PN[p]} ti ruba 1 ${RES[r]}.`);continue}
    flush();let q=null;if(ask&&!p&&na<7&&fr.length-la>3&&(q=askOf(G,a))){na++;la=fr.length;const b=q.o[0];q.o=mix(q.o);q.b=q.o.indexOf(b);push(q.q,{ask:q})}
    const wy=F||p||a.k==='swap'&&!a.goal?'':withG(G,()=>reason(a)),t=told(G,a,p)+(wy?' '+cap(wy)+'.':''),r=C.act(G,a);push(t,{fx:posOf(a),ev:['swap','bank','mono','yop','kn'].includes(a.k)?evOf(G,a,r,p):''})}
  flush();if(G.phase==='over')push(G.win===0?`Vinci con ${C.vp(G,0)} punti al giro ${Math.ceil(G.turn/4)}.`:`Vince il ${PN[G.win]}.`);
  return fr})}
let F=null,fT=null;
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function film(o){clearTimeout(timer);F={li:0,i:0,play:!still(),ans:null,...o};$('film').hidden=false;if(F.sim)simF();drawF()}
function filmOff(){if(!F)return;F=null;clearTimeout(fT);$('film').hidden=true;if(tab==='partita'&&M)step()}
// confronto: stessa posizione e stessi dadi, due mosse diverse
function filmCmp(g,mineA,bestA,n=3){const s=1+Math.floor(Math.random()*1e9),ls=[['La tua',mineA]];if(bestA)ls.push(['La migliore',bestA]);
  film({title:'E poi che succede?',lines:ls.map(([t,a])=>({t,fr:reel(g,{first:a,turns:n,seed:s})})),sim:{g,a:ls.map(x=>x[1]),w:ls.map(()=>0),n:0}})}
const filmR=r=>filmCmp(r.g,r.a,r.lv==='ok'?null:r.b);
function simF(){const me=F,s=me.sim,go=()=>{if(F!==me)return;const t=Date.now();while(s.n<80&&Date.now()-t<90){s.a.forEach((a,i)=>{const G=fair(s.g);a.k==='no'?G.offers=3:C.act(G,a);s.w[i]+=C.playout(G)===0});s.n++}drawFn();if(s.n<80)setTimeout(go,25)};setTimeout(go,500)}
function drawFn(){const s=F.sim,e=$('fi-n');if(!e)return;const L=F.lines[F.li].fr,end=F.i>=L.length-1;let h='';
  if(s&&end){const z=F.lines.map(l=>{const G=l.fr[l.fr.length-1].G;return[C.vp(G,0),sum(G.P[0].got),sum(C.income(G,0))]});h=`<table><tr><th>Dopo ${pl(F.turns||3,'giro','giri')}</th><th>Punti</th><th>Carte</th><th>Pallini</th></tr>${F.lines.map((l,i)=>`<tr><td>${l.t}</td>${z[i].map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`}
  if(s&&end)h+=F.lines.map((l,i)=>bar(l.t+': vince',s.w[i],Math.max(1,s.n*.6),s.n?pc(s.w[i]/s.n):'–',i?'r':'')).join('')+`<p class="mut sm">${s.n<80?s.n+' partite su 80…':'80 partite per mossa.'+(s.w.length>1&&Math.abs(s.w[0]-s.w[1])<12?' Differenza piccola, forse fortuna.':'')}</p>`;
  e.innerHTML=h}
function drawF(){clearTimeout(fT);const L=F.lines[F.li].fr,f=L[F.i],G=f.G,q=f.ask,an=q&&F.ans!==null,o={glow:f.glow,fx:f.fx,marks:[],hm:[]};
  if(q&&!q.o[0].t){const c=i=>!an?'#ffe04d':i===q.b?'#8be0a6':i===F.ans?'#ff9d8c':'#fff';q.o.forEach((x,i)=>x.v!==undefined?o.marks.push({v:x.v,l:'ABC'[i],c:c(i),k:!an}):o.hm.push({h:x.h,l:'ABC'[i],c:c(i),k:!an}))}
  else if(f.fx?.v!==undefined)o.marks.push({v:f.fx.v,c:'#ffe04d',ring:1});
  const ans=i=>{if(F.ans===null&&i>=0){F.ans=i;drawF()}};o.on=(k,i)=>ans(q?q.o.findIndex(x=>(k==='h'?x.h:x.v)===i):-1);
  board($('b-fi'),G,o);if(f.ev&&F.seen!==f){showEv('ev-fi',f.ev,1900)}else if(F.seen!==f)showEv('ev-fi','');F.seen=f;
  $('t-fi').innerHTML=bt('fx',ic('menu'),'','bk')+(F.lines.length>1?`<div class="seg">${F.lines.map((l,i)=>bt('fl',l.t,i,F.li===i?'on':'')).join('')}</div>`:`<h2 style="flex:1">${F.title}</h2>`);
  const nm=i=>q.o[i].t||'ABC'[i],cp=!an?f.cap:`<span class="${F.ans===q.b?'gok':'gno'}">${F.ans===q.b?'Giusto!':'Meglio '+nm(q.b)+'.'}</span> ${L[F.i+1]?.cap||''}`;
  $('p-fi').innerHTML=`<div class="pts">${[0,1,2,3].map(p=>`<span>${av(p)}<b>${C.vp(G,p,p===0)}</b></span>`).join('')}</div>${F.sim&&F.i>=L.length-1?'':handC(G.P[0].res,f.up)}<div class="cap ${F.sim&&F.i>=L.length-1?'end':''}" role="status">${f.rolls.length?`<div class="tk">${f.rolls.slice(-8).map(n=>`<i class="${n===6||n===8?'r':''}">${n}</i>`).join('')}</div>`:''}<p>${cp}</p></div>
   ${q&&!an?`<div class="row">${q.o.map((x,i)=>bt('fa',nm(i),i)).join('')}</div>`:`<div class="g4">${bt('fp',ic('prev'),'','',!F.i)}${bt('fr',ic(F.play?'pause':'play'),'','',F.i>=L.length-1)}<button data-a="${F.i>=L.length-1?'f0':'fn'}" class="go" style="grid-column:span 2">${F.i>=L.length-1?'Rivedi':'Avanti'}</button></div>`}
   <div class="pg"><i style="width:${(F.i+1)/L.length*100}%"></i></div><div id="fi-n"></div>`;drawFn();
  const go=d=>{F.i=Math.max(0,Math.min(L.length-1,F.i+d));F.ans=null;drawF()};
  const h=(a,x)=>{if(a==='fx')filmOff();if(a==='fl'){F.li=+x;F.i=0;F.ans=null;F.play=!still();drawF()}if(a==='fa')ans(+x);if(a==='fp'){F.play=false;go(-1)}if(a==='fn')go(1);if(a==='f0')go(-1e4);if(a==='fr'){F.play=!F.play;drawF()}};
  acts($('t-fi'),h);acts($('p-fi'),h);
  if(F.play&&!q&&F.i<L.length-1)fT=setTimeout(()=>go(1),1300+f.cap.length*32)}
// partite vere fra bot, scelte perche' mostrano bene un piano: basta il seme per rigiocarle
const LESS=[
 {t:'Città e sviluppo',s:467,pol:{dev:.9},u:'4 città con solo 4 incroci',d:'Piano: grano e minerale. Poche colonie, tutte trasformate in città.'},
 {t:'Espansione e strada lunga',s:107,pol:{lr:3},u:'6 incroci e la strada più lunga',d:'Piano: legno e argilla. Occupi spazio presto e chiudi con la strada più lunga.'},
 {t:'Sviluppo ed esercito',s:456,pol:{dev:2,army:1.5},u:'5 cavalieri e punti nascosti',d:'Piano: carte sviluppo. I cavalieri spostano il brigante, i punti restano coperti.'},
 {t:'Il porto',s:54,pol:null,u:'15 cambi 2 a 1 con la banca',d:'Piano: tanta produzione di una risorsa e il suo porto. Cambi 2 a 1 quello che avanza.'},
 {t:'Rimonta',s:539,pol:null,u:'da 3 punti sotto alla vittoria',d:'Parti indietro. Guarda come si recupera senza regalare scambi a chi è in testa.'}
];
function lesson(k){const l=LESS[k],G=seeded(l.s,()=>{const G=C.newGame();G.start=G.cur=l.s%4;return G});if(l.pol)G.P[0].pol=l.pol;
  const fr=reel(G,{turns:99,seed:l.s,ask:true});fr.unshift({G:clone(G),cap:l.d,rolls:[]});film({title:l.t,lines:[{t:l.t,fr}]})}

// ================= pausa dopo i piazzamenti =================
function planOf(G){const c=C.income(G,0),r=C.rates(G,0);return PLANS[c.some((x,i)=>x>=8&&r[i]===2)?2:Math.min(...c)>=2?3:c[3]+c[4]+c[2]*.4>=c[0]+c[1]+c[3]*.3?0:1]}
function setupV(){sheetOn('setupV',()=>{const G=M.G,R=M.rev.slice(0,4),s=R.filter(r=>r.sc!==undefined),sc=Math.round(sum(s.map(r=>r.sc))/Math.max(1,s.length)),t=C.income(G,0),v=[0,1,2,3].map(p=>C.setVal(G,C.owned(G,p))),o=[0,1,2,3].sort((a,b)=>v[b]-v[a]),pn=planOf(G);
  return['I tuoi piazzamenti',`<div class="row"><span class="sc">${sc}</span><div style="flex:1"><p class="msg">${sc>=90?'Da torneo':sc>=70?'Buono':sc>=45?'Discreto':'Da rivedere'}</p><span class="sm mut">${o.indexOf(0)+1}ª posizione su 4 al tavolo</span></div>${bt('go','Gioca','','go')}</div>
   <p>${chips(t)}</p>${R.map((r,i)=>`<div class="rv"><h3 class="${LV[r.lv][1]}">${['1ª colonia','1ª strada','2ª colonia','2ª strada'][i]}: ${LV[r.lv][0].toLowerCase()}</h3>${rvB(r,i)}</div>`).join('')}
   <div class="rv"><h3>Posizioni al tavolo</h3>${o.map(p=>bar(PN[p],v[p],Math.max(...v),Math.round(v[p]/Math.max(...v)*100),p?'':'r')).join('')}</div>
   <div class="rv"><h3>Piano consigliato: ${pn.n.toLowerCase()}</h3><p>${pn.h}</p></div>${M.tour?'':bt('redo','Rifai i piazzamenti')}`]},(a,x)=>{if(a==='go')sheetOff();if(a==='film')filmR(M.rev[+x]);if(a==='redo'){M.G=clone(M.g0);M.pause=false;M.rev=[];M.log=[];M.undo=[];M.glow=0;shk='';$('ov').hidden=true;$('app').classList.remove('split');shk=null;step()}});drawM()}

// ================= partita: schermo =================
function drawM(){const G=M.G,me=G.P[0],end=M.fin||G.phase==='over',my=C.actor(G)===0&&!end,ph=G.phase,o={glow:ph==='setup'?0:M.glow,marks:[]},main=my&&ph==='main'&&!M.off;
  $('m-menu').hidden=true;$('m-play').hidden=false;$('nav').hidden=true;
  if(my&&!M.off){if(ph==='setup'){G.last<0?o.tv=C.legal(G,0,'sett'):o.te=C.legal(G,0,'road')}
    else if((ph==='rob'||M.mode==='kn')&&!M.rq)o.th=G.hex.map((_,i)=>i).filter(i=>i!==G.rob);
    else if(main&&M.mode==='road')o.te=C.legal(G,0,'road');else if(main&&['sett','city'].includes(M.mode))o.tv=C.legal(G,0,M.mode)}
  if(M.hint&&M.hm?.v!==undefined)o.marks.push({v:M.hm.v,c:'#ffe04d',ring:1,l:'qui'});
  if(M.hint&&M.hm?.e!==undefined)o.te=[M.hm.e];
  o.on=(k,i)=>{if(k==='h'){const vs=C.victims(G,i,0),kk=ph==='rob'?'rob':'kn';if(vs.length>1){M.rq={h:i,vs,k:kk};drawM()}else mine({k:kk,h:i,q:vs.length?vs[0]:-1})}else if(k==='e'){if((ph==='setup'&&G.last>=0)||G.free>0||(main&&has(me.res,COST.road)&&C.legal(G,0,'road').includes(i)))mine({k:'road',e:i})}else mine({k:ph!=='setup'&&G.vo[i]===0?'city':'sett',v:i})};
  o.fx=M.fx;M.fx=null;if(shk==='setupV'){o.marks=[];o.em=[];M.rev.slice(0,4).forEach((r,i)=>{if(r.at?.v!==undefined){if(r.to)o.marks.push({v:r.to.v,c:'#ffe04d',l:'★',ring:1});o.marks.push({v:r.at.v,c:'#fff',l:i?'2ª':'1ª',ring:1})}})}
  if(shk==='valM'){const r=M.rev[M.rs??M.rev.length-1],put=(p,c,l)=>{if(!p)return;if(p.v!==undefined)o.marks.push({v:p.v,c,l,ring:1});else if(p.e!==undefined)o.em.push({e:p.e,c,l});else o.hm.push({h:p.h,c,l})};o.te=o.tv=o.th=null;o.marks=[];o.em=[];o.hm=[];if(r){put(r.at,'#fff','Tu');put(r.to,'#ffe04d','★')}}
  board($('b-ma'),G,o);
  $('t-ma').innerHTML=bt('exit',ic('menu').replace('<svg','<svg style="width:22px;height:22px;display:block"'),'','')+`<div class="pls">${[0,1,2,3].map(p=>`<button data-a="info" class="${G.cur===p&&!end?'cur':''}" aria-label="${PN[p]}: ${C.vp(G,p,p===0||end)} punti"><i style="background:${PC[p]}"></i><b>${C.vp(G,p,p===0||end)}</b><small>${sum(G.P[p].res)} carte</small></button>`).join('')}</div>`;
  const can=k=>main&&G.free===0&&has(me.res,COST[k])&&(k==='dev'?G.deck.length:C.legal(G,0,k).length),n=sum(me.res),half=Math.floor(n/2),turns=M.frag&&M.frag.left&&!end?` · ${pl(M.frag.left,'turno','turni')}`:'';
  let m;if(end)m=ph==='over'?(G.win===0?'Hai vinto!':`Vince il ${PN[G.win]}`):'Spezzone finito';else if(M.off)m=`Il ${PN[G.cur]} propone uno scambio`;else if(!my)m=`Tocca al ${PN[C.actor(G)]}…`;
  else m=M.rq?'A chi rubi?':M.mode==='yop'?`Scegli la ${M.y?'seconda':'prima'} risorsa`:M.mode==='mono'?'Quale risorsa prendi?':M.mode==='kn'||ph==='rob'?'Sposta il brigante':{setup:G.last<0?'Piazza una colonia':'Piazza una strada',roll:'Tocca a te',disc:`Scarta ${half} carte`,main:G.free?pl(G.free,'strada gratis','strade gratis'):M.mode?{road:'Tocca un lato',sett:'Tocca un incrocio',city:'Tocca una colonia'}[M.mode]:'Costruisci o chiudi'}[ph];
  let h=`<div class="row sp"><p class="msg" role="status">${m}<span class="mut">${turns}</span></p><span class="row">${my&&M.undo.length?`<button data-a="undo" aria-label="Annulla" style="padding:4px 11px;flex:none">${ic('undo').replace('<svg','<svg width="20" height="20"')}</button>`:''}</span></div>`;$('dc-ma').innerHTML=G.dice.length&&ph!=='setup'?die(G.dice[0])+die(G.dice[1]):'';
  const hand=handC(me.res,M.up);M.up=null;const bd=(a,i,t,x,k)=>act(a,i,t+`<span class="cst">${COST[k].flatMap((n,r)=>Array(n).fill(r)).map(r=>`<i style="background:${TC[r]}"></i>`).join('')}</span>`,x,(M.mode===x&&x?'on ':'')+(can(k)?'can':''),!can(k));
  if(end)h+=`<div class="g2">${bt('res','Risultato')}${bt('val','Valuta le mosse')}${M.frag?bt('fre','Rigioca')+bt('fnew','Un altro','','go'):M.tour&&S.tour.length<4?bt('quit','Esci')+bt('nt','Prossima','','go'):bt('quit','Esci')+bt('new','Nuova partita','','go')}</div>`;
  else if(M.off)h+=`<div class="offer"><div><small>Ti dà</small>${cds(M.off.g)}</div>${ic('swap')}<div><small>Vuole</small>${cds(M.off.w)}</div></div>${hand}<div class="g2">${bt('no','Rifiuta')}${bt('yes','Accetta','','go')}</div>`;
  else if(M.rq)h+=`<div class="row">${M.rq.vs.map(q=>bt('steal',`${PN[q]} · ${sum(G.P[q].res)}`,q)).join('')}</div>`;
  else if(['yop','mono'].includes(M.mode))h+=`<div class="g5">${RES.map((r,i)=>bt('pickr',`<span style="display:grid;justify-items:center">${card(i).replace('<svg','<svg width="26" height="31"')}${r}</span>`,i)).join('')}</div>`;
  else if(my&&ph==='disc'){M.d=M.d||blank();h+=`<div class="g5 hand big">${RES.map((r,i)=>`<div>${card(i)}${M.d[i]}/${me.res[i]}<span class="st">${bt('d-','−',i,'',!M.d[i])}${bt('d+','+',i,'',M.d[i]>=me.res[i]||sum(M.d)>=half)}</span></div>`).join('')}</div>${bt('disc',`Scarta ${sum(M.d)}/${half}`,'','go',sum(M.d)!==half)}`}
  else{h+=hand;const dv=sum(me.dev)+sum(me.fresh);if(M.hint)h+=`<p class="sm" style="margin:0"><b>Aiuto.</b> ${M.hint}</p>`;
    if(ph!=='setup')h+=`<div class="g5">${bd('m','road','Strada','road','road')}${bd('m','sett','Colonia','sett','sett')}${bd('m','city','Città','city','city')}${bd('buy','card','Sviluppo','','dev')}${act('trade','swap','Scambia','','',!main||G.free>0)}</div>`;
    h+=`<div class="g5">${act('cards','cards','Carte','','',!dv,dv)}${act('hint','help','Aiuto','','',!my)}${act('val','val','Valuta')}${ph==='setup'?'':`<button data-a="${ph==='roll'?'roll':'end'}" class="go ${ph==='roll'&&my?'pul':''}" style="grid-column:span 2;font-size:18px" ${(ph==='roll'?my:main&&!G.free)?'':'disabled'}>${ph==='roll'?'Tira i dadi':'Fine turno'}</button>`}</div>`}
  $('p-ma').innerHTML=h;acts($('p-ma'),onM);acts($('t-ma'),onM);if(['trade','cards','res'].includes(shk))shRe()}
function onM(a,x){const G=M.G,i=+x;
  if(a==='roll'||a==='end'||a==='buy')mine({k:a});else if(a==='hint')hint();else if(a==='val')valM();
  else if(a==='undo'){let rn;[M.G,M.log,rn]=JSON.parse(M.undo.pop());M.rev=M.rev.slice(0,rn);M.mode=M.G.free?'road':null;M.hint='';step()}
  else if(a==='m'){M.mode=M.mode===x?null:x;drawM()}
  else if(a==='pickr'){if(M.mode==='mono')mine({k:'mono',r:i});else if(M.y){const r=[M.y-1,i];M.y=null;mine({k:'yop',r})}else{M.y=i+1;drawM()}}
  else if(a==='steal')mine({k:M.rq.k,h:M.rq.h,q:i});
  else if(a==='yes'||a==='no'){const f=M.off;M.off=null;{const j=judgeOffer(f,a==='yes'),w={...f,goal:undefined},n={k:'no'};rec({...j,g:clone(G),a:a==='yes'?w:n,b:a==='yes'?n:w})}if(a==='yes')doM(f);else{M.ref.push(f.g.indexOf(1)+'-'+f.w.indexOf(1));G.offers++;say(`Rifiuti l’offerta del ${PN[G.cur]}.`)}step()}
  else if(a==='d+'||a==='d-'){M.d[i]+=a==='d+'?1:-1;drawM()}else if(a==='disc'){const d=M.d;M.d=null;mine({k:'disc',p:0,d})}
  else if(a==='trade')tradeS();else if(a==='cards')cardS();else if(a==='info')infoS();else if(a==='res')resS();
  else if(a==='exit')sheetOn('exit',()=>['Pausa',`<div class="li" style="display:grid;gap:8px">${bt('fast',`<span>Velocità bot</span><span>${['normale','veloce','lampo'][+M.fast||0]}</span>`)}${bt('quit','Abbandona la partita')}${bt('home','Esci, continuo dopo')}</div>`],k=>{if(k==='fast'){M.fast=((+M.fast||0)+1)%3;shRe();step()}else if(k==='quit'){sheetOff();menuM()}else if(k==='home'){sheetOff();location.hash='piano'}});
  else if(a==='quit')menuM();else if(a==='new')newM(M.lv,false);else if(a==='nt')newM('t',true);else if(a==='fnew')newF(M.frag.k,M.frag.seat);else if(a==='fre')newF(M.frag.k,M.frag.seat,M.frag.g0)}
function tradeS(){sheetOn('trade',()=>{const G=M.G,me=G.P[0];if(C.actor(G)!==0||G.phase!=='main')return['Scambia','<p>Non è più il tuo turno.</p>'];const rt=C.rates(G,0),bi=M.gv.findIndex(x=>x),bw=M.gt.findIndex(x=>x),bk=bi>=0&&bw>=0&&sum(M.gv)===M.gv[bi]&&sum(M.gt)===1&&M.gv[bi]===rt[bi]&&G.bank[bw]>0,ok=sum(M.gv)&&sum(M.gt);
  const slot=(k,a)=>`<div class="slot">${a.flatMap((n,i)=>Array(n).fill(i)).map(i=>`<button data-a="${k}-" data-x="${i}" aria-label="Togli ${RES[i]}">${card(i)}</button>`).join('')||'<span class="mut sm">tocca le carte sotto</span>'}</div>`,tc=(k,i,n,s,d)=>`<button data-a="${k}+" data-x="${i}" class="tc" ${d?'disabled':''} aria-label="${k==='g'?'Dai':'Chiedi'} ${RES[i]}">${card(i)}${n===''?'':`<b>${n}</b>`}<small>${s}</small></button>`;
  return['Scambia',`<div class="offer big"><div><small>Dai</small>${slot('g',M.gv)}</div>${ic('swap')}<div><small>Ricevi</small>${slot('w',M.gt)}</div></div>
   <h3>Le tue carte</h3><div class="g5 tcs">${RES.map((r,i)=>tc('g',i,me.res[i]-M.gv[i],'banca '+rt[i]+':1',M.gv[i]>=me.res[i]||M.gt[i])).join('')}</div><h3>Che cosa vuoi?</h3><div class="g5 tcs">${RES.map((r,i)=>tc('w',i,'',r,M.gv[i]||M.gt[i]>5)).join('')}</div>
   ${M.ans?`<div class="g4 an" style="grid-template-columns:repeat(3,1fr)">${[1,2,3].map(q=>M.ans.includes(q)?`<button data-a="swap" data-x="${q}" class="go">${av(q)}<br>Accetta</button>`:`<button disabled>${av(q)}<br>Rifiuta</button>`).join('')}</div>`:`<div class="g2 an">${bt('bank','Cambia in banca','','',!bk)}${bt('ask','Chiedi ai giocatori','','go',!ok)}</div>`}`]},(a,x)=>{const i=+x,G=M.G;
    if(/^[gw][+-]$/.test(a)){(a[0]==='g'?M.gv:M.gt)[i]+=a[1]==='+'?1:-1;M.ans=null;shRe()}
    if(a==='ask'){M.ans=[1,2,3].filter(q=>C.accepts(G,q,0,M.gv,M.gt));shRe()}
    if(a==='swap'||a==='bank'){const v=M.gv,w=M.gt;M.gv=blank();M.gt=blank();M.ans=null;sheetOff();mine(a==='swap'?{k:'swap',q:i,g:v,w}:{k:'bank',g:v.findIndex(n=>n),w:w.findIndex(n=>n)})}})}
const DT=['Sposta il brigante e ruba','1 punto, resta coperta','2 strade gratis','2 risorse a scelta','Prendi una risorsa a tutti'];
function cardS(){sheetOn('cards',()=>{const G=M.G,me=G.P[0],my=C.actor(G)===0&&['roll','main'].includes(G.phase)&&!M.off;return['Carte sviluppo',me.dev.map((n,i)=>n+me.fresh[i]?`<div class="rv row"><div style="flex:1"><b>${DEV[i]}${n+me.fresh[i]>1?' ×'+(n+me.fresh[i]):''}</b><br><span class="mut sm">${DT[i]}${!n&&i!==1?' · dal prossimo turno':''}</span></div>${i===1?'':bt('play','Gioca',i,'go',!my||!n||G.played||G.free>0).replace('<button','<button style="flex:none"')}</div>`:'').join('')+(M.G.played?'<p class="mut sm">Una sola carta per turno.</p>':'')]},(a,x)=>{sheetOff();if(+x===2)mine({k:'rb'});else{M.mode=['kn',,,'yop','mono'][+x];M.y=null;drawM()}})}
function infoS(){sheetOn('info',()=>{const G=M.G;return['Giocatori',`<table><tr><th></th><th>Punti</th><th>Carte</th><th>Svil.</th><th>Caval.</th><th>Strada</th></tr>${[0,1,2,3].map(p=>`<tr><td><i class="sw" style="background:${PC[p]}"></i> ${PN[p]}</td><td>${C.vp(G,p,p===0)}</td><td>${sum(G.P[p].res)}</td><td>${sum(G.P[p].dev)+sum(G.P[p].fresh)}</td><td>${G.P[p].kn}${G.la===p?' ★':''}</td><td>${G.P[p].len||0}${G.lr===p?' ★':''}</td></tr>`).join('')}</table><p class="mut sm">★ vale 2 punti</p><h3>Cronaca</h3>${M.log.slice(0,30).map(x=>`<p class="sm">${x}</p>`).join('')}`]})}
function resS(){sheetOn('res',()=>{const G=M.G,v=[0,1,2,3].map(p=>C.vp(G,p)),l=M.rev||[],k=x=>l.filter(r=>r.lv===x).length;return['Risultato',`<table><tr><th></th><th>Punti</th><th>Città</th><th>Cavalieri</th><th>Prodotte</th></tr>${[0,1,2,3].sort((a,b)=>(b===G.win)-(a===G.win)||v[b]-v[a]).map(p=>`<tr><td><i class="sw" style="background:${PC[p]}"></i> ${PN[p]}</td><td>${v[p]}</td><td>${C.count(G,p,2)}</td><td>${G.P[p].kn}</td><td>${sum(G.P[p].got)}</td></tr>`).join('')}</table>${M.frag?fragEnd():''}${l.length?`<h3 style="margin-top:12px">Le tue mosse</h3>${bar('Migliori',k('ok'),l.length,k('ok'))}${bar('Buone',k('good'),l.length,k('good'))}${bar('Da rivedere',k('bad'),l.length,k('bad'),'r')}`:''}${M.tour?tourT():''}`]})}
function fragEnd(){const f=M.frag,G=M.G,e=f.est||{n:0,a:0,b:0},over=G.phase==='over',d=C.vp(G,0)-f.v0;
  return`<h3 style="margin-top:12px">Probabilità di vincere</h3>${bar('All’inizio',e.a,Math.max(1,e.n),e.n?pc(e.a/e.n):'–')}${over?'':bar('Adesso',e.b,Math.max(1,e.n),e.n?pc(e.b/e.n):'–','r')}<p class="mut sm">${e.n<100?e.n+' partite su 100…':`${d>0?'+':''}${pl(d,'punto','punti')}. Stima su 100 partite${over?'':Math.abs(e.a-e.b)<13?': differenza piccola, può essere fortuna':e.b>e.a?': posizione migliorata':': posizione peggiorata'}.`}</p>`}
const tourT=()=>S.tour.length?`<h3 style="margin-top:12px">Torneo</h3><table><tr><th>Partita</th><th>Esito</th><th>Punti</th><th>% tavolo</th></tr>${S.tour.map((x,i)=>`<tr><td>${i+1}</td><td>${x.w?'Vinta':x.pos+'°'}</td><td>${x.vp}</td><td>${pc(x.pct)}</td></tr>`).join('')}<tr><th>Totale</th><th>${pl(S.tour.filter(x=>x.w).length,'vinta','vinte')}</th><th>${sum(S.tour.map(x=>x.vp))}</th><th>${pc(sum(S.tour.map(x=>x.pct))/S.tour.length)}</th></tr></table>`:'';
function menuM(){clearTimeout(timer);M=null;try{localStorage.removeItem('catan-match')}catch(e){}$('m-play').hidden=true;$('m-menu').hidden=false;$('nav').hidden=false;const go=S.tour.length>0&&S.tour.length<4;
  $('m-menu').innerHTML=`<div class="top" style="padding:16px 18px 10px"><h1>Gioca</h1></div><div class="sheet"><h2>Partita intera</h2><div class="g2">${bt('t','Bot forti','','go')}${bt('f','Bot facili')}</div>
   <h2 style="margin-top:8px">Spezzoni</h2><div><b>Apertura</b> <span class="mut sm">piazzi e giochi 6 turni</span><div class="g5" style="margin-top:6px">${SEATS.map((y,i)=>bt('fr',y.n,'ap'+i)).join('')}${bt('fr','A caso','apr')}</div></div>
   ${[['me','Metà partita','tavolo pari, 5 turni'],['ri','Rimonta','sotto di 3 punti, 6 turni'],['fi','Finale','a 7 punti, fino alla fine']].map(([k,t,d])=>`<button class="task" data-a="fr" data-x="${k}">${ic('bolt')}<span>${t}<br><span class="mut sm" style="font-weight:500">${d}</span></span><b>›</b></button>`).join('')}
   <h2 style="margin-top:8px">Torneo</h2><button class="task" data-a="to">${ic('gioca')}<span>${go?`Continua: partita ${S.tour.length+1} di 4`:'4 partite con classifica'}</span><b>›</b></button>${tourT()}</div>`;
  acts($('m-menu'),(a,x)=>{if(a==='fr')newF(x.slice(0,2),x.slice(2));else if(a==='to'){if(!go){S.tour=[];save()}newM('t',true)}else newM(a,false)})}

// ================= domande: schermo =================
const casiSeg=el=>seg(el,[['tabellone','Tabellone'],['casi','Domande']],bt('kind','Tipo'));
function drawQ(){casiSeg('t-ca');const {q,o,a}=Q,an=a!=null;
  $('p-ca').innerHTML=`<div class="sheet" style="border-radius:20px;min-height:0"><span class="mut sm">${CATS[q.c]}</span><h2>${q.q}</h2>${o.map(i=>`<button data-a="o" data-x="${i}" style="text-align:left;font-size:16px;font-weight:500" class="${an?(i===0?'y':i===a?'n':''):''}" ${an?'disabled':''}>${q.o[i]}</button>`).join('')}${an?`<p class="msg ${a===0?'ok':'bad'}" role="status">${a===0?'Giusto':'Sbagliato'}</p><div class="g2">${bt('why','Perché?')}${bt('n','Avanti','','go')}</div>`:''}</div>`;
  const f=(k,x)=>{if(k==='tab')location.hash=x;if(k==='n')nextQ();if(k==='why')sheetOn('whyQ',()=>['Perché',`<p>${q.w}</p>`]);if(k==='o'){Q.a=+x;const s=S.cs[q.id]||[0,0,0];s[Q.a?1:0]++;s[2]=Q.a?0:1;S.cs[q.id]=s;log('c');drawQ()}
    if(k==='kind'){const row=(k,t)=>{const l=CASES.filter(x=>k==='*'||x.c===k);return bt('c',`<span>${t}</span><span>${l.filter(x=>S.cs[x.id]?.[2]).length}/${l.length}</span>`,k,qc===k?'on':'')};sheetOn('cat',()=>['Argomento',`<div class="li" style="display:grid;gap:8px">${row('*','Tutti')}${Object.entries(CATS).map(([k,t])=>row(k,t)).join('')}</div>`],(a,x)=>{qc=x;sheetOff();nextQ()})}};
  acts($('p-ca'),f);acts($('t-ca'),f)}

// ================= casi sul tabellone: schermo =================
function drawB(){const {c,a}=B,G=c.G,an=a!==null,col=i=>!an?'#ffe04d':i===c.b?'#8be0a6':i===a?'#ff9d8c':'#fff',o={on:(k,i)=>ansB(c.o.findIndex(x=>(k==='h'?x.h:x.v)===i))};casiSeg('t-ta');
  const onV=c.o.some(x=>x.v!==undefined),onH=c.o[0].h!==undefined,let4=(onV||onH)&&c.k!=='move';
  if(onV)o.marks=c.o.map((x,i)=>({v:x.v,l:'ABCD'[i],c:col(i),k:!an})).filter(m=>m.v!==undefined);
  if(onH)o.hm=c.o.map((x,i)=>({h:x.h,l:'ABCD'[i],c:col(i),k:!an}));
  if(c.k==='road'&&an)o.path=GN.path(G,c.p);board($('b-ta'),G,o);
  const me=G.P[0].res,sit=!['p1','p2','scar'].includes(c.k),nm=i=>let4||c.k==='move'?'ABCD'[i]:c.o[i].l;
  $('p-ta').innerHTML=`<div class="row sp"><span class="mut sm">${GN.KINDS[c.k]}${bs>1?` · ${bs} di fila`:''}</span>${sit?`<button data-a="who" style="flex:none;min-height:36px;padding:4px 10px">Giocatori</button>`:''}</div><h2>${c.q}</h2>${c.hand?`<div class="g5 hand">${RES.map((r,i)=>`<div class="${me[i]?'':'z'}" aria-label="${r}">${card(i)}${me[i]}</div>`).join('')}</div>`:''}
   <div class="${let4?'g4':'g2'}">${c.o.map((x,i)=>`<button data-a="o" data-x="${i}" class="${an?(i===c.b?'y':i===a?'n':''):''}" ${an?'disabled':''}>${let4?'ABCD'[i]+(x.d!==undefined?`<br><small>${pl(x.d,'strada','strade')}</small>`:''):c.k==='move'?'ABCD'[i]+' · '+x.l.replace('Niente: tengo le carte','Tengo le carte'):x.l}</button>`).join('')}</div>${an?`<div class="row"><p class="msg ${a===c.b?'ok':'bad'}" role="status" style="flex:1">${a===c.b?'Giusto':'Era '+nm(c.b)}</p>${bt('why','Perché?')}${bt('n','Avanti','','go')}</div>`:''}`;
  const f=(k,x)=>{if(k==='tab')location.hash=x;if(k==='o')ansB(+x);if(k==='n')nextB();if(k==='why')whyS();if(k==='kind')kindS();if(k==='who')sheetOn('who',()=>['Giocatori',`<table><tr><th></th><th>Punti</th><th>Carte</th><th>Cavalieri</th></tr>${[0,1,2,3].map(p=>`<tr><td><i class="sw" style="background:${PC[p]}"></i> ${PN[p]}</td><td>${C.vp(G,p,p===0)}</td><td>${sum(G.P[p].res)}</td><td>${G.P[p].kn}</td></tr>`).join('')}</table>`])};acts($('p-ta'),f);acts($('t-ta'),f)}
function whyS(){sheetOn('whyB',()=>{const {c,a,sim:m}=B,L=c.o.map((x,i)=>'ABCD'[i]);return['Perché',`${whyB(c,a)}${c.o[a].a&&c.o[c.b].a?bt('film',`<span class="row">${ic('play')} ${a===c.b?'Guarda che cosa succede dopo':'Simula: la tua contro la migliore'}</span>`,'','fb'):''}<p class="mut sm">${GN.exact(c)?'Risposta esatta, si calcola.':c.w?`Confermato con ${c.n} partite simulate per risposta.`:'Giudizio del computer, non una certezza.'}</p>${c.w?c.w.map((w,i)=>bar(L[i]+' vince',w,Math.max(...c.w,1),w+'%',i===c.b?'r':'')).join(''):GN.simOk(c)?m?m.w.map((w,i)=>bar(L[i]+' vince',w,Math.max(...m.w,1),m.n?pc(w/m.n):'–',i===c.b?'r':'')).join('')+`<p class="mut sm">${m.n<80?m.n+' partite su 80…':'80 partite ciascuna: sotto i 15 punti può essere fortuna.'}</p>`:bt('sim','Verifica con partite simulate'):''}`]},k=>{if(k==='sim')simB();if(k==='film'){const {c,a}=B;filmCmp(c.G,c.o[a].a,a===c.b?null:c.o[c.b].a)}})}
function kindS(){const R=(k,t)=>{const g=S.gt[k];return bt('k',`<span>${t}</span><span>${g?`${g[0]}/${g[1]}`:''}</span>`,k,bm==='inf'&&bk===k?'on':'')};sheetOn('kind',()=>['Che cosa alleni?',`<div class="li" style="display:grid;gap:8px">${R('*','Tutti, più spesso i tuoi errori')}${bt('rac',`<span>Raccolta da studiare</span><span>${BOARDS.filter(x=>S.cs[x.id]?.[2]).length}/${BOARDS.length}</span>`,'',bm==='rac'?'on':'')}${Object.entries(GN.KINDS).map(([k,t])=>R(k,t)).join('')}</div>`],(a,x)=>{if(a==='rac'){bm='rac';bk='*'}else{bm='inf';bk=x}sheetOff();nextB()})}

// ================= guida =================
function strat(){const names={road:'Strada',sett:'Colonia',city:'Città',dev:'Sviluppo'},D=(t,h,o='')=>`<details ${o}><summary>${t}</summary>${h}</details>`;
 $('s-strategie').innerHTML=`<div class="top" style="padding:16px 18px 10px"><h1>Guida</h1></div><div class="sheet" style="gap:0"><h2>Lezioni animate</h2><p class="mut sm">Partite simulate: guardi le mosse e rispondi alle domande.</p><div class="li" style="display:grid;gap:8px;margin:6px 0 16px">${LESS.map((l,i)=>`<button class="task" data-a="les" data-x="${i}">${ic('play')}<span>${l.t}<br><span class="mut sm" style="font-weight:500">${l.u}</span></span><b>›</b></button>`).join('')}</div>
 ${D('Scegliere un incrocio','<ol><li><b>Pallini:</b> quanto rende.</li><li><b>Varietà:</b> risorse diverse fra le due colonie.</li><li><b>Coppie:</b> grano e minerale, legno e argilla.</li><li><b>Scarsità:</b> la risorsa che rende poco.</li><li><b>Numeri diversi</b> e porti, per decidere alla pari.</li></ol><p><b>Vittorie dei bot secondo la scelta iniziale</b></p>'+SIM.map(([t,v])=>bar(t,v,30,String(v).replace('.',',')+'%','r')).join('')+'<p class="mut sm">600 partite simulate per riga.</p>','open')}
 ${D('Pallini e probabilità','<p>I pallini sono le combinazioni dei due dadi, su 36. L’8 ne ha 5: 2+6, 3+5, 4+4, 5+3, 6+2.</p>'+[2,3,4,5,6,7,8,9,10,11,12].map(n=>{const v=6-Math.abs(7-n);return bar(n,v,6,pc(v/36),n===7?'r':'')}).join(''))}
 ${D('Costi e punti',Object.keys(names).map(k=>`<p><b>${names[k]}</b><br>${chips(COST[k])}</p>`).join('')+'<p>Colonia 1, città 2, strada più lunga 2, esercito più grande 2.</p>')}
 ${PLANS.map(p=>D('Piano: '+p.n.toLowerCase(),`<p>${p.r.map(r=>chip(r)).join('')}</p><p><b>Quando:</b> ${p.s}.</p><p><b>Come:</b> ${p.h}</p><p><b>10 punti:</b> ${p.w}.</p><p><b>Rischio:</b> ${p.k}</p>`)).join('')}
 ${D('A ogni turno','<ul><li><b>Prima dei dadi:</b> ho un cavaliere utile?</li><li><b>Obiettivo:</b> che cosa costruisco, che carta manca?</li><li><b>Scambi:</b> giocatori, porto, banca. Mai con chi ha 8 punti.</li><li><b>Rivali:</b> chi può vincere al prossimo turno?</li><li><b>Fine:</b> resto sopra le 7 carte?</li></ul>')}
 ${D('Il torneo','<p>Formato del <a href="https://www.catan.com/championships/catan-world-championship-2025">Mondiale 2025</a>: quattro partite, poi semifinali per i primi 16. Classifica per vittorie, punti totali, percentuale al tavolo.</p><p><b>Chiedi all’organizzatore:</b></p><ul><li>Quante partite? I punti di chi perde contano?</li><li>C’è un limite di tempo?</li><li>Quale edizione delle regole?</li><li>Scambi e costruzioni in fasi separate?</li><li>Un porto si usa nel turno in cui lo costruisci?</li></ul>')}
 <p class="mut sm" style="padding-top:16px">Progetto personale, non ufficiale. I progressi restano su questo telefono.</p></div>`}

$('b-ma').parentNode.onclick=e=>{if(e.target.closest('.tg'))return;if(skip)skip();else showEv('ev-ma','')};
acts($('s-strategie'),(a,x)=>{if(a==='les')lesson(+x)});
// ================= navigazione =================
const TABS={piano,piazzamento:()=>A?drawA():newA(),lampo:()=>L?drawL():newL(),partita:()=>M?step():menuM(),casi:()=>Q?drawQ():nextQ(),tabellone:()=>B?drawB():nextB(),strategie:strat};
function route(){const h=location.hash.slice(1);sheetOff(true);F=null;clearTimeout(fT);$('film').hidden=true;tab=TABS[h]?h:'piano';clearTimeout(timer);$('nav').hidden=false;
  for(const k in TABS)$('s-'+k).hidden=k!==tab;
  $('nav').innerHTML=NAV.map(([h,i,t,l])=>`<a href="#${h}" ${l.includes(tab)?'aria-current="page"':''}>${ic(i)}${t}</a>`).join('');TABS[tab]()}
const start=d=>{d=d||{};try{M=d.M||JSON.parse(localStorage.getItem('catan-match')||'null')}catch(e){}if(M)M.rev=M.rev||[];if(d.A&&!d.A.sim)A={...d.A,show:null};if(d.L)L=d.L;if(d.SR)SR=d.SR;if(d.B?.c)B=d.B;if(d.Q)Q=d.Q;
  addEventListener('hashchange',route);route()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>clone({M,A,L,Q,SR,B:B&&{...B,sim:null}}));
hot?.ready?hot.ready(start):start(hot?.data);
}
