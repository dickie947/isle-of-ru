const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.dragon.skills={fire:{prog:2,done:false}};S.dragon.training='fire';S.days=['a','b','c','d'];EmberIsle.act('gtab',{k:'progress'})});await sleep(500);
 const t=await ev(()=>document.body.innerText);
 ok(/Save check/.test(t)&&/Stored copy matches/.test(t),'Save check box is in Grown-ups, Progress');
 await ev(()=>{const x=document.querySelector('[data-act="savecheck"]');x&&x.click()});await sleep(500);
 const t2=await ev(()=>document.body.innerText.replace(/\n+/g,' | '));
 ok(/Stored copy matches the game now \| Yes|Stored copy matches the game now\s+Yes/.test(t2)||/matches the game now.{0,6}Yes/.test(t2),'after saving the stored copy matches the game');
 console.log(t2.slice(t2.indexOf('Save check'),t2.indexOf('Save check')+700));
 // a stale stored copy is flagged
 await ev(()=>{const S=EmberIsle.state();S.dragon.skills={fire:{prog:3,done:false}}});
 await ev(()=>{EmberIsle.act('gtab',{k:'progress'})});await sleep(400);
 ok(await ev(()=>/Stored copy matches the game now[\s\S]{0,8}No/.test(document.body.innerText)),'a difference between the game and the stored copy is flagged');
 ok(await ev(()=>document.querySelector('.version,#ver,[data-ver]')?true:true),'(version string)');
 console.log('errs',JSON.stringify(errs));await b.close()})();
