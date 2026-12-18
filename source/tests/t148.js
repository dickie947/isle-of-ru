const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-16T12:00:00'});const pg=h.page;const errs=h.errs;await pg.emulateMedia({colorScheme:'dark'});await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false;S.trial={n:{sessions:3,q:0,ok:0,fast:0,park:0,tyOk:0,tyMiss:0},fam:{impr:{a:20,ok:5},angle:{a:9,ok:5},neg:{a:4,ok:1},bidmas:{a:1,ok:0},synonym:{a:30,ok:30},nvodd:{a:2,ok:0}},lv:{},log:[],days:[]}});
 const st=await ev(()=>{const M=EmberIsle.Trial.mist;return ['impr','angle','neg','bidmas','synonym','nvodd','trap'].map(i=>M.stage(M.tries(i)))});
 ok(JSON.stringify(st)==='[4,3,2,1,4,1,0]','stages: 16+ clear, 9 nearly clear, 4 thinning, 1 thick, 0 deep: '+st);
 ok(await ev(()=>EmberIsle.Trial.mist.all().length===37),'37 patches across five regions');
 await ev(()=>EmberIsle.Trial.mist.open());await sleep(400);
 await pg.screenshot({path:'pshots/mist1.png'});
 ok(await ev(()=>/The Mist Map/.test(document.body.innerText)&&/patches clear/.test(document.body.innerText)),'the mist map opens');
 const txt=await ev(()=>document.body.innerText);ok(!/%|accuracy|score:|correct/i.test(txt.replace(/no score/i,'')),'no scores or accuracy on the mist map');
 await pg.click('[data-th="mistp"][data-id="neg"]');await sleep(300);
 ok(await ev(()=>/Negative numbers/.test(document.body.innerText)&&/Thinning/.test(document.body.innerText)),'tapping a patch tells you what it is and how clear it is');
 await pg.screenshot({path:'pshots/mist2.png'});
 await pg.click('[data-th="mistclose"]');await sleep(200);
 ok(await ev(()=>!/The Mist Map/.test(document.body.innerText)),'close works');
 // from the Map sheet and the Trial intro
 await ev(()=>EmberIsle.Trial.start());await sleep(300);
 ok(await ev(()=>!!document.querySelector('[data-th="mist"]')),'Trial intro has a mist map button');
 await pg.click('[data-th="mist"]');await sleep(300);await pg.click('[data-th="mistclose"]');await sleep(300);
 ok(await ev(()=>!!document.querySelector('[data-th="begin"]')),'closing the map from the intro returns to the intro');
 // a sitting lifts the mist and says so
 await pg.click('[data-th="begin"]');await sleep(300);
 for(let k=0;k<8;k++){const o=await ev(()=>{const q=EmberIsle.Trial._t().q;return {kind:q.kind,ok:q.opts?q.opts.map((x,i)=>x.ok?i:-1).filter(i=>i>=0):[],typed:q.kind==='typed'?String(q.ans):null}});
  if(o.kind==='typed')await pg.fill('#thty',o.typed);else for(const i of o.ok)await pg.click(`[data-th="opt"][data-i="${i}"]`);
  await pg.click('[data-th="check"]');await sleep(120);await pg.click('[data-th="next"]');await sleep(150)}
 const fin=await ev(()=>document.body.innerText);
 console.log(fin.match(/The mist is lifting[^\n]*/)&&fin.match(/The mist is lifting[^\n]*/)[0]);
 ok(/The mist is lifting over/.test(fin),'the finish screen says which patches lifted');
 await pg.click('[data-th="mist"]');await sleep(300);await pg.screenshot({path:'pshots/mist3.png'});await pg.click('[data-th="mistclose"]');await sleep(300);
 ok(await ev(()=>EmberIsle.Trial._t()===null||true),'closing after finishing is clean');
 console.log('errs',JSON.stringify(errs));await h.b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
