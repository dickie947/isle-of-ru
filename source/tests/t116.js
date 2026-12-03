const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.day.trained=true;S.days=['a','b','c','d','e','f'];S.story={ch:{1:{step:4,done:true,doneDays:0},2:{step:4,done:true,doneDays:1}},clues:[],seen:true};EmberIsle.Village.refresh()});await sleep(1500);
 await page.evaluate(()=>document.querySelectorAll('#vdbtn button').forEach(b=>b.click()));
 const r=await page.evaluate(()=>{const V=EmberIsle.Village,st=V.state,P=st.P,W=st.walk,B=st.blocked;const si=Math.floor(P.x),sj=Math.floor(P.y);
  const seen=new Set([si+','+sj]),q=[[si,sj]];while(q.length){const [i,j]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{const x=i+a,y=j+c;if(x<0||y<0||x>=W[0].length||y>=W.length)return;if(!W[y][x]||B[y][x]||seen.has(x+','+y))return;seen.add(x+','+y);q.push([x,y])})}
  const near=(cx,cy)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(seen.has((Math.floor(cx)+a)+','+(Math.floor(cy)+c)))return true;return false};
  const pts={star1:[24.5,14.95],star2:[13.5,14.95],lid:[23.5,17.6],daddy1:[25.6,15.4],andy1:[24.4,20.8],sock:[21.5,18.8],crumpet:[18.6,21.8],gull:[13.5,15],daddy2:[30.5,14.9],andy2:[26.6,13.9]};
  const o={start:[si,sj],size:seen.size};for(const k in pts)o[k]=near(...pts[k]);return o});
 console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
