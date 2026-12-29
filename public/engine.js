// Motore di gioco: tabellone, regole complete e bot. Nessun accesso al DOM.
(function(root){
const RES=['legno','argilla','lana','grano','minerale'];
const COST={road:[1,1,0,0,0],sett:[1,1,1,1,0],city:[0,0,0,2,3],dev:[0,0,1,1,1]};
const pip=n=>n?6-Math.abs(7-n):0, sum=a=>a.reduce((x,y)=>x+y,0), rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clone=o=>JSON.parse(JSON.stringify(o)), has=(h,c)=>c.every((x,i)=>h[i]>=x);

// ---- topologia fissa: 19 esagoni, 54 incroci, 72 lati ----
const T=(()=>{
  const h=[],v=[],e=[],vk={},ek={},S=Math.sqrt(3);
  for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2){
    const x=S*(q+r/2),y=1.5*r,H={x,y,v:[],q,r},id=h.length;
    for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-90),vx=x+Math.cos(a),vy=y+Math.sin(a),key=Math.round(vx*50)+','+Math.round(vy*50);
      if(vk[key]===undefined){vk[key]=v.length;v.push({x:vx,y:vy,h:[],n:[],e:[]})}
      H.v.push(vk[key]);v[vk[key]].h.push(id)}
    h.push(H);
    for(let k=0;k<6;k++){const a=H.v[k],b=H.v[(k+1)%6],key=Math.min(a,b)+'-'+Math.max(a,b);
      if(ek[key]===undefined){ek[key]=e.length;e.push({a,b,c:0});v[a].n.push(b);v[b].n.push(a);v[a].e.push(e.length-1);v[b].e.push(e.length-1)}
      e[ek[key]].c++}
  }
  const ang=o=>Math.atan2(o.y,o.x);
  const coast=e.map((x,i)=>i).filter(i=>e[i].c===1).sort((i,j)=>ang({x:v[e[i].a].x+v[e[i].b].x,y:v[e[i].a].y+v[e[i].b].y})-ang({x:v[e[j].a].x+v[e[j].b].x,y:v[e[j].a].y+v[e[j].b].y}));
  const rad=o=>Math.max(Math.abs(o.q),Math.abs(o.r),Math.abs(o.q+o.r));
  const ring=k=>h.map((o,i)=>i).filter(i=>rad(h[i])===k).sort((a,b)=>ang(h[b])-ang(h[a]));
  return{h,v,e,coast,r2:ring(2),r1:ring(1),r0:ring(0)};
})();
const other=(e,a)=>T.e[e].a===a?T.e[e].b:T.e[e].a;

// ---- creazione della partita ----
const TOK=[5,2,6,3,8,10,9,12,11,4,8,10,9,4,5,6,3,11];
function newGame(){
  const t=shuffle([0,0,0,0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,5]);
  // spirale ufficiale: parte da un angolo e gira in senso antiorario, saltando il deserto
  let c=0;while(Math.hypot(T.h[T.r2[c]].x,T.h[T.r2[c]].y)<3.2)c++;
  c=(c+2*rnd(6))%12;
  const i1=T.r1.map((_,i)=>i),A=(a,b)=>Math.hypot(T.h[a].x-T.h[b].x,T.h[a].y-T.h[b].y);
  const s=i1.sort((a,b)=>A(T.r1[a],T.r2[c])-A(T.r1[b],T.r2[c]))[0];
  const order=[...T.r2.map((_,i)=>T.r2[(c+i)%12]),...T.r1.map((_,i)=>T.r1[(s+i)%6]),T.r0[0]];
  const hex=t.map(x=>({t:x,n:0}));let k=0;
  for(const i of order)if(hex[i].t<5)hex[i].n=TOK[k++];
  const pt=shuffle([0,1,2,3,4,5,5,5,5]);let pos=rnd(30);
  const ports=pt.map((x,i)=>{const o={e:T.coast[pos%30],t:x};pos+=i%3===2?4:3;return o});
  return{hex,ports,rob:hex.findIndex(x=>x.t===5),vo:Array(54).fill(-1),vc:Array(54).fill(0),eo:Array(72).fill(-1),
    P:[0,1,2,3].map(()=>({res:[0,0,0,0,0],dev:[0,0,0,0,0],fresh:[0,0,0,0,0],kn:0,len:0,got:[0,0,0,0,0],noise:0})),
    bank:[19,19,19,19,19],deck:shuffle([...Array(14).fill(0),...Array(5).fill(1),2,2,3,3,4,4]),
    cur:0,start:0,phase:'setup',step:0,last:-1,todo:[],free:0,played:false,lr:-1,la:-1,turn:0,dice:[],offers:0,win:-1,hist:Array(13).fill(0)};
}
const seatOf=(G,i)=>(G.start+(i<4?i:7-i))%4;

