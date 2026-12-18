const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const h=await open({viewport:{width:1024,height:768}});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 const r=await pg.evaluate(()=>{
  const bad=[],cnt={};const NVR=EmberIsle.Trial.gen.NVR;
  const norm=cs=>{const mx=Math.min(...cs.map(c=>c[0])),my=Math.min(...cs.map(c=>c[1]));return JSON.stringify(cs.map(c=>[c[0]-mx,c[1]-my]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]))};
  const rot=cs=>cs.map(([x,y])=>[-y,x]),flip=cs=>cs.map(([x,y])=>[-x,y]);
  const key=o=>JSON.stringify(o);
  for(const fam of NVR)for(let lv=1;lv<=4;lv++)for(let i=0;i<260;i++){
   const q=fam.gen(lv),c=q.chk,id=fam.id;cnt[id]=(cnt[id]||0)+1;const O=q.opts;
   const oks=O.filter(o=>o.ok);
   if(oks.length!==1)bad.push([id,'oks',oks.length]);
   if(O.length<5)bad.push([id,'nopts',O.length]);
   if(!q.expl||!q.html)bad.push([id,'text']);
   const ts=new Set(O.map(o=>o.t));if(id!=='nvodd'&&ts.size!==O.length)bad.push([id,'dupimg']);
   const right=oks[0]&&oks[0]._d;
   if(id==='nvodd'){const same=O.filter(o=>!o.ok).map(o=>key(o._d));if(new Set(same).size!==1||key(same[0])===key(right)||!(right.k!==c.kind)!==!(right.f!==c.fill)&&false)bad.push([id,'odd']);
     const dk=right.k!==c.kind,df=right.f!==c.fill;if(dk===df)bad.push([id,'odd-attr'])}
   if(id==='nvseq'){
    if(c.type==='seq-turn'){const e=(((c.a0+c.dir*c.step*4)%360)+360)%360;if(right!==e||c.right!==e)bad.push([id,'turn',right,e]);const all=O.map(o=>o._d);if(new Set(all).size!==5)bad.push([id,'turnuniq'])}
    if(c.type==='seq-count'){const e=c.s+c.step*4;if(right!==e)bad.push([id,'count',right,e]);if(e>9)bad.push([id,'count>9']);if(new Set(O.map(o=>o._d)).size!==5)bad.push([id,'countuniq'])}
    if(c.type==='seq-fill'){const e=c.order[4%3];if(right.f!==e||right.k!==c.kind)bad.push([id,'fill']);if(new Set(O.map(o=>key(o._d))).size!==5)bad.push([id,'filluniq'])}}
   if(id==='nvmat'){const e=c.latin?{k:c.shapes[(2+2)%3],f:c.fills[2]}:{k:c.shapes[2],f:c.fills[2]};if(right.k!==e.k||right.f!==e.f)bad.push([id,'mat']);if(new Set(O.map(o=>key([o._d.k,o._d.f]))).size!==5)bad.push([id,'matuniq'])
     if(new Set(c.shapes).size!==3||new Set(c.fills).size!==3)bad.push([id,'matset'])}
   if(id==='nvturn'){let e=c.cs;if(c.mode==='cw')e=rot(c.cs);else if(c.mode==='ccw')e=rot(rot(rot(c.cs)));else e=flip(c.cs);
     if(norm(right)!==norm(e))bad.push([id,'turn',c.mode]);const ks=O.map(o=>norm(o._d));if(new Set(ks).size!==ks.length)bad.push([id,'turnuniq']);
     // the shape must not equal its own mirror (so a flip is a real change)
     let sym=false,m=flip(c.cs);let t=c.cs;for(let k=0;k<4;k++){if(norm(t)===norm(m))sym=true;t=rot(t)}if(sym)bad.push([id,'achiral'])}
   if(id==='nvcube'){if(right!==c.h.flat().reduce((a,b)=>a+b,0)||right!==c.tot)bad.push([id,'cube']);if(new Set(O.map(o=>o._d)).size!==O.length)bad.push([id,'cubeuniq']);if(O.some(o=>!(o._d>0)))bad.push([id,'cube<=0'])}
   if(id==='nvfold'){const mir=hs=>hs.map(h=>[h[0],h[1]]);const R=right;const half=R.filter(h=>h[0]>50)[0],oth=R.filter(h=>h[0]<50)[0];
     if(R.length!==2||!half||!oth||Math.abs((half[0]-50)-(50-oth[0]))>1e-9||half[1]!==oth[1])bad.push([id,'fold']);
     if(c.kind==='tri'&&!(half[2]===-oth[2]))bad.push([id,'foldflip']);
     const k=hs=>JSON.stringify(hs.map(h=>[h[0],h[1],c.kind==='circle'?0:h[2]]).sort());if(new Set(O.map(o=>k(o._d))).size!==O.length)bad.push([id,'folduniq']);
     if(c.d<14||c.d>34)bad.push([id,'fold-d'])}
   if(id==='nvhid'){const T=new Set(c.target);const has=f=>[...T].every(e=>f.includes(e));O.forEach(o=>{if(has(o._set)!==o.ok)bad.push([id,'hidden',o.ok])});if(c.target.length<5)bad.push([id,'tlen'])}
  }
  return {cnt,nbad:bad.length,bad:bad.slice(0,8)}});
 console.log(JSON.stringify(r));
 ok(r.nbad===0,'all picture questions verify by independent checks ('+Object.values(r.cnt).reduce((a,b)=>a+b,0)+' generated)');
 await h.b.close()})();
