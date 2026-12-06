/* Trial Hall: generators produce valid, unambiguous questions at every level */
const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const r=await page.evaluate(()=>{
  const T=EmberIsle.Trial,out={bad:[],counts:{},typed:0,multi:0,choice:0};
  const fams=T.gen.MATHS;
  for(const f of fams){out.counts[f.id]=0;
   for(let lv=1;lv<=4;lv++)for(let k=0;k<400;k++){
    let q;try{q=f.gen(lv)}catch(e){out.bad.push(f.id+' L'+lv+' threw '+e.message);break}
    out.counts[f.id]++;
    if(!q.html||!q.expl){out.bad.push(f.id+' L'+lv+' missing html/expl');continue}
    if(/NaN|undefined|Infinity/.test(q.html+q.expl+JSON.stringify(q.opts||''))){out.bad.push(f.id+' L'+lv+' NaN/undefined: '+q.html.slice(0,80));continue}
    if(q.kind==='typed'){out.typed++;if(q.ans==null||q.ans===''||/NaN/.test(q.ans))out.bad.push(f.id+' L'+lv+' typed ans '+q.ans)}
    else{
      const o=q.opts,okc=o.filter(x=>x.ok).length,want=q.kind==='multi'?q.n:1;
      if(q.kind==='multi')out.multi++;else out.choice++;
      const total=q.kind==='multi'?6:5;
      if(o.length!==total)out.bad.push(f.id+' L'+lv+' '+o.length+' options (want '+total+'): '+q.html.slice(0,60));
      if(okc!==want)out.bad.push(f.id+' L'+lv+' '+okc+' correct (want '+want+')');
      const ts=o.map(x=>x.t);if(new Set(ts).size!==ts.length)out.bad.push(f.id+' L'+lv+' duplicate option text');
      o.filter(x=>!x.ok).forEach(x=>{if(!x.why)out.bad.push(f.id+' L'+lv+' wrong option without reason: '+x.t)});
    }
   }}
  return out});
 console.log(JSON.stringify({counts:r.counts,typed:r.typed,multi:r.multi,choice:r.choice}));
 const uniq=[...new Set(r.bad)];console.log('problems:',uniq.length);uniq.slice(0,25).forEach(x=>console.log(' -',x));
 console.log('page errors:',errs.length?errs:'none');
 await b.close();process.exit(uniq.length?1:0)})();
