/* ===== Story scenes played out on the island (Update 5c, v2.6.2) =====
   After a chapter is finished, a small gold star appears where its first clue was. Tap it and the story's characters
   walk to the places where the puzzles happened and act the chapter out. The child follows them and joins in:
   odd chapters are "fetch and carry" (bring a prop from the story to a character), even chapters are
   "replay the puzzle" (the character asks the clue's problem again). Nothing is timed and nothing can be failed.
   Leaving the island ends the scene. Embers are paid once a day per scene. */
const SCN={on:false,n:0,steps:[],i:0,actors:{},props:[],held:null,wait:null,marks:[],puz:0,dn:null};
const SC_WHO={knut:{label:''},daddy:{label:'Daddy: ',spr:'daddy',ax:30,ay:80,sp:3.1},andy:{label:'Uncle Andy: ',spr:'andy',ax:30,ay:80,sp:3},
  crumpet:{label:'',spr:'crumpet',ax:28,ay:44,sp:4.4},gull:{label:'Grimble the gull: ',gull:1,ax:23,ay:50,sp:0}};
const SC_PROPS={lid:{name:'tin lid',ax:15,ay:22,mk:()=>mk(30,26,c=>{shadowBlob(c,15,22,12,3.2,.28);c.fillStyle='#8f2c1f';c.beginPath();c.ellipse(15,14,12,6.4,0,0,6.3);c.fill();c.fillStyle='#b8402e';c.beginPath();c.ellipse(15,12.6,12,6.4,0,0,6.3);c.fill();c.fillStyle='#d9a441';c.beginPath();c.ellipse(15,11.6,4.2,2.2,0,0,6.3);c.fill();c.strokeStyle='#e8c88a';c.lineWidth=1;c.beginPath();c.ellipse(15,12.6,9,4.6,0,0,6.3);c.stroke()})},
  sock:{name:'sock',ax:12,ay:28,mk:()=>mk(24,32,c=>{shadowBlob(c,12,28,9,3,.28);c.fillStyle='#4a78c8';c.beginPath();c.moveTo(6,4);c.lineTo(16,4);c.lineTo(16,18);c.quadraticCurveTo(24,20,22,26);c.quadraticCurveTo(14,30,6,24);c.closePath();c.fill();c.fillStyle='#f4f4f0';c.fillRect(6,4,10,4);c.fillStyle='#e0b83a';c.fillRect(6,11,10,2.4)})}};
function scSprites(){
  if(SPR.scMark)return;
  SPR.scMark=mk(34,40,c=>{c.fillStyle='rgba(255,210,70,.35)';c.beginPath();c.arc(17,16,15,0,6.3);c.fill();c.fillStyle='#ffd23f';c.strokeStyle='#8a5a10';c.lineWidth=2;c.beginPath();
    for(let k=0;k<10;k++){const a=-1.57+k*.6283,r=k%2?6:13;c.lineTo(17+Math.cos(a)*r,16+Math.sin(a)*r)}c.closePath();c.fill();c.stroke();c.fillStyle='#8a5a10';c.fillRect(15.4,30,3.2,6);});
  Object.keys(SC_PROPS).forEach(k=>{const p=SC_PROPS[k];if(!p.spr)p.spr=p.mk()})}

