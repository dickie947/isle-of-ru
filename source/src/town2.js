/* ===== Builder's Update part 2 (v2.9.0): land that grows, what a building is for, who lives there, visits, challenges,
   the storm test, the weekly real-LEGO challenge and the grown-up's sticker. Loaded after town.js; shares its scope. ===== */

/* ---------- land that grows with practice days ---------- */
const TW_LAND=[{d:0,r:[9,7,39,29],cap:6,n:'the meadow'},{d:5,r:[6,5,42,30],cap:9,n:'the wide meadow'},{d:12,r:[0,0,48,34],cap:12,n:'the whole island'}];
const twDays=()=>((S&&S.days)||[]).length;
function twLevel(){let L=0;TW_LAND.forEach((l,i)=>{if(twDays()>=l.d)L=i});return L}
const twCap=()=>TW_LAND[twLevel()].cap;
const twOpen=(i,j)=>{const r=TW_LAND[twLevel()].r;return i>=r[0]&&i<r[2]&&j>=r[1]&&j<r[3]};
function twNextLand(){const L=twLevel(),n=TW_LAND[L+1];return n?{more:n.d-twDays(),n:n.n,cap:n.cap}:null}
function twMist(c){
  const L=twLevel();if(L>=TW_LAND.length-1)return;const r=TW_LAND[L].r,W_=TOWNZ.W*T,H_=TOWNZ.H*T;
  c.save();c.fillStyle='rgba(226,236,248,.5)';c.beginPath();c.rect(0,0,W_,H_);c.rect(r[0]*T,r[1]*T,(r[2]-r[0])*T,(r[3]-r[1])*T);c.fill('evenodd');
  c.setLineDash([8,6]);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.strokeRect(r[0]*T,r[1]*T,(r[2]-r[0])*T,(r[3]-r[1])*T);
  const nx=twNextLand();if(nx){c.font='700 13px Inter,system-ui,sans-serif';c.textAlign='center';c.lineWidth=3.4;c.strokeStyle='rgba(20,30,28,.7)';c.fillStyle='#fff8e6';
    const t=`Mist. More land opens after ${nx.more} more day${nx.more===1?'':'s'} of practice.`;c.setLineDash([]);c.strokeText(t,24*T,r[1]*T-8);c.fillText(t,24*T,r[1]*T-8)}
  c.restore()}

/* ---------- what a building is for, and who lives there ---------- */
const TW_USES=[
 {id:'home',n:'Home',em:'🛏️',d:0,t:'A family home with a cosy bed.',say:["A warm bed, a rug and a kettle. It is the cosiest room in the town.","Home is where the biscuits are."]},
 {id:'stable',n:'Dragon stable',em:'🐉',d:2,t:'A bed of hay for a dragon.',say:["A heap of warm hay. Something big has been sleeping here and left the shape of its curl.","The hay is toasty. Dragons like that."]},
 {id:'workshop',n:'Workshop',em:'🔨',d:5,t:'A bench for making things.',say:["A workbench with a hammer, a saw and a tidy row of pegs. Everything is measured twice.","Sawdust smells like trees. A good building starts here."]},
 {id:'store',n:'Farm store',em:'🧺',d:8,t:'Baskets of things from the farm.',say:["Baskets of eggs, jars of honey and a sack of oats. A sign says: count your change.","Three baskets, six eggs in each. That is a lot of omelette."]},
 {id:'school',n:'Little school',em:'📚',d:12,t:'Books and a blackboard.',say:["A blackboard with a sum in chalk. Someone has rubbed out the answer and left only the working.","Books in a tall pile. The top one is about dragons."]}];
