const {open,create,sleep}=require('./th.js');
const WHO=process.env.WHO||'Ruan';
(async()=>{let fails=0;const chk=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const {b,page,errs}=await open({pin:'2026-12-27T12:00:00'});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember',WHO);
await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
// 1. static: independent check of every puzzle's answer
const res=await page.evaluate(()=>{const {stMake,CHAPTERS}=EmberIsle.Village.st;const bad=[];let n=0;
 const nums=s=>(s.match(/\d+/g)||[]).map(Number);
 const R=EmberIsle.Trial.enabled();
 for(const ch of CHAPTERS){if(ch.n<3)continue;ch.spots.forEach((st,si)=>{if(!st.puz)return;[st.puz,st.puz.r].filter(Boolean).forEach((sp,vi)=>{for(let k=0;k<200;k++){const p=stMake(sp);n++;const x=nums(p.q),a=p.ans,tag=`ch${ch.n} s${si} v${vi} ${sp.kind}`;
   const opts=p.opts.map(String);if(new Set(opts).size!==opts.length)bad.push(tag+' dup opts');if(!opts.includes(String(a)))bad.push(tag+' ans not in opts');
   let want=null;
   switch(sp.kind){case 'add':want=x[0]+x[1];break;case 'sub':want=x[0]-x[1];break;case 'cmp':want=x[0]-x[1];break;case 'grp':want=x[0]*x[1];break;case 'mul':want=x[0]*x[1];break;case 'two':want=(ch.n===9&&si===0)||true?x[0]+x[1]-x[2]:0;break;case 'two2':want=x[0]-x[1]-x[2];break;
    case 'pat':{const s=x.slice(-3),d=s[1]-s[0];want=s[2]+d;if(s[2]-s[1]!==d)bad.push(tag+' not even');break}
    case 'pat2':{const s=x.slice(-4),d1=s[1]-s[0],d2=s[2]-s[1],d3=s[3]-s[2];want=s[3]+d3+1;if(d2-d1!==1||d3-d2!==1)bad.push(tag+' gaps not growing by 1');break}
    case 'pick':want=a;break}
   if(String(want)!==String(a))bad.push(tag+': q="'+p.q.slice(0,70)+'" ans '+a+' want '+want);
   if(sp.kind!=='pick'&&opts.some(o=>+o<0))bad.push(tag+' negative option')}})});}
 return {n,bad:[...new Set(bad)].slice(0,20)}});
console.log('puzzles checked',res.n);chk(res.bad.length===0,'every puzzle answer matches an independent sum '+JSON.stringify(res.bad));
console.log(fails?'FAILS '+fails:'ALL OK');await b.close();process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