// ---- interrogazioni ----
const freeV=(G,v)=>G.vo[v]<0&&T.v[v].n.every(n=>G.vo[n]<0);
const conn=(G,p,v)=>T.v[v].e.some(e=>G.eo[e]===p);
const count=(G,p,c)=>G.vo.reduce((s,o,i)=>s+(o===p&&G.vc[i]===c),0);
const nRoads=(G,p)=>G.eo.reduce((s,o)=>s+(o===p),0);
const canRoad=(G,p,e)=>G.eo[e]<0&&[T.e[e].a,T.e[e].b].some(v=>G.vo[v]===p||(G.vo[v]<0&&conn(G,p,v)));
function legal(G,p,k){
  if(G.phase==='setup'){
    if(k==='sett')return G.last<0?T.v.map((_,i)=>i).filter(v=>freeV(G,v)):[];
    if(k==='road')return G.last<0?[]:T.v[G.last].e.filter(e=>G.eo[e]<0);
    return[]}
  if(k==='sett')return count(G,p,1)<5?T.v.map((_,i)=>i).filter(v=>freeV(G,v)&&conn(G,p,v)):[];
  if(k==='city')return count(G,p,2)<4?T.v.map((_,i)=>i).filter(v=>G.vo[v]===p&&G.vc[v]===1):[];
  if(k==='road')return nRoads(G,p)<15?T.e.map((_,i)=>i).filter(e=>canRoad(G,p,e)):[];
  return[]}
function vp(G,p,hidden=true){let s=0;for(let i=0;i<54;i++)if(G.vo[i]===p)s+=G.vc[i];
  return s+(G.lr===p?2:0)+(G.la===p?2:0)+(hidden?G.P[p].dev[1]+G.P[p].fresh[1]:0)}
function rates(G,p){const r=[4,4,4,4,4];for(const o of G.ports)if(G.vo[T.e[o.e].a]===p||G.vo[T.e[o.e].b]===p){if(o.t===5)for(let i=0;i<5;i++)r[i]=Math.min(r[i],3);else r[o.t]=2}return r}
function longest(G,p){let best=0;const used=new Set();
  const go=(v,l)=>{if(l>best)best=l;if(l&&G.vo[v]>=0&&G.vo[v]!==p)return;
    for(const e of T.v[v].e)if(G.eo[e]===p&&!used.has(e)){used.add(e);go(other(e,v),l+1);used.delete(e)}};
  for(let v=0;v<54;v++)if(conn(G,p,v))go(v,0);return best}
function updLR(G){for(let p=0;p<4;p++)G.P[p].len=longest(G,p);
  const m=Math.max(...G.P.map(x=>x.len));if(m<5){G.lr=-1;return}
  if(G.lr>=0&&G.P[G.lr].len===m)return;const w=[0,1,2,3].filter(p=>G.P[p].len===m);G.lr=w.length===1?w[0]:-1}
