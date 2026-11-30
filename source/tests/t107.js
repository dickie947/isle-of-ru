const {open,ready,create,trainAll,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open();
 await create(page);   // hero is named Ruan: Stretch is on by default
 console.log('enabled by default',await page.evaluate(()=>EmberIsle.Stretch.enabled()));
 await page.evaluate(()=>EmberIsle.Village.goToSchool());
 await page.waitForFunction(()=>document.getElementById('vdlg')&&!document.getElementById('vdlg').hidden,null,{timeout:15000});
 await page.waitForSelector('#vdbtn button',{timeout:8000});await page.click('#vdbtn button');
 await page.waitForSelector('[data-act="face"]',{timeout:5000});
 const n=await trainAll(page);console.log('questions',n);
 if(await page.$('[data-act="hatch"]')){await page.click('[data-act="hatch"]');await sleep(1500)}
 console.log('puzzle card on end screen:',!!(await page.$('#puzzleCard')),'| day.puz',await page.evaluate(()=>EmberIsle.state().day.puz));
 await page.screenshot({path:'pshots/sx_end.png'});
 await page.click('[data-sx="puz-try"]');await sleep(600);
 const t=()=>page.evaluate(()=>document.querySelector('.sheet')?document.querySelector('.sheet').innerText.replace(/\n+/g,' | ').slice(0,150):'(none)');
 console.log('puzzle:',await t());
 // answer it right, finish
 const a=await page.evaluate(()=>{const x=EmberIsle.Stretch._x();return x.queue[x.cur].ans});
 await page.click('[data-sx="type"]');await sleep(200);await page.click(`[data-sx="pick"][data-v="${a}"]`);await sleep(300);
 const e0=await page.evaluate(()=>EmberIsle.state().embers);
 await page.click('[data-sx="next"]');await sleep(400);console.log('finish:',await t());
 await page.click('[data-sx="close"]');await sleep(300);
 console.log('day.puz',await page.evaluate(()=>EmberIsle.state().day.puz),'skips',await page.evaluate(()=>EmberIsle.Stretch.state().skips),'stEmb',await page.evaluate(()=>EmberIsle.state().day.stEmb));
 // the end screen is still usable
 await page.click('[data-act="endface"][data-v="3"]');await page.click('[data-act="home-after"]');await sleep(1200);
 // school door now offers Stretch questions
 await page.evaluate(()=>EmberIsle.Village.goToSchool());
 await page.waitForFunction(()=>document.getElementById('vdlg')&&!document.getElementById('vdlg').hidden,null,{timeout:15000});await sleep(1500);
 console.log('door buttons:',JSON.stringify(await page.$$eval('#vdbtn button',bs=>bs.map(x=>x.innerText))));
 // skip logic: simulated skips lengthen the gap
 console.log('gap check',await page.evaluate(()=>{const S=EmberIsle.state(),s=EmberIsle.Stretch.state();const out=[];S.day.puz=undefined;s.skips=0;s.lastOffer=S.days.length;out.push(document.createElement('i')&&0);
   S.days.push('x');S.day.puz=undefined;s.skips=3;s.lastOffer=S.days.length-1;const a=EmberIsle.Stretch.puzzleCard()!=='';
   S.day.puz=undefined;s.skips=3;s.lastOffer=S.days.length-2;const b2=EmberIsle.Stretch.puzzleCard()!=='';return {skips3_gap1_offered:a,skips3_gap2_offered:b2}}));
 // Grown-ups settings toggle
 await page.evaluate(()=>EmberIsle.act('gate'));await sleep(300);
 console.log('errs',JSON.stringify(errs));await b.close()})();
