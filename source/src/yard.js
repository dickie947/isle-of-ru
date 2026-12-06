/* ===== Builder's Yard (Update 5, v2.6.0): design your own houses, boats and forts =====
   A flat island of its own on the Map, so nothing built here can ever block a path on the home island.
   Materials are bought from the crate with embers, so practice pays for building. Pieces cost small numbers; taking a piece down gives
   everything back. Each child has their own yard. A "shown" copy goes into the family record so the other child can look
   at it in the Gallery, leave a kind sticker, or "Build this too". Nobody can change anyone else's build. */
const YD={cols:16,rows:8,ox:10,oy:5};
const YD_MATS=[['plank','planks','🪵'],['stone','stone','🪨'],['straw','straw','🌾'],['rope','rope','🪢'],['cloth','cloth','🧵']];
const YD_START={plank:24,stone:10,straw:8,rope:4,cloth:4};
const YD_BUY={plank:[4,2],stone:[2,2],straw:[3,2],rope:[2,2],cloth:[2,2]};   /* material: [units per bundle, embers per bundle] */
const YD_CAP=60;
const YP=[   /* the starter kit */
 {id:'floor', name:'Floor',       cost:{plank:1},          solid:0,h:40},
 {id:'fence', name:'Fence',       cost:{plank:1},          solid:1,h:44},
 {id:'wallW', name:'Wooden wall', cost:{plank:2},          solid:1,h:56},
 {id:'wallS', name:'Stone wall',  cost:{stone:2},          solid:1,h:56},
 {id:'window',name:'Window wall', cost:{plank:2},          solid:1,h:56},
 {id:'door',  name:'Door',        cost:{plank:2},          solid:0,h:56},
 {id:'gate',  name:'Gate',        cost:{plank:3},          solid:0,h:56},
 {id:'roof',  name:'Roof',        cost:{straw:2},          solid:1,h:56},
 {id:'tower', name:'Tower top',   cost:{stone:3},          solid:1,h:84},
 {id:'hull',  name:'Boat hull',   cost:{plank:4},          solid:1,h:48},
 {id:'mast',  name:'Mast',        cost:{plank:2,rope:1},   solid:1,h:96},
 {id:'sail',  name:'Sail',        cost:{cloth:2,rope:1},   solid:1,h:96}];
const YP_BY={};YP.forEach(p=>YP_BY[p.id]=p);
const YD_NAMES=['House','Fort','Castle','Boat','Tower','Longhouse','Den','Lighthouse'];

