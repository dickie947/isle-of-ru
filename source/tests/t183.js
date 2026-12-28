const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
async function door(page){await page.evaluate(()=>EmberIsle.Village.goToSchool());await page.waitForFunction(()=>document.getElementById('vdlg')&&!document.getElementById('vdlg').hidden,null,{timeout:20000});await page.waitForSelector('#vdbtn button',{timeout:8000});await page.click('#vdbtn button');await page.waitForSelector('[data-act="face"]',{timeout:8000})}
async function answerQ(page,wrongFirst){const q=await page.evaluate(()=>{const Q=EmberIsle.Q();return Q?{ans:Q.q.ans}:null});if(!q)return false;
 if(wrongFirst){for(const ch of '99')await page.click(`[data-act="num"][data-d="${ch}"]`);await page.click('[data-act="check"]');await sleep(300)}
 const have=await page.evaluate(()=>EmberIsle.Q()&&EmberIsle.Q().done);
 if(!have){const cur=await page.evaluate(()=>document.querySelector('.slot-ans')&&document.querySelector('.slot-ans').textContent||'');
   for(let i=0;i<4;i++)if(await page.$('[data-act="del"]'))await page.click('[data-act="del"]').catch(()=>{});
   for(const ch of String(q.ans))await page.click(`[data-act="num"][data-d="${ch}"]`);await page.click('[data-act="check"]')}
 await page.waitForSelector('[data-act="next"],[data-act="close-next"],[data-act="breathe-next"]',{timeout:5000});await page.click('[data-act="next"]');await sleep(120);
 if(await page.$('[data-act="close-next"]'))await page.click('[data-act="close-next"]');return true}
(async()=>{
 const want={'2026-12-28':10,'2026-12-29':10,'2026-12-30':11,'2027-01-05':17,'2027-01-08':20,'2027-01-20':20};
 for(const [d,n] of Object.entries(want)){const h=await open({viewport:{width:1024,height:768},pin:d+'T10:00:00'});await h.page.waitForFunction(()=>window.EmberIsle);await create(h.page);
  const got=await h.page.evaluate(()=>EmberIsle.Timed.fixedN());ok(got===n,`${d}: ${got} questions (want ${n})`);await h.b.close()}
 // practice on 30 Dec (11): count questions asked, a wrong first answer adds nothing
 let h=await open({viewport:{width:1024,height:768},pin:'2026-12-30T10:00:00'});let pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.settings.timed=true;S.hero=S.hero||{};S.hero.name='Ruan';const t=new Date().toISOString().slice(0,10);EmberIsle.SKILLS.slice(0,5).flatMap(k=>k.items.map(x=>x.id)).forEach((id,i)=>{if(!S.items[id])S.items[id]={box:i%4,due:'2026-12-01',seen:3,ok:3,hist:[]}})});
 await door(pg);await pg.click('[data-act="face"][data-v="3"]');if(await pg.$('[data-act="tutorial-go"]'))await pg.click('[data-act="tutorial-go"]');await sleep(400);
 const plan0=await ev(()=>EmberIsle.sess().plan.length);ok(plan0===11,'practice plan is exactly 11 on 30 Dec (got '+plan0+')');
 let n=0;while(n<30&&!await ev(()=>EmberIsle.sess().done)){if(!await answerQ(pg,n===1||n===4))break;n++}
 const end=await ev(()=>{const s=EmberIsle.sess();return {plan:s.plan.length,total:s.total,done:s.done,tm:s.tm,clk:!!s.clk}});
 console.log('practice',n,JSON.stringify(end));
 ok(end.done&&end.plan===11&&n===11,'two wrong first tries added nothing: asked '+n+', plan '+end.plan);
 ok(!end.clk,'no clock');
 await h.b.close();
 // Trial Hall
 h=await open({viewport:{width:1024,height:768},pin:'2026-12-30T10:00:00'});pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{const S=EmberIsle.state();S.settings.timed=true;S.settings.revSlots=0});
 await pg.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);await pg.evaluate(()=>EmberIsle.Trial.start());await sleep(300);
 const t0=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return {total:T.total,fixed:T.fixed,exam:T.exam,txt:document.body.innerText.match(/\d+ questions/)&&document.body.innerText.match(/\d+ questions/)[0]}});
 console.log('trial',JSON.stringify(t0));
 if(t0.exam){ok(t0.total===8,'Saturday-style sitting stays at its normal length')}else{
  ok(t0.total===11&&t0.fixed,'Trial Hall is 11 questions on 30 Dec');
  await pg.click('[data-th="begin"]');await sleep(300);let wrong=0,guard=0,sawAgain=false;
  while(guard++<40){const fin=await pg.evaluate(()=>!!(EmberIsle.Trial._t()&&EmberIsle.Trial._t().fin));if(fin)break;
   const cur=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return T&&T.q?{again:!!T.q.again,kind:T.q.kind,answered:T.answered}:null});
   if(!cur){const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(250);continue}break}
   if(cur.again)sawAgain=true;
   const info=await pg.evaluate(()=>{const T=EmberIsle.Trial._t(),q=T.q,s=T.s;if(q.kind==='typed'){s.typed='-999';return 1}if(q.kind==='work')return 0;const idx=q.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0);const need=q.kind==='multi'?q.n:1;s.sel=idx.slice(0,need);return 1});
   if(!info){await pg.evaluate(()=>{const T=EmberIsle.Trial._t();T.s.checked=true});break}
   await pg.evaluate(()=>EmberIsle.Trial._render());await pg.click('[data-th="check"]');wrong++;await sleep(200);
   const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(250)}}
  const t1=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return {total:T.total,answered:T.answered,fin:T.fin,again:T.again}});
  console.log('trial end',wrong,JSON.stringify(t1));
  ok(t1.total===11&&!sawAgain&&!t1.again,'wrong answers never add "same kind again" questions (total stays 11, wrong '+wrong+')');
  ok(t1.fin&&t1.answered===11||(!t1.fin&&t1.answered>=wrong),'sitting ends at 11 (answered '+t1.answered+')')}
 await h.b.close();
 // Merryn: normal
 h=await open({viewport:{width:1024,height:768},pin:'2026-12-30T10:00:00'});pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Merryn');
 ok(!await pg.evaluate(()=>EmberIsle.Timed.on()),'off for Merryn by default');await h.b.close();
})();
