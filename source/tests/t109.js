const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a'];S.settings.stretch=false;EmberIsle.Village.refresh()});await sleep(1200);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await page.evaluate(()=>EmberIsle.Village.travelTo('yard'));await sleep(6500);
 console.log('zone',await page.evaluate(()=>EmberIsle.Village.zone().id));
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);
 await page.screenshot({path:'pshots/yd_island.png'});
 const say=()=>page.evaluate(()=>{const d=document.getElementById('vdlg');return d&&!d.hidden?document.getElementById('vdtxt').innerText.replace(/\n/g,' '):'(no dialog)'});
 const closeD=async()=>{await sleep(500);await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300)};
 // crate shop: buying with embers
 await page.evaluate(()=>{EmberIsle.state().embers=3});
 const s0=await page.evaluate(()=>JSON.stringify(EmberIsle.state().yard.stock));
 await page.evaluate(()=>EmberIsle.Village.runAct('yard:crate'));await sleep(500);
 console.log('shop:',(await page.evaluate(()=>document.querySelector('.sheet').innerText.replace(/\n+/g,' | '))).slice(0,200));
 await page.click('[data-yd="buy"][data-m="plank"]');await sleep(300);
 console.log('after buy planks: embers',await page.evaluate(()=>EmberIsle.state().embers),'stock',await page.evaluate(()=>JSON.stringify(EmberIsle.state().yard.stock)),'was',s0);
 await page.click('[data-yd="buy"][data-m="stone"]');await sleep(300);
 console.log('poor msg:',(await page.evaluate(()=>document.querySelector('.yd-msg').innerText)).slice(0,100),'embers',await page.evaluate(()=>EmberIsle.state().embers));
 await page.click('[data-yd="gclose"]');await sleep(300);
 await page.evaluate(()=>{EmberIsle.state().yard.stock.plank=30;EmberIsle.state().yard.stock.stone=14;EmberIsle.state().yard.stock.straw=11});
 // editor
 await page.evaluate(()=>EmberIsle.Village.runAct('yard:build'));await sleep(800);
 if(await page.$('[data-yd="size"][data-k="hall"]')){console.log('size chooser shown');await page.click('[data-yd="size"][data-k="hall"]');await sleep(600)}
 const box=await page.evaluate(()=>{const r=document.getElementById('ydcv').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
 let cellXY=(i,j)=>[box.x+(i+.5)*box.w/24,box.y+(j+.5)*box.h/12];const remeasure=async()=>{const r=await page.evaluate(()=>{const e=document.getElementById('ydcv');e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();return {x:q.left,y:q.top,w:q.width,h:q.height}});Object.assign(box,r)};
 const pick=async id=>{await page.click(`[data-yd="sel"][data-id="${id}"]`);await remeasure()};
 // drag a wall row, put a door in it, roof above, floor inside
 await pick('wallW');let [x,y]=cellXY(2,3);await page.mouse.move(x,y);await page.mouse.down();for(let i=2;i<=8;i++){[x,y]=cellXY(i,3);await page.mouse.move(x,y,{steps:3})}await page.mouse.up();
 await pick('door');[x,y]=cellXY(5,3);await page.mouse.click(x,y);
 await pick('floor');for(let i=3;i<=7;i++){[x,y]=cellXY(i,4);await page.mouse.click(x,y)}
 await page.click('[data-yd="fl"][data-f="r"]');await pick('roof');for(let i=2;i<=8;i++){[x,y]=cellXY(i,3);await page.mouse.click(x,y)}await page.click('[data-yd="fl"][data-f="0"]');await remeasure();
 await pick('tower');[x,y]=cellXY(9,3);await page.mouse.click(x,y);
 await sleep(300);
 const n1=await page.evaluate(()=>Object.keys(EmberIsle.state().yard.p).length);console.log('pieces',n1,'stock',await page.evaluate(()=>JSON.stringify(EmberIsle.state().yard.stock)));
 await page.screenshot({path:'pshots/yd_editor.png'});
 // undo the tower, then check refund
 const before=await page.evaluate(()=>EmberIsle.state().yard.stock.stone);await page.click('#ydundo');await sleep(200);
 console.log('undo: stone',before,'->',await page.evaluate(()=>EmberIsle.state().yard.stock.stone),'pieces',await page.evaluate(()=>Object.keys(EmberIsle.state().yard.p).length));
 // not enough: set stone to 1, try tower
 await page.evaluate(()=>{EmberIsle.state().yard.stock.stone=1});await pick('tower');[x,y]=cellXY(10,5);await page.mouse.click(x,y);
 console.log('lack msg:',await page.evaluate(()=>document.getElementById('ydmsg').innerText.replace(/\n/g,' ')));
 console.log('tower placed anyway?',await page.evaluate(()=>!!EmberIsle.state().yard.p['10,5']));
 // take down one piece
 await page.click('[data-yd="fl"][data-f="r"]');await pick('erase');[x,y]=cellXY(2,3);const pl=await page.evaluate(()=>EmberIsle.state().yard.stock.straw);await page.mouse.click(x,y);console.log('erase roof straw',pl,'->',await page.evaluate(()=>EmberIsle.state().yard.stock.straw));
 await page.click('[data-yd="fl"][data-f="0"]');await page.click('[data-yd="name"][data-n="Fort"]');
 await page.click('[data-yd="show"]');await sleep(300);console.log('show msg:',await page.evaluate(()=>document.getElementById('ydmsg').innerText.slice(0,100)));
 console.log('family builds keys',await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('isleOfRu.family')).builds||{})));
 await page.click('[data-yd="close"]');await sleep(1500);
 await page.screenshot({path:'pshots/yd_built.png'});
 // another child's build into the family record
 await page.evaluate(()=>{const f=JSON.parse(localStorage.getItem('isleOfRu.family'));f.names=f.names||{};f.names['other_slot']='Merryn';f.builds['other_slot']={n:'Castle',p:{'3,3':'wallS','4,3':'wallS','5,3':'door','6,3':'wallS','4,2':'roof','3,2':'tower'},ts:'x',react:{}};localStorage.setItem('isleOfRu.family',JSON.stringify(f))});
 await page.evaluate(()=>EmberIsle.Village.runAct('yard:gallery'));await sleep(800);
 console.log('gallery cards',await page.$$eval('.yd-card',c=>c.map(x=>x.innerText.replace(/\n/g,' | ').slice(0,70))));
 await page.screenshot({path:'pshots/yd_gallery.png'});
 await page.click('[data-yd="react"][data-s="⭐"]');await sleep(300);
 console.log('reaction stored',await page.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('isleOfRu.family')).builds.other_slot.react)));
 await page.click('[data-yd="copy"]');await sleep(300);console.log('copy sheet:',await page.evaluate(()=>document.querySelector('.sheet').innerText.replace(/\n+/g,' | ').slice(0,260)));
 await page.click('[data-yd="copy-go"]');await sleep(900);console.log('copied msg:',(await say()).slice(0,120));await closeD();
 console.log('yard after copy:',await page.evaluate(()=>JSON.stringify(EmberIsle.state().yard.p)),'stock',await page.evaluate(()=>JSON.stringify(EmberIsle.state().yard.stock)));
 await page.screenshot({path:'pshots/yd_copied.png'});
 console.log('errs',JSON.stringify(errs));await b.close()})();