/* ---------- sprites ---------- */
function ydSprites(){
  if(SPR.yp)return;SPR.yp={};
  const wood='#b07a42',woodD='#7d5126',woodL='#cf9a5c',stone='#9ea4ad',stoneD='#6f757e',stoneL='#c3c8cf',thatch='#d8b64a',thatchD='#a8862a';
  const front=(c,h,col,colL,colD)=>{ /* a 40-wide wall block with a lit top edge */
    c.fillStyle=colD;c.fillRect(2,h-30,36,30);c.fillStyle=col;c.fillRect(2,h-30,36,26);c.fillStyle=colL;c.fillRect(2,h-38,36,9);c.fillStyle=colD;c.fillRect(2,h-30,36,1.6)};
  const P=(id,fn)=>{const h=YP_BY[id].h;SPR.yp[id]=mk(40,h,c=>{shadowBlob(c,20,h-3,17,3.5,.25);fn(c,h)})};
  P('floor',(c,h)=>{c.clearRect(0,0,40,h);c.fillStyle=woodL;c.fillRect(1,1,38,38);c.strokeStyle=woodD;c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(1,1+i*8);c.lineTo(39,1+i*8);c.stroke()}
    c.strokeStyle='rgba(125,81,38,.6)';[[10,1,9],[28,9,17],[16,17,25],[32,25,33],[8,33,39]].forEach(([x,y1,y2])=>{c.beginPath();c.moveTo(x,y1);c.lineTo(x,y2);c.stroke()});c.strokeStyle=woodD;c.strokeRect(1,1,38,38)});
  P('fence',(c,h)=>{c.fillStyle=woodD;c.fillRect(3,h-34,5,32);c.fillRect(32,h-34,5,32);c.fillStyle=wood;c.fillRect(3,h-34,4,32);c.fillRect(32,h-34,4,32);
    c.fillStyle=woodL;c.fillRect(0,h-27,40,5);c.fillRect(0,h-16,40,5);c.fillStyle=woodD;c.fillRect(0,h-23,40,1.4);c.fillRect(0,h-12,40,1.4)});
  P('wallW',(c,h)=>{front(c,h,wood,woodL,woodD);c.strokeStyle=woodD;c.lineWidth=1;for(let x=8;x<38;x+=7){c.beginPath();c.moveTo(x,h-30);c.lineTo(x,h-4);c.stroke()}c.fillStyle=woodD;[[5,h-24],[5,h-10],[33,h-24],[33,h-10]].forEach(([x,y])=>c.fillRect(x,y,2,2))});
  P('wallS',(c,h)=>{front(c,h,stone,stoneL,stoneD);c.strokeStyle=stoneD;c.lineWidth=1;for(let r=0;r<3;r++){const y=h-30+r*9;c.beginPath();c.moveTo(2,y+9);c.lineTo(38,y+9);c.stroke();for(let x=(r%2?8:2);x<38;x+=12){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+9);c.stroke()}}});
  P('window',(c,h)=>{front(c,h,wood,woodL,woodD);c.fillStyle=woodD;c.fillRect(10,h-26,20,18);c.fillStyle='#9ad7f2';c.fillRect(12,h-24,16,14);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(13,h-23,5,5);c.fillStyle=woodD;c.fillRect(19,h-24,2,14);c.fillRect(12,h-18,16,2);c.fillStyle=woodL;c.fillRect(8,h-8,24,3)});
  P('door',(c,h)=>{c.fillStyle=woodD;c.fillRect(2,h-38,5,38);c.fillRect(33,h-38,5,38);c.fillRect(2,h-38,36,6);c.fillStyle=wood;c.fillRect(2,h-38,4,38);c.fillRect(34,h-38,4,38);c.fillStyle=woodL;c.fillRect(2,h-38,36,5);
    c.fillStyle='rgba(30,20,10,.55)';c.fillRect(7,h-32,26,31);c.fillStyle=woodD;c.beginPath();c.moveTo(7,h-32);c.lineTo(7,h-1);c.lineTo(14,h-1);c.lineTo(14,h-28);c.closePath();c.fill();c.fillStyle='#e0b83a';c.beginPath();c.arc(12,h-14,1.6,0,6.3);c.fill()});
  P('gate',(c,h)=>{c.fillStyle=woodD;c.fillRect(1,h-44,5,44);c.fillRect(34,h-44,5,44);c.fillStyle=woodL;c.fillRect(1,h-44,4,6);c.fillRect(35,h-44,4,6);
    c.fillStyle=wood;c.save();c.beginPath();c.moveTo(6,h-36);c.lineTo(14,h-40);c.lineTo(14,h-6);c.lineTo(6,h-2);c.closePath();c.fill();c.restore();c.beginPath();c.moveTo(34,h-36);c.lineTo(26,h-40);c.lineTo(26,h-6);c.lineTo(34,h-2);c.closePath();c.fill();
    c.strokeStyle=woodD;c.lineWidth=1.4;[[7,h-30,13,h-33],[7,h-14,13,h-16],[33,h-30,27,h-33],[33,h-14,27,h-16]].forEach(([a,b,d,e])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()})});
  P('roof',(c,h)=>{c.fillStyle=thatchD;c.beginPath();c.moveTo(0,h-6);c.lineTo(8,h-34);c.lineTo(32,h-34);c.lineTo(40,h-6);c.closePath();c.fill();c.fillStyle=thatch;c.beginPath();c.moveTo(3,h-8);c.lineTo(10,h-33);c.lineTo(30,h-33);c.lineTo(37,h-8);c.closePath();c.fill();
    c.strokeStyle=thatchD;c.lineWidth=1;for(let i=0;i<7;i++){c.beginPath();c.moveTo(6+i*4.6,h-33);c.lineTo(4+i*5.2,h-8);c.stroke()}c.fillStyle=woodD;c.fillRect(8,h-36,24,3)});
  P('tower',(c,h)=>{c.fillStyle=stoneD;c.fillRect(5,h-62,30,60);c.fillStyle=stone;c.fillRect(5,h-62,26,58);c.fillStyle=stoneL;c.fillRect(5,h-70,30,9);
    c.fillStyle=stone;[5,13,21,29].forEach(x=>c.fillRect(x,h-80,6,12));c.fillStyle=stoneL;[5,13,21,29].forEach(x=>c.fillRect(x,h-80,6,3));
    c.strokeStyle=stoneD;c.lineWidth=1;for(let r=0;r<6;r++){const y=h-60+r*9;c.beginPath();c.moveTo(5,y);c.lineTo(35,y);c.stroke();for(let x=(r%2?12:6);x<35;x+=12){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+9);c.stroke()}}
    c.fillStyle='#24303c';c.fillRect(16,h-48,8,14);c.beginPath();c.arc(20,h-48,4,3.14,0);c.fill()});
  P('hull',(c,h)=>{c.fillStyle=woodD;c.beginPath();c.moveTo(0,h-34);c.lineTo(40,h-34);c.lineTo(34,h-4);c.quadraticCurveTo(20,h+2,6,h-4);c.closePath();c.fill();c.fillStyle=wood;c.beginPath();c.moveTo(2,h-33);c.lineTo(38,h-33);c.lineTo(33,h-8);c.quadraticCurveTo(20,h-3,7,h-8);c.closePath();c.fill();
    c.strokeStyle=woodD;c.lineWidth=1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(3+i*1,h-33+i*6);c.lineTo(37-i*1,h-33+i*6);c.stroke()}c.fillStyle=woodL;c.fillRect(0,h-38,40,6);c.fillStyle='#d9342b';c.fillRect(0,h-38,40,2)});
  P('mast',(c,h)=>{c.fillStyle=woodD;c.fillRect(17,h-92,6,90);c.fillStyle=wood;c.fillRect(17,h-92,4,90);c.fillStyle=woodL;c.fillRect(11,h-62,18,4);
    c.fillStyle='#d9342b';c.beginPath();c.moveTo(23,h-92);c.lineTo(38,h-86);c.lineTo(23,h-80);c.closePath();c.fill();c.strokeStyle='#e8d9a8';c.lineWidth=1.2;c.beginPath();c.moveTo(20,h-62);c.lineTo(3,h-4);c.moveTo(20,h-62);c.lineTo(37,h-4);c.stroke()});
  P('sail',(c,h)=>{c.fillStyle=woodD;c.fillRect(8,h-92,4,90);c.fillStyle=woodL;c.fillRect(8,h-90,26,3);c.fillStyle='#f7f1e0';c.beginPath();c.moveTo(12,h-86);c.lineTo(36,h-86);c.quadraticCurveTo(40,h-50,34,h-22);c.lineTo(12,h-22);c.closePath();c.fill();
    c.strokeStyle='#d9cfae';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(12,h-70+i*14);c.quadraticCurveTo(24,h-66+i*14,37,h-70+i*14);c.stroke()}c.fillStyle='#d9342b';c.fillRect(21,h-60,8,8);c.fillStyle=woodD;c.fillRect(8,h-22,26,3)});
  /* the yard's own props */
  SPR.ydCrate=mk(50,54,c=>{shadowBlob(c,25,50,20,4,.3);c.fillStyle=woodD;c.fillRect(5,18,40,30);c.fillStyle=wood;c.fillRect(5,18,40,26);c.fillStyle=woodL;c.fillRect(5,12,40,9);c.strokeStyle=woodD;c.lineWidth=1.2;c.strokeRect(5,18,40,26);c.beginPath();c.moveTo(5,18);c.lineTo(45,44);c.moveTo(45,18);c.lineTo(5,44);c.stroke();
    c.fillStyle=stone;c.beginPath();c.arc(14,11,5,0,6.3);c.fill();c.fillStyle=thatch;c.fillRect(24,5,14,8);c.fillStyle='#e8d9a8';c.fillRect(32,2,8,10)});
  SPR.ydSign=mk(50,76,c=>{shadowBlob(c,25,72,16,3.5,.3);c.fillStyle=woodD;c.fillRect(22,26,6,46);c.fillStyle=wood;c.fillRect(22,26,4,46);c.fillStyle=woodL;c.fillRect(4,6,42,26);c.strokeStyle=woodD;c.lineWidth=2;c.strokeRect(4,6,42,26);
    c.fillStyle=woodD;c.fillRect(21,10,3,16);c.fillRect(14,10,17,6);c.fillStyle='#d9342b';c.fillRect(33,12,9,3)});
  SPR.ydBoard=mk(60,84,c=>{shadowBlob(c,30,80,22,4,.3);c.fillStyle=woodD;c.fillRect(10,34,5,46);c.fillRect(45,34,5,46);c.fillStyle=woodL;c.fillRect(4,4,52,42);c.strokeStyle=woodD;c.lineWidth=2.5;c.strokeRect(4,4,52,42);
    c.fillStyle='#bfe3f2';c.fillRect(10,10,18,14);c.fillRect(32,10,18,14);c.fillStyle='#f4e7c2';c.fillRect(10,28,18,14);c.fillStyle='#d9a0b0';c.fillRect(32,28,18,14);
    c.fillStyle=stoneD;c.fillRect(12,18,6,6);c.fillStyle=thatchD;c.beginPath();c.moveTo(34,24);c.lineTo(41,13);c.lineTo(48,24);c.closePath();c.fill();c.fillStyle='#e0b83a';c.beginPath();c.arc(44,36,5,0,6.3);c.fill()});
  SPR.ydPost=mk(24,50,c=>{shadowBlob(c,12,46,10,2.5,.25);c.fillStyle=woodD;c.fillRect(7,10,10,36);c.fillStyle=wood;c.fillRect(7,10,8,36);c.fillStyle=woodL;c.fillRect(5,6,14,6);c.fillStyle='#d9342b';c.fillRect(5,6,14,2)});
}
const ydIcon={};
function ydIconURL(id){ydSprites();return ydIcon[id]||(ydIcon[id]=SPR.yp[id].toDataURL())}

