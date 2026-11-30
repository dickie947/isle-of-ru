const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.settings.stretch=true});
 // question generator sanity: 400 of each type, answer correct, 3 unique choices, line contains start and answer
 const g=await page.evaluate(()=>{const bad=[];let n=0;for(const t of ['read','cold','across','up','subneg','addneg'])for(let i=0;i<400;i++){const q=EmberIsle.Stretch.make(t);n++;
   if(!q.ch.includes(q.ans))bad.push([t,'noans',q.text]);if(new Set(q.ch).size!==q.ch.length)bad.push([t,'dup',q.text,q.ch]);
   if(q.t!=='cold'&&q.ch.length!==3)bad.push([t,'len',q.text]);
   const L=q.line;if(L.pos!=null&&(L.pos<L.lo||L.pos>L.hi))bad.push([t,'pos',q.text,L]);if(q.t!=='read'&&q.t!=='cold'&&(q.ans<L.lo||q.ans>L.hi))bad.push([t,'ansout',q.text,L]);
   if(L.hi-L.lo>24)bad.push([t,'span',q.text]);
   // arithmetic check from text
   const m=q.text.replace(/−/g,'-').match(/^(-?\d+) ([+-]) \(?(-?\d+)\)? = \?$/);if(m){const a=+m[1],b2=+m[3];const v=m[2]==='+'?a+b2:a-b2;if(v!==q.ans)bad.push([t,'math',q.text,q.ans])}}
   return {n,bad:bad.slice(0,6),nbad:bad.length}});
 console.log('gen',JSON.stringify(g));
 await page.evaluate(()=>{EmberIsle.Village.refresh&&0});
 // open a 3 question set, drive it
 await page.evaluate(()=>EmberIsle.Stretch.open(3,'set'));await sleep(500);
 const txt=()=>page.evaluate(()=>{const s=document.querySelector('.sheet');return s?s.innerText.replace(/\n+/g,' | ').slice(0,260):'(none)'});
 console.log('start:',await txt());
 await page.screenshot({path:'pshots/sx_start.png'});
 // full support: answers hidden until the type is named
 console.log('answers visible before naming type:',await page.evaluate(()=>!!document.querySelector('.sx-ans')));
 await page.click('[data-sx="type"]');await sleep(300);
 console.log('after type tap:',await txt());console.log('answers visible after:',await page.evaluate(()=>!!document.querySelector('.sx-ans')));
 // wrong answer twice then show first step
 const ans=await page.evaluate(()=>EmberIsle.Stretch._x().queue[EmberIsle.Stretch._x().cur].ans);
 const wrong=await page.$$eval('[data-sx="pick"]',bs=>bs.map(b=>+b.dataset.v));const w=wrong.filter(v=>v!==ans);
 await page.click(`[data-sx="pick"][data-v="${w[0]}"]`);await sleep(200);console.log('wrong1:',await txt());
 await page.click(`[data-sx="pick"][data-v="${w[1]}"]`);await sleep(200);console.log('wrong2:',await txt());
 await page.click('[data-sx="first"]');await sleep(2200);console.log('first step:',await txt());await page.screenshot({path:'pshots/sx_first.png'});
 await page.click(`[data-sx="pick"][data-v="${ans}"]`);await sleep(300);console.log('right:',await txt());
 await page.screenshot({path:'pshots/sx_right.png'});
 console.log('embers',await page.evaluate(()=>EmberIsle.state().embers),'stEmb',await page.evaluate(()=>EmberIsle.state().day.stEmb));
 await page.click('[data-sx="same"]');await sleep(400);console.log('same again:',await txt().then(t=>t.slice(0,120)));
 // park the same-again question, then answer the rest
 await page.click('[data-sx="park"]');await sleep(300);console.log('after park:',(await txt()).slice(0,140));
 for(let k=0;k<8;k++){const open=await page.evaluate(()=>!!EmberIsle.Stretch._x());if(!open)break;
   const a2=await page.evaluate(()=>{const x=EmberIsle.Stretch._x();return x.queue[x.cur].ans});
   if(await page.$('[data-sx="type"]')){await page.click('[data-sx="type"]');await sleep(200)}
   if(await page.$(`[data-sx="pick"][data-v="${a2}"]`)){await page.click(`[data-sx="pick"][data-v="${a2}"]`);await sleep(250)}
   if(await page.$('[data-sx="next"]')){await page.click('[data-sx="next"]');await sleep(300)}}
 console.log('end:',await txt());
 const stt=await page.evaluate(()=>JSON.stringify(EmberIsle.Stretch.state().n)+' att '+JSON.stringify(EmberIsle.Stretch.state().att)+' emb '+EmberIsle.state().embers+' stEmb '+EmberIsle.state().day.stEmb);console.log(stt);
 await page.click('[data-sx="close"]');await sleep(200);
 // fade levels and rung unlock
 console.log('support/rungs',await page.evaluate(()=>{const s=EmberIsle.Stretch.state();const out=[];s.n.done=0;out.push(EmberIsle.Stretch.support());s.n.done=6;out.push(EmberIsle.Stretch.support());s.n.done=16;out.push(EmberIsle.Stretch.support());s.att=[6,0,0];out.push(EmberIsle.Stretch.rungsOpen());s.att=[6,6,0];out.push(EmberIsle.Stretch.rungsOpen());return out}));
 // grown-ups box renders
 console.log('box has table:',await page.evaluate(()=>EmberIsle.Stretch.box().includes('Questions done')));
 // default on for Ruan, off otherwise
 console.log('default',await page.evaluate(()=>{const S=EmberIsle.state();delete S.settings.stretch;const r=[];S.hero=S.hero||{};S.hero.name='Ruan';r.push(EmberIsle.Stretch.enabled());S.hero.name='Merryn';r.push(EmberIsle.Stretch.enabled());return r}));
 console.log('errs',JSON.stringify(errs));await b.close()})();