const TW_USE_BY={};TW_USES.forEach(u=>TW_USE_BY[u.id]=u);
const TW_RES=[{id:'ember',em:'🐲'},{id:'daddy'},{id:'andy'},{id:'nanna'},{id:'crumpet'},{id:'murphy'}];
const twResName=id=>id==='ember'?((S.dragon&&S.dragon.name)||'Ember'):((CAST.find(v=>v.id===id)||{}).name||id);
const TW_EM={};
function twEm(ch,px,w,h){const k=ch+px;return TW_EM[k]||(TW_EM[k]=mk(w,h,c=>{shadowBlob(c,w/2,h-6,w*.32,4,.3);c.font=px+'px "Apple Color Emoji","Segoe UI Emoji",system-ui,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(ch,w/2,h-9)}))}
function twLabel(b){const u=TW_USE_BY[b.use];return (b.dad&&b.dad.s?b.dad.s+' ':'')+(u?u.em+' ':'')+b.n+(b.storm?' ☔':'')}
/* the character who lives in a building also stands by its door in the town */
function twResAdd(list,c){
  if(daylight()>.6)return;castSprites();castSprites2();
  yd().town.forEach(b=>{if(!b.res||!b.fw||b.res==='ember')return;const sp=SPR.cast&&SPR.cast[b.res];if(!sp)return;
    const x=(b.x+b.fw/2+1.3)*T,y=(b.y+b.fh+.45)*T,dog=b.res==='crumpet'||b.res==='murphy',ax=b.res==='murphy'?42:(dog?28:30),ay=b.res==='murphy'?54:(dog?44:80);
    list.push({y:y,fn:()=>c.drawImage(sp,x-ax,y-ay,sp.width/SC,sp.height/SC)})})}
/* inside a building: a prop for its purpose and the resident, on floor squares that never cut the room in two */
function twComps(p,gone){   /* how many separate walkable areas: furniture blocks walking, so a bed can already split a room */
  const ok=k=>{const id=p[k];return id&&!gone.has(k)&&(id==='floor'||id==='door'||id==='gate'||YD_ROOFISH.includes(id)||!(YP_BY[id]&&YP_BY[id].solid))};
  const ks=Object.keys(p).filter(ok);if(!ks.length)return 0;const seen=new Set();let n=0;
  for(const s0 of ks){if(seen.has(s0))continue;n++;seen.add(s0);const q=[s0];
    while(q.length){const [i,j]=q.pop().split(',').map(Number);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const k=(i+dx)+','+(j+dy);if(!seen.has(k)&&ok(k)){seen.add(k);q.push(k)}})}}
  return n}
const twConnected=(p,gone)=>twComps(p,gone)<=1;
function twRoomExtras(z){
  const b=z.rec;if(!b||(!b.use&&!b.res))return;
  const d=b.door||[0,0],fl=Object.keys(b.p).filter(k=>b.p[k]==='floor'||b.p[k]==='rug').map(k=>k.split(',').map(Number));
  fl.sort((a,c)=>Math.hypot(c[0]-d[0],c[1]-d[1])-Math.hypot(a[0]-d[0],a[1]-d[1]));
  const want=(b.use?1:0)+(b.res?1:0),gone=new Set(),spots=[],base0=Math.max(1,twComps(b.p,new Set()));
  for(const f of fl){if(spots.length>=want)break;if(spots.some(s=>Math.abs(s[0]-f[0])+Math.abs(s[1]-f[1])<2))continue;
    gone.add(f[0]+','+f[1]);if(twComps(b.p,gone)<=base0)spots.push(f);else gone.delete(f[0]+','+f[1])}
  castSprites();castSprites2();let n=0;
  const put=(spr,ax,ay,act,f)=>{const i=z.ox+f[0],j=z.oy+f[1];addObj(spr,i+.5,j+.95,ax,ay,{});block([[i,j]],null,act);hitArea(i,j,[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1]])};
  if(b.use&&spots[n]){const u=TW_USE_BY[b.use];if(u){put(twEm(u.em,40,52,56),26,48,'yard:use',spots[n]);n++}}
  if(b.res&&spots[n]){
    if(b.res==='ember')put(twEm('🐲',38,52,56),26,48,'yard:res',spots[n]);
    else{const sp=SPR.cast&&SPR.cast[b.res];if(sp){const dog=b.res==='crumpet'||b.res==='murphy';put(sp,b.res==='murphy'?42:(dog?28:30),b.res==='murphy'?54:(dog?44:80),'yard:res',spots[n])}}}}
function twResSay(){
  const b=yd().town[TW.cur]||(TW.vis&&TW.visRec);if(!b||!b.res)return;
  if(b.res==='ember'){vsay(pick([`${twResName('ember')} stretches, yawns a small puff of smoke and curls up again. Being home is the best.`,`${twResName('ember')} thumps a tail. This is a very good building.`]));return}
  const v=CAST.find(q=>q.id===b.res);if(v)vsay(castSay(v,pick(v.chat)))}
function twUseSay(){
  const b=yd().town[TW.cur]||(TW.vis&&TW.visRec);if(!b||!b.use)return;const u=TW_USE_BY[b.use];if(u)vsay(`${u.em} ${u.n}. ${pick(u.say)}`)}

/* ---------- sharing the town with the family (read only) ---------- */
function twShare(){
  try{const y=yd(),f=Fam.get();f.names[SAVE_KEY]=f.names[SAVE_KEY]||(S.hero&&S.hero.name)||'Someone';f.towns=f.towns||{};
    const old=(f.towns[SAVE_KEY]&&f.towns[SAVE_KEY].b)||[];
    f.towns[SAVE_KEY]={b:y.town.map(b=>{const o=old.find(q=>q.id===b.id);return {id:b.id,n:b.n,s:b.s,c:b.c,r:b.r,p:b.p,rot:b.rot||{},up:b.up||[],rf:b.rf||{},door:b.door,use:b.use||'',res:b.res||'',storm:b.storm||0,dad:b.dad||null,react:(o&&o.react)||{}}})};
    Fam.put(f)}catch(_){}}
const twOthers=()=>{const f=Fam.get(),t=f.towns||{};return Object.keys(t).filter(k=>k!==SAVE_KEY&&t[k]&&t[k].b&&t[k].b.length)};
function twVisitList(){
  const f=Fam.get(),ks=twOthers();if(!ks.length){vsay('Nobody else has a town to visit yet. When your brother or sister places a building, it will be here.');return}
  const cards=ks.map(k=>f.towns[k].b.map((b,i)=>{const got=(b.react||{})[SAVE_KEY]||'';
    return `<div class="card yd-card"><canvas class="yd-vt" data-k="${k}" data-i="${i}" width="240" height="150"></canvas><b>${esc(ydWho(f,k))}'s ${esc(b.n)}</b><small>${b.use&&TW_USE_BY[b.use]?TW_USE_BY[b.use].em+' '+TW_USE_BY[b.use].n:''}${b.storm?' ☔':''}</small>
    <div class="yd-st">${YD_STICKERS.map(s=>`<button class="btn btn-sm${got===s?' sel':''}" data-yd="vt-react" data-k="${k}" data-i="${i}" data-s="${s}">${s}</button>`).join('')}</div>
    <button class="btn btn-sm btn-ember" data-yd="vt-in" data-k="${k}" data-i="${i}">Visit inside</button></div>`}).join('')).join('');
  openSheet(`<div class="row spread"><h2>Visit a town</h2><button class="btn btn-ghost btn-sm" data-yd="gclose">${ic('close',18)} Close</button></div><p class="sub">You can walk inside, look around and leave a kind sticker. Nobody can change anyone else's building.</p><div class="shop">${cards}</div>`,{wide:true});
  document.querySelectorAll('.yd-vt').forEach(cv=>{const b=f.towns[cv.dataset.k].b[+cv.dataset.i];if(!b)return;const c=b.c||24,r=b.r||12,tl=Math.max(8,Math.floor(Math.min(236/c,146/r)));cv.width=c*tl;cv.height=r*tl;cv.style.width=Math.max(40,Math.round(c/24*100))+'%';ydDraw(cv.getContext('2d'),b.p,tl,true,c,r,null,b.rot)})}
async function twVisitIn(k,i){
  const f=Fam.get(),b=f.towns&&f.towns[k]&&f.towns[k].b[i];if(!b||VS.traveling)return;
  TW.vis={k,i};TW.visRec=b;TW.cur=null;closeSheetSafe();
  const z=twRoomZone(b);await travelTo(z.id);
  if(Z===z)setTimeout(()=>{if(Z===z)vsay(`You are visiting ${ydWho(f,k)}'s ${b.n}. Look around. The door takes you back to your own town.`)},500)}
function twVisitReact(k,i,s){const f=Fam.get(),b=f.towns&&f.towns[k]&&f.towns[k].b[i];if(!b)return;b.react=b.react||{};b.react[SAVE_KEY]=b.react[SAVE_KEY]===s?'':s;Fam.put(f);twVisitList()}

/* ---------- challenges that the children set for each other ---------- */
const twCnt=(b,id)=>Object.values(b.p).filter(v=>v===id).length,twN=b=>Object.keys(b.p).length;
const TW_CH=[
 {id:'win3',t:'Build a hut or a house with at least 3 windows.',ok:b=>b.s!=='hall'&&twCnt(b,'window')>=3},
 {id:'p20',t:'Build something with 20 pieces or fewer. Make every piece count.',ok:b=>twN(b)<=20&&twN(b)>=6},
 {id:'boat',t:'Build a boat with a hull, a mast and a sail.',ok:b=>twCnt(b,'hull')&&twCnt(b,'mast')&&twCnt(b,'sail')},
 {id:'tower',t:'Build something with a tower top.',ok:b=>twCnt(b,'tower')>=1},
 {id:'stone',t:'Build a fort with at least 10 stone walls.',ok:b=>twCnt(b,'wallS')>=10},
 {id:'dry',t:'Build a building that passes the storm test.',ok:b=>!!b.storm},
 {id:'prow',t:'Build a longhouse with a dragon prow.',ok:b=>twCnt(b,'prow')>=1},
 {id:'big',t:'Build something with 60 pieces or more.',ok:b=>twN(b)>=60}];
const TW_CH_BY={};TW_CH.forEach(c=>TW_CH_BY[c.id]=c);
function twChalCheck(){
  const f=Fam.get(),ch=f.chal||{},y=yd();let hit=null;
  Object.keys(ch).forEach(k=>{if(k===SAVE_KEY||!ch[k])return;const def=TW_CH_BY[ch[k].id];ch[k].done=ch[k].done||{};
    if(def&&!ch[k].done[SAVE_KEY]&&y.town.some(b=>def.ok(b))){ch[k].done[SAVE_KEY]=today();hit=[k,def]}});
  if(hit){f.chal=ch;Fam.put(f);try{Audio_.fx('fanfare')}catch(_){}vtoast(`You did ${ydWho(f,hit[0])}'s challenge! ${hit[1].t}`,4200)}}
function twChalSheet(){
  openSheet(`<div class="row spread"><h2>Set a challenge</h2><button class="btn btn-ghost btn-sm" data-yd="gclose">${ic('close',18)} Close</button></div><p class="sub">Pick one for your brother or sister. Any building in their town can win it.</p>
   <div class="shop">${TW_CH.map(c=>`<div class="card"><b>${c.t}</b><button class="btn btn-sm btn-ember" data-yd="ch-set" data-id="${c.id}">Set this one</button></div>`).join('')}</div>`,{wide:true})}
function twChalHtml(){
  const f=Fam.get(),ch=f.chal||{};let h='';
  Object.keys(ch).forEach(k=>{if(k===SAVE_KEY||!ch[k]||!TW_CH_BY[ch[k].id])return;const d=(ch[k].done||{})[SAVE_KEY];
    h+=`<div class="card yd-card"><b>Challenge from ${esc(ydWho(f,k))}</b><small>${TW_CH_BY[ch[k].id].t}</small><small>${d?'Done! ⭐':'Not done yet.'}</small></div>`});
  const mine=ch[SAVE_KEY];
  if(mine&&TW_CH_BY[mine.id]){const who=Object.keys(mine.done||{});h+=`<div class="card yd-card"><b>Your challenge</b><small>${TW_CH_BY[mine.id].t}</small><small>${who.length?who.map(k=>esc(ydWho(f,k))+' did it! 🎉').join(' '):'Waiting for someone to take it on.'}</small></div>`}
  return h}

/* ---------- the weekly real-LEGO challenge ---------- */
const TW_LEGO=["Build the front wall of a town building in real LEGO. Count the bricks across and up. How many bricks is the wall?","Build a tiny hut with a door and a roof. Count every brick. Is it more or fewer than 40?","Build a dragon stable with a hay corner. How many bricks tall is the door?","Build a boat with a mast. How many bricks long is the hull?","Build a tower. How many bricks high can it go before it wobbles?","Build a house with no gaps, then blow on it like a storm. Does it stand?","Build a long wall in two colours. Count each colour, then add them.","Build a bridge between two piles of books. How many bricks does it need?","Build a room for someone from the island. How many bricks is the floor?","Build a fort with four towers. Count the bricks in one tower, then work out all four.","Copy one of your Town buildings in real LEGO, as close as you can.","Build something for a person in your family and give it to them."];
function twWeek(){const t=today().split('-').map(Number);return Math.floor((Date.UTC(t[0],t[1]-1,t[2])-Date.UTC(2026,0,5))/604800000)}
const twLegoText=()=>TW_LEGO[((twWeek()%TW_LEGO.length)+TW_LEGO.length)%TW_LEGO.length];
function twLegoHtml(){
  const y=yd(),wk=twWeek(),done=!!(y.lego&&y.lego[wk]),n=Object.keys(y.lego||{}).length;
  return `<div class="card yd-card"><b>🧱 This week's real LEGO challenge</b><small>${esc(twLegoText())}</small>${done?'<small>Done this week! 🏆</small>':'<button class="btn btn-sm btn-ember" data-yd="lego-done">We built it</button>'}<small>${n} week${n===1?'':'s'} so far.</small></div>`}

/* ---------- the storm test ---------- */
function twWet(b){
  const p=b.p,bb=twBBox(p),cov=k=>!!((b.rf&&b.rf[k])||(b.up&&b.up.some(u=>u&&u.p&&u.p[k]))),solid=k=>{const id=p[k];if(cov(k))return true;if(!id)return false;if(id==='door')return true;const d=YP_BY[id];return !!(d&&d.solid&&!d.fl)};
  const wet=new Set(),seen=new Set(),q=[[bb.i0-1,bb.j0-1]];seen.add((bb.i0-1)+','+(bb.j0-1));
  while(q.length){const [i,j]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+dx,y=j+dy;if(x<bb.i0-1||x>bb.i1+1||y<bb.j0-1||y>bb.j1+1)continue;const k=x+','+y;if(seen.has(k)||solid(k))continue;seen.add(k);q.push([x,y]);if(ydFloorish(p[k]))wet.add(k)}}
  return {floors:Object.keys(p).filter(k=>ydFloorish(p[k])).length,wet:[...wet]}}