/* ---------- state ---------- */
function yd(){const y=S.yard=S.yard||{};y.stock=y.stock||Object.assign({},YD_START);y.p=y.p||{};y.crate=y.crate||'';y.name=y.name||'';return y}
const ydCost=id=>(YP_BY[id]||{cost:{}}).cost;
const ydCan=(stock,add,rem)=>{for(const [m] of YD_MATS){const net=(stock[m]||0)-((add&&add[m])||0)+((rem&&rem[m])||0);if(net<0)return false}return true};
const ydCounters=(n,e)=>n<=0?'0':(n<=10?e.repeat(n):n+' '+e);

/* ---------- the island ---------- */
const BUILDER=Object.assign({id:'yard',name:"Builder's Yard",days:0,secure:0,blurb:'A flat island with a big building plot, a crate of materials and a gallery of what the family has built.',
 welcome:"Welcome to the Builder's Yard! Tap the crate to trade embers for materials, then tap the Build sign to design a house, a boat or a fort. The gallery board shows what your brother or sister has built. Nothing you build here can get in the way of anything.",
 },mkIsle({id:'yard',W:36,H:24,cx:18,cy:12.2,rx:15.4,ry:9.8,seed:31,wob:.16,pal:PAL_HOME,
  rocks:[[3.5,4.5,2.2],[33,19,2.2]],ponds:[[29.5,16.5,2.6,1.6]],
  segs:[[18,20,18,14.6,1],[18,14.6,10,15.2,.8],[18,14.6,27,15.2,.8]],plaza:[18,15.2,2.8,1.8]}),
 {spawn:[18,19],clear:[[8.5,3.4,27.6,14.1],[9,14.4,27.5,19],[14,18,22,21.5]],stones:[],
  build(){yardBuild()}});
