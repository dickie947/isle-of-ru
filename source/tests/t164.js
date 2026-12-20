const {open,create,sleep}=require('./th.js');
(async()=>{let fails=0;const chk=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const days={'2026-12-14':'Map Quest','2026-12-15':'Word Quest','2026-12-16':'Science Quest','2026-12-17':'Map Quest','2026-12-18':'Word Quest','2026-12-19':'Science Quest'};
for(const d in days){const h=await open({viewport:{width:1024,height:768},pin:d+'T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Merryn');
 await pg.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await pg.evaluate(()=>{EmberIsle.state().day.trained=true});
 chk(await pg.evaluate(()=>EmberIsle.Trial.geoName())===days[d],d+' is '+days[d]);
 await pg.evaluate(()=>EmberIsle.Trial.startGeo());await sleep(200);
 const t=await pg.evaluate(()=>document.body.innerText);chk(t.includes(days[d]),'intro names '+days[d]);
 await pg.click('[data-th="begin"]');await sleep(150);
 let seen=new Set(),wrongs=0;
 for(let i=0;i<14;i++){const st=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return T&&!T.fin?{ok:T.q.opts.map(o=>o.ok),f:T.q.fam,key:T.key}:null});if(!st)break;seen.add(st.f);
  const w=(i===2);const idx=w?st.ok.findIndex(o=>!o):st.ok.findIndex(o=>o);await pg.click(`[data-th="opt"][data-i="${idx}"]`);await pg.click('[data-th="check"]');await sleep(100);await pg.click('[data-th="next"]');await sleep(100)}
 const f=await pg.evaluate(()=>({g:EmberIsle.state().day.geo,key:EmberIsle.Trial._t()&&EmberIsle.Trial._t().key,txt:document.body.innerText}));
 chk(f.g==='done'&&f.txt.includes(days[d]+' done'),d+' finishes with '+days[d]+' done');
 const fams=[...seen];const pre={'Map Quest':'geo','Word Quest':'eng','Science Quest':'sci'}[days[d]];
 chk(fams.every(x=>x.startsWith(pre==='geo'?'geo':'geo'===pre?'':pre==='eng'?'eng':'sci')),d+' questions come from the right subject: '+fams.join(','));
 await h.b.close()}
// Sunday: chooser
{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-20T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Merryn');
 await pg.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await pg.evaluate(()=>{EmberIsle.state().day.trained=true;EmberIsle.Trial.startGeo()});await sleep(200);
 chk(await pg.evaluate(()=>document.querySelectorAll('[data-th="geosub"]').length)===3,'Sunday shows three choices');
 await pg.click('[data-th="geosub"][data-k="geosci"]');await sleep(200);chk((await pg.evaluate(()=>document.body.innerText)).includes('Science Quest'),'Sunday pick starts Science Quest');await h.b.close()}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