/* ---------- scripts ---------- */
const SCENES={
 1:D=>({reward:6,steps:[
  {k:'say',who:'knut',text:KNUT("Watch closely, detective. This is how it went. Or nearly. I was not there. I was having a nap.")},
  {k:'enter',who:'daddy',x:25.6,y:15.4},
  {k:'say',who:'daddy',text:["The tin is EMPTY! I am being extremely serious. (A crumb falls off his chin.)","And the lid has rolled off down the crumb trail. "+D+", could you fetch it for me? Seriously."]},
  {k:'fetch',prop:'lid',x:23.5,y:17.6,to:'daddy',hint:"Daddy is still waiting for his lid. Look for it on the crumb trail, below the tin.",
   thanks:"The lid! You are a detective AND a lid-finder. Now, where did my biscuits go?"},
  {k:'enter',who:'crumpet',x:27.6,y:15.2},
  {k:'walk',who:'crumpet',wait:false,route:[[23.5,17.8],[21.5,18.8],[25.6,20.4],[18.6,21.8]]},
  {k:'say',who:'knut',text:KNUT("A flash of red bow! Did you see? No? Neither did I. Follow the washing line, detective.")},
  {k:'enter',who:'andy',x:24.4,y:20.8},
  {k:'cue',who:'andy'},
  {k:'say',who:'andy',text:["My best sock has gone! I counted my socks OFFICIALLY, and now there are not enough.","It might be near the little paw prints. Could you find it for me? (I would go myself, but there might be geese.)"]},
  {k:'fetch',prop:'sock',x:21.5,y:18.8,to:'andy',hint:"Uncle Andy is still sock-less. Look by the paw prints, to the left of the washing line.",
   thanks:"My sock! Well done. I shall count it again. OFFICIALLY."},
  {k:'cue',who:'crumpet'},
  {k:'say',who:'crumpet',text:["Woof. (This means: I have never seen a biscuit in my life.)","A warm stone hums in the sand beside him. He looks at it. He looks at you. He sits on it."]},
  {k:'say',who:'knut',text:KNUT("And THAT is how the stone began to hum. Chapter 1, played out on the island. Well done, detective!")}]}),
 2:D=>({reward:8,steps:[
  {k:'say',who:'knut',text:KNUT("Back to the island! Everybody has an alibi, and most of them wobble. Hear them again, and count carefully.")},
  {k:'enter',who:'gull',x:13.5,y:15},
  {k:'cue',who:'gull'},
  {k:'say',who:'gull',text:["I saw EVERYTHING! It was dark. Or foggy. Or I had my eyes shut. But I definitely saw them!","Take my numbers again, "+D+", and do the sums yourself."]},
  {k:'puz',spot:0},
  {k:'say',who:'gull',text:"See? I knew it. Probably. (A cheese flies past. He pretends not to see it.)"},
  {k:'enter',who:'daddy',x:14.6,y:15.8},
  {k:'walk',who:'daddy',x:30.5,y:14.9},
  {k:'cue',who:'daddy'},
  {k:'say',who:'daddy',text:["Cows are very large, and they LOOK at you. I am saying this from behind the water trough.","Count the hoofprints again, "+D+". Then tell me the cows are innocent."]},
  {k:'puz',spot:1},
  {k:'say',who:'daddy',text:"Innocent cows. I will still keep a safe distance. Seriously."},
  {k:'enter',who:'andy',x:24.6,y:20.7},
  {k:'cue',who:'andy'},
  {k:'say',who:'andy',text:["GEESE. Everybody knows geese steal biscuits. They have that look.","These feathers are a clue. Count the ones that are left again, "+D+"."]},
  {k:'puz',spot:2},
  {k:'say',who:'andy',text:"Pillow stuffing. Hm. I own a great many pillows. I shall walk to my alibi board and look very calm."},
  {k:'walk',who:'andy',x:26.6,y:13.9},
  {k:'cue',who:'andy'},
  {k:'say',who:'andy',text:["Crumpet NEVER leaves his basket. I took a photo every hour. For safety. And for the fridge.","The photos are numbered. Find the next number again, "+D+"."]},
  {k:'puz',spot:3},
  {k:'enter',who:'crumpet',x:28.4,y:14},
  {k:'walk',who:'crumpet',wait:false,route:[[31.6,17.2],[34,19.4]],leave:true},
  {k:'say',who:'andy',text:"Ah. That. I can explain. Possibly. Later. (A very small dog with a red bow slips off towards the shore.)"},
  {k:'say',who:'knut',text:KNUT("And that is the whole of Chapter 2, played out on the island. A pillow in a hat. Honestly. Detective, well done.")}]})};

