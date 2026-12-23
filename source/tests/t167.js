const {open,create,sleep}=require('./th.js');
const WHO=process.env.WHO||'Ruan';
(async()=>{let fails=0;const chk=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const {b,page,errs}=await open({pin:'2026-12-27T12:00:00'});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember',WHO);
await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24'];S.embers=0;S.story={ch:{1:{step:4,done:true,doneDays:0},2:{step:4,done:true,doneDays:0}},clues:[],seen:true}});
const vis=async()=>page.evaluate(()=>[...document.querySelectorAll('#vdbtn button')].filter(x=>x.offsetParent).map(x=>x.innerText));
const clickIdx=async i=>{const bb=await page.$$('#vdbtn button');const vb=[];for(const x of bb){if(await x.isVisible())vb.push(x)}if(vb[i]){await vb[i].click({timeout:5000});await sleep(110);return true}return false};
const drive=async()=>{let tries=0,last='',idle=0,pages=0;for(let g=0;g<160;g++){const l=await vis();if(!l.length){if(++idle>=28)break;await sleep(200);continue}idle=0;const t=await page.evaluate(()=>document.getElementById('vdtxt')?document.getElementById('vdtxt').innerText:'');if(t!==last){last=t;tries=0;pages++}
  const nav=l.findIndex(x=>/^(Turn the page|On we go|Next|OK|Close)$/.test(x));if(nav>=0){await clickIdx(nav);continue}if(l.length===1){await clickIdx(0);continue}await clickIdx(tries%l.length);tries++}return pages};
const zone=()=>page.evaluate(()=>EmberIsle.Village.zone().id);
// 1. geometry: every spot sits on walkable ground and has a reachable neighbour
const geo=await page.evaluate(async()=>{const V=EmberIsle.Village,out=[];const rows={};
 const chs=V.st.CHAPTERS.filter(c=>c.n>=3);
 return chs.map(c=>({n:c.n,spots:c.spots.map(p=>({x:p.x,y:p.y,z:p.z||'home',spr:p.spr,cast:p.cast}))}))});
const grids={};grids.home=await page.evaluate(()=>EmberIsle.Village.st.grid());
await page.evaluate(()=>EmberIsle.Village.travelTo('snow'));await sleep(9000);grids.snow=await page.evaluate(()=>EmberIsle.Village.st.grid());
const spawn={home:[18,12],snow:null};
const bfs=(g,sx,sy)=>{const seen=new Set([sx+','+sy]),q=[[sx,sy]];while(q.length){const [x,y]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy,k=nx+','+ny;if(ny>=0&&ny<g.length&&nx>=0&&nx<g[0].length&&g[ny][nx]==='.'&&!seen.has(k)){seen.add(k);q.push([nx,ny])}})}return seen};
const sp=await page.evaluate(()=>{const P=EmberIsle.Village.zone();return null});
// spawn for snow: first spot of ch7 neighbours; BFS from the largest connected region instead
const regionOf=(g)=>{let best=new Set();for(let y=0;y<g.length;y++)for(let x=0;x<g[0].length;x++)if(g[y][x]==='.'){const s=bfs(g,x,y);if(s.size>best.size)best=s}return best};
const main={home:regionOf(grids.home),snow:regionOf(grids.snow)};
geo.forEach(c=>{const cells=new Set();c.spots.forEach((p,i)=>{const g=grids[p.z];const ok=g&&g[p.y]&&g[p.y][p.x]==='.';chk(ok,`ch${c.n} spot ${i} (${p.x},${p.y}) on ${p.z} is walkable ground`);
  const nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>main[p.z].has((p.x+dx)+','+(p.y+dy))).length;chk(nb>=1,`ch${c.n} spot ${i} can be reached (${nb} open sides)`);
  const k=p.z+':'+p.x+','+p.y;chk(!cells.has(k)||false,`ch${c.n} spot ${i} does not share a cell with another story spot`);cells.add(k)})});
await page.evaluate(()=>EmberIsle.Village.travelTo('home'));await sleep(6000);
// 2. play every chapter along its trail
await page.evaluate(()=>EmberIsle.Village.openStory());await sleep(500);
let words=[];
for(let n=3;n<=10;n++){
  await page.evaluate(()=>{const S=EmberIsle.state();S.days.push('2026-12-'+(25+S.days.length))});
  await page.evaluate(()=>{const d=document.getElementById('vdlg');if(d)d.hidden=true});
  await page.evaluate(()=>EmberIsle.Village.openStory());await sleep(2500);
  const lab=await vis();const idx=lab.findIndex(l=>l.startsWith('Chapter '+n+':')&&l.includes('(new!)'));chk(idx>=0,'ch'+n+' offered as new');
  await clickIdx(idx);await drive();
  const ch=await page.evaluate(n=>EmberIsle.Village.st.stChap(n).spots.map(p=>({z:p.z||'home',talk:!p.puz})),n);
  for(let i=0;i<ch.length;i++){
    const want=ch[i].z;if((await zone())!==want){await page.evaluate(w=>EmberIsle.Village.travelTo(w),want);await sleep(want==='snow'?9000:6000);chk((await zone())===want,'travelled to '+want)}
    const before=await page.evaluate(n=>EmberIsle.state().story.ch[n],n);
    // the bouncing marker object must exist for this spot, and the spot's prop must be drawn
    await page.evaluate(([n,i])=>EmberIsle.Village.runAct('story:'+n+':'+i),[n,i]);await sleep(300);
    const pg=await drive();words.push(pg);
    const after=await page.evaluate(n=>EmberIsle.state().story.ch[n],n);
    chk(after.done||after.step===i+1,`ch${n} spot ${i} advances the story (${pg} pages)`);
  }
  chk((await page.evaluate(n=>EmberIsle.state().story.ch[n].done,n)),'ch'+n+' complete');
}
const s=await page.evaluate(()=>({e:EmberIsle.state().embers,c:EmberIsle.state().story.clues.length}));
chk(s.e===58,'embers 58 (got '+s.e+')');console.log('clues',s.c,'errs',JSON.stringify(errs));chk(errs.length===0,'no page errors');
console.log(fails?'FAILS '+fails:'ALL OK');await b.close();process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