const prodOf=(G,v,rob)=>{const o=[0,0,0,0,0];for(const h of T.v[v].h)if(G.hex[h].t<5&&!(rob&&h===G.rob))o[G.hex[h].t]+=pip(G.hex[h].n);return o};
function income(G,p,rob){const o=[0,0,0,0,0];for(let v=0;v<54;v++)if(G.vo[v]===p)prodOf(G,v,rob).forEach((x,i)=>o[i]+=x*G.vc[v]);return o}
const victims=(G,h,p)=>[...new Set(T.h[h].v.map(v=>G.vo[v]).filter(q=>q>=0&&q!==p&&sum(G.P[q].res)>0))];

// ---- azioni ----
const pay=(G,p,c)=>c.forEach((x,i)=>{G.P[p].res[i]-=x;G.bank[i]+=x});
function steal(G,p,q){if(q==null||q<0)return-1;const bag=[];G.P[q].res.forEach((n,i)=>{for(let k=0;k<n;k++)bag.push(i)});if(!bag.length)return-1;
  const r=bag[rnd(bag.length)];G.P[q].res[r]--;G.P[p].res[r]++;return r}
function produce(G,n){const w=G.P.map(()=>[0,0,0,0,0]);
  G.hex.forEach((h,i)=>{if(h.n===n&&i!==G.rob)for(const v of T.h[i].v)if(G.vo[v]>=0)w[G.vo[v]][h.t]+=G.vc[v]});
  for(let r=0;r<5;r++){const tot=sum(w.map(x=>x[r]));if(tot>G.bank[r]){const who=w.filter(x=>x[r]>0);if(who.length>1)w.forEach(x=>x[r]=0);else who[0][r]=G.bank[r]}
    w.forEach((x,p)=>{G.P[p].res[r]+=x[r];G.P[p].got[r]+=x[r];G.bank[r]-=x[r]})}
  return w}
function act(G,a){const p=G.cur,me=G.P[p];let out=null;
  switch(a.k){
  case'sett':G.vo[a.v]=p;G.vc[a.v]=1;
    if(G.phase==='setup'){G.last=a.v;if(G.step>3)for(const h of T.v[a.v].h){const t=G.hex[h].t;if(t<5){me.res[t]++;G.bank[t]--}}}
    else{pay(G,p,COST.sett);updLR(G)}break;
  case'road':G.eo[a.e]=p;
    if(G.phase==='setup'){G.last=-1;G.step++;if(G.step>7){G.phase='roll';G.cur=G.start;G.turn=1}else G.cur=seatOf(G,G.step)}
    else{if(G.free>0){G.free--;if(!legal(G,p,'road').length)G.free=0}else pay(G,p,COST.road);updLR(G)}break;
  case'city':G.vc[a.v]=2;pay(G,p,COST.city);break;
  case'buy':pay(G,p,COST.dev);out=G.deck.pop();me.fresh[out]++;break;
  case'roll':{const d=a.d||[1+rnd(6),1+rnd(6)],n=d[0]+d[1];G.dice=d;G.hist[n]++;
    if(n===7){G.todo=[0,1,2,3].filter(q=>sum(G.P[q].res)>7);G.phase=G.todo.length?'disc':'rob'}else{out=produce(G,n);G.phase='main'}break}
  case'disc':pay(G,a.p,a.d);G.todo=G.todo.filter(q=>q!==a.p);if(!G.todo.length)G.phase='rob';break;
  case'rob':G.rob=a.h;out=steal(G,p,a.q);G.phase='main';break;
  case'kn':me.dev[0]--;me.kn++;G.played=true;G.rob=a.h;out=steal(G,p,a.q);if(me.kn>=3&&(G.la<0||me.kn>G.P[G.la].kn))G.la=p;break;
  case'rb':me.dev[2]--;G.played=true;G.free=Math.min(2,15-nRoads(G,p));if(!legal(G,p,'road').length)G.free=0;break;
  case'yop':me.dev[3]--;G.played=true;for(const r of a.r)if(G.bank[r]>0){me.res[r]++;G.bank[r]--}break;
  case'mono':me.dev[4]--;G.played=true;out=0;G.P.forEach((o,q)=>{if(q!==p){out+=o.res[a.r];me.res[a.r]+=o.res[a.r];o.res[a.r]=0}});break;
  case'bank':{const r=rates(G,p)[a.g];me.res[a.g]-=r;G.bank[a.g]+=r;me.res[a.w]++;G.bank[a.w]--;break}
  case'swap':for(let i=0;i<5;i++){me.res[i]+=a.w[i]-a.g[i];G.P[a.q].res[i]+=a.g[i]-a.w[i]}G.offers++;break;
  case'end':me.fresh.forEach((n,i)=>{me.dev[i]+=n;me.fresh[i]=0});G.cur=(p+1)%4;G.turn++;G.phase='roll';G.played=false;G.free=0;G.offers=0;break}
  if(G.phase!=='setup'&&vp(G,G.cur)>=10){G.win=G.cur;G.phase='over'}
  return out}

