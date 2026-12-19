/* ===== Builder's Yard (Update 5, v2.6.0): design your own houses, boats and forts =====
   A flat island of its own on the Map, so nothing built here can ever block a path on the home island.
   Materials are bought from the crate with embers, so practice pays for building. Pieces cost small numbers; taking a piece down gives
   everything back. Each child has their own yard. A "shown" copy goes into the family record so the other child can look
   at it in the Gallery, leave a kind sticker, or "Build this too". Nobody can change anyone else's build. */
const YD={cols:24,rows:12,ox:12,oy:7};   /* the great hall: the plot grew from 16x8 to 24x12 in v2.8.0; saved builds are stored relative to the top-left corner so they stay valid */
/* Builder's Update (v2.9.0): three plot sizes. A build is made in the plot, then raised and placed in Your Town (town.js). */
const YD_SIZES={hut:{c:8,r:6,n:'Hut',t:'Quick to finish. A good first build.'},house:{c:12,r:8,n:'House',t:'Room for a few rooms.'},hall:{c:24,r:12,n:'Great hall',t:'The big plot. It takes longer.'}};
const ydDim=k=>YD_SIZES[k]||YD_SIZES.hall;
const ydOx=d=>24-d.c/2,ydOy=d=>19-d.r;   /* where a plot sits on the Yard island: the great hall is at 12,7 as before */
const YD_MAXB=12;
const YD_RANKS=[[0,'Apprentice'],[1,'Builder'],[2,'Mason'],[4,'Master builder'],[7,'Town planner'],[10,"Jarl's builder"]];
const ydRank=n=>{let r=YD_RANKS[0][1];YD_RANKS.forEach(([k,nm])=>{if(n>=k)r=nm});return r};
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
 {id:'sail',  name:'Sail',        cost:{cloth:2,rope:1},   solid:1,h:96},
 /* Norse pieces: unlocked in the tray by finishing a Trial Hall section (Ruan); anyone can still copy a build that uses them */
 {id:'rune',  name:'Rune stone',  cost:{stone:2},          solid:1,h:62,earn:1},
 {id:'shield',name:'Shield wall', cost:{plank:2},          solid:1,h:56,earn:1},
 {id:'prow',  name:'Dragon prow', cost:{plank:3},          solid:1,h:84,earn:1},
 {id:'mead',  name:'Mead hall roof',cost:{straw:2,plank:1},solid:1,h:56,earn:1},
 /* furniture and rugs for inside a building: each stands on its own bit of floor (fl), so a room never gets a hole where a bed is */
 {id:'rug',   name:'Rug',         cost:{cloth:2},          solid:0,h:40,fl:1},
 {id:'bed',   name:'Bed',         cost:{plank:2,cloth:2},  solid:1,h:56,fl:1},
 {id:'table', name:'Table',       cost:{plank:3},          solid:1,h:52,fl:1},
 {id:'stool', name:'Stool',       cost:{plank:1},          solid:1,h:46,fl:1},
 {id:'bench', name:'Bench',       cost:{plank:2},          solid:1,h:46,fl:1},
 {id:'stairs',name:'Stairs',      cost:{plank:3},          solid:0,h:50,fl:1,stairs:1},
 {id:'chest', name:'Chest',       cost:{plank:2,rope:1},   solid:1,h:48,fl:1},
 {id:'shelf', name:'Bookshelf',   cost:{plank:3},          solid:1,h:78,fl:1},
 {id:'hearth',name:'Hearth',      cost:{stone:4},          solid:1,h:74,fl:1,light:1},
 {id:'lamp',  name:'Standing lamp',cost:{plank:1,stone:1}, solid:1,h:76,fl:1,light:1},
 {id:'barrel',name:'Barrel',      cost:{plank:2,rope:1},   solid:1,h:50,fl:1},
 {id:'rack',  name:'Weapon rack', cost:{plank:3},          solid:1,h:66,fl:1},
 {id:'banner',name:'Banner',      cost:{cloth:2,plank:1},  solid:1,h:80,fl:1}];
const YP_BY={};YP.forEach(p=>YP_BY[p.id]=p);
const YD_FLAT=['floor','rug'],ydLayer=id=>id==='floor'?0:id==='rug'?1:2,ydFloorish=id=>id==='floor'||!!(YP_BY[id]&&YP_BY[id].fl);
const YD_NAMES=['House','Fort','Castle','Boat','Tower','Longhouse','Den','Lighthouse'];

