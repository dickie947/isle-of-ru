const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
const DAY=process.env.DAY||'2026-12-17';
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:DAY+'T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 await ev(()=>EmberIsle.Trial.start());await sleep(300);await pg.click('[data-th="begin"]');await sleep(300);
 const kinds={};let n=0,wrongs=0;
 for(let k=0;k<40;k++){
  if(await ev(()=>/Trial Hall done/.test(document.body.innerText)))break;
  const q=await ev(()=>{const q=EmberIsle.Trial._t().q;return {kind:q.kind,fam:q.fam,ans:q.ans,ok:(q.opts||[]).map((o,i)=>o.ok?i:-1).filter(i=>i>=0),bad:(q.opts||[]).map((o,i)=>o.ok?-1:i).filter(i=>i>=0),nn:q.n}});
  kinds[q.fam]=(kinds[q.fam]||0)+1;n++;const wantWrong=(n%4===0);if(wantWrong)wrongs++;
  if(q.fam==='pzpath'){
    const sol=await ev(()=>EmberIsle.Trial._t().q.dbg.sol);
    await ev(()=>{const e=document.querySelector('.pz-path');e&&e.scrollIntoView({block:'center'})});
    for(const p of sol)for(const c of p){await pg.click(`[data-pz-g="${c}"]`)}
    if(wantWrong)await ev(()=>{const T=EmberIsle.Trial._t(),P=T.s.w.paths,a=P[0],b=P[1],e=a.pop(),f=b.pop();a.push(f);b.push(e);EmberIsle.Trial._render()});
  }else if(q.kind==='work'){
    const sol=await ev(()=>{const q=EmberIsle.Trial._t().q,w0=q.ui.init();
      if(q.fam==='pzlink'){const v=q.ui.view(w0,false);const names=[...v.matchAll(/aria-label="([^"]+), count the ([^"]+)"/g)].map(m=>[m[1],m[2]]);const cards=[...v.matchAll(/aria-label="Number (\d+)"/g)].map(m=>+m[1]);
        const T={'triangle':{c:3},'square':{c:4},'pentagon':{c:5},'hexagon':{c:6},'octagon':{c:8},'cube':{v:8,e:12,f:6},'triangular pyramid':{v:4,e:6,f:4},'square pyramid':{v:5,e:8,f:5},'triangular prism':{v:6,e:9,f:5}};
        return {link:names.map(([nm,lab])=>{const t=T[nm];const key=lab.startsWith('corners')?(t.c!==undefined?'c':'v'):lab==='edges'?'e':'f';return cards.indexOf(t[key])})}}
      const tn=w0.slot.length,nt=(q.ui.view(w0,false).match(/data-pz-t=/g)||[]).length;let found=null;
      const rec=(pos,used,cur)=>{if(found)return;if(pos===tn){const s=q.ui.init();s.slot=cur.slice();if(q.ui.ok(s))found=s.slot.slice();return}for(let t=0;t<nt;t++){if(used.has(t))continue;used.add(t);cur[pos]=t;rec(pos+1,used,cur);used.delete(t)}};
      rec(0,new Set(),Array(tn).fill(-1));return {slot:found}});
    if(sol.link){const order=wantWrong?sol.link.slice().reverse():sol.link;for(let i=0;i<order.length;i++){await pg.click(`g[data-pz-t="${i}"]`);await pg.click(`g[data-pz-s="${order[i]}"]`)}}
    else{const sl=wantWrong?sol.slot.slice().reverse():sol.slot;for(let i=0;i<sl.length;i++){await pg.click(`.pz-tile[data-pz-t="${sl[i]}"]`);await pg.click(`.pz-slot[data-pz-s="${i}"]`)}}
  }else if(q.kind==='typed'){await pg.fill('#thty',wantWrong?'7777':String(q.ans))}
  else{const pick=wantWrong?q.bad.slice(0,q.kind==='multi'?q.nn:1):q.ok;for(const i of pick)await pg.click(`[data-th="opt"][data-i="${i}"]`)}
  await pg.click('[data-th="check"]');await sleep(120);
  const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(120)}
 }
 const done=await ev(()=>/Trial Hall done/.test(document.body.innerText));
 ok(done,'the sitting finishes after '+n+' questions ('+wrongs+' answered wrongly on purpose)');
 console.log('  kinds seen:',JSON.stringify(kinds));
 const st=await ev(()=>({piece:(EmberIsle.state().yard.earned||[]),mist:/mist is lifting/i.test(document.body.innerText)}));
 if(DAY==='2026-12-17')ok(st.piece.includes('mead'),'finishing the Puzzles day earns the Mead hall roof');
 console.log('errs',JSON.stringify(h.errs));await h.b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