/* ---------- finding a place ---------- */
function scPlace(x,y){const [a,b]=nearestWalkable(x,y);return [a,b]}
function scFree(i,j){return !!(blocked[j]&&!blocked[j][i])}
function scMark(i,j,act){   /* make a tile tappable for the scene, and remember how to undo it */
  if(!blocked[j])return;
  const keys=[],k0=key(i,j),was=blocked[j][i];blocked[j][i]=true;acts.set(k0,act);
  const add=[[0,-1],[0,1],[-1,0],[1,0],[0,-2],[-1,-1],[1,-1],[-1,1],[1,1]];
  add.forEach(([a,b])=>{const x=i+a,y=j+b;if(x>=0&&x<W&&y>=0&&y<H&&!blocked[y][x]&&!redir.has(key(x,y))){redir.set(key(x,y),[i,j]);keys.push(key(x,y))}});
  SCN.marks.push(()=>{if(!was)blocked[j][i]=false;if(acts.get(k0)===act)acts.delete(k0);keys.forEach(q=>{const r=redir.get(q);if(r&&r[0]===i&&r[1]===j)redir.delete(q)})})}
function scUnmark(){SCN.marks.forEach(f=>f());SCN.marks=[]}

/* ---------- actors ---------- */
function scSpawn(who,x,y){
  castSprites();castSprites2();scSprites();
  const d=SC_WHO[who],[px,py]=scPlace(x,y);
  const spr=d.gull?SPR.stGull:SPR.cast[d.spr];
  SCN.actors[who]={who,spr,ax:d.ax,ay:d.ay,x:px,y:py,path:null,cb:null,sp:d.sp,moving:false,ph:0,dog:who==='crumpet',stay:!!d.gull};
  for(let k=0;k<16;k++)parts.push({t:'spark',x:px*T+(Math.random()-.5)*24,y:py*T-16,vx:(Math.random()-.5)*70,vy:-20-Math.random()*50,age:0,life:.7+Math.random()*.5});
  try{Audio_.fx('pop')}catch(_){}}
function scGo(a,pts,cb){   /* walk through a list of [x,y] places; call cb when there */
  const way=[];let ci=Math.floor(a.x),cj=Math.floor(a.y);
  pts.forEach(([x,y])=>{const [px,py]=scPlace(x,y),ti=Math.floor(px),tj=Math.floor(py);
    const dirs=bfs(ci,cj,ti,tj);
    if(dirs){let i=ci,j=cj;dirs.forEach(d=>{i+=DIRS[d][0];j+=DIRS[d][1];way.push([i+.5,j+.5])})}
    way.push([px,py]);ci=ti;cj=tj});
  a.path=way;a.cb=cb||null;a.moving=way.length>0;if(!way.length&&cb){a.cb=null;cb()}}
function sceneTick(dt){
  if(!SCN.on)return;
  if(!Z.home||screen!=='village'){if(!Z.home)scReset();return}
  for(const k in SCN.actors){const a=SCN.actors[k];
    if(a.path&&a.path.length){const [tx,ty]=a.path[0],dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy),step=a.sp*dt;a.ph+=dt*9;
      if(dist<=step){a.x=tx;a.y=ty;a.path.shift()}else{a.x+=dx/dist*step;a.y+=dy/dist*step}
      if(!a.path.length){a.moving=false;a.path=null;const cb=a.cb;a.cb=null;if(a.leave){delete SCN.actors[k]}if(cb)cb()}}}}