/* ---------- sprites ---------- */
const YDR={};   /* piece drawing functions: (ctx, height, joinedLeft, joinedRight, joinedUp, joinedDown) */
function ydSprites(){
  if(SPR.yp)return;SPR.yp={};SPR.ypv={};
  const wood='#b07a42',woodD='#7d5126',woodL='#cf9a5c',stone='#9ea4ad',stoneD='#6f757e',stoneL='#c3c8cf',thatch='#d8b64a',thatchD='#a8862a';
  const front=(c,h,col,colL,colD,x0,x1)=>{ /* a wall block with a lit top edge; x0..x1 stretch to the tile edge when a neighbour joins on that side */
    const w=x1-x0;c.fillStyle=colD;c.fillRect(x0,h-30,w,30);c.fillStyle=col;c.fillRect(x0,h-30,w,26);c.fillStyle=colL;c.fillRect(x0,h-38,w,9);c.fillStyle=colD;c.fillRect(x0,h-30,w,1.6)};
  const P=(id,fn)=>{const h=YP_BY[id].h;YDR[id]=fn;SPR.yp[id]=mk(40,h,c=>{shadowBlob(c,20,h-3,17,3.5,.25);fn(c,h,0,0,0,0)})};
  P('floor',(c,h,l,r,u,d)=>{c.clearRect(0,0,40,h);const x0=l?0:1,x1=r?40:39,y0=u?0:1,y1=d?40:39;c.fillStyle=woodL;c.fillRect(x0,y0,x1-x0,y1-y0);c.strokeStyle=woodD;c.lineWidth=1;
    for(let i=0;i<5;i++){const y=1+i*8;if(y>=y0&&y<=y1){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}}
    c.strokeStyle='rgba(125,81,38,.6)';[[10,1,9],[28,9,17],[16,17,25],[32,25,33],[8,33,39]].forEach(([x,a,b])=>{c.beginPath();c.moveTo(x,Math.max(a,y0));c.lineTo(x,Math.min(b,y1));c.stroke()});
    c.strokeStyle=woodD;c.lineWidth=1.2;c.beginPath();if(!u){c.moveTo(x0,y0);c.lineTo(x1,y0)}if(!d){c.moveTo(x0,y1);c.lineTo(x1,y1)}if(!l){c.moveTo(x0,y0);c.lineTo(x0,y1)}if(!r){c.moveTo(x1,y0);c.lineTo(x1,y1)}c.stroke()});
  P('fence',(c,h)=>{c.fillStyle=woodD;c.fillRect(3,h-34,5,32);c.fillRect(32,h-34,5,32);c.fillStyle=wood;c.fillRect(3,h-34,4,32);c.fillRect(32,h-34,4,32);
    c.fillStyle=woodL;c.fillRect(0,h-27,40,5);c.fillRect(0,h-16,40,5);c.fillStyle=woodD;c.fillRect(0,h-23,40,1.4);c.fillRect(0,h-12,40,1.4)});
  P('wallW',(c,h,l,r)=>{const x0=l?0:2,x1=r?40:38;front(c,h,wood,woodL,woodD,x0,x1);c.strokeStyle=woodD;c.lineWidth=1;for(let x=3;x<40;x+=7){if(x>x0+3&&x<x1-1){c.beginPath();c.moveTo(x,h-30);c.lineTo(x,h-4);c.stroke()}}
    c.fillStyle=woodD;if(!l)[[5,h-24],[5,h-10]].forEach(([x,y])=>c.fillRect(x,y,2,2));if(!r)[[33,h-24],[33,h-10]].forEach(([x,y])=>c.fillRect(x,y,2,2))});
  P('wallS',(c,h,l,r)=>{const x0=l?0:2,x1=r?40:38;front(c,h,stone,stoneL,stoneD,x0,x1);c.strokeStyle=stoneD;c.lineWidth=1;
    for(let q=0;q<3;q++){const y=h-30+q*9;c.beginPath();c.moveTo(x0,y+9);c.lineTo(x1,y+9);c.stroke();for(let x=(q%2?8:2);x<40;x+=12){if(x>x0&&x<x1){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+9);c.stroke()}}}});
  P('window',(c,h,l,r)=>{front(c,h,wood,woodL,woodD,l?0:2,r?40:38);c.fillStyle=woodD;c.fillRect(10,h-26,20,18);c.fillStyle='#9ad7f2';c.fillRect(12,h-24,16,14);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(13,h-23,5,5);c.fillStyle=woodD;c.fillRect(19,h-24,2,14);c.fillRect(12,h-18,16,2);c.fillStyle=woodL;c.fillRect(8,h-8,24,3)});
  P('door',(c,h,l,r)=>{const x0=l?0:2,x1=r?40:38;front(c,h,wood,woodL,woodD,x0,x1);
    c.fillStyle=woodD;c.fillRect(2,h-38,5,38);c.fillRect(33,h-38,5,38);c.fillRect(x0,h-38,x1-x0,6);c.fillStyle=wood;c.fillRect(2,h-38,4,38);c.fillRect(34,h-38,4,38);c.fillStyle=woodL;c.fillRect(x0,h-38,x1-x0,5);
    c.fillStyle='rgba(30,20,10,.55)';c.fillRect(7,h-32,26,31);c.fillStyle=woodD;c.beginPath();c.moveTo(7,h-32);c.lineTo(7,h-1);c.lineTo(14,h-1);c.lineTo(14,h-28);c.closePath();c.fill();c.fillStyle='#e0b83a';c.beginPath();c.arc(12,h-14,1.6,0,6.3);c.fill()});
  P('gate',(c,h)=>{c.fillStyle=woodD;c.fillRect(1,h-44,5,44);c.fillRect(34,h-44,5,44);c.fillStyle=woodL;c.fillRect(1,h-44,4,6);c.fillRect(35,h-44,4,6);
    c.fillStyle=wood;c.save();c.beginPath();c.moveTo(6,h-36);c.lineTo(14,h-40);c.lineTo(14,h-6);c.lineTo(6,h-2);c.closePath();c.fill();c.restore();c.beginPath();c.moveTo(34,h-36);c.lineTo(26,h-40);c.lineTo(26,h-6);c.lineTo(34,h-2);c.closePath();c.fill();
    c.strokeStyle=woodD;c.lineWidth=1.4;[[7,h-30,13,h-33],[7,h-14,13,h-16],[33,h-30,27,h-33],[33,h-14,27,h-16]].forEach(([a,b,d,e])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()})});
  P('roof',(c,h,l,r,u,d)=>{   /* one long roof: only the first piece slopes down at the left, only the last at the right; rows above and below join into one sheet */
    const T0=u?h-40:h-34,B0=d?h:h-6,T1=u?h-40:h-33,B1=d?h:h-8,a=(l||u)?0:8,b=(r||u)?40:32;
    c.fillStyle=thatchD;c.beginPath();c.moveTo(0,B0);c.lineTo(a,T0);c.lineTo(b,T0);c.lineTo(40,B0);c.closePath();c.fill();
    c.fillStyle=thatch;c.beginPath();c.moveTo(l?0:(d?0:3),B1);c.lineTo((l||u)?0:10,T1);c.lineTo((r||u)?40:30,T1);c.lineTo(r?40:(d?40:37),B1);c.closePath();c.fill();
    c.strokeStyle=thatchD;c.lineWidth=1;for(let i=0;i<9;i++){const x=i*5;if(x>=(l?0:6)&&x<=(r?40:34)){c.beginPath();c.moveTo(x,T1);c.lineTo(x+((u||d)?0:((x<20?-2:2)*(1-(l&&r?1:0)))),B1);c.stroke()}}
    if(!u)c.fillStyle=woodD,c.fillRect(l?0:8,h-36,(r?40:32)-(l?0:8),3)});
  P('tower',(c,h,l,r)=>{const x0=l?0:5,x1=r?40:35;
    c.fillStyle=stoneD;c.fillRect(x0,h-62,x1-x0,60);c.fillStyle=stone;c.fillRect(x0,h-62,x1-x0-(r?0:4),58);c.fillStyle=stoneL;c.fillRect(x0,h-70,x1-x0,9);
    c.fillStyle=stone;for(let x=x0;x+6<=x1+.5;x+=8)c.fillRect(x,h-80,6,12);c.fillStyle=stoneL;for(let x=x0;x+6<=x1+.5;x+=8)c.fillRect(x,h-80,6,3);
    c.strokeStyle=stoneD;c.lineWidth=1;for(let q=0;q<6;q++){const y=h-60+q*9;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();for(let x=(q%2?12:6);x<40;x+=12){if(x>x0&&x<x1){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+9);c.stroke()}}}
    c.fillStyle='#24303c';c.fillRect(16,h-48,8,14);c.beginPath();c.arc(20,h-48,4,3.14,0);c.fill()});
  P('hull',(c,h,l,r)=>{   /* one long boat: the prow and stern only curve at the two ends */
    const body=(inset,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(inset?(l?0:2):0,h-34+(inset?1:0));c.lineTo(inset?(r?40:38):40,h-34+(inset?1:0));
      if(r)c.lineTo(40,h-6+(inset?-2:0));else c.lineTo(inset?33:34,h-(inset?8:4));
      c.quadraticCurveTo(20,h+(inset?-3:2),l?0:(inset?7:6),h-(inset?8:4));if(l)c.lineTo(0,h-34+(inset?1:0));c.closePath();c.fill()};
    body(false,woodD);body(true,wood);
    c.strokeStyle=woodD;c.lineWidth=1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(l?0:3+i,h-33+i*6);c.lineTo(r?40:37-i,h-33+i*6);c.stroke()}
    c.fillStyle=woodL;c.fillRect(0,h-38,40,6);c.fillStyle='#d9342b';c.fillRect(0,h-38,40,2);
    if(!l){c.fillStyle=woodD;c.beginPath();c.moveTo(0,h-38);c.lineTo(5,h-46);c.lineTo(9,h-38);c.closePath();c.fill()}   /* the prow post */
    if(!r){c.fillStyle=woodD;c.beginPath();c.moveTo(40,h-38);c.lineTo(35,h-46);c.lineTo(31,h-38);c.closePath();c.fill()}});
  P('mast',(c,h)=>{c.fillStyle=woodD;c.fillRect(17,h-92,6,90);c.fillStyle=wood;c.fillRect(17,h-92,4,90);c.fillStyle=woodL;c.fillRect(11,h-62,18,4);
    c.fillStyle='#d9342b';c.beginPath();c.moveTo(23,h-92);c.lineTo(38,h-86);c.lineTo(23,h-80);c.closePath();c.fill();c.strokeStyle='#e8d9a8';c.lineWidth=1.2;c.beginPath();c.moveTo(20,h-62);c.lineTo(3,h-4);c.moveTo(20,h-62);c.lineTo(37,h-4);c.stroke()});
  P('sail',(c,h,l,r)=>{   /* joined sails become one wide sheet on a long yard-pole */
    const xl=l?0:12,xr=r?40:36;
    if(!l){c.fillStyle=woodD;c.fillRect(8,h-92,4,90)}
    c.fillStyle='#f7f1e0';c.beginPath();c.moveTo(xl,h-86);c.lineTo(xr,h-86);if(!r)c.quadraticCurveTo(40,h-50,34,h-22);else c.lineTo(40,h-22);c.lineTo(xl,h-22);c.closePath();c.fill();
    c.strokeStyle='#d9cfae';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(xl,h-70+i*14);c.quadraticCurveTo((xl+xr)/2,h-66+i*14,xr+(r?0:1),h-70+i*14);c.stroke()}
    c.fillStyle=woodL;c.fillRect(l?0:8,h-90,(r?40:34)-(l?0:8),3);c.fillStyle=woodD;c.fillRect(l?0:8,h-22,(r?40:34)-(l?0:8),3);
    if(!l){c.fillStyle='#d9342b';c.fillRect(21,h-60,8,8)}});
  P('rune',(c,h)=>{c.fillStyle=stoneD;c.beginPath();c.moveTo(8,h-2);c.lineTo(10,h-50);c.quadraticCurveTo(20,h-62,30,h-50);c.lineTo(32,h-2);c.closePath();c.fill();
    c.fillStyle=stone;c.beginPath();c.moveTo(8,h-2);c.lineTo(10,h-50);c.quadraticCurveTo(18,h-60,26,h-52);c.lineTo(26,h-2);c.closePath();c.fill();
    c.strokeStyle='#e8d9a8';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(18,h-44);c.lineTo(18,h-14);c.moveTo(18,h-40);c.lineTo(27,h-33);c.moveTo(18,h-30);c.lineTo(27,h-23);c.moveTo(18,h-26);c.lineTo(11,h-19);c.stroke();c.lineCap='butt'});
  P('shield',(c,h,l,r)=>{const x0=l?0:2,x1=r?40:38;front(c,h,wood,woodL,woodD,x0,x1);
    const cols=['#d9342b','#f2e6c0','#2c6a72','#e0b83a'],k=((l?1:0)+(r?2:0))%cols.length;
    c.fillStyle=woodD;c.beginPath();c.arc(20,h-16,13,0,6.3);c.fill();c.fillStyle=cols[k];c.beginPath();c.arc(20,h-16,11.5,0,6.3);c.fill();
    c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(20,h-27.5);c.arc(20,h-16,11.5,-1.57,0);c.lineTo(20,h-16);c.closePath();c.fill();c.beginPath();c.moveTo(20,h-16);c.arc(20,h-16,11.5,1.57,3.14);c.closePath();c.fill();
    c.fillStyle='#b9bec6';c.beginPath();c.arc(20,h-16,4,0,6.3);c.fill();c.strokeStyle=woodD;c.lineWidth=1;c.beginPath();c.arc(20,h-16,4,0,6.3);c.stroke()});
  P('prow',(c,h)=>{c.fillStyle=woodD;c.beginPath();c.moveTo(10,h-2);c.lineTo(10,h-30);c.quadraticCurveTo(10,h-62,22,h-70);c.lineTo(30,h-66);c.lineTo(36,h-72);c.lineTo(38,h-64);c.quadraticCurveTo(34,h-54,26,h-54);c.quadraticCurveTo(22,h-44,22,h-30);c.lineTo(22,h-2);c.closePath();c.fill();
    c.fillStyle=wood;c.beginPath();c.moveTo(12,h-2);c.lineTo(12,h-30);c.quadraticCurveTo(12,h-58,22,h-66);c.lineTo(29,h-63);c.lineTo(33,h-66);c.quadraticCurveTo(30,h-56,24,h-56);c.quadraticCurveTo(19,h-44,19,h-30);c.lineTo(19,h-2);c.closePath();c.fill();
    c.fillStyle='#e8d9a8';c.beginPath();c.moveTo(24,h-72);c.lineTo(22,h-84);c.lineTo(28,h-72);c.closePath();c.fill();c.fillStyle='#e0b83a';c.beginPath();c.arc(26,h-64,2.1,0,6.3);c.fill();
    c.fillStyle='#d9342b';c.fillRect(10,h-14,12,3);c.fillRect(10,h-26,12,3)});
  P('mead',(c,h,l,r,u,d)=>{const dk='#5a4029',dkL='#7a5a38',dkD='#3c2a1a',T0=u?h-40:h-34,B0=d?h:h-6,T1=u?h-40:h-33,B1=d?h:h-8,a=(l||u)?0:8,b=(r||u)?40:32;
    c.fillStyle=dkD;c.beginPath();c.moveTo(0,B0);c.lineTo(a,T0);c.lineTo(b,T0);c.lineTo(40,B0);c.closePath();c.fill();
    c.fillStyle=dk;c.beginPath();c.moveTo(l?0:(d?0:3),B1);c.lineTo((l||u)?0:10,T1);c.lineTo((r||u)?40:30,T1);c.lineTo(r?40:(d?40:37),B1);c.closePath();c.fill();
    c.strokeStyle=dkD;c.lineWidth=1.2;for(let x=0;x<=40;x+=6){c.beginPath();c.moveTo(x,T1);c.lineTo(x,B1);c.stroke()}
    if(!u){c.fillStyle=dkL;c.fillRect(0,h-36,40,3);c.fillStyle='#e0b83a';c.fillRect(0,h-36,40,1.4)}
    if(!l&&!u){c.strokeStyle='#e8d9a8';c.lineWidth=2.4;c.beginPath();c.moveTo(10,h-34);c.lineTo(4,h-46);c.moveTo(10,h-34);c.lineTo(15,h-46);c.stroke()}
    if(!r&&!u){c.strokeStyle='#e8d9a8';c.lineWidth=2.4;c.beginPath();c.moveTo(30,h-34);c.lineTo(36,h-46);c.moveTo(30,h-34);c.lineTo(25,h-46);c.stroke()}});

  /* ---- furniture and rugs ---- */
  const fb=(c,h)=>{c.save();c.translate(0,h-40);YDR.floor(c,40,1,1,1,1);c.restore()};          /* the bit of floor it stands on */
  const sh=(c,h,cx,w)=>{c.fillStyle='rgba(30,20,10,.28)';c.beginPath();c.ellipse(cx,h-5,w,4,0,0,6.3);c.fill()};
  P('rug',(c,h,l,r,u,d)=>{fb(c,h);const x0=l?0:3,x1=r?40:37,y0=u?0:3,y1=d?40:37,red='#a8332b',cream='#e8d9a8',teal='#2c6a72';
    c.fillStyle=red;c.fillRect(x0,y0,x1-x0,y1-y0);c.fillStyle=cream;c.fillRect(l?0:6,u?0:6,(r?40:34)-(l?0:6),(d?40:34)-(u?0:6));
    c.fillStyle=teal;c.beginPath();c.moveTo(20,10);c.lineTo(30,20);c.lineTo(20,30);c.lineTo(10,20);c.closePath();c.fill();c.fillStyle=red;c.beginPath();c.moveTo(20,15);c.lineTo(25,20);c.lineTo(20,25);c.lineTo(15,20);c.closePath();c.fill();
    c.strokeStyle=cream;c.lineWidth=1.4;if(!l){for(let y=y0+2;y<y1;y+=4){c.beginPath();c.moveTo(x0,y);c.lineTo(x0-2,y);c.stroke()}}if(!r){for(let y=y0+2;y<y1;y+=4){c.beginPath();c.moveTo(x1,y);c.lineTo(x1+2,y);c.stroke()}}});
  P('bed',(c,h)=>{fb(c,h);sh(c,h,20,17);c.fillStyle=woodD;c.fillRect(4,h-48,32,26);c.fillStyle=wood;c.fillRect(4,h-48,32,22);c.fillStyle=woodL;c.fillRect(4,h-50,32,4);
    c.fillStyle=woodD;c.fillRect(4,h-26,32,20);c.fillStyle='#f4ecd8';c.fillRect(6,h-28,28,18);c.fillStyle='#fffaf0';c.beginPath();c.roundRect?c.roundRect(9,h-30,22,8,3):c.rect(9,h-30,22,8);c.fill();
    c.fillStyle='#2c6a72';c.fillRect(6,h-20,28,12);c.fillStyle='#e8d9a8';c.fillRect(6,h-17,28,2);c.fillStyle=woodD;c.fillRect(4,h-9,32,4);c.fillStyle=woodL;c.fillRect(4,h-9,32,2)});
  P('table',(c,h)=>{fb(c,h);sh(c,h,20,17);c.fillStyle=woodD;c.fillRect(5,h-26,5,22);c.fillRect(30,h-26,5,22);c.fillStyle=wood;c.fillRect(5,h-26,3.5,22);c.fillRect(30,h-26,3.5,22);
    c.fillStyle=woodD;c.fillRect(2,h-34,36,12);c.fillStyle=woodL;c.fillRect(2,h-34,36,8);c.strokeStyle=woodD;c.lineWidth=1;c.beginPath();c.moveTo(2,h-30);c.lineTo(38,h-30);c.stroke();
    c.fillStyle='#d9a0b0';c.fillRect(11,h-44,8,10);c.fillStyle='#b9bec6';c.fillRect(11,h-44,8,3);c.fillStyle='#f4e7c2';c.fillRect(24,h-38,9,5)});
  P('stool',(c,h)=>{fb(c,h);sh(c,h,20,12);c.strokeStyle=woodD;c.lineWidth=3;c.lineCap='round';[[13,h-20,11,h-5],[27,h-20,29,h-5],[20,h-18,20,h-4]].forEach(([a,b,d,e])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()});
    c.fillStyle=woodD;c.beginPath();c.ellipse(20,h-22,12,6,0,0,6.3);c.fill();c.fillStyle=woodL;c.beginPath();c.ellipse(20,h-24,12,5.5,0,0,6.3);c.fill();c.strokeStyle=woodD;c.lineWidth=1;c.beginPath();c.ellipse(20,h-24,7,3,0,0,6.3);c.stroke()});
  P('bench',(c,h)=>{fb(c,h);sh(c,h,20,18);c.fillStyle=woodD;c.fillRect(4,h-22,4,18);c.fillRect(32,h-22,4,18);c.fillStyle=wood;c.fillRect(4,h-22,3,18);c.fillRect(32,h-22,3,18);
    c.fillStyle=woodD;c.fillRect(0,h-26,40,10);c.fillStyle=woodL;c.fillRect(0,h-27,40,7);c.strokeStyle=woodD;c.lineWidth=1;c.beginPath();c.moveTo(0,h-22);c.lineTo(40,h-22);c.stroke();c.fillStyle=woodD;c.fillRect(0,h-17,40,2)});
  P('stairs',(c,h)=>{fb(c,h);sh(c,h,20,18);   /* a flight of steps climbing to the back, with a rail */
    for(let s=0;s<5;s++){const y=h-6-s*7,x0=6+s*1.5;c.fillStyle=woodD;c.fillRect(x0,y-5,28-s*3,8);c.fillStyle=s%2?woodL:wood;c.fillRect(x0,y-7,28-s*3,5)}
    c.fillStyle=woodD;c.fillRect(3,h-44,3,40);c.fillRect(34,h-44,3,40);c.fillStyle=woodL;c.fillRect(3,h-44,3,4);c.fillRect(34,h-44,3,4);
    c.fillStyle='#e8d9a8';c.beginPath();c.moveTo(14,h-40);c.lineTo(20,h-47);c.lineTo(26,h-40);c.closePath();c.fill()});
  P('chest',(c,h)=>{fb(c,h);sh(c,h,20,16);c.fillStyle=woodD;c.fillRect(5,h-24,30,19);c.fillStyle=wood;c.fillRect(5,h-24,30,15);
    c.fillStyle=woodD;c.beginPath();c.moveTo(5,h-24);c.quadraticCurveTo(20,h-44,35,h-24);c.closePath();c.fill();c.fillStyle=woodL;c.beginPath();c.moveTo(7,h-25);c.quadraticCurveTo(20,h-41,33,h-25);c.closePath();c.fill();
    c.fillStyle='#8a8f98';c.fillRect(10,h-35,3,30);c.fillRect(27,h-35,3,30);c.fillStyle='#e0b83a';c.fillRect(17,h-27,6,7);c.fillStyle=woodD;c.fillRect(19,h-24,2,3)});
  P('shelf',(c,h)=>{fb(c,h);sh(c,h,20,16);c.fillStyle=woodD;c.fillRect(4,h-74,32,70);c.fillStyle=wood;c.fillRect(4,h-74,32,66);c.fillStyle='#4a3020';c.fillRect(7,h-70,26,60);
    const cols=['#d9342b','#2c6a72','#e0b83a','#7a5a9a','#f2e6c0','#3d8a4a'];
    for(let r=0;r<3;r++){const y=h-70+r*20;let x=8;for(let b=0;b<6;b++){const w=3+((b*5+r*3)%3),t=11+((b*7+r*5)%6);c.fillStyle=cols[(b+r*2)%6];c.fillRect(x,y+18-t,w,t);x+=w+1}
      c.fillStyle=woodL;c.fillRect(5,y+18,30,3)}
    c.fillStyle=woodL;c.fillRect(2,h-78,36,5)});
  P('hearth',(c,h)=>{fb(c,h);sh(c,h,20,18);c.fillStyle=stoneD;c.fillRect(3,h-62,34,58);c.fillStyle=stone;c.fillRect(3,h-62,30,54);c.strokeStyle=stoneD;c.lineWidth=1;
    for(let q=0;q<6;q++){const y=h-60+q*9;c.beginPath();c.moveTo(3,y);c.lineTo(37,y);c.stroke();for(let x=(q%2?10:4);x<37;x+=12){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+9);c.stroke()}}
    c.fillStyle=stoneL;c.fillRect(1,h-68,38,8);c.fillStyle='#1d1612';c.beginPath();c.moveTo(9,h-5);c.lineTo(9,h-30);c.quadraticCurveTo(20,h-42,31,h-30);c.lineTo(31,h-5);c.closePath();c.fill();
    c.fillStyle='#e0702a';c.beginPath();c.moveTo(12,h-6);c.quadraticCurveTo(12,h-22,20,h-34);c.quadraticCurveTo(28,h-22,28,h-6);c.closePath();c.fill();c.fillStyle='#f6c445';c.beginPath();c.moveTo(16,h-6);c.quadraticCurveTo(16,h-18,20,h-25);c.quadraticCurveTo(24,h-18,24,h-6);c.closePath();c.fill();
    c.fillStyle='#7a5a38';c.fillRect(10,h-8,20,3)});
  P('lamp',(c,h)=>{fb(c,h);sh(c,h,20,10);c.fillStyle=woodD;c.beginPath();c.ellipse(20,h-6,8,3.5,0,0,6.3);c.fill();c.fillStyle=woodD;c.fillRect(18.5,h-52,3.4,46);c.fillStyle=wood;c.fillRect(18.5,h-52,2.4,46);
    c.fillStyle='rgba(255,214,90,.35)';c.beginPath();c.arc(20,h-60,15,0,6.3);c.fill();c.fillStyle=woodD;c.fillRect(11,h-70,18,4);c.fillRect(11,h-52,18,4);c.fillStyle='#ffe08a';c.fillRect(13,h-66,14,14);c.fillStyle='#fff6c9';c.fillRect(16,h-63,8,8);
    c.strokeStyle=woodD;c.lineWidth=1.6;c.beginPath();c.moveTo(20,h-66);c.lineTo(20,h-52);c.stroke();c.fillStyle=woodD;c.beginPath();c.moveTo(12,h-70);c.lineTo(20,h-76);c.lineTo(28,h-70);c.closePath();c.fill()});
  P('barrel',(c,h)=>{fb(c,h);sh(c,h,20,14);c.fillStyle=woodD;c.beginPath();c.moveTo(8,h-36);c.quadraticCurveTo(3,h-20,8,h-6);c.lineTo(32,h-6);c.quadraticCurveTo(37,h-20,32,h-36);c.closePath();c.fill();
    c.fillStyle=wood;c.beginPath();c.moveTo(9,h-36);c.quadraticCurveTo(5,h-20,9,h-8);c.lineTo(28,h-8);c.quadraticCurveTo(32,h-20,28,h-36);c.closePath();c.fill();
    c.strokeStyle=woodD;c.lineWidth=1;for(let x=14;x<32;x+=6){c.beginPath();c.moveTo(x,h-36);c.lineTo(x-1,h-7);c.stroke()}
    c.fillStyle='#8a8f98';c.fillRect(5,h-30,30,3);c.fillRect(4,h-14,32,3);c.fillStyle=woodL;c.beginPath();c.ellipse(20,h-37,12,4.5,0,0,6.3);c.fill();c.strokeStyle=woodD;c.beginPath();c.ellipse(20,h-37,12,4.5,0,0,6.3);c.stroke()});
  P('rack',(c,h)=>{fb(c,h);sh(c,h,20,16);c.fillStyle=woodD;c.fillRect(4,h-56,5,52);c.fillRect(31,h-56,5,52);c.fillStyle=wood;c.fillRect(4,h-56,3.5,52);c.fillRect(31,h-56,3.5,52);
    c.fillStyle=woodL;c.fillRect(2,h-40,36,4);c.fillRect(2,h-24,36,4);c.fillStyle=woodD;c.fillRect(2,h-37,36,1.4);
    c.strokeStyle='#8a5a30';c.lineWidth=2.2;[[14,h-6,14,h-58],[22,h-6,22,h-52]].forEach(([a,b,d,e])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()});
    c.fillStyle='#d3d8de';c.beginPath();c.moveTo(14,h-66);c.lineTo(11,h-56);c.lineTo(17,h-56);c.closePath();c.fill();c.beginPath();c.moveTo(22,h-60);c.lineTo(19,h-50);c.lineTo(25,h-50);c.closePath();c.fill();
    c.fillStyle='#d9342b';c.beginPath();c.arc(29,h-32,6,0,6.3);c.fill();c.fillStyle='#f2e6c0';c.beginPath();c.arc(29,h-32,2.4,0,6.3);c.fill();c.strokeStyle=woodD;c.lineWidth=1.2;c.beginPath();c.arc(29,h-32,6,0,6.3);c.stroke()});
  P('banner',(c,h)=>{fb(c,h);sh(c,h,20,9);c.fillStyle=woodD;c.fillRect(18.5,h-74,3.4,70);c.fillStyle=wood;c.fillRect(18.5,h-74,2.4,70);c.fillStyle=woodD;c.fillRect(5,h-76,30,4);c.fillStyle=woodL;c.fillRect(5,h-77,30,3);
    c.fillStyle='#e0b83a';c.beginPath();c.arc(5,h-74,2.6,0,6.3);c.fill();c.beginPath();c.arc(35,h-74,2.6,0,6.3);c.fill();
    c.fillStyle='#a8332b';c.beginPath();c.moveTo(8,h-72);c.lineTo(32,h-72);c.lineTo(32,h-34);c.lineTo(20,h-26);c.lineTo(8,h-34);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.14)';c.fillRect(8,h-72,6,40);c.strokeStyle='#e0b83a';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(20,h-64);c.lineTo(20,h-40);c.moveTo(20,h-60);c.lineTo(27,h-54);c.moveTo(20,h-52);c.lineTo(27,h-46);c.stroke()});
  /* the yard's own props */
  SPR.ydCrate=mk(50,54,c=>{shadowBlob(c,25,50,20,4,.3);c.fillStyle=woodD;c.fillRect(5,18,40,30);c.fillStyle=wood;c.fillRect(5,18,40,26);c.fillStyle=woodL;c.fillRect(5,12,40,9);c.strokeStyle=woodD;c.lineWidth=1.2;c.strokeRect(5,18,40,26);c.beginPath();c.moveTo(5,18);c.lineTo(45,44);c.moveTo(45,18);c.lineTo(5,44);c.stroke();
    c.fillStyle=stone;c.beginPath();c.arc(14,11,5,0,6.3);c.fill();c.fillStyle=thatch;c.fillRect(24,5,14,8);c.fillStyle='#e8d9a8';c.fillRect(32,2,8,10)});
  const drawSign=c=>{shadowBlob(c,25,72,16,3.5,.3);c.fillStyle=woodD;c.fillRect(22,26,6,46);c.fillStyle=wood;c.fillRect(22,26,4,46);c.fillStyle=woodL;c.fillRect(4,6,42,26);c.strokeStyle=woodD;c.lineWidth=2;c.strokeRect(4,6,42,26);
    c.fillStyle=woodD;c.fillRect(21,10,3,16);c.fillRect(14,10,17,6);c.fillStyle='#d9342b';c.fillRect(33,12,9,3)};
  SPR.ydSign=mk(50,76,drawSign);
  SPR.ydSignLit=mk(90,112,c=>{const g=c.createRadialGradient(45,50,4,45,50,44);g.addColorStop(0,'rgba(255,214,90,.75)');g.addColorStop(1,'rgba(255,214,90,0)');c.fillStyle=g;c.fillRect(0,0,90,112);c.save();c.translate(20,36);drawSign(c);c.restore()});
  SPR.ydBoard=mk(60,84,c=>{shadowBlob(c,30,80,22,4,.3);c.fillStyle=woodD;c.fillRect(10,34,5,46);c.fillRect(45,34,5,46);c.fillStyle=woodL;c.fillRect(4,4,52,42);c.strokeStyle=woodD;c.lineWidth=2.5;c.strokeRect(4,4,52,42);
    c.fillStyle='#bfe3f2';c.fillRect(10,10,18,14);c.fillRect(32,10,18,14);c.fillStyle='#f4e7c2';c.fillRect(10,28,18,14);c.fillStyle='#d9a0b0';c.fillRect(32,28,18,14);
    c.fillStyle=stoneD;c.fillRect(12,18,6,6);c.fillStyle=thatchD;c.beginPath();c.moveTo(34,24);c.lineTo(41,13);c.lineTo(48,24);c.closePath();c.fill();c.fillStyle='#e0b83a';c.beginPath();c.arc(44,36,5,0,6.3);c.fill()});
  SPR.ydPost=mk(24,50,c=>{shadowBlob(c,12,46,10,2.5,.25);c.fillStyle=woodD;c.fillRect(7,10,10,36);c.fillStyle=wood;c.fillRect(7,10,8,36);c.fillStyle=woodL;c.fillRect(5,6,14,6);c.fillStyle='#d9342b';c.fillRect(5,6,14,2)});
}
const ydIcon={};
function ydIconURL(id){ydSprites();return ydIcon[id]||(ydIcon[id]=SPR.yp[id].toDataURL())}
/* neighbours that join up: walls, doors and windows form one wall; fences join fences and gates; roofs, towers, hulls, sails and floors join their own kind */
const YD_WALLISH=['wallW','wallS','window','door','gate','shield'],YD_ROOFISH=['roof','mead'];
const ydJoin=(a,b)=>!!a&&!!b&&(a===b||(YD_WALLISH.includes(a)&&YD_WALLISH.includes(b))||(a==='fence'&&b==='gate')||(a==='gate'&&b==='fence')||(YD_ROOFISH.includes(a)&&YD_ROOFISH.includes(b)));
function ydMask(p,i,j,id,R){const f=R?(R[i+','+j]|0)&3:0;if(f&&!YD_FLAT.includes(id))return f<<4;const g=(x,y)=>ydJoin(id,p[x+','+y]);return (g(i-1,j)?1:0)|(g(i+1,j)?2:0)|((YD_FLAT.includes(id)||YD_ROOFISH.includes(id))?((g(i,j-1)?4:0)|(g(i,j+1)?8:0)):0)}
/* a piece that is turned: 1 right (seen edge-on), 2 back (mirrored, a little shaded), 3 left (edge-on the other way) */
function ydFaceSpr(id,f){const base=SPR.yp[id],h=YP_BY[id].h;
  return mk(40,h,c=>{
    if(f===2){c.save();c.translate(40,0);c.scale(-1,1);c.drawImage(base,0,0,40,h);c.restore();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(40,30,70,.22)';c.fillRect(0,0,40,h)}
    else{c.save();c.translate(20,0);c.scale(f===1?.56:-.56,1);c.translate(-20,0);c.drawImage(base,0,0,40,h);c.restore();c.globalCompositeOperation='source-atop';c.fillStyle=f===1?'rgba(0,0,0,.16)':'rgba(255,255,255,.1)';c.fillRect(0,0,40,h)}})}
function ydSpr(id,m){ydSprites();if(!m)return SPR.yp[id];const k=id+':'+m;return SPR.ypv[k]||(SPR.ypv[k]=(m&48)?ydFaceSpr(id,(m>>4)&3):mk(40,YP_BY[id].h,c=>YDR[id](c,YP_BY[id].h,!!(m&1),!!(m&2),!!(m&4),!!(m&8))))}

/* ---------- state ---------- */
function yd(){const y=S.yard=S.yard||{};y.stock=y.stock||Object.assign({},YD_START);y.p=y.p||{};y.crate=y.crate||'';y.name=y.name||'';y.town=y.town||[];y.rot=y.rot||{};
  ydMig(y);y.town.forEach(ydMig);
  if(y.size===undefined)y.size=Object.keys(y.p).length||Object.keys(y.rf||{}).length?'hall':'';   /* a build made before v2.9.0 is a great hall */
  return y}
/* ---------- floors and the roof layer: ground floor is p/rot; floors 2 and 3 are up[0], up[1]; the roof is its own layer rf ---------- */
const YD_FLOORS=3,YD_STOREY=44;   /* one storey is 36 units tall when seen from outside */
const ydUp=h=>{if(!h.up)h.up=[];while(h.up.length<YD_FLOORS-1)h.up.push({p:{},rot:{}});h.up.forEach((u,i)=>{if(!u)h.up[i]={p:{},rot:{}};else{u.p=u.p||{};u.rot=u.rot||{}}});return h.up};
const ydLayP=(h,n)=>n===0?(h.p=h.p||{}):n==='r'?(h.rf=h.rf||{}):ydUp(h)[n-1].p;
const ydLayR=(h,n)=>n===0?(h.rot=h.rot||{}):n==='r'?{}:ydUp(h)[n-1].rot;
const ydLayers=h=>{const o=[{n:0,p:h.p||{},rot:h.rot||{}}];(h.up||[]).forEach((u,i)=>{if(u&&u.p&&Object.keys(u.p).length)o.push({n:i+1,p:u.p,rot:u.rot||{}})});if(h.rf&&Object.keys(h.rf).length)o.push({n:'r',p:h.rf,rot:{}});return o};
const ydAllIds=h=>{const a=[];ydLayers(h).forEach(L=>Object.keys(L.p).forEach(k=>{if(YP_BY[L.p[k]])a.push(L.p[k])}));return a};
const ydCount=h=>ydAllIds(h).length;
const ydTop=h=>{let t=0;(h.up||[]).forEach((u,i)=>{if(u&&u.p&&Object.keys(u.p).length)t=i+1});return t};
const ydRefund=(y,h)=>ydAllIds(h).forEach(id=>{const c=ydCost(id);YD_MATS.forEach(([m])=>{y.stock[m]=(y.stock[m]||0)+((c&&c[m])||0)})});
const ydCloneH=h=>({p:Object.assign({},h.p||{}),rot:Object.assign({},h.rot||{}),up:(h.up||[]).map(u=>u?{p:Object.assign({},u.p||{}),rot:Object.assign({},u.rot||{})}:{p:{},rot:{}}),rf:Object.assign({},h.rf||{})});
/* roofs used to sit in the ground floor; they now live in the roof layer */
function ydMig(h){if(!h||!h.p)return;let moved=false;Object.keys(h.p).forEach(k=>{if(YD_ROOFISH.includes(h.p[k])){h.rf=h.rf||{};h.rf[k]=h.p[k];delete h.p[k];if(h.rot)delete h.rot[k];moved=true}});return moved}
const ydCost=id=>(YP_BY[id]||{cost:{}}).cost;
const ydCan=(stock,add,rem)=>{for(const [m] of YD_MATS){const net=(stock[m]||0)-((add&&add[m])||0)+((rem&&rem[m])||0);if(net<0)return false}return true};
const ydCounters=(n,e)=>n<=0?'0':(n<=10?e.repeat(n):n+' '+e);

/* ---------- the island ---------- */
const BUILDER=Object.assign({id:'yard',name:"Builder's Yard",days:0,secure:0,blurb:'A flat island with a building plot, a crate of materials and a gallery of what the family has built. Finished buildings go to Your Town.',
 welcome:"Welcome to the Builder's Yard! Tap the crate to trade embers for materials, then tap the Build sign to design a house, a boat or a fort. When it is finished, raise it and place it in Your Town. The gallery board shows what your brother or sister has built. Nothing you build here can get in the way of anything.",
 },mkIsle({id:'yard',W:48,H:34,cx:24,cy:17,rx:22,ry:15,seed:31,wob:.12,pal:PAL_HOME,
  rocks:[[5,9,2.2],[43,28,2.2]],ponds:[[38.5,28,2.4,1.5]],
  segs:[[24,30,24,22.6,1],[24,22.6,15,22.8,.8],[24,22.6,33,22.8,.8]],plaza:[24,22.8,2.8,1.8]}),
 {spawn:[24,26],clear:[[11,5.5,37.5,20],[12,19.5,36.5,25],[18,24,30,29]],stones:[],
  build(){yardBuild()}});
ISLES.splice(1,0,BUILDER);

const YD_SPOTS={crate:[16.8,22.8],sign:[24,21.4],board:[31.2,22.8]};
/* put a set of pieces into the world: ox,oy is where the plot's top-left cell lands */
function ydWorldPieces(p,ox,oy,R){
  const roofs={};
  Object.keys(p).forEach(k=>{const [px,py]=k.split(',').map(Number),id=p[k],def=YP_BY[id];if(!def)return;const wx=ox+px,wy=oy+py;
    const spr=ydSpr(id,ydMask(p,px,py,id,R));
    if(YD_FLAT.includes(id))addObj(spr,wx,wy,0,0,{});
    else{const it=addObj(spr,wx+.5,wy+1,20,def.h-1,def.light?{glow:[20,id==='hearth'?def.h-22:def.h-62],glowR:id==='hearth'?58:46,glowCol:'255,190,90'}:{});if(YD_ROOFISH.includes(id)){it.roof=1;it.rc=[wx,wy];roofs[px+','+py]=it}}
    if(def.solid&&!YD_ROOFISH.includes(id))block([[wx,wy]],null,null)});   /* roofs are walked under */
  /* roofs that touch fade together as one roof when someone walks under them */
  const seen=new Set();Object.keys(roofs).forEach(k=>{if(seen.has(k))return;const g={a:1,items:[]},q=[k];seen.add(k);
    while(q.length){const c=q.pop(),[i,j]=c.split(',').map(Number);roofs[c].rg=g;g.items.push(roofs[c]);
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const n=(i+a)+','+(j+b);if(roofs[n]&&!seen.has(n)){seen.add(n);q.push(n)}})}
    ROOFG.push(g)})}
