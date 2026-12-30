/* ===== Family cast on the islands: Daddy, Uncle Andy and Crumpet visit Snowcap Isle (v2.4.1) =====
   Same talk-and-quest pattern as the home villagers. Quests are three short word problems, never timed,
   and never touch the maths practice or the story. Each character lists the island(s) they appear on. */
const CAST_THINGS={daddy:'biscuits',andy:'photos',crumpet:'bones',nanna:'jars',murphy:'treats',crissie:'clues'};
function castProb(kind,v){
  const who=v.name,th=CAST_THINGS[v.id];
  switch(kind){
    case 'add10':{const a=RR(1,8),b=RR(1,10-a);return {text:`${who} has ${a} ${th} and finds ${b} more. How many ${th} now?`,ans:a+b}}
    case 'bonds':{const a=RR(1,9);return {text:`The tin holds 10 ${th}. It has ${a}. How many more fill it up?`,ans:10-a}}
    case 'missing':{const n=RR(8,20),h=RR(2,n-2);return {text:`${who} needs ${n} ${th}. There are ${h}. How many more are needed?`,ans:n-h}}
    case 'double':{const a=RR(2,10);return {text:`${who} puts ${a} ${th} on one page and ${a} on the next. How many in all?`,ans:2*a}}
    case 'half':{const n=2*RR(1,10);return {text:`${n} ${th} are shared equally between 2 albums. How many go in each?`,ans:n/2}}
    case 'group':{const g=pick([2,5]),k=g===2?RR(2,6):RR(2,4);return {text:`There are ${k} piles. Each pile has ${g} ${th}. How many ${th} in all?`,ans:g*k}}
    case 'jars':{const g=pick([2,3,5,10]),k=g>=5?RR(2,4):RR(2,6);return {text:`Nanna packs ${k} boxes. Each box holds ${g} jars of marmalade. How many jars in all?`,ans:g*k}}
    case 'left':{const n=RR(12,30),sold=RR(3,n-4);return {text:`Nanna had ${n} jars of marmalade. She sold ${sold} very quietly. How many jars are left?`,ans:n-sold}}
    case 'knit':{const a=RR(3,9),b=RR(2,9);return {text:`Nanna knits ${a} rows before tea and ${b} rows after. How many rows is that?`,ans:a+b}}
    case 'cat':{const n=RR(10,20),k=RR(3,n-3);return {text:`There were ${n} dog treats in the tin. The cat (definitely not Murphy) took ${k}. How many treats are left?`,ans:n-k}}
    case 'sausage':{const a=RR(2,9),b=RR(2,9);return {text:`You sneak Murphy ${a} sausages at lunch and ${b} more under the table. How many sausages did Murphy get?`,ans:a+b}}
    case 'clues':{const n=RR(10,20),k=RR(3,n-3);return {text:`Auntie Crissie found ${n} clues about Tepmurc. ${k} turned out to be Uncle Andy's lunch. How many real clues are left?`,ans:n-k}}
    case 'brush':{const g=pick([2,5,10]),k=g===10?RR(2,4):RR(2,5);return {text:`Auntie Crissie brushes Crumpet ${k} times a day, with ${g} strokes each time. How many strokes is that?`,ans:g*k}}
    case 'scales':{const a=RR(3,10);return {text:`A baby dragon has ${a} scales on one wing and ${a} on the other. How many scales on both wings?`,ans:2*a}}
    case 'pairs':{const k=RR(2,6);return {text:`Murphy has ${k} treats in each paw pile, and there are 2 piles. How many treats altogether?`,ans:2*k}}
  }
  return {text:'1 + 1 = ?',ans:2};
}
const CAST=[
 {id:'daddy',name:'Daddy',role:'tea drinker',isle:'snow',x:12.6,y:14.6,
  look:{build:'boy',skin:'#f2c9a0',hair:'#5a3a22',style:'short',tunic:'#7a4a2a',scarf:'#d9342b',wear:{}},prop:'cup',
  intro:"Ah! A visitor. I am here on extremely serious business. I am drinking tea. In the snow. Seriously. (A biscuit crumb is stuck to his chin.)",
  chat:["I am not hiding any biscuits. Please ignore the bulge in my pocket.","Tea tastes best in the snow. It goes cold in one minute, so there is no waiting.","Have you seen a small fluffy dog? No reason. Just asking. Seriously.","I am being extremely serious. (A crumb falls off my chin. It is a snow crumb. Obviously.)","If you see any cows, tell me from a long, long way away.","My teapot is wearing a woolly hat. It was cold. It had feelings."],
  tip:"When you share biscuits out, count in twos: 2, 4, 6, 8. It is quicker than one at a time.",
  quest:{btn:'Can I help?',story:"I have hidden some biscuits in the snow, for tea. I cannot remember how many. Can you help me with three problems? Seriously.",kinds:['add10','bonds','missing'],done:"Splendid! A detective AND a mathematician. Take these, and do not tell Uncle Andy where I keep them.",embers:10,treats:{berry:3}}},
 {id:'andy',name:'Uncle Andy',role:'dog owner',isle:'snow',x:19.7,y:13.7,
  look:{build:'boy',skin:'#e8bd94',hair:'#6a4a30',style:'short',tunic:'#3a6fc4',scarf:'#f4f7fa',wear:{}},prop:'photo',beard:'#5a3c24',
  intro:"Hello, hello! Have you met Crumpet? Of course you have, he is the cutest dog on any island. Look at his ears. LOOK at them.",
  chat:["I have 412 photos of Crumpet today. Would you like to see photos 1 to 412?","Crumpet never gets up to mischief. He is far too cute for mischief.","Funny thing. Crumpet was right here a minute ago, and so was my sandwich.","Geese! Are there geese? There are no geese, are there? ...Good. Carry on.","I knitted Crumpet a hat. He took it somewhere. I am sure it is fine.","Crumpet was with me ALL morning. I was asleep for some of it, but I am sure."],
  tip:"Count photos in tens: 10, 20, 30, 40. It is much faster than counting one by one.",
  quest:{btn:'Show me the photos',story:"I am putting Crumpet's photos into albums, and I keep losing count. Can you help me with three problems?",kinds:['double','half','group'],done:"Wonderful! Each one even cuter than the last. Take these embers.",embers:12,treats:{}}},
 {id:'crumpet',name:'Crumpet',role:'dog',isle:'snow',x:19.5,y:15.5,
  intro:"A very small, very fluffy dog with a red bow sits very still and looks as innocent as a snowflake. “Woof,” says Crumpet, which means: ‘I have never seen a biscuit in my life.’",
  chat:["Crumpet wags his tail. A biscuit falls out of his fur. He looks at the biscuit. He looks at you. He eats the evidence.","Crumpet sits on a snow drift looking at the clouds, extremely innocent. There are paw prints leading to Daddy's pocket.","Crumpet tilts his head. Behind him, Uncle Andy's sandwich has quietly disappeared.","Crumpet yawns. He is not planning anything. His little red bow is perfectly straight.","Crumpet gives a tiny woof. In dog this means: ‘Count my bones, but do not count my biscuits.’","Crumpet trots in a very smug circle, then sits down as if nothing happened."],
  tip:"Crumpet's tail says: count in twos and fives, and you will never lose a bone.",
  quest:{btn:'What have you got?',story:"Crumpet leads you to a snow drift and starts to dig. Out come bones, buried in neat piles. Can you count them for him?",kinds:['group','add10','bonds'],done:"Crumpet licks your hand and looks very pleased with himself. He drops a shiny pebble at your feet. (Do not ask where he got it.)",embers:10,treats:{fish:2}}},
 {id:'crissie',name:'Auntie Crissie',role:'dragon scientist and detective',isle:'snow',x:17.9,y:14.6,
  look:{build:'girl',skin:'#e6b890',hair:'#16161e',style:'pony',tunic:'#3f5a3a',scarf:'#d9b341',wear:{}},prop:'lens',
  intro:"Shh! Do not move. Do not touch anything. You may be a witness. (She studies you through a very large magnifying glass.) I am Auntie Crissie. I am a dragon scientist, and I look after Crumpet's fur, which is a full-time job. I am also hunting the cleverest criminal mastermind in the world. His name is Tepmurc. Nobody knows who he is.",
  chat:["Tepmurc leaves tiny clues. A fluffy hair. A crumb. A very small footprint. I am getting closer. (She is not getting closer.)","Dragon scales grow in neat rows, like roof tiles. Count the rows, and you know how old the dragon is. Never tickle the tummy. It is the only soft bit.","I tried reading Tepmurc's name backwards. It said ‘Crumpet’. Don't be silly. Nobody names a master criminal after a dog. I tried it again, to be sure. Still silly.","Uncle Andy is my best assistant. Whenever I am nearly there, he finds me a very interesting snowman. I am so lucky.","Crumpet's fur needs one hundred strokes a day. He pretends to sleep through it. He is not asleep. He is plotting. (Plotting what to have for lunch.)","I will catch Tepmurc one day. He is always one step ahead. Small, quick and smelling faintly of biscuits.","A good scientist writes everything down. A good detective writes everything down and then looks at it suspiciously."],
  tip:"When you count in rows, count the rows and the number in each row, then add up the groups. It is quicker than counting every scale, and quicker than counting clues.",
  quest:{btn:'Can I help with the case?',story:"Wonderful! Every detective needs a witness who can count. I have three problems for you, and one of them involves Crumpet's fur. Be careful. It gets everywhere.",kinds:['clues','brush','scales'],done:"Excellent work, witness! The case advances. (It does not advance. But it feels as if it did.) Take these embers.",embers:12,treats:{}}},
 {id:'nanna',name:'Nanna',role:'grandmother',isle:'green',x:14.6,y:17.7,
  look:{build:'girl',skin:'#efc9a4',hair:'#d8d8de',style:'bun',tunic:'#a8527a',scarf:'#f1d86a',wear:{}},prop:'wool',
  intro:"Psst. Come closer, my darlings. Closer. Are you alone? Good. I have something special. Marmalade. (She opens the suitcase an inch. It is full of jars.) Don't tell anyone. First jar is free for my favourite people.",
  chat:["Psst. Marmalade. The good stuff. Not for everyone, only for you.","I made forty jars last night. Forty. The kettle is still recovering.","Murphy would never steal a treat. That wicked cat, it breaks in every week. Wonderful children like you would never tell a fib.","I am knitting a jumper for Murphy. It has three arms. I think I miscounted.","Shh. Someone is coming. Quick, act casual. Buy a jar. Act casual.","Marmalade is wonderful on toast, on biscuits, on sausages... do not tell Murphy I said sausages."],
  tip:"When I pack jars, I count in twos, threes, fives or tens. Count in groups and it is quick, quiet and nobody is any the wiser.",
  quest:{btn:'Psst. What are you selling?',story:"Between us, loves, I have too many jars and a very nosy neighbour. Help me count them and I will make it worth your while. Three problems. Quietly.",kinds:['jars','knit','left'],done:"Marvellous, my clever darlings. Here is something for your trouble. And this is our secret, understood?",embers:10,treats:{bun:2}}},
 {id:'murphy',name:'Murphy',role:'greyhound',isle:'green',x:15.9,y:18.5,
  intro:"A tall brown greyhound lies by the suitcase with his long legs folded, looking at the sky. “Wuff,” says Murphy, which means: ‘I have never seen a dog treat. A cat did it. Probably a ginger one.’",
  chat:["Murphy's tail thumps the grass. There is a crumb on his chin. It is a treat crumb. He looks away.","Murphy sniffs the air, then sniffs you. He is checking your pockets for sausages.","Murphy stares at the empty treat tin, then at the hedge. ‘Cat,’ says his face. ‘Definitely a cat.’","Murphy puts his head on your knee. Nanna says, “He is an angel, aren't you, my love?” He is not.","Murphy gives a deep sigh. Something green and wobbly drifts away behind him. He looks innocent.","Murphy's ears go up at the word ‘sausage’, which nobody said. He is hopeful."],
  tip:"Murphy says: count the treats before and after. If some are gone, subtract. It works every time. (The cat is always to blame.)",
  quest:{btn:'Where did the treats go?',story:"Murphy leads you to the empty treat tin and stares at a hedge, extremely innocently. Nanna is watching. Help Murphy sort out the numbers, and keep your story straight.",kinds:['cat','sausage','pairs'],done:"Nanna believes every word. The cat is blamed again, and Murphy slips you a very serious, very grateful look. (Do not ask about the sausage.)",embers:10,treats:{fish:2}}}];
