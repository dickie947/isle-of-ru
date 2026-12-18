const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-17T12:00:00'});const pg=h.page;await pg.emulateMedia({colorScheme:'dark'});await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);await ev(()=>EmberIsle.Trial.start());await sleep(300);
 let t=await ev(()=>document.body.innerText);
 ok(/Puzzles and Problem Solving/.test(t)&&!/coming soon/i.test(t),'Thursday is the Puzzles day, not the Maths stand-in');
 await pg.click('[data-th="begin"]');await sleep(300);
 const force=(id,lv)=>ev(([id,lv])=>{const T=EmberIsle.Trial._t(),f=EmberIsle.Trial.gen.PUZ.find(x=>x.id===id);const q=f.gen(lv);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=lv;T.q=q;T.s={w:null,sel:[],typed:'',t0:Date.now(),chipDone:false,chipOpen:false,msg:'',checked:false,res:null};T.intro=false;EmberIsle.Trial._render();return true},[id,lv]);
 const solve=()=>ev(()=>{const q=EmberIsle.Trial._t().q;const tn=q.ui.init().slot.length;const nt=(q.ui.view(q.ui.init(),false).match(/data-pz-t=/g)||[]).length;let found=null;
   const rec=(pos,used,cur)=>{if(found)return;if(pos===tn){const s=q.ui.init();s.slot=cur.slice();if(q.ui.ok(s))found=s.slot.slice();return}for(let t=0;t<nt;t++){if(used.has(t))continue;used.add(t);cur[pos]=t;rec(pos+1,used,cur);used.delete(t)}};
   rec(0,new Set(),Array(tn).fill(-1));return found});
 const checkBtnOn=()=>ev(()=>{const b=document.querySelector('[data-th="check"]');return b&&!b.disabled});
 const feedback=()=>ev(()=>{const e=document.querySelector('.th-fb');return e?e.innerText.replace(/\n/g,' '):''});
 // --- fill the column sum by tap
 for(const id of ['pzdigits','pzmagic','pzseat']){
  await force(id,2);await sleep(150);
  ok(!(await checkBtnOn()),id+': Check is off until every box is filled');
  const sol=await solve();ok(!!sol,id+': there is a solution');
  for(let i=0;i<sol.length;i++){await pg.click(`.pz-tile[data-pz-t="${sol[i]}"]`);await pg.click(`.pz-slot[data-pz-s="${i}"]`)}
  await sleep(100);ok(await checkBtnOn(),id+': Check turns on when full');
  await pg.screenshot({path:`pshots/pz_${id}.png`});
  await pg.click('[data-th="check"]');await sleep(200);const fb=await feedback();ok(/Yes!/.test(fb),id+': a correct fill says Yes ('+fb.slice(0,40)+')');
 }
 // --- drag and drop
 await force('pzdigits',2);await sleep(150);
 const sol=await solve();
 for(let i=0;i<sol.length;i++){const tb=await pg.locator(`.pz-tile[data-pz-t="${sol[i]}"]`).boundingBox();const sb=await pg.locator(`.pz-slot[data-pz-s="${i}"]`).boundingBox();
  await pg.mouse.move(tb.x+tb.width/2,tb.y+tb.height/2);await pg.mouse.down();await pg.mouse.move(tb.x+tb.width/2+20,tb.y+tb.height/2+20,{steps:3});await pg.mouse.move(sb.x+sb.width/2,sb.y+sb.height/2,{steps:6});
  if(i===0){ok(!!(await pg.$('.pz-ghost')),'a dragged tile follows the pointer')}
  await pg.mouse.up();await sleep(80)}
 ok(await ev(()=>EmberIsle.Trial._t().q.ui.ok(EmberIsle.Trial._t().s.w)),'dragging every tile into place solves it');ok(!(await pg.$('.pz-ghost')),'the drag ghost is cleaned up');
 await sleep(150);
 await pg.click('.pz-slot[data-pz-s="0"]');await sleep(80);ok(await ev(()=>EmberIsle.Trial._t().s.w.slot[0]===-1),'tap a filled box to take the tile back');
 await pg.click('[data-pz-b="clear"]');await sleep(80);ok(await ev(()=>EmberIsle.Trial._t().s.w.slot.every(x=>x===-1)),'Clear all empties the boxes');
 // --- wrong answer: how it works, then same kind again with a new sum
 const q1=await ev(()=>({fam:EmberIsle.Trial._t().q.fam,e:EmberIsle.Trial._t().q.expl}));
 await ev(()=>{const w=EmberIsle.Trial._t().s.w,tn=w.slot.length;for(let i=0;i<tn;i++)w.slot[i]=i;});await ev(()=>EmberIsle.Trial._render());
 // make sure that arrangement is wrong; if it happens to be right, swap two
 if(await ev(()=>EmberIsle.Trial._t().q.ui.ok(EmberIsle.Trial._t().s.w)))await ev(()=>{const w=EmberIsle.Trial._t().s.w;[w.slot[0],w.slot[1]]=[w.slot[1],w.slot[0]];EmberIsle.Trial._render()});
 await pg.click('[data-th="check"]');await sleep(200);let fb=await feedback();
 if(/Yes!/.test(fb)){console.log('  (that arrangement happened to be right; skipping wrong-answer check)')}else{
  ok(/Not this time/.test(fb)&&/How it works/.test(fb)&&/same kind of question again/.test(fb),'a wrong fill shows how it works and promises a new one');
  await pg.click('[data-th="next"]');await sleep(200);
  ok(await ev(f=>EmberIsle.Trial._t().q.fam===f&&EmberIsle.Trial._t().q.again,q1.fam),'the next puzzle is the same kind with new numbers')}
 // --- join the pairs
 await force('pzlink',2);await sleep(150);
 ok(!(await checkBtnOn()),'pzlink: Check off at first');
 const link=await ev(()=>{const q=EmberIsle.Trial._t().q;const v=q.ui.view(q.ui.init(),false);const names=[...v.matchAll(/aria-label="([^"]+), count the/g)].map(m=>m[1]);const cards=[...v.matchAll(/aria-label="Number (\d+)"/g)].map(m=>+m[1]);
   const V={'cube':8,'triangular pyramid':4,'square pyramid':5,'triangular prism':6};return names.map(n=>cards.indexOf(V[n]))});
 for(let i=0;i<link.length;i++){await pg.click(`g[data-pz-t="${i}"]`);await pg.click(`g[data-pz-s="${link[i]}"]`)}
 await sleep(100);ok(await checkBtnOn(),'pzlink: Check on when every picture is joined');await pg.screenshot({path:'pshots/pz_pzlink.png'});
 await pg.click('[data-th="check"]');await sleep(200);ok(/Yes!/.test(await feedback()),'pzlink: correct joins say Yes');
 // --- line-ups to try
 await force('pzarr',3);await sleep(150);
 const arr=await ev(()=>{const q=EmberIsle.Trial._t().q;const rt=q.ui.view(q.ui.init(),false).replace(/<[^>]+>/g,' ');return {rt,opts:q.opts.map(o=>o.t),n:(q.ui.view(q.ui.init(),false).match(/data-pz-t=/g)||[]).length}});
 console.log('  rule:',arr.rt.replace(/\s+/g,' ').slice(0,120));
 // try an arrangement in order A B C D, save, and see a message either way
 for(let i=0;i<arr.n;i++){await pg.click(`.pz-tile[data-pz-t="${i}"]`);await pg.click(`.pz-slot[data-pz-s="${i}"]`)}
 await pg.click('[data-pz-b="save"]');await sleep(100);
 const sv=await ev(()=>document.querySelector('.pz-saved').innerText.replace(/\n/g,' '));ok(/Saved|breaks a rule/.test(sv),'saving a line-up gives a message: '+sv.slice(0,70));
 ok(!(await ev(()=>EmberIsle.Trial._t().s.w.slot.some(x=>x>=0))),'the places clear after saving');
 await pg.click('[data-pz-b="save"]');await sleep(80);ok(/Fill every place/.test(await ev(()=>document.querySelector('.pz-saved').innerText)),'saving an empty line-up asks to fill the places');
 ok(!(await checkBtnOn()),'pzarr: Check needs an answer chosen');
 await pg.screenshot({path:'pshots/pz_pzarr.png'});
 const good=await ev(()=>{const q=EmberIsle.Trial._t().q;return q.opts.findIndex(o=>o.ok)});await pg.click(`[data-th="opt"][data-i="${good}"]`);await pg.click('[data-th="check"]');await sleep(200);
 ok(/Yes!/.test(await feedback()),'pzarr: choosing the right count says Yes');
 for(const id of ['pzbal','pzcoin','pzsq']){await force(id,3);await sleep(700);await pg.screenshot({path:`pshots/pz_${id}.png`})}
 await force('pzbal',4);await sleep(700);await pg.screenshot({path:'pshots/pz_pzbal4.png'});
 await force('pzlink',1);await sleep(700);await pg.screenshot({path:'pshots/pz_pzlink1.png'});
 await force('pzlink',4);await sleep(700);await pg.screenshot({path:'pshots/pz_pzlink4.png'});
 await force('pzdigits',4);await sleep(700);await pg.screenshot({path:'pshots/pz_pzdigits4.png'});
 console.log('errs',JSON.stringify(h.errs));await h.b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,400));process.exit(1)});
