// Generatore di casi sul tabellone. Ogni caso: {k, G, q, o:[{l,v|h|e,a,f}], b (indice giusto), hand}. Nessun DOM.
(function(root){
const C=root.C,{RES,COST,T,pip,sum,clone,has}=C,N=['Tu','Blu','Bianco','Viola'],TN=['foresta','colline','pascolo','campi','montagne','deserto'];
const ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const KINDS={p1:'Prima colonia',p2:'Seconda colonia',rob:'Brigante',exp:'Dove espandersi',move:'Che cosa costruire',trade:'Accettare uno scambio',count:'Contare la produzione',prob:'Probabilità sul tabellone',road:'Strada più lunga',scar:'Risorsa scarsa'};
const pts=n=>n+(n===1?' punto':' punti'),pal=n=>n+(n===1?' pallino':' pallini'),pc=n=>Math.round(n/36*100)+'%';
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const pack=(k,G,q,o,x={})=>{const m=mix(o);return{k,G,q,o:m,b:m.indexOf(o[0]),...x}};
// gioca fra bot finche' la condizione e' vera
function until(test,lo,hi){for(let n=0;n<60;n++){const G=C.newGame();G.start=G.cur=ri(4);const from=lo+ri(Math.max(1,(hi-lo)>>1));
  while(G.phase!=='over'&&G.turn<hi){if(G.phase!=='setup'&&G.turn>=from){const r=test(G);if(r)return r}C.act(G,C.botAct(G,C.actor(G)))}}return null}
function place(second){for(;;){const G=C.newGame(),seat=ri(4);G.start=G.cur=(4-seat)%4;while(G.cur!==0||G.last>=0||(second&&G.step<4))C.act(G,C.botAct(G,G.cur));
    const r=C.rank(G,0),n=r.length,md=r[n>>1].s,gap=Math.max(.5,r[0].s-md),sc=x=>100-75*(r[0].s-x.s)/gap,low=r.filter(x=>sc(x)<78&&sc(x)>5);if(low.length<9)continue;
    const t=Math.floor(low.length/3),o=[r[0],pick(low.slice(0,t)),pick(low.slice(t,2*t)),pick(low.slice(2*t))].map(x=>({v:x.v,a:{k:'sett',v:x.v},s:x.s}));
    return pack(second?'p2':'p1',G,`Sei il ${seat+1}° a piazzare. Dove metti la ${second?'seconda':'prima'} colonia?`,o,{seat})}}
const hits=(G,i)=>[0,1,2,3].map(p=>sum(T.h[i].v.map(v=>G.vo[v]===p?G.vc[v]*pip(G.hex[i].n):0)));
const GEN={
 p1:()=>place(false),p2:()=>place(true),
 rob:()=>until(G=>{if(G.cur!==0||G.phase!=='rob')return null;const v=[1,2,3].map(p=>C.vp(G,p,false)),m=Math.max(...v);if(v.filter(x=>x===m).length>1)return null;const L=v.indexOf(m)+1;
   const r=G.hex.map((h,i)=>({h:i,H:hits(G,i)})).filter(x=>x.h!==G.rob&&G.hex[x.h].n&&sum(x.H)>0),good=r.filter(x=>!x.H[0]&&x.H[L]).sort((a,b)=>b.H[L]-a.H[L]);if(!good.length||(good[1]&&good[1].H[L]===good[0].H[L]))return null;
   const w=mix(r.filter(x=>x!==good[0])),trap=w.filter(x=>x.H[0]&&x.H[L]>=good[0].H[L]).slice(0,1),o=[good[0],...trap,...good.slice(1,2)];for(const x of w)if(o.length<4&&!o.includes(x))o.push(x);if(o.length<4)return null;
   return pack('rob',clone(G),`Hai tirato 7. In testa c’è il ${N[L]}. Dove gli togli più produzione senza bloccare te?`,o.map(x=>({h:x.h})),{L})},16,70),
 exp:()=>until(G=>{if(G.cur!==0||G.phase!=='roll')return null;const g=C.goals(G,0).filter(x=>x.k==='sett');if(g.length<3)return null;const lo=g.slice(1).filter(x=>x.s<g[0].s*.86);if(lo.length<2)return null;
   const o=[g[0],...lo.slice(0,1),...mix(lo.slice(1)).slice(0,2)].map(x=>({v:x.v,d:x.path.length}));return pack('exp',clone(G),'Verso quale incrocio conviene espanderti?',o,{hand:1})},8,60),
 move:()=>until(G0=>{if(G0.cur!==0||G0.phase!=='main'||sum(G0.P[0].res)>9)return null;const G=clone(G0),me=G.P[0];let n=6+ri(4)-sum(me.res);
   while(n-->0){const r=ri(5);if(G.bank[r]>0){G.bank[r]--;me.res[r]++}}
   const g=C.goals(G,0),af=x=>has(me.res,x.cost)&&x.k!=='lr'&&!(x.path&&x.path.length),seen={},op=[];
   for(const x of g)if(af(x)&&!seen[x.k]){seen[x.k]=1;op.push(x)}
   if(op.length<2||g[0]!==op[0]||op[1].s>g[0].s*.62||g[0].k==='buy')return null;
   const o=op.map(x=>({l:{city:'Una città',sett:'Una colonia',buy:'Una carta sviluppo'}[x.k],v:x.v,k:x.k,a:x.k==='buy'?{k:'buy'}:{k:x.k,v:x.v}}));o.push({l:'Niente: tengo le carte',k:'end',a:{k:'end'}});
   G.offers=9;return pack('move',G,'Che cosa costruisci adesso?',o,{hand:1})},14,64),
 trade:()=>{const want=ri(2);return until(G=>{const q=G.cur;if(q===0||G.phase!=='main')return null;const me=G.P[0].res;if(sum(me)<2)return null;
   const c=[];for(let g=0;g<5;g++)for(let w=0;w<5;w++)if(g!==w&&G.P[q].res[g]&&me[w])c.push([g,w]);
   for(const [g,w] of mix(c)){const gv=[0,0,0,0,0],gt=[0,0,0,0,0];gv[g]=1;gt[w]=1;const h2=C.addC(C.addC(me,gv),gt,-1),a=C.handScore(G,0,me),b=C.handScore(G,0,h2),lead=C.vp(G,q,false)>=8;
     const yes=!lead&&b>a*1.12,no=lead?b>a:b<a*.93;if(want?yes:no){const X=clone(G);return{k:'trade',G:X,q:`Il ${N[q]} ti offre 1 ${RES[g]} per 1 ${RES[w]}. Che cosa fai?`,o:[{l:'Accetto'},{l:'Rifiuto'}],b:want?0:1,hand:1,gi:g,wi:w,from:q}}}return null},14,72)},
 count:()=>until(G=>{if(G.phase!=='roll')return null;const p=ri(4),n=sum(C.income(G,p));if(n<10)return null;const s=new Set([n]);const vs=C.owned(G,p),one=sum(vs.map(v=>sum(C.prodOf(G,v))));if(one!==n)s.add(one);
   while(s.size<4)s.add(Math.max(3,n+pick([-5,-4,-3,-2,2,3,4,5])));return pack('count',clone(G),`Quanti pallini produce ${p?'il '+N[p]:'il Rosso (tu)'} in tutto? Le città valgono doppio, il brigante non si conta.`,[...s].map(x=>({l:String(x)})),{p})},14,60),
 prob:()=>until(G=>{if(G.phase!=='roll')return null;const p=ri(4),nu=nums(G,p),n=sum(nu.map(pip));if(n<8)return null;const s=new Set([n]);while(s.size<4)s.add(Math.min(30,Math.max(4,n+pick([-9,-7,-5,-4,4,5,7,9]))));
   return pack('prob',clone(G),`Quanto è probabile che il prossimo tiro dia almeno una carta ${p?'al '+N[p]:'a te'}? Conta anche il brigante.`,[...s].map(x=>({l:pc(x)})),{p})},14,60),
 road:()=>until(G=>{const p=[0,1,2,3].filter(p=>G.P[p].len>=4&&C.nRoads(G,p)>G.P[p].len);if(!p.length||G.phase!=='roll')return null;const w=pick(p),n=G.P[w].len,s=new Set([n,C.nRoads(G,w)]);for(const d of mix([-2,-1,1,2]))if(s.size<4)s.add(n+d);
   return pack('road',clone(G),`Quanti tratti conta la strada più lunga ${w?'del '+N[w]:'del Rosso (tu)'}?`,[...s].map(x=>({l:String(x)})),{p:w})},24,80),
 scar:()=>{for(;;){const G=C.newGame(),t=tot(G),r=[0,1,2,3,4].sort((a,b)=>t[a]-t[b]);if(t[r[1]]-t[r[0]]<2)continue;return pack('scar',G,'Quale risorsa rende meno su questo tabellone?',r.slice(0,4).map(i=>({l:RES[i],r:i})))}}
};
const tot=G=>[0,1,2,3,4].map(r=>sum(G.hex.map(h=>h.t===r?pip(h.n):0)));
const nums=(G,p)=>[...new Set(C.owned(G,p).flatMap(v=>T.v[v].h).filter(h=>h!==G.rob&&G.hex[h].n).map(h=>G.hex[h].n))].sort((a,b)=>a-b);
function path(G,p){let best=[];const used=[];const go=v=>{if(used.length>best.length)best=[...used];if(used.length&&G.vo[v]>=0&&G.vo[v]!==p)return;
    for(const e of T.v[v].e)if(G.eo[e]===p&&!used.includes(e)){used.push(e);go(T.e[e].a===v?T.e[e].b:T.e[e].a);used.pop()}};for(let v=0;v<54;v++)go(v);return best}
// spiegazione breve; per gli incroci la completa la pagina con il confronto voce per voce
function why(c){const G=c.G,g=c.o[c.b];
  switch(c.k){
  case'rob':{const f=i=>{const h=hits(G,i),e=[1,2,3].filter(p=>h[p]).sort((a,b)=>h[b]-h[a]).map(p=>`${pal(h[p])} al ${N[p]} (${pts(C.vp(G,p,false))})`);return(e.length?'toglie '+lst(e):'non colpisce nessun avversario')+(h[0]?`, ma ne toglie ${h[0]} a te`:'')};
    return`<ul>${c.o.map((o,i)=>`<li><b>${'ABCD'[i]}</b> ${f(o.h)}.</li>`).join('')}</ul><p>Conta i pallini del ${N[c.L]} su ogni esagono, con le città doppie, e scarta quelli dove ci sei anche tu.</p>`}
  case'move':{const t={city:o=>`1 punto e ${pal(sum(C.prodOf(G,o.v)))} in più, senza bisogno di altro spazio`,sett:o=>{const p=C.income(G,0),nw=RES.filter((_,i)=>C.prodOf(G,o.v)[i]&&!p[i]);return`1 punto e ${pal(sum(C.prodOf(G,o.v)))} in più${nw.length?', con '+lst(nw)+' che non produci':''}`},buy:()=>'nessuna produzione in più; oltre metà del mazzo iniziale sono cavalieri, un quinto punti',end:()=>`nessun progresso${sum(G.P[0].res)>7?`, e con ${sum(G.P[0].res)} carte rischi di scartare`:''}`};
    return`<ul>${c.o.map(o=>`<li><b>${o.l}:</b> ${t[o.k](o)}.</li>`).join('')}</ul>`}
  case'trade':{const me=G.P[0].res,h2=[...me];h2[c.gi]++;h2[c.wi]--;const go=h=>{const o=G.P[0].res;G.P[0].res=h;const x=C.goals(G,0)[0];G.P[0].res=o;return x},a=go(me),b=go(h2),nm={city:'una città',sett:'una colonia',buy:'una carta sviluppo',lr:'la strada più lunga'};
    if(C.vp(G,c.from,false)>=8)return`<p>Il ${N[c.from]} ha ${pts(C.vp(G,c.from,false))} in tavola: anche se la carta ti serve, la tua può farlo vincere.</p>`;
    const mis=(x,h)=>sum(x.cost.map((n,i)=>Math.max(0,n-h[i])));
    if(c.b===0)return`<p>Con 1 ${RES[c.gi]} ti ${mis(b,h2)?`mancano ${mis(b,h2)===1?'1 carta':mis(b,h2)+' carte'} per`:'puoi permettere subito'} ${nm[b.k]}. Cedi 1 ${RES[c.wi]}, che per quello non ti serve.</p>`.replace('mancano 1 carta','manca 1 carta');
    return a.cost[c.wi]>0&&me[c.wi]<=a.cost[c.wi]?`<p>Il tuo prossimo obiettivo è ${nm[a.k]}, e 1 ${RES[c.wi]} ti serve proprio per quello. Il ${RES[c.gi]} non lo sostituisce.</p>`:`<p>Il ${RES[c.gi]} non ti avvicina a ${nm[a.k]}, il tuo prossimo obiettivo: aiuteresti solo il ${N[c.from]}.</p>`}
  case'count':{const i=C.income(G,c.p);return`<p>${i.map((n,r)=>n?`${n} ${RES[r]}`:'').filter(Boolean).join(' + ')} = <b>${sum(i)}</b>. In media ${c.p?'riceve':'ricevi'} ${(sum(i)/36*4).toFixed(1).replace('.',',')} carte a giro.</p>`}
  case'prob':{const n=nums(G,c.p),t=sum(n.map(pip));return`<p>Numeri utili: ${n.map(x=>`${x} (${pip(x)})`).join(', ')}. Somma dei pallini, contando ogni numero una volta sola: <b>${t} su 36</b>, cioè ${pc(t)}.</p>`}
  case'road':return`<p>Il percorso continuo più lungo è segnato in giallo: <b>${G.P[c.p].len} tratti</b> su ${C.nRoads(G,c.p)} strade costruite. Le diramazioni non si sommano, e una colonia altrui interrompe la strada.</p>`;
  case'scar':{const t=tot(G);return`<p>Pallini totali: ${[0,1,2,3,4].sort((a,b)=>t[a]-t[b]).map(r=>`${RES[r]} ${t[r]}`).join(', ')}. Chi produce ${RES[g.r]} avrà più potere negli scambi.</p>`}
  }return''}
const simOk=c=>['p1','p2','move'].includes(c.k);
function trial(c,i){const G=clone(c.G);G.deck=mix(G.deck);G.offers=0;C.act(G,c.o[i].a);return C.playout(G)===0?1:0}
const make=k=>{for(let n=0;n<8;n++){const c=GEN[k]();if(c)return c}return GEN.p1()};
const exact=c=>['rob','count','prob','road','scar'].includes(c.k);
root.GN={exact,KINDS,make,why,path,trial,simOk,tot,nums};
})(typeof window==='undefined'?globalThis:window);