// ---- valutazione degli incroci ----
const W={w:[.9,.9,.85,1.25,1.2],div:1.6,exp:.35,cit:.35,scar:.4,port2:.35,port3:1.3,rep:.35};
function scarcity(G){const t=[0,0,0,0,0];G.hex.forEach(h=>{if(h.t<5)t[h.t]+=pip(h.n)});const m=sum(t)/5;return t.map((x,i)=>Math.pow(m/Math.max(2,x),W.scar)*W.w[i])}
function setVal(G,vs,sc=scarcity(G)){const pr=[0,0,0,0,0],nums={};let s=0;
  for(const v of vs)for(const h of T.v[v].h){const H=G.hex[h];if(H.t<5){pr[H.t]+=pip(H.n);nums[H.n]=(nums[H.n]||0)+1}}
  pr.forEach((x,i)=>{s+=sc[i]*x+(x?W.div*Math.min(1,x/3):0)});
  s+=W.exp*Math.min(pr[0],pr[1])+W.cit*Math.min(pr[3],pr[4]);
  for(const n in nums)if(nums[n]>1)s-=W.rep*(nums[n]-1);
  for(const o of G.ports)if(vs.some(v=>v===T.e[o.e].a||v===T.e[o.e].b))s+=o.t===5?W.port3:W.port2*pr[o.t];
  return s}
// le stesse voci di setVal, separate: servono a spiegare un voto
function parts(G,vs){const sc=scarcity(G),pr=[0,0,0,0,0],nums={},avg=sum(sc)/5,o={pips:0,qual:0,div:0,exp:0,cit:0,rep:0,port:0};
  for(const v of vs)for(const h of T.v[v].h){const H=G.hex[h];if(H.t<5){pr[H.t]+=pip(H.n);nums[H.n]=(nums[H.n]||0)+1}}
  pr.forEach((x,i)=>{o.pips+=avg*x;o.qual+=(sc[i]-avg)*x;o.div+=x?W.div*Math.min(1,x/3):0});
  o.exp=W.exp*Math.min(pr[0],pr[1]);o.cit=W.cit*Math.min(pr[3],pr[4]);
  for(const n in nums)if(nums[n]>1)o.rep-=W.rep*(nums[n]-1);
  for(const x of G.ports)if(vs.some(v=>v===T.e[x.e].a||v===T.e[x.e].b))o.port+=x.t===5?W.port3:W.port2*pr[x.t];
  return{o,pr,sc}}
const owned=(G,p)=>G.vo.map((o,i)=>o===p?i:-1).filter(i=>i>=0);
function rank(G,p){const sc=scarcity(G),mine=owned(G,p);
  return legal(G,p,'sett').map(v=>({v,s:setVal(G,[...mine,v],sc)})).sort((a,b)=>b.s-a.s)}