CAST.push(Object.assign({},CAST.find(v=>v.id==='crissie'),{isle:'home',x:24.5,y:14.4}));
const castSay=(v,t)=>(v.id==='crumpet'||v.id==='murphy')?t:v.id==='crissie'?`Auntie Crissie: ${t}`:`${v.name} the ${v.role}: ${t}`;
function castSprites(){
  if(SPR.cast)return;SPR.cast={};
  CAST.forEach(v=>{
    if(SPR.cast[v.id])return;
    if(v.id==='crumpet'){
      SPR.cast.crumpet=mk(56,50,c=>{shadowBlob(c,28,44,16,4,.3);
        c.fillStyle='#f2dcb0';c.beginPath();c.ellipse(28,32,15,10,0,0,6.3);c.fill();c.beginPath();c.arc(28,20,11,0,6.3);c.fill();
        [[-8,6],[8,6]].forEach(([dx,dy])=>{c.fillStyle='#d9b878';c.beginPath();c.ellipse(28+dx*1.2,20+dy-4,4.4,8,dx<0?.35:-.35,0,6.3);c.fill()});
        c.fillStyle='#fff3d6';c.beginPath();c.ellipse(28,24,6,4.4,0,0,6.3);c.fill();c.fillStyle='#2a1a10';c.beginPath();c.ellipse(28,22.6,2.2,1.5,0,0,6.3);c.fill();
        c.beginPath();c.arc(23.4,17.4,1.4,0,6.3);c.arc(32.6,17.4,1.4,0,6.3);c.fill();c.strokeStyle='#2a1a10';c.lineWidth=.9;c.beginPath();c.moveTo(21.5,15.4);c.lineTo(25,16.2);c.moveTo(34.5,15.4);c.lineTo(31,16.2);c.stroke();
        c.fillStyle='#d9342b';c.beginPath();c.moveTo(28,29);c.lineTo(21,26);c.lineTo(21,32);c.closePath();c.fill();c.beginPath();c.moveTo(28,29);c.lineTo(35,26);c.lineTo(35,32);c.closePath();c.fill();c.fillStyle='#a8241c';c.beginPath();c.arc(28,29,1.8,0,6.3);c.fill();
        c.fillStyle='#e6c88e';[[17,40],[22,41],[34,41],[39,40]].forEach(([x,y])=>{c.beginPath();c.ellipse(x,y,3,2,0,0,6.3);c.fill()});
        c.strokeStyle='#f2dcb0';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(42,32);c.quadraticCurveTo(50,24,46,17);c.stroke()});
    }else if(v.id!=='murphy'){
      SPR.cast[v.id]=mk(60,92,c=>{shadowBlob(c,30,80,17,4.4,.3);c.translate(30,76);c.scale(1.55,1.55);
        drawKid(c,'d',0,false,{hero:{name:v.name,look:v.look,wear:v.look.wear||{}}});
        if(v.beard){c.fillStyle=v.beard;c.beginPath();c.moveTo(-7.4,-37.5);c.quadraticCurveTo(-8.2,-26.5,0,-25.2);c.quadraticCurveTo(8.2,-26.5,7.4,-37.5);c.quadraticCurveTo(5.4,-32.6,3.2,-33.2);c.quadraticCurveTo(0,-31.4,-3.2,-33.2);c.quadraticCurveTo(-5.4,-32.6,-7.4,-37.5);c.closePath();c.fill();
          c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.ellipse(-2.6,-29,1.6,.8,.3,0,6.3);c.fill()}
        if(v.prop==='cup'){c.fillStyle='#f4efe4';c.strokeStyle='#8a7a60';c.lineWidth=.8;c.beginPath();c.rect(9,-17,6,5);c.fill();c.stroke();c.beginPath();c.arc(15.2,-14.5,2,-1.4,1.4);c.stroke();c.fillStyle='#b88a52';c.fillRect(9.6,-16.6,5,1.3);
          c.fillStyle='#c79556';c.beginPath();c.arc(-3,-27,.9,0,6.3);c.arc(-1,-26,.7,0,6.3);c.fill()}
        if(v.prop==='wool'){c.fillStyle='#d9342b';c.beginPath();c.arc(10,-12,4.2,0,6.3);c.fill();c.strokeStyle='#a8241c';c.lineWidth=.7;c.beginPath();c.arc(10,-12,4.2,.4,2.4);c.moveTo(6.5,-13);c.lineTo(13.5,-11);c.stroke();c.strokeStyle='#d8c8a0';c.lineWidth=1;c.beginPath();c.moveTo(13,-20);c.lineTo(7,-8);c.moveTo(15,-19);c.lineTo(9,-7);c.stroke()}
        if(v.prop==='lens'){c.fillStyle='rgba(190,232,255,.55)';c.strokeStyle='#6b4a2a';c.lineWidth=1.3;c.beginPath();c.arc(13,-18,4.6,0,6.3);c.fill();c.stroke();c.lineWidth=1.8;c.beginPath();c.moveTo(16.4,-14.8);c.lineTo(21,-9.5);c.stroke();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(11.4,-19.6,1.2,0,6.3);c.fill()}
        if(v.prop==='photo'){c.fillStyle='#fff8e6';c.strokeStyle='#6b4a2a';c.lineWidth=.9;c.beginPath();c.rect(8,-22,9,11);c.fill();c.stroke();c.fillStyle='#f2dcb0';c.beginPath();c.arc(12.5,-17,2.8,0,6.3);c.fill();c.fillStyle='#d9342b';c.fillRect(11,-14.6,3,1)}})
    }})
}