function yardBuild(){
  ydSprites();const y=yd(),d=ydDim(y.size||'hall'),ox=ydOx(d),oy=ydOy(d);
  [[ox-1,oy-1],[ox+d.c,oy-1],[ox-1,oy+d.r],[ox+d.c,oy+d.r]].forEach(([i,j])=>{addObj(SPR.ydPost,i+.5,j+.95,12,46,{});block([[i,j]],null,null)});
  const prop=(spr,x,yy,ax,ay,act,note)=>{addObj(spr,x,yy,ax,ay,{});const i=Math.floor(x),j=Math.floor(yy-.3);block([[i,j]],note||null,act);hitArea(i,j,[[0,-1],[0,1],[-1,0],[1,0],[-1,1],[1,1],[-1,-1],[1,-1]])};
  prop(SPR.ydCrate,YD_SPOTS.crate[0],YD_SPOTS.crate[1],25,50,'yard:crate');
  const lit=typeof Trial!=='undefined'&&Trial.enabled()&&Trial.gateOK();
  if(lit)prop(SPR.ydSignLit,YD_SPOTS.sign[0],YD_SPOTS.sign[1],45,108,'yard:build');else prop(SPR.ydSign,YD_SPOTS.sign[0],YD_SPOTS.sign[1],25,72,'yard:build');
  prop(SPR.ydBoard,YD_SPOTS.board[0],YD_SPOTS.board[1],30,80,'yard:gallery');
  ydWorldPieces(y.p,ox,oy,y.rot)}

