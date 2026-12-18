/* Trial Hall: the whole flow, the building gate, rest day, exam mode, parking, fast-answer replay, allowance */
const {open,create,sleep}=require('./th.js');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const {b,page,errs}=await open({pin:'2026-11-16T12:00:00'});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
 const ev=f=>page.evaluate(f);
 await ev(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.days=['a','b'];S.settings.stretch=false;EmberIsle.setToday('2026-11-16');S.day.trained=true;EmberIsle.save();EmberIsle.Village.refresh()});await sleep(1200);
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 ok(await ev(()=>EmberIsle.state().settings.allowMin===35),'Ruan allowance moved to 35 minutes');
 ok(await ev(()=>EmberIsle.Trial.enabled()),'Trial Hall on for Ruan');
 ok(await ev(()=>EmberIsle.Trial.todays().key==='maths'&&!EmberIsle.Trial.todays().rest),'Monday = Maths');
 ok(!(await ev(()=>EmberIsle.Trial.gateOK())),'Yard gate closed before the Trial Hall');
 ok((await ev(()=>EmberIsle.Trial.pill())).includes('Trial Hall'),'pill mentions the Trial Hall');
 const st=await ev(()=>{const z=EmberIsle.Village.ISLES.find(i=>i.id==='yard');return EmberIsle.Village.isleStatus(z)});
 ok(!st.ok&&/Trial Hall/.test(st.need),'map says the Yard needs the Trial Hall ('+st.need+')');
 await ev(()=>EmberIsle.Village.travelTo('yard'));await sleep(600);
 ok(await ev(()=>EmberIsle.Village.zone().id)==='home','flying to the Yard is refused');
 console.log('  dialog:',(await ev(()=>{const d=document.getElementById('vdlg');return d&&!d.hidden?document.getElementById('vdtxt').innerText.replace(/\n/g,' '):'(none)'})).slice(0,110));
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 // map sheet row
 await ev(()=>EmberIsle.Village.openMap());await sleep(400);
 ok(await ev(()=>/Needs.*Trial Hall/.test(document.querySelector('.sheet').innerText)),'map card shows "Needs today\'s Trial Hall"');
 await page.click('[data-act="close"]');await sleep(200);

 // ---- a full session, learn mode
 await ev(()=>EmberIsle.Trial.start());await sleep(300);
 ok(await ev(()=>/The Trial Hall/.test(document.querySelector('.sheet').innerText)&&/harder when you do well/.test(document.querySelector('.sheet').innerText)),'intro explains harder = winning');
 await page.click('[data-th="begin"]');await sleep(200);
 const answer=async(right=true)=>{
   if(await ev(()=>EmberIsle.Trial._t().q.kind)==='work'){await ev(()=>{const T=EmberIsle.Trial._t(),f=EmberIsle.Trial.gen.MATHS[0],q=f.gen(2);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=2;T.q=q;EmberIsle.Trial._render()})}
   const q=await ev(()=>{const T=EmberIsle.Trial._t();const q=T.q;return {kind:q.kind,ans:q.ans,ok:(q.opts||[]).map((o,i)=>o.ok?i:-1).filter(i=>i>=0),n:(q.opts||[]).length}});
   if(q.kind==='typed'){await page.fill('#thty',right?' '+q.ans+' ':'7777')}
   else if(right){for(const i of q.ok)await page.click(`[data-th="opt"][data-i="${i}"]`)}
   else{const w=[...Array(q.n).keys()].filter(i=>!q.ok.includes(i));const need=q.kind==='multi'?2:1;for(const i of w.slice(0,need))await page.click(`[data-th="opt"][data-i="${i}"]`)}
   await page.click('[data-th="check"]');return q};
 let qn=0,levels=[];
 // first question: chips visible, tap the right one
 ok(await ev(()=>!!document.querySelector('[data-th="chip"]')),'name-the-type chips are offered at first');
 await page.click('[data-th="chip"]');await sleep(100);
 ok(await ev(()=>/One small step/.test(document.querySelector('.sheet').innerText)),'chip tap shows the small step');
 for(let i=0;i<8;i++){
   levels.push(await ev(()=>EmberIsle.Trial._t().lv));
   const right=i!==2&&i!==3;                              // two wrong answers in the middle
   await answer(right);await sleep(150);
   const fb=await ev(()=>{const e=document.querySelector('.th-fb');return e?e.innerText.replace(/\n/g,' '):''});
   if(i===2)ok(/Not this time/.test(fb)&&/How it works/.test(fb),'wrong answer shows how it works'+(/tempting/.test(fb)?' and why it tempts':''));
   if(i===0)ok(/Yes/.test(fb),'right answer says yes');
   await page.click('[data-th="next"]');await sleep(150);}
 for(let k=0;k<12&&!(await ev(()=>/Trial Hall done/.test(document.querySelector('.sheet').innerText)));k++){await answer(true);await sleep(150);await page.click('[data-th="next"]');await sleep(150);}
 console.log('  levels per question:',levels.join(' '));
 ok(levels[0]===2&&Math.max(...levels)>=3,'difficulty rose after right answers');
 ok(await ev(()=>/Trial Hall done/.test(document.querySelector('.sheet').innerText)),'finish screen');
 ok(await ev(()=>/harder questions today|winning/i.test(document.querySelector('.sheet').innerText)),'finish screen says harder = winning');
 ok(await ev(()=>EmberIsle.state().day.trial==='done'),'day marked done');
 ok(await ev(()=>EmberIsle.state().embers)>=3,'+3 embers for finishing');
 ok(await ev(()=>EmberIsle.Trial.gateOK()),'Yard gate open after the Trial Hall');
 await page.click('[data-th="done"]');await sleep(300);
 await ev(()=>EmberIsle.Village.travelTo('yard'));await sleep(7000);
 ok(await ev(()=>EmberIsle.Village.zone().id)==='yard','now the Yard opens');
 ok((await ev(()=>EmberIsle.state().trial.n.q))>=8,'at least 8 questions recorded (repeats add more)');
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));

 // ---- parking and the second day (exam mode on Saturday)
 await ev(()=>{EmberIsle.setToday('2026-11-21');const S=EmberIsle.state();S.day.trained=true;EmberIsle.save()});
 ok(!(await ev(()=>EmberIsle.Trial.gateOK())),'new day: gate closed again');
 await ev(()=>EmberIsle.Trial.start());await sleep(300);
 ok(await ev(()=>/will not see the answers until the end/.test(document.querySelector('.sheet').innerText)),'Saturday is real-test mode');
 await page.click('[data-th="begin"]');await sleep(200);
 await page.click('[data-th="park"]');await sleep(150);
 ok(await ev(()=>EmberIsle.Trial._t().parked.length===1),'Park it parks one');
 for(let i=0;i<8;i++){
   const wrong=i%3===1;await answer(!wrong);await sleep(120);
   ok(i>0||await ev(()=>!document.querySelector('.th-fb')),i===0?'no feedback shown in real-test mode':'.');
 }
 await sleep(300);
 ok(await ev(()=>/Trial Hall done/.test(document.querySelector('.sheet').innerText)),'real-test mode finishes after 8 answers (parked one came back)');
 ok(await ev(()=>/Let us look back/.test(document.querySelector('.sheet').innerText)),'real-test mode ends with a look back at the misses');
 ok(await ev(()=>EmberIsle.state().trial.n.park===1),'park counted');
 await page.click('[data-th="done"]');await sleep(200);

 // ---- fast answers trigger a gentle replay
 await ev(()=>{EmberIsle.setToday('2026-11-17');const S=EmberIsle.state();S.day.trained=true;EmberIsle.save()});
 await ev(()=>EmberIsle.Trial.start());await sleep(300);await page.click('[data-th="begin"]');await sleep(200);
 for(let i=0;i<8;i++){await answer(true);await sleep(60);await page.click('[data-th="next"]');await sleep(60)}
 const fastN=await ev(()=>EmberIsle.state().trial.n.fast);
 ok(fastN>=3,'quick answers counted ('+fastN+')');
 ok(await ev(()=>/Look again/.test(document.querySelector('.sheet').innerText)),'gentle "Look again" offered');
 const embBefore=await ev(()=>EmberIsle.state().embers);
 await page.click('[data-th="replay"]');await sleep(300);
 ok(await ev(()=>/Looking again/.test(document.querySelector('.sheet').innerText)),'replay starts');
 for(let g=0;g<8;g++){if(!(await ev(()=>!!document.querySelector('[data-th="check"]'))))break;await answer(true);await sleep(60);await page.click('[data-th="next"]');await sleep(80)}
 ok(await ev(()=>/Well looked/.test(document.querySelector('.sheet').innerText)),'replay finishes kindly');
 ok(await ev(()=>EmberIsle.state().embers)===embBefore,'replay gives no extra embers');
 await page.click('[data-th="done"]');await sleep(200);

 // ---- rest day, Merryn, Grown-ups
 await ev(()=>{EmberIsle.setToday('2026-11-22')});
 ok(await ev(()=>EmberIsle.Trial.todays().rest&&EmberIsle.Trial.gateOK()),'Sunday: rest day, Yard open without Trial Hall');
 ok(await ev(()=>EmberIsle.Trial.pill().includes('Rest day')),'pill says rest day');
 await ev(()=>{EmberIsle.setToday('2026-11-18');EmberIsle.state().hero.name='Merryn';EmberIsle.state().settings.trial=undefined});
 ok(await ev(()=>!EmberIsle.Trial.enabled()&&EmberIsle.Trial.gateOK()),'Merryn: no Trial Hall, no extra gate');
 await ev(()=>{EmberIsle.state().hero.name='Ruan'});
 await ev(()=>EmberIsle.openGrownups('progress'));await sleep(400);
 ok(await ev(()=>/Trial Hall/.test(document.body.innerText)&&/Answered in under 2 seconds/.test(document.body.innerText)),'Grown-ups shows the Trial Hall report');
 console.log('page errors:',errs.length?errs:'none');if(errs.length)fails++;
 await page.screenshot({path:'pshots/th_grownups.png'});
 await b.close();console.log(fails?'FAILURES: '+fails:'ALL PASS');process.exit(fails?1:0)})();