function setupRoad(G,p,v){let best=null;const sc=scarcity(G);
  // le strade puntano al miglior incrocio ancora libero a due passi; chi deve ancora piazzare puo' toglierli
  for(const e of T.v[v].e)if(G.eo[e]<0){const w=other(e,v);let s=-9;
    if(G.vo[w]<0)for(const x of T.v[w].n)if(x!==v&&freeV(G,x)){const n=setVal(G,[x],sc);s=Math.max(s,n)}
    if(!best||s>best.s)best={e,s}}
  return best.e}

// ---- bot: scelta dell'obiettivo ----
const POL={dev:.75,lr:2,off:2,army:.35,prod:1.1};
function eta(hand,cost,inc,rt){for(let t=0;t<=48;t+=t<8?1:3){let need=0,sur=0;
  for(let i=0;i<5;i++){const x=hand[i]+inc[i]*t/36-cost[i];if(x<0)need-=x;else sur+=t?x/rt[i]:Math.floor(x/rt[i])}
  if(sur>=need-1e-9)return t}return 60}
const addC=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k);
function goals(G,p){const me=G.P[p],K=me.pol?{...POL,...me.pol}:POL,inc=income(G,p),rt=rates(G,p),out=[],lead=Math.max(...[0,1,2,3].map(q=>vp(G,q,false))),mine=vp(G,p);
  const V=4+lead*.9+(mine>=8?6:0),pw=Math.max(.25,K.prod-lead*.09),sc=scarcity(G),push=(g)=>{out.push(g)};
  for(const v of legal(G,p,'city'))push({k:'city',v,cost:COST.city,val:V+pw*sum(prodOf(G,v).map((x,i)=>x*sc[i]))});
  const nr=nRoads(G,p);
  if(count(G,p,1)<5){const dist={},from={},q=[];
    for(let v=0;v<54;v++)if((G.vo[v]===p)||(G.vo[v]<0&&conn(G,p,v))){dist[v]=0;q.push(v)}
    const base=setVal(G,owned(G,p),sc),mineV=owned(G,p);
    for(let i=0;i<q.length;i++){const v=q[i];
      if(freeV(G,v)&&nr+dist[v]<=15){let path=[],x=v;while(from[x]!==undefined){path.unshift(from[x].e);x=from[x].v}
        let risk=0;if(dist[v])for(const n of T.v[v].e)if(G.eo[n]>=0&&G.eo[n]!==p)risk=1;
        push({k:'sett',v,path,cost:addC(COST.sett,COST.road,dist[v]),val:(V+pw*Math.max(1,setVal(G,[...mineV,v],sc)-base))*(risk?.75:1)})}
      if(dist[v]<3&&!(G.vo[v]>=0&&G.vo[v]!==p))for(const e of T.v[v].e)if(G.eo[e]<0){const w=other(e,v);if(dist[w]===undefined){dist[w]=dist[v]+1;from[w]={v,e};q.push(w)}}}}
  if(G.deck.length){const k=me.kn+me.dev[0]+me.fresh[0],need=Math.max(3,G.la<0?3:G.P[G.la].kn+1);
    push({k:'buy',cost:COST.dev,val:V*K.dev+(G.la!==p&&need-k<=2&&need>k?V*K.army:0)+(mine>=8?2:0)})}
  if(G.lr!==p&&nr<15){const target=Math.max(5,G.lr>=0?G.P[G.lr].len+1:5),gap=target-me.len;
    if(gap<=2&&gap>0&&nr+gap<=15){let b=null;for(const e of legal(G,p,'road')){G.eo[e]=p;const l=longest(G,p);G.eo[e]=-1;if(l>me.len&&(!b||l>b.l))b={e,l}}
      if(b)push({k:'lr',e:b.e,cost:COST.road.map(x=>x*gap),val:K.lr*V*(gap===1?1:.7)})}}
  for(const g of out){g.t=eta(me.res,g.cost,inc,rt);g.s=g.val/(g.t+K.off)}
  return out.sort((a,b)=>b.s-a.s)}