function castSprites2(){
  if(SPR.cast.murphy)return;
  SPR.cast.murphy=mk(84,60,c=>{shadowBlob(c,42,54,28,4,.3);
    const br='#8a5732',bl='#a8714a',bd='#6a4023';
    c.strokeStyle=bd;c.lineWidth=3.4;c.lineCap='round';[[26,38,24,53],[33,40,34,53],[56,40,58,53],[63,38,66,53]].forEach(([x,y,x2,y2])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()});
    c.strokeStyle=br;c.lineWidth=5;c.beginPath();c.moveTo(61,34);c.quadraticCurveTo(74,40,76,50);c.stroke();   /* tail */
    c.fillStyle=br;c.beginPath();c.moveTo(18,30);c.quadraticCurveTo(24,18,40,22);c.quadraticCurveTo(58,22,66,30);c.quadraticCurveTo(66,42,52,42);c.quadraticCurveTo(38,38,28,43);c.quadraticCurveTo(18,42,18,30);c.fill();   /* deep chest, tucked waist */
    c.fillStyle=bl;c.beginPath();c.ellipse(36,36,12,5,0,0,6.3);c.fill();
    c.fillStyle=br;c.beginPath();c.moveTo(20,32);c.quadraticCurveTo(15,20,17,12);c.lineTo(25,12);c.quadraticCurveTo(25,24,29,30);c.closePath();c.fill();   /* arched neck */
    c.beginPath();c.ellipse(18,11,7.6,5.8,-.2,0,6.3);c.fill();   /* head */
    c.fillStyle='#7a4a2a';c.beginPath();c.moveTo(11,11);c.quadraticCurveTo(0,13,2,16);c.quadraticCurveTo(8,17,12,15);c.closePath();c.fill();  /* long muzzle */
    c.fillStyle='#1e1410';c.beginPath();c.ellipse(2.4,14.6,1.8,1.4,0,0,6.3);c.fill();
    c.fillStyle=bd;c.beginPath();c.moveTo(20,7);c.quadraticCurveTo(28,4,27,13);c.quadraticCurveTo(22,13,20,7);c.fill();   /* rose ear */
    c.fillStyle='#1e1410';c.beginPath();c.arc(13.6,9.6,1.4,0,6.3);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(14,9.2,.5,0,6.3);c.fill();
    c.fillStyle='#e8c9a0';c.beginPath();c.ellipse(21,30,3.2,4.4,.2,0,6.3);c.fill();   /* white chest patch */
    c.fillStyle='#c99a3a';c.fillRect(17,17,8,2.2);c.fillStyle='#8a5a1a';c.fillRect(21,17,1.4,2.2);});   /* collar */
  SPR.cast.stall=mk(70,52,c=>{shadowBlob(c,35,47,26,4,.3);
    c.fillStyle='#5a3a22';c.fillRect(8,26,54,18);c.fillStyle='#7a5232';c.fillRect(8,26,54,4);c.fillStyle='#3a2414';c.fillRect(8,40,54,4);
    c.fillStyle='#6a4428';c.beginPath();c.moveTo(6,26);c.lineTo(14,10);c.lineTo(56,10);c.lineTo(64,26);c.closePath();c.fill();c.fillStyle='#3a2414';c.beginPath();c.moveTo(14,12);c.lineTo(56,12);c.lineTo(60,26);c.lineTo(10,26);c.closePath();c.fill();
    [[16,17],[26,19],[36,17],[46,19],[22,22],[40,22],[52,22],[30,15]].forEach(([x,y],i)=>{c.fillStyle=i%2?'#e8851e':'#f0a030';c.fillRect(x,y,7,8);c.fillStyle='#fff3c4';c.fillRect(x,y,7,2.4);c.fillStyle='#c0501a';c.fillRect(x+1,y+3.6,5,2.6)});
    c.fillStyle='#f4efe0';c.fillRect(24,34,22,8);c.fillStyle='#8a2a1a';c.fillRect(26,36,18,1.2);c.fillRect(28,38.6,14,1.2)});
  SPR.cast.nanna_prop=1;
}
const CAST_POS={},CLOUDS=[];let castT=0;
const castCloudsNear=()=>CLOUDS.length>0;
function castTick(dt){
  const m=CAST_POS.murphy;if(!m||Z.id!=='green')return;
  for(let i=CLOUDS.length-1;i>=0;i--){const c=CLOUDS[i];c.age+=dt;if(c.age>c.life)CLOUDS.splice(i,1)}
  castT-=dt;if(castT>0)return;
  if(screen!=='village'||busy()||CLOUDS.length){castT=2;return}
  castT=9+Math.random()*9;
  const puffs=[];for(let k=0;k<7;k++){const a=Math.random()*6.28,r=8+Math.random()*20;puffs.push({dx:Math.cos(a)*r,dy:Math.sin(a)*r*.6-10,r:11+Math.random()*10,ph:Math.random()*6})}
  CLOUDS.push({x:m[0]*T,y:m[1]*T,age:0,life:10,puffs});
  try{Audio_.fx('toot')}catch(_){}
  vtoast(pick(["Pfffft! Murphy has let one go.","Parp! A green cloud rolls out around Murphy.","Something smells. Murphy looks at the sky, very innocently."]),3000)}
