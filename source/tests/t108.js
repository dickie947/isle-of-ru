const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open();await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a','b'];EmberIsle.Village.refresh()});await sleep(1200);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 await page.evaluate(()=>EmberIsle.Village.runAct('school'));await sleep(2500);
 console.log('door:',JSON.stringify(await page.$$eval('#vdbtn button',bs=>bs.map(x=>x.innerText))));
 const bs=await page.$$('#vdbtn button');for(const x of bs){if((await x.innerText()).startsWith('Stretch')){await x.click();break}}
 await sleep(700);console.log('opens:',await page.evaluate(()=>document.querySelector('.sheet')?document.querySelector('.sheet').innerText.slice(0,60).replace(/\n/g,' | '):'(none)'));
 await page.click('[data-sx="close"]');await sleep(300);
 // Grown-ups progress and settings
 await page.evaluate(()=>EmberIsle.openGrownups('progress'));await sleep(400);
 console.log('progress has stretch box:',await page.evaluate(()=>document.querySelector('.sheet').innerText.includes('Stretch maths')));
 await page.screenshot({path:'pshots/sx_gu.png'});
 await page.click('[data-sx="toggle"]');await sleep(400);
 console.log('after toggle enabled:',await page.evaluate(()=>EmberIsle.Stretch.enabled()),'setting',await page.evaluate(()=>EmberIsle.state().settings.stretch));
 await page.evaluate(()=>EmberIsle.openGrownups('progress'));await sleep(300);await page.click('[data-sx="toggle"]');await sleep(300);
 console.log('toggled back:',await page.evaluate(()=>EmberIsle.Stretch.enabled()));
 console.log('errs',JSON.stringify(errs));await b.close()})();
