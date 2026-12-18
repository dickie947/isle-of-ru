const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);const Y=()=>ev(()=>EmberIsle.Village.yard.lantern());
 await ev(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.settings.stretch=true;S.day.trained=true;S.days=['a','b','c'];
  S.yard={stock:{plank:90,stone:20,straw:20,rope:5,cloth:5},p:{},crate:'',name:'',intro:true,size:'hut',town:[]};EmberIsle.Village.travelTo('yard')});
 await page.waitForFunction(()=>EmberIsle.Village.zone().id==='yard'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 let l=await Y();ok(l.on&&l.ok&&l.left>570,'Ruan gets a 10 minute lantern, '+l.left);
 ok(await ev(()=>!document.getElementById('vlantern').hidden),'lantern shows in the Yard');
 // burns while building, not while idle
 const l0=l.left;await sleep(2200);l=await Y();ok(l.left<l0&&l0-l.left<6,'burns about a second per second: '+l.left);
 // Merryn / setting off
 await ev(()=>{EmberIsle.state().settings.lantern=false});ok((await Y()).ok&&!(await Y()).on,'switched off for a player');
 await ev(()=>{delete EmberIsle.state().settings.lantern;EmberIsle.state().hero.name='Merryn'});ok(!(await Y()).on,'Merryn has none by default');
 await ev(()=>{EmberIsle.state().hero.name='Ruan'});
 // open editor then run the lantern out: build is kept, new pieces refused
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(300);
 await ev(()=>{const e=document.querySelector('[data-yd="size"][data-k="hut"]');e&&e.click()});await sleep(500);
 ok(await ev(()=>!!document.getElementById('ydcv')),'editor opens with light left');
 await ev(()=>{const S=EmberIsle.state();S.yard.p['2,2']='wallW'});
 await ev(()=>{EmberIsle.state().lantern.left=2});await sleep(3300);
 l=await Y();ok(l.left===0&&!l.ok,'lantern goes out');
 ok(/lantern has gone out/i.test(await ev(()=>document.getElementById('ydmsg').textContent)),'editor says so kindly');
 ok(await ev(()=>!!document.getElementById('ltbtn')),'Relight button appears in the editor');
 const before=await ev(()=>Object.keys(EmberIsle.state().yard.p).length);
 await ev(()=>{const cv=document.getElementById('ydcv'),r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width*.5,clientY:r.top+r.height*.5,bubbles:true,pointerId:1}));cv.dispatchEvent(new PointerEvent('pointerup',{clientX:r.left+r.width*.5,clientY:r.top+r.height*.5,bubbles:true,pointerId:1}))});await sleep(300);
 ok(await ev(()=>Object.keys(EmberIsle.state().yard.p).length)===before,'no new pieces while the lantern is out, existing build kept ('+before+')');
 // relight via a short practice: answer correctly
 await page.click('#ltbtn');await sleep(600);
 ok(await ev(()=>!!document.querySelector('.sheet [data-sx]')),'relight opens the short practice');
 for(let k=0;k<10;k++){
  await ev(()=>{const t=document.querySelector('[data-sx="type"]');t&&t.click()});await sleep(250);
  const ans=await ev(()=>EmberIsle.Stretch._x().queue[EmberIsle.Stretch._x().cur].ans);
  await page.click(`[data-sx="pick"][data-v="${ans}"]`).catch(()=>{});await sleep(500);
  await ev(()=>{const n=document.querySelector('[data-sx="next"]');n&&n.click()});await sleep(400)}
 await ev(()=>{const c=document.querySelector('[data-sx="close"]');c&&c.click()});await sleep(600);
 l=await Y();ok(l.left>=590&&l.relit===1&&l.ok,'ten questions (six or more right) relight it for 10 minutes: '+l.left+' relit '+l.relit);
 // relight cap, and grown-ups box
 await ev(()=>{const s=EmberIsle.state();s.lantern.left=0;s.lantern.relit=4});
 await ev(()=>{document.querySelector('[data-yd="close"]')?.click()});await sleep(500);await ev(()=>EmberIsle.Village.yard.ltOut());await sleep(300);
 console.log('DBG',await ev(()=>(document.querySelector('#vdtxt')||{}).textContent));await sleep(2500);ok(/burned down for today/i.test(await ev(()=>document.querySelector('#vdtxt').textContent)),'after four relights it ends kindly for the day');
 await ev(()=>EmberIsle.act('gtab',{k:'progress'}));await sleep(400);
 ok(/Build lantern/.test(await ev(()=>document.body.innerText)),'Grown-ups has the lantern box');
 await ev(()=>{document.querySelector('[data-yd="lt-grown"]').click()});await sleep(300);
 ok((await Y()).left>=590,'grown-up can add 10 minutes');
 console.log('errs',JSON.stringify(errs));await b.close()})();
