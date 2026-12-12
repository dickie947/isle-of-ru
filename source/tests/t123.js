const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Merryn');
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.embers=500;saveState()});
 await page.evaluate(()=>{const S=EmberIsle.state(),d=S.dragon;d.skills={};d.skills.fire={prog:0,done:false};d.training='fire';abilityTick();saveState()});
 await page.reload();await sleep(1500);
 console.log('after 1 tick+reload',JSON.stringify(await page.evaluate(()=>({sk:EmberIsle.state().dragon.skills,tr:EmberIsle.state().dragon.training,key:SAVE_KEY}))));
 await page.evaluate(()=>{abilityTick();abilityTick();saveState()});await page.reload();await sleep(1500);
 console.log('after 3 ticks+reload',JSON.stringify(await page.evaluate(()=>({sk:EmberIsle.state().dragon.skills,tr:EmberIsle.state().dragon.training,q:EmberIsle.state().msgQ}))));
 console.log(errs);await b.close()})();
