const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];S.yard={stock:{plank:90,stone:40,straw:300,rope:20,cloth:20},p:{},crate:'',name:'',intro:true,size:'house'};EmberIsle.Village.travelTo('yard')});
 await sleep(7000);
 // a ground floor: walls round the edge, floor inside, door, stairs
 await ev(()=>{const S=EmberIsle.state(),p={};const x0=1,y0=1,x1=10,y1=6;
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)p[i+','+j]=(i===x0||i===x1||j===y0||j===y1)?'wallW':'floor';
   p['5,6']='door';p['8,2']='stairs';S.yard.p=p;S.yard.size='house'});
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(700);
 const tab=async f=>{await ev(f=>{document.querySelector(`[data-yd="fl"][data-f="${f}"]`).click()},f);await sleep(150)};
 const cellXY=async(i,j)=>{await ev(()=>document.getElementById('ydcv').scrollIntoView({block:'center'}));await sleep(100);const bb=await (await page.$('#ydcv')).boundingBox();return [bb.x+(i+.5)*bb.width/12,bb.y+(j+.5)*bb.height/8]};
 const click=async(i,j)=>{const [x,y]=await cellXY(i,j);await page.mouse.move(x,y);await page.mouse.down();await sleep(40);await page.mouse.up();await sleep(120)};
 const sel=async id=>{await ev(id=>document.querySelector(`.yd-p[data-id="${id}"]`).click(),id);await sleep(80)};
 const msg=()=>ev(()=>document.getElementById('ydmsg').innerText);
 const lay=(n,k)=>ev(([n,k])=>{const y=EmberIsle.state().yard;return n===0?y.p[k]:n==='r'?(y.rf||{})[k]:((y.up||[])[n-1]||{p:{}}).p[k]},[n,k]);
 // tabs exist; roofs are not in the ground tray
 ok(await ev(()=>document.querySelectorAll('[data-yd="fl"]').length)===4,'four tabs: ground, floor 2, floor 3, roof');
 ok(await ev(()=>getComputedStyle(document.querySelector('.yd-p[data-id="roof"]')).display)==='none','roof pieces are hidden on the ground floor tray');
 await sel('roof');await click(5,3);ok(await lay(0,'5,3')==='floor','a roof cannot be put on the ground floor');
 // floor 2: needs support
 await tab(1);ok(await ev(()=>getComputedStyle(document.querySelector('.yd-p[data-id="roof"]')).display)==='none','roofs also hidden on floor 2');
 await sel('wallW');await click(0,0);ok(!(await lay(1,'0,0')),'floor 2 square with nothing below is refused');ok(/needs a wall or floor under/.test(await msg()),'with a clear message');
 await click(3,3);ok(await lay(1,'3,3')==='wallW','a wall on floor 2 over a floor square works');
 await sel('floor');await click(8,2);ok(!(await lay(1,'8,2')),'nothing can sit over the stairs');ok(/stairs come up/.test(await msg()),'the message explains the stairs');
 await click(4,3);await click(5,3);await click(6,3);
 await sel('floor');await click(8,3);ok(await lay(1,'8,3')==='floor','a floor square beside the arrival of the stairs');
 await sel('wallW');for(const [i,j] of [[3,2],[4,2],[5,2],[6,2],[7,2],[7,3]])await click(i,j);
 // taking down a floor-1 piece that holds up a floor-2 piece is refused
 await tab(0);await sel('erase');await click(3,3);ok(await lay(0,'3,3')==='floor','cannot take down a square that carries a piece above');ok(/floor 2 above/.test(await msg()),'message says so');
 // stairs on floor 2 would go into the roof? floor 2 allows stairs to floor 3; floor 3 does not
 await tab(2);ok(await ev(()=>getComputedStyle(document.querySelector('.yd-p[data-id="stairs"]')).display)==='none','no stairs piece on the top floor');
 await tab('r');
 ok(await ev(()=>getComputedStyle(document.querySelector('.yd-p[data-id="wallW"]')).display)==='none','roof tab shows only roof pieces');
 await sel('roof');await click(0,0);ok(!(await lay('r','0,0')),'roof far from the building is refused');
 for(let i=1;i<=10;i++)for(let j=1;j<=6;j++)await click(i,j);
 ok(await lay('r','5,3')==='roof'&&await lay(0,'5,3')==='floor','the roof sits over a furnished room, floor kept');
 {const n=await ev(()=>Object.keys(EmberIsle.state().yard.rf).length);console.log('roof squares',n,JSON.stringify(await ev(()=>{const r=EmberIsle.state().yard.rf,m=[];for(let i=1;i<=10;i++)for(let j=1;j<=6;j++)if(!r[i+','+j])m.push(i+','+j);return m})),await msg());ok(n>=55,'a whole roof can be laid')}
 await page.screenshot({path:'pshots/ms_editor_roof.png'});
 // undo goes back on the right layer
 await page.click('#ydundo');await sleep(100);
 await tab(0);await page.screenshot({path:'pshots/ms_editor_ground.png'});
 await tab(1);await page.screenshot({path:'pshots/ms_editor_f2.png'});
 // raise, place, look at it from outside
 await page.click('[data-yd="raise"]');await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:60000});await sleep(300);
 await ev(()=>{const pl=EmberIsle.Village.yard.place();EmberIsle.Village.tapTile(pl.gx+1,pl.gy+1)});await sleep(300);
 await page.click('[data-yd="pl-go"]');await sleep(1800);
 await page.screenshot({path:'pshots/ms_outside.png'});
 ok(await ev(()=>{const t=EmberIsle.state().yard.town[0];return !!t&&t.up&&Object.keys(t.up[0].p).length>0&&Object.keys(t.rf).length>0}),'the building keeps its second floor and roof when placed');
 ok(await ev(()=>{const y=EmberIsle.state().yard;return !y.up&&Object.keys(y.rf||{}).length===0&&Object.keys(y.p).length===0}),'the plot is empty afterwards');
 await ev(()=>{const e=document.querySelector('[data-yd="sv-skip"]');e&&e.click()});await sleep(500);await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(400);await page.screenshot({path:'pshots/ms_outside.png'});
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 await ev(async()=>{await EmberIsle.Village.yard.enter(0)});await sleep(1800);
 ok(await ev(()=>EmberIsle.Village.yard.floorNow())===0,'you arrive on the ground floor');
 await page.screenshot({path:'pshots/ms_in0.png'});
 // walk to the stairs and up
 await sleep(2500);await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(400);
 await ev(()=>{const z=EmberIsle.Village.zone();EmberIsle.Village.warp(z.ox+8.5,z.oy+3.5)});await sleep(300);await ev(()=>{const z=EmberIsle.Village.zone();EmberIsle.Village.tapTile(z.ox+8,z.oy+2)});await sleep(2500);console.log('dbg',JSON.stringify(await ev(()=>{const z=EmberIsle.Village.zone();return {fl:EmberIsle.Village.yard.floorNow(),stairs:Object.keys(z.rec.p).filter(k=>z.rec.p[k]==='stairs'),ox:z.ox,oy:z.oy,pt:EmberIsle.Village.ptile&&EmberIsle.Village.ptile()}})));
 ok(await ev(()=>EmberIsle.Village.yard.floorNow())===1,'walking onto the stairs takes you to floor 2');
 await sleep(400);await page.screenshot({path:'pshots/ms_in1.png'});
 // cannot walk off the floor into thin air
 const pos=await ev(()=>({x:EmberIsle.Village.state.P?EmberIsle.Village.state.P.x:null}));
 await ev(()=>{const z=EmberIsle.Village.zone();EmberIsle.Village.tapTile(z.ox+1,z.oy+6)});await sleep(1500);
 await page.screenshot({path:'pshots/ms_in1b.png'});
 // step off the arrival square and back on: down again
 await ev(()=>{const z=EmberIsle.Village.zone();EmberIsle.Village.tapTile(z.ox+8,z.oy+3)});await sleep(2500);
 await ev(()=>{const z=EmberIsle.Village.zone();EmberIsle.Village.tapTile(z.ox+8,z.oy+2)});await sleep(3000);
 ok(await ev(()=>EmberIsle.Village.yard.floorNow())===0,'stepping back onto the stairs takes you down');
 {const u=await ev(()=>EmberIsle.Village.yard.extURL(0));require('fs').writeFileSync('pshots/ms_ext.png',Buffer.from(u.split(',')[1],'base64'))}
 console.log('errs',JSON.stringify(errs));await b.close()})();
