/* ===== Your Town (Builder's Update, v2.9.0) =====
   A finished build is "raised" from the Builder's Yard plot and placed in Your Town, like placing a building in Age of Empires:
   a small outside picture (made from the child's own pieces, 2.5 squares of the plan to a tile) follows the finger, green where it fits, red where it does not.
   Then the child can walk up to any building and go inside, like a house in Pokemon: the inside is the plan they built, walked in.
   Everything lives in S.yard (one per child): y.town = [{id,n,s,c,r,p,x,y,fw,fh,ts,door,warm}], y.surv = surveyor counts. */
const TW={K:16,HEAD:40,cur:null,pop:null,ext:{},sv:null,TP:null};
const PAL_ROOM={seaA:[40,28,20],seaB:[26,18,13],sand:[88,58,34],gA:[166,120,74],gB:[186,140,88],gdk:.08,rock:[110,90,70],path:[166,120,74],pondA:[90,62,42],pondB:[62,42,30],tuft:['rgba(0,0,0,0)','rgba(0,0,0,0)'],flowers:null,room:1};

/* ---------- the island ---------- */
const TOWNZ=Object.assign({id:'town',name:'Your Town',days:0,secure:0,noshards:1,msg:'Going to Your Town…',
  blurb:'Your own town. Buildings you finish stand here, and you can walk into every one.',
  welcome:"This is Your Town! Build something in the Builder's Yard, tap Raise it, and place it here. Then walk up to it and go inside."},
 mkIsle({id:'town',W:48,H:34,cx:24,cy:17,rx:21.5,ry:14.4,seed:47,wob:.1,pal:PAL_HOME,rocks:[],ponds:[],
   segs:[[24,30,24,18,1.05],[24,18,9,18,.9],[24,18,39,18,.9],[24,18,24,8,.9]],plaza:[24,18,3,2.2]}),
 {spawn:[24,28],clear:[[7,5,41,27]],stones:[],build(){townBuild()}});
ISLES.splice(2,0,TOWNZ);

function townSprites(){
  if(SPR.ydBook)return;
  const wood='#b07a42',woodD='#7d5126',woodL='#cf9a5c';
  SPR.ydBook=mk(60,84,c=>{shadowBlob(c,30,80,20,4,.3);c.fillStyle=woodD;c.fillRect(26,30,6,50);c.fillStyle=wood;c.fillRect(26,30,4,50);
    c.fillStyle=woodL;c.fillRect(6,6,48,32);c.strokeStyle=woodD;c.lineWidth=2.4;c.strokeRect(6,6,48,32);
    c.fillStyle='#f4e7c2';c.fillRect(11,11,38,22);c.fillStyle='#a8862a';c.beginPath();c.moveTo(18,22);c.lineTo(30,13);c.lineTo(42,22);c.closePath();c.fill();
    c.fillStyle='#b07a42';c.fillRect(21,22,18,9);c.fillStyle='#4a3020';c.fillRect(28,25,5,6);c.fillStyle='#d9342b';c.fillRect(40,8,10,3)});
}
const twSig=(p,R)=>Object.keys(p).sort().map(k=>k+p[k]+((R&&R[k])||'')).join('|');
const twSigH=h=>twSig(h.p||{},h.rot)+'|U'+JSON.stringify(h.up||0)+'|R'+twSig(h.rf||{});
function twBBoxH(h){const m={};ydLayers(h).forEach(L=>Object.keys(L.p).forEach(k=>{m[k]=L.p[k]}));return twBBox(m)}
function twBBox(p){
  let i0=1e9,j0=1e9,i1=-1,j1=-1;
  for(const k in p){if(!YP_BY[p[k]])continue;const [i,j]=k.split(',').map(Number);if(i<i0)i0=i;if(j<j0)j0=j;if(i>i1)i1=i;if(j>j1)j1=j}
  if(i1<0)return {i0:0,j0:0,i1:0,j1:0,w:1,h:1};
  return {i0,j0,i1,j1,w:i1-i0+1,h:j1-j0+1}}
