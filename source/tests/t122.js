/* Drop 2 flow: Wednesday = Verbal Reasoning, lamps, commission, Norse piece unlocked, sign glow, Saturday mixed, week topic in the Trial Hall */
const {open,create,sleep}=require('./th.js');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
 const ev=f=>page.evaluate(f);
 await ev(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.days=['a','b'];S.settings.stretch=false;EmberIsle.setToday('2026-11-18');S.day.trained=true;EmberIsle.save();EmberIsle.Village.refresh()});await sleep(1200);
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 ok(await ev(()=>EmberIsle.Trial.todays().key==='reason'&&!EmberIsle.Trial.todays().fallback),'Wednesday = Verbal Reasoning (not a stand-in)');
 ok(await ev(()=>EmberIsle.Trial.todays().name==='Verbal and Non-Verbal Reasoning'),'named Verbal and Non-Verbal Reasoning');
 ok(await ev(()=>document.querySelectorAll('#vquest .lamp').length===3&&document.querySelectorAll('#vquest .lamp.on').length===1),'three lamps, only practice lit before the Trial Hall');
 await ev(()=>EmberIsle.Trial.start());await sleep(300);await page.click('[data-th="begin"]');await sleep(200);
 const fams=new Set();
 for(let i=0;i<8;i++){
   const q=await ev(()=>{const q=EmberIsle.Trial._t().q;return {kind:q.kind,fam:q.fam,ok:q.opts.map((o,j)=>o.ok?j:-1).filter(j=>j>=0),n:q.opts.length}});fams.add(q.fam);
   for(const j of q.ok)await page.click(`[data-th="opt"][data-i="${j}"]`);await page.click('[data-th="check"]');await sleep(80);
   if(i===0)await page.screenshot({path:'pshots/th_verbal.png'});
   await page.click('[data-th="next"]');await sleep(80)}
 await sleep(300);
 const txt=await ev(()=>document.querySelector('.sheet').innerText);
 ok(/Trial Hall done/.test(txt),'finished');
 ok(/New piece for your yard: Shield wall/.test(txt),'earned the Shield wall');
 ok(/Today's commission/.test(txt)&&/longship/.test(txt)&&/Tomorrow: a lookout tower/.test(txt),'commission and tomorrow teaser shown (Wednesday: longship, Thursday: lookout tower)');
 await page.screenshot({path:'pshots/th_done2.png'});
 ok(await ev(()=>EmberIsle.state().yard.earned.join()==='shield'),'piece stored');
 await page.click('[data-th="done"]');await sleep(300);
 ok(await ev(()=>document.querySelectorAll('#vquest .lamp.on').length===3),'all three lamps lit after the Trial Hall');
 // yard: tray has the piece, sign is lit, commission line in the editor
 await ev(()=>{EmberIsle.state().yard={stock:{plank:60,stone:30,straw:30,rope:9,cloth:9},p:{},earned:['shield','rune']}});
 await ev(()=>EmberIsle.Village.travelTo('yard'));await sleep(6500);await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 ok(await ev(()=>EmberIsle.Village.zone().id)==='yard','arrived in the Yard');
 await page.screenshot({path:'pshots/yd2_sign.png'});
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(600);
 if(await page.$('[data-yd="size"][data-k="hall"]')){await page.click('[data-yd="size"][data-k="hall"]');await sleep(600)}
 const sheet=await ev(()=>document.querySelector('.sheet').innerText);
 ok(/Today's commission: Build a longship/.test(sheet),'editor shows today\'s commission');
 ok(await ev(()=>!!document.querySelector('[data-yd="sel"][data-id="shield"]')&&!!document.querySelector('[data-yd="sel"][data-id="rune"]')),'earned pieces are in the tray');
 ok(await ev(()=>!document.querySelector('[data-yd="sel"][data-id="prow"]')&&!document.querySelector('[data-yd="sel"][data-id="mead"]')),'unearned pieces are not in the tray');
 // draw a shield wall + rune + mead roof via state and screenshot
 await ev(()=>{const p=EmberIsle.state().yard.p;EmberIsle.state().yard.earned=['shield','rune','prow','mead'];for(let x=2;x<=9;x++){p[x+',4']=x%2?'shield':'wallW';p[x+',3']='mead'}p['1,4']='rune';p['10,4']='rune';p['2,8']='prow';for(let x=3;x<=8;x++)p[x+',8']='hull';p['9,8']='prow';p['5,7']='mast';p['6,7']='sail';p['7,7']='sail'});
 await ev(()=>{const cv=document.getElementById('ydcv');});await page.click('[data-yd="close"]');await sleep(500);await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(600);
 await page.screenshot({path:'pshots/yd2_norse.png'});
 await page.click('[data-yd="close"]');await sleep(300);
 // Saturday: mixed pool includes verbal and maths
 await ev(()=>{EmberIsle.setToday('2026-11-21');const S=EmberIsle.state();S.day.trial=null;S.day.trained=true});
 const sat=await ev(()=>{const t=EmberIsle.Trial.todays();const P=EmberIsle.Trial.gen.POOLS.mixed;return {key:t.key,exam:t.exam,n:P.length,hasV:P.some(f=>f.id==='compound'),hasM:P.some(f=>f.id==='impr')}});
 ok(sat.key==='mixed'&&sat.exam&&sat.hasV&&sat.hasM,'Saturday is a mixed exam sitting with maths and verbal ('+JSON.stringify(sat)+')');
 console.log(fails?'FAILURES: '+fails:'ALL PASS','errs',errs);await b.close();process.exit(fails?1:0)})();
