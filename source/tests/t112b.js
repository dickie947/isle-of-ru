const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a'];S.embers=0;EmberIsle.Village.travelTo('green')});await sleep(8000);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(500);
 const labs=async()=>{await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:15000}).catch(()=>{});await sleep(250);return page.evaluate(()=>({t:(document.getElementById('vdtxt')||{innerText:''}).innerText.replace(/\n/g,' '),l:[...document.querySelectorAll('#vdbtn button')].map(x=>x.innerText)}))};
 const clk=i=>page.evaluate(i=>document.querySelectorAll('#vdbtn button')[i].click(),i);
 for(const who of ['nanna','murphy']){
  await page.evaluate(w=>EmberIsle.Village.runAct('vill:'+w),who);
  let q=0,done=false;
  for(let step=0;step<40&&!done;step++){const s=await labs();const L=s.l;
   if(L[0]&&/Fan the cloud/.test(L[0])){await clk(L.length-1);await sleep(400);continue}
   if(L.includes("Let's do it")){console.log(who,'story:',s.t.slice(0,80));await clk(L.indexOf("Let's do it"));await sleep(500);continue}
   if(L.includes('Thank you')){console.log(who,'END:',s.t.slice(0,190));await clk(0);done=true;break}
   if(L.length>=3&&!s.t.startsWith('Not quite')&&L.every(x=>/^-?\d+$/.test(x.trim()))){q++;console.log(who,'Q'+q+':',s.t.slice(0,150),'|',L.join(','));
     let ok=false;for(let k=0;k<L.length&&!ok;k++){await clk(k);await sleep(500);const s2=await labs();if(!s2.t.startsWith('Not quite'))ok=true;else await sleep(300)}
     continue}
   if(L.includes('Next')){await clk(L.indexOf('Next'));await sleep(500);continue}
   const nonBye=L.findIndex(x=>!/^(Bye|Not now|Later|Thanks|Phew)/.test(x));await clk(nonBye>=0?nonBye:0);await sleep(400)}
  console.log(who,'embers',await page.evaluate(()=>EmberIsle.state().embers),'bun',await page.evaluate(()=>EmberIsle.state().inv.bun),'fish',await page.evaluate(()=>EmberIsle.state().inv.fish));
  await sleep(500)}
 const r=await page.evaluate(()=>{const V=EmberIsle.Village.state,P=V.P,W=V.walk,B=V.blocked;const si=Math.floor(P.x),sj=Math.floor(P.y);const seen=new Set([si+','+sj]),q=[[si,sj]];while(q.length){const [i,j]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const x=i+a,y=j+c;if(x<0||y<0||x>=W[0].length||y>=W.length)return;if(!W[y][x]||B[y][x]||seen.has(x+','+y))return;seen.add(x+','+y);q.push([x,y])})}
   const near=(cx,cy)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(seen.has((Math.floor(cx)+a)+','+(Math.floor(cy)+c)))return true;return false};
   return {start:[si,sj],nanna:near(14.6,17.7),murphy:near(15.9,18.5),stall:near(12.9,17.5),coop:near(35.5,19.2),hs:near(20.6,18.6),bakery:near(33.5,11),size:seen.size}});
 console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