ISLES.splice(1,0,BUILDER);

const YD_SPOTS={crate:[11.8,16.6],sign:[18,13.9],board:[25,16.6]};
function yardBuild(){
  ydSprites();const y=yd();
  [[YD.ox-1,YD.oy-1],[YD.ox+YD.cols,YD.oy-1],[YD.ox-1,YD.oy+YD.rows],[YD.ox+YD.cols,YD.oy+YD.rows]].forEach(([i,j])=>{addObj(SPR.ydPost,i+.5,j+.95,12,46,{});block([[i,j]],null,null)});
  const prop=(spr,x,yy,ax,ay,act,note)=>{addObj(spr,x,yy,ax,ay,{});const i=Math.floor(x),j=Math.floor(yy-.3);block([[i,j]],note||null,act);hitArea(i,j,[[0,-1],[0,1],[-1,0],[1,0],[-1,1],[1,1],[-1,-1],[1,-1]])};
  prop(SPR.ydCrate,YD_SPOTS.crate[0],YD_SPOTS.crate[1],25,50,'yard:crate');
  prop(SPR.ydSign,YD_SPOTS.sign[0],YD_SPOTS.sign[1],25,72,'yard:build');
  prop(SPR.ydBoard,YD_SPOTS.board[0],YD_SPOTS.board[1],30,80,'yard:gallery');
  Object.keys(y.p).forEach(k=>{const [px,py]=k.split(',').map(Number),id=y.p[k],def=YP_BY[id];if(!def)return;const wx=YD.ox+px,wy=YD.oy+py;
    if(id==='floor')addObj(SPR.yp.floor,wx,wy,0,0,{});
    else addObj(SPR.yp[id],wx+.5,wy+1,20,def.h-1,{});
    if(def.solid)block([[wx,wy]],null,null)})}