function twStorm(n){
  const y=yd(),b=y.town[n];if(!b)return;const r=twWet(b),dry=r.floors-r.wet.length,pass=r.floors>=4&&!r.wet.length;
  if(pass&&!b.storm){b.storm=1;saveState();twShare();twChalCheck()}
  const drops=Array.from({length:18},(_,i)=>`<span style="left:${(i*37)%96}%;animation-delay:${(i%6)*.25}s">💧</span>`).join('');
  openSheet(`<div class="center" style="padding:8px 10px"><h2>Storm test: ${esc(b.n)}</h2><div class="yd-rainbox"><div class="yd-rain">${drops}</div><canvas id="twstorm" width="320" height="200"></canvas></div>
    ${pass?`<p class="yd-q">Dry as a bone! All ${r.floors} floor squares stayed dry. ☔</p><p class="sub">Your building is storm-proof.</p>`
     :r.floors<4?`<p class="yd-q">There are not enough floor squares to test. Add some floor inside.</p>`
     :`<p class="yd-q">The wind blew in. ${r.wet.length} of ${r.floors} floor squares got wet.</p><p class="sub">${r.floors} − ${r.wet.length} = ${dry} squares stayed dry. The blue squares are where the rain got in. Close the gaps with walls, then test again.</p>`}
    <div class="row" style="justify-content:center;gap:10px"><button class="btn btn-ghost" data-yd="gclose">Close</button></div></div>`);
  const cv=document.getElementById('twstorm');if(cv){const c=b.c||24,rr=b.r||12,tl=Math.max(8,Math.floor(Math.min(320/c,200/rr)));cv.width=c*tl;cv.height=rr*tl;const g=cv.getContext('2d');ydDraw(g,b.p,tl,true,c,rr,null,b.rot);
    g.fillStyle='rgba(50,130,255,.6)';r.wet.forEach(k=>{const [i,j]=k.split(',').map(Number);g.fillRect(i*tl,j*tl,tl,tl)})}
  try{Audio_.fx(pass?'good':'soft')}catch(_){}}

