const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a'];S.embers=0;EmberIsle.Village.travelTo('green')});await sleep(6500);
 await sleep(1500);await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(400);
 const say=()=>page.evaluate(()=>{const d=document.getElementById('vdlg');return d&&!d.hidden?document.getElementById('vdtxt').innerText.replace(/\n/g,' '):'(none)'});
 const btns=async()=>{await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:9000}).catch(()=>{});return page.evaluate(()=>[...document.querySelectorAll('#vdbtn button')].map(x=>x.innerText))};
 const click=async l=>{await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:9000});const bs=await page.$$('#vdbtn button');for(const x of bs){if((await x.innerText()).startsWith(l)){await x.click();await sleep(300);return true}}console.log('NO BTN',l,await btns());return false};
 await page.evaluate(()=>EmberIsle.Village.warp(15.2,19.6));await sleep(1200);
 await page.screenshot({path:'pshots/mn_1.png'});
 // force a cloud: wait for natural spawn
 await page.waitForFunction(()=>/Pfffft|Parp|smells/.test(document.getElementById('vtoast').textContent),null,{timeout:40000});await sleep(2500);
 await page.screenshot({path:'pshots/mn_cloud.png'});
 console.log('toast',await page.evaluate(()=>document.getElementById('vtoast').textContent));
 // talk to murphy
 await page.evaluate(()=>EmberIsle.Village.runAct('vill:murphy'));await sleep(1800);console.log('murphy:',(await say()).slice(0,110),await btns());
 if((await btns()).includes('Fan the cloud away')){await click('Fan the cloud away');await sleep(1500);console.log('fan:',(await say()).slice(0,140));await click('Phew');await sleep(1500);console.log('nanna:',(await say()).slice(0,100));await click('Of course')}else{console.log('no cloud at talk');await click('Bye')}
 // quests: solve by clicking options until correct
 const solve=async tag=>{await page.waitForFunction(()=>{const bs=[...document.querySelectorAll('#vdbtn button')].map(x=>x.innerText);return bs.length>0&&!bs.includes("Let's do it")&&!bs.includes('Thank you')},null,{timeout:12000}).catch(()=>{});await sleep(400);await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:9000});await sleep(250);const q=await say();const labs=await btns();console.log(tag,'Q:',q.slice(0,150),'|',labs.join(','));
   for(let k=0;k<labs.length;k++){const bb=await page.$$('#vdbtn button');await bb[k].click();await sleep(300);await page.waitForFunction(()=>document.querySelectorAll('#vdbtn button').length>0,null,{timeout:9000}).catch(()=>{});await sleep(150);const t=await say();if(!t.startsWith('Not quite')){return}}};
 for(const who of ['nanna','murphy']){
   await page.evaluate(w=>EmberIsle.Village.runAct('vill:'+w),who);await sleep(1800);console.log(who,'intro:',(await say()).slice(0,90));
   const bs=await btns();const qb=bs.find(x=>!/^(Bye|Fan)/.test(x));await click(qb);await sleep(1500);await click("Let's do it");
   for(let i=0;i<3;i++){await solve(who+i);await click('Next').catch(()=>{});}
   await sleep(1500);console.log(who,'done:',(await say()).slice(0,150));await click('Thank');
   console.log(' embers',await page.evaluate(()=>EmberIsle.state().embers),'inv',await page.evaluate(()=>JSON.stringify({bun:EmberIsle.state().inv.bun,fish:EmberIsle.state().inv.fish})),'done list',await page.evaluate(()=>JSON.stringify(EmberIsle.Village.state&&0)));
 }
 // reachability
 const r=await page.evaluate(()=>{const V=EmberIsle.Village.state,P=V.P,W=V.walk,B=V.blocked;const si=Math.floor(P.x),sj=Math.floor(P.y);const seen=new Set([si+','+sj]),q=[[si,sj]];while(q.length){const [i,j]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const x=i+a,y=j+c;if(x<0||y<0||x>=W[0].length||y>=W.length)return;if(!W[y][x]||B[y][x]||seen.has(x+','+y))return;seen.add(x+','+y);q.push([x,y])})}
   const near=(cx,cy)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(seen.has((Math.floor(cx)+a)+','+(Math.floor(cy)+c)))return true;return false};
   const acts=[];V.acts&&V.acts.forEach&&V.acts.forEach((v,k)=>acts.push(k));return {nanna:near(14.6,17.7),murphy:near(15.9,18.5),stall:near(12.9,17.5),coop:near(35.5,19.2),hs:near(20.6,18.6),size:seen.size}});
 console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
