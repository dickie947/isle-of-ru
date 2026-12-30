/* ===== Story props for chapters 3 to 10 (drawn in code, like the first ones) ===== */
const sp=(n,w,h,f)=>{SPR[n]=mk(w,h,c=>{shadowBlob(c,w/2,h-5,w*.3,3.6,.28);f(c,w,h)})};
const rr=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.fill()};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,6.3);c.fill()};
SPR.stRinds=mk(56,30,c=>{[[8,8],[22,8],[36,8],[8,18],[22,18],[36,18]].forEach(([x,y])=>{c.fillStyle='#f2dc8a';c.beginPath();c.moveTo(x,y+6);c.lineTo(x+10,y+6);c.lineTo(x+5,y-3);c.closePath();c.fill();c.fillStyle='#d6b24a';c.fillRect(x,y+5,10,2)})});
sp('stHatch',60,52,(c,w,h)=>{c.fillStyle='#5b3d22';c.beginPath();c.moveTo(6,44);c.lineTo(14,14);c.lineTo(46,14);c.lineTo(54,44);c.closePath();c.fill();c.strokeStyle='#3a2614';c.lineWidth=2;c.stroke();
  c.strokeStyle='#7a5632';c.lineWidth=2;[[18,20,16,40],[30,16,30,42],[42,20,44,40]].forEach(a=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[2],a[3]);c.stroke()});dot(c,30,28,5,'#c9a24a');dot(c,30,28,2.6,'#8a6a1c');
  [[22,10],[30,8],[38,10]].forEach(([x,y],i)=>{rr(c,x-4,y-6,8,10,2,'#e9e3d0');c.fillStyle='#333';c.font='bold 8px sans-serif';c.fillText(String(i+3),x-2.5,y+2)})});
sp('stShelf',64,62,(c,w,h)=>{rr(c,6,10,52,44,2,'#6b4a2a');rr(c,10,14,44,36,1,'#3b2a18');c.fillStyle='#8f6a42';c.fillRect(8,30,48,3);c.fillRect(8,48,48,3);
  [[16,26],[30,26]].forEach(([x,y])=>{dot(c,x,y,6,'#f2c84a');c.strokeStyle='#c9a020';c.lineWidth=1;c.beginPath();c.arc(x,y,6,0,6.3);c.stroke()});
  dot(c,48,43,5,'#ff9a2a');dot(c,48,43,9,'rgba(255,160,50,.25)');dot(c,16,43,6,'#f2c84a');dot(c,30,43,6,'#f2c84a')});
sp('stRock',66,40,(c,w,h)=>{c.fillStyle='#8a929c';c.beginPath();c.moveTo(4,34);c.quadraticCurveTo(6,14,26,12);c.quadraticCurveTo(44,6,60,22);c.quadraticCurveTo(64,30,62,34);c.closePath();c.fill();c.fillStyle='#a2aab4';c.beginPath();c.ellipse(24,20,14,6,-.1,0,6.3);c.fill();
  dot(c,50,20,1.4,'#222');c.strokeStyle='#222';c.lineWidth=1;c.beginPath();c.moveTo(47,19);c.lineTo(53,19);c.stroke()});
sp('stFern',56,48,(c,w,h)=>{c.fillStyle='#6b6f74';c.fillRect(8,26,40,18);c.fillStyle='#7d8288';c.fillRect(8,26,40,4);dot(c,28,38,6,'#16110c');
  c.strokeStyle='#3f8a3a';c.lineWidth=3;c.lineCap='round';[[-16,-18],[-8,-26],[0,-28],[8,-26],[16,-18]].forEach(([dx,dy])=>{c.beginPath();c.moveTo(28,36);c.quadraticCurveTo(28+dx*.4,34+dy,28+dx,30+dy*.9);c.stroke()})});
sp('stDesk',60,52,(c,w,h)=>{rr(c,6,24,48,6,2,'#8a5a30');c.fillStyle='#6b4524';c.fillRect(10,30,5,16);c.fillRect(45,30,5,16);rr(c,34,16,10,8,2,'#e6c88e');
  c.fillStyle='#d9342b';c.fillRect(14,19,12,5);dot(c,46,10,9,'rgba(255,214,100,.3)');c.fillStyle='#444';c.fillRect(44,12,4,12);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(40,12);c.lineTo(52,12);c.lineTo(48,5);c.lineTo(44,5);c.closePath();c.fill()});
sp('stStones',64,52,(c,w,h)=>{rr(c,6,26,52,6,2,'#8a5a30');rr(c,6,10,52,5,2,'#8a5a30');['#d9342b','#d9342b','#3f6fd9','#d9342b','#d9342b','#3f6fd9','#d9342b'].forEach((col,i)=>{dot(c,13+i*6.4,22,3.6,col)});
  ['#fff','#3f6fd9','#fff','#ff9a2a','#3f6fd9'].forEach((col,i)=>{dot(c,14+i*8.6,6,3.4,col)});c.fillStyle='#6b4524';c.fillRect(10,32,4,16);c.fillRect(50,32,4,16)});
sp('stMapB',54,68,(c,w,h)=>{c.fillStyle='#6b4524';c.fillRect(8,40,4,22);c.fillRect(42,40,4,22);rr(c,4,6,46,38,3,'#e8d6a8');c.strokeStyle='#8a6a3a';c.lineWidth=2;c.strokeRect(4,6,46,38);
  [[14,16],[24,14],[34,18],[16,30],[28,32],[38,28]].forEach(([x,y],i)=>{dot(c,x,y,3,i<4?'#999':'#ff9a2a');if(i<4){c.strokeStyle='#d9342b';c.lineWidth=1.3;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);c.stroke()}})});