/* the small outside picture of a building, made from its own pieces. 2.5 squares of the plan are 1 tile of the town */
function twExterior(rec){
  const sig=twSigH(rec),c=TW.ext[rec.id];if(c&&c.sig===sig)return c;
  ydSprites();const bb=twBBoxH(rec),K=TW.K,top=ydTop(rec)+((rec.rf&&Object.keys(rec.rf).length)?1:0),H0=TW.HEAD+Math.ceil(top*YD_STOREY*K/40),fw=Math.max(1,Math.ceil(bb.w*K/40)),fh=Math.max(1,Math.ceil(bb.h*K/40)),Wd=fw*40,Ht=H0+fh*40;
  const offX=(Wd-bb.w*K)/2,offY=fh*40-bb.h*K;
  const spr=mk(Wd,Ht,c=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.fillStyle='rgba(20,34,18,.2)';c.beginPath();c.ellipse(Wd/2,H0+offY+bb.h*K-1,bb.w*K/2+5,Math.max(5,bb.h*K*.3),0,0,6.3);c.fill();
    ydPiecesH(c,rec,K,offX,H0+offY,bb.i0,bb.j0)});
  const out={sig,spr,fw,fh,ax:Wd/2,ay:Ht,bb,offX,offY,head:H0};TW.ext[rec.id]=out;return out}

/* ---------- the town's own ground rules: where a building may stand ---------- */
const twLand=(i,j)=>{const x=i+.5,y=j+.5;return twOpen(i,j)&&TOWNZ.landV(x,y)>.2&&TOWNZ.pathV(x,y)<-.35&&TOWNZ.rockV(x,y)<-.8&&TOWNZ.pondV(x,y)<-.4};
function townFits(fw,fh,gx,gy,skip){
  const sp=TOWNZ.spawn;
  for(let j=gy;j<gy+fh;j++)for(let i=gx;i<gx+fw;i++){if(!twLand(i,j))return false;if(Math.hypot(i+.5-(sp[0]+.5),j+.5-(sp[1]+.5))<3.4)return false}
  for(let i=gx;i<gx+fw;i++)if(!twLand(i,gy+fh))return false;   /* room to walk up to the door */
  const bs=yd().town;
  for(let n=0;n<bs.length;n++){if(n===skip)continue;const b=bs[n];if(!b.fw)continue;
    if(gx<b.x+b.fw+1&&gx+fw+1>b.x&&gy<b.y+b.fh+1&&gy+fh+1>b.y)return false}   /* a one-tile lane between buildings */
  return true}
function twFind(fw,fh,cx,cy,skip){
  for(let r=0;r<34;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;
    if(townFits(fw,fh,cx+di,cy+dj,skip))return [cx+di,cy+dj]}
  return null}

/* ---------- the town on screen ---------- */
function townBuild(){
  ydSprites();townSprites();const y=yd(),sp=TOWNZ.spawn;
  addObj(SPR.ydBook,sp[0]+3.2,sp[1]+.3,30,80,{});{const i=Math.floor(sp[0]+3.2),j=Math.floor(sp[1]);block([[i,j]],null,'yard:book');hitArea(i,j,[[0,-1],[0,1],[-1,0],[1,0],[-1,1],[1,1],[-1,-1],[1,-1]])}
  y.town.forEach((b,n)=>{
    const e=twExterior(b);b.fw=e.fw;b.fh=e.fh;const o={};
    if(TW.pop&&TW.pop.id===b.id)o.sqT=TW.pop.t;
    if(daylight()>.3){const dr=b.door||[e.bb.i0,e.bb.j1];o.glow=[e.offX+(dr[0]-e.bb.i0+.5)*TW.K,e.head+e.offY+(dr[1]-e.bb.j0+.5)*TW.K-4];o.glowR=24;o.glowCol='255,190,90'}
    addObj(e.spr,b.x+e.fw/2,b.y+e.fh,e.ax,e.ay,o);
    const cells=[];for(let j=0;j<e.fh;j++)for(let i=0;i<e.fw;i++)cells.push([b.x+i,b.y+j]);
    block(cells,null,'yard:enter:'+n);
    const ci=b.x+(e.fw>>1),cj=b.y+e.fh-1,off=[];for(let j=b.y-2;j<b.y;j++)for(let i=b.x;i<b.x+e.fw;i++)off.push([i-ci,j-cj]);
    hitArea(ci,cj,off)})}
const twWarp=(x,y)=>{const [wx,wy]=nearestWalkable(x,y);P.x=wx;P.y=wy;Dg.x=wx-1;Dg.y=wy;Dg.trail=[];cam.init=false;VS.pos={x:P.x,y:P.y,dir:P.dir}};

