const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
function house(c,r){ // a simple house in a c x r plot
  const p={};const x0=1,y0=1,x1=c-2,y1=r-2;
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const edge=(i===x0||i===x1||j===y0||j===y1);p[i+','+j]=edge?'wallW':'floor'}
  const mid=Math.floor((x0+x1)/2);p[mid+','+y1]='door';p[(x0+2)+','+y1]='window';p[(x1-2)+','+y1]='window';
  for(let i=x0;i<=x1;i++)p[i+','+(y0-1)]='roof';
  return p}
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(h=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];S.yard={stock:{plank:60,stone:40,straw:40,rope:20,cloth:20},p:{},crate:'',name:'',intro:true,size:'house'};EmberIsle.Village.travelTo('yard')});
 await sleep(7000);
 await ev(h=>{const S=EmberIsle.state();S.yard.p=h;S.yard.size='house'},house(12,8));
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(700);
 ok(await ev(()=>!!document.getElementById('ydcv')),'editor opens for a house');
 const dim=await ev(()=>{const c=document.getElementById('ydcv');return [c.width,c.height,c.style.width]});console.log('canvas',dim);
 ok(dim[0]===12*60&&dim[1]===8*60,'house canvas 12x8 at 60px');
 await page.screenshot({path:'pshots/bu_editor_house.png'});
 // raise without a door is refused (take the door out first)
 await page.click('[data-yd="raise"]');await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:60000});await sleep(300);
 const st=await ev(()=>({z:EmberIsle.Village.zone().id,pl:!!EmberIsle.Village.yard.place()}));console.log(JSON.stringify(st));
 ok(st.z==='town'&&st.pl,'raised: now in town with a ghost');
 await page.screenshot({path:'pshots/bu_place1.png'});
 // tap somewhere valid; commit
 await ev(()=>{const pl=EmberIsle.Village.yard.place();EmberIsle.Village.tapTile(pl.gx+1,pl.gy+1)});await sleep(300);
 await page.screenshot({path:'pshots/bu_place2.png'});
 const ghost=await ev(()=>{const p=EmberIsle.Village.yard.place();return {ok:p.ok,gx:p.gx,gy:p.gy,fw:p.fw,fh:p.fh}});console.log(JSON.stringify(ghost));
 await page.click('[data-yd="pl-go"]');await sleep(500);
 await page.screenshot({path:'pshots/bu_placed.png'});
 const after=await ev(()=>{const y=EmberIsle.state().yard;return {n:y.town.length,p:Object.keys(y.p).length,size:y.size,b:y.town[0]&&{x:y.town[0].x,y:y.town[0].y,fw:y.town[0].fw,fh:y.town[0].fh,n:y.town[0].n}}});console.log(JSON.stringify(after));
 ok(after.n===1&&after.p===0&&after.size==='','building placed, plot empty, size cleared');
 await sleep(1500);
 ok(await ev(()=>!!document.querySelector('[data-yd="sv-ans"]')),'surveyor question shown');
 await page.screenshot({path:'pshots/bu_survey.png'});
 // answer: find right option
 const q=await ev(()=>{const s=EmberIsle.Village.yard.TW.sv;return {ans:s.qs[0].ans,text:s.qs[0].text}});console.log(JSON.stringify(q));
 await page.click(`[data-yd="sv-ans"][data-v="${q.ans}"]`);await sleep(200);
 await page.screenshot({path:'pshots/bu_survey2.png'});
 await page.click('[data-yd="sv-next"]');await sleep(200);
 await page.click('[data-yd="sv-skip"]');await sleep(500);
 await page.screenshot({path:'pshots/bu_done.png'});
 console.log('dlg:',await ev(()=>document.getElementById('vdtxt').textContent));
 // go inside
 await page.click('#vdbtn button');await page.waitForFunction(()=>EmberIsle.Village.zone().room&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});await sleep(500);
 const inz=await ev(()=>({z:EmberIsle.Village.zone().id,room:EmberIsle.Village.zone().room}));console.log(JSON.stringify(inz));
 ok(inz.room,'inside the building');
 await sleep(1500);
 await page.screenshot({path:'pshots/bu_inside.png'});
 console.log('errs',JSON.stringify(errs));await b.close()})();