sp('stPlanks',60,40,(c,w,h)=>{[[6,24],[8,16],[10,8]].forEach(([x,y],i)=>{rr(c,x,y,44,7,2,i%2?'#a97a46':'#b88650');c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x+4,y+3,36,1)});rr(c,40,28,16,6,2,'#9a6c3c')});
sp('stBasket',48,42,(c,w,h)=>{c.fillStyle='#b88650';c.beginPath();c.moveTo(6,18);c.lineTo(42,18);c.lineTo(38,36);c.lineTo(10,36);c.closePath();c.fill();c.strokeStyle='#7a5632';c.lineWidth=1.5;for(let i=0;i<5;i++){c.beginPath();c.moveTo(10+i*7,19);c.lineTo(12+i*6,35);c.stroke()}
  c.strokeStyle='#7a5632';c.lineWidth=3;c.beginPath();c.arc(24,18,16,3.3,6.1);c.stroke();rr(c,12,12,10,7,2,'#f2dc8a');c.fillStyle='#dfe6ee';c.fillRect(28,9,3,10);dot(c,29.5,8,3,'#dfe6ee')});
sp('stFlag',38,72,(c,w,h)=>{c.fillStyle='#6b4524';c.fillRect(17,10,4,54);c.fillStyle='#d9342b';c.beginPath();c.moveTo(21,12);c.lineTo(36,17);c.lineTo(21,24);c.closePath();c.fill();dot(c,19,9,3,'#ffd23f')});
sp('stPenguin',44,60,(c,w,h)=>{c.fillStyle='#22262e';c.beginPath();c.ellipse(22,34,13,20,0,0,6.3);c.fill();c.fillStyle='#f4f4f0';c.beginPath();c.ellipse(22,38,8,14,0,0,6.3);c.fill();dot(c,22,15,9,'#22262e');dot(c,18.6,13,1.8,'#fff');dot(c,25.4,13,1.8,'#fff');dot(c,18.6,13,.8,'#111');dot(c,25.4,13,.8,'#111');
  c.fillStyle='#f0a030';c.beginPath();c.moveTo(19,17);c.lineTo(25,17);c.lineTo(22,21);c.closePath();c.fill();c.fillStyle='#d9342b';c.fillRect(11,23,22,5);c.fillRect(27,25,5,14);c.fillStyle='#f0a030';c.fillRect(14,52,7,3);c.fillRect(23,52,7,3)});
sp('stIceDoor',72,92,(c,w,h)=>{c.fillStyle='#6c7a8a';c.fillRect(4,10,64,76);c.fillStyle='#bfe6f6';c.beginPath();c.moveTo(14,86);c.lineTo(14,34);c.quadraticCurveTo(36,2,58,34);c.lineTo(58,86);c.closePath();c.fill();c.strokeStyle='#8fc2da';c.lineWidth=2;c.stroke();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();c.moveTo(24,70);c.lineTo(30,40);c.moveTo(44,76);c.lineTo(48,46);c.stroke();dot(c,36,52,6,'#ff9a2a');dot(c,36,52,12,'rgba(255,160,50,.3)')});
sp('stCaddy',44,50,(c,w,h)=>{rr(c,8,16,28,30,3,'#2f6f8f');rr(c,6,10,32,8,3,'#cfd8dc');c.fillStyle='#e8d6a8';c.fillRect(13,24,18,12);c.fillStyle='#8a5a30';c.font='bold 8px sans-serif';c.fillText('TEA',15,33);dot(c,22,6,8,'rgba(255,160,50,.35)');dot(c,22,6,3.4,'#ff9a2a')});
sp('stTable',80,52,(c,w,h)=>{rr(c,6,20,68,8,3,'#f4f4f0');c.fillStyle='#b8d8e8';c.fillRect(10,28,6,18);c.fillRect(64,28,6,18);[[16,16],[30,16],[44,16],[58,16]].forEach(([x,y])=>{rr(c,x-6,y,12,4,2,'#fff');c.strokeStyle='#9bb';c.lineWidth=1;c.strokeRect(x-6,y,12,4);dot(c,x,y-1.6,3.2,'#f2c84a')});dot(c,40,12,0,'#fff')});
sp('stRing',60,52,(c,w,h)=>{rr(c,6,32,48,6,2,'#8a5a30');c.fillStyle='#6b4524';c.fillRect(10,38,5,10);c.fillRect(45,38,5,10);dot(c,30,18,22,'rgba(255,160,50,.18)');for(let i=0;i<6;i++){const a=i/6*6.283;dot(c,30+Math.cos(a)*13,20+Math.sin(a)*9,4,'#ff9a2a')}});
sp('stEye',84,76,(c,w,h)=>{c.fillStyle='#7d8da0';c.beginPath();c.moveTo(2,70);c.quadraticCurveTo(10,10,42,6);c.quadraticCurveTo(76,10,82,70);c.closePath();c.fill();c.fillStyle='#bfe6f6';c.beginPath();c.ellipse(42,36,26,17,0,0,6.3);c.fill();dot(c,42,36,12,'#3a8fc4');dot(c,42,36,5.6,'#0b2a40');dot(c,46,31,2.4,'#fff');dot(c,42,36,34,'rgba(120,200,255,.14)')});

/* ===== Chapters 3 to 10: each is a trail of clues on the island (and on Snowcap Isle). ! marks the next one.
   Talk spots (no puzzle) move the story along; puzzle spots give a clue. "r:" is Ruan's harder puzzle; Merryn gets the gentler one. ===== */