/* ---------- placing a building (the Age of Empires part) ---------- */
function twTint(spr,col){const cv=document.createElement('canvas');cv.width=spr.width;cv.height=spr.height;const g=cv.getContext('2d');g.drawImage(spr,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,cv.width,cv.height);return cv}
function twDraft(){
  const y=yd(),p=y.p,keys=Object.keys(p);if(ydCount(y)<6)return null;
  const doors=keys.filter(k=>p[k]==='door').map(k=>k.split(',').map(Number));if(!doors.length)return null;
  doors.sort((a,b)=>b[1]-a[1]||a[0]-b[0]);const d=ydDim(y.size||'hall');
  return {n:y.name||d.n,s:y.size||'hall',c:d.c,r:d.r,p:Object.assign({},p),rot:Object.assign({},yd().rot||{}),up:ydCloneH(y).up,rf:Object.assign({},y.rf||{}),door:doors[0]}}
async function townBegin(){
  if(!twDraft())return;
  zoneState('town').visited=true;   /* the placement bar is the welcome */
  await travelTo('town');
  if(Z!==TOWNZ)return;
  townPlaceStart()}
function townPlaceStart(){
  const d=twDraft();if(!d)return;
  const e=twExterior({id:'draft',p:d.p,rot:d.rot,up:d.up,rf:d.rf}),spot=twFind(e.fw,e.fh,24-(e.fw>>1),12,-1);
  if(!spot){vsay("Your town is full. Take a building down in the Town Book to make room.");return}
  TW.TP={d,e};
  VS.place={gx:spot[0],gy:spot[1],fw:e.fw,fh:e.fh,ok:true,cd:0,drag:false,e,tint:{ok:twTint(e.spr,'rgba(80,230,110,.38)'),bad:twTint(e.spr,'rgba(240,70,60,.42)')}};
  VS.focus={x:spot[0]+e.fw/2,y:spot[1]+e.fh/2};held.length=0;P.queue=[];P.pending=null;
  const vil=$('#vil');if(!vil)return;
  const old=$('#ydplace');if(old)old.remove();
  const bar=document.createElement('div');bar.id='ydplace';
  bar.innerHTML=`<div id="ydpmsg">Where shall <b>${esc(d.n)}</b> stand? Drag it, or use the arrows. Green means it fits.</div><div class="row" style="justify-content:center;gap:10px"><button class="btn btn-ember" data-yd="pl-go">Place it here</button><button class="btn btn-ghost" data-yd="pl-no">Not now</button></div>`;
  vil.appendChild(bar);
  const cv=$('#vcv');if(cv){cv.style.touchAction='none';
    const at=e=>{const r=cv.getBoundingClientRect();return [Math.floor((cam.x+(e.clientX-r.left)/cam.z)/T),Math.floor((cam.y+(e.clientY-r.top)/cam.z+8)/T)]};
    TW.mv=e=>{if(!VS.place||!VS.place.drag)return;const [i,j]=at(e);townPlaceTap(i,j,true)};
    TW.up=()=>{if(VS.place)VS.place.drag=false};
    cv.addEventListener('pointermove',TW.mv);cv.addEventListener('pointerup',TW.up);cv.addEventListener('pointercancel',TW.up);cv.addEventListener('pointerleave',TW.up)}
  townPlaceCheck()}
function townPlaceCheck(){const pl=VS.place;if(!pl)return;pl.gx=Math.max(1,Math.min(W-pl.fw-1,pl.gx));pl.gy=Math.max(1,Math.min(H-pl.fh-2,pl.gy));
  const was=pl.ok;pl.ok=townFits(pl.fw,pl.fh,pl.gx,pl.gy,-1);
  if(pl.ok&&!was){try{Audio_.fx('tap')}catch(_){}}
  const m=$('#ydpmsg');if(m)m.innerHTML=pl.ok?`Place <b>${esc(TW.TP.d.n)}</b> here? Tap <b>Place it here</b>, or keep dragging.`:`It does not fit there. Move it to a green spot. Buildings need a lane between them, and no paths or water.`}
function townPlaceTap(i,j,drag){
  const pl=VS.place;if(!pl)return;
  pl.gx=i-(pl.fw>>1);pl.gy=j-(pl.fh>>1);if(!drag)pl.drag=true;townPlaceCheck()}
function townPlaceTick(dt){
  const pl=VS.place;if(!pl)return;
  pl.cd=Math.max(0,pl.cd-dt);
  if(held.length&&pl.cd<=0){const d=held[held.length-1];pl.gx+=DIRS[d][0];pl.gy+=DIRS[d][1];pl.cd=.11;townPlaceCheck()}
  if(!pl.drag)VS.focus={x:pl.gx+pl.fw/2,y:pl.gy+pl.fh/2}}