function sceneAdd(list,c){
  if(!SCN.on||!Z.home)return;
  Object.values(SCN.actors).forEach(a=>{const wx=a.x*T,wy=a.y*T,bob=a.moving?-Math.abs(Math.sin(a.ph))*(a.dog?2.4:3.4):0,sway=a.moving&&!a.dog?Math.sin(a.ph)*.06:0;
    list.push({y:wy,fn:()=>{c.save();c.translate(wx,wy+bob);if(sway)c.rotate(sway);c.drawImage(a.spr,-a.ax,-a.ay,a.spr.width/SC,a.spr.height/SC);c.restore()}});
    const w=SCN.wait,ask=w&&w.who===a.who&&(w.kind==='cue'||(w.kind==='fetch'&&SCN.held));
    if(ask)
      list.push({y:wy+200,fn:()=>{c.drawImage(SPR.stMark,wx-12,wy-a.ay-30-Math.abs(Math.sin(G.t*3.2))*9,SPR.stMark.width/SC,SPR.stMark.height/SC)}})});
  SCN.props.forEach(p=>{const wx=p.x*T,wy=p.y*T,sp=SC_PROPS[p.id].spr;
    list.push({y:wy,fn:()=>{c.drawImage(sp,wx-SC_PROPS[p.id].ax,wy-SC_PROPS[p.id].ay,sp.width/SC,sp.height/SC)}});
    list.push({y:wy+200,fn:()=>{c.drawImage(SPR.stMark,wx-12,wy-SC_PROPS[p.id].ay-26-Math.abs(Math.sin(G.t*3.2))*9,SPR.stMark.width/SC,SPR.stMark.height/SC)}})});
  if(SCN.held){const sp=SC_PROPS[SCN.held].spr,px=P.x*T,py=P.y*T;
    list.push({y:py+30,fn:()=>{c.save();c.translate(px,py-64-Math.sin(G.t*4)*1.5);c.scale(.9,.9);c.drawImage(sp,-SC_PROPS[SCN.held].ax,-SC_PROPS[SCN.held].ay+18,sp.width/SC,sp.height/SC);c.restore()}})}}

/* ---------- the runner ---------- */
function scSay(who,text,then,label){
  const pages=Array.isArray(text)?text:[text],pre=SC_WHO[who].label;
  const go=i=>vsay(pre+pages[i],[{label:i<pages.length-1?'Turn the page':(label||'Next'),fn:()=>i<pages.length-1?go(i+1):then()}]);go(0)}
function scNext(){
  if(!SCN.on)return;scUnmark();const st=SCN.steps[SCN.i++];if(!st){scEnd(true);return}
  const A=st.who&&SCN.actors[st.who];
  switch(st.k){
    case 'say':scSay(st.who,st.text,scNext);break;
    case 'enter':scSpawn(st.who,st.x,st.y);setTimeout(scNext,550);break;
    case 'walk':{if(!A){scNext();break}
      const pts=st.route||[[st.x,st.y]];
      if(st.leave)A.leave=true;
      if(st.wait===false){scGo(A,pts);scNext()}else scGo(A,pts,scNext);break}
    case 'cue':{if(!A){scNext();break}SCN.wait={kind:'cue',who:st.who};scMark(Math.floor(A.x),Math.floor(A.y),'scene:tap');stRefresh2();break}
    case 'puz':{const ch=stChap(SCN.n),spec=ch.spots[st.spot].puz;stPuzzle(spec,()=>{SCN.puz++;try{Audio_.fx('good')}catch(_){}scNext()});break}
    case 'fetch':{const [px,py]=scPlace(st.x,st.y);SCN.props.push({id:st.prop,x:px,y:py});
      SCN.wait={kind:'fetch',who:st.to,prop:st.prop,hint:st.hint,thanks:st.thanks};
      scMark(Math.floor(px),Math.floor(py),'scene:pick');
      const T2=SCN.actors[st.to];if(T2)scMark(Math.floor(T2.x),Math.floor(T2.y),'scene:tap');break}
  }}
