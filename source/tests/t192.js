const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2027-01-06T10:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.evaluate(()=>{const S=EmberIsle.state();S.settings.mockClock=true});
 await pg.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 const e0=await pg.evaluate(()=>EmberIsle.state().embers);
 await pg.evaluate(()=>EmberIsle.Trial.startMock());await sleep(300);
 ok(/practice run/i.test(await pg.evaluate(()=>document.body.innerText)),'intro screen');
 await pg.click('[data-th="begin"]');await sleep(300);
 const secs=[];let guard=0;
 while(guard++<120){
  const st=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return T?{fin:T.fin,brk:T.brk,answered:T.answered}:null});
  if(!st||st.fin)break;
  if(st.brk){secs.push(await pg.evaluate(()=>document.querySelector('h2')&&document.querySelector('h2').innerText));if(secs.length===2)await pg.screenshot({path:'pshots/mockbrk.png'});await pg.click('[data-th="secgo"]');await sleep(250);continue}
  if(st.answered===1){ok(await pg.evaluate(()=>!!document.getElementById('mclk')),'clock shown when switched on');await pg.screenshot({path:'pshots/mockq.png'})}
  await pg.evaluate(()=>{const T=EmberIsle.Trial._t(),q=T.q,s=T.s;if(q.kind==='typed')s.typed='1';else if(q.kind==='work'){s.w=q.ui.init();q.ui.ready=()=>true}else s.sel=Array.from({length:q.kind==='multi'?q.n:1},(_,i)=>i)});
  await pg.evaluate(()=>EmberIsle.Trial._render());await pg.click('[data-th="check"]');await sleep(150)}
 const r=await pg.evaluate(()=>{const S=EmberIsle.state();return {fin:EmberIsle.Trial._t().fin,mocks:(S.trial.mocks||[]).length,secs:(S.trial.mocks||[]).slice(-1)[0]&&S.trial.mocks.slice(-1)[0].secs.map(s=>s.name+':'+s.n),trialDone:S.day.trial,emb:S.embers}});
 console.log(JSON.stringify(r),secs.join(' | '));
 ok(r.fin,'mock finished');ok(secs.length===6,'six section screens');ok(r.mocks===1,'result saved');
 ok(r.secs.reduce((a,x)=>a+(+x.split(':')[1]),0)===30,'30 questions recorded');ok(r.trialDone!=='done','does not count as the day\'s Trial Hall');ok(r.emb===e0,'no embers for a mock');
 await pg.screenshot({path:'pshots/mockend.png'});
 ok(errs.length===0,'no page errors '+errs.join(';'));await h.b.close()})();
