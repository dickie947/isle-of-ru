const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 // 1. surveyor questions: 600 random builds, every kind: answer re-derived, options sound
 const r=await ev(()=>{const Y=EmberIsle.Village.yard;const ids=['floor','wallW','wallS','window','door','gate','fence','roof','tower','hull','mast','sail','rune','shield','prow','mead'];
   let bad=[],n=0;const rs=(a)=>a[Math.floor(Math.random()*a.length)];
   for(let t=0;t<600;t++){const sz=rs(['hut','house','hall']),d=Y.dims(sz),p={};const cnt=3+Math.floor(Math.random()*40);
     for(let k=0;k<cnt;k++)p[Math.floor(Math.random()*d.c)+','+Math.floor(Math.random()*d.r)]=rs(ids);
     if(Math.random()<.2)p['0,0']='door';
     const rec={n:rs(['Cabin','Fort <b>','Den']),s:sz,c:d.c,r:d.r,p};
     for(const kinds of [['area','perim'],['total','free'],['planks','area']]){const qs=Y.questions(rec,kinds);
       qs.forEach(q=>{n++;const bb=Y.bbox(p);
         let want=null;if(q.kind==='area')want=bb.w*bb.h;if(q.kind==='perim')want=2*(bb.w+bb.h);if(q.kind==='free')want=d.c*d.r-bb.w*bb.h;if(q.kind==='total')want=Object.keys(p).length;
         if(want!==null&&q.ans!==want)bad.push('answer '+q.kind+' '+q.ans+' vs '+want);
         if(!q.opts.includes(q.ans))bad.push('no answer in opts');if(new Set(q.opts).size!==q.opts.length)bad.push('dup opts '+q.opts);if(q.opts.some(o=>!(o>0)))bad.push('non-positive '+q.opts);
         if(!q.how.includes(String(q.ans)))bad.push('how misses answer '+q.kind);if(q.text.includes('<b>'))bad.push('unescaped name');
         if(q.kind==='planks'){const m=q.text.match(/You used (\d+) .* pieces\. Each one cost (\d+)/);if(!m||q.ans!==+m[1]*+m[2])bad.push('planks '+q.text+' '+q.ans)}})}}
   return {n,bad:bad.slice(0,6),nbad:bad.length}});
 console.log(JSON.stringify(r));ok(r.nbad===0&&r.n>3000,'surveyor questions correct ('+r.n+')');
 // 2. legacy save: a build made before v2.9.0 is a great hall
 const leg=await ev(()=>{const S=EmberIsle.state();S.yard={stock:{plank:5,stone:5,straw:5,rope:1,cloth:1},p:{'3,3':'wallW','4,3':'wallW'},crate:'',name:'Old',intro:true};const y=EmberIsle.Village.yard.y();return {size:y.size,town:Array.isArray(y.town)&&y.town.length,dims:EmberIsle.Village.yard.dims(y.size)}});
 console.log(JSON.stringify(leg));ok(leg.size==='hall'&&leg.town===0&&leg.dims.c===24,'old build becomes a great hall, empty town');
 // 3. fresh yard asks for a size; chosen size opens the editor with the right grid
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];S.yard={stock:{plank:50,stone:20,straw:20,rope:5,cloth:5},p:{},crate:'',name:'',intro:true};EmberIsle.Village.travelTo('yard')});
 await page.waitForFunction(()=>EmberIsle.Village.zone().id==='yard'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(400);
 ok(await ev(()=>document.querySelectorAll('[data-yd="size"]').length)===3,'size chooser shows three sizes');
 await page.click('[data-yd="size"][data-k="hut"]');await sleep(500);
 const cv=await ev(()=>{const c=document.getElementById('ydcv');return [c.width,c.height]});ok(cv[0]===8*72&&cv[1]===6*72,'hut editor is 8x6 '+cv);
 ok(await ev(()=>!!document.querySelector('[data-yd="resize"]')),'empty plot offers a different size');
 // 4. raise without door / too few pieces is refused with a message
 await page.click('[data-yd="raise"]');await sleep(200);
 ok(/at least 6/.test(await ev(()=>document.getElementById('ydmsg').textContent)),'too few pieces refused');
 await ev(()=>{const S=EmberIsle.state();for(let i=0;i<7;i++)S.yard.p[i+',2']='wallW'});
 await page.click('[data-yd="raise"]');await sleep(200);
 ok(/door/.test(await ev(()=>document.getElementById('ydmsg').textContent)),'no door refused');
 ok(await ev(()=>EmberIsle.Village.zone().id)==='yard','still in the yard after refusals');
 // 5. cancel placement keeps the build, Town Book offers to place it
 await ev(()=>{const S=EmberIsle.state();S.yard.p['3,3']='door'});
 await page.click('[data-yd="raise"]');await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:60000});
 await page.click('[data-yd="pl-no"]');await sleep(300);
 ok(await ev(()=>!EmberIsle.Village.yard.place()&&Object.keys(EmberIsle.state().yard.p).length===8),'cancel keeps the build in the plot');
 await ev(()=>EmberIsle.Village.yard.book());await sleep(300);
 ok(await ev(()=>!!document.querySelector('[data-yd="bk-place"]')),'Town Book offers to place the waiting build');
 await page.click('[data-yd="bk-place"]');await sleep(600);
 ok(await ev(()=>!!EmberIsle.Village.yard.place()),'placement restarts from the Town Book');
 // 6. leaving the island while placing cancels placement
 await ev(()=>EmberIsle.Village.travelTo('yard'));await page.waitForFunction(()=>EmberIsle.Village.zone().id==='yard'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 ok(await ev(()=>!EmberIsle.Village.yard.place()&&!document.getElementById('ydplace')),'travelling cancels placement and removes the bar');
 // 7. capacity: fill the town with small buildings, then it says so
 await ev(()=>{const S=EmberIsle.state(),Y=EmberIsle.Village.yard;S.yard.p={};S.yard.town=[];});
 let placed=0;
 for(let k=0;k<14;k++){
   await ev(k=>{const S=EmberIsle.state(),y=S.yard,p={};for(let j=1;j<5;j++)for(let i=1;i<7;i++)p[i+','+j]=(i===1||i===6||j===1||j===4)?'wallW':'floor';p['3,4']='door';y.p=p;y.size='hut';y.name='H'+k},k);
   const res=await ev(async()=>{const Y=EmberIsle.Village.yard;await Y.begin();const pl=Y.place();if(!pl)return 'noghost';const okk=pl.ok;if(okk){Y.commit()}return okk?'placed':'bad'},k).catch(e=>'err '+e.message);
   if(res==='placed'){placed++;await sleep(1300);await ev(()=>{TW=0});await page.evaluate(()=>{document.querySelectorAll('[data-yd="sv-skip"]').forEach(b=>b.click());const d=document.getElementById('vdlg');if(d&&!d.hidden)document.querySelectorAll('#vdbtn button').forEach(b=>b.click())});await sleep(200)}
   else{console.log('stop at',k,res);break}
 }
 console.log('placed',placed);ok(placed>=10,'at least 10 small buildings fit ('+placed+')');
 console.log('errs',JSON.stringify(errs));await b.close()})();
