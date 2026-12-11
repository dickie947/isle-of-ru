/* Trial Hall Drop 2: Verbal Reasoning generators are valid and every key is independently re-checked from the question text */
const fs=require('fs'),cp=require('child_process');
const {open,create}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const qs=await page.evaluate(()=>{const out=[];for(const f of EmberIsle.Trial.gen.VERBAL)for(let lv=1;lv<=4;lv++)for(let k=0;k<500;k++){const q=f.gen(lv);out.push({f:f.id,lv,html:q.html,kind:q.kind,n:q.n,expl:q.expl,opts:q.opts})}return out});
 await b.close();
 const bad=[];const add=x=>{if(bad.length<40)bad.push(x)};
 const src=fs.readFileSync('/home/claude/emberisle/src/trial.js','utf8');
 const SYN=eval(src.match(/const SYN=(\[[\s\S]*?\]);\n  const OPP/)[1]);
 const ODD=eval(src.match(/const ODD=(\[[\s\S]*?\]);\n  const ODD_CLOSE/)[1]);
 const OPP=eval(src.match(/const OPP=(\[[\s\S]*?\]);/)[1]);
 // global word uniqueness
 const seen={};SYN.forEach(g=>g.w.forEach(w=>{if(seen[w])add('word in two synonym groups: '+w);seen[w]=g.id}));
 const gs={};ODD.forEach(g=>g.w.forEach(w=>{const k=w.toLowerCase();if(gs[k])add('word in two odd groups: '+w);gs[k]=g.id}));
 const wordsOf=fs.existsSync('/tmp/web2.json')?JSON.parse(fs.readFileSync('/tmp/web2.json','utf8')):null;
 const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
 const CMPS=[['taller','shorter','tallest','shortest'],['older','younger','oldest','youngest'],['faster','slower','fastest','slowest'],['heavier','lighter','heaviest','lightest'],['stronger','weaker','strongest','weakest']];
 const compoundOut=[];let stats={};
 for(const q of qs){stats[q.f]=(stats[q.f]||0)+1;const txt=strip(q.html),o=q.opts,tag=q.f+' L'+q.lv;
  if(/NaN|undefined/.test(JSON.stringify(q)))add(tag+' NaN/undefined');
  const want=q.kind==='multi'?q.n:1,okc=o.filter(x=>x.ok).length;if(okc!==want)add(tag+' wrong number correct '+okc);
  if(new Set(o.map(x=>x.t)).size!==o.length)add(tag+' duplicate options');
  o.filter(x=>!x.ok).forEach(x=>{if(!x.why)add(tag+' no reason for '+x.t)});
  const good=o.filter(x=>x.ok).map(x=>x.t),all=o.map(x=>x.t);
  if(q.f==='compound'){if(o.length!==6)add(tag+' want 6 options');compoundOut.push({good,all})}
  else if(q.f==='synonym'){if(o.length!==5)add(tag+' want 5');const t=txt.match(/same as (\S+)\s*\?$/)[1];const g=SYN.find(g=>g.w.includes(t));
   if(!g)add(tag+' target not in a group '+t);else{if(!g.w.includes(good[0])||good[0]===t)add(tag+' key not a synonym: '+t+' -> '+good[0]);all.filter(w=>w!==good[0]).forEach(w=>{if(g.w.includes(w))add(tag+' distractor is a synonym '+w+' of '+t)})}}
  else if(q.f==='opposite'){if(o.length!==5)add(tag+' want 5');const t=txt.match(/opposite of (\S+)\s*\?$/)[1];const g=SYN.find(g=>g.w.includes(t));
   const pr=OPP.find(p=>p.includes(g.id));const og=SYN.find(x=>x.id===(pr[0]===g.id?pr[1]:pr[0]));
   if(!og.w.includes(good[0]))add(tag+' key not opposite: '+t+' -> '+good[0]);
   all.filter(w=>w!==good[0]).forEach(w=>{if(og.w.includes(w))add(tag+' distractor also opposite '+w);const gg=SYN.find(x=>x.w.includes(w));if(gg.d===g.d&&gg.id!==g.id)add(tag+' same-domain distractor '+w+' vs '+t)})}
  else if(q.f==='odd'){if(o.length!==5)add(tag+' want 5');const grp=w=>ODD.filter(g=>g.w.includes(w)).map(g=>g.id);const odd=good[0],rest=all.filter(w=>w!==odd);
   const common=grp(rest[0]).filter(id=>rest.every(w=>grp(w).includes(id)));if(common.length!==1)add(tag+' four do not share exactly one group: '+rest);else if(grp(odd).includes(common[0]))add(tag+' odd belongs to the group')}
  else if(q.f==='deduce'){const cl=txt.split('Who is the')[0].split(/\.\s*/).map(s=>s.trim()).filter(Boolean);const ask=txt.split('Who is the')[1].replace('?','').trim();
   const ps=all.slice();const rel=cl.map(c=>{const m=c.match(/^(\w+) is (\w+) than (\w+)$/);return m?{a:m[1],w:m[2],b:m[3]}:null});if(rel.some(x=>!x))add(tag+' unparsed clue '+cl.join('|'));
   const cm=CMPS.find(c=>rel[0]&&(c.includes(rel[0].w)));if(!cm){add(tag+' unknown comparative');continue}
   const names=new Set();rel.forEach(r=>{names.add(r.a);names.add(r.b)});
   if(names.size!==ps.length)add(tag+' option names differ from clue names');
   // ranking: index 0 = most (tallest). 'a taller than b' => idx(a)<idx(b); 'a shorter than b' => idx(a)>idx(b)
   const sat=perms([...names]).filter(p=>rel.every(r=>r.w===cm[0]?p.indexOf(r.a)<p.indexOf(r.b):p.indexOf(r.a)>p.indexOf(r.b)));
   if(sat.length!==1)add(tag+' clues give '+sat.length+' orders');else{const p=sat[0],n=p.length;let pos;
    if(ask===cm[2])pos=0;else if(ask===cm[3])pos=n-1;else{const m=ask.match(/^(\w+) (\w+)$/);pos=['first','second','third','fourth','fifth'].indexOf(m[1]);if(m[2]!==cm[2])add(tag+' bad ask '+ask)}
    if(p[pos]!==good[0])add(tag+' wrong key: want '+p[pos]+' got '+good[0]+' ('+cl.join(' ')+' / '+ask+')')}}
  else if(q.f==='code'){const m=txt.match(/moves (\d+) places? (forward|back) in the alphabet\.\s*So (\w+) is written as (\w+)\s*\.\s*How is (\w+) written/);if(!m){add(tag+' unparsed code '+txt.slice(0,80));continue}
   const k=(m[2]==='forward'?1:-1)*(+m[1]);const sh=(w,s)=>[...w].map(c=>String.fromCharCode((c.charCodeAt(0)-65+s+260)%26+65)).join('');
   if(sh(m[3],k)!==m[4])add(tag+' example inconsistent');if(sh(m[5],k)!==good[0])add(tag+' wrong key '+good[0]+' want '+sh(m[5],k));if(o.length!==5)add(tag+' want 5')}
 }
 fs.writeFileSync('/tmp/compound_out.json',JSON.stringify(compoundOut));
 const r=cp.spawnSync('python3',['-c',`
import json
from english_words import get_english_words_set
W=get_english_words_set(['web2'],lower=True)|{'seashell','sandcastle'}
d=json.load(open('/tmp/compound_out.json'));bad=0
for q in d:
    a,b=q['good']
    if not ((a+b) in W or (b+a) in W): bad+=1;print('answer not a word',a,b)
    for x in q['all']:
        for y in q['all']:
            if x!=y and (x+y) in W and {x,y}!={a,b}: bad+=1;print('extra compound',x,y)
print('compound problems',bad)`],{encoding:'utf8'});
 console.log(r.stdout.split('\n').slice(-6).join('\n'));if(/compound problems [1-9]/.test(r.stdout))add('compound check failed');
 console.log(JSON.stringify(stats));console.log('problems:',bad.length);bad.forEach(x=>console.log(' -',x));console.log('page errors:',errs.length?errs:'none');process.exit(bad.length?1:0)})();