function stRefresh2(){}   /* marks live in the maps; nothing to rebuild */
function sceneAct(a){
  if(a.startsWith('start:'))return scStart(+a.slice(6));
  if(!SCN.on){vsay("Old Knut: Tap the gold star to start a scene.");return}
  const w=SCN.wait;if(!w)return;
  if(a==='pick'&&w.kind==='fetch'){
    const p=SCN.props.find(q=>q.id===w.prop);if(!p)return;
    SCN.props=SCN.props.filter(q=>q!==p);SCN.held=w.prop;scUnmark();
    const T2=SCN.actors[w.who];if(T2)scMark(Math.floor(T2.x),Math.floor(T2.y),'scene:tap');
    try{Audio_.fx('pop')}catch(_){}vtoast('You picked up the '+SC_PROPS[w.prop].name+'. Take it to '+SC_WHO[w.who].label.replace(': ','')+'.',3200);return}
  if(a==='tap'){
    if(w.kind==='cue'){SCN.wait=null;scNext();return}
    if(w.kind==='fetch'){
      if(SCN.held===w.prop){const th=w.thanks,who=w.who;SCN.held=null;SCN.wait=null;scUnmark();try{Audio_.fx('good')}catch(_){}scSay(who,th,scNext)}
      else vsay(SC_WHO[w.who].label+w.hint,[{label:'OK'}])}}}
function scStart(n){
  const ch=stChap(n);if(!ch||!stDone(n)||!SCENES[n])return;
  if(SCN.on){vsay("The scene is already playing. Follow the characters and look for the bouncing !.");return}
  vsay(KNUT(`Shall we watch Chapter ${n}, ${ch.title}, played out on the island? The characters will walk to the places where it happened. Follow them, and lend a hand when they ask.`),
   [{label:'Start the scene',fn:()=>{scSprites();const sc=SCENES[n](stName());SCN.on=true;SCN.n=n;SCN.steps=sc.steps;SCN.reward=sc.reward;SCN.i=0;SCN.actors={};SCN.props=[];SCN.held=null;SCN.wait=null;SCN.puz=0;stRefresh();scNext()}},{label:'Not now'}])}
function scEnd(ok){
  const n=SCN.n,rw=SCN.reward||0;scReset();stRefresh();
  if(!ok)return;
  const st=stSt();st.scn=st.scn||{};const t=today(),paid=st.scn[n]===t;
  if(!paid){st.scn[n]=t;S.embers+=rw;saveState();hud();try{Audio_.fx('fanfare')}catch(_){}
    vsay(`Scene complete! +${rw} embers for helping the story along. You can play it again any time, and the embers come back tomorrow.`,[{label:'Lovely'}])}
  else vsay("Scene complete! You already earned this scene's embers today, so tomorrow it pays out again.",[{label:'Lovely'}])}
function scReset(){scUnmark();SCN.on=false;SCN.actors={};SCN.props=[];SCN.held=null;SCN.wait=null;SCN.steps=[]}
function sceneRebuild(){   /* a refresh clears the tap marks; put them back */
  if(!SCN.on)return;
  if(!Z.home){scReset();return}
  scUnmark();const w=SCN.wait;if(!w)return;
  if(w.kind==='cue'){const A=SCN.actors[w.who];if(A)scMark(Math.floor(A.x),Math.floor(A.y),'scene:tap')}
  else if(w.kind==='fetch'){const p=SCN.props.find(q=>q.id===w.prop);if(p)scMark(Math.floor(p.x),Math.floor(p.y),'scene:pick');const A=SCN.actors[w.who];if(A)scMark(Math.floor(A.x),Math.floor(A.y),'scene:tap')}}
/* the gold star where a finished chapter began */
function sceneMarkers(){
  scSprites();
  CHAPTERS.forEach(ch=>{if(!stDone(ch.n)||!SCENES[ch.n]||SCN.on)return;const p=ch.spots[0];
    addObj(SPR.scMark,p.cx,p.cy-.1,17,34,{bob:true,glow:[17,16],glowR:30,glowCol:'255,214,90'});
    block([[p.x,p.y]],null,'scene:start:'+ch.n);hitArea(p.x,p.y,[[0,-1],[0,1],[-1,0],[1,0],[0,-2],[-1,-1],[1,-1]])})}
