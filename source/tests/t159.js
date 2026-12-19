const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
function hut(c,r,rug){const p={};const x0=1,y0=1,x1=c-2,y1=r-2;
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const edge=(i===x0||i===x1||j===y0||j===y1);p[i+','+j]=edge?'wallW':'roof'}
  p[Math.floor((x0+x1)/2)+','+y1]='door';if(rug)p[Math.floor((x0+x1)/2)+','+(y0+2)]='rug';return p}
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];S.yard={stock:{plank:60,stone:40,straw:80,rope:20,cloth:20},p:{},crate:'',name:'',intro:true,size:'house'};EmberIsle.Village.travelTo('yard')});
 await sleep(7000);
 await ev(h=>{const S=EmberIsle.state();S.yard.p=h;S.yard.size='house'},hut(12,8,false));
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(700);
 await page.screenshot({path:'pshots/bu_roofjoin.png'});
 await page.click('#ydlift');await sleep(200);await page.screenshot({path:'pshots/bu_roofghost.png'});
 // try to put a rug on a roof square while lifted: refused
 await page.click('[data-yd="sel"][data-id="rug"]');await sleep(100);
 const before=await ev(()=>EmberIsle.state().yard.p['5,3']);
 await ev(()=>document.getElementById('ydcv').scrollIntoView({block:'center'}));await sleep(200);const bb=await (await page.$('#ydcv')).boundingBox();await page.screenshot({path:'pshots/bu_roofghost.png'});const cw=bb.width/12,ch=bb.height/8;
 await page.mouse.move(bb.x+5.5*cw,bb.y+3.5*ch);await page.mouse.down();await sleep(50);await page.mouse.up();await sleep(150);console.log('lift',await ev(()=>document.getElementById('ydlift').textContent));
 ok(await ev(()=>EmberIsle.state().yard.p['5,3'])===before&&before==='roof','a rug cannot replace a hidden roof square');
 {const m=await ev(()=>document.getElementById('ydmsg').innerText);console.log('MSG',m);ok(/roof piece/.test(m),'a clear message says why')}
 await page.click('#ydlift');
 // raise, place, enter
 await page.click('[data-yd="raise"]');await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:60000});await sleep(300);
 await ev(()=>{const pl=EmberIsle.Village.yard.place();EmberIsle.Village.tapTile(pl.gx+1,pl.gy+1)});await sleep(300);
 await page.click('[data-yd="pl-go"]');await sleep(1800);
 await page.screenshot({path:'pshots/bu_roofplaced.png'});
 await ev(()=>{const e=document.querySelector('[data-yd="sv-skip"]');e&&e.click()});await sleep(500);
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 // walk in through the door
 const r=await ev(async()=>{await EmberIsle.Village.yard.enter(0);return {room:EmberIsle.Village.zone().room}});await sleep(1500);
 const pos=await ev(()=>{const z=EmberIsle.Village.zone();return {room:z.room,sp:z.spawn}});console.log(JSON.stringify(pos));
 ok(pos.room,'inside the roofed building');
 const moved=await ev(()=>{const z=EmberIsle.Village.zone();const s=z.spawn;return {x:s[0],y:s[1]}});
 // spawn must not be on the door tile
 const doorOk=await ev(()=>{const z=EmberIsle.Village.zone(),b=z.rec,d=b.door;return !(z.spawn[0]===z.ox+d[0]&&z.spawn[1]===z.oy+d[1])});
 ok(doorOk,'you arrive beside the door, not on it');
 await page.screenshot({path:'pshots/bu_roofinside.png'});
 console.log('errs',JSON.stringify(errs));await b.close()})();
