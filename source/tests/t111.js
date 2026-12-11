const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 // full yard: fill every plot cell with solid walls except nothing -> verify crate/sign/board still reachable from spawn
 await page.evaluate(()=>{const S=EmberIsle.state();S.day.trained=true;S.days=['a'];const p={};for(let j=0;j<12;j++)for(let i=0;i<24;i++)p[i+','+j]=(j%3===0)?'floor':'wallS';S.yard={stock:{plank:0,stone:0,straw:0,rope:0,cloth:0},p,crate:'',name:'',intro:true};EmberIsle.Village.travelTo('yard')});await sleep(6500);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 const r=await page.evaluate(()=>{const V=EmberIsle.Village.state;const P=V.P,W=V.walk,B=V.blocked;const H=W.length,Wd=W[0].length;
  const si=Math.floor(P.x),sj=Math.floor(P.y);
  const seen=new Set([si+','+sj]),q=[[si,sj]];while(q.length){const [i,j]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const x=i+a,y=j+c;if(x<0||y<0||x>=Wd||y>=H)return;if(!W[y][x]||B[y][x]||seen.has(x+','+y))return;seen.add(x+','+y);q.push([x,y])})}
  const near=(cx,cy)=>{for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(seen.has((Math.floor(cx)+a)+','+(Math.floor(cy)+c)))return true;return false};
  return {start:[si,sj],crate:near(11.8,16.6),sign:near(18,13.9),board:near(25,16.6),reach:seen.size}});
 console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
