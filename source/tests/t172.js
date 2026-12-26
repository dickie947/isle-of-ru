const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-30T12:00:00'});const pg=h.page;await pg.emulateMedia({colorScheme:'dark'});await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);await ev(()=>EmberIsle.Trial.start());await sleep(300);await pg.click('[data-th="begin"]');await sleep(300);
 const force=async(L,id,lv)=>{await sleep(300);const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(400)}return ev(([L,id,lv])=>{const T=EmberIsle.Trial._t(),f=EmberIsle.Trial.gen[L].find(x=>x.id===id);const q=f.gen(lv);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=lv;T.q=q;T.s={w:null,sel:[],typed:'',t0:Date.now(),chipDone:false,chipOpen:false,msg:'',checked:false,res:null};T.intro=false;EmberIsle.Trial._render();return true},[L,id,lv])};
 const fb=()=>ev(()=>{const e=document.querySelector('.th-fb');return e?e.innerText.replace(/\n/g,' '):''});
 for(const id of ['nvopp','nvcube2','nvgroup','nvana2']){for(const lv of [1,3]){await force('NVR',id,lv);await sleep(250);await pg.screenshot({path:`pshots/nv2_${id}${lv}.png`});
  const o=await pg.$$('.th-opt,[data-th="opt"]');ok(o.length===5,id+' L'+lv+': five options shown ('+o.length+')');
  const c=await ev(()=>EmberIsle.Trial._t().q.opts.findIndex(o=>o.ok));
  if(lv===1){const w=c===0?1:0;await o[w].click();await sleep(100);await pg.click('[data-th="check"]');await sleep(300);const t=await fb();ok(/Not|not|Nearly|Have another|think/i.test(t)&&!/Yes!/.test(t),id+': wrong answer is not marked right: '+t.slice(0,110));await pg.screenshot({path:`pshots/nv2_${id}_wrong.png`});await force('NVR',id,lv);await sleep(200);const o2=await pg.$$('.th-opt,[data-th="opt"]');const c2=await ev(()=>EmberIsle.Trial._t().q.opts.findIndex(o=>o.ok));await o2[c2].click()}
  else await o[c].click();
  await sleep(100);await pg.click('[data-th="check"]');await sleep(300);ok(/Yes!/.test(await fb()),id+' L'+lv+': right answer says Yes')}}
 console.log('errs',JSON.stringify(h.errs));ok(!h.errs.length,'no page errors');await h.b.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