function townPlaceCancel(silent){
  const had=!!VS.place;VS.place=null;VS.focus=null;const b=$('#ydplace');if(b)b.remove();
  const cv=$('#vcv');if(cv&&TW.mv){cv.removeEventListener('pointermove',TW.mv);cv.removeEventListener('pointerup',TW.up);cv.removeEventListener('pointercancel',TW.up);cv.removeEventListener('pointerleave',TW.up)}
  TW.mv=null;if(had&&!silent)vsay("No problem. Your build is still in the Builder's Yard plot. Tap the board by the landing pad any time to place it.")}
function townPlaceCommit(){
  const pl=VS.place;if(!pl)return;
  if(!pl.ok){vtoast('It does not fit there. Move it to a green spot.',2200);return}
  const y=yd(),d=TW.TP.d,before=ydRank(y.town.length);
  const rec={id:'b'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),n:d.n,s:d.s,c:d.c,r:d.r,p:d.p,rot:d.rot||{},up:d.up||[],rf:d.rf||{},x:pl.gx,y:pl.gy,fw:pl.fw,fh:pl.fh,ts:today(),door:d.door,warm:0};
  y.town.push(rec);y.p={};y.rot={};y.up=null;y.rf={};y.name='';y.size='';saveState();twShare();twChalCheck();
  TW.pop={id:rec.id,t:G.t+.04};townPlaceCancel(true);VS.focus={x:rec.x+rec.fw/2,y:rec.y+rec.fh/2};buildObjects();hud();
  for(let k=0;k<16;k++)parts.push({t:'dust',x:(rec.x+rec.fw*(.1+.8*Math.random()))*T,y:(rec.y+rec.fh)*T+(Math.random()-.5)*8,vx:(Math.random()-.5)*70,vy:-8-Math.random()*22,age:0,life:.9});
  try{Audio_.fx('pop');setTimeout(()=>Audio_.fx('good'),160)}catch(_){}
  const after=ydRank(y.town.length);TW.rankUp=after!==before?after:null;
  setTimeout(()=>townSurvey(rec),1100)}
/* the ghost and its footprint (drawn by the village frame) */
function townUnder(c){
  if(Z===TOWNZ)twMist(c);
  const pl=VS.place;if(!pl)return;
  c.save();c.fillStyle=pl.ok?'rgba(90,230,120,.30)':'rgba(240,70,60,.32)';c.strokeStyle=pl.ok?'rgba(30,150,60,.9)':'rgba(190,40,30,.9)';c.lineWidth=2.4;
  c.fillRect(pl.gx*T,pl.gy*T,pl.fw*T,pl.fh*T);c.strokeRect(pl.gx*T,pl.gy*T,pl.fw*T,pl.fh*T);
  c.setLineDash([5,5]);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.4;c.strokeRect((pl.gx-1)*T,(pl.gy-1)*T,(pl.fw+2)*T,(pl.fh+2)*T);c.restore()}
function townAdd(list,c){
  const pl=VS.place;if(Z===TOWNZ&&!pl)twResAdd(list,c);
  if(pl){const e=pl.e,x=(pl.gx+pl.fw/2)*T,y=(pl.gy+pl.fh)*T;
    list.push({y:y+3,fn:()=>{c.globalAlpha=.88;c.drawImage(pl.ok?pl.tint.ok:pl.tint.bad,x-e.ax,y-e.ay-3+Math.sin(G.t*5)*1.6,e.spr.width/SC,e.spr.height/SC)}})}
  else if(Z===TOWNZ&&!G.modal){
    yd().town.forEach(b=>{if(!b.fw)return;const cx=(b.x+b.fw/2)*T,by=(b.y+b.fh)*T,d=Math.hypot(P.x*T-cx,P.y*T-by);if(d>T*4.6)return;
      const a=Math.min(1,(T*4.6-d)/(T*1.6));
      list.push({y:by+4,fn:()=>{c.globalAlpha=a;c.font='700 13px Inter,system-ui,sans-serif';c.textAlign='center';c.lineWidth=3.4;c.strokeStyle='rgba(20,30,28,.7)';c.strokeText(twLabel(b),cx,by+16);c.fillStyle='#fff8e6';c.fillText(twLabel(b),cx,by+16)}})})}}

