const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768},pin:'2026-12-31T12:00:00'});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=Array.from({length:12},(_,i)=>'2026-12-'+String(10+i).padStart(2,'0'));S.story={ch:{},clues:[],seen:true}});
 const shot=async(n)=>{await sleep(900);await page.screenshot({path:`pshots/cr/${n}.png`,clip:{x:292,y:84,width:440,height:380}})};
 // home NPC
 await page.evaluate(()=>EmberIsle.Village.refresh());await page.evaluate(()=>EmberIsle.Village.warp(24.5,16.2));await shot('home_npc');
 // home story spot ch9 step2
 await page.evaluate(()=>{const S=EmberIsle.state();S.story.ch={9:{step:2,done:false}};EmberIsle.Village.refresh()});await page.evaluate(()=>EmberIsle.Village.warp(21.5,14.2));await shot('home_ch9');
 await page.evaluate(()=>{const S=EmberIsle.state();S.story.ch={};EmberIsle.Village.refresh()});
 await page.evaluate(()=>EmberIsle.Village.travelTo('snow'));await sleep(9000);
 await page.evaluate(()=>EmberIsle.Village.warp(18.6,16.6));await shot('snow_npc');
 for(const [n,st,x,y] of [[8,0,22,9],[10,1,20,11]]){
  await page.evaluate(([n,st])=>{const S=EmberIsle.state();S.story.ch={};S.story.ch[n]={step:st,done:false};EmberIsle.Village.refresh()},[n,st]);
  await page.evaluate(([x,y])=>EmberIsle.Village.warp(x+.5,y+2.5),[x,y]);await shot(`snow_ch${n}`)}
 console.log('errs',JSON.stringify(errs));await b.close()})();