/* ---------- the use and resident sheet ---------- */
function twUseSheet(n){
  const y=yd(),b=y.town[n];if(!b)return;const days=twDays();
  const uses=TW_USES.map(u=>{const ok=days>=u.d,on=b.use===u.id;return `<div class="card yd-card"><b>${u.em} ${u.n}</b><small>${ok?u.t:`Opens after ${u.d} days of practice. You have ${days}.`}</small><button class="btn btn-sm${on?' sel':' btn-ember'}" data-yd="use-set" data-n="${n}" data-u="${u.id}"${ok?'':' disabled'}>${on?'Chosen':'Choose'}</button></div>`}).join('');
  const res=TW_RES.map(r=>`<button class="btn btn-sm${b.res===r.id?' sel':''}" data-yd="res-set" data-n="${n}" data-r="${r.id}">${esc(twResName(r.id))}</button>`).join('');
  openSheet(`<div class="row spread"><h2>${esc(b.n)}: what is it for?</h2><button class="btn btn-ghost btn-sm" data-yd="gclose">${ic('close',18)} Close</button></div>
    <div class="shop">${uses}</div><h3 style="margin:14px 0 6px">Who lives here?</h3><p class="sub">Pick one. They move out of anywhere else.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;justify-content:center">${res}<button class="btn btn-sm btn-ghost" data-yd="res-set" data-n="${n}" data-r="">Nobody</button></div>`,{wide:true})}

