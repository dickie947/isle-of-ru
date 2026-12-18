const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
async function answer(pg,right){const kk=await pg.evaluate(()=>EmberIsle.Trial._t().q.kind);if(kk==='work'){await pg.evaluate(()=>{const T=EmberIsle.Trial._t(),f=EmberIsle.Trial.gen.MATHS[0],q=f.gen(2);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=2;T.q=q;EmberIsle.Trial._render()})}
 const o=await pg.evaluate(()=>{const T=EmberIsle.Trial._t(),q=T.q;return {fam:q.fam,html:q.html+'|'+q.expl,again:!!q.again,kind:q.kind,n:q.n||1,okIdx:q.opts?q.opts.map((x,i)=>x.ok?i:-1).filter(i=>i>=0):[],badIdx:q.opts?q.opts.map((x,i)=>!x.ok?i:-1).filter(i=>i>=0):[],ans:q.kind==='typed'?String(q.ans):null}});
 if(o.kind==='typed')await pg.fill('#thty',right?o.ans:String(+o.ans+7));else{const pick=right?o.okIdx:o.badIdx.slice(0,o.n);for(const i of pick)await pg.click(`[data-th="opt"][data-i="${i}"]`)}
 await pg.click('[data-th="check"]');await sleep(150);return o}
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-14T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 await ev(()=>EmberIsle.Trial.start());await sleep(300);await pg.click('[data-th="begin"]');await sleep(300);
 ok(await ev(()=>!EmberIsle.Trial._t().exam),'Monday maths is not the hidden-answers mock');
 // wrong, wrong, then right on the same type
 const a=await answer(pg,false);let t=await ev(()=>document.body.innerText);
 ok(/Not this time/.test(t)&&/How it works/.test(t)&&/the same kind of question again with new numbers/.test(t),'a wrong answer shows how it works and says the same kind comes next');
 await pg.click('[data-th="next"]');await sleep(200);
 const b=await ev(()=>{const q=EmberIsle.Trial._t().q;return {fam:q.fam,html:q.html+'|'+q.expl,again:q.again,banner:/new numbers/.test(document.body.innerText)}});
 ok(b.fam===a.fam&&b.again&&b.html!==a.html,'the next question is the same type ('+a.fam+') with different numbers');
 ok(b.banner,'a note says same kind, new numbers');
 await answer(pg,false);await pg.click('[data-th="next"]');await sleep(200);
 const c=await ev(()=>{const q=EmberIsle.Trial._t().q;return {fam:q.fam,html:q.html+'|'+q.expl,again:q.again}});
 ok(c.fam===a.fam&&c.again&&c.html!==a.html&&c.html!==b.html,'wrong again gives a third try, different again');
 await answer(pg,false);await pg.click('[data-th="next"]');await sleep(200);
 const d=await ev(()=>({again:EmberIsle.Trial._t().q.again,fam:EmberIsle.Trial._t().q.fam}));
 console.log('after three wrong',JSON.stringify(d));
 ok(!d.again,'after three tries it moves on');
 // right after wrong: "You used the method"
 await answer(pg,false);await pg.click('[data-th="next"]');await sleep(200);
 await answer(pg,true);t=await ev(()=>document.body.innerText);
 ok(/Yes!\s*You used the method/.test(t),'getting the repeat right says so');
 await pg.click('[data-th="next"]');await sleep(200);
 ok(await ev(()=>!EmberIsle.Trial._t().q.again),'then it moves on to a new question');
 const tot=await ev(()=>EmberIsle.Trial._t().total);ok(tot>8,'the sitting grows so the repeats do not eat the 8 (total '+tot+')');
 // Saturday mock stays hidden
 await h.b.close();
 const h2=await open({viewport:{width:1024,height:768},pin:'2026-12-19T12:00:00'});const p2=h2.page;await p2.waitForFunction(()=>window.EmberIsle);await create(p2);
 await p2.evaluate(()=>{EmberIsle.state().day.trained=true;EmberIsle.state().settings.timed=false});
 await p2.evaluate(()=>EmberIsle.Trial.start());await sleep(300);await p2.click('[data-th="begin"]');await sleep(300);
 await answer(p2,false);await sleep(200);
 ok(await p2.evaluate(()=>EmberIsle.Trial._t().exam&&!EmberIsle.Trial._t().again&&!/Not this time/.test(document.body.innerText)),'Saturday mock sitting still hides answers and does not repeat');
 console.log('errs',JSON.stringify(h.errs));await h2.b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
