const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.settings.stretch=true});
 const r=await page.evaluate(()=>{const bad=[];let n=0;const gcd=(a,b)=>b?gcd(b,a%b):a;
  const txt=h=>h.replace(/<div class="fstrips">[\s\S]*$/,'').replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g,'[$1/$2]');
  for(const t of ['fread','feq','fadd','fdiff'])for(let i=0;i<1500;i++){const q=EmberIsle.Stretch.make(t);n++;
   if(!q.ch.includes(q.ans))bad.push([t,'noans']);if(new Set(q.ch).size!==3)bad.push([t,'dup',q.ch]);if(q.ch.some(c=>!(c>0)))bad.push([t,'nonpos',q.ch]);
   if(!q.expl||q.rung<8)bad.push([t,'meta']);
   const s=txt(q.text);let m;
   if(t==='feq'){m=s.match(/\[(\d+)\/(\d+)\] = \[\?\/(\d+)\]/);const a=+m[1],b=+m[2],c=+m[3];if(!(c%b===0)||a*c/b!==q.ans||a>=b)bad.push([t,'math',s,q.ans])}
   if(t==='fadd'){m=s.match(/\[(\d+)\/(\d+)\] ([+−]) \[(\d+)\/(\d+)\] = \[\?\/(\d+)\]/);const a=+m[1],d=+m[2],b=+m[4];const e=m[3]==='+'?a+b:a-b;if(d!==+m[5]||d!==+m[6]||e!==q.ans||e<=0||(m[3]==='+'&&e>d))bad.push([t,'math',s,q.ans])}
   if(t==='fdiff'){m=s.match(/\[(\d+)\/(\d+)\] ([+−]) \[(\d+)\/(\d+)\] = \[\?\/(\d+)\]/);const a=+m[1],b=+m[2],c=+m[4],d=+m[5],D=+m[6];if(D!==Math.max(b,d)||D%b||D%d)bad.push([t,'D',s]);const e=m[3]==='+'?a*D/b+c*D/d:a*D/b-c*D/d;if(e!==q.ans||e<=0||(m[3]==='+'&&e>D))bad.push([t,'math',s,q.ans,e])}
   if(t==='fread'){const F=q.fline,v=q.ans;if(F.pos!==v||v<1||v>F.d*F.max)bad.push([t,'pos',F]);if(!q.ch.every(c=>q.lab[c]&&q.lab[c].includes('<span>'+F.d+'</span>')))bad.push([t,'lab'])}}
  return {n,bad:bad.slice(0,6),nbad:bad.length}});
 console.log(JSON.stringify(r));ok(r.nbad===0&&r.n===6000,'fraction questions are correct ('+r.n+')');
 // drive one of each type on screen, then the week setting and rung unlocking
 const shots=[];
 for(const t of ['fread','feq','fadd','fdiff']){
  await page.evaluate(t=>{EmberIsle.Stretch.open(1,'set');const x=EmberIsle.Stretch._x();x.queue[0]=EmberIsle.Stretch.make(t);EmberIsle.state().settings.weekTopic='fractions';document.querySelector('.sheet')&&0},t);
  await page.evaluate(()=>{EmberIsle.Stretch.open(1,'set')});
  await page.evaluate(t=>{const x=EmberIsle.Stretch._x();x.queue[0]=EmberIsle.Stretch.make(t);x.s=undefined},t).catch(()=>{});
 }
 await page.evaluate(()=>{EmberIsle.state().settings.weekTopic='fractions'});
 ok(await page.evaluate(()=>EmberIsle.Stretch.rungsOpen()>=1),'rungs report');
 // full run: a fraction question on screen, answer it
 await page.evaluate(()=>{EmberIsle.Stretch.open(4,'set');const x=EmberIsle.Stretch._x();['fread','feq','fadd','fdiff'].forEach((t,i)=>x.queue[i]=EmberIsle.Stretch.make(t))});
 await page.evaluate(()=>EmberIsle.Stretch.open(4,'set'));
 await page.evaluate(()=>{const x=EmberIsle.Stretch._x();['fread','feq','fadd','fdiff'].forEach((t,i)=>x.queue[i]=EmberIsle.Stretch.make(t));document.querySelector('[data-sx="close"]');});
 await page.evaluate(()=>{const X=EmberIsle.Stretch._x();X.cur=0});
 for(let k=0;k<4;k++){
  await page.evaluate(()=>{EmberIsle.Stretch.open&&0});
  await sleep(200);
  await page.evaluate(()=>{const t=document.querySelector('[data-sx="type"]');t&&t.click()});await sleep(200);
  const ans=await page.evaluate(()=>EmberIsle.Stretch._x().queue[EmberIsle.Stretch._x().cur].ans);
  if(k===0||k===3)await page.screenshot({path:`pshots/fr_${k}.png`});
  await page.click(`[data-sx="pick"][data-v="${ans}"]`);await sleep(300);
  await page.click('[data-sx="next"]');await sleep(300)}
 console.log('errs',JSON.stringify(errs));await b.close()})();
