const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a','b','c','d','e'];S.embers=0});
 await page.evaluate(()=>{EmberIsle.Village.refresh()});await sleep(1200);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(()=>EmberIsle.Village.travelTo('green'));await sleep(8000);await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(400);
 const vis=()=>page.evaluate(()=>{const d=document.getElementById('vdlg');return d&&!d.hidden});
 const say=()=>page.evaluate(()=>document.getElementById('vdtxt').innerText);
 const btns=async()=>{try{await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:9000})}catch(e){return []}return page.$$eval('#vdbtn button',bs=>bs.map(x=>x.innerText))};
 const clickL=async(label)=>{await btns();const bs=await page.$$('#vdbtn button');for(const x of bs){if((await x.innerText()).startsWith(label)){await x.click();await sleep(300);return true}}console.log('NO BUTTON',label);return false};
 const q=async()=>{ // play the #vq quiz box until it closes
   for(let g=0;g<20;g++){await sleep(300);const open=await page.evaluate(()=>{const b=document.getElementById('vq');return b&&!b.hidden&&b.innerHTML.length>0});if(!open)return;
     const txt=await page.evaluate(()=>document.querySelector('.vq-eq').innerText);if(g===0)console.log('   Q:',txt.slice(0,110));
     const ok=await page.$('[data-vq="ok"]');if(ok){await ok.click();continue}
     const os=await page.$$('.vq-o:not([disabled])');if(os.length)await os[g%os.length].click()}};
 const shot=n=>page.screenshot({path:'pshots/'+n+'.png'});
 const sc=await page.evaluate(()=>EmberIsle.Village.zone().id);console.log('zone',sc);
 const spots={nanna:[14.6,17.7],murphy:[15.9,18.5]};
 for(const id of ['nanna','murphy']){
  await page.evaluate(([x,y])=>EmberIsle.Village.warp(x-.2,y+1.5),spots[id]);await sleep(900);await shot('cast_'+id);
  await page.evaluate((id)=>EmberIsle.Village.runAct('vill:'+id),id);await sleep(1200);
  console.log(id,'intro:',(await say()).slice(0,90).replace(/\n/g,' '),'|',JSON.stringify(await btns()));
    const L=await btns();const qb=L.find(x=>!/Bye|tips/i.test(x));await clickL(qb);await sleep(500);console.log('  story:',(await say()).slice(0,70).replace(/\n/g,' '));
  await clickL("Let's do it");await sleep(500);for(let k=0;k<3;k++)await q();
  await sleep(500);console.log('  done:',(await say()).slice(0,120).replace(/\n/g,' '));await clickL('Thank you').catch(()=>{});await sleep(400);
  console.log('  embers',await page.evaluate(()=>EmberIsle.state().embers),'done list',JSON.stringify(await page.evaluate(()=>EmberIsle.state().vill.done)));
 }
 await page.evaluate(()=>EmberIsle.Village.runAct('vill:murphy'));await sleep(900);console.log('murphy after quest:',JSON.stringify(await btns()));await clickL('Bye');
 // wait for a cloud, then fan it
 await page.evaluate(()=>EmberIsle.Village.warp(15.7,19.9));
 await page.waitForFunction(()=>document.getElementById('vtoast').classList.contains('on')&&/Pfffft|Parp|smells/.test(document.getElementById('vtoast').textContent),null,{timeout:45000});await sleep(1500);await shot('mn_cloud');
 await page.evaluate(()=>EmberIsle.Village.runAct('vill:murphy'));await sleep(900);const fb=await btns();console.log('with cloud:',JSON.stringify(fb));
 await clickL('Fan the cloud away');await sleep(800);console.log('fan:',(await say()).slice(0,120).replace(/\n/g,' '));await clickL('Phew');await sleep(800);console.log('nanna:',(await say()).slice(0,90));await clickL('Of course');await sleep(400);await shot('mn_fanned');
 await page.evaluate(()=>EmberIsle.Village.runAct('vill:murphy'));await sleep(900);console.log('no cloud buttons:',JSON.stringify(await btns()));await clickL('Bye');
 const r=await page.evaluate(()=>{const V=EmberIsle.Village.state,P=V.P,W=V.walk,B=V.blocked;const si=Math.floor(P.x),sj=Math.floor(P.y);const seen=new Set([si+','+sj]),q=[[si,sj]];while(q.length){const [i,j]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const x=i+a,y=j+c;if(x<0||y<0||x>=W[0].length||y>=W.length)return;if(!W[y][x]||B[y][x]||seen.has(x+','+y))return;seen.add(x+','+y);q.push([x,y])})}
   const near=(cx,cy)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(seen.has((Math.floor(cx)+a)+','+(Math.floor(cy)+c)))return true;return false};
   return {nanna:near(14.6,17.7),murphy:near(15.9,18.5),stall:near(12.9,17.5),coop:near(35.5,19.2),hs:near(20.6,18.6),size:seen.size}});console.log(JSON.stringify(r));
 console.log('errs',JSON.stringify(errs));await b.close()})();