const K=t=>'Old Knut: '+t;
const SP=(x,y,spr,o)=>Object.assign({x,y,spr,cx:x+.5,cy:y+.95},o);
const DADDY=(x,y,o)=>SP(x,y,'',Object.assign({cast:'daddy',ax:30,ay:80},o));
const ANDY=(x,y,o)=>SP(x,y,'',Object.assign({cast:'andy',ax:30,ay:80},o));
const CRUMP=(x,y,o)=>SP(x,y,'',Object.assign({cast:'crumpet',ax:28,ay:44},o));
const CRISS=(x,y,o)=>SP(x,y,'',Object.assign({cast:'crissie',ax:30,ay:80},o));
CHAPTERS.push(
{n:3,title:'The Cheese Cellar Job',reward:8,
 intro:[
  K("Last time: a pillow in a tiny hat, a missing teaspoon, and a very small, very smug bark. Today the thief has gone BIGGER. Today he has gone for the cheese."),
  K("Mummy keeps her cheese in the cellar under the kitchen. It is cool and dark and it smells like a very old sock that has done well in life. There are wheels of cheese on every shelf. Mummy loves each wheel more than she loves most people. (She loves the people too. Just slightly less.)"),
  "Mummy stands at the cellar door, white as a sheet. “Somebody has been in my cellar,” she whispers. “And before you ask, no, I will NOT be going down to look. The door handle is round. You know how I feel about round handles.”",
  K("Mummy is terrified of round door handles. Nobody knows why. They are only trying to be helpful. Rule of Detecting Number 3: when the grown-ups are too scared to look, the detective gets the job. That is you. Find the bouncing ! on the path outside the school house and start with Daddy. Bring a torch. (If you get lost, tap “Take me to the next clue”.)")],
 spots:[
  DADDY(19,11,{seen:'Daddy is still peering over the barrel. “Anything?” he asks. “Anything at all? ... No? Good.”',
   look:["Daddy is crouched behind a barrel, holding a wooden spoon like a sword. “I have not seen a THING,” he says. “I am very brave. I am just also very low down.”",
         "Mummy's voice drifts out from behind him: “Look near the cellar hatch, dears. Somebody dropped cheese rinds in a trail.” Knut: “Daddy is brave in a very quiet way. Follow the rinds, detective.”"],
   clue:['daddy','Daddy saw nothing','Daddy and Mummy were upstairs in the kitchen when the cheese went. Neither of them heard a thing. (Daddy had his headphones on.)']}),
  SP(21,14,'stRinds',{ax:28,ay:20,seen:'Neat rows of cheese rinds. A tidy thief, you worked out.',
   look:["There, on the grass in front of the hatch, is a trail of tiny crumbs and white rinds, laid out in neat rows. Rows! Whoever did this tidies up after themselves.",
         K("A thief who tidies. I do not like it, detective. Count how many rinds there are. Counting is the first rule of cheese.")],btn:'Count the rinds',
   puz:{kind:'grp',perRow:4,e:['🧀'],q:(r,c)=>`The thief left ${r} neat rows of cheese rinds, with ${c} rinds in each row. How many rinds are there altogether?`,
        r:{kind:'mul',q:(a,b)=>`The thief left ${a} neat rows of cheese rinds, with ${b} rinds in each row. How many rinds are there altogether?`}},
   clue:['rinds','A thief who tidies up','Someone left the cheese rinds in tidy rows. A thief that tidy is careful, patient and very small.'],
   win:["Yes! A tidy thief. That means a planner, not a panicker. Knut: “A planner. I would sooner chase a hungry goose.”","The trail leads to the cellar hatch. It has a lock. The lock has three dials. Find the bouncing !."]}),
  SP(16,12,'stHatch',{ax:30,ay:44,seen:'The hatch is open, with its lock undone.',
   look:["The hatch has three dials and a tiny label: ‘Add the first two numbers to find the third.’ The chalk numbers beside it are very small and very neat, like they were written by someone standing on a box.",
         K("A lock is just a sum wearing a disguise, detective. Solve the sum and the lock gives up. Locks are very easily embarrassed.")],btn:'Crack the lock',
   puz:{kind:'add',e:['🔢','🔢'],q:(a,b)=>`The first dial is ${a} and the second dial is ${b}. The third dial is their total. What number does the third dial show?`,
        r:{kind:'two',q:(a,b,c)=>`The first dial is ${a}, the second is ${b}, and the third is their total, take away ${c}. What number does the third dial show?`}},
   clue:['lock','The lock was not forced','The cellar lock was not broken, it was opened with the right numbers. Whoever did it was clever, not strong.'],
   win:["CLICK. The lock gives up with a tiny, embarrassed squeak. The round hatch handle turns. (Back at the kitchen, Mummy shrieks and drops a teaspoon.)","The hatch swings open onto dark stairs and a faint smell of hot orange stone. The cheese shelf is down the cellar passage, to the west. Find the bouncing !."]}),
  SP(10,12,'stShelf',{ax:32,ay:56,glow:true,
   look:["{D} creeps down the steps. The shelves are full of cheese wheels, each with a little paper label. Except for one long shelf at the end. It is bare, apart from a single warm, humming orange stone.",
         K("A stone. Again. Swapped in for what was taken. Count the shelf, detective, and tell me how many wheels Mummy has lost.")],btn:'Count the empty places',
   puz:{kind:'sub',e:['🧀','⬜'],q:(n,k)=>`There are ${n} places on the long shelf. ${k} of them still have a cheese wheel, and the rest are empty. How many cheese wheels are missing?`,
        r:{kind:'two2',q:(n,k,j)=>`There were ${n} wheels on the shelf. The thief took ${k} on Monday and ${j} more on Tuesday. How many wheels are left?`}},
   clue:['stone2','The second warm stone','A second warm, humming orange stone was left in the cellar where the cheese had been.'],
   end:["Right! A whole row of cheese wheels is gone. The shelf is empty apart from the stone, and a note, folded very small, tucked under it.",
        "The note says: ‘Thank you for the cheese. It is for a good cause. Please do not follow me.’ It is signed with a tiny paw print. And a bow.",
        "{D} reads it twice. Then upstairs, Uncle Andy shouts: “It was NOT Crumpet! Crumpet does not even like cheese!” (There is a pause. In the pause, everyone remembers what Crumpet does and does not like.)",
        K("Do not follow me, says the note. Detective, have you ever met a detective who did what a note said? Come back for Chapter 4: Following Footprints.")]})]},
{n:4,title:'Following Footprints',reward:6,
 intro:[
  K("Last time: an empty cellar, two warm stones, and a note saying PLEASE DO NOT FOLLOW ME. In my whole career as a storyteller, nobody has ever not followed a note like that."),
  "Early next morning, {D} finds paw prints in the dew by the garden gate. Tiny ones. Neat ones. Each one is a little bit deeper on the left, as if the thief was carrying something heavy on one side. Something round. Something cheesy.",
  K("These are going to be a long walk. Pack a sandwich. Not a cheese one. We are TRYING to be sensible. Find the bouncing ! by the garden table. (Lost? Tap “Take me to the next clue”.)")],
 spots:[
  SP(20,14,'stPaws',{ax:26,ay:24,seen:'The first tiny prints, deep on the left.',
   look:["Dew sparkles on the grass, and in it a line of tiny paw prints, neat as stitches. “Tiny,” says {D}, crouching. “Tiny, tidy and a little bit smug.”",
         K("Prints always tell you the thief's size. These say: small, round, fluffy. I will say no more. I have a theory and I like it.")],
   clue:['prints','Tiny paw prints, deeper on the left','The prints are small and a bit deeper on the left. Something heavy and round was carried that way.']}),
  SP(14,14,'stPaws',{ax:26,ay:24,seen:'The jumps went on, even and neat.',
   look:["The prints cross the garden and jump a muddy ditch (one very small splash). Then they go on in great leaps, each one the same distance as the last.",
         K("A thief who leaps in even steps. I have a theory. My theory is he has done this before. Count the jumps, detective, and see where he lands.")],btn:'Follow the jumps',
   puz:{kind:'pat',q:seq=>`The paw prints land at ${seq.join(', ')}, ... paces from the door, always jumping the same distance. How many paces from the door is the next print?`,
        r:{kind:'pat2',q:seq=>`The prints are at ${seq.join(', ')}, ... paces from the door. The jumps get bigger in a pattern. How many paces is the next print?`}},
   clue:['jumps','He jumps in even steps','The thief jumps the same distance every time. Small legs, but extremely well practised.'],
   win:["Yes! The next print is right there, and the next, all the way across the heather, ending at a rock shaped like a sleeping seal. Find the bouncing !."]}),
  SP(12,17,'stRock',{ax:33,ay:34,seen:'A rock like a sleeping seal. Somebody had a picnic here.',
   look:["Behind the seal-shaped rock the grass is flattened into a ring, with a few crumbs and a bit of silver foil. A picnic! Somebody has been resting here, and resting well.",
         "A sandy path leads on, down to the south shore. {D} follows it."],
   clue:['picnic','Somebody picnicked here','A thief who stops for a picnic is in no hurry, and is not afraid of being caught.']}),
  SP(14,21,'stFern',{ax:28,ay:42,
   look:["The path ends at an old boathouse wall. The last paw print goes right up to it. And then straight THROUGH it, which is odd. Behind a fern, there is a small, round, perfectly Crumpet-sized hole.",
         K("A tunnel. Under the boathouse. Nobody on Ru has known about it for a hundred years. Detective, hush. Do you hear that? It is a faint, tuneful, very small voice, humming a song about a sailor who loved his cheese.")],
   clue:['hole','A tunnel under the boathouse','A hidden tunnel under the old boathouse. A tiny voice was humming inside.'],
   end:[K("Come back for Chapter 5: The Secret Lair.")]})]},
{n:5,title:'The Secret Lair',reward:6,
 intro:[
  K("Last time: a fern, a hole in the wall, and the sound of a very small dog humming a sea shanty. I was going to write ‘a very brave detective crept inside’. But I looked at the hole, and the hole was very small, and so I wrote ‘{D} crept in. Knut waited outside. Knut is, after all, the narrator.’"),
  "Through the hole there is a tunnel, and at the end of the tunnel there is a room. A real room. It has a tiny desk with a tiny lamp, a tiny kettle, maps on the walls, and shelves and shelves of small stones with labels in very neat handwriting.",
  "It is Crumpet's lair. And it is empty. Only the lamp is still warm. Find the bouncing ! on the south shore."],
 spots:[
  SP(11,21,'stDesk',{ax:30,ay:46,seen:'The lair desk: a tiny lamp, a tiny kettle.',
   look:["On the tiny desk, a tiny lamp still glows, and a tiny teacup still steams. Beside it, a tiny notebook with a tiny pencil, and a sentence underlined three times: ‘COUNT EVERYTHING. EVERYTHING COUNTS.’",
         K("A dog who counts everything. I like him already, and I am extremely suspicious. Look at the stone shelves, detective.")],
   clue:['desk','Crumpet counts everything','Crumpet\'s lair is full of lists, counts and labels. He is neat, patient and serious about numbers.']}),
  SP(14,21,'stStones',{ax:32,ay:46,
   look:["The stones on the shelves are all sorted by colour, and each row has a pattern: red, red, blue, red, red, blue... The pattern goes right along the shelf. At the end of one row there is a gap, where a stone has been taken.",
         K("A mastermind who sorts his stones by colour. That is the most dangerous kind. Read the pattern, detective, and tell me which stone is missing.")],btn:'Read the pattern',
   puz:{kind:'pick',q:'The row of stones goes: red, red, blue, red, red, blue, red, red, ... What colour is the missing stone?',opts:['blue','red','green'],ans:'blue',
        r:{kind:'pick',q:'The row goes: red, blue, blue, red, red, blue, blue, blue, red, red, red, ... Each colour appears one more time than before. What comes next?',opts:['red','blue','green'],ans:'blue'}},
   clue:['stonerow','Crumpet sorts by pattern','Crumpet sorts everything. His stones are in neat patterns, and he knows at once when one is missing.'],
   win:["Yes! Blue. The shelf is full again, and the lair gives a soft, satisfied hum. On the far wall is a big map pinned to a board. Find the bouncing !."]}),
  SP(17,21,'stMapB',{ax:27,ay:62,
   look:["On the board, a map of the islands is held down by a tiny teacup. Six stones are drawn in a ring, like a crown. Four of them are crossed out in red. Two have a little snowflake drawn beside them.",
         "And at the bottom, in neat writing: ‘If anyone finds this: you are very good. Please stop. It is not safe. I am doing this for all of us.’"],
   clue:['map','Six stones, four crossed out','The map shows six stones in a ring like a crown. Four are crossed out. Two have a snowflake drawn beside them.'],
   end:[K("‘I am doing this for all of us.’ That is what a villain says when he is a villain, and also what a hero says when he is a hero. It is a very annoying sentence. Come back for Chapter 6: The Longship Sails.")]})]},
{n:6,title:'The Longship Sails',reward:8,
 intro:[
  K("Last time: a lair, a map, and a note that said ‘please stop’. The detective did NOT stop. Detectives never stop. It is the main thing wrong with them."),
  "The map shows the next stone is across the sea. {D} needs a boat. Luckily there is one on the south shore: the old longship, a bit creaky, a bit crooked, with a dragon head on the front that looks permanently startled.",
  "Uncle Andy appears with a basket. “I am only coming to carry the picnic,” he says, very quickly. “I am NOT here for Crumpet. I am here for sandwiches. Sandwiches are completely different.”",
  K("Uncle Andy, as it turns out, is a terrible liar. Which is the nicest thing you can say about a person. Find the bouncing ! by the boat.")],
 spots:[
  SP(19,20,'stPlanks',{ax:30,ay:34,seen:'The deck is mended.',
   look:["First the longship needs mending. There are gaps in the deck, and the planks are stacked in neat piles on the shore. Uncle Andy leans on the mast, which creaks and tilts. “That is probably nothing,” he says, and the mast falls over.",
         K("Count the planks, detective, and let us fix this boat before Uncle Andy fixes it with more tea.")],btn:'Count the planks',
   puz:{kind:'grp',perRow:5,e:['🪵'],q:(r,c)=>`There are ${r} piles of planks on the shore, with ${c} planks in each pile. How many planks are there to mend the deck?`,
        r:{kind:'mul',q:(a,b)=>`There are ${a} piles of planks on the shore, with ${b} planks in each pile. How many planks are there to mend the deck?`}},
   clue:['planks','The ship is mended','The longship is mended with every plank, and Uncle Andy has been asked to stop leaning on things.'],
   win:["Hammer, hammer, bang! The deck is whole again. The mast stands up straight and, for the first time ever, does not creak. (It creaks. Just quieter.)","Uncle Andy is waiting with his basket. Find the bouncing !."]}),
  ANDY(23,20,{seen:'Uncle Andy has finished the sandwiches. “For the voyage,” he says.',
   look:["Now for the picnic. Uncle Andy has packed an enormous basket. “Sandwiches,” he says. “For the VOYAGE. Not for Crumpet.” {D} looks in the basket. There is a very small teaspoon, polished, at the top.",
         K("Uncle Andy has packed Crumpet's missing teaspoon. Uncle Andy, you are not a very good liar. How many sandwiches are left after Daddy has had his?")],btn:'Check the basket',
   puz:{kind:'sub',e:['🥪','🍽️'],q:(n,k)=>`Uncle Andy packed ${n} sandwiches. Daddy ate ${k} of them before the ship even left. How many sandwiches are left?`,
        r:{kind:'two',q:(a,b,c)=>`Uncle Andy packed ${a} sandwiches and Mummy added ${b} more. Daddy ate ${c} before the ship left. How many are left?`}},
   clue:['teaspoon','Andy packed the teaspoon','Uncle Andy packed the missing teaspoon in the picnic. He did not mention it. He is still not a good liar.'],
   win:["Good! There are enough sandwiches for a long voyage. The teaspoon sits on top, shiny and a little bit guilty. Nobody says anything. (Everybody is thinking it.)","The longship is ready. The map shows a line of little flags leading out to sea. Find the bouncing !."]}),
  SP(23,22,'stFlag',{ax:19,ay:66,
   look:["The longship pushes off, its dragon head pointing at the sea, and the island slides slowly away. The map shows a line of little flags across the water, with numbers. Each flag is the same distance from the last.",
         K("Steer by the flags, detective. Each flag is the same distance from the last. Tell me where the next one is.")],btn:'Steer by the flags',
   puz:{kind:'pat',q:seq=>`The flags on the map are at ${seq.join(', ')}, ... kilometres from home, always the same distance apart. How far is the next flag?`,
        r:{kind:'pat2',q:seq=>`The flags are at ${seq.join(', ')}, ... kilometres. The gaps grow in a pattern. How far is the next flag?`}},
   clue:['flags','We are on course','The longship followed the flags on the map across the sea, always in the same direction. They are going the right way.'],
   end:["Right on course! The flags fly past, one by one. And then the sky goes soft and grey, and the sea goes quiet.",
        "Fog rolls in. A great white wall of it, right over the water. Far ahead there is a lantern, bobbing on the waves, a warm yellow dot in all the grey. A second lantern lights up beside it. Then a third.",
        "And then, one by one, the lanterns go out. One. Two. Three. {D}'s dragon grips the rail. Uncle Andy wakes up. “Are we there?” he says. “Is it sandwich time?”",
        K("The lanterns are going out, detective. Someone is not waiting. Someone is making sure we cannot find the way. Come back for Chapter 7: Snowcap Mystery.")]})]},
{n:7,title:'Snowcap Mystery',reward:6,
 intro:[
  K("Last time: fog, lanterns, and Uncle Andy waking up for sandwiches. You may be wondering how the longship found land in all that fog. It did not. The longship hit land. Gently. Land was very forgiving about it."),
  "The longship bumps into soft, cold snow. Snowcap Isle! It is white all round, and the cold nips at your nose. A mountain rises up at the back, grey and enormous, wearing a hat of ice.",
  "A penguin in a bright red scarf waddles down to meet you. “Welcome to Snowcap,” he says. “I am the keeper. I keep things. I have kept a LOT of things. And I have seen a thing I wish to tell somebody about.”",
  K("Fly to Snowcap Isle (open the Map, then tap Snowcap), and find the bouncing ! by the keeper.")],
 spots:[
  SP(16,11,'stPenguin',{z:'snow',ax:22,ay:54,seen:'The keeper adjusts his scarf. “A dog in a scarf. Mark my words.”',
   look:["“I saw a dog,” says the keeper. “A very small dog, in a scarf. He walked past on four paws, then he stood on two, then he went four again, and he kept counting under his breath. Two, four, six, eight. In STEPS.”",
         K("A dog who counts in steps, detective. There is only one dog on this planet who would be that organised. Follow his tracks.")],
   clue:['scarf','A dog in a scarf','The keeper saw a very small dog in a scarf, counting in steps. He walked towards the mountain.']}),
  SP(14,15,'stPaws',{z:'snow',ax:26,ay:24,seen:'The tracks led uphill.',
   look:["The small dog's tracks wind across the snow, each print a little further than the last. “He counted as he went,” says {D}, “and he left his numbers in the snow.”",
         K("Count with him, detective, and find where he was going.")],btn:'Count in steps',
   puz:{kind:'pat',q:seq=>`The dog counted his steps: ${seq.join(', ')}, ... What number comes next?`,
        r:{kind:'pat2',q:seq=>`The dog counted his steps: ${seq.join(', ')}, ... The gaps grow. What comes next?`}},
   clue:['tracks','He counted in steps','The tiny dog counted in steps all the way up the white path towards the mountain.'],
   win:["Yes! That is exactly where he was headed. The tracks lead on, up the white path. Halfway up there is a flat ledge. Find the bouncing !."]}),
  SP(26,9,'stIceDoor',{z:'snow',ax:36,ay:86,glow:true,
   look:["The small neat footprints go across the ledge, crisp in the snow, all the way to the rock wall. And there they stop.",
         "In the rock wall is a door. A big one. A door nobody built. It is the colour of ice. It has no handle, no lock and no keyhole. In the middle of the door is a small, round, warm, orange dent, exactly the size of a stone."],
   clue:['icedoor','A door nobody built','The footprints stop at a door made of ice, with a warm orange dent the size of a stone in the middle.'],
   end:[K("Footprints that stop at a door nobody built. I have told this story three hundred times. Nobody has ever opened this door. Come back for Chapter 8: Crumpet Confesses (Nearly).")]})]},
{n:8,title:'Crumpet Confesses (Nearly)',reward:6,
 intro:[
  K("Last time: a door nobody built, and a dent the size of a stone. Detectives do not like doors. Doors are for people who are going somewhere. Detectives are going nowhere in particular, but VERY thoroughly."),
  K("{D} still has the warm stone found in the cellar. Find the bouncing ! on the ledge outside the ice door on Snowcap Isle. Somebody else has got there first.")],
 spots:[
  CRISS(21,10,{z:'snow',seen:'Auntie Crissie writes in her notebook, very fast.',
   look:["On the ledge, a woman with black hair is lying flat on her tummy in the snow, with a very large magnifying glass and her nose an inch from the ground. “Shh,” she says, without looking up. “Do not tread on the evidence.”",
         K("That is Auntie Crissie, Uncle Andy's partner. She is a brilliant scientist of dragon biology, the best Crumpet fur-carer on any island, and the most unconventional detective alive. For three years she has been hunting a criminal mastermind called Tepmurc. She has never caught him. Nobody even knows who he is. Uncle Andy helps her enormously. (Uncle Andy's help is extremely good.)"),
         "“Footprints,” she whispers. “Small and neat, and they stop at a door. Tepmurc has been here. Help me count them before Uncle Andy rubs them out. He means well. He rubs everything out.”"],btn:'Count the footprints',
   puz:{kind:'sub',e:['🔍','🐾'],q:(n,k)=>`Auntie Crissie found ${n} footprints in the snow. Uncle Andy rubbed out ${k} of them, to be helpful. How many footprints are left?`,
        r:{kind:'mul',q:(a,b)=>`Tepmurc's footprints go in ${a} rows with ${b} prints in each row. How many footprints is that?`}},
   clue:['crissie','Auntie Crissie is on the case','Auntie Crissie is hunting a criminal mastermind called Tepmurc. His small, neat footprints stop at the ice door.'],
   win:["“Thank you, detective,” says Auntie Crissie, writing it down. She frowns at the ice door. “Tepmurc could be behind that door. So I shall wait out here, and take notes, and certainly not go in.” Uncle Andy appears from nowhere, very casually. “Come and look at this snowman,” he says, steering her away by the elbow. “It is a REALLY good snowman.” Find the bouncing ! at the ice door."]}),
  SP(24,8,'stIceDoor',{z:'snow',ax:36,ay:86,glow:true,seen:'The ice door stands open.',
   look:["{D} pushes the warm stone from the cellar into the dent. It fits. The ice door gives a soft sigh, and swings open. Behind it is a long, round cave, glittering with frost. A lantern glows at the far end.",
         "And in front of the lantern, wrapped in his scarf, with his red bow slightly crooked, sits Crumpet. He is holding a tiny teacup. He does not look surprised. He looks like a dog who has been expecting you for some time."],
   clue:['inside','The ice door opens','The warm stone from the cellar fits the dent in the ice door, and the door swings open onto a glittering cave.']}),
  CRUMP(28,8,{z:'snow',
   look:["“I knew you would come,” says Crumpet. “You are too good at this. Before you say anything, I will tell you what happened. I will say it once. Let me tell you who said what.”",
         "Crumpet says: ‘The bird said the cellar was open. Uncle Andy said it was shut. And the penguin only talks about stones.’ Then he adds: ‘The cellar WAS open, and I know who told the truth.’",
         K("A logic puzzle, from the suspect himself. Be careful, detective. Read it twice.")],btn:'Work it out',
   puz:{kind:'pick',q:'Crumpet says: the bird said the cellar was open, Uncle Andy said it was shut, and the penguin only talks about stones. The cellar was in fact open. Who told the truth about the cellar?',opts:['The bird','Uncle Andy','The penguin'],ans:'The bird',
        r:{kind:'pick',q:'You know the cheese is gone and that Crumpet took it. Three suspects each say a sentence. A: “Crumpet took the cheese.” B: “Crumpet took the cheese, or the cheese is still in the cellar.” C: “The cheese is still in the cellar.” Which sentence is false?',opts:['A','B','C'],ans:'C'}},
   clue:['truth','The bird told the truth','Crumpet says he took things, but only to keep them safe. The bird told the truth about the cellar.'],
   end:["Yes! The bird told the truth. Crumpet nods slowly. “I did take them. All of them. The cheese, the biscuits, the teaspoon, the stones. I took them so that nobody else would.”",
        "Uncle Andy faints, softly, into a snowdrift. “He is so BRAVE,” he mumbles, “and so SMALL.” Knut: “Uncle Andy faints from cuteness. It is not a medical condition. It is a way of life.”",
        "Crumpet says: “The stones are not stolen. They are pieces of the Ember Crown. It was hidden here, long ago, to keep the mountain asleep. Somebody has been waking it up, one piece at a time. I have been collecting them, so nobody can use them.” He takes a long breath. “It is already waking.”",
        "The floor of the cave gives a soft, deep hum. A snowflake falls from the ceiling and lands on {D}'s nose. Somewhere under the ice, something very big has turned over in its sleep.",
        K("Crumpet is not the thief, detective. He is the guard. And the thing he is guarding the world from has just rolled over. Come back for Chapter 9: Five Stones and a Problem.")]})]},
{n:9,title:'Five Stones and a Problem',reward:8,
 intro:[
  K("Last time: Crumpet confessed (nearly), the mountain hummed, and Uncle Andy fainted into a snowdrift. He has now recovered, and says it was ‘a brief rest’."),
  "Crumpet spreads his map on the ice. “Five stones,” he says, tapping them. “One is still missing, and it is the most important one. The sixth stone. The key stone. Whoever has the sixth stone can open the mountain.”",
  "He looks at {D}. His ears droop. “I need a detective,” he says, very quietly. “I did not want to ask. I am a mastermind, I am not supposed to need people. But I need you.”",
  K("A mastermind who asks for help. That is the bravest sort. Start with Crumpet on Snowcap Isle. The hunt for the sixth stone will take you home to Ru.")],
 spots:[
  CRUMP(28,8,{z:'snow',seen:'Crumpet polishes the five stones, one by one.',
   look:["First the five stones. Crumpet lays them on the ice. Each one is a different size. He has written a number on each, and he must add them to find the key number.",
         K("Add them up first, detective. The key will only light if you know the total.")],btn:'Add the stones',
   puz:{kind:'add',e:['🟠','🟠'],q:(a,b)=>`Crumpet has two stones marked ${a} and ${b}. He adds them together to make a key number. What is the key number?`,
        r:{kind:'two',q:(a,b,c)=>`The stones are marked ${a}, ${b}, and the key number is their total, take away ${c}. What is the key number?`}},
   clue:['five','Five stones found','Crumpet has five of the six stones of the Ember Crown, and the key number to match them.'],
   win:["The five stones glow, one after the other. A fifth hum, and a gap where the sixth should go. Crumpet taps the map. “The last stone is hidden in plain sight,” he says. “Somewhere very ordinary. Somewhere with tea.”","Fly home to Ru (open the Map and tap Home) and find the bouncing ! by Daddy."]}),
  DADDY(19,11,{seen:'Daddy is making tea and worrying, both at once.',
   look:["Back on Ru, the whole family is waiting with flasks of tea and a very worried expression. “We have been looking EVERYWHERE,” says Daddy. “Have you seen a stone? It is quite small. It hums.”",
         K("Daddy, you are holding the tea caddy. The tea caddy is humming. I will say no more.")],
   clue:['daddy2','Daddy is holding a humming caddy','Daddy has been carrying the tea caddy for days. He did not notice that it hums.']}),
  CRISS(20,13,{seen:'Auntie Crissie is dusting the garden wall for fingerprints.',
   look:["Auntie Crissie has flown in too, with a little brush and a very serious face. She is dusting the garden wall. “Tepmurc was here,” she says. “Look. A single fluffy cream hair, on the tea caddy. Dragon? No. Cloud? No. A fluffy DISGUISE. Hm.” Uncle Andy: “It is probably from a cushion.” Auntie Crissie: “Nobody has a cushion that fluffy.” (Uncle Andy has a LOT of cushions. He does not say so.)",
         K("A fluffy cream hair, and a scientist who is an expert on fluff. Count her samples, detective, before Uncle Andy tidies them away.")],btn:'Count the hairs',
   puz:{kind:'add',e:['🔍','🧶'],q:(a,b)=>`Auntie Crissie collects ${a} fluffy hairs from the caddy and ${b} more from the teapot. How many fluffy hairs does she have?`,
        r:{kind:'two',q:(a,b,c)=>`Auntie Crissie has ${a} hairs from the caddy and ${b} from the teapot, but Uncle Andy ‘tidies away’ ${c}. How many are left?`}},
   clue:['fluff','A fluffy cream hair','A single fluffy cream hair was found on the tea caddy. Auntie Crissie says it belongs to Tepmurc. Uncle Andy says it is from a cushion.'],
   win:["“Every one of them pure Tepmurc,” whispers Auntie Crissie, sealing them in a tiny envelope. “One more clue, and I shall have him.” Uncle Andy takes the envelope, ‘to keep it safe’, and puts it in his pocket, next to a biscuit. Find the bouncing !."]}),
  SP(22,13,'stCaddy',{ax:22,ay:44,glow:true,
   look:["The tea caddy sits on the wall, humming gently. Mummy holds her breath, because the lid is stuck. It is a round lid. She goes pale. Uncle Andy holds the caddy with both hands, and says “I will open it, because I am brave, and the lid is not a handle.” (It is a lid.)",
         K("Count the tea bags, detective, and tell me how many are left.")],btn:'Count the tea bags',
   puz:{kind:'sub',e:['🫖','🍵'],q:(n,k)=>`There were ${n} tea bags in the caddy. Daddy made ${k} cups of tea while he was worrying. How many tea bags are left?`,
        r:{kind:'mul',q:(a,b)=>`Daddy makes ${a} pots of tea, and each pot uses ${b} tea bags. How many tea bags is that?`}},
   clue:['caddy','The caddy is humming','The tea caddy is humming. It has been humming for days. Daddy did not notice because he was busy worrying.'],
   win:["Inside the tea caddy, under a cloud of tea bags and one very surprised biscuit, lies a stone. A warm, humming orange stone. The sixth. The key stone. It has been in Daddy's tea caddy the whole time. Find the bouncing !."]}),
  SP(18,13,'stRing',{ax:30,ay:46,glow:true,
   look:["On the garden table, {D} lays out the six stones in a ring. They glow, one after the other.",
         K("Hidden in plain sight, behind the most boring object in the kitchen. Brilliant. Now count them, detective.")],btn:'Put the stones in a ring',
   puz:{kind:'pick',q:'Crumpet has five stones in his pocket and one more is in the tea caddy. How many stones is that altogether?',opts:['6','5','7'],ans:'6',
        r:{kind:'pick',q:'Crumpet has five stones in his pocket and one in the caddy. How many stones is that, and how many more are needed to make a ring of eight points?',opts:['6, and 2 more','5, and 3 more','7, and 1 more'],ans:'6, and 2 more'}},
   clue:['sixth','The sixth stone','The sixth stone, the key stone, was hidden in Daddy\'s tea caddy the whole time.'],
   end:["Six! Six stones, glowing, humming, all together on the table. For a moment, nobody says a word. Millie the cat watches from the wall, very still.",
        "The stones begin to slide together. They click, one after the other, like the pieces of a puzzle. They make a ring. And then the ring grows a pointed top, and a handle, and the whole thing becomes a key in the shape of a crown.",
        "The crown-key lifts off the table by itself and hovers in the air. It hums, a deep and golden note, and the sea outside turns white.",
        K("The crown-key has woken up, and the sea has noticed. Detective, this is the point where a sensible narrator would go and lie down. Come back for Chapter 10: The Mountain Opens One Eye.")]})]},
{n:10,title:'The Mountain Opens One Eye',reward:10,
 intro:[
  K("Last time: six stones, one crown-key, and a white sea. I have been telling this story for forty years, and I have never once told it to the end. I have a feeling that today may be different."),
  "The crown-key floats off across the sea, humming. Everybody follows: {D}, Crumpet, Uncle Andy, Daddy (who is holding the tea caddy), Mummy (who is holding Daddy), Auntie Crissie (who is following a trail of her own, three paces behind, with a magnifying glass), and Millie (who is not holding anyone, because she is a cat).",
  K("Fly to Snowcap Isle (open the Map, then tap Snowcap). The ice door is open, and the crown-key has drifted inside.")],
 spots:[
  SP(24,10,'stTable',{z:'snow',ax:40,ay:46,seen:'A long table of snowy plates, and cheese on every one.',
   look:["In the glittering cave, the crown-key settles into a hollow in the ice, and the whole mountain lights up from the inside, like a lantern. There is a long, low sound, like a very big yawn.",
         K("Before anything wakes, there is one last thing to do, detective. A long journey needs a feast. Crumpet has laid out the table. Count the plates.")],btn:'Lay the table',
   puz:{kind:'grp',perRow:4,e:['🍽️'],q:(r,c)=>`Crumpet lays out ${r} rows of plates for the feast, with ${c} plates in each row. How many plates is that?`,
        r:{kind:'mul',q:(a,b)=>`Crumpet lays out ${a} rows of plates for the feast, with ${b} plates in each row. How many plates is that?`}},
   clue:['feast','A feast for friends','Crumpet laid a feast for everyone, even the people who thought he was a thief.'],
   win:["A long table of snowy plates, cheese on every one. (The cheese from the cellar! It has been here the whole time, kept cold and safe.) Everyone sits. Crumpet pours very small cups of tea.","“I owe you all an apology,” he says. “And a teaspoon.” Uncle Andy is crying quietly into a napkin. “He is SO small,” he whispers, “and SO polite.” Find the bouncing !."]}),
  CRISS(20,11,{z:'snow',seen:'Auntie Crissie sits beside Crumpet and strokes his ears, deep in thought.',
   look:["Auntie Crissie arrives last, covered in snow, with her notebook open. “I followed Tepmurc's trail all the way here,” she says. “It ends at this table. Which is a table. I shall have to think about that.” She sits down next to Crumpet and absent-mindedly strokes his ears. “What lovely fur. So fluffy. It reminds me of someone.” Crumpet drinks his tea. Uncle Andy drops a plate.",
         K("A scientist, a detective, and a clue sitting on her lap, drinking tea. I shall say nothing. Nobody ever listens to me, which is how I like it. Detective, she has brought a cake. Count the slices.")],btn:'Share out the cake',
   puz:{kind:'sub',e:['🍰'],q:(n,k)=>`Auntie Crissie brought ${n} slices of cake to the feast. Uncle Andy ate ${k} before she sat down. How many slices are left?`,
        r:{kind:'mul',q:(a,b)=>`Auntie Crissie cut ${a} cakes, and each cake makes ${b} slices. How many slices is that?`}},
   clue:['latecomer','A late guest at the feast','Auntie Crissie followed Tepmurc\'s trail to the feast table, sat down next to Crumpet and did not notice a thing.'],
   win:["“Thank you,” says Auntie Crissie. “Right. Tepmurc. Where would a master criminal go next?” She looks around the table. Everybody looks at their plates. Uncle Andy whistles. Find the bouncing !."]}),
  SP(21,11,'stIceDoor',{z:'snow',ax:36,ay:86,
   look:["The yawn comes again, longer and deeper. The ice on the far wall begins to glow blue, then silver, then a deep, soft gold. The floor trembles. The plates rattle. Millie leaves the room with great dignity.",
         K("Something is waking, detective. Quickly: how many of us are at the table?")],btn:'Count the guests',
   puz:{kind:'add',e:['🐕','🧑'],q:(a,b)=>`At the feast there are ${a} children and animals, and ${b} grown-ups. How many guests are at the table altogether?`,
        r:{kind:'two',q:(a,b,c)=>`There are ${a} guests at the feast, and ${b} more arrive, but ${c} leave in a hurry to find a cat. How many are at the table now?`}},
   clue:['wake','The mountain is awake','The ice glows gold. The crown-key hums. Something very big is about to open its eyes.'],
   win:["The ice wall cracks, softly, from top to bottom. Everyone stops eating. Nobody moves. Find the bouncing !."]}),
  SP(26,7,'stEye',{z:'snow',ax:42,ay:70,glow:true,
   look:["A huge, sleepy, icy-blue eye opens, high up in the ice. It is as big as a longship. It is as old as the mountain. It blinks, once, slowly.",
         "And a voice, deep as a drum, booms through the cave."],
   clue:['eye','The mountain opened one eye','An icy-blue eye as big as a longship opened in the mountain, and a voice boomed out.'],
   end:["“WHO,” says the voice, “HAS WOKEN ME?”",
        K("To be continued. Probably. Knut needs a lie-down. (Detective: you have solved the caper. Chapter 11 is the beginning of the Ember Crown quest, and it is a big one. It will come in a coming update.)")]})]});
