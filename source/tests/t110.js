const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];S.yard={stock:{plank:99,stone:99,straw:99,rope:9,cloth:9},p:{'2,3':'wallW','3,3':'window','4,3':'door','5,3':'wallS','6,3':'wallW','2,2':'roof','3,2':'roof','4,2':'roof','5,2':'roof','6,2':'roof','3,4':'floor','4,4':'floor','9,5':'hull','10,5':'hull','9,4':'mast','11,4':'sail','13,2':'tower','12,6':'fence','13,6':'gate','14,6':'fence'},crate:'',name:'',intro:true};EmberIsle.Village.travelTo('yard')});await sleep(6500);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(()=>EmberIsle.Village.warp(18,12));await sleep(1500);await page.screenshot({path:'pshots/yd_world.png'});
 // reachability: BFS from player over blocked grid to crate, sign, board neighbours
 const r=await page.evaluate(()=>{const V=EmberIsle.Village.state;const bl=V.blocked;return typeof bl});
 console.log('blocked type',r,'errs',JSON.stringify(errs));await b.close()})();
