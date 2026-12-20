const {open,create,sleep}=require('./th.js');
(async()=>{const port=process.env.PORT==='1';const h=await open({viewport:port?{width:768,height:1024}:{width:1024,height:768},pin:'2026-12-17T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);
if(process.env.DARK)await pg.emulateMedia({colorScheme:'dark'});
await create(pg,'Ember','Merryn');
let fails=[];const chk=(c,m)=>{if(!c){fails.push(m);console.log('FAIL',m)}else console.log('ok',m)};
await pg.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
const info=await pg.evaluate(()=>({on:EmberIsle.Trial.geoOn(),ru:EmberIsle.Trial.enabled(),pend:EmberIsle.Trial.geoPending()}));
chk(info.on&&!info.ru,'Merryn has Map Quest, no Trial Hall');
chk(!info.pend,'not pending before practice is done');
await pg.evaluate(()=>{EmberIsle.state().day.trained=true});
chk(await pg.evaluate(()=>EmberIsle.Trial.geoPending()),'pending after practice');
chk((await pg.evaluate(()=>EmberIsle.Trial.card())).includes('Map Quest'),'practice-finish card offers Map Quest');
const em0=await pg.evaluate(()=>EmberIsle.state().embers);
await pg.evaluate(()=>EmberIsle.Trial.startGeo());await sleep(300);
let txt=await pg.evaluate(()=>document.body.innerText);
chk(/The Map Quest/.test(txt)&&/no timer/i.test(txt),'intro shows');
await pg.click('[data-th="begin"]');await sleep(200);
let seenWrong=false,seenAgain=false,n=0,figs=0,chips=0;
for(let i=0;i<14;i++){
  const st=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return T&&!T.fin?{ans:T.answered,tot:T.total,q:T.q.opts.map(o=>o.ok),again:!!T.q.again,svg:!!document.querySelector('#sheet svg.th-fig, .th-q svg'),chip:!!document.querySelector('.sx-chips'),title:(document.querySelector('.sheet,#sheet')||document.body).innerText.slice(0,60)}:null});
  if(!st)break;n++;if(st.svg)figs++;if(st.chip)chips++;if(st.again)seenAgain=true;
  const wrongNow=(i===1&&!seenWrong);
  const idx=wrongNow?st.q.findIndex(o=>!o):st.q.findIndex(o=>o);
  await pg.click(`[data-th="opt"][data-i="${idx}"]`);await pg.click('[data-th="check"]');await sleep(150);
  if(wrongNow){seenWrong=true;const t=await pg.evaluate(()=>document.querySelector('.th-fb')?document.querySelector('.th-fb').innerText:'');chk(t.length>20,'wrong answer shows an explanation: '+t.slice(0,70))}
  await pg.click('[data-th="next"]');await sleep(150);
}
chk(seenWrong&&seenAgain,'a wrong answer is followed by the same kind again');
chk(chips===0,'no "name the type" chips');
const fin=await pg.evaluate(()=>({txt:document.body.innerText,d:EmberIsle.state().day,emb:EmberIsle.state().embers,T:EmberIsle.Trial._t()&&EmberIsle.Trial._t().fin}));
chk(/Map Quest done/.test(fin.txt),'finish screen');chk(fin.d.geo==='done'&&fin.d.trial!=='done','day.geo done, trial untouched');
chk(fin.emb===em0+3,'3 embers (got '+(fin.emb-em0)+')');
chk(!/Builder's Yard is open|commission/i.test(fin.txt),'no Trial Hall wording on the finish screen');
await pg.screenshot({path:'/tmp/geo_fin.png'});
await pg.click('[data-th="mist"]');await sleep(300);
const mt=await pg.evaluate(()=>({t:document.body.innerText,p:document.querySelectorAll('[data-th="mistp"]').length}));
chk(mt.p===20&&/Map Isles/.test(mt.t)&&/Word Wharf/.test(mt.t)&&/Discovery Dunes/.test(mt.t)&&!/Number Hills/.test(mt.t),'mist map shows her 20 patches only ('+mt.p+')');
await pg.screenshot({path:'/tmp/geo_mist.png'});
await pg.click('[data-th="mistclose"]');await sleep(300);
chk(!(await pg.evaluate(()=>EmberIsle.Trial.geoPending())),'no longer pending');
// Ruan unaffected
await pg.evaluate(()=>{});
console.log(fails.length?'FAILS '+fails.length:'ALL OK',h.errs&&h.errs.length?h.errs.slice(0,3):'');
await h.b.close();process.exit(fails.length?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