/* ---------- acts: crate, build sign, gallery board, and (town.js) the town ---------- */
function yardAct(a){
  if(a==='exit')return ydExitAsk();
  if(a==='up')return ydFloorGo(1);
  if(a==='down')return ydFloorGo(-1);
  if(a==='use')return twUseSay();
  if(a==='res')return twResSay();
  if(typeof Trial!=='undefined'&&!Trial.gateOK()){vsay("The Builder's Yard opens after today's Trial Hall. One short session at the school house, then you can build.",[{label:'Trial Hall',fn:()=>Trial.start()},{label:'Not now'}]);return}
  if(a==='crate')return ydCrateTap();
  if(a==='build')return ydBuildTap();
  if(a==='gallery')return ydGallery();
  if(a==='book')return townBook();
  if(a==='edit')return ydEditAsk();
  if(a.startsWith('enter:'))return ydEnter(+a.slice(6));
}
function ydBuildTap(){const y=yd();if(!ltOK()){ltOut(true);return}if(y.size||Object.keys(y.p).length)return ydOpen('plot');ydSizeChoice()}
function ydSizeChoice(){
  const y=yd(),n=y.town.length;
  openSheet(`<div class="row spread"><h2>What will you build?</h2><button class="btn btn-ghost btn-sm" data-yd="gclose">${ic('close',18)} Close</button></div>
    <p class="sub">You are a <b>${ydRank(n)}</b>. ${n?`Your town has ${n} building${n===1?'':'s'}.`:'Your first building will start your town.'} Pick a size. You can build any of them.</p>
    <div class="shop">${Object.entries(YD_SIZES).map(([k,d])=>`<div class="card"><b>${d.n}</b><small>${d.c} by ${d.r} squares. ${d.t}</small><button class="btn btn-ember" data-yd="size" data-k="${k}">Build a ${d.n.toLowerCase()}</button></div>`).join('')}</div>`,{wide:true})}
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
  setTimeout(()=>{ydIntro.t=0;const d=document.getElementById('vdlg');if(d&&!d.hidden)return;y.intro=true;saveState();vsay("New on the Map: the Builder's Yard! Fly there to buy materials with your embers and design your own houses, boats and forts. When one is finished, raise it and place it in Your Town. You and your brother or sister can show each other what you build.")},6500)}