function handScore(G,p,hand){const me=G.P[p],o=me.res;me.res=hand;const g=goals(G,p).slice(0,1);me.res=o;return g.length?g[0].s:0}
function accepts(G,q,p,give,get){ // q riceve give, cede get
  if(!has(G.P[q].res,get))return false;const lead=vp(G,p,false);if(lead>=8)return false;
  const a=handScore(G,q,G.P[q].res),b=handScore(G,q,addC(addC(G.P[q].res,give),get,-1));
  return b>a*(1.01+(lead>=7?.15:0))}
function robScore(G,p,i,lead=Math.max(...[0,1,2,3].filter(q=>q!==p).map(q=>vp(G,q,false)))){const h=G.hex[i];let s=0;
  for(const v of T.h[i].v){const o=G.vo[v];if(o===p)s-=pip(h.n)*G.vc[v]*2;else if(o>=0)s+=pip(h.n)*G.vc[v]*(1+.25*(vp(G,o,false)-lead+3))}
  const vs=victims(G,i,p).sort((a,b)=>(vp(G,b,false)*2+sum(G.P[b].res)*.5)-(vp(G,a,false)*2+sum(G.P[a].res)*.5));if(vs.length)s+=2;
  return{h:i,q:vs.length?vs[0]:-1,s}}
function bestRob(G,p){let b=null;const lead=Math.max(...[0,1,2,3].filter(q=>q!==p).map(q=>vp(G,q,false)));
  G.hex.forEach((h,i)=>{if(i===G.rob)return;const r=robScore(G,p,i,lead);if(!b||r.s>b.s)b=r});return b}
function bestDisc(G,p){const hand=[...G.P[p].res],n=Math.floor(sum(hand)/2),d=[0,0,0,0,0],g=goals(G,p)[0],c=g?g.cost:[0,0,0,0,0];
  for(let k=0;k<n;k++){let b=-1,bs=-99;hand.forEach((x,i)=>{if(x>0){const s=x-c[i]+(x>c[i]?5:0);if(s>bs){bs=s;b=i}}});hand[b]--;d[b]++}return d}
