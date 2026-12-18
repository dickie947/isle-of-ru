const {open,create}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
const res=await page.evaluate(()=>{
 const out={bad:[],n:{}};const bad=(m)=>{if(out.bad.length<40)out.bad.push(m)};
 const NVR=EmberIsle.Trial.gen.NVR,PUZ=EmberIsle.Trial.gen.PUZ,F=(L,id)=>L.find(f=>f.id===id);
 /* independent polycube tools */
 const rots=[];{const ps=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];for(const p of ps)for(const a of[1,-1])for(const b of[1,-1])for(const c of[1,-1]){
   // determinant of signed permutation matrix
   const M=[[0,0,0],[0,0,0],[0,0,0]];M[0][p[0]]=a;M[1][p[1]]=b;M[2][p[2]]=c;
   const d=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
   if(d===1)rots.push(M)}}
 const ap=(M,c)=>[0,1,2].map(i=>M[i][0]*c[0]+M[i][1]*c[1]+M[i][2]*c[2]);
 const norm=cs=>{const m=[0,1,2].map(i=>Math.min(...cs.map(c=>c[i])));return cs.map(c=>c.map((v,i)=>v-m[i])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])};
 const key=cs=>JSON.stringify(norm(cs));
 const same=(a,b)=>rots.some(M=>key(a.map(c=>ap(M,c)))===key(b));
 const orient=cs=>[...new Set(rots.map(M=>key(cs.map(c=>ap(M,c)))))].map(k=>JSON.parse(k));
 const conn=cs=>{const s=new Set([0]),st=[0];while(st.length){const i=st.pop();cs.forEach((c,j)=>{if(!s.has(j)&&Math.abs(c[0]-cs[i][0])+Math.abs(c[1]-cs[i][1])+Math.abs(c[2]-cs[i][2])===1){s.add(j);st.push(j)}})}return s.size===cs.length};
 const tile=(target,pieces)=>{ // brute force, different method: try every placement of every piece, exact cover via recursion on pieces
   const T=new Set(target.map(c=>c.join()));const all=pieces.map(p=>{const pl=[];for(const o of orient(p))for(const t of target){for(const a of o){const d=[t[0]-a[0],t[1]-a[1],t[2]-a[2]];const q=o.map(c=>[c[0]+d[0],c[1]+d[1],c[2]+d[2]]);if(q.every(c=>T.has(c.join())))pl.push(new Set(q.map(c=>c.join())))}}return pl});
   const rec=(i,used)=>{if(i===pieces.length)return used.size===T.size;for(const pl of all[i]){let ok=true;for(const c of pl)if(used.has(c)){ok=false;break}if(!ok)continue;const u=new Set(used);pl.forEach(c=>u.add(c));if(rec(i+1,u))return true}return false};return rec(0,new Set())};
 /* nvbuild */
 out.n.nvbuild=0;for(let lv=1;lv<=4;lv++)for(let k=0;k<25;k++){const q=F(NVR,'nvbuild').gen(lv);out.n.nvbuild++;const {target,sets}=q.dbg;
   if(!conn(target))bad('build target not connected');
   if(q.opts.length!==5)bad('build needs 5 options');
   sets.forEach((s,i)=>{const tot=s.reduce((a,p)=>a+p.length,0);if(!s.every(conn))bad('piece not connected');const t=tile(target,s);if(i===0&&!t)bad('build L'+lv+': correct set does not tile');if(i>0&&t)bad('build L'+lv+': distractor '+i+' tiles the target')});
   const ks=sets.map(s=>s.map(p=>orient(p).map(key).sort()[0]).sort().join('#'));if(new Set(ks).size!==5)bad('duplicate sets');
   const oks=q.opts.filter(o=>o.ok);if(oks.length!==1||oks[0].v!==0)bad('build ok flag');
   if(!q.opts.every(o=>o.t.startsWith('<svg')))bad('build option not svg')}
 /* nvrot3d */
 out.n.nvrot3d=0;for(let lv=1;lv<=4;lv++)for(let k=0;k<40;k++){const q=F(NVR,'nvrot3d').gen(lv);out.n.nvrot3d++;const {base,items}=q.dbg;
   if(q.opts.length!==5)bad('rot needs 5 options');
   if(!same(items[0],base))bad('rot correct option is not a turn of the original');
   for(let i=1;i<items.length;i++)if(same(items[i],base))bad('rot L'+lv+': distractor '+i+' IS a turn of the original');
   if(!(items.every(c=>c.length===base.length&&conn(c))))bad('rot size/connect')}
 /* pzpath */
 out.n.pzpath=0;for(let lv=1;lv<=4;lv++)for(let k=0;k<40;k++){const q=F(PUZ,'pzpath').gen(lv);out.n.pzpath++;const d=q.dbg,W=d.W;
   const w0=q.ui.init();if(q.ui.ok(w0)||q.ui.ready(w0))bad('path ok/ready when empty');
   const mk=sol=>{const w=q.ui.init();sol.forEach((p,i)=>w.paths[i]=p.slice());return w};
   const w=mk(d.sol);if(!q.ui.ready(w)||!q.ui.ok(w))bad('path L'+lv+': stored solution rejected');
   // sol paths: independent check
   const seen=new Set();d.sol.forEach((p,i)=>{if(p[0]!==d.sc[i])bad('sol start');const e=p[p.length-1];if(d.vals[d.nc.indexOf(e)]!==d.ans[i])bad('sol end value');p.forEach((c,j)=>{if(seen.has(c))bad('sol overlap');seen.add(c);if(j){const a=p[j-1];if(Math.abs(a%W-c%W)+Math.abs(Math.floor(a/W)-Math.floor(c/W))!==1)bad('sol not adjacent')}})});
   // swap two ends => must be rejected
   const w2=mk(d.sol);if(d.sol.length>1){const a=w2.paths[0],b=w2.paths[1];const ea=a[a.length-1];a[a.length-1]=b[b.length-1];b[b.length-1]=ea;if(q.ui.ok(w2))bad('path: swapped ends accepted')}
   // overlap must be rejected
   const w3=mk(d.sol);w3.paths[0]=w3.paths[0].concat([]);const w4=mk(d.sol);w4.paths[1]=[d.sol[1][0],d.sol[0][1]||d.sol[0][0],...d.sol[1].slice(1)];if(q.ui.ok(w4))bad('path: overlap accepted');
   // UI-level: draw the stored solution via gd/gm and check ok
   const wu=q.ui.init();d.sol.forEach(p=>{q.ui.act(wu,'gd',p[0]);for(let j=1;j<p.length;j++)q.ui.act(wu,'gm',p[j])});if(!q.ui.ok(wu))bad('path L'+lv+': drawing the solution by UI not accepted');
   // UI refuses to cross: try to draw into another path's cell
   const wv=q.ui.init();q.ui.act(wv,'gd',d.sol[0][0]);for(let j=1;j<d.sol[0].length;j++)q.ui.act(wv,'gm',d.sol[0][j]);q.ui.act(wv,'gd',d.sol[1][0]);const before=wv.paths[1].length;const cell=d.sol[0][1];if(q.ui.act(wv,'gm',cell)&&wv.paths[1].includes(cell))bad('UI let a path run through another path')}
 /* pzpics */
 out.n.pzpics=0;for(let lv=1;lv<=4;lv++)for(let k=0;k<60;k++){const q=F(PUZ,'pzpics').gen(lv);out.n.pzpics++;const d=q.dbg,n=d.n;
   const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
   const nm=d.ks.map(k=>({sun:'sun',moon:'moon',star:'star',tree:'tree',boat:'boat',house:'house'}[k]));
   const okf=p=>d.rules.every(t=>{let m;
     if(m=t.match(/^The (\w+) cannot go in the first frame/))return nm[p[0]]!==m[1];
     if(m=t.match(/^The (\w+) cannot go in the last frame/))return nm[p[n-1]]!==m[1];
     if(m=t.match(/^The (\w+) cannot go at either end/))return nm[p[0]]!==m[1]&&nm[p[n-1]]!==m[1];
     if(m=t.match(/^The (\w+) and the (\w+) must be in frames next to/)){const i=p.findIndex(x=>nm[x]===m[1]),j=p.findIndex(x=>nm[x]===m[2]);return Math.abs(i-j)===1}
     if(m=t.match(/^The (\w+) and the (\w+) must not be in frames next to/)){const i=p.findIndex(x=>nm[x]===m[1]),j=p.findIndex(x=>nm[x]===m[2]);return Math.abs(i-j)!==1}
     if(m=t.match(/^The (\w+) must be somewhere to the left of the (\w+)/)){const i=p.findIndex(x=>nm[x]===m[1]),j=p.findIndex(x=>nm[x]===m[2]);return i<j}
     bad('unparsed rule '+t);return false});
   const cnt=perms([...Array(n).keys()]).filter(okf).length;
   if(String(cnt)!==q.ans)bad('pics L'+lv+': answer '+q.ans+' but brute force says '+cnt+' for '+d.rules.join('|'));
   if(cnt<2)bad('pics too few');
   // play it: place all valid arrangements through the UI, then a bad one, then a duplicate
   const w=q.ui.init();const place=p=>{p.forEach((t,s)=>{q.ui.act(w,'t',t);q.ui.act(w,'s',s)})};
   const vs=perms([...Array(n).keys()]).filter(okf);vs.forEach(p=>place(p));if(w.saved.length!==cnt)bad('pics: auto-count '+w.saved.length+' vs '+cnt);
   place(vs[0]);if(w.saved.length!==cnt||w.last.res!=='dup')bad('pics: duplicate not detected');
   const badp=perms([...Array(n).keys()]).find(p=>!okf(p));if(badp){place(badp);if(w.saved.length!==cnt||w.last.res!=='bad')bad('pics: bad arrangement saved');}
   if(q.ui.view(w,false).includes(' '+q.ans+' arrangements'))bad('leaks total')}
 return out});
console.log(JSON.stringify(res));console.log('errs',errs);await b.close()})();