/* ---------- the Town Book (replaces the first one) ---------- */
function townBook(){
  twChalCheck();
  const y=yd(),bs=y.town,sv=y.surv||{q:0,ok:0},nxt=YD_RANKS.find(([k])=>k>bs.length),cap=twCap(),nl=twNextLand(),f=Fam.get();
  const ready=!!twDraft()&&bs.length<cap,others=twOthers();
  openSheet(`<div class="row spread"><h2>Town Book</h2><button class="btn btn-ghost btn-sm" data-yd="gclose">${ic('close',18)} Close</button></div>
    <p class="sub">You are a <b>${ydRank(bs.length)}</b>. ${bs.length} of ${cap} buildings.${nxt?` Next rank, <b>${nxt[1]}</b>, at ${nxt[0]} building${nxt[0]===1?'':'s'}.`:' You have the top rank.'}${sv.q?` The surveyor has measured ${sv.q} thing${sv.q===1?'':'s'} and you got ${sv.ok} right.`:''}</p>
    <p class="sub">Your land is <b>${TW_LAND[twLevel()].n}</b>.${nl?` After ${nl.more} more day${nl.more===1?'':'s'} of practice it grows to ${nl.n}, with room for ${nl.cap} buildings.`:' It is as big as it gets.'}</p>
    ${ready?`<div class="card yd-card"><b>${esc(y.name||'Your new build')} is waiting in the Builder's Yard</b><button class="btn btn-ember" data-yd="bk-place">Place it in the town</button></div>`:''}
    <div class="shop">${twLegoHtml()}${twChalHtml()}
      <div class="card yd-card"><b>Challenges</b><small>Set one for your brother or sister.</small><button class="btn btn-sm btn-ember" data-yd="ch-open">Set a challenge</button>${others.length?'<button class="btn btn-sm" data-yd="vt-open">Visit a town</button>':''}</div></div>
    <div class="shop">${bs.map((b,n)=>{const u=TW_USE_BY[b.use],fb=((f.towns||{})[SAVE_KEY]||{b:[]}).b.find(q=>q.id===b.id),rc=fb&&fb.react?Object.keys(fb.react).filter(k=>fb.react[k]).map(k=>`${esc(ydWho(f,k))} gave ${fb.react[k]}`).join(' · '):'';
      return `<div class="card yd-card"><canvas class="yd-bk" data-n="${n}" width="240" height="150"></canvas><b>${esc(twLabel(b))}</b><small>${esc(ydDim(b.s).n)}, placed ${esc(b.ts||'')}${b.res?`. ${esc(twResName(b.res))} lives here`:''}</small>${rc?`<small>${rc}</small>`:''}${b.dad&&b.dad.t?`<small>From ${esc(b.dad.from||'a grown-up')}: ${esc(b.dad.t)}</small>`:''}
      <div class="row" style="gap:6px;justify-content:center;flex-wrap:wrap"><button class="btn btn-sm btn-ember" data-yd="bk-go" data-n="${n}">Go inside</button><button class="btn btn-sm" data-yd="bk-use" data-n="${n}">What for?</button><button class="btn btn-sm" data-yd="bk-storm" data-n="${n}">Storm test</button><button class="btn btn-sm btn-ghost" data-yd="bk-down" data-n="${n}">Take it down</button></div></div>`}).join('')||`<p>No buildings yet. Build one in the Builder's Yard, tap <b>Raise it in Your Town</b>, and it will stand here.</p>`}</div>`,{wide:true});
  document.querySelectorAll('.yd-bk').forEach(cv=>{const b=bs[+cv.dataset.n];if(!b)return;const e=twExterior(b),g=cv.getContext('2d'),w=e.spr.width/SC,h=e.spr.height/SC,k=Math.min(236/w,146/h,1.6);
    g.fillStyle='#8fbf5a';g.fillRect(0,0,240,150);g.imageSmoothingQuality='high';g.drawImage(e.spr,120-w*k/2,148-h*k,w*k,h*k)})}

/* ---------- the grown-up's corner (Grown-ups, Progress) ---------- */
function twGrownBox(){
  const y=yd(),bs=(y.town||[]),sv=y.surv||{q:0,ok:0};
  const rows=bs.map((b,n)=>`<div class="setrow"><span><b>${esc(b.n)}</b>${b.dad?` (${esc(b.dad.from||'')} ${esc(b.dad.s||'')} ${esc(b.dad.t||'')})`:''}</span><span class="row" style="gap:6px"><select id="gk-f-${n}" aria-label="From">${['Daddy','Mummy'].map(w=>`<option${(b.dad&&b.dad.from||'Daddy')===w?' selected':''}>${w}</option>`).join('')}</select><select id="gk-s-${n}" aria-label="Sticker">${['⭐','❤️','👏','🐉','🏆'].map(s=>`<option${b.dad&&b.dad.s===s?' selected':''}>${s}</option>`).join('')}</select><input id="gk-t-${n}" maxlength="60" placeholder="A short note" value="${esc((b.dad&&b.dad.t)||'')}" aria-label="Note"><button class="btn btn-sm" data-yd="gk-save" data-n="${n}">Leave it</button></span></div>`).join('');
  return `<div class="box"><h3>Your Town</h3><p class="note">${bs.length} building${bs.length===1?'':'s'}, land: ${TW_LAND[twLevel()].n} (${twDays()} practice days). Surveyor answers right: ${sv.q?sv.ok+' of '+sv.q:'–'}. Real-LEGO weeks done: ${Object.keys(y.lego||{}).length}. This week's challenge: ${esc(twLegoText())}</p>${rows||'<p class="note">No buildings yet.</p>'}${bs.length?'<p class="note">A sticker and note appear on the building, and the note is read out, from Daddy or Mummy, the next time your child walks in.</p>':''}</div>`}

/* ---------- clicks for all of this ---------- */
function town2Click(a,el){
  const y=yd(),n=el&&el.dataset?+el.dataset.n:-1;
  if(a==='bk-use'){twUseSheet(n);return true}
  if(a==='bk-storm'){twStorm(n);return true}
  if(a==='use-set'){const b=y.town[n];if(b&&TW_USE_BY[el.dataset.u]&&twDays()>=TW_USE_BY[el.dataset.u].d){b.use=b.use===el.dataset.u?'':el.dataset.u;saveState();twShare();twUseSheet(n);vtoast(b.use?'Chosen!':'Cleared.',1400)}return true}
  if(a==='res-set'){const b=y.town[n];if(b){const r=el.dataset.r;if(r)y.town.forEach(q=>{if(q.res===r)q.res=''});b.res=r;saveState();twShare();twUseSheet(n);if(Z===TOWNZ){buildObjects();hud()}}return true}
  if(a==='lt-relight'){ltRelightGo();return true}
  if(a==='lt-grown'){const l=ltState();l.left+=ltRel()*60;saveState();ltPaint();try{openGrownups('progress')}catch(_){}return true}
  if(a==='ch-open'){twChalSheet();return true}
  if(a==='ch-set'){const f=Fam.get();f.chal=f.chal||{};f.names[SAVE_KEY]=f.names[SAVE_KEY]||(S.hero&&S.hero.name)||'Someone';f.chal[SAVE_KEY]={id:el.dataset.id,ts:today(),done:{}};Fam.put(f);closeSheetSafe();vtoast('Challenge set! The family will see it in their Town Book.',3000);return true}
  if(a==='lego-done'){y.lego=y.lego||{};y.lego[twWeek()]=today();saveState();try{Audio_.fx('fanfare')}catch(_){}townBook();return true}
  if(a==='vt-open'){twVisitList();return true}
  if(a==='vt-in'){twVisitIn(el.dataset.k,+el.dataset.i);return true}
  if(a==='vt-react'){twVisitReact(el.dataset.k,+el.dataset.i,el.dataset.s);return true}
  if(a==='gk-save'){const b=y.town[n],s=document.getElementById('gk-s-'+n),t=document.getElementById('gk-t-'+n),fr=document.getElementById('gk-f-'+n);
    if(b){b.dad={from:fr?fr.value:'Daddy',s:s?s.value:'⭐',t:(t?t.value:'').slice(0,60),ts:today(),seen:0};saveState();twShare();try{openGrownups('progress')}catch(_){}}return true}
  return false}
