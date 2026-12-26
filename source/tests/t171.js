const {open,create,sleep}=require('./th.js');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-30T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const res=await pg.evaluate(()=>{const G=EmberIsle.Trial.gen,out={};
  for(const id of ['nvopp','nvcube2','nvgroup','nvana2']){const f=G.NVR.find(x=>x.id===id);const r={n:0,bad:[],recs:[]};
   for(let i=0;i<600;i++){const lv=1+i%3;let q;try{q=f.gen(lv)}catch(e){r.bad.push('throw '+e.message);continue}r.n++;
    const o=q.opts||[],oks=o.filter(x=>x.ok),d=o.map(x=>JSON.stringify(x._d));
    if(!q.expl||!q.html)r.bad.push('text');
    r.recs.push({oks:oks.length,nopts:o.length,distinct:new Set(d).size,okD:oks[0]&&oks[0]._d,optD:o.map(x=>x._d),chk:q.chk,hasWhy:o.filter(x=>!x.ok).every(x=>x.why&&x.why.length>5)})}
   out[id]=r}return out});
 // ---- independent 3D folding with explicit rotation matrices (paper printed side toward the reader at -z, folding away from the reader)
 const mul=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r.reduce((s,_,k)=>s+A[i][k]*B[k][j],0)));
 const app=(M,v)=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
 const rotAbout=(axis,th)=>{const c=Math.round(Math.cos(th)),s=Math.round(Math.sin(th));
  if(axis==='x')return [[1,0,0],[0,c,-s],[0,s,c]];if(axis==='y')return [[c,0,s],[0,1,0],[-s,0,c]];return [[c,-s,0],[s,c,0],[0,0,1]]};
 function foldRot(cs){ // returns Map cellKey -> outward normal after folding, using rotations (4x4 as R,t)
  const has=(x,y)=>cs.some(c=>c[0]===x&&c[1]===y),res=new Map();
  const ident={R:[[1,0,0],[0,1,0],[0,0,1]],t:[0,0,0]};
  const compose=(T,R,pivot)=>{ // new transform = T ∘ (rotate by R about pivot point in paper coords)
    // x -> T( pivot + R (x - pivot) )
    const Rp=app(R,pivot);const t2=pivot.map((p,i)=>p-Rp[i]); // x -> R x + (pivot - R pivot)
    return {R:mul(T.R,R),t:app(T.R,t2).map((v,i)=>v+T.t[i])}};
  const go=(x,y,T)=>{const k=x+','+y;if(res.has(k))return;res.set(k,app(T.R,[0,0,-1]));
   const dirs=[[1,0,'y'],[-1,0,'y'],[0,1,'x'],[0,-1,'x']];
   for(const [dx,dy,ax] of dirs){if(!has(x+dx,y+dy))continue;
     const pivot=[x+.5+dx*.5,y+.5+dy*.5,0];
     // choose sign so the neighbour's centre moves to +z (away from the reader)
     let best=null;for(const th of [Math.PI/2,-Math.PI/2]){const R=rotAbout(ax,th);const cen=[x+.5+dx,y+.5+dy,0];const Rp=app(R,pivot);const moved=app(R,cen).map((v,i)=>v+pivot[i]-Rp[i]);if(moved[2]>.4)best=R}
     go(x+dx,y+dy,compose(T,best,pivot))}};
  go(cs[0][0],cs[0][1],ident);return res}
 // 24 proper rotations as integer matrices
 const rots=[];const P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];for(const p of P)for(const sg of [[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]]){const M=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<3;i++)M[i][p[i]]=sg[i];const det=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);if(det===1)rots.push(M)}
 ok(rots.length===24,'24 proper rotations');
 const key=v=>v.map(x=>Math.round(x)).join(',');
 const opp=v=>v.map(x=>-x);
 // opp
 {const R=res.nvopp;ok(R.n===600&&!R.bad.length,'nvopp generated 600 '+R.bad.slice(0,2));let f1=0,f2=0,f3=0,f4=0;
  R.recs.forEach(x=>{if(x.oks!==1)f1++;if(x.nopts!==5||x.distinct!==5)f2++;if(!x.hasWhy)f4++;
   const c=x.chk,fr=foldRot(c.cs);const nrm=fr.get(c.cs[c.target][0]+','+c.cs[c.target][1]);const wantKey=key(opp(nrm));let ans=-1;fr.forEach((n,k)=>{if(key(n)===wantKey)ans=c.cs.findIndex(q=>q[0]+','+q[1]===k)});
   if(ans!==c.answer||x.okD!==c.letters[ans]||c.letters[ans]===c.letters[c.target])f3++});
  ok(f1===0&&f2===0,`nvopp: one right answer, five distinct options (${f1}/${f2})`);ok(f3===0,`nvopp: opposite face matches independent rotation fold (${f3} mismatches)`);ok(f4===0,'nvopp: every wrong option explained')}
 // cube from net
 {const R=res.nvcube2;ok(R.n===600&&!R.bad.length,'nvcube2 generated 600 '+R.bad.slice(0,2));let f1=0,f2=0,f3=0,f4=0,f5=0,f6=0;
  R.recs.forEach(x=>{if(x.oks!==1)f1++;if(x.nopts!==5||x.distinct!==5)f2++;if(!x.hasWhy)f6++;
   const c=x.chk,fr=foldRot(c.cs),faceSym=new Map();c.cs.forEach((q,i)=>faceSym.set(key(fr.get(q[0]+','+q[1])),c.syms[i]));
   if(faceSym.size!==6)f3++;
   // views from the rotation group: cube turned by R, then read the faces at +z (top), +x (left), +y (right) -- the generator's canonical picture
   const valid=new Set(rots.map(M=>{const inv=M[0].map((_,j)=>[M[0][j],M[1][j],M[2][j]]);const at=v=>faceSym.get(key(app(inv,v)));return [at([0,0,1]),at([1,0,0]),at([0,1,0])].join('|')}));
   if(valid.size!==24)f4++;
   const good=x.okD,bads=x.optD.filter(d=>d!==good);if(x.optD.length-bads.length!==1)f5++;
   if(!valid.has(good))f5++;bads.forEach(b=>{if(valid.has(b))f5++;const s=b.split('|');if(new Set(s).size!==3)f5++})});
  ok(f1===0&&f2===0,`nvcube2: one right answer, five distinct cubes (${f1}/${f2})`);ok(f3===0&&f4===0,'nvcube2: six distinct symbols; 24 distinct cube views');
  ok(f5===0,`nvcube2: right cube IS a rotation of the folded net; wrong cubes are NOT (${f5} faults)`);ok(f6===0,'nvcube2: every wrong cube explained')}
 // group
 {const R=res.nvgroup;ok(R.n===600&&!R.bad.length,'nvgroup generated 600');let f1=0,f2=0,f3=0;
  R.recs.forEach(x=>{if(x.oks!==1)f1++;if(x.nopts!==5||x.distinct!==5)f2++;const c=x.chk;
   const holds=d=>c.fixed.every(k=>d[k]===c.base[k]);
   if(!c.group.every(holds))f3++;
   const sat=c.options.map(holds);if(sat.filter(Boolean).length!==1||!holds(x.okD))f3++;
   // free dimension takes three different values in the group, so it is not a shared feature
   if(new Set(c.group.map(d=>d[c.free])).size!==3)f3++});
  ok(f1===0&&f2===0,`nvgroup: one right answer, five distinct options (${f1}/${f2})`);ok(f3===0,`nvgroup: only the right one satisfies both shared features (${f3} faults)`)}
 // two-change analogies
 {const R=res.nvana2;ok(R.n===600&&!R.bad.length,'nvana2 generated 600');let f1=0,f2=0,f3=0;const types={};
  R.recs.forEach(x=>{if(x.oks!==1)f1++;if(x.nopts!==5||x.distinct!==5)f2++;const c=x.chk,rd=x.okD;types[c.type]=(types[c.type]||0)+1;
   if(c.type==='fillcount'){if(rd.n!==c.c0+c.k||rd.f!==c.f2||c.a+c.k>6)f3++}
   if(c.type==='turnshade'){if(rd.a!==(c.c0+c.q)%360||rd.f!==c.f2)f3++}
   if(c.type==='cornerfill'){if(rd.c!==(c.c0+c.q)%4||rd.f!==c.f2)f3++}});
  ok(f1===0&&f2===0,`nvana2: one right answer, five distinct options (${f1}/${f2})`);ok(f3===0,`nvana2: both changes applied (${f3} faults) ${JSON.stringify(types)}`)}
 await h.b.close();console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