function castDrawClouds(c){
  if(Z.id!=='green')return;
  CLOUDS.forEach(cl=>{const f=cl.age<1?cl.age:(cl.age>cl.life-2.5?Math.max(0,(cl.life-cl.age)/2.5):1),rise=cl.age*3;
    cl.puffs.forEach(p=>{const x=cl.x+p.dx+Math.sin(G.t*1.3+p.ph)*3,y=cl.y+p.dy-rise*.6-Math.abs(Math.sin(G.t*.9+p.ph))*3,r=p.r*(.7+.3*Math.min(1,cl.age/2))+cl.age*.5;
      const gr=c.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,`rgba(140,205,60,${.5*f})`);gr.addColorStop(.6,`rgba(110,180,50,${.34*f})`);gr.addColorStop(1,'rgba(110,180,50,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,6.3);c.fill()});
    c.fillStyle=`rgba(90,150,40,${.55*f})`;for(let k=0;k<3;k++){const a=G.t*2+k*2.1+cl.age;c.beginPath();c.arc(cl.x+Math.cos(a)*18,cl.y-14-rise*.4+Math.sin(a)*6,1.6,0,6.3);c.fill()}})}
function castFan(){
  CLOUDS.length=0;try{Audio_.fx('whoosh')}catch(_){}
  const D=S.dragon.name;
  const dr=pick([`${D} coughs, flaps both wings and blows the cloud right back towards Murphy.`,`${D} holds their nose with one claw and backs away very fast.`,`${D} sneezes a tiny puff of fire. The green cloud does not catch light. Phew.`,`${D} gives Murphy a long, long look. Murphy studies a passing butterfly.`,`${D} fans the air with both wings. The cloud floats off over the hedge, and the hedge wilts a little.`]);
  const nan=pick(["Nanna: Oh, that'll be the cat again, my loves. Wicked creature. Marmalade?","Nanna: Windows open, everyone! That cat has been at the cabbages again.","Nanna: Murphy would never. Not my angel. Psst, jar of the good stuff?"]);
  vsay(dr,[{label:'Phew',fn:()=>vsay(nan,[{label:'Of course it was the cat'}])}])}
function castBuild(isle){CLOUDS.length=0;castT=6+Math.random()*5;delete CAST_POS.murphy;
  castSprites();castSprites2();const st=villState();
  if(isle==='green'){const [sx,sy]=nearestWalkable(12.9,17.5);addObj(SPR.cast.stall,sx,sy+.1,35,46,{});block([[Math.floor(sx),Math.floor(sy-.3)]],"A battered suitcase of marmalade jars. A tiny sign says: PSST. A second sign says: NOT ILLEGAL (PROBABLY).",null)}
  CAST.forEach(v=>{if(v.isle!==isle)return;
    if(typeof stCastShown==='function'&&stCastShown(v.id,isle))return;
    let [x,y]=nearestWalkable(v.x,v.y);
    const dog=v.id==='crumpet'||v.id==='murphy',sp=SPR.cast[v.id];
    addObj(sp,x,y+.2,v.id==='murphy'?42:(dog?28:30),v.id==='murphy'?54:(dog?44:80),{});
    if(v.id==='murphy')CAST_POS.murphy=[x,y-.1];
    if(!st.done.includes(v.id))addObj(SPR.excl,x,y-(v.id==='murphy'?1.05:(dog?.9:1.55)),10,20,{});
    if(v.id==='murphy'){const i=Math.floor(x),j=Math.floor(y-.3);hitArea(i,j,[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]])}
    block([[Math.floor(x),Math.floor(y-.3)]],null,'vill:'+v.id)})}
