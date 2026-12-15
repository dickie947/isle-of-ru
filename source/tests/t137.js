/* English: structural and independent checks on 4000 questions, then a full Tuesday session */
const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const r=await page.evaluate(()=>{
  const G=EmberIsle.Trial.gen,bad=[],cnt={};let n=0;
  const NOUN=new Set('knight shield dragons mountains sailors sails mouse cheese dragon rain village fox forest warriors girl door ship sea thunder lightning hills baker dough waves stones hill'.split(' '));
  const VERB=new Set('sleep carried lowered nibbled whispered listened fell slipped sang marched opened sailed rumbled flashed kneaded washed climbed'.split(' '));
  const ADJ=new Set('brave heavy tired tiny golden old clever dark grassy young creaking enormous icy sticky gentle smooth steep'.split(' '));
  const strip=h=>h.replace(/<br>/g,' ').replace(/<small>[\s\S]*?<\/small>/g,'').replace(/<[^>]+>/g,'');
  for(const f of G.ENGLISH)for(let k=0;k<700;k++){
   const q=f.gen(2);n++;cnt[f.id]=(cnt[f.id]||0)+1;const need=q.kind==='multi'?q.n:1,oks=q.opts.filter(o=>o.ok),ts=q.opts.map(o=>o.t);
   if(oks.length!==need)bad.push(f.id+' ok count '+oks.length+' need '+need);
   if(new Set(ts).size!==ts.length)bad.push(f.id+' duplicate option text '+ts.join('|'));
   if(q.opts.length<(f.id==='homo'?3:4)||q.opts.length>6)bad.push(f.id+' option count '+q.opts.length);
   if(!q.expl)bad.push(f.id+' no explanation');
   if(q.opts.some(o=>!o.ok&&!o.why))bad.push(f.id+' wrong option without feedback');
   const h=strip(q.html);
   if(f.id==='pos'){const kind=/two (\w+)/.exec(h)[1];const set=kind==='nouns'?NOUN:kind==='verbs'?VERB:kind==='adjectives'?ADJ:null;
     for(const o of q.opts){const w=o.v.toLowerCase();const isK=kind==='adverbs'?/ly$/.test(w):set.has(w);if(isK!==o.ok)bad.push('pos '+kind+' '+o.v+' ok='+o.ok+' sentence '+h.slice(0,70))}}
   if(f.id==='punct'){const g=oks[0].v;if(!/^["A-Z]/.test(g)||!/[.?!"]$/.test(g)||/Ive /.test(g))bad.push('punct good looks wrong '+g)}
   if(f.id==='homo'){const word=oks[0].v,gap=(q.html.match(/<p>([^]*?)<\/p>/)||[])[1]||'';if(!/_____/.test(gap))bad.push('homo gap missing')}
   if(f.id==='vocab'){const w=(q.html.match(/<b>(\w+)<\/b>/)||[])[1];const e=G.EN_WORDS.find(x=>w&&x[0]===w.toLowerCase().replace(/(ed|ing|s)$/,'')||x[0]===(w||'').toLowerCase());
     if(!e||oks[0].v!==e[1])bad.push('vocab key mismatch '+w+' '+(oks[0]&&oks[0].v))}
   if(f.id==='evid'||f.id==='comp'){if(!/th-pass/.test(q.html))bad.push(f.id+' no passage shown')}
  }
  // every passage sentence ends with a full stop, quote or mark and every evidence key points at real sentences
  G.EN_PASS.forEach(p=>{p.ev.forEach(e=>{if(!e.ok.every(i=>e.show.includes(i)&&p.s[i]))bad.push('ev keys outside shown '+p.t);if(e.show.length<5)bad.push('ev shows <5 '+p.t)});
    p.cp.forEach(c=>{if(new Set([c.ok].concat(c.wrong)).size!==4)bad.push('cp options '+p.t)})});
  return {n,cnt,bad:bad.slice(0,8),nbad:bad.length,fams:G.ENGLISH.map(f=>f.name)}});
 console.log(JSON.stringify(r));ok(r.nbad===0&&r.n>=4000,'English questions pass the checks ('+r.n+')');
 console.log('errs',JSON.stringify(errs));await b.close();
 // Tuesday 15 Dec: a whole English Trial Hall session
 const h=await open({viewport:{width:1024,height:768},pin:'2026-12-15T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.stretch=true});
 const td=await pg.evaluate(()=>{const t=EmberIsle.Trial.todays();return [t.key,t.name,t.fallback]});ok(td[0]==='english'&&!td[2],'Tuesday is English, not the Maths fallback: '+td);
 await pg.evaluate(()=>EmberIsle.Trial.start());await sleep(400);await pg.click('[data-th="begin"]');await sleep(300);
 const seen=[];
 for(let k=0;k<8;k++){
  const q=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return {fam:T.q.fam,kind:T.q.kind||'single',n:T.q.n||1,ok:T.q.opts.map((o,i)=>o.ok?i:-1).filter(i=>i>=0)}});seen.push(q.fam);
  for(const i of q.ok){await pg.click(`[data-th="opt"][data-i="${i}"]`)}
  await pg.click('[data-th="check"]');await sleep(250);
  if(k===0)await pg.screenshot({path:'pshots/en_q1.png'});
  await pg.click('[data-th="next"]');await sleep(250)}
 await sleep(500);const fin=await pg.evaluate(()=>document.body.innerText.slice(0,400).replace(/\n+/g,' | '));console.log('families seen',seen.join(','));console.log('finish:',fin);
 ok(/English/.test(fin)||/done|Well|Nice|finish/i.test(fin),'full English session completes');
 console.log('errs2',JSON.stringify(h.errs));await h.b.close()})();
