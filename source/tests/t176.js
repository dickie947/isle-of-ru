const {open,create,sleep}=require('./th.js');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TODAY='2026-12-30';
(async()=>{
 const h=await open({viewport:{width:1024,height:1500},pin:TODAY+'T12:00:00'});const pg=h.page;await pg.emulateMedia({colorScheme:'light'});await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{EmberIsle.state().settings.timed=false});
 /* empty state first */
 await ev(()=>EmberIsle.openGrownups('metrics'));await sleep(400);
 let txt=await ev(()=>document.body.innerText);
 ok(/No measurements yet/.test(txt),'empty state says measurements start with the next sitting');ok(/Needs extra help/.test(txt)&&/Going well/.test(txt),'empty page still shows both lists');
 await pg.screenshot({path:'pshots/mx_empty.png'});
 /* seed two weeks */
 await ev(([TODAY])=>{const M=EmberIsle.Trial.M,m=M.mx(),fams=M.fams();m.daily={};m.queue=[{id:fams[3].id,lv:2,due:'2026-12-30',streak:0,since:'2026-12-29'},{id:fams[20].id,lv:3,due:'2027-01-02',streak:1,since:'2026-12-27'}];m.miss={};
   const addDays=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
   let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
   const target=i=>i%7===0?.45:i%7===1?.55:i%5===0?.95:i%3===0?.85:.7;
   for(let ago=13;ago>=0;ago--){if(ago===8||ago===3)continue;const d=addDays(TODAY,-ago);const x=m.daily[d]={q:0,ok:0,ms:0,slow:0,park:0,began:1,fin:ago===5?0:1,rep:0,repOk:0,fam:{},ctx:{}};
     const picks=fams.filter((f,i)=>(i+ago)%3===0).slice(0,9);
     picks.forEach(f=>{const i=fams.indexOf(f),a=2+Math.floor(rnd()*3),tgt=Math.min(.98,target(i)+(13-ago)*.004);let o=0;for(let k=0;k<a;k++)if(rnd()<tgt)o++;
       const fe=x.fam[f.id]=[a,o,a*(3000+i*400),a*(1+Math.min(3,Math.round(tgt*3))),a-o,Math.min(a-o,Math.round((a-o)*.6))];
       x.q+=a;x.ok+=o;x.ms+=fe[2];x.rep+=a-o;x.repOk+=fe[5];const cx=ago%7===6?'mock':'clock',c=x.ctx[cx]=x.ctx[cx]||[0,0];c[0]+=a;c[1]+=o});
     if(ago===1)x.slow=2;if(ago===2)x.park=2;if(ago===5)x.slow=1}
   const f0=fams[0].id;m.miss[f0]={'You added the two numbers instead of taking them away.':4,'You used the wrong rule.':2,'One-off thing':1};
   m.paper=[{d:'2026-12-27',label:'Matching 2D and 3D shapes',score:2,out:4}];S=EmberIsle.state();S.checkups=[{date:'2026-12-26',total:6,clean:4,items:[]}]},[TODAY]);
 await ev(()=>EmberIsle.openGrownups('metrics'));await sleep(500);
 txt=await ev(()=>document.body.innerText);
 ok(/Measuring since/.test(txt),'header says when measuring began');
 ok(/Weekly review/.test(txt)&&/due now/.test(txt),'weekly review shows as due');
 ok(/days to the test/.test(txt),'days to test shown');
 const cnt=await ev(()=>({tiles:document.querySelectorAll('.mxt').length,help:document.querySelectorAll('.mxd').length}));
 ok(cnt.tiles===50,'one tile for each of the 50 types ('+cnt.tiles+')');
 const lists=await ev(()=>[...document.querySelectorAll('.gu .grid2 .box')].slice(0,2).map(b=>b.innerText.replace(/\n/g,' | ').slice(0,260)));console.log(lists.join('\n'));
 ok(/Needs extra help/.test(lists[0])&&!/Nothing is flagged/.test(lists[0]),'some types are flagged as needing help');
 await ev(()=>{document.querySelector('.gu').scrollIntoView()});await pg.screenshot({path:'pshots/mx_top.png',fullPage:false});
 /* tap a tile */
 const first=await ev(()=>document.querySelector('.mxt').dataset.id);
 await pg.click(`.mxt[data-id="${first}"]`);await sleep(500);
 ok(await ev(()=>!!document.querySelector('.mxd')),'tapping a tile opens its detail');
 const det=await ev(()=>document.querySelector('.mxd').innerText.replace(/\n/g,' | '));console.log(det.slice(0,500));
 ok(/First tries/.test(det)&&/The first step to teach/.test(det)&&/True accuracy/.test(det),'detail shows tries, range and the first step');
 await pg.click(`.mxt[data-id="${await ev(()=>EmberIsle.Trial.M.fams()[0].id)}"]`);await sleep(400);
 const det0=await ev(()=>document.querySelector('.mxd').innerText.replace(/\n/g,' | '));
 ok(/Most common slips/.test(det0)&&/added the two numbers/.test(det0)&&!/One-off thing/.test(det0),'common slips list shows repeated slips only');
 await ev(()=>{document.getElementById('mxdet').scrollIntoView({block:'start'})});await pg.screenshot({path:'pshots/mx_detail.png'});
 /* the foot of the page */
 await ev(()=>{const e=document.querySelector('.mxsig');e&&e.scrollIntoView({block:'start'})});await sleep(200);await pg.screenshot({path:'pshots/mx_review.png'});
 const sig=await ev(()=>[...document.querySelectorAll('.mxsig li')].map(l=>l.innerText.replace(/\n/g,' ')));console.log(sig.join('\n'));
 ok(sig.length>=2,'weekly review lists signals with actions ('+sig.length+')');
 ok(sig.some(s=>/not finished|parked|two minutes/.test(s)),'freeze signals are picked up');
 /* review save */
 await pg.fill('#mxchg','Ten minutes a day on the weakest type, with me beside him');await pg.click('[data-mx="saverev"]');await sleep(400);
 let rv=await ev(()=>EmberIsle.Trial.M.mx().reviews);ok(rv.length===1&&/Ten minutes/.test(rv[0].change),'review saved');
 txt=await ev(()=>document.body.innerText);ok(!/Weekly review · due now/.test(txt),'the due flag clears after a review');ok(/Too soon to judge/.test(txt),'a new review says it is too soon to judge');
 /* paper scores */
 await pg.fill('#mxpl','Matching features 2');await pg.fill('#mxps','3');await pg.click('[data-mx="addpaper"]');await sleep(400);
 let pp=await ev(()=>EmberIsle.Trial.M.mx().paper);ok(pp.length===2&&pp[1].score===3&&pp[1].out===4,'paper score added');
 await pg.click('[data-mx="delpaper"]');await sleep(400);pp=await ev(()=>EmberIsle.Trial.M.mx().paper);ok(pp.length===1,'paper score removed');
 /* settings */
 await pg.click('[data-mx="smart"]');await sleep(300);ok(await ev(()=>EmberIsle.state().settings.smart===false),'smart practice switched off');
 await pg.click('[data-mx="smart"]');await sleep(300);ok(await ev(()=>EmberIsle.state().settings.smart!==false),'and on again');
 await pg.selectOption('select[data-set="revSlots"]','2');await sleep(300);ok(await ev(()=>EmberIsle.Trial.M.revSlots()===2),'review slots set to 2');
 await pg.fill('#mxtd','2027-01-09');await pg.dispatchEvent('#mxtd','change');await sleep(300);
 /* a review a week old shows a result */
 await ev(()=>{const m=EmberIsle.Trial.M.mx();m.reviews=[{d:'2026-12-20',change:'Shorter sessions',acc:.6,n:30}]});
 await ev(()=>EmberIsle.openGrownups('metrics'));await sleep(300);
 txt=await ev(()=>document.body.innerText);ok(/Accuracy .* the week before/.test(txt)||/Not enough practice either side/.test(txt),'an old review shows its result or says why not');
 /* the tab label dot */
 await ev(()=>{EmberIsle.Trial.M.mx().reviews=[]});await ev(()=>EmberIsle.openGrownups('progress'));await sleep(300);
 ok(await ev(()=>[...document.querySelectorAll('.tab')].some(t=>/Metrics •/.test(t.innerText))),'the Metrics tab shows a dot when the review is due');
 console.log('errs',JSON.stringify(h.errs));ok(!h.errs.length,'no page errors');
 await h.b.close();
 /* Merryn */
 const h2=await open({viewport:{width:1024,height:900},pin:TODAY+'T12:00:00'});const p2=h2.page;await p2.waitForFunction(()=>window.EmberIsle);await create(p2,'Ember','Merryn');
 await p2.evaluate(()=>EmberIsle.openGrownups('metrics'));await sleep(400);
 const t2=await p2.evaluate(()=>document.body.innerText);ok(/Measuring/.test(t2)||/No measurements/.test(t2),'Merryn page renders');
 const n2=await p2.evaluate(()=>document.querySelectorAll('.mxt').length);ok(n2>0&&n2<50,'Merryn sees her own types ('+n2+')');
 console.log('errs2',JSON.stringify(h2.errs));ok(!h2.errs.length,'no page errors for Merryn');await h2.b.close();
 console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