/* ---------- acts: crate, build sign, gallery board ---------- */
function yardAct(a){
  if(typeof Trial!=='undefined'&&!Trial.gateOK()){vsay("The Builder's Yard opens after today's Trial Hall. One short session at the school house, then you can build.",[{label:'Trial Hall',fn:()=>Trial.start()},{label:'Not now'}]);return}
  if(a==='crate')return ydCrateTap();
  if(a==='build')return ydOpen();
  if(a==='gallery')return ydGallery();
}
function ydCrateTap(){ydShop('')}
function ydShop(msg){
  const rows=YD_MATS.map(([m,nm,em])=>{const [n,c]=YD_BUY[m],have=yd().stock[m]||0,full=have+n>YD_CAP,poor=S.embers<c;
    return `<div class="row spread yd-buy"><span>${em} <b>${n} ${nm}</b><small> you have ${have}</small></span><button class="btn btn-sm${poor||full?'':' btn-ember'}" data-yd="buy" data-m="${m}"${full?' disabled':''}>${full?'Stock full':c+' embers'}</button></div>`}).join('');
  openSheet(`<div class="row spread"><h2>Materials</h2><button class="btn btn-ghost btn-sm" data-yd="gclose">${ic('close',18)} Close</button></div>
    <p class="sub">Trade your embers for building materials. Practice earns embers, so every practice day gives you more to build with. You have <b>${S.embers}</b> embers.</p>
    <div class="yd-msg">${msg||'Pick what you need. Anything you take down comes back to your stock for free.'}</div>${rows}`)}
function ydBuy(m){
  const y=yd(),[n,c]=YD_BUY[m],row=YD_MATS.find(x=>x[0]===m);
  if((y.stock[m]||0)+n>YD_CAP){ydShop('Your stock of '+row[1]+' is full. Build something first.');return}
  if(S.embers<c){ydShop(`You need ${c} embers for ${n} ${row[1]}. You have ${S.embers}. Another practice day will earn more.`);return}
  S.embers-=c;y.stock[m]=(y.stock[m]||0)+n;saveState();try{Audio_.fx('buy')}catch(_){}try{hud()}catch(_){}
  ydShop(`Bought ${n} ${row[1]} ${row[2]} for ${c} embers.`)}
function ydIntro(){
  const y=yd();if(y.intro||ydIntro.t)return;ydIntro.t=1;
  setTimeout(()=>{ydIntro.t=0;const d=document.getElementById('vdlg');if(d&&!d.hidden)return;y.intro=true;saveState();vsay("New on the Map: the Builder's Yard! Fly there to buy materials with your embers and design your own houses, boats and forts. You and your brother or sister can show each other what you build.")},6500)}

