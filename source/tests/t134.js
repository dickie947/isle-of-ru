const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 const Y='EmberIsle.Village.yard';
 // land by practice days
 const land=await ev(()=>{const S=EmberIsle.state(),Y=EmberIsle.Village.yard,o={};S.days=['2026-11-01'];o.a=Y.land();S.days=Array.from({length:5},(_,i)=>'d'+i);o.b=Y.land();S.days=Array.from({length:12},(_,i)=>'d'+i);o.c=Y.land();
   o.inside=Y.land().open(24,18);return o});
 ok(land.a.level===0&&land.a.cap===6&&land.b.level===1&&land.b.cap===9&&land.c.level===2&&land.c.cap===12,'land level and cap follow practice days '+JSON.stringify([land.a.cap,land.b.cap,land.c.cap]));
 // set up: fresh day-1 player with stocked yard, build + place a house with 6 windows, a floor and a gap
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=Array.from({length:3},(_,i)=>'d'+i);
  const p={};for(let j=1;j<7;j++)for(let i=1;i<11;i++)p[i+','+j]=(i===1||i===10||j===1||j===6)?'wallW':'floor';
  p['5,6']='door';p['10,3']='floor'; /* a gap in the east wall */
  S.yard={stock:{plank:90,stone:20,straw:20,rope:5,cloth:5},p,crate:'',name:'Test Hall',intro:true,size:'house',town:[]};EmberIsle.Village.travelTo('yard')});
 await page.waitForFunction(()=>EmberIsle.Village.zone().id==='yard'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 await ev(()=>EmberIsle.Village.yard.begin());await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:60000});
 const inL1=await ev(()=>{const pl=EmberIsle.Village.yard.place();return pl.gx>=9&&pl.gy>=7&&pl.gx+pl.fw<=39&&pl.gy+pl.fh<=29});
 ok(inL1,'ghost starts inside the open land');
 const out=await ev(()=>{const Y=EmberIsle.Village.yard;return Y.fits(8,6,2,2)});ok(out===false,'cannot place on the misty land');
 await ev(()=>EmberIsle.Village.yard.commit());await sleep(1500);
 await ev(()=>{document.querySelectorAll('[data-yd="sv-skip"]').forEach(x=>x.click())});await sleep(300);
 ok(await ev(()=>EmberIsle.Village.yard.y().town.length)===1,'one building placed');
 // storm test: east wall has a gap -> wet floors, then fix and pass
 const w1=await ev(()=>EmberIsle.Village.yard.wet(EmberIsle.Village.yard.y().town[0]));
 ok(w1.wet.length>0&&w1.floors>10,'storm finds the gap: '+w1.wet.length+' wet of '+w1.floors);
 await ev(()=>EmberIsle.Village.yard.storm(0));await sleep(300);
 ok(/got wet/.test(await ev(()=>document.body.innerText)),'storm sheet says squares got wet');
 await page.click('[data-yd="gclose"]');await sleep(200);
 await ev(()=>{const b=EmberIsle.Village.yard.y().town[0];b.p['10,3']='wallW';});
 await ev(()=>EmberIsle.Village.yard.storm(0));await sleep(300);
 ok(/Dry as a bone/.test(await ev(()=>document.body.innerText))&&await ev(()=>EmberIsle.Village.yard.y().town[0].storm===1),'fixed building passes the storm test and gets the badge');
 await page.click('[data-yd="gclose"]');await sleep(200);
 // uses locked by days, resident moves in, room shows both
 await ev(()=>EmberIsle.Village.yard.useSheet(0));await sleep(300);
 const dis=await ev(()=>[...document.querySelectorAll('[data-yd="use-set"]')].map(b=>b.disabled));
 ok(dis.length===5&&dis.join()==='false,false,true,true,true','Home and stable are open at 3 days: '+dis.join());
 await page.click('[data-yd="use-set"][data-u="home"]');await sleep(200);
 await ev(()=>{EmberIsle.state().days=Array.from({length:3},(_,i)=>'d'+i)});
 await page.click('[data-yd="res-set"][data-r="nanna"]');await sleep(300);
 ok(await ev(()=>{const b=EmberIsle.Village.yard.y().town[0];return b.use==='home'&&b.res==='nanna'}),'purpose and resident saved');
 await ev(()=>EmberIsle.Village.yard.enter(0));await page.waitForFunction(()=>EmberIsle.Village.zone().room,null,{timeout:60000});await sleep(1500);
 await page.screenshot({path:'pshots/bu2_inside.png'});
 ok(await ev(()=>document.querySelector('#vdlg')&&true),'inside the building');
 await ev(()=>{const x=document.querySelector('#vdbtn button');x&&x.click()});
 // can the player still reach the door from every walkable cell? room connectivity: bfs from spawn to the door cell
 const reach=await ev(()=>{const V=EmberIsle.Village,z=V.zone(),b=z.rec,d=b.door;const [i,j]=[z.ox+d[0],z.oy+d[1]];const sp=z.spawn;return V.bfs(Math.floor(sp[0]),Math.floor(sp[1]),i,j)});
 ok(reach&&reach.length>=0&&!!reach,'door reachable from the spawn with the extras in place');
 const props=await ev(()=>{const V=EmberIsle.Village;let acts=[];for(const [k,v] of V.state.acts?Object.entries(V.state.acts):[])acts.push(v);return acts.filter(a=>/yard:(use|res)/.test(a)).length});
 console.log('props',props);
 // town: label shows use, resident outside; grown-up sticker; share to family
 await ev(()=>EmberIsle.Village.yard.exit());await page.waitForFunction(()=>EmberIsle.Village.zone().id==='town',null,{timeout:60000});await sleep(1200);
 await page.screenshot({path:'pshots/bu2_town.png'});
 await ev(()=>{const y=EmberIsle.Village.yard.y();y.town[0].dad={s:'🏆',t:'Great build!',seen:0};EmberIsle.Village.yard.share()});
 const fam=await ev(()=>{const f=EmberIsle.Fam.get();const k=Object.keys(f.towns||{});return {k:k.length,b:k.length?f.towns[k[0]].b.length:0,dad:k.length?f.towns[k[0]].b[0].dad:null}});
 ok(fam.k===1&&fam.b===1&&fam.dad&&fam.dad.t==='Great build!','town shared to the family record');
 // grown-ups box renders
 await ev(()=>{EmberIsle.act('grownups')});await sleep(400);
 // challenges: another child's challenge is satisfied by this town
 const ch=await ev(()=>{const f=EmberIsle.Fam.get();f.names['other']='Merryn';f.chal={other:{id:'big',ts:'x',done:{}}};EmberIsle.Fam.put(f);
   const y=EmberIsle.Village.yard.y();const before=!!(EmberIsle.Fam.get().chal.other.done||{}).x;EmberIsle.Village.yard.chalCheck();const f2=EmberIsle.Fam.get();return {done:Object.keys(f2.chal.other.done)}});
 console.log('challenge',JSON.stringify(ch));ok(ch.done.length===1,'another child\'s challenge is completed by a matching building');
 // visit: another child's town can be entered read only
 await ev(()=>{const f=EmberIsle.Fam.get();const mine=Object.keys(f.towns)[0];f.towns['other']=JSON.parse(JSON.stringify(f.towns[mine]));f.towns['other'].b[0].n='Visitor Hut';EmberIsle.Fam.put(f)});
 await ev(()=>EmberIsle.Village.yard.visitList());await sleep(400);
 ok(await ev(()=>document.querySelectorAll('[data-yd="vt-in"]').length)===1,'visit list shows the other town');
 await ev(()=>EmberIsle.Village.yard.visitIn('other',0));await page.waitForFunction(()=>EmberIsle.Village.zone().room,null,{timeout:60000});await sleep(1200);
 ok(await ev(()=>!document.body.innerText.includes('Change it')),'visiting has no edit sign');
 await ev(()=>{const x=document.querySelector('#vdbtn button');x&&x.click()});
 await ev(()=>EmberIsle.Village.yard.exit());await page.waitForFunction(()=>EmberIsle.Village.zone().id==='town',null,{timeout:60000});
 ok(await ev(()=>EmberIsle.Village.yard.TW.vis===null),'leaving a visit returns to your own town');
 // lego
 const lg=await ev(()=>{const Y=EmberIsle.Village.yard;return {t:Y.lego(),w:Y.week()}});ok(lg.t.length>20&&lg.w>0,'weekly LEGO challenge text '+lg.w);
 await ev(()=>EmberIsle.Village.yard.book());await sleep(400);
 await page.click('[data-yd="lego-done"]');await sleep(300);
 ok(await ev(()=>Object.keys(EmberIsle.Village.yard.y().lego||{}).length)===1,'LEGO week ticked');
 await page.screenshot({path:'pshots/bu2_book.png'});
 console.log('errs',JSON.stringify(errs));await b.close()})();
