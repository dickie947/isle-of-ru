const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a','b','c','d','e','f'];S.embers=0;S.story={ch:{1:{step:4,done:true,doneDays:0},2:{step:4,done:true,doneDays:1}},clues:[],seen:true};EmberIsle.Village.refresh()});await sleep(1500);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 const info=()=>page.evaluate(()=>{const s=EmberIsle.Village.scn();return {on:s.on,i:s.i,wait:s.wait&&(s.wait.kind+':'+s.wait.who),actors:Object.values(s.actors).map(a=>a.who+'@'+a.x.toFixed(0)+','+a.y.toFixed(0)+(a.moving?'*':'')),puz:s.puz}});
 const btns=async()=>{await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:15000}).catch(()=>{});await sleep(200);return page.evaluate(()=>({t:document.getElementById('vdtxt').innerText.replace(/\n/g,' '),l:[...document.querySelectorAll('#vdbtn button')].map(x=>x.innerText)}))};
 const clkI=async i=>{await page.evaluate(i=>document.querySelectorAll('#vdbtn button')[i].click(),i);await sleep(350)};
 const shot=n=>page.screenshot({path:'pshots/'+n+'.png'});
 await page.evaluate(()=>EmberIsle.Village.warp(13.5,16.6));await sleep(800);await shot('sc2_star');
 await page.evaluate(()=>EmberIsle.Village.runAct('scene:start:2'));let x=await btns();await clkI(0);
 let tapped=0,solved=0;
 for(let g=0;g<120;g++){await sleep(450);const s=await info();if(!s.on)break;
   const open=await page.evaluate(()=>{const d=document.getElementById('vdlg');return d&&!d.hidden&&document.querySelectorAll('#vdbtn button').length>0});
   if(open){const x=await btns();
     if(x.l.length>=3&&x.l.every(v=>/^-?\d+$/.test(v.trim()))){console.log('  puzzle:',x.t.slice(0,110).replace(/\s+/g,' '),'|',x.l.join(','));
       for(let k=0;k<x.l.length;k++){await btns();await clkI(k);await sleep(1500);const y=await page.evaluate(()=>{const d=document.getElementById('vdlg');return d&&!d.hidden?document.getElementById('vdtxt').innerText.slice(0,10):'closed'});if(y!=='Not quite.'&&!/^Not quite/.test(y)){solved++;break}}
       continue}
     console.log('  say:',x.t.slice(0,80));await clkI(0);continue}
   if(s.wait&&s.wait.startsWith('cue')){const mv=s.actors.some(a=>a.endsWith('*'));if(!mv){tapped++;console.log('cue',s.wait,JSON.stringify(s.actors));await shot('sc2_cue'+tapped);await page.evaluate(()=>EmberIsle.Village.runAct('scene:tap'))}}}
 console.log('tapped',tapped,'solved',solved,'embers',await page.evaluate(()=>EmberIsle.state().embers),'final',JSON.stringify(await info()));
 console.log('errs',JSON.stringify(errs));await b.close()})();