/* ---------- the editor ---------- */
let YE=null;   /* {sel, undo:[], stroke:null, name, msg, down} */
function ydDraw(ctx,p,tile,grid){
  ydSprites();const W=YD.cols*tile,Hh=YD.rows*tile;ctx.clearRect(0,0,W,Hh);
  if(grid){ctx.fillStyle='#8fbf5a';ctx.fillRect(0,0,W,Hh);ctx.fillStyle='rgba(255,255,255,.07)';for(let j=0;j<YD.rows;j++)for(let i=0;i<YD.cols;i++)if((i+j)%2)ctx.fillRect(i*tile,j*tile,tile,tile);
    ctx.strokeStyle='rgba(60,90,30,.35)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<=YD.cols;i++){ctx.moveTo(i*tile+.5,0);ctx.lineTo(i*tile+.5,Hh)}for(let j=0;j<=YD.rows;j++){ctx.moveTo(0,j*tile+.5);ctx.lineTo(W,j*tile+.5)}ctx.stroke()}
  const keys=Object.keys(p).map(k=>k.split(',').map(Number).concat(p[k])).filter(a=>YP_BY[a[2]]).sort((a,b)=>(a[2]==='floor'?-1:0)-(b[2]==='floor'?-1:0)||a[1]-b[1]||a[0]-b[0]);
  const f=tile/40;
  keys.forEach(([i,j,id])=>{const spr=SPR.yp[id],h=YP_BY[id].h;if(id==='floor')ctx.drawImage(spr,i*tile,j*tile,tile,tile);else ctx.drawImage(spr,i*tile,(j+1)*tile-h*f,40*f,h*f)})}
function ydMsg(t){if(!YE)return;YE.msg=t;const e=document.getElementById('ydmsg');if(e)e.innerHTML=t||''}
function ydStockHtml(){const s=yd().stock;return YD_MATS.map(([m,nm,em])=>`<span class="yd-m" title="${nm}">${em} <b>${s[m]||0}</b></span>`).join('')}
function ydRefreshBits(){const s=document.getElementById('ydstock');if(s)s.innerHTML=ydStockHtml();const cv=document.getElementById('ydcv');if(cv)ydDraw(cv.getContext('2d'),yd().p,48,true);
  const u=document.getElementById('ydundo');if(u)u.disabled=!YE||!YE.undo.length;
  document.querySelectorAll('.yd-p').forEach(b=>{const id=b.dataset.id;b.classList.toggle('sel',YE&&YE.sel===id);const c=ydCost(id);if(id!=='erase')b.classList.toggle('yd-no',!ydCan(yd().stock,c))})}
function ydOpen(){
  const y=yd();YE={sel:'wallW',undo:[],stroke:null,name:y.name||'',msg:'',down:false};
  const tray=YP.map(p=>`<button class="yd-p" data-yd="sel" data-id="${p.id}"><img src="${ydIconURL(p.id)}" alt=""><span class="yd-n">${p.name}</span><span class="yd-c">${YD_MATS.filter(([m])=>p.cost[m]).map(([m,nm,em])=>p.cost[m]+em).join(' ')}</span></button>`).join('')
    +`<button class="yd-p" data-yd="sel" data-id="erase"><span class="yd-x">↩</span><span class="yd-n">Take down</span><span class="yd-c">gives it back</span></button>`;
  const chips=YD_NAMES.map(n=>`<button class="btn btn-sm yd-chip${y.name===n?' sel':''}" data-yd="name" data-n="${n}">${n}</button>`).join('');
  openSheet(`<div class="row spread"><h2>Build</h2><button class="btn btn-ghost btn-sm" data-yd="close">${ic('close',18)} Done</button></div>
    <div id="ydstock" class="yd-stock">${ydStockHtml()}</div>
    <canvas id="ydcv" width="${YD.cols*48}" height="${YD.rows*48}" aria-label="Your building plot"></canvas>
    <div id="ydmsg" class="yd-msg">Pick a piece, then tap or drag on the plot. Tap <b>Take down</b> to put a piece back in your stock.</div>
    <div class="yd-tray">${tray}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><button class="btn btn-sm" id="ydundo" data-yd="undo" disabled>Undo</button><button class="btn btn-sm btn-ghost" data-yd="clear">Put everything back</button></div>
    <p class="note" style="margin:6px 0 2px"><b>Name your build</b></p><div class="yd-chips">${chips}</div>
    <div class="row" style="margin-top:8px"><button class="btn btn-ember" data-yd="show">Show my build to the family</button></div>`,{wide:true});
  ydRefreshBits();
  const cv=document.getElementById('ydcv');
  const cell=e=>{const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*YD.cols),yy=Math.floor((e.clientY-r.top)/r.height*YD.rows);return(x>=0&&x<YD.cols&&yy>=0&&yy<YD.rows)?[x,yy]:null};
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{if(!YE)return;e.preventDefault();YE.down=true;YE.stroke=[];YE.last='';try{cv.setPointerCapture(e.pointerId)}catch(_){}const c=cell(e);if(c)ydApply(c)});
  cv.addEventListener('pointermove',e=>{if(!YE||!YE.down)return;const c=cell(e);if(c)ydApply(c)});
  const end=()=>{if(!YE)return;YE.down=false;if(YE.stroke&&YE.stroke.length){YE.undo.push(YE.stroke);if(YE.undo.length>30)YE.undo.shift()}YE.stroke=null;saveState();ydRefreshBits()};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
}
function ydApply(c){
  const y=yd(),k=c[0]+','+c[1];if(YE.last===k)return;YE.last=k;
  const old=y.p[k]||null,sel=YE.sel,nw=sel==='erase'?null:sel;
  if(old===nw)return;
  const addC=nw?ydCost(nw):null,remC=old?ydCost(old):null;
  if(!ydCan(y.stock,addC,remC)){
    const def=YP_BY[nw],lack=YD_MATS.filter(([m])=>(y.stock[m]||0)-(def.cost[m]||0)+((remC&&remC[m])||0)<0)[0];
    const need=def.cost[lack[0]],have=y.stock[lack[0]]||0;
    ydMsg(`A ${def.name.toLowerCase()} needs ${need} ${lack[1]} ${lack[2]}. You have ${have}. You need ${need-have} more.<br>${ydCounters(need,lack[2])} needed, ${ydCounters(have,lack[2])} in stock<br>Buy more at the crate with embers.`);return}
  YD_MATS.forEach(([m])=>{y.stock[m]=(y.stock[m]||0)-((addC&&addC[m])||0)+((remC&&remC[m])||0)});
  if(nw)y.p[k]=nw;else delete y.p[k];
  YE.stroke.push({k,old,nw});
  ydMsg('');const s=document.getElementById('ydstock');if(s)s.innerHTML=ydStockHtml();const cv=document.getElementById('ydcv');if(cv)ydDraw(cv.getContext('2d'),y.p,48,true)}
