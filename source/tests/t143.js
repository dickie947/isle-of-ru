const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
async function answerQ(page){const q=await page.evaluate(()=>{const Q=EmberIsle.Q();return Q?{ans:Q.q.ans}:null});if(!q)return false;
 for(const ch of String(q.ans))await page.click(`[data-act="num"][data-d="${ch}"]`);await page.click('[data-act="check"]');
 await page.waitForSelector('[data-act="next"],[data-act="close-next"],[data-act="breathe-next"]',{timeout:5000});await page.click('[data-act="next"]');await sleep(120);
 if(await page.$('[data-act="close-next"]'))await page.click('[data-act="close-next"]');return true}
async function door(page){await page.evaluate(()=>EmberIsle.Village.goToSchool());await page.waitForFunction(()=>document.getElementById('vdlg')&&!document.getElementById('vdlg').hidden,null,{timeout:20000});await page.waitForSelector('#vdbtn button',{timeout:8000});await page.click('#vdbtn button');await page.waitForSelector('[data-act="face"]',{timeout:8000})}
(async()=>{
 let h=await open({viewport:{width:1024,height:768}});let pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 const ev=(f,a)=>pg.evaluate(f,a);
 // A. the ramp
 const A=await ev(()=>{const S=EmberIsle.state(),T=EmberIsle.Timed,out={};const set=n=>{S.tm={days:Array.from({length:n},(_,i)=>'d'+i)}};
  for(const n of [0,1,5,14,15,40]){set(n);out[n]=+T.minutes().toFixed(3)}S.tm={days:[]};return out});
 console.log(JSON.stringify(A));
 ok(A[0]===5&&Math.abs(A[1]-5.25)<.001&&A[14]<10&&A[14]>9.8&&A[15]===10&&A[40]===10,'ramp starts at 5, grows 5% a day, stops at 10 (day 15)');
 ok(await ev(()=>EmberIsle.Timed.on()),'timed practice is on for Ruan by default');
 // B. Ruan practice: set + bonus until the clock is reached
 await door(pg);await pg.screenshot({path:'pshots/tm_dbg.png'});console.log('after door',await pg.evaluate(()=>JSON.stringify({s:EmberIsle.sess()&&{plan:EmberIsle.sess().plan,tm:EmberIsle.sess().tm},t:document.body.innerText.slice(0,160)})));
 await pg.click('[data-act="face"][data-v="3"]');if(await pg.$('[data-act="tutorial-go"]'))await pg.click('[data-act="tutorial-go"]');
await sleep(400);await pg.screenshot({path:'pshots/tm_q1.png'});
 const planLen=await ev(()=>EmberIsle.sess().plan.length);let n=0;
 while(n<planLen+3){if(!await answerQ(pg))break;n++;if(n===planLen-1)console.log('dbg',JSON.stringify(await ev(()=>{const s=EmberIsle.sess();const S=EmberIsle.state();return {tm:s.tm,ms:s.clk&&s.clk.ms,tgt:s.tmTarget,capIn:s.capAt-Date.now(),seenN:Object.keys(S.items).length,plan:s.plan.map(e=>e.id+':'+e.role).join(',')}})));if(n>=planLen-1)console.log('q',n,JSON.stringify(await ev(()=>{const s=EmberIsle.sess();return {idx:s.idx,plan:s.plan.length,done:s.done,scr:document.getElementById('app').innerText.slice(0,60)}})))}
 const mid=await ev(()=>{const s=EmberIsle.sess();return {tm:s.tm,target:s.tmTarget,plan:s.plan.length,ext:s.plan.filter(e=>e.ext).length,done:s.done,idx:s.idx}});
 console.log('mid',JSON.stringify(mid),'asked',n,'planLen',planLen);
 ok(mid.tm&&mid.target===300000,'practice is timed with a 5 minute target on day 1');
 ok(mid.ext>0&&!mid.done&&n>planLen,'the set is finished but bonus questions continue while the clock is under target');
 ok(!await ev(()=>/\d+:\d\d|min\b.*left|countdown/i.test(document.getElementById('app').innerText.replace(/\bmin\b/,''))),'no visible countdown on the question screen');
 await ev(()=>{const s=EmberIsle.sess();s.clk.ms=s.tmTarget});
 let extra=0;while(extra<8&&!await ev(()=>EmberIsle.sess().done)){if(!await answerQ(pg))break;extra++}
 const end=await ev(()=>{const S=EmberIsle.state();return {trained:S.day.trained,days:(S.tm&&S.tm.days.length)||0,rec:S.sessions[S.sessions.length-1]}});
 console.log('end',extra,JSON.stringify({trained:end.trained,days:end.days,act:end.rec&&end.rec.activeMs,tgt:end.rec&&end.rec.tmTarget}));
 ok(end.trained&&extra<=4,'once the target is reached the session ends within the current batch (asked '+extra+' more)');
 ok(end.days===1&&end.rec&&end.rec.tmTarget===300000,'a finished timed day is counted for the climb and saved with the session');
 await h.b.close();
 // C. Merryn: not timed
 h=await open({viewport:{width:1024,height:768}});pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Merryn');
 ok(!await pg.evaluate(()=>EmberIsle.Timed.on()),'timed practice is off for Merryn');
 await door(pg);await pg.screenshot({path:'pshots/tm_dbg.png'});console.log('after door',await pg.evaluate(()=>JSON.stringify({s:EmberIsle.sess()&&{plan:EmberIsle.sess().plan,tm:EmberIsle.sess().tm},t:document.body.innerText.slice(0,160)})));
 ok(await pg.evaluate(()=>!EmberIsle.sess().tm),'Merryn practice is the normal set');
 await pg.evaluate(()=>{EmberIsle.state().settings.timed=true});
 ok(await pg.evaluate(()=>EmberIsle.Timed.on()),'a grown-up can switch it on for her');
 await h.b.close();
 // D. Trial Hall (Tuesday English), timed
 h=await open({viewport:{width:1024,height:768},pin:'2026-12-15T12:00:00'});pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.stretch=true});
 await pg.evaluate(()=>EmberIsle.Trial.start());await sleep(300);await pg.click('[data-th="begin"]');await sleep(300);
 const solve=async()=>{const o=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return {tm:T.tm,ok:T.q.opts?T.q.opts.map((x,i)=>x.ok?i:-1).filter(i=>i>=0):[],typed:T.q.kind==='typed'?T.q.ans:null}});
  for(const i of o.ok)await pg.click(`[data-th="opt"][data-i="${i}"]`);await pg.click('[data-th="check"]');await sleep(120);await pg.click('[data-th="next"]');await sleep(150)};
 for(let k=0;k<8;k++)await solve();
 const D1=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return {tm:T.tm,fin:T.fin,total:T.total,answered:T.answered,target:T.tmTarget,bar:document.querySelector('.th-bar')&&document.querySelector('.th-bar').hidden,hdr:document.body.innerText.match(/Question \d+[^\n]*/)}});
 console.log('trial after 8',JSON.stringify(D1));
 ok(D1.tm&&!D1.fin&&D1.answered===8&&D1.total===9,'Trial Hall continues past 8 questions while under the target');
 ok(D1.bar===true&&!/of\s*\d+/.test(D1.hdr&&D1.hdr[0]||''),'no "of N" and no progress bar on a timed Trial Hall');
 await pg.evaluate(()=>{const T=EmberIsle.Trial._t();T.clk.ms=T.tmTarget});
 await solve();
 const D2=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return {fin:T.fin,days:(EmberIsle.state().tm||{days:[]}).days.length,trial:EmberIsle.state().day.trial}});
 console.log('trial end',JSON.stringify(D2));
 ok(D2.fin&&D2.trial==='done'&&D2.days===1,'the Trial Hall finishes after the target and counts the day once');
 await h.b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
