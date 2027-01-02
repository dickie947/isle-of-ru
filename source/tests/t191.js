const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2027-01-08T10:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{EmberIsle.state().settings.timed=true});
 await pg.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 await pg.evaluate(()=>EmberIsle.Trial.start());await sleep(300);
 ok(await pg.evaluate(()=>EmberIsle.Trial._t().name==='Creative Comprehension'),'Friday is Creative Comprehension (not maths fallback)');
 await pg.click('[data-th="begin"]');await sleep(300);
 let tabsSeen=0,fams=new Set();
 for(let i=0;i<10;i++){
  const info=await pg.evaluate(()=>{const T=EmberIsle.Trial._t(),q=T.q;return {fam:q.fam,tabs:q.tabs?q.tabs.length:0,kind:q.kind}});
  if(info.fam==='ccmap')await pg.screenshot({path:'pshots/ccmap'+i+'.png'});
  fams.add(info.fam);ok((info.tabs>=2||info.fam==='ccmap'),'question '+i+' ('+info.fam+') has '+info.tabs+' tabs');
  const t0=await pg.$eval('.cc-src',e=>e.innerText);
  if(info.tabs>=2){await pg.click('.cc-tab:nth-child(2)');await sleep(150);const t1=await pg.$eval('.cc-src',e=>e.innerText);ok(t1!==t0,'second tab shows different text');
   const sel=await pg.$eval('.cc-tab.on',e=>e.innerText);tabsSeen++;
   if(i===0)await pg.screenshot({path:'pshots/cc1.png'})}
  const opts=await pg.$$('[data-th="opt"],.th-opt');
  await pg.evaluate(()=>{const T=EmberIsle.Trial._t(),q=T.q;T.s.sel=[q.opts.findIndex(o=>!o.ok)]});await pg.evaluate(()=>EmberIsle.Trial._render());
  await pg.click('[data-th="check"]');await sleep(250);
  if(i===1)await pg.screenshot({path:'pshots/cc2.png'});
  const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(250)}
  if(await pg.evaluate(()=>!!EmberIsle.Trial._t().fin))break}
 console.log('families seen',[...fams].join(','));await h.b.close()})();