function ydUndo(){
  if(!YE||!YE.undo.length)return;const y=yd(),st=YE.undo.pop();
  for(let i=st.length-1;i>=0;i--){const a=st[i],addC=a.old?ydCost(a.old):null,remC=a.nw?ydCost(a.nw):null;
    YD_MATS.forEach(([m])=>{y.stock[m]=(y.stock[m]||0)-((addC&&addC[m])||0)+((remC&&remC[m])||0)});
    if(a.old)y.p[a.k]=a.old;else delete y.p[a.k]}
  saveState();ydMsg('Undone.');ydRefreshBits()}
function ydClear(){
  const y=yd(),n=Object.keys(y.p).length;if(!n){ydMsg('The plot is already empty.');return}
  openSheet(`<div class="center" style="padding:10px"><h2>Put everything back?</h2><p class="sub">All ${n} pieces go back into your stock, and nothing is lost. You can build again straight away.</p>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn btn-ember" data-yd="clear-yes">Put it all back</button><button class="btn btn-ghost" data-yd="clear-no">Keep building</button></div></div>`)}
function ydClearYes(){
  const y=yd();Object.keys(y.p).forEach(k=>{const c=ydCost(y.p[k]);YD_MATS.forEach(([m])=>{y.stock[m]=(y.stock[m]||0)+((c&&c[m])||0)})});y.p={};if(YE)YE.undo=[];saveState();ydOpen();ydMsg('Everything is back in your stock.')}
function ydClose(){
  YE=null;closeSheet();Village.refresh&&Village.refresh();const y=yd();
  const [wx,wy]=nearestWalkable(YD_SPOTS.sign[0],YD_SPOTS.sign[1]+1.4);P.x=wx;P.y=wy;Dg.x=wx-1;Dg.y=wy;Dg.trail=[];cam.init=false;VS.pos={x:P.x,y:P.y,dir:P.dir};saveState()}

/* ---------- sharing and the Gallery ---------- */
const YD_STICKERS=['⭐','❤️','👏','🐉'];
const ydWho=(f,k)=>(f.names&&f.names[k])||'Someone';
function ydShow(){
  const y=yd(),n=Object.keys(y.p).length;
  if(!n){ydMsg('Build something first, then show it to the family.');return}
  const f=Fam.get();f.builds=f.builds||{};const old=f.builds[SAVE_KEY]||{};
  f.names[SAVE_KEY]=f.names[SAVE_KEY]||(S.hero&&S.hero.name)||'Someone';
  f.builds[SAVE_KEY]={n:(YE&&YE.name)||y.name||'My build',p:Object.assign({},y.p),ts:today(),react:old.react||{}};
  Fam.put(f);y.name=(YE&&YE.name)||y.name;y.shown=today();saveState();
  ydMsg(`Shown! Your brother or sister can see "${f.builds[SAVE_KEY].n}" on the gallery board in the Builder's Yard.`)}
