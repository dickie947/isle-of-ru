const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a','b','c'];S.settings.lantern=false;
  S.yard={stock:{plank:90,stone:20,straw:20,rope:5,cloth:5},p:{},crate:'',name:'Turn',intro:true,size:'house',town:[]};EmberIsle.Village.travelTo('yard')});
 await page.waitForFunction(()=>EmberIsle.Village.zone().id==='yard'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 // four facings of a door are four different pictures
 const px=await ev(()=>{const Y=EmberIsle.Village.yard,out=[];for(const id of ['door','window','prow']){const sig=[0,1,2,3].map(f=>{const s=f?Y.face(id,f):null;return s?Array.from(s.getContext('2d').getImageData(0,0,s.width,s.height).data).reduce((a,v,i)=>(a*31+v+i)%1000003,7):0});out.push([id,new Set(sig).size])}return out});
 ok(px.every(([,n])=>n>=3),'each facing draws differently '+JSON.stringify(px));
 await ev(()=>EmberIsle.Village.runAct('yard:build'));await sleep(300);
 await ev(()=>{const e=document.querySelector('[data-yd="size"][data-k="house"]');e&&e.click()});await sleep(500);
 ok(await ev(()=>!!document.getElementById('ydface')&&!!document.querySelector('[data-id="turn"]')),'tray has Faces button and Turn tool');
 const tap=async(i,j)=>ev(([i,j])=>{const cv=document.getElementById('ydcv'),r=cv.getBoundingClientRect(),tl=r.width/12,x=r.left+(i+.5)*tl,y=r.top+(j+.5)*(r.height/8);cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,bubbles:true,pointerId:1}));cv.dispatchEvent(new PointerEvent('pointerup',{clientX:x,clientY:y,bubbles:true,pointerId:1}))},[i,j]);
 await page.click('[data-id="door"]');await page.click('#ydface');await page.click('#ydface');await tap(3,3);await sleep(250);
 let st=await ev(()=>({p:EmberIsle.state().yard.p['3,3'],r:EmberIsle.state().yard.rot['3,3']}));ok(st.p==='door'&&st.r===2,'door placed facing back '+JSON.stringify(st));
 await page.click('[data-id="turn"]');await tap(3,3);await sleep(250);
 ok(await ev(()=>EmberIsle.state().yard.rot['3,3'])===3,'Turn rotates a quarter to left');
 await tap(3,3);await sleep(250);
 ok(await ev(()=>EmberIsle.state().yard.rot['3,3']===undefined),'four turns return to front and clear the entry');
 await page.click('[data-id="wallW"]');await tap(4,3);await sleep(200);
 ok(await ev(()=>EmberIsle.state().yard.rot['4,3']===2),'new wall piece uses current facing (back)');
 // undo restores facing; take down removes it
 await ev(()=>document.getElementById('ydundo').click());await sleep(250);
 ok(await ev(()=>EmberIsle.state().yard.p['4,3']===undefined&&EmberIsle.state().yard.rot['4,3']===undefined),'undo removes piece and facing');
 // stock is unchanged by turns
 const s0=await ev(()=>JSON.stringify(EmberIsle.state().yard.stock));await page.click('[data-id="turn"]');await tap(3,3);await sleep(200);
 ok(s0===await ev(()=>JSON.stringify(EmberIsle.state().yard.stock)),'turning costs nothing');
 // build a house, place it, facing survives into the town record, the shared family copy and the room
 await ev(()=>{const S=EmberIsle.state(),p={},R={};for(let j=1;j<7;j++)for(let i=1;i<11;i++)p[i+','+j]=(i===1||i===10||j===1||j===6)?'wallW':'floor';p['5,6']='door';R['5,6']=0;R['3,1']='window';p['3,1']='window';R['3,1']=2;S.yard.p=p;S.yard.rot=R});
 await ev(()=>document.querySelector('[data-yd="close"]').click());await sleep(500);
 await ev(()=>EmberIsle.Village.yard.begin());await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:60000});
 await ev(()=>EmberIsle.Village.yard.commit());await sleep(1500);
 const rec=await ev(()=>{const t=EmberIsle.Village.yard.y().town[0];return {rot:t.rot,yrot:EmberIsle.Village.yard.y().rot}});
 ok(rec.rot&&rec.rot['3,1']===2&&Object.keys(rec.yrot).length===0,'facing moves into the town record and the yard plot is clear '+JSON.stringify(rec.rot));
 await ev(()=>EmberIsle.Village.yard.share());
 ok(await ev(()=>{const f=EmberIsle.Fam.get();const k=Object.keys(f.towns)[0];return f.towns[k].b[0].rot['3,1']===2}),'facing is shared to the family');
 await ev(()=>{document.querySelectorAll('[data-yd="sv-skip"]').forEach(x=>x.click())});await sleep(300);
 await ev(()=>EmberIsle.Village.yard.enter(0));await page.waitForFunction(()=>EmberIsle.Village.zone().room,null,{timeout:60000});await sleep(1200);
 await page.screenshot({path:'pshots/rot_inside.png'});
 console.log('errs',JSON.stringify(errs));await b.close()})();
