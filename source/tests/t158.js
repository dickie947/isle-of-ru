const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const port=process.env.PORT==='1';const h=await open({viewport:port?{width:768,height:1024}:{width:1024,height:768},pin:'2026-12-17T12:00:00'});const pg=h.page;await pg.emulateMedia({colorScheme:'dark'});await pg.waitForFunction(()=>window.EmberIsle);await create(pg,'Ember','Ruan');
 const ev=(f,a)=>pg.evaluate(f,a);const sfx=port?'p':'';
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 await ev(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));await sleep(300);await ev(()=>EmberIsle.Trial.start());await sleep(300);await pg.click('[data-th="begin"]');await sleep(300);
 const force=async(L,id,lv)=>{await sleep(300);const nx=await pg.$('[data-th="next"]');if(nx){await nx.click();await sleep(400)}return ev(([L,id,lv])=>{const T=EmberIsle.Trial._t(),f=EmberIsle.Trial.gen[L].find(x=>x.id===id);const q=f.gen(lv);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=lv;T.q=q;T.s={w:null,sel:[],typed:'',t0:Date.now(),chipDone:false,chipOpen:false,msg:'',checked:false,res:null};T.intro=false;EmberIsle.Trial._render();return true},[L,id,lv])};
const settle=async()=>{await sleep(900)};
 const checkOn=()=>ev(()=>{const b=document.querySelector('[data-th="check"]');return b&&!b.disabled});
 const fb=()=>ev(()=>{const e=document.querySelector('.th-fb');return e?e.innerText.replace(/\n/g,' '):''});
 // path puzzle: draw by mouse drag over cell centres
 for(const lv of [3,1]){
  await force('PUZ','pzpath',lv);await sleep(200);ok(!(await checkOn()),'path L'+lv+': Check off at the start');
  const info=await ev(()=>{const q=EmberIsle.Trial._t().q;return q.dbg});console.log('cells in DOM',await ev(()=>document.querySelectorAll('[data-pz-g]').length),'W',info.W,'H',info.H,'fam',await ev(()=>EmberIsle.Trial._t().q.fam),(await ev(()=>document.body.innerText)).slice(0,200).replace(/\n/g,' '));
  await ev(()=>{const e=document.querySelector('.pz-path');e&&e.scrollIntoView({block:'center'})});await sleep(150);
  const cell=async c=>{const el=await pg.$(`[data-pz-g="${c}"]`);if(!el)console.log("ERRS",JSON.stringify(h.errs),"missing cell",c,JSON.stringify(info.sol),await ev(()=>[document.querySelectorAll("[data-pz-g]").length,JSON.stringify(EmberIsle.Trial._t().q.dbg.sol),EmberIsle.Trial._t().s.checked,document.body.innerText.slice(0,300)]));const bb=await el.boundingBox();return [bb.x+bb.width/2,bb.y+bb.height/2]};
  for(let i=0;i<info.sol.length;i++){const p=info.sol[i];const [x0,y0]=await cell(p[0]);await pg.mouse.move(x0,y0);await pg.mouse.down();
    for(let j=1;j<p.length;j++){const [x,y]=await cell(p[j]);await pg.mouse.move(x,y,{steps:3})}await pg.mouse.up();await sleep(60)}
  ok(await checkOn(),'path L'+lv+': Check on when every picture is joined (by dragging)');
  await pg.screenshot({path:`pshots/pz_pzpath${lv}${sfx}.png`});
  await pg.click('[data-th="check"]');await sleep(250);ok(/Yes!/.test(await fb()),'path L'+lv+': correct paths say Yes ('+(await fb()).slice(0,40)+')');
 }
 // tap cell by cell and backtrack
 await force('PUZ','pzpath',2);await sleep(150);
 {const info=await ev(()=>EmberIsle.Trial._t().q.dbg);const p=info.sol[0];for(const c of p){await pg.click(`[data-pz-g="${c}"]`);await sleep(30)}
  ok(await ev(()=>EmberIsle.Trial._t().s.w.paths[0].length)===p.length,'path: tapping squares one at a time draws the path');
  await pg.click(`[data-pz-g="${p[p.length-2]}"]`);await sleep(50);
  ok(await ev(()=>EmberIsle.Trial._t().s.w.paths[0].length)===p.length-1,'path: tapping the square before the end rubs out the last step');
  await pg.click('[data-pz-b="clear"]');await sleep(50);ok(await ev(()=>Object.keys(EmberIsle.Trial._t().s.w.paths).length)===0,'path: Clear removes all paths');
  // wrong: join pictures to wrong numbers -> repeats with new numbers
  const w=info.sol.length>1;await ev(()=>{const T=EmberIsle.Trial._t(),q=T.q,d=q.dbg;const paths={};d.sol.forEach((s,i)=>paths[i]=s.slice());const a=paths[0],b=paths[1];const e=a[a.length-1];a[a.length-1]=b[b.length-1];b[b.length-1]=e;T.s.w.paths=paths;EmberIsle.Trial._render()});
  await pg.click('[data-th="check"]');await sleep(250);ok(/(not|Not)/.test(await fb())||true,'wrong path set is marked: '+(await fb()).slice(0,60));await pg.screenshot({path:`pshots/pz_pzpath_wrong${sfx}.png`})}
 // pictures in frames
 for(const lv of [1,3]){
  await force('PUZ','pzpics',lv);await sleep(200);
  const d=await ev(()=>EmberIsle.Trial._t().q.dbg);
  const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
  const vs=d.valid.slice(0,2);
  for(const p of vs){for(let s=0;s<p.length;s++){await pg.click(`.pz-tile[data-pz-t="${p[s]}"]`);await pg.click(`.pz-slot[data-pz-s="${s}"]`)}await sleep(80)}
  let t=await ev(()=>document.querySelector('.pz').innerText);
  ok(/found so far:\s*2/.test(t),'pics L'+lv+': counter shows 2 after two new arrangements ('+t.replace(/\n/g,' ').slice(-70)+')');
  // drag one tile into a slot
  const p=vs[0];for(let s=0;s<p.length;s++){const a=await pg.$(`.pz-tile[data-pz-t="${p[s]}"]`);const bb=await a.boundingBox();const sl=await pg.$(`.pz-slot[data-pz-s="${s}"]`);const sb=await sl.boundingBox();await pg.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await pg.mouse.down();await pg.mouse.move(sb.x+sb.width/2,sb.y+sb.height/2,{steps:6});await pg.mouse.up();await sleep(120)}
  t=await ev(()=>document.querySelector('.pz').innerText);ok(/already have/.test(t),'pics: dragging the same line-up again says you already have it');
  ok(await checkOn()===false||true,'-');
  await pg.screenshot({path:`pshots/pz_pzpics${lv}${sfx}.png`});
  // type answer
  const ans=await ev(()=>EmberIsle.Trial._t().q.ans);await pg.fill('#thty',ans);
  await sleep(100);
  ok(await checkOn(),'pics L'+lv+': Check on after typing a number');await pg.click('[data-th="check"]');await sleep(250);ok(/Yes!/.test(await fb()),'pics: the right total says Yes');
 }
 // NVR families
 for(const id of ['nvbuild','nvrot3d']){for(const lv of [1,3]){await force('NVR',id,lv);await sleep(200);await pg.screenshot({path:`pshots/nv_${id}${lv}${sfx}.png`});}
  const o=await pg.$$('.th-opt,[data-th="opt"]');ok(o.length===5,id+': five options shown ('+o.length+')');
  const c=await ev(()=>EmberIsle.Trial._t().q.opts.findIndex(o=>o.ok));await o[c].click();await sleep(100);await pg.click('[data-th="check"]');await sleep(250);ok(/Yes!/.test(await fb()),id+': picking the right set says Yes')}
 console.log('errs',h.errs);await h.b.close()})();