// ask(q,give,get) chiede a un umano; se manca, i bot rispondono con accepts
function botAct(G,p,opt={}){const me=G.P[p];
  if(G.phase==='setup'){if(G.last>=0)return{k:'road',e:setupRoad(G,p,G.last)};const r=rank(G,p);return{k:'sett',v:r[me.noise?rnd(Math.min(6,r.length)):0].v}}
  if(G.phase==='disc')return{k:'disc',p,d:bestDisc(G,p)};
  if(G.phase==='rob'){const r=bestRob(G,p);return{k:'rob',h:r.h,q:r.q}}
  const knight=()=>{if(G.played||!me.dev[0])return null;const need=Math.max(3,G.la<0?3:G.P[G.la].kn+1),on=T.h[G.rob].v.some(v=>G.vo[v]===p);
    if(on||(G.la!==p&&me.kn+me.dev[0]>=need)||me.dev[0]>1){const r=bestRob(G,p);return{k:'kn',h:r.h,q:r.q}}return null};
  if(G.phase==='roll')return knight()||{k:'roll'};
  const gs=goals(G,p);
  if(G.free>0){const g=gs.find(x=>x.k==='lr'||(x.k==='sett'&&x.path.length));const e=g?(g.k==='lr'?g.e:g.path[0]):legal(G,p,'road')[0];return{k:'road',e,goal:g}}
  const kn=knight();if(kn)return kn;
  const g=gs[0];if(!g)return{k:'end'};
  const doit=g=>g.k==='lr'?{k:'road',e:g.e}:g.k==='sett'?(g.path.length?{k:'road',e:g.path[0]}:{k:'sett',v:g.v}):g.k==='buy'?{k:'buy'}:{k:'city',v:g.v};
  const now=g=>has(me.res,g.k==='lr'||(g.k==='sett'&&g.path.length)?COST.road:g.cost);
  if(me.noise&&Math.random()<me.noise)return{k:'end'};
  if(!G.played){
    const miss=g.cost.map((c,i)=>Math.max(0,c-me.res[i]));
    if(me.dev[3]&&sum(miss)>0&&sum(miss)<=2){const r=[];miss.forEach((n,i)=>{for(let k=0;k<n;k++)r.push(i)});while(r.length<2)r.push(4);return{k:'yop',r,goal:g}}
    if(me.dev[4]){let b=0;const tot=[0,1,2,3,4].map(r=>sum(G.P.map((o,q)=>q===p?0:o.res[r])));tot.forEach((x,i)=>{if(x+(miss[i]?1.5:0)>tot[b]+(miss[b]?1.5:0))b=i});if(tot[b]>=4)return{k:'mono',r:b,goal:g}}
    if(me.dev[2]&&nRoads(G,p)<14&&gs.slice(0,3).some(x=>x.k==='lr'||(x.k==='sett'&&x.path.length)))return{k:'rb',goal:g}}
  if(now(g))return{...doit(g),goal:g};
  const rt=rates(G,p),sur=me.res.map((x,i)=>x-g.cost[i]),miss=g.cost.map((c,i)=>Math.max(0,c-me.res[i]));
  // prima gli altri giocatori, poi la banca
  if(G.offers<3&&!opt.noSwap){for(let w=0;w<5;w++)if(miss[w])for(let x=0;x<5;x++)if(sur[x]>0&&x!==w){
    const gv=[0,0,0,0,0],gt=[0,0,0,0,0];gv[x]=1;gt[w]=1;
    for(let i=1;i<4;i++){const q=(p+i)%4;if(!G.P[q].res[w]||vp(G,q,false)>=8)continue;
      if(opt.human===q?(!opt.refused||!opt.refused.includes(x+'-'+w)):accepts(G,q,p,gv,gt))return{k:'swap',q,g:gv,w:gt,goal:g}}}}
  if(sum(sur.map((x,i)=>Math.max(0,Math.floor(x/rt[i]))))>=sum(miss)||(sum(me.res)>7&&sur.some((x,i)=>x>=rt[i]))){
    const w=miss.findIndex((x,i)=>x>0&&G.bank[i]>0);let x=-1;sur.forEach((n,i)=>{if(n>=rt[i]&&i!==w&&(x<0||n/rt[i]>sur[x]/rt[x]))x=i});if(w>=0&&x>=0)return{k:'bank',g:x,w,goal:g}}
  // costruzioni secondarie che non rallentano l'obiettivo (o che svuotano una mano a rischio)
  const inc=income(G,p);for(const o of gs.slice(1,8))if(now(o)){const c=o.k==='lr'||(o.k==='sett'&&o.path.length)?COST.road:o.cost;
    const t=eta(addC(me.res,c,-1),g.cost,inc,rt);if(t-g.t<=1||(sum(me.res)>7&&t-g.t<=6))return{...doit(o),goal:o}}
  return{k:'end',goal:g}}
function actor(G){return G.phase==='disc'?G.todo[0]:G.cur}
function playout(G,max=400){while(G.phase!=='over'&&G.turn<max)act(G,botAct(G,actor(G)));return G.win}

root.C={robScore,handScore,POL,parts,RES,COST,T,W,pip,sum,clone,has,addC,newGame,legal,freeV,vp,rates,income,prodOf,victims,act,rank,setVal,setupRoad,owned,goals,accepts,bestRob,bestDisc,botAct,actor,playout,seatOf,count,nRoads,scarcity,eta};
})(typeof window==='undefined'?globalThis:window);
