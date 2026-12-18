const {open,create,sleep}=require('./th.js');
(async()=>{const h=await open({viewport:{width:1024,height:768},pin:'2026-12-16T12:00:00'});const pg=h.page;await pg.emulateMedia({colorScheme:'dark'});await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.timed=false});
 await pg.evaluate(()=>EmberIsle.Trial.start());await sleep(300);await pg.click('[data-th="begin"]');await sleep(300);
 console.log('day',await pg.evaluate(()=>EmberIsle.Trial._t().name));
 for(const id of ['nvodd','nvseq','nvmat','nvturn','nvcube','nvfold','nvhid']){
  await pg.evaluate(id=>{const T=EmberIsle.Trial._t();const f=EmberIsle.Trial.gen.NVR.find(x=>x.id===id);const q=f.gen(2);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=2;T.q=q;T.s={sel:[],typed:'',t0:Date.now(),chipDone:true,chipOpen:false,msg:'',checked:false,res:null};EmberIsle.Trial._render()},id);await sleep(350);
  await pg.screenshot({path:`pshots/nv_${id}.png`})}
 await h.b.close()})();
