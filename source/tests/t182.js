const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768},pin:'2026-12-27T12:00:00'});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=Array.from({length:12},(_,i)=>'2026-12-'+String(10+i).padStart(2,'0'));S.embers=0;S.story={ch:{},clues:[],seen:true}});
 const chs=await page.evaluate(()=>EmberIsle.Village.st.CHAPTERS.filter(c=>c.n>=3).map(c=>({n:c.n,spots:c.spots.map(p=>({x:p.x,y:p.y,z:p.z||'home',cast:p.cast||p.spr}))})));
 for(const z of ['home','snow']){
  if(z==='snow'){await page.evaluate(()=>EmberIsle.Village.travelTo('snow'));await sleep(9000);await page.evaluate(()=>{EmberIsle.Village.refresh()})}
  for(const c of chs)for(let i=0;i<c.spots.length;i++){const p=c.spots[i];if(p.z!==z)continue;
   await page.evaluate(([n,i])=>{const S=EmberIsle.state();S.story.ch={};S.story.ch[n]={step:i,done:false};EmberIsle.Village.refresh()},[c.n,i]);
   await page.evaluate(([x,y])=>EmberIsle.Village.warp(x+.5,y+2.5),[p.x,p.y]);await sleep(900);
   await page.screenshot({path:`pshots/spots2/c${c.n}_${i}_${z}.png`,clip:{x:352,y:104,width:320,height:320}});
   console.log(c.n,i,z,p.cast,p.x,p.y)}}
 console.log('errs',JSON.stringify(errs));await b.close()})();