/* ---------- the editor (the plot, or a building already standing in Your Town) ---------- */
let YE=null;   /* {sel, undo:[], stroke:null, name, msg, down, tgt:'plot'|index in town, pop} */
const ydRec=()=>YE&&YE.tgt!=='plot'?yd().town[YE.tgt]:null;
const ydHost=()=>ydRec()||yd();
const ydFl=()=>(YE&&YE.fl!==undefined)?YE.fl:0;
const ydP=()=>ydLayP(ydHost(),ydFl());
const ydR=()=>ydLayR(ydHost(),ydFl());
const YD_FACES=['Front','Right','Back','Left'];
const ydCD=()=>{const r=ydRec();if(r)return {c:r.c,r:r.r};const d=ydDim(yd().size||'hall');return {c:d.c,r:d.r}};
const ydTL=c=>c>=20?48:c>=10?60:72;   /* canvas pixels per square: bigger squares for smaller plots */
/* the pieces, back to front. dx,dy: top-left pixel of cell (i0,j0). pop: {i,j,k} settles a piece just placed */
function ydPieces(ctx,p,tile,dx,dy,i0,j0,pop,R){
  const f=tile/40;
  Object.keys(p).map(k=>k.split(',').map(Number).concat(p[k])).filter(a=>YP_BY[a[2]]).sort((a,b)=>ydLayer(a[2])-ydLayer(b[2])||a[1]-b[1]||a[0]-b[0])
   .forEach(([i,j,id])=>{const spr=ydSpr(id,ydMask(p,i,j,id,R)),h=YP_BY[id].h,x=dx+(i-i0)*tile,y=dy+(j-j0+1)*tile;
    const pp=pop&&pop.i===i&&pop.j===j;
    if(pp){ctx.save();ctx.translate(x+tile/2,y);ctx.scale(1+.18*pop.k,1-.14*pop.k);ctx.translate(-tile/2,0)}
    if(YD_FLAT.includes(id))ctx.drawImage(spr,pp?0:x,pp?-tile:y-tile,tile,tile);
    else ctx.drawImage(spr,pp?0:x,pp?-h*f:y-h*f,40*f,h*f);
    if(pp)ctx.restore()})}