/* ---------- the surveyor: two optional questions about your own building ---------- */
function twQuestions(rec,kinds){
  const p=rec.p,bb=twBBox(p),w=bb.w,h=bb.h,nm=esc(rec.n),cnt={};
  Object.values(p).forEach(id=>{cnt[id]=(cnt[id]||0)+1});
  const total=Object.keys(p).length,floors=cnt.floor||0,wallish=(cnt.wallW||0)+(cnt.wallS||0)+(cnt.window||0)+(cnt.door||0)+(cnt.shield||0),other=total-floors-wallish;
  const MAT={plank:'planks',stone:'stone',straw:'straw',rope:'rope',cloth:'cloth'};
  const Q={
   area:()=>({text:`Your ${nm} is ${w} squares wide and ${h} squares deep. How many squares of ground does it cover?`,ans:w*h,extra:[2*(w+h),w+h],how:`${h} rows, with ${w} squares in each row. ${h} × ${w} = ${w*h}.`}),
   perim:()=>({text:`A fence goes all the way round your ${nm}, which is ${w} squares wide and ${h} squares deep. How many squares long is the fence?`,ans:2*(w+h),extra:[w*h,w+h],how:`Add up the four sides: ${w} + ${h} + ${w} + ${h} = ${2*(w+h)}.`}),
   total:()=>({text:`You used ${floors} floor pieces, ${wallish} walls, windows and doors, and ${other} other pieces. How many pieces is that altogether?`,ans:total,extra:[total+10,total-10],how:`${floors} + ${wallish} + ${other} = ${total}.`}),
   free:()=>({text:`Your plot has ${rec.c*rec.r} squares. Your ${nm} covers ${w*h} of them. How many squares are left over?`,ans:rec.c*rec.r-w*h,extra:[rec.c*rec.r+w*h,w*h],how:`${rec.c*rec.r} − ${w*h} = ${rec.c*rec.r-w*h}.`}),
   planks:()=>{const one=id=>id!=='floor'&&YP_BY[id]&&Object.keys(ydCost(id)).length===1;
     const ids=Object.keys(cnt).filter(id=>one(id)&&cnt[id]>=2).concat(Object.keys(cnt).filter(id=>one(id)&&cnt[id]===1)).sort((a,b)=>(cnt[b]>=2)-(cnt[a]>=2)||cnt[b]-cnt[a]);
     const id=ids[0]||'floor',n=cnt[id]||1,def=YP_BY[id],m=Object.keys(def.cost)[0],per=def.cost[m];
     return {text:`You used ${n} ${def.name.toLowerCase()} pieces. Each one cost ${per} ${MAT[m]||m}. How many ${MAT[m]||m} is that altogether?`,ans:n*per,extra:[n+per,n*per+per],how:`${n} pieces with ${per} each: ${n} × ${per} = ${n*per}.`}}
  };
  return kinds.map(k=>{if(k==='free'&&rec.c*rec.r-w*h<=0)k='area';const q=Q[k]();q.kind=k;
    const near=[q.ans+1,q.ans-1,q.ans+2,q.ans-2,q.ans+10,q.ans-10].filter(n=>n>0&&n!==q.ans);
    const pool=Array.from(new Set((q.extra||[]).filter(n=>n>0&&n!==q.ans).concat(near)));
    q.opts=shuffle([q.ans].concat(pool.slice(0,2)));return q})}
const TW_SEQ=[['area','perim'],['total','area'],['free','perim'],['planks','area'],['perim','free'],['area','total']];
function townSurvey(rec){
  const y=yd(),qs=twQuestions(rec,TW_SEQ[Math.max(0,y.town.length-1)%TW_SEQ.length]);
  TW.sv={rec,qs,i:0,tries:0,over:false};twSvDraw('')}
function twSvDraw(msg,cls){
  const s=TW.sv;if(!s)return;const q=s.qs[s.i];
  openSheet(`<div class="center" style="padding:6px 10px"><h2>The surveyor measures ${esc(s.rec.n)}</h2><p class="sub">Question ${s.i+1} of ${s.qs.length}. No rush, and you do not have to answer.</p>
    <div class="yd-q">${q.text}</div>
    <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap;margin:10px 0">${q.opts.map(o=>`<button class="btn btn-lg" data-yd="sv-ans" data-v="${o}"${s.over||(s.wrong||[]).includes(o)?' disabled':''}>${o}</button>`).join('')}</div>
    <div class="yd-msg ${cls||''}" role="status">${msg||'Pick the answer. Tap <b>Show me how</b> if you want the working first.'}</div>
    <div class="row" style="justify-content:center;gap:10px">${s.over?`<button class="btn btn-ember" data-yd="sv-next">${s.i+1<s.qs.length?'Next':'Done'}</button>`:`<button class="btn" data-yd="sv-how">Show me how</button><button class="btn btn-ghost" data-yd="sv-skip">Skip</button>`}</div></div>`)}
