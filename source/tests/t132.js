const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
function house(c,r){const p={};const x0=1,y0=1,x1=c-2,y1=r-2;
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const edge=(i===x0||i===x1||j===y0||j===y1);p[i+','+j]=edge?'wallW':'floor'}
  if(x1-x0>4){p[(x0+1)+','+y1]='window';p[(x1-1)+','+y1]='window'}const mid=Math.floor((x0+x1)/2);p[mid+','+y1]='door';
  for(let i=x0;i<=x1;i++)p[i+','+(y0-1)]='roof';return p}
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(p=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];S.yard={stock:{plank:200,stone:200,straw:200,rope:60,cloth:60},p,crate:'',name:'Cabin',intro:true,size:'house'};EmberIsle.Village.travelTo('yard')},house(12,8));
 await page.waitForFunction(()=>EmberIsle.Village.zone().id==='yard'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 // raise from the editor so the real button path runs
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(500);
 await page.click('[data-yd="raise"]');await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:60000});
 // drag the ghost with the arrows (held keys) and by tapping; red spot: onto the road
 const g0=await ev(()=>{const p=EmberIsle.Village.yard.place();return {gx:p.gx,gy:p.gy}});
 await ev(()=>{const V=EmberIsle.Village;const p=V.yard.place();V.tapTile(24,18)});await sleep(100);
 const red=await ev(()=>EmberIsle.Village.yard.place().ok);ok(red===false,'ghost on the road is red');
 await page.click('[data-yd="pl-go"]');await sleep(200);
 ok(await ev(()=>EmberIsle.state().yard.town.length)===0,'cannot place on red');
 await ev(()=>{const V=EmberIsle.Village;V.tapTile(18,12)});await sleep(100);
 ok(await ev(()=>EmberIsle.Village.yard.place().ok),'ghost on grass is green');
 // arrow nudge via held keys
 await ev(()=>{const V=EmberIsle.Village.state;V.held.push('l')});await sleep(450);await ev(()=>{EmberIsle.Village.state.held.length=0});
 const g1=await ev(()=>{const p=EmberIsle.Village.yard.place();return {gx:p.gx}});console.log('nudged',JSON.stringify(g1));
 await page.click('[data-yd="pl-go"]');await sleep(300);
 ok(await ev(()=>EmberIsle.state().yard.town.length)===1,'placed');
 await page.click('[data-yd="sv-skip"]');await sleep(300);
 // "Go inside" from the dialog
 await page.click('#vdbtn button');await page.waitForFunction(()=>EmberIsle.Village.zone().room&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});await sleep(800);
 const pos=await ev(()=>{const V=EmberIsle.Village.state;return {x:V.P.x,y:V.P.y,z:EmberIsle.Village.zone().id,ok:EmberIsle.Village.okGround(Math.floor(V.P.x),Math.floor(V.P.y))}});console.log(JSON.stringify(pos));
 ok(pos.ok,'spawned on walkable floor inside');
 await sleep(1500);for(let k=0;k<4;k++){await ev(()=>{const d=document.getElementById('vdlg');if(d&&!d.hidden)document.querySelectorAll('#vdbtn button').forEach(b=>b.click())});await sleep(400)}
 // walk to the door (tap it): should ask to go outside
 const door=await ev(()=>{const z=EmberIsle.Village.zone(),b=z.rec;const d=Object.keys(b.p).find(k=>b.p[k]==='door').split(',').map(Number);return [z.ox+d[0],z.oy+d[1]]});
 await ev(([i,j])=>EmberIsle.Village.tapTile(i,j),door);await sleep(3500);
 const ask=await ev(()=>document.getElementById('vdtxt').textContent);console.log('ask:',ask);
 ok(/^Go outside\?/.test(ask),'door asks to go outside');
 await page.screenshot({path:'pshots/bu_door.png'});
 await page.click('#vdbtn button');await page.waitForFunction(()=>EmberIsle.Village.zone().id==='town'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});await sleep(800);
 const out=await ev(()=>{const V=EmberIsle.Village.state,b=EmberIsle.state().yard.town[0];return {px:V.P.x,py:V.P.y,bx:b.x+b.fw/2,by:b.y+b.fh}});console.log(JSON.stringify(out));
 ok(Math.abs(out.px-out.bx)<3&&out.py>out.by&&out.py-out.by<3,'came out at the front of the building');
 await page.screenshot({path:'pshots/bu_out.png'});
 // tap the building: should ask / enter
 await ev(()=>{const b=EmberIsle.state().yard.town[0];EmberIsle.Village.tapTile(b.x+1,b.y)});await sleep(2500);
 ok(await ev(()=>EmberIsle.Village.zone().room),'tapping the building enters it');
 await page.waitForFunction(()=>EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 // edit from inside via the sign: add two floor pieces outside the old box to grow it
 await ev(()=>EmberIsle.Village.yard.ydOpen(0));await sleep(400);
 ok(await ev(()=>!!document.getElementById('ydcv')),'editor opens for a placed building');
 await ev(()=>{const Y=EmberIsle.Village.yard,e=Y.editor();e.stroke=[];e.sel='wallW';Y.ydApply([0,7]);});
 await page.click('[data-yd="close"]');await page.waitForFunction(()=>EmberIsle.Village.zone().room&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});await sleep(600);
 const dims=await ev(()=>{const z=EmberIsle.Village.zone();return {id:z.id,W:z.W,H:z.H,n:EmberIsle.state().yard.town.length,fw:EmberIsle.state().yard.town[0].fw,fh:EmberIsle.state().yard.town[0].fh}});console.log(JSON.stringify(dims));
 ok(dims.n===1,'still one building after editing');
 await page.screenshot({path:'pshots/bu_edited.png'});
 // take it down from the Town Book
 await ev(()=>EmberIsle.Village.yard.exit());await page.waitForFunction(()=>EmberIsle.Village.zone().id==='town'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});await sleep(500);
 const stockBefore=await ev(()=>EmberIsle.state().yard.stock.plank);
 await ev(()=>EmberIsle.Village.yard.book());await sleep(400);
 await page.screenshot({path:'pshots/bu_book.png'});
 await page.click('[data-yd="bk-down"]');await sleep(200);await page.click('[data-yd="bk-down-yes"]');await sleep(300);
 const af=await ev(()=>({n:EmberIsle.state().yard.town.length,plank:EmberIsle.state().yard.stock.plank}));console.log(stockBefore,JSON.stringify(af));
 ok(af.n===0&&af.plank>stockBefore,'taken down, materials back');
 console.log('errs',JSON.stringify(errs));await b.close()})();
