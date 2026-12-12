const {open,create,sleep}=require('./th.js');
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
function house(c,r,rf=true){const p={};const x0=1,y0=1,x1=c-2,y1=r-2;
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const edge=(i===x0||i===x1||j===y0||j===y1);p[i+','+j]=edge?'wallW':'floor'}
  if(x1-x0>4){p[(x0+1)+','+y1]='window';p[(x1-1)+','+y1]='window'}const mid=Math.floor((x0+x1)/2);p[mid+','+y1]='door';
  if(rf)for(let i=x0;i<=x1;i++)p[i+','+(y0-1)]='roof';return p}
function boat(){const p={};for(let i=2;i<14;i++){p[i+',4']='hull';p[i+',3']=(i===7)?'mast':'floor'}p['8,3']='sail';p['9,3']='sail';p['4,5']='door';p['5,3']='door';return p}
function hall(){const p=house(24,12);for(let i=3;i<8;i++)p[i+',1']='tower';return p}
(async()=>{const {b,page,errs}=await open({viewport:{width:1024,height:768}});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];S.yard={stock:{plank:200,stone:200,straw:200,rope:60,cloth:60},p:{},crate:'',name:'',intro:true,size:''};EmberIsle.Village.travelTo('yard')});
 await page.waitForFunction(()=>EmberIsle.Village.zone().id==='yard'&&EmberIsle.Village.state.VS.ready,null,{timeout:60000});
 const defs=[['Hut','hut',house(8,6)],['Mead hall','hall',hall()],['Longship','house',boat()],['Cottage','house',house(12,8)],['Den','hut',house(8,6,false)]];
 for(const [nm,sz,p] of defs){
  await ev(([nm,sz,p])=>{const S=EmberIsle.state();S.yard.p=p;S.yard.size=sz;S.yard.name=nm;},[nm,sz,p]);
  await ev(()=>EmberIsle.Village.yard.begin());
  try{await page.waitForFunction(()=>!!EmberIsle.Village.yard.place(),null,{timeout:20000})}catch(e){console.log('NO GHOST for',nm,JSON.stringify(await ev(()=>({z:EmberIsle.Village.zone().id,dlg:document.getElementById('vdtxt').textContent.slice(0,120),n:EmberIsle.state().yard.town.length,find:EmberIsle.Village.yard.find(2,2,24,12,-1)}))),errs.join('|'));await b.close();return}await sleep(150);
  const g=await ev(()=>{const p=EmberIsle.Village.yard.place();return {ok:p.ok,gx:p.gx,gy:p.gy,fw:p.fw,fh:p.fh}});
  ok(g.ok,`${nm}: ghost starts on a valid spot ${JSON.stringify(g)}`);
  await page.click('[data-yd="pl-go"]');await sleep(300);
  await page.click('[data-yd="sv-skip"]');await sleep(300);
  await ev(()=>{document.querySelectorAll('#vdbtn button').forEach(b=>{if(/Look/.test(b.textContent))b.click()})});await sleep(200);
 }
 const town=await ev(()=>EmberIsle.state().yard.town.map(b=>({n:b.n,x:b.x,y:b.y,fw:b.fw,fh:b.fh})));console.log(JSON.stringify(town));
 ok(town.length===5,'five buildings');
 // no overlaps and all walkable around
 const conn=await ev(()=>{const V=EmberIsle.Village.state,Wk=V.walk,B=V.blocked,P=V.P;const H=Wk.length,Wd=Wk[0].length;const si=Math.floor(P.x),sj=Math.floor(P.y);
   const seen=new Set([si+','+sj]),q=[[si,sj]];while(q.length){const [i,j]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const x=i+a,y=j+c;if(x<0||y<0||x>=Wd||y>=H)return;if(!Wk[y][x]||B[y][x]||seen.has(x+','+y))return;seen.add(x+','+y);q.push([x,y])})}
   const bs=EmberIsle.state().yard.town;return bs.map(b=>{let r=false;for(let i=b.x;i<b.x+b.fw;i++)if(seen.has(i+','+(b.y+b.fh)))r=true;return r})});
 ok(conn.every(x=>x),'every building has a reachable front: '+JSON.stringify(conn));
 for(let k=0;k<town.length;k++){const b=town[k];await ev(([x,y])=>EmberIsle.Village.warp(x,y),[b.x+b.fw/2,b.y+b.fh+2.5]);await sleep(900);await page.screenshot({path:`pshots/bu_town${k}.png`})}
 console.log('errs',JSON.stringify(errs));await b.close()})();