function twSvAnswer(v){
  const s=TW.sv;if(!s||s.over)return;const q=s.qs[s.i],y=yd();y.surv=y.surv||{q:0,ok:0};
  if(v===q.ans){s.over=true;y.surv.q++;y.surv.ok++;saveState();try{Audio_.fx('good')}catch(_){}twSvDraw(`Yes, ${q.ans}! ${q.how}`,'good')}
  else{s.tries++;s.wrong=(s.wrong||[]).concat(v);try{Audio_.fx('soft')}catch(_){}
    if(s.tries>=2){s.over=true;y.surv.q++;saveState();twSvDraw(`The answer is ${q.ans}. ${q.how} Well measured for trying.`,'soft')}
    else twSvDraw('Not quite. Have another go, or tap Show me how.','soft')}}
function twSvNext(){
  const s=TW.sv;if(!s)return;
  if(s.i+1<s.qs.length){s.i++;s.tries=0;s.over=false;s.wrong=[];twSvDraw('');return}
  twSvDone()}
function twSvDone(){
  const s=TW.sv;TW.sv=null;closeSheetSafe();if(!s)return;const rec=s.rec;VS.focus=null;
  const up=TW.rankUp;TW.rankUp=null;
  vsay(`${rec.n} is finished and standing in Your Town!${up?` You are now a ${up}.`:''} Walk up to it and tap it to go inside.`,[{label:'Go inside',fn:()=>{const n=yd().town.findIndex(b=>b.id===rec.id);if(n>=0)ydEnter(n)}},{label:'Look around'}])}

/* ---------- walking in and out ---------- */
function twRoomZone(b){
  const bb=twBBoxH(b),m=3,W_=bb.w+2*m,H_=bb.h+2*m,id='room'+W_+'x'+H_;
  let z=ROOMS[id];
  if(!z){z=ROOMS[id]={id,name:'Inside',W:W_,H:H_,pal:PAL_ROOM,room:1,bare:1,notrees:1,noshards:1,days:0,secure:0,msg:'Going inside…',blurb:'',spawn:[3,3],clear:[],stones:[],
    landV:(x,y)=>Math.min(x-1,W_-1-x,y-1,H_-1-y)*.25,rockV:()=>-9,pondV:()=>-9,chanV:()=>-9,pathV:()=>-9,build(){roomBuild(z)}}}
  z.rec=b;z.fl=0;z.visit=!!TW.vis;z.ox=m-bb.i0;z.oy=m-bb.j0;
  const d=b.door||[bb.i0,bb.j1];let sp=null;
  for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){const k=(d[0]+dx)+','+(d[1]+dy),id2=b.p[k];
    if(id2&&YP_BY[id2]&&YP_BY[id2].solid&&!YD_ROOFISH.includes(id2))continue;if(!sp||id2==='floor'||id2==='rug')sp=[z.ox+d[0]+dx,z.oy+d[1]+dy];if(id2==='floor'||id2==='rug')break}
  z.spawn=sp||[z.ox+d[0],z.oy+d[1]];
  return z}
function roomBuild(z){
  ydSprites();townSprites();const b=z.rec,fl=z.fl||0;
  const lay=n=>n===0?(b.p||{}):((b.up&&b.up[n-1]&&b.up[n-1].p)||{}),lrot=n=>n===0?(b.rot||{}):((b.up&&b.up[n-1]&&b.up[n-1].rot)||{}),p=lay(fl);
  ydWorldPieces(p,z.ox,z.oy,lrot(fl));
  const cell=k=>{const [i,j]=k.split(',').map(Number);return [z.ox+i,z.oy+j]};
  if(fl===0)Object.keys(p).forEach(k=>{if(p[k]!=='door')return;const [i,j]=cell(k);trig.set(key(i,j),'yard:exit')});
  Object.keys(p).forEach(k=>{if(p[k]!=='stairs'||fl>=YD_FLOORS-1)return;const [i,j]=cell(k);trig.set(key(i,j),'yard:up')});
  if(fl>0){   /* upstairs you can only stand on floor: the rest is open air, and the stairs from below arrive here */
    const below=lay(fl-1),arr=new Set(Object.keys(below).filter(k=>below[k]==='stairs')),walk=k=>{const id=p[k];return !!id&&(ydFloorish(id)||id==='door'||id==='gate')&&!(YP_BY[id]&&YP_BY[id].solid)};
    const voidSpr=SPR.twVoid||(SPR.twVoid=mk(40,40,c=>{c.fillStyle='rgba(12,8,24,.62)';c.fillRect(0,0,40,40);c.strokeStyle='rgba(255,255,255,.07)';c.strokeRect(.5,.5,39,39)}));
    const cells=[];
    for(let j=0;j<z.H;j++)for(let i=0;i<z.W;i++){const k=(i-z.ox)+','+(j-z.oy);if(walk(k)||arr.has(k))continue;cells.push([i,j]);if(!p[k])addObj(voidSpr,i,j,0,0,{})}
    block(cells,null,null);
    arr.forEach(k=>{const [i,j]=cell(k);addObj(ydFaceSpr('stairs',2),i+.5,j+1,20,YP_BY.stairs.h-1,{});trig.set(key(i,j),'yard:down')})}
  const sx=2.5,sy=z.H-2.2,i=Math.floor(sx),j=Math.floor(sy-.3);
  if(!z.visit){addObj(SPR.ydSign,sx,sy,25,72,{});block([[i,j]],null,'yard:edit');hitArea(i,j,[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1]])}
  if(fl===0)twRoomExtras(z)}
