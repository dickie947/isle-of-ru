const {open,create,sleep}=require('./th.js');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const TODAY='2026-12-30';
(async()=>{
 const h=await open({viewport:{width:1024,height:1100},pin:TODAY+'T12:00:00'});const pg=h.page;await pg.emulateMedia({colorScheme:'light'});await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 const fams=await ev(()=>EmberIsle.Trial.M.fams());console.log('families',fams.length);
 const seed=async spec=>ev(([spec,TODAY])=>{const M=EmberIsle.Trial.M,m=M.mx();m.daily={};
   const addDays=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
   for(const [ago,id,a,okn,lv,ms] of spec){const d=addDays(TODAY,-ago);const x=m.daily[d]=m.daily[d]||{q:0,ok:0,ms:0,slow:0,park:0,began:1,fin:1,rep:0,repOk:0,fam:{},ctx:{}};
     const f=x.fam[id]=x.fam[id]||[0,0,0,0,0,0];f[0]+=a;f[1]+=okn;f[2]+=a*(ms||3000);f[3]+=a*(lv||2);x.q+=a;x.ok+=okn;x.ms+=a*(ms||3000);const c=x.ctx.clock=x.ctx.clock||[0,0];c[0]+=a;c[1]+=okn}},[spec,TODAY]);
 const stat=id=>ev(id=>EmberIsle.Trial.M.famStat(id),id);
 /* A: verdict thresholds */
 const F=fams.map(f=>f.id);
 await seed([[1,F[0],8,7],[1,F[1],8,4],[1,F[2],8,5],[1,F[3],7,7],[1,F[4],10,9],[10,F[5],8,4],[2,F[5],8,7],[10,F[6],8,7],[2,F[6],8,3],[2,F[7],8,6],[10,F[7],8,6]]);
 ok((await stat(F[0])).status==='strong','7 of 8 is strong');
 ok((await stat(F[1])).status==='help','4 of 8 needs help');
 ok((await stat(F[2])).status==='build','5 of 8 is building');
 ok((await stat(F[3])).status==='few','7 answers is not enough to judge');
 ok((await stat(F[4])).status==='strong','9 of 10 is strong');
 const s5=await stat(F[5]),s6=await stat(F[6]),s7=await stat(F[7]);
 ok(s5.trend==='up','4/8 then 7/8 is improving: '+s5.trend);ok(s6.trend==='down','7/8 then 3/8 is slipping: '+s6.trend);ok(s7.trend==='flat','6/8 then 6/8 is steady: '+s7.trend);
 ok(s5.recent.a===8&&s5.prior.a===8,'windows split 7 and 7 days');
 /* B: a sitting with one deliberate miss: repeats are kept apart, queue and slips are recorded */
 await seed([]);await ev(()=>{const S=EmberIsle.state();S.trial.queue=[];S.trial.miss={};S.settings.revSlots=0});
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);await ev(()=>EmberIsle.Trial.start());await sleep(300);await pg.click('[data-th="begin"]');await sleep(300);
 const log=[];let missed=null,guard=0;
 const answer=async(right)=>{const info=await ev(([right])=>{const T=EmberIsle.Trial._t(),q=T.q,s=T.s;if(!q)return null;
     if(q.kind==='typed'){s.typed=right?String(q.ans):'-999'}
     else if(q.kind==='work')return {skip:true};
     else{const idx=q.opts.map((o,i)=>o.ok===right?i:-1).filter(i=>i>=0);const need=q.kind==='multi'?q.n:1;s.sel=right?idx.slice(0,need):idx.slice(0,need)}
     return {fam:q.fam,again:!!q.again,rev:!!q.rev,kind:q.kind,lv:q.lv}},[right]);
   if(!info||info.skip)return info;await ev(()=>EmberIsle.Trial._render());await pg.click('[data-th="check"]');await sleep(200);return info};
 while(guard++<30){
   const fin=await ev(()=>!!(EmberIsle.Trial._t()&&EmberIsle.Trial._t().fin));if(fin)break;
   const cur=await ev(()=>{const T=EmberIsle.Trial._t();return T&&T.q?{again:!!T.q.again,fam:T.q.fam,kind:T.q.kind,opts:T.q.opts?T.q.opts.length:0,wrongHasWhy:T.q.opts?T.q.opts.some(o=>!o.ok&&o.why):false}:null});
   if(!cur){const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(250);continue}break}
   const wantWrong=!missed&&!cur.again&&(cur.kind==='choice'||cur.kind==='multi')&&cur.wrongHasWhy;
   const info=await answer(!wantWrong);if(info&&info.skip){log.push('skip work');await ev(()=>{const T=EmberIsle.Trial._t();T.parked=T.parked||[]});break}
   log.push((wantWrong?'WRONG ':'right ')+info.fam+(info.again?' [repeat]':''));if(wantWrong)missed=info.fam;
   const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(250)}}
 console.log(log.join(' | '));
 const d=await ev(([T])=>{const m=EmberIsle.Trial.M.mx();return {day:m.daily[T],queue:m.queue,miss:m.miss}},[TODAY]);
 const nQ=log.filter(x=>!/repeat/.test(x)).length,nRep=log.filter(x=>/repeat/.test(x)).length;
 ok(missed!==null,'a deliberate miss was made');
 ok(d.day&&d.day.q===nQ,`fresh questions counted apart from repeats (${d.day&&d.day.q} vs ${nQ})`);
 ok(d.day&&d.day.rep===nRep&&nRep>=1,`repeats counted apart (${d.day&&d.day.rep} vs ${nRep})`);
 ok(d.day&&d.day.ok===nQ-1,'exactly one fresh miss recorded');
 ok(d.day&&d.day.began===1&&d.day.fin===1,'sitting began and finished once');
 ok(d.queue.length===1&&d.queue[0].id===missed&&d.queue[0].due===addDays(TODAY,1),'missed type is queued for tomorrow: '+JSON.stringify(d.queue));
 ok(Object.keys(d.miss[missed]||{}).length===1,'the slip was recorded: '+JSON.stringify(d.miss[missed]));
 const fe=d.day.fam[missed];ok(fe&&fe[0]>=1&&fe[4]>=1,'family row has fresh and repeat counts apart '+JSON.stringify(fe));
 /* C: error queue comes back, at slot 2, and advances */
 await ev(([T,missed])=>{EmberIsle.Trial.state().day=null},[TODAY,missed]).catch(()=>{});
 await ev(([missed])=>{const S=EmberIsle.state();S.day.trial=null;S.settings.revSlots=3;S.trial.daily={};S.trial.queue=[{id:missed,lv:2,due:'2026-12-30',streak:0,since:'2026-12-29'}]},[missed]);
 await ev(()=>{const c=document.querySelector('[data-th="done"]');c&&c.click()});await sleep(200);
 await ev(()=>{EmberIsle.Trial.start()});await sleep(300);const b0=await pg.$('[data-th="begin"]');if(b0){await b0.click();await sleep(300)}
 const seq=[];guard=0;
 while(guard++<30){const fin=await ev(()=>!!(EmberIsle.Trial._t()&&EmberIsle.Trial._t().fin));if(fin)break;
   const cur=await ev(()=>{const T=EmberIsle.Trial._t();return T&&T.q?{fam:T.q.fam,rev:!!T.q.rev,kind:T.q.kind}:null});
   if(!cur){const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(250);continue}break}
   const info=await answer(true);if(info&&info.skip)break;seq.push((info.rev?'REV ':'')+info.fam);const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(250)}}
 console.log(seq.join(' | '));
 const ri=seq.findIndex(x=>x.startsWith('REV '));
 ok(ri>=2,'a review question appears no earlier than position 3 (index '+ri+')');
 ok(ri>=0&&seq[ri]==='REV '+missed,'the review is the missed type ('+seq[ri]+')');
 const q2=await ev(()=>EmberIsle.Trial.M.mx().queue);
 ok(q2.length===1&&q2[0].streak===1&&q2[0].due===addDays(TODAY,3),'after one success it is due again in 3 days: '+JSON.stringify(q2));
 /* D: weighting */
 await ev(()=>{const c=document.querySelector('[data-th="done"]');c&&c.click()});
 const ids=await ev(()=>EmberIsle.Trial.gen.MATHS.map(f=>f.id));
 const spec=[];ids.forEach((id,i)=>spec.push([1,id,12,i===0?3:11]));await seed(spec);
 const freq=async smart=>ev(async([smart])=>{const S=EmberIsle.state();S.settings.smart=smart;S.settings.revSlots=0;EmberIsle.Trial.start&&0;
    const T0=EmberIsle.Trial._t();const T={...T0};return null},[smart]);
 const draw=async(smart)=>{await ev(([smart])=>{const S=EmberIsle.state();S.settings.smart=smart;S.settings.revSlots=0;S.day.trial=null},[smart]);
   await ev(()=>{EmberIsle.Trial.start()});await sleep(200);const bb=await pg.$('[data-th="begin"]');if(bb){await bb.click();await sleep(200)}
   return ev(()=>{const T=EmberIsle.Trial._t();T.key='maths';T.again=null;const c={};for(let i=0;i<600;i++){T.recent=[];const q=EmberIsle.Trial._makeQ();c[q.fam]=(c[q.fam]||0)+1}return c})};
 const cOn=await draw(true),cOff=await draw(false);
 const weakId=ids[0],uni=600/ids.length;
 console.log('weak family share smart on',(cOn[weakId]/600).toFixed(3),'off',(cOff[weakId]/600).toFixed(3),'uniform',(1/ids.length).toFixed(3));
 ok(cOn[weakId]>=2.2*uni,'weighting picks the weak type at least 2.2 times as often as chance');
 ok(cOff[weakId]<=1.7*uni,'with smart practice off the pick is about even');
 console.log('errs',JSON.stringify(h.errs));ok(!h.errs.length,'no page errors');
 await h.b.close();console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
