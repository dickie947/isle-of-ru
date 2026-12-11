/* Mini update 6a: new stretch rungs (N4, N5, B1-B3) have correct keys; "This week at school" opens and leads the topic */
const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const out=await page.evaluate(()=>{const R={bad:[],n:0,types:{}};const St=EmberIsle.Stretch;
  for(const t of ['mulneg','sqneg','mixneg','bidm1','bidm2','bidm3'])for(let i=0;i<1500;i++){const q=St.make(t);R.n++;R.types[t]=(R.types[t]||0)+1;
   let v;try{v=Function('return ('+q.text.replace(/\s*=\s*\?\s*$/,'').replace(/×/g,'*').replace(/−/g,'-').replace(/²/g,'**2')+')')()}catch(e){R.bad.push(t+' unparsable '+q.text);continue}
   if(v!==q.ans)R.bad.push(t+' key '+q.ans+' != '+v+' for '+q.text);
   if(new Set(q.ch).size!==3||!q.ch.includes(q.ans))R.bad.push(t+' choices '+q.ch+' for '+q.text);
   if(q.ch.some(c=>!Number.isInteger(c)))R.bad.push(t+' non-integer choice');
   if(!q.expl||/NaN|undefined/.test(q.text+q.expl))R.bad.push(t+' text '+q.text);
   if(q.line!==null)R.bad.push(t+' has a line')}
  return R});
 console.log('questions',out.n,JSON.stringify(out.types));const bad=[...new Set(out.bad)];console.log('problems',bad.length);bad.slice(0,15).forEach(x=>console.log(' -',x));
 // setting: week topic opens bidmas rungs at once and leads the mix
 const r=await page.evaluate(()=>{const S=EmberIsle.state(),St=EmberIsle.Stretch;S.stretch=null;const base=St.rungsOpen();S.settings.weekTopic='bidmas';const types={};
  St.open(40,'set');const q=St._x().queue;q.forEach(x=>types[x.t]=(types[x.t]||0)+1);return {base,topic:types}});
 console.log('base rungs open',r.base,'with BIDMAS this week:',JSON.stringify(r.topic));
 const bidm=Object.entries(r.topic).filter(([k])=>/^bidm/.test(k)).reduce((a,[,v])=>a+v,0);console.log('bidmas share',bidm,'of 40');
 await page.evaluate(()=>{EmberIsle.state().settings.weekTopic='';document.querySelector('.sheet')&&0});
 // Grown-ups shows the buttons
 await page.evaluate(()=>{EmberIsle.Stretch.state();});
 console.log('errs',errs);await b.close();process.exit(bad.length||bidm<18?1:0)})();