/* walk onto the stairs: go up or down one floor, arriving on the matching square */
function ydFloorGo(d){
  const z=Z;if(!z||!z.room||!z.rec)return;const to=(z.fl||0)+d;if(to<0||to>=YD_FLOORS)return;
  const ti=Math.floor(P.x),tj=Math.floor(P.y);
  z.fl=to;buildObjects();hud();G.doorAsked=true;twWarp(ti+.5,tj+.5);
  vtoast(to===0?'Ground floor':`Floor ${to+1}`,1500);try{Audio_.fx('tap')}catch(_){}
  if(to>0){   /* if the stairs come out with nowhere to step, offer the way back down */
    const b=z.rec,pp=(b.up&&b.up[to-1]&&b.up[to-1].p)||{},k=(ti-z.ox)+','+(tj-z.oy);
    const free=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>{const id=pp[(ti-z.ox+a)+','+(tj-z.oy+c)];return !!id&&(ydFloorish(id)||id==='door'||id==='gate')&&!(YP_BY[id]&&YP_BY[id].solid)});
    if(!free)setTimeout(()=>{if(Z===z&&z.fl===to)vsay('You are at the top of the stairs. There is no floor to walk on up here yet. Go back down?',[{label:'Go down',fn:()=>ydFloorGo(-1)},{label:'Stay'}])},500)}}
async function ydEnter(n){
  const y=yd(),b=y.town[n];if(!b||VS.traveling)return;
  TW.vis=null;const z=twRoomZone(b);TW.cur=n;closeSheetSafe();
  await travelTo(z.id);
  if(Z!==z)return;
  if(!b.warm){b.warm=1;saveState();
    setTimeout(()=>{if(Z!==z)return;for(let k=0;k<22;k++)parts.push({t:'spark',x:(P.x+(Math.random()-.5)*3)*T,y:P.y*T-20-Math.random()*40,vx:(Math.random()-.5)*60,vy:-20-Math.random()*50,age:0,life:1.1+Math.random()*.6});
      try{Audio_.fx('fanfare')}catch(_){}vsay(`Welcome to ${b.n}! You made every wall of it. The sign in the corner lets you change it, and the door takes you back outside.`)},500)}
  else if(b.dad&&b.dad.t&&!b.dad.seen){b.dad.seen=1;saveState();setTimeout(()=>{if(Z===z)vsay(`${b.dad.s||'⭐'} A note from ${b.dad.from||'a grown-up'} is on ${b.n}: ${b.dad.t}`)},700)}}
function ydExitAsk(){vsay('Go outside?',[{label:'Go outside',fn:()=>ydExit()},{label:'Stay in'}])}
async function ydExit(){
  if(TW.vis){TW.vis=null;TW.visRec=null;await travelTo('town');if(Z===TOWNZ){twWarp(TOWNZ.spawn[0]+.5,TOWNZ.spawn[1]-.6);P.dir='d'}return}
  const y=yd(),b=y.town[TW.cur];TW.cur=null;
  await travelTo('town');
  if(Z!==TOWNZ)return;
  if(b){const e=twExterior(b);twWarp(b.x+e.fw/2,b.y+e.fh+.8);P.dir='d'}}
function ydEditAsk(){
  const y=yd(),b=y.town[TW.cur];if(!b)return;
  vsay(`This is ${b.n}. What would you like to do?`,[{label:'Change it',fn:()=>ydOpen(TW.cur)},{label:'What is it for?',fn:()=>twUseSheet(TW.cur)},{label:'Storm test',fn:()=>twStorm(TW.cur)},{label:'Show it to the family',fn:()=>{YE={tgt:TW.cur,name:b.n,undo:[],msg:''};ydShow();const m=YE&&YE.msg;YE=null;vsay(m||'Shown!')}},{label:'Go outside',fn:()=>ydExit()},{label:'Not now'}])}
