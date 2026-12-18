const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-16T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 await pg.evaluate(()=>EmberIsle.Trial.start());await sleep(300);
 ok(await pg.evaluate(()=>EmberIsle.Trial._t().key==='reason'),'Wednesday is the reasoning day');
 await pg.click('[data-th="begin"]');await sleep(300);
 const fams=[];
 for(let k=0;k<8;k++){
  const o=await pg.evaluate(()=>{const T=EmberIsle.Trial._t(),q=T.q;return {fam:q.fam,kind:q.kind,ok:q.opts?q.opts.map((x,i)=>x.ok?i:-1).filter(i=>i>=0):[],typed:q.kind==='typed'?String(q.ans):null}});
  fams.push(o.fam);
  if(o.kind==='typed')await pg.fill('#thty',o.typed);else for(const i of o.ok)await pg.click(`[data-th="opt"][data-i="${i}"]`);
  await pg.click('[data-th="check"]');await sleep(120);await pg.click('[data-th="next"]');await sleep(150)}
 console.log(fams.join(' '));
 const nv=fams.filter(f=>f.startsWith('nv')).length;
 ok(nv===4&&fams.filter((f,i)=>f.startsWith('nv')===(i%2===1)).length===8,'questions alternate verbal and picture questions (4 of each): '+nv);
 ok(await pg.evaluate(()=>EmberIsle.Trial._t().fin),'the session finishes');
 await h.b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
