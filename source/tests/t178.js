const {open,create,sleep}=require('./th.js');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const setup=async(chState)=>{const {b,page,errs}=await open({viewport:{width:1024,height:768},pin:'2026-12-27T12:00:00'});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(st=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.embers=0;S.story=st},chState);
 await page.evaluate(()=>EmberIsle.Village.refresh());await sleep(2500);for(let k=0;k<3;k++){const ok1=await page.$('#vdbtn button');if(ok1&&await ok1.isVisible()){await ok1.click();await sleep(600)}}return {b,page,errs}};
const base=n=>({ch:Object.assign({1:{step:4,done:true},2:{step:4,done:true}},n),clues:[],seen:true});
(async()=>{
 {const {b,page}=await setup(base({}));ok(!(await page.evaluate(()=>{const e=document.getElementById('vstgo');return !!(e&&!e.hidden&&e.offsetParent)})),'no next-clue button before a chapter is started');await b.close()}
 const spots=[[19,11,9.5,12.5],[21,14,9.5,12.5],[16,12,21.5,13.5],[10,12,21.5,13.5]];
 for(let i=0;i<4;i++){const {b,page,errs}=await setup(base({3:{step:i,done:false}}));
  const vis=await page.evaluate(()=>{const e=document.getElementById('vstgo');return {v:!!(e&&!e.hidden&&e.offsetParent),t:e&&e.innerText}});
  ok(vis.v&&/next clue/i.test(vis.t),`clue ${i+1}: button shows ("${vis.t}")`);
  await page.evaluate(([x,y])=>EmberIsle.Village.warp(x,y),[spots[i][2],spots[i][3]]);await sleep(600);
  const d0=await page.evaluate(([x,y])=>{const [ti,tj]=EmberIsle.Village.ptile();return Math.hypot(ti-x,tj-y)},[spots[i][0],spots[i][1]]);
  const t0=Date.now();await page.click("#vstgo",{force:true});let d=99;
  for(let k=0;k<90;k++){await sleep(500);d=await page.evaluate(([x,y])=>{const [ti,tj]=EmberIsle.Village.ptile();return Math.hypot(ti-x,tj-y)},[spots[i][0],spots[i][1]]);if(d<=2.3)break}
  ok(d<=2.3,`clue ${i+1} ('+((Date.now()-t0)/1000).toFixed(0)+'s): from ${d0.toFixed(1)} tiles away to ${d.toFixed(1)} tiles from the marker at ${spots[i][0]},${spots[i][1]}`);
  ok(!errs.length,'no errors');await b.close()}
 {const {b,page}=await setup(base({3:{step:9,done:true},4:{step:9,done:true},5:{step:9,done:true},6:{step:9,done:true},7:{step:0,done:false}}));
  await page.click('#vstgo',{force:true});await sleep(500);const toast=await page.evaluate(()=>document.getElementById('vtoast').innerText);ok(/Snowcap Isle/.test(toast),'on the wrong island it explains: '+toast);await b.close()}
 {const n={};for(let k=3;k<=10;k++)n[k]={step:9,done:true};const {b,page}=await setup(base(n));ok(!(await page.evaluate(()=>{const e=document.getElementById('vstgo');return !!(e&&!e.hidden&&e.offsetParent)})),'button hides when every chapter is finished');await b.close()}
 console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
