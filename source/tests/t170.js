const {open,create,sleep}=require('./th.js');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-30T12:00:00'});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const res=await pg.evaluate(()=>{
  const G=EmberIsle.Trial.gen,out={};const fams=['nvana','nvseq2','nvoddp','nvmatsum','nvnet'];
  for(const id of fams){const f=G.NVR.find(x=>x.id===id);const r={n:0,bad:[],types:{},nets:[]};
   for(let i=0;i<900;i++){const lv=1+i%3;let q;try{q=f.gen(lv)}catch(e){r.bad.push('throw '+e.message);continue}r.n++;
    const o=q.opts||[],oks=o.filter(x=>x.ok);
    const d=o.map(x=>JSON.stringify(x._d));
    const c=q.chk||{};r.types[c.type]=(r.types[c.type]||0)+1;
    const rec={oks:oks.length,nopts:o.length,distinct:new Set(d).size,okD:oks[0]&&oks[0]._d,chk:c,expl:q.expl,hasDiag:!!q.diag,lv};
    if(id==='nvnet')rec.nets=c.nets;
    if(oks.length!==1)r.bad.push('ok count '+oks.length);
    if(!f.id||typeof q.expl!=='string'||!q.expl)r.bad.push('no expl');
    (r.recs=r.recs||[]).push(rec)}
   out[id]=r}
  return out});
 const fold=cells=>{ // independent: carry a frame (u,v,n) of unit vectors across the net; faces are told apart by their outward normal
  const key=a=>a.join(','),neg=a=>a.map(x=>-x);const has=(x,y)=>cells.some(c=>c[0]===x&&c[1]===y);const seen=new Set(),normals=new Set();let bad=false;
  const go=(x,y,u,v,n)=>{const k=x+'|'+y;if(seen.has(k))return;seen.add(k);const nk=key(n);if(normals.has(nk))bad=true;normals.add(nk);
   if(has(x+1,y))go(x+1,y,neg(n),v,u);if(has(x-1,y))go(x-1,y,n,v,neg(u));if(has(x,y+1))go(x,y+1,u,neg(n),v);if(has(x,y-1))go(x,y-1,u,n,neg(v))};
  go(cells[0][0],cells[0][1],[1,0,0],[0,1,0],[0,0,1]);return !bad&&normals.size===6};
 const FILLS=['o','s','h'];
 for(const id of Object.keys(res)){const r=res[id];ok(r.n===900&&!r.bad.length,`${id}: 900 generated, no structural faults ${r.bad.slice(0,3)}`);
  const recs=r.recs;let f1=0,f2=0,f3=0;
  recs.forEach(x=>{if(x.oks!==1)f1++;if(id!=='nvoddp'&&x.distinct!==x.nopts)f2++;if(x.nopts<4)f3++});
  ok(f1===0,`${id}: always exactly one right answer`);ok(f2===0,`${id}: no two options alike (${f2})`);ok(f3===0,`${id}: at least four options`);
  console.log('     types',JSON.stringify(r.types));
  let f4=0;const bad=[];
  recs.forEach(x=>{const c=x.chk,rd=x.okD;
   if(id==='nvana'){if(c.type==='count'){if(rd!==c.right||c.right!==c.c0+c.k||c.a+c.k>6)f4++}else if(JSON.stringify(rd)!==JSON.stringify(c.right))f4++}
   if(id==='nvseq2'){if(c.type==='both'){const exp={n:c.s+3,f:(c.f0==='o'?'s':'o')};if(rd.n!==exp.n||rd.f!==exp.f)f4++}
     else if(c.type==='corner'){const e=(((c.a0+3*c.dir)%4)+4)%4;if(rd!==e||c.right!==e)f4++}
     else if(c.type==='alt'){if(rd!==c.b-2||c.right!==c.b-2||c.b-2<1)f4++}}
   if(id==='nvoddp'){const k=c.kinds,sd={triangle:3,square:4,pentagon:5,hexagon:6};
     if(c.type==='curve'){const cu=k.map((z,i)=>z==='circle'?i:-1).filter(i=>i>=0);if(cu.length!==1||cu[0]!==c.oi)f4++}
     else{const par=k.map(z=>sd[z]%2);const ones=par.filter(p=>p===1).length;const oddI=(ones===1?par.indexOf(1):ones===4?par.indexOf(0):-1);if(!(ones===1||ones===4)||oddI!==c.oi||(par.filter(p=>p===par[c.oi]).length!==1))f4++}}
   if(id==='nvmatsum'){const R=c.rows;if(R.length!==3)f4++;R.forEach(r=>{const v=c.type==='sum'?r[0]+r[1]:r[0]-r[1];if(v!==r[2]||r[2]<1||r[2]>6||r[0]>6)f4++});if(rd!==R[2][2]||c.right!==R[2][2])f4++;
     const ks=new Set(R.map(r=>r[0]+','+r[1]));if(ks.size!==3)f4++}
   if(id==='nvnet'){const n=x.nets;const v=n.map(fold);if(v[0]!==true||v.slice(1).some(z=>z))f4++;}
  });
  ok(f4===0,`${id}: answers re-derived independently (${f4} mismatches)`)}
 // how many free hexominoes are nets: 11 of 35
 const keys=new Map();res.nvnet.recs.forEach(x=>x.nets.forEach(c=>{keys.set(JSON.stringify(c.map(a=>a.join(','))),1)}));
 const goodSet=new Set(),badSet=new Set();
 res.nvnet.recs.forEach(x=>x.nets.forEach((c,i)=>{ // canonical via 8 symmetries
  const norm=cs=>{const mx=Math.min(...cs.map(a=>a[0])),my=Math.min(...cs.map(a=>a[1]));return cs.map(a=>[a[0]-mx,a[1]-my]).sort((p,q)=>p[0]-q[0]||p[1]-q[1])};
  let best=null;let cur=norm(c);for(let r=0;r<4;r++){for(const m of [cur,norm(cur.map(([x,y])=>[-x,y]))]){const k=JSON.stringify(m);if(best===null||k<best)best=k}cur=norm(cur.map(([x,y])=>[-y,x]))}
  (i===0?goodSet:badSet).add(best)}));
 ok(goodSet.size===11,'all 11 cube nets appear and no more ('+goodSet.size+')');
 ok(badSet.size>=15&&![...badSet].some(k=>goodSet.has(k)),'wrong shapes are never real nets ('+badSet.size+' kinds seen)');
 await h.b.close();console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