function ydGallery(){
  const f=Fam.get(),b=f.builds||{},keys=Object.keys(b).filter(k=>b[k]&&b[k].p&&Object.keys(b[k].p).length);
  if(!keys.length){vsay("The gallery board is empty. Build something, tap \"Show my build to the family\", and it will appear here for everyone.");return}
  const mine=SAVE_KEY;
  const cards=keys.sort((a,c)=>(a===mine?-1:0)-(c===mine?-1:0)).map(k=>{const e=b[k],own=k===mine,react=e.react||{};
    const got=Object.keys(react).filter(r=>react[r]).map(r=>`${esc(ydWho(f,r))} gave ${react[r]}`).join(' · ');
    const stick=own?'':`<div class="yd-st">${YD_STICKERS.map(s=>`<button class="btn btn-sm${react[mine]===s?' sel':''}" data-yd="react" data-k="${k}" data-s="${s}">${s}</button>`).join('')}</div>`;
    return `<div class="card yd-card"><canvas class="yd-th" data-k="${k}" width="320" height="160"></canvas><b>${esc(ydWho(f,k))}'s ${esc(e.n||'build')}</b>${own?'<small>This is yours</small>':''}${got?`<small>${got}</small>`:''}${stick}${own?'':`<button class="btn btn-sm btn-ember" data-yd="copy" data-k="${k}">Build this too</button>`}</div>`}).join('');
  openSheet(`<div class="row spread"><h2>The Gallery</h2><button class="btn btn-ghost btn-sm" data-yd="gclose">${ic('close',18)} Close</button></div><p class="sub">Look, enjoy, and leave a kind sticker. Nobody can change anyone else's build.</p><div class="shop">${cards}</div>`,{wide:true});
  document.querySelectorAll('.yd-th').forEach(cv=>{const e=b[cv.dataset.k];if(e)ydDraw(cv.getContext('2d'),e.p,20,true)});
}
function ydReact(k,s){const f=Fam.get();if(!f.builds||!f.builds[k])return;const r=f.builds[k].react=f.builds[k].react||{};r[SAVE_KEY]=r[SAVE_KEY]===s?'':s;Fam.put(f);ydGallery()}
function ydCopy(k){
  const f=Fam.get(),e=f.builds&&f.builds[k];if(!e)return;const y=yd();
  const need={},have=Object.assign({},y.stock);
  YD_MATS.forEach(([m])=>{need[m]=0});
  Object.values(e.p).forEach(id=>{const c=ydCost(id);YD_MATS.forEach(([m])=>{need[m]+=(c&&c[m])||0})});
  Object.values(y.p).forEach(id=>{const c=ydCost(id);YD_MATS.forEach(([m])=>{have[m]+=(c&&c[m])||0})});
  const lack=YD_MATS.filter(([m])=>have[m]<need[m]),can=!lack.length;
  const rows=YD_MATS.filter(([m])=>need[m]).map(([m,nm,em])=>`<div>${em} ${nm}: needs <b>${need[m]}</b>, you have <b>${have[m]}</b> ${have[m]>=need[m]?'✔':`(${need[m]-have[m]} more)`}</div>`).join('');
  openSheet(`<div class="center" style="padding:10px"><h2>Build ${esc(ydWho(f,k))}'s ${esc(e.n||'build')}?</h2><p class="sub">${Object.keys(y.p).length?'What is in your yard goes back into your stock first. ':''}You can change your copy freely. The original stays as it is.</p>
    <div class="yd-need">${rows}</div><div class="row" style="justify-content:center;gap:10px;margin-top:10px;flex-wrap:wrap">
    <button class="btn btn-ember" data-yd="copy-go" data-k="${k}" data-all="${can?1:0}">${can?'Build it':'Build as much as I can'}</button><button class="btn btn-ghost" data-yd="copy-no">Not now</button></div></div>`)}
function ydCopyGo(k){
  const f=Fam.get(),e=f.builds&&f.builds[k];if(!e)return;const y=yd();
  Object.keys(y.p).forEach(q=>{const c=ydCost(y.p[q]);YD_MATS.forEach(([m])=>{y.stock[m]=(y.stock[m]||0)+((c&&c[m])||0)})});y.p={};
  let placed=0,skipped=0;
  Object.keys(e.p).sort((a,b)=>{const A=a.split(',').map(Number),B=b.split(',').map(Number);return(e.p[a]==='floor'?-1:0)-(e.p[b]==='floor'?-1:0)||A[1]-B[1]||A[0]-B[0]}).forEach(q=>{
    const id=e.p[q];if(!YP_BY[id])return;const c=ydCost(id);if(ydCan(y.stock,c,null)){YD_MATS.forEach(([m])=>{y.stock[m]-=(c[m]||0)});y.p[q]=id;placed++}else skipped++});
  y.name=e.n||y.name;saveState();Village.refresh&&Village.refresh();
  vsay(skipped?`Built ${placed} pieces. ${skipped} more need materials you do not have yet. Buy more at the crate and add them in the Build screen.`:`Built! All ${placed} pieces are in your yard. Tap the Build sign to change anything.`)}

document.addEventListener('click',e=>{
  const el=e.target.closest('[data-yd]');if(!el)return;const a=el.dataset.yd;
  if(a==='close'){ydClose();return}
  if(a==='gclose'||a==='copy-no'){closeSheet();return}
  if(a==='buy'){ydBuy(el.dataset.m);return}
  if(a==='sel'&&YE){YE.sel=el.dataset.id;ydRefreshBits();const d=YE.sel==='erase'?'Tap a piece on the plot to take it down. Its materials come back to you.':`${YP_BY[YE.sel].name}: tap or drag on the plot to place it.`;ydMsg(d);return}
  if(a==='undo'){ydUndo();return}
  if(a==='clear'){ydClear();return}
  if(a==='clear-yes'){ydClearYes();return}
  if(a==='clear-no'){ydOpen();return}
  if(a==='name'&&YE){YE.name=el.dataset.n;yd().name=YE.name;saveState();document.querySelectorAll('.yd-chip').forEach(b=>b.classList.toggle('sel',b.dataset.n===YE.name));return}
  if(a==='show'){ydShow();return}
  if(a==='react'){ydReact(el.dataset.k,el.dataset.s);return}
  if(a==='copy'){ydCopy(el.dataset.k);return}
  if(a==='copy-go'){closeSheet();ydCopyGo(el.dataset.k);return}
});