/* after changing a building from inside: its size, outside picture and room may all be different now */
async function ydReenter(){
  const y=yd(),n=TW.cur,b=y.town[n];if(!b)return;
  if(!ydCount(b)){y.town.splice(n,1);TW.cur=null;saveState();twShare();await travelTo('town');if(Z===TOWNZ)vsay('That building is empty now, so it has left your town. All its materials are back in your stock.');return}
  TW.ext[b.id]=null;const e=twExterior(b);
  if(e.fw!==b.fw||e.fh!==b.fh){b.fw=e.fw;b.fh=e.fh;if(!townFits(e.fw,e.fh,b.x,b.y,n)){const s=twFind(e.fw,e.fh,b.x,b.y,n);if(s){b.x=s[0];b.y=s[1]}}}
  const dr=Object.keys(b.p).filter(k=>b.p[k]==='door').map(k=>k.split(',').map(Number));b.door=dr.length?dr[0]:b.door;
  saveState();twShare();twChalCheck();const z=twRoomZone(b);
  if(z===Z){buildObjects();hud();twWarp(z.spawn[0]+.5,z.spawn[1]+.5);return}
  await travelTo(z.id)}

function twTakeDownAsk(n){
  const b=yd().town[n];if(!b)return;
  openSheet(`<div class="center" style="padding:10px"><h2>Take down ${esc(b.n)}?</h2><p class="sub">All ${ydCount(b)} pieces go back into your stock, so nothing is lost. The building leaves your town.</p>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn btn-ember" data-yd="bk-down-yes" data-n="${n}">Take it down</button><button class="btn btn-ghost" data-yd="gclose">Keep it</button></div></div>`)}
function twTakeDown(n){
  const y=yd(),b=y.town[n];if(!b)return;
  ydRefund(y,b);
  y.town.splice(n,1);TW.ext[b.id]=null;saveState();twShare();closeSheetSafe();if(Z===TOWNZ){buildObjects();hud()}
  vtoast(`${b.n} is down. Its materials are back in your stock.`,3000)}
/* the remaining sheet buttons (called from yard.js's click handler) */
function townClick(a,el){
  if(town2Click(a,el))return;
  if(a==='pl-go'){townPlaceCommit();return}
  if(a==='pl-no'){townPlaceCancel();return}
  if(a==='sv-ans'){twSvAnswer(+el.dataset.v);return}
  if(a==='sv-how'){const s=TW.sv;if(s)twSvDraw(s.qs[s.i].how,'soft');return}
  if(a==='sv-skip'){twSvDone();return}
  if(a==='sv-next'){twSvNext();return}
  if(a==='bk-go'){ydEnter(+el.dataset.n);return}
  if(a==='bk-down'){twTakeDownAsk(+el.dataset.n);return}
  if(a==='bk-down-yes'){twTakeDown(+el.dataset.n);return}
  if(a==='bk-place'){closeSheetSafe();townBegin();return}
}
const YardApi={extURL:n=>twExterior(yd().town[n]).spr.toDataURL(),floor:d=>ydFloorGo(d),floorNow:()=>(Z&&Z.fl)||0,lbox:()=>ltGrownBox(),face:(id,f)=>ydFaceSpr(id,f),lantern:()=>({on:ltOn(),left:ltState().left,relit:ltState().relit,ok:ltOK(),frac:ltFrac()}),ltTick:()=>ltTick(),ltOut:()=>ltOut(true),gbox:()=>twGrownBox(),share:()=>twShare(),land:()=>({level:twLevel(),cap:twCap(),open:twOpen}),uses:()=>TW_USES,wet:(b)=>twWet(b),storm:(n)=>twStorm(n),useSheet:(n)=>twUseSheet(n),visitList:()=>twVisitList(),visitIn:(k,i)=>twVisitIn(k,i),chal:()=>TW_CH,chalCheck:()=>twChalCheck(),lego:()=>twLegoText(),week:()=>twWeek(),roomExtras:(z)=>twRoomExtras(z),y:()=>yd(),dims:ydDim,enter:ydEnter,exit:ydExit,begin:townBegin,commit:townPlaceCommit,cancel:townPlaceCancel,fits:townFits,find:twFind,ext:twExterior,bbox:twBBox,TW,place:()=>VS.place,zone:()=>TOWNZ,rooms:ROOMS,survey:townSurvey,questions:twQuestions,tap:townPlaceTap,tick:townPlaceTick,book:townBook,rank:ydRank,roomZone:twRoomZone,ydOpen,ydApply:(c)=>ydApply(c),editor:()=>YE};
