const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a','b','c','d','e','f'];S.embers=0;S.story={ch:{1:{step:4,done:true,doneDays:0},2:{step:4,done:true,doneDays:1}},clues:[],seen:true};EmberIsle.Village.refresh()});await sleep(1500);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 const info=()=>page.evaluate(()=>{const s=EmberIsle.Village.scn();return {on:s.on,i:s.i,wait:s.wait&&(s.wait.kind+':'+s.wait.who),held:s.held,actors:Object.values(s.actors).map(a=>a.who+'@'+a.x.toFixed(1)+','+a.y.toFixed(1)+(a.moving?'*':'')),props:s.props.map(p=>p.id)}});
 const btns=async()=>{await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:15000}).catch(()=>{});await sleep(200);return page.evaluate(()=>({t:document.getElementById('vdtxt').innerText.replace(/\n/g,' '),l:[...document.querySelectorAll('#vdbtn button')].map(x=>x.innerText)}))};
 const clk=async l=>{const s=await btns();const i=s.l.findIndex(x=>x.startsWith(l));if(i<0){console.log('NOBTN',l,s.l,s.t.slice(0,60));return false}await page.evaluate(i=>document.querySelectorAll('#vdbtn button')[i].click(),i);await sleep(300);return true};
 const shot=n=>page.screenshot({path:'pshots/'+n+'.png'});
 // walk to the tin star
 await page.evaluate(()=>EmberIsle.Village.warp(25.5,16.6));await sleep(900);await shot('sc_star');
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:start:1'));console.log('start:',(await btns()).t.slice(0,80));await clk('Start the scene');
 // pump through say pages until a wait appears
 const pump=async(max=30)=>{for(let g=0;g<max;g++){await sleep(500);const s=await info();if(s.wait||!s.on)return s;const bt=await page.evaluate(()=>{const d=document.getElementById('vdlg');return d&&!d.hidden&&document.querySelectorAll('#vdbtn button').length>0});if(bt){const x=await btns();console.log('  say:',x.t.slice(0,90),'|',x.l.join(','));await clk(x.l[0])}}return info()};
 let s=await pump();console.log('1:',JSON.stringify(s));await shot('sc_daddy');
 // tap daddy without lid: hint
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:tap'));console.log('hint:',(await btns()).t.slice(0,90));await clk('OK');
 // pick the lid then deliver
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:pick'));await sleep(300);console.log('held',(await info()).held);await shot('sc_held');
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:tap'));console.log('thanks:',(await btns()).t.slice(0,80));await clk('Next');
 s=await pump();console.log('2:',JSON.stringify(s));await sleep(3000);await shot('sc_crumpet');
 s=await pump();console.log('2b:',JSON.stringify(await info()));
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:tap'));s=await pump();console.log('3 (after cue andy):',JSON.stringify(s));
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:pick'));await page.evaluate(()=>EmberIsle.Village.runAct('scene:tap'));await clk('Next');
 s=await pump();console.log('4:',JSON.stringify(s));
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:tap'));s=await pump(40);console.log('end:',JSON.stringify(s),'embers',await page.evaluate(()=>EmberIsle.state().embers));
 await sleep(600);const e=await btns();console.log('final:',e.t.slice(0,110));await clk('Lovely');
 // replay same day: no embers
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:start:1'));await clk('Start the scene');
 for(let k=0;k<2;k++){await pump(40);}
 console.log('errs',JSON.stringify(errs));await b.close()})();
