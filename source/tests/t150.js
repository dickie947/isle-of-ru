const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a'];S.settings.stretch=false;S.settings.timed=false;
  const y=S.yard;y.size='hall';y.p={};y.rot={};
  for(let i=4;i<=10;i++){y.p[i+',4']='roof';y.p[i+',5']='roof';y.p[i+',6']='wallW';for(let j=7;j<=8;j++)y.p[i+','+j]='floor'}
  y.p['14,4']='roof';   // a separate roof
  EmberIsle.Village.refresh()});await sleep(800);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(()=>EmberIsle.Village.travelTo('yard'));await sleep(6500);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 const st=()=>page.evaluate(()=>{const V=EmberIsle.Village.state;const s=V;return JSON.stringify({})}); 
 const info=await page.evaluate(()=>{const {OBJ,P}=EmberIsle.Village.state;const r=OBJ.filter(o=>o.roof);return {n:r.length,groups:new Set(r.map(o=>o.rg)).size,y0:r[0]&&r[0].rc}});
 ok(info.n===15,'15 roof pieces tagged ('+info.n+')');ok(info.groups===2,'joined roofs form one group and the lone roof another ('+info.groups+')');
 // origin of plot in world
 const setP=(dx,dy)=>page.evaluate(([dx,dy])=>{const {OBJ,P}=EmberIsle.Village.state;const r=OBJ.filter(o=>o.roof).find(o=>o.rc[0]-0===o.rc[0]);const base=OBJ.filter(o=>o.roof);const o=base.find(q=>q.rg===base[0].rg);
   const x=(o.x/40)+dx,y=(o.y/40)+dy;P.x=x;P.y=y;return [x,y]},[dx,dy]);
 const alphas=()=>page.evaluate(()=>{const {OBJ}=EmberIsle.Village.state;const g=[...new Set(OBJ.filter(o=>o.roof).map(o=>o.rg))];return g.map(x=>+x.a.toFixed(2))});
 // stand just behind (above) a roof piece in the big group
 await page.evaluate(()=>{const {OBJ,P}=EmberIsle.Village.state;const r=OBJ.filter(o=>o.roof);const big=r.filter(o=>o.rg===r[0].rg);const o=big[Math.floor(big.length/2)];P.x=o.x/40;P.y=o.y/40-.5});
 await sleep(1500);let a=await alphas();console.log('alphas behind',a);
 ok(Math.min(...a)<.4,'the roof fades when the hero stands under it');ok(Math.max(...a)===1,'the other roof stays solid');
 await page.screenshot({path:'pshots/roof_faded.png'});
 await page.evaluate(()=>{const {P}=EmberIsle.Village.state;P.x=3;P.y=26});await sleep(1500);a=await alphas();
 ok(a.every(x=>x===1),'roofs come back when the hero walks away '+JSON.stringify(a));
 await page.screenshot({path:'pshots/roof_solid.png'});
 // editor lift
 await page.evaluate(()=>EmberIsle.Village.runAct('yard:build'));await sleep(800);
 ok(!!(await page.$('#ydlift')),'editor has a lift-the-roof button');
 const px=async()=>page.evaluate(()=>{const cv=document.getElementById('ydcv'),g=cv.getContext('2d'),t=cv.width/24;const d=g.getImageData(5*t,4*t-10,t,t).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s});
 const before=await px();await page.click('#ydlift');await sleep(200);const after=await px();
 ok(before!==after,'lifting the roof changes the drawing');
 ok(await page.evaluate(()=>EmberIsle.state().yard.p['5,4']==='roof'),'lifted roof pieces are not removed from the save');
 ok((await page.evaluate(()=>document.getElementById('ydlift').textContent))==='Put the roof back','button now offers to put it back');
 await page.screenshot({path:'pshots/roof_lift.png'});
 await page.click('#ydlift');await sleep(200);ok((await px())===before,'putting it back restores the drawing');
 await page.click('#ydlift');await sleep(100);await page.click('[data-yd="sel"][data-id="roof"]');await sleep(150);
 ok((await page.evaluate(()=>document.getElementById('ydlift').textContent))==='Lift the roof','choosing the roof tool brings the roof back');
 console.log('errs',JSON.stringify(errs));await b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
