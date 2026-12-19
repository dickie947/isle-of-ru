const {open,create,sleep}=require('/home/claude/work/old_tests/th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
async function run(name){const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember',name);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a'];S.settings.stretch=false;S.yard=S.yard||{};S.yard.stock={plank:20,stone:10,straw:10};EmberIsle.Village.refresh()});await sleep(800);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(()=>EmberIsle.Village.travelTo('yard'));await sleep(6500);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 await page.evaluate(()=>EmberIsle.Village.runAct('yard:build'));await sleep(800);
 if(await page.$('[data-yd="size"][data-k="hall"]')){await page.click('[data-yd="size"][data-k="hall"]');await sleep(600)}
 const r=await page.evaluate(()=>({tray:[...document.querySelectorAll('.yd-p')].map(b=>b.dataset.id),commission:/commission/i.test(document.querySelector('.sheet').innerText),lift:document.querySelectorAll('[data-yd="fl"]').length===4,trial:EmberIsle.Trial.enabled(),lantern:EmberIsle.Village.zone?1:0,lt:(EmberIsle.YardApi&&EmberIsle.YardApi.lantern&&EmberIsle.YardApi.lantern())||null,rest:[...document.querySelectorAll('.sheet button')].map(b=>b.innerText.trim()).filter(x=>x&&x.length<30).slice(-12)}));
 return r.then?r:(await b.close(),r)}
(async()=>{const a=await run('Ruan'),m=await run('Merryn'),N=['rune','shield','prow','mead'];
 ok(N.every(x=>m.tray.includes(x)),'Merryn has all four Norse pieces from the start');
 ok(N.every(x=>!a.tray.includes(x)),'Ruan still earns them through the Trial Hall');
 ok(a.commission&&m.commission,'both children see the daily commission');
 ok(a.lift&&m.lift,'both have the floor and roof tabs');
 ok(JSON.stringify(m.tray.filter(x=>!N.includes(x)))===JSON.stringify(a.tray),'otherwise identical trays')})();