/* a whole building seen from outside: each floor stands one storey higher than the one below, and the roof layer sits on top */
function ydPiecesH(ctx,h,tile,dx,dy,i0,j0){
  const f=tile/40,S=YD_STOREY*f,top=ydTop(h),items=[];
  ydLayers(h).forEach(L=>{Object.keys(L.p).forEach(k=>{const id=L.p[k];if(!YP_BY[id])return;const [i,j]=k.split(',').map(Number);items.push({i,j,id,L,lift:(L.n==='r'?top+1:L.n)})})});
  items.sort((a,b)=>a.j-b.j||a.lift-b.lift||(YD_FLAT.includes(a.id)?0:1)-(YD_FLAT.includes(b.id)?0:1)||ydLayer(a.id)-ydLayer(b.id)||a.i-b.i);
  items.forEach(({i,j,id,L,lift})=>{const spr=ydSpr(id,ydMask(L.p,i,j,id,L.rot)),hh=YP_BY[id].h,x=dx+(i-i0)*tile,y=dy+(j-j0+1)*tile-lift*S;
    if(YD_FLAT.includes(id))ctx.drawImage(spr,x,y-tile,tile,tile);else ctx.drawImage(spr,x,y-hh*f,40*f,hh*f)})}
function ydDraw(ctx,p,tile,grid,cols,rows,pop,R,under){
  ydSprites();cols=cols||YD.cols;rows=rows||YD.rows;const W_=cols*tile,Hh=rows*tile;ctx.clearRect(0,0,W_,Hh);
  if(grid){ctx.fillStyle='#8fbf5a';ctx.fillRect(0,0,W_,Hh);ctx.fillStyle='rgba(255,255,255,.07)';for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if((i+j)%2)ctx.fillRect(i*tile,j*tile,tile,tile);
    ctx.strokeStyle='rgba(60,90,30,.35)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<=cols;i++){ctx.moveTo(i*tile+.5,0);ctx.lineTo(i*tile+.5,Hh)}for(let j=0;j<=rows;j++){ctx.moveTo(0,j*tile+.5);ctx.lineTo(W_,j*tile+.5)}ctx.stroke()}
  if(under){ctx.save();ctx.globalAlpha=under.a||.3;ydPieces(ctx,under.p,tile,0,0,0,0,null,under.rot);ctx.restore()}
  ydPieces(ctx,p,tile,0,0,0,0,pop,R)}
function ydRedraw(){const cv=document.getElementById('ydcv');if(!cv||!YE)return;const d=ydCD(),H=ydHost(),fl=ydFl();
  let under=null;if(fl==='r'){const tp=ydTop(H);under={p:ydLayP(H,tp),rot:ydLayR(H,tp),a:.7}}else if(fl>0)under={p:ydLayP(H,fl-1),rot:ydLayR(H,fl-1),a:.3};
  ydDraw(cv.getContext('2d'),ydP(),ydTL(d.c),true,d.c,d.r,YE.pop,ydR(),under)}
/* the floor tabs and the tray that goes with each */
const YD_TABS=[[0,'Ground floor'],[1,'Floor 2'],[2,'Floor 3'],['r','Roof']];
function ydTabsRefresh(){
  if(!YE)return;const fl=ydFl();
  document.querySelectorAll('[data-yd="fl"]').forEach(b=>b.classList.toggle('sel',String(b.dataset.f)===String(fl)));
  document.querySelectorAll('.yd-p').forEach(b=>{const id=b.dataset.id;let show=true;
    if(fl==='r')show=YD_ROOFISH.includes(id)||id==='erase';
    else{if(YD_ROOFISH.includes(id))show=false;if(id==='stairs'&&fl>=YD_FLOORS-1)show=false}
    b.style.display=show?'':'none'});
  document.querySelectorAll('.yd-sec').forEach(s=>{s.style.display=fl==='r'?'none':''});
  const sb_=document.querySelector('.yd-p[data-id="'+YE.sel+'"]');
  if(!sb_||sb_.style.display==='none'){YE.sel=fl==='r'?'roof':'wallW'}
  document.querySelectorAll('.yd-p').forEach(b=>b.classList.toggle('sel',YE.sel===b.dataset.id))}
const ydTabMsg=fl=>fl==='r'?'The roof layer. Roof pieces go over your building. You see them from outside, and they fade when you walk under them. Nothing here changes your floors.':fl===0?'The ground floor.':`Floor ${fl+1}. A piece needs a wall or floor on the floor below. Put <b>Stairs</b> on the floor below to climb up here.`;
function ydPopLoop(){
  if(!YE||!YE.pop)return;const a=(performance.now()-YE.pop.t0)/1000;
  if(a>=.2){YE.pop=null;ydRedraw();return}
  YE.pop.k=1-a/.2;ydRedraw();requestAnimationFrame(ydPopLoop)}
function ydMsg(t){if(!YE)return;YE.msg=t;const e=document.getElementById('ydmsg');if(e)e.innerHTML=t||''}
function ydStockHtml(){const s=yd().stock;return YD_MATS.map(([m,nm,em])=>`<span class="yd-m" title="${nm}">${em} <b>${s[m]||0}</b></span>`).join('')}
function ydRefreshBits(){const s=document.getElementById('ydstock');if(s)s.innerHTML=ydStockHtml();ydRedraw();
  const u=document.getElementById('ydundo');if(u)u.disabled=!YE||!YE.undo.length;
  document.querySelectorAll('.yd-p').forEach(b=>{const id=b.dataset.id;b.classList.toggle('sel',YE&&YE.sel===id);const c=ydCost(id);if(id!=='erase')b.classList.toggle('yd-no',!ydCan(yd().stock,c))})}
function ydOpen(tgt){
  if(!ltOK()){ltOut(true);return}
  LT.lock=false;const y=yd();tgt=(tgt===undefined||tgt===null||typeof tgt==='object')?'plot':tgt;const rec=tgt==='plot'?null:y.town[tgt];if(tgt!=='plot'&&!rec)return;
  YE={sel:'wallW',fl:(typeof Z!=='undefined'&&Z&&Z.room&&tgt!=='plot'&&Z.fl)||0,face:0,undo:[],stroke:null,name:(rec?rec.n:y.name)||'',msg:'',down:false,tgt,pop:null};
  const dm=ydCD(),TL=ydTL(dm.c),wpct=Math.min(100,Math.round(dm.c/16*100));
  const earned=y.earned||[],noTrial=!(typeof Trial!=='undefined'&&Trial.enabled()),tray=YP.filter(p=>!p.earn||noTrial||earned.includes(p.id)).map((p,n,arr)=>(p.fl&&n&&!arr[n-1].fl?'<div class="yd-sec">Inside: rugs and furniture</div>':'')+`<button class="yd-p" data-yd="sel" data-id="${p.id}"><img src="${ydIconURL(p.id)}" alt=""><span class="yd-n">${p.name}</span><span class="yd-c">${YD_MATS.filter(([m])=>p.cost[m]).map(([m,nm,em])=>p.cost[m]+em).join(' ')}</span></button>`).join('')
    +`<button class="yd-p" data-yd="sel" data-id="turn"><span class="yd-x">⟳</span><span class="yd-n">Turn</span><span class="yd-c">tap a piece</span></button>`
    +`<button class="yd-p" data-yd="sel" data-id="erase"><span class="yd-x">↩</span><span class="yd-n">Take down</span><span class="yd-c">gives it back</span></button>`;
  const chips=YD_NAMES.map(n=>`<button class="btn btn-sm yd-chip${YE.name===n?' sel':''}" data-yd="name" data-n="${n}">${n}</button>`).join('');
  const sz=rec?ydDim(rec.s):ydDim(y.size||'hall'),empty=!rec&&!Object.keys(y.p).length;
  openSheet(`<div class="row spread"><h2>${rec?'Change '+esc(rec.n):'Build a '+sz.n.toLowerCase()}</h2><button class="btn btn-ghost btn-sm" data-yd="close">${ic('close',18)} Done</button></div>
    ${(!rec&&typeof Trial!=='undefined')?`<div class="yd-msg" style="min-height:0;margin:0 0 6px"><b>Today's commission:</b> ${esc(Trial.commission(0).t)}</div>`:''}
    <div id="ydstock" class="yd-stock">${ydStockHtml()}</div>
    <div class="yd-tabs" id="ydtabs">${YD_TABS.map(([f,n])=>`<button class="btn btn-sm yd-chip${f===0?' sel':''}" data-yd="fl" data-f="${f}">${n}</button>`).join('')}</div>
    <canvas id="ydcv" width="${dm.c*TL}" height="${dm.r*TL}" style="width:${wpct}%;margin:6px auto" aria-label="Your building plot"></canvas>
    <div id="ydmsg" class="yd-msg">${rec?'Change your building. Pick a piece, then tap or drag on the plan.':'Pick a piece, then tap or drag on the plot. Tap <b>Take down</b> to put a piece back in your stock. <b>Tip:</b> put a <b>Door</b> in a wall so you can walk in.'}</div>
    <div class="yd-tray">${tray}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><button class="btn btn-sm" id="ydundo" data-yd="undo" disabled>Undo</button><button class="btn btn-sm" id="ydface" data-yd="face" title="Which way the next piece faces">Faces: Front</button><button class="btn btn-sm btn-ghost" data-yd="clear">Put everything back</button>${empty?'<button class="btn btn-sm btn-ghost" data-yd="resize">A different size</button>':''}</div>
    <p class="note" style="margin:6px 0 2px"><b>Name your build</b></p><div class="yd-chips">${chips}</div>
    <div style="margin:6px 0"><input id="ydname" class="yd-in" maxlength="18" placeholder="or type your own name" value="${esc(YE.name&&!YD_NAMES.includes(YE.name)?YE.name:'')}" aria-label="Name your build"></div>
    <div class="row" style="margin-top:8px;gap:10px;flex-wrap:wrap">${rec?'':'<button class="btn btn-ember" data-yd="raise">Raise it in Your Town</button>'}<button class="btn" data-yd="show">Show my build to the family</button></div>`,{wide:true});
  ydRefreshBits();ydTabsRefresh();
  const cv=document.getElementById('ydcv'),inp=document.getElementById('ydname');
  if(inp)inp.addEventListener('input',()=>{if(!YE)return;YE.name=inp.value.trim();const r=ydRec();if(r)r.n=YE.name||r.n;else y.name=YE.name;document.querySelectorAll('.yd-chip').forEach(b=>b.classList.toggle('sel',b.dataset.n===YE.name));saveState()});
  const cell=e=>{const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*dm.c),yy=Math.floor((e.clientY-r.top)/r.height*dm.r);return(x>=0&&x<dm.c&&yy>=0&&yy<dm.r)?[x,yy]:null};
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{if(!YE)return;e.preventDefault();YE.down=true;YE.stroke=[];YE.last='';try{cv.setPointerCapture(e.pointerId)}catch(_){}const c=cell(e);if(c)ydApply(c)});
  cv.addEventListener('pointermove',e=>{if(!YE||!YE.down)return;const c=cell(e);if(c)ydApply(c)});
  const end=()=>{if(!YE)return;YE.down=false;if(YE.stroke&&YE.stroke.length){YE.undo.push(YE.stroke);if(YE.undo.length>30)YE.undo.shift()}YE.stroke=null;saveState();ydRefreshBits()};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
}
function ydApply(c){
  if(!ltOK()){ltOut(false);return}
  const y=yd(),P_=ydP(),k=c[0]+','+c[1];if(YE.last===k)return;YE.last=k;
  const R_=ydR(),old=P_[k]||null,sel=YE.sel,ro=R_[k]|0;
  if(sel==='turn'){if(!old||YD_FLAT.includes(old)){return}const rn=(ro+1)%4;if(rn)R_[k]=rn;else delete R_[k];YE.stroke.push({fl:ydFl(),k,old,nw:old,ro,rn});
    try{Audio_.fx('tap')}catch(_){}ydMsg(`${YP_BY[old].name} now faces ${YD_FACES[rn].toLowerCase()}.`);YE.pop={i:c[0],j:c[1],k:1,t0:performance.now()};ydPopLoop();return}
  const nw=sel==='erase'?null:sel,rn0=nw&&!YD_FLAT.includes(nw)?(YE.face|0):0;
  if(old===nw){if(!nw||ro===rn0)return;if(rn0)R_[k]=rn0;else delete R_[k];YE.stroke.push({fl:ydFl(),k,old,nw,ro,rn:rn0});try{Audio_.fx('tap')}catch(_){}YE.pop={i:c[0],j:c[1],k:1,t0:performance.now()};ydPopLoop();return}
  {const fl=ydFl(),H=ydHost(),has=(n,kk)=>!!ydLayP(H,n)[kk];
    if(sel==='turn'&&fl==='r')return;
    if(nw&&fl==='r'){
      if(!YD_ROOFISH.includes(nw)){ydMsg('Only roof pieces go on the roof layer. Tap a floor tab to build the floors.');return}
      const near=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>[0,1,2].some(n=>has(n,(c[0]+a)+','+(c[1]+b))));
      if(!near){ydMsg('A roof goes over your building. Put it over, or right next to, a wall or a floor.');return}}
    else if(nw&&YD_ROOFISH.includes(nw)){ydMsg('Roofs go on the <b>Roof</b> tab, on top of your floors. Tap Roof above the plan.');return}
    if(nw&&fl!=='r'&&fl>0){
      const below=ydLayP(H,fl-1)[k];
      if(!below){ydMsg(`Floor ${fl+1} needs a wall or floor under it. Build that square on floor ${fl} first.`);return}
      if(below==='stairs'){ydMsg('The stairs come up through this square, so keep it clear.');return}}
    if(nw==='stairs'){
      if(fl==='r'||fl>=YD_FLOORS-1){ydMsg('These stairs would go up into the roof. The top floor has no stairs.');return}
      if(has(fl+1,k)){ydMsg('There is a piece in the square above. Take it down first, so the stairs have room.');return}}
    if(old&&!nw&&fl!=='r'&&fl<YD_FLOORS-1&&has(fl+1,k)){ydMsg(`There is a piece on floor ${fl+2} above this square. Take that down first.`);return}
  }
  const addC=nw?ydCost(nw):null,remC=old?ydCost(old):null;
  if(!ydCan(y.stock,addC,remC)){
    const def=YP_BY[nw],lack=YD_MATS.filter(([m])=>(y.stock[m]||0)-(def.cost[m]||0)+((remC&&remC[m])||0)<0)[0];
    const need=def.cost[lack[0]],have=y.stock[lack[0]]||0;
    ydMsg(`A ${def.name.toLowerCase()} needs ${need} ${lack[1]} ${lack[2]}. You have ${have}. You need ${need-have} more.<br>${ydCounters(need,lack[2])} needed, ${ydCounters(have,lack[2])} in stock<br>Buy more at the crate with embers.`);return}
  YD_MATS.forEach(([m])=>{y.stock[m]=(y.stock[m]||0)-((addC&&addC[m])||0)+((remC&&remC[m])||0)});
  if(nw)P_[k]=nw;else delete P_[k];
  if(rn0)R_[k]=rn0;else delete R_[k];
  YE.stroke.push({fl:ydFl(),k,old,nw,ro,rn:rn0});
  const now=performance.now();if(!YE.snd||now-YE.snd>55){YE.snd=now;try{Audio_.fx(nw?'tap':'pop')}catch(_){}}
  ydMsg('');const s=document.getElementById('ydstock');if(s)s.innerHTML=ydStockHtml();if(nw==='stairs')ydMsg('Stairs placed. On the floor above, build a floor next to this square so there is room to walk.');
  if(nw){YE.pop={i:c[0],j:c[1],k:1,t0:now};ydPopLoop()}else{YE.pop=null;ydRedraw()}}
function ydUndo(){
  if(!YE||!YE.undo.length)return;const y=yd(),H=ydHost(),st=YE.undo.pop();
  for(let i=st.length-1;i>=0;i--){const a=st[i],addC=a.old?ydCost(a.old):null,remC=a.nw?ydCost(a.nw):null;
    YD_MATS.forEach(([m])=>{y.stock[m]=(y.stock[m]||0)-((addC&&addC[m])||0)+((remC&&remC[m])||0)});
    const P_=ydLayP(H,a.fl||0);if(a.old)P_[a.k]=a.old;else delete P_[a.k];{const R_=ydLayR(H,a.fl||0);if(a.ro)R_[a.k]=a.ro;else delete R_[a.k]}}
  saveState();ydMsg('Undone.');ydRefreshBits()}
function ydClear(){
  const n=ydCount(ydHost());if(!n){ydMsg('The plot is already empty.');return}
  openSheet(`<div class="center" style="padding:10px"><h2>Put everything back?</h2><p class="sub">All ${n} pieces go back into your stock, and nothing is lost. You can build again straight away.</p>
    <div class="row" style="justify-content:center;gap:10px"><button class="btn btn-ember" data-yd="clear-yes">Put it all back</button><button class="btn btn-ghost" data-yd="clear-no">Keep building</button></div></div>`)}
function ydClearYes(){
  const y=yd(),H=ydHost(),tgt=YE?YE.tgt:'plot';ydRefund(y,H);H.p={};H.rot={};H.up=null;H.rf={};saveState();ydOpen(tgt);ydMsg('Everything is back in your stock.')}
function ydClose(){
  const tgt=YE?YE.tgt:'plot';YE=null;closeSheet();
  if(tgt!=='plot'){ydReenter();return}
  Village.refresh&&Village.refresh();const y=yd();
  const [wx,wy]=nearestWalkable(YD_SPOTS.sign[0],YD_SPOTS.sign[1]+1.4);P.x=wx;P.y=wy;Dg.x=wx-1;Dg.y=wy;Dg.trail=[];cam.init=false;VS.pos={x:P.x,y:P.y,dir:P.dir};saveState()}

/* ---------- raise it: check the plan, then place it in Your Town (town.js) ---------- */
function ydRaise(){
  const y=yd(),p=y.p,keys=Object.keys(p);
  if(ydCount(y)<6){ydMsg('Build a bit more first. A building needs at least 6 pieces.');return}
  if(!keys.some(k=>p[k]==='door')){ydMsg('Your building needs a <b>door</b> so you can walk in. Pick the Door piece and put it in a wall.');return}
  if(y.town.length>=twCap()){const nl=twNextLand();ydMsg(`Your land has room for ${twCap()} buildings.${nl?` It grows after ${nl.more} more day${nl.more===1?'':'s'} of practice.`:''} You can also take one down in the Town Book to make room.`);return}
  y.name=(YE&&YE.name)||y.name||ydDim(y.size).n;saveState();
  YE=null;closeSheet();townBegin()}

/* ---------- sharing and the Gallery ---------- */
const YD_STICKERS=['⭐','❤️','👏','🐉'];
const ydWho=(f,k)=>(f.names&&f.names[k])||'Someone';
function ydShow(){
  const y=yd(),H=ydHost(),P_=H.p,n=ydCount(H),rec=ydRec(),dm=ydCD();
  if(!n){ydMsg('Build something first, then show it to the family.');return}
  const f=Fam.get();f.builds=f.builds||{};const old=f.builds[SAVE_KEY]||{};
  f.names[SAVE_KEY]=f.names[SAVE_KEY]||(S.hero&&S.hero.name)||'Someone';
  f.builds[SAVE_KEY]={n:(YE&&YE.name)||(rec?rec.n:y.name)||'My build',p:Object.assign({},P_),rot:Object.assign({},H.rot||{}),up:ydCloneH(H).up,rf:Object.assign({},H.rf||{}),c:dm.c,r:dm.r,ts:today(),react:old.react||{}};
  Fam.put(f);if(!rec)y.name=(YE&&YE.name)||y.name;y.shown=today();saveState();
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
  document.querySelectorAll('.yd-th').forEach(cv=>{const e=b[cv.dataset.k];if(!e)return;const c=e.c||24,r=e.r||12,tl=Math.max(8,Math.floor(Math.min(320/c,160/r)));cv.width=c*tl;cv.height=r*tl;cv.style.width=Math.max(40,Math.round(c/24*100))+'%';ydDraw(cv.getContext('2d'),e.p,tl,true,c,r,null,e.rot)});
}
function ydReact(k,s){const f=Fam.get();if(!f.builds||!f.builds[k])return;const r=f.builds[k].react=f.builds[k].react||{};r[SAVE_KEY]=r[SAVE_KEY]===s?'':s;Fam.put(f);ydGallery()}
function ydCopy(k){
  const f=Fam.get(),e=f.builds&&f.builds[k];if(!e)return;const y=yd();
  const need={},have=Object.assign({},y.stock);
  YD_MATS.forEach(([m])=>{need[m]=0});
  ydAllIds(e).forEach(id=>{const c=ydCost(id);YD_MATS.forEach(([m])=>{need[m]+=(c&&c[m])||0})});
  ydAllIds(y).forEach(id=>{const c=ydCost(id);YD_MATS.forEach(([m])=>{have[m]+=(c&&c[m])||0})});
  const lack=YD_MATS.filter(([m])=>have[m]<need[m]),can=!lack.length;
  const rows=YD_MATS.filter(([m])=>need[m]).map(([m,nm,em])=>`<div>${em} ${nm}: needs <b>${need[m]}</b>, you have <b>${have[m]}</b> ${have[m]>=need[m]?'✔':`(${need[m]-have[m]} more)`}</div>`).join('');
  openSheet(`<div class="center" style="padding:10px"><h2>Build ${esc(ydWho(f,k))}'s ${esc(e.n||'build')}?</h2><p class="sub">${ydCount(y)?'What is in your yard goes back into your stock first. ':''}You can change your copy freely. The original stays as it is.</p>
    <div class="yd-need">${rows}</div><div class="row" style="justify-content:center;gap:10px;margin-top:10px;flex-wrap:wrap">
    <button class="btn btn-ember" data-yd="copy-go" data-k="${k}" data-all="${can?1:0}">${can?'Build it':'Build as much as I can'}</button><button class="btn btn-ghost" data-yd="copy-no">Not now</button></div></div>`)}
function ydCopyGo(k){
  const f=Fam.get(),e=f.builds&&f.builds[k];if(!e)return;const y=yd();
  ydRefund(y,y);y.p={};y.rot={};y.up=null;y.rf={};
  const ec=e.c||24,er=e.r||12;y.size=(ec<=8&&er<=6)?'hut':(ec<=12&&er<=8)?'house':'hall';
  const E=ydCloneH(e);ydMig(E);let placed=0,skipped=0;
  [0,1,2,'r'].forEach(n=>{const src=ydLayP(E,n),srot=ydLayR(E,n);
    Object.keys(src).sort((a,b)=>{const A=a.split(',').map(Number),B=b.split(',').map(Number);return ydLayer(src[a])-ydLayer(src[b])||A[1]-B[1]||A[0]-B[0]}).forEach(q=>{
      const id=src[q];if(!YP_BY[id])return;const c=ydCost(id);
      if(ydCan(y.stock,c,null)){YD_MATS.forEach(([m])=>{y.stock[m]-=(c[m]||0)});ydLayP(y,n)[q]=id;if(srot&&srot[q]&&!YD_FLAT.includes(id))ydLayR(y,n)[q]=srot[q];placed++}else skipped++})});
  y.name=e.n||y.name;saveState();Village.refresh&&Village.refresh();
  vsay(skipped?`Built ${placed} pieces. ${skipped} more need materials you do not have yet. Buy more at the crate and add them in the Build screen.`:`Built! All ${placed} pieces are in your yard. Tap the Build sign to change anything.`)}

document.addEventListener('click',e=>{
  const el=e.target.closest('[data-yd]');if(!el)return;const a=el.dataset.yd;
  if(a==='close'){ydClose();return}
  if(a==='gclose'||a==='copy-no'){closeSheet();return}
  if(a==='buy'){ydBuy(el.dataset.m);return}
  if(a==='size'){const y=yd();y.size=el.dataset.k;saveState();closeSheet();Village.refresh&&Village.refresh();ydOpen('plot');return}
  if(a==='resize'){YE=null;closeSheet();ydSizeChoice();return}
  if(a==='raise'){ydRaise();return}
  if(a==='fl'&&YE){const f=el.dataset.f==='r'?'r':+el.dataset.f;YE.fl=f;YE.last='';ydTabsRefresh();ydRefreshBits();ydMsg(ydTabMsg(f));return}
  if(a==='face'&&YE){YE.face=(YE.face+1)%4;el.textContent='Faces: '+YD_FACES[YE.face];ydMsg(`The next pieces you place face ${YD_FACES[YE.face].toLowerCase()}. Tap Turn, then a piece, to turn one you have already placed.`);return}
  if(a==='sel'&&YE){YE.sel=el.dataset.id;ydRefreshBits();const d=YE.sel==='erase'?'Tap a piece on the plot to take it down. Its materials come back to you.':YE.sel==='turn'?'Tap a piece to turn it a quarter. Front, right, back, left.':`${YP_BY[YE.sel].name}: tap or drag on the plot to place it. It faces ${YD_FACES[YE.face||0].toLowerCase()}.`;ydMsg(d);return}
  if(a==='undo'){ydUndo();return}
  if(a==='clear'){ydClear();return}
  if(a==='clear-yes'){ydClearYes();return}
  if(a==='clear-no'){ydOpen(YE?YE.tgt:'plot');return}
  if(a==='name'&&YE){YE.name=el.dataset.n;const r=ydRec();if(r)r.n=YE.name;else yd().name=YE.name;saveState();const i=document.getElementById('ydname');if(i)i.value='';document.querySelectorAll('.yd-chip').forEach(b=>b.classList.toggle('sel',b.dataset.n===YE.name));return}
  if(a==='show'){ydShow();return}
  if(a==='react'){ydReact(el.dataset.k,el.dataset.s);return}
  if(a==='copy'){ydCopy(el.dataset.k);return}
  if(a==='copy-go'){closeSheet();ydCopyGo(el.dataset.k);return}
  townClick(a,el);
});
