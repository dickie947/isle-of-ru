/* ===== Stretch maths (5a, v2.5.0): negatives on a number line, with a start routine =====
   Why: Ruan's teacher asked for negatives, BIDMAS and fractions. He can do the maths but freezes at the start, so every
   question teaches the same three prompts: "Read it. Name the type. Do one small step."
   Rules: optional, never timed, never gated by scores, wrong answers cost nothing, a blank is never an option
   (Show me the first step and Park it are always there). The support fades as he gets used to it.
   Ruan only by default (Grown-ups can switch it on for anyone). */
const sgn=n=>n<0?'−'+(-n):String(n);
const ST_TYPES={
  read:{name:'Reading the number line',first:'Find 0 on the line. Count the steps to the marker. Right of 0 is positive, left of 0 is negative.'},
  cold:{name:'Which is bigger or colder',first:'Find both numbers on the line. The one further right is bigger. The one further left is colder.'},
  across:{name:'Taking away past zero',first:'Start on the first number. Hop left to take away. Keep hopping past 0.'},
  up:{name:'Adding from below zero',first:'Start on the negative number. Hop right to add. You will cross 0.'},
  subneg:{name:'Taking away a negative',first:'Taking away a negative turns around. It is the same as adding. Start on the first number and hop right.'},
  addneg:{name:'Adding a negative',first:'Adding a negative is the same as taking away. Start on the first number and hop left.'},
  mulneg:{name:'Multiplying with negatives',first:'Look at the signs first. Different signs make a negative answer. The same signs make a positive answer. Then multiply the numbers.'},
  sqneg:{name:'Squaring a negative',first:'Squared means times itself. Write it out, for example (−5) × (−5). Two negatives multiply to a positive.'},
  mixneg:{name:'Longer negative sums',first:'Go one step at a time, left to right. Picture the number line and say the answer after each step.'},
  bidm1:{name:'Times before adding',first:'Find the times. Do it first and write the answer. Then add or take away.'},
  bidm2:{name:'Brackets first',first:'Find the brackets. Work out what is inside them first. Then do the rest.'},
  bidm3:{name:'BIDMAS with negatives',first:'Use the checklist: brackets, then times, then add and take away from left to right. Keep the minus signs with their numbers.'},
  fread:{name:'Fractions on a line',first:'Count how many equal parts there are in each whole. That is the bottom number. Count the parts along to the dragon. That is the top number.'},
  feq:{name:'Equal fractions',first:'Look at the bottom numbers. What did you multiply by to get from one to the other? Do the same to the top number.'},
  fadd:{name:'Adding and taking away fractions',first:'The bottom numbers match, so they stay the same. Only the top numbers add or take away.'},
  fdiff:{name:'Fractions with different bottoms',first:'Make the bottom numbers match first. Change the smaller bottom number into the bigger one, and do the same to its top number. Then add or take away the tops.'}};
const ST_FRAC=['fread','feq','fadd','fdiff'];
const ST_RUNGS=[['read','cold'],['across','up'],['subneg','addneg'],['mulneg','sqneg'],['mixneg'],['bidm1'],['bidm2'],['bidm3'],['fread'],['feq'],['fadd'],['fdiff']];   /* N1 to N5, B1 to B3 (6a, v2.8.0), F2 to F5 (7a, v2.10.0) */
const ST_TOPIC={negatives:[0,1,2,3,4],bidmas:[5,6,7],fractions:[8,9,10,11]};   /* "This week at school": that topic's rungs open at once and lead the mix */
const ST_TOPIC_NAMES={negatives:'Negative numbers',bidmas:'BIDMAS',fractions:'Fractions'};
const ST_UNLOCK_AFTER=6;     /* a rung joins the mix after 6 tries on the one before, whatever the score */
const ST_EMBER_CAP=3;        /* embers a day for trying stretch questions */

const Stretch=(function(){
  const rr=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const st=()=>{const s=S.stretch=S.stretch||{};s.n=s.n||{done:0,ok1:0,first:0,park:0,tyOk:0,tyMiss:0,same:0};s.att=s.att||[0,0,0];while(s.att.length<ST_RUNGS.length)s.att.push(0);s.log=s.log||[];s.skips=s.skips||0;return s};
  function enabled(){ if(!S||!S.dragon)return false; if(S.settings&&typeof S.settings.stretch==='boolean')return S.settings.stretch;
    return /^ruan$/i.test(((S.hero&&S.hero.name)||'').trim()); }
  function rungsOpen(){const a=st().att;let n=1;while(n<ST_RUNGS.length&&a[n-1]>=ST_UNLOCK_AFTER)n++;return n}
  const topicRungs=()=>ST_TOPIC[(S.settings&&S.settings.weekTopic)||'']||[];
  function openRungList(){const n=rungsOpen(),set=new Set();for(let r=0;r<n;r++)set.add(r);topicRungs().forEach(r=>set.add(r));return [...set].sort((x,y)=>x-y)}
  function typesOpen(){let t=[];openRungList().forEach(r=>{t=t.concat(ST_RUNGS[r])});return t}
  function support(){const d=st().n.done;return d<6?0:d<16?1:2}      /* 0 full, 1 small tab, 2 on request */

  /* ---------- questions ---------- */
  function uniq3(ans,wrongs){const out=[ans];for(const w of wrongs){if(out.length>=3)break;if(!out.includes(w)&&Math.abs(w)<=30)out.push(w)}let k=1;while(out.length<3){const w=ans+(k%2?k:-k);if(!out.includes(w))out.push(w);k++}return shuffle(out)}
  function uniqN(ans,wrongs,span){const out=[ans];for(const w of wrongs){if(out.length>=3)break;if(Number.isFinite(w)&&!out.includes(w))out.push(w)}let k=1;while(out.length<3){const w=ans+(k%2?k:-k)*(span||1);if(!out.includes(w))out.push(w);k++}return shuffle(out)}
  function makeNoLine(type){
    let text,ans,wr,expl;
    if(type==='mulneg'){
      if(Math.random()<.5){const a=rr(2,9),b=rr(3,9),flip=Math.random()<.5;ans=-a*b;text=flip?`${a} × (${sgn(-b)}) = ?`:`(${sgn(-a)}) × ${b} = ?`;wr=[a*b,-(a+b),ans-a];expl=`One positive and one negative number: the answer is negative. ${a} × ${b} = ${a*b}, so the answer is ${sgn(ans)}.`}
      else{const a=rr(3,14),b=rr(3,9);ans=a*b;text=`(${sgn(-a)}) × (${sgn(-b)}) = ?`;wr=[-a*b,a+b,-(a+b)];expl=`Two negatives multiply to a positive. ${a} × ${b} = ${a*b}, so the answer is ${ans}.`}}
    else if(type==='sqneg'){const n=rr(2,14);ans=n*n;text=`(${sgn(-n)})² = ?`;wr=[-n*n,-2*n,2*n];expl=`(${sgn(-n)})² means ${sgn(-n)} × ${sgn(-n)}. Two negatives make a positive, so it is ${ans}, not ${sgn(-n*n)}.`}
    else if(type==='mixneg'){const f=rr(0,2),a=rr(2,9),b=rr(2,9),c=rr(2,9);
      if(f===0){const cc=rr(a+b+1,a+b+12);ans=-a-b+cc;text=`(${sgn(-a)}) − ${b} + ${cc} = ?`;wr=[-a+b+cc,a+b-cc,-a-b-cc];expl=`Left to right: ${sgn(-a)} − ${b} = ${sgn(-a-b)}. Then ${sgn(-a-b)} + ${cc} = ${sgn(ans)}.`}
      else if(f===1){const aa=rr(3,9);ans=aa-b-c;if(ans>=0){return makeNoLine('mixneg')}text=`${aa} − ${b} − ${c} = ?`;wr=[aa-b+c,b+c-aa,aa+b-c];expl=`Left to right: ${aa} − ${b} = ${sgn(aa-b)}. Then ${sgn(aa-b)} − ${c} = ${sgn(ans)}.`}
      else{ans=-a+b+c;text=`(${sgn(-a)}) − (${sgn(-b)}) + ${c} = ?`;wr=[-a-b+c,a+b+c,-a+b-c];expl=`Taking away ${sgn(-b)} is the same as adding ${b}. ${sgn(-a)} + ${b} = ${sgn(-a+b)}. Then add ${c}: ${sgn(ans)}.`}}
    else if(type==='bidm1'){const T=[2,3,4,5,10],b=pick(T),c=pick(T),bc=b*c,f=rr(0,2),a=rr(2,12);
      if(f===0){ans=a+bc;text=`${a} + ${b} × ${c} = ?`;wr=[(a+b)*c,ans+b,ans-c];expl=`Times comes before adding. ${b} × ${c} = ${bc}. Then ${a} + ${bc} = ${ans}.`}
      else if(f===1){const aa=bc+rr(1,9);ans=aa-bc;text=`${aa} − ${b} × ${c} = ?`;wr=[(aa-b)*c,ans+b,ans-c];expl=`Times comes before taking away. ${b} × ${c} = ${bc}. Then ${aa} − ${bc} = ${ans}.`}
      else{ans=bc+a;text=`${b} × ${c} + ${a} = ?`;wr=[b*(c+a),ans+b,ans-c];expl=`Do the times first: ${b} × ${c} = ${bc}. Then add ${a}: ${ans}.`}}
    else if(type==='bidm2'){const T=[2,3,4,5,10],c=pick(T),a=rr(2,9),b=rr(2,9);
      if(Math.random()<.5){ans=(a+b)*c;text=`(${a} + ${b}) × ${c} = ?`;wr=[a+b*c,ans+c,ans-c];expl=`Brackets first: ${a} + ${b} = ${a+b}. Then ${a+b} × ${c} = ${ans}.`}
      else{const aa=a+b;ans=c*(aa-b);text=`${c} × (${aa} − ${b}) = ?`;wr=[c*aa-b,ans+c,ans-c];expl=`Brackets first: ${aa} − ${b} = ${aa-b}. Then ${c} × ${aa-b} = ${ans}.`}}
    else{const a=rr(2,9),b=rr(2,9),c=rr(2,5),d=rr(1,9);
      if(Math.random()<.6){ans=-a+b*c-d;text=`(${sgn(-a)}) + ${b} × ${c} − ${d} = ?`;wr=[(-a+b)*c-d,-a+b*c+d,a+b*c-d];expl=`Times first: ${b} × ${c} = ${b*c}. Then left to right: ${sgn(-a)} + ${b*c} = ${sgn(-a+b*c)}, and ${sgn(-a+b*c)} − ${d} = ${sgn(ans)}.`}
      else{const bb=a+rr(1,6);ans=(bb-a)*c;text=`(${sgn(-a)} + ${bb}) × ${c} = ?`;wr=[-a+bb*c,-(bb-a)*c,(bb+a)*c];expl=`Brackets first: ${sgn(-a)} + ${bb} = ${bb-a}. Then ${bb-a} × ${c} = ${ans}.`}}
    const q={text,ans,ch:uniqN(ans,wr,rr(1,2)),line:null,demo:[],expl};q.t=type;q.rung=ST_RUNGS.findIndex(r=>r.includes(type));return q}
  function make(type){
    if(ST_FRAC.includes(type))return makeFrac(type);
    if(ST_TYPES[type]&&!['read','cold','across','up','subneg','addneg'].includes(type))return makeNoLine(type);
    let q;
    if(type==='read'){let p;do{p=rr(-9,9)}while(p===0);
      q={text:'Which number is the dragon standing on?',ans:p,ch:uniq3(p,[-p,p+1,p-1]),line:{lo:-10,hi:10,pos:p,hops:[],marks:[],lock:true},demo:[],expl:`The dragon is on ${sgn(p)}. ${p<0?'Left of 0 is negative.':'Right of 0 is positive.'}`};}
    else if(type==='cold'){let a,b;do{a=rr(-9,6);b=rr(-9,6)}while(a===b||(a>=0&&b>=0));const colder=Math.random()<.6;const ans=colder?Math.min(a,b):Math.max(a,b);
      q={text:`Which is ${colder?'colder':'warmer'}: ${sgn(a)}° or ${sgn(b)}°?`,ans,ch:shuffle([a,b]),deg:true,line:{lo:-10,hi:10,pos:null,hops:[],marks:[],lock:false},demo:[],showMarks:[a,b],expl:`${sgn(ans)} is further ${colder?'left':'right'}, so it is ${colder?'colder':'warmer'}.`};}
    else if(type==='across'){const a=rr(1,8),b=rr(a+1,Math.min(a+9,14)),ans=a-b;
      q={text:`${a} − ${b} = ?`,ans,ch:uniq3(ans,[b-a,ans+1,ans-1]),line:{lo:Math.min(ans,0)-1,hi:Math.max(a,0)+1,pos:a,hops:[],marks:[]},demo:[[a,0],[0,ans]],expl:`Hop left ${b} from ${a}. You pass 0 and land on ${sgn(ans)}.`};}
    else if(type==='up'){const a=-rr(1,8),ans=rr(1,9),b=ans-a;
      q={text:`${sgn(a)} + ${b} = ?`,ans,ch:uniq3(ans,[-ans,ans+1,ans-1]),line:{lo:a-1,hi:ans+1,pos:a,hops:[],marks:[]},demo:[[a,0],[0,ans]],expl:`Hop right ${b} from ${sgn(a)}. You pass 0 and land on ${ans}.`};}
    else if(type==='subneg'){let a=Math.random()<.35?-rr(1,8):rr(1,9);const k=rr(1,9),ans=a+k;
      q={text:`${sgn(a)} − (${sgn(-k)}) = ?`,ans,ch:uniq3(ans,[a-k,-ans,ans+1]),line:{lo:Math.min(a,ans,0)-1,hi:Math.max(a,ans,0)+1,pos:a,hops:[],marks:[]},demo:[[a,ans]],expl:`Taking away ${sgn(-k)} turns around into adding ${k}. ${sgn(a)} + ${k} = ${sgn(ans)}.`};}
    else{const a=rr(1,9),k=rr(1,9),ans=a-k;
      q={text:`${a} + (${sgn(-k)}) = ?`,ans,ch:uniq3(ans,[a+k,-ans,ans+1]),line:{lo:Math.min(a,ans,0)-1,hi:Math.max(a,ans,0)+1,pos:a,hops:[],marks:[]},demo:[[a,ans]],expl:`Adding ${sgn(-k)} is the same as taking away ${k}. ${a} − ${k} = ${sgn(ans)}.`};}
    q.t=type;q.rung=ST_RUNGS.findIndex(r=>r.includes(type));q.line.start=q.line.pos;
    if(q.line.hi-q.line.lo>24)q.line.lo=q.line.hi-24;
    return q;}
  /* ---------- fractions (7a): the answer is always a whole number (a top number), so the same buttons and checks work ---------- */
  const stFr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const stStrip=(total,cls)=>`<span class="fstrip">${Array.from({length:total},(_,i)=>`<i class="${cls(i)||''}"></i>`).join('')}</span>`;
  function threeNums(ans,wrongs,min){const out=[ans];for(const w of wrongs){if(out.length>=3)break;if(Number.isInteger(w)&&w>=(min||0)&&w!==ans&&!out.includes(w))out.push(w)}let k=1;while(out.length<3){for(const w of [ans+k,ans-k]){if(out.length<3&&w>=(min||0)&&!out.includes(w))out.push(w)}k++}return shuffle(out)}
  function makeFrac(type){
    let text,ans,wr,expl,fline=null,lab=null;
    if(type==='fread'){const d=pick([2,3,4,5,6,8,10]),max=Math.random()<.35?2:1;let n;do{n=rr(1,max*d)}while(n%d===0&&Math.random()<.9);
      ans=n;fline={d,max,pos:n};lab={};text=`The dragon is on the line. What fraction is it?`;
      wr=[n+1,n-1,d,max*d-n,d-n];expl=max===1?`Each part is ${stFr(1,d)}. The dragon is ${n} parts along, so it is on ${stFr(n,d)}.`:`Each whole is cut into ${d} parts, so each part is ${stFr(1,d)}. The dragon is ${n} parts along, so it is on ${stFr(n,d)}.`;
      const ch=threeNums(ans,wr,1);lab={};ch.forEach(c=>lab[c]=stFr(c,d));
      return {text,ans,ch,line:null,fline,lab,demo:[],expl,t:type,rung:ST_RUNGS.findIndex(r=>r.includes(type))}}
    if(type==='feq'){const b=pick([2,3,4,5]),k=rr(2,4),a=rr(1,b-1),c=b*k;ans=a*k;
      text=`${stFr(a,b)} = ${stFr('?',c)}<div class="fstrips">${stStrip(b,i=>i<a?'a':'')}${stStrip(c,()=> '')}</div>`;
      wr=[a+k,a*b,ans+1,ans-1,c-a];expl=`The bottom number went from ${b} to ${c}. That is × ${k}. Do the same to the top: ${a} × ${k} = ${ans}. So ${stFr(a,b)} = ${stFr(ans,c)}.`;
      return {text,ans,ch:threeNums(ans,wr,1),line:null,demo:[],expl,t:type,rung:ST_RUNGS.findIndex(r=>r.includes(type))}}
    if(type==='fadd'){const d=pick([3,4,5,6,7,8,9,10,12]),sub_=Math.random()<.4;let a,b;
      if(sub_){a=rr(2,d);b=rr(1,a-1);ans=a-b;text=`${stFr(a,d)} − ${stFr(b,d)} = ${stFr('?',d)}<div class="fstrips">${stStrip(d,i=>i<a-b?'a':i<a?'x':'')}</div>`;wr=[a+b,ans+1,ans-1,a,b];
        expl=`The bottom numbers are the same, so the bottom stays ${d}. Take away the tops: ${a} − ${b} = ${ans}. So the answer is ${stFr(ans,d)}.`}
      else{a=rr(1,d-1);b=rr(1,d-a);ans=a+b;text=`${stFr(a,d)} + ${stFr(b,d)} = ${stFr('?',d)}<div class="fstrips">${stStrip(d,i=>i<a?'a':i<a+b?'b':'')}</div>`;wr=[a*b,ans+1,ans-1,d,Math.abs(a-b)];
        expl=`The bottom numbers are the same, so the bottom stays ${d}. Add the tops: ${a} + ${b} = ${ans}. So the answer is ${stFr(ans,d)}.`}
      return {text,ans,ch:threeNums(ans,wr,1),line:null,demo:[],expl,t:type,rung:ST_RUNGS.findIndex(r=>r.includes(type))}}
    /* fdiff */
    const pr=pick([[2,4],[4,2],[3,6],[6,3],[5,10],[10,5],[2,8],[8,2],[4,8],[8,4]]),[b,d]=pr,D=Math.max(b,d),mb=D/b,md=D/d,sub_=Math.random()<.35;
    let a,c;
    if(sub_){do{a=rr(1,b-1);c=rr(1,d-1)}while(a*mb<=c*md);ans=a*mb-c*md;
      text=`${stFr(a,b)} − ${stFr(c,d)} = ${stFr('?',D)}<div class="fstrips">${stStrip(b,i=>i<a?'a':'')}${stStrip(d,i=>i<c?'x':'')}</div>`;
      wr=[a-c,a*mb+c*md,ans+1,ans-1,a*mb];expl=`Make the bottoms match: both become ${D}. ${stFr(a,b)} = ${stFr(a*mb,D)} and ${stFr(c,d)} = ${stFr(c*md,D)}. Take away the tops: ${a*mb} − ${c*md} = ${ans}. So the answer is ${stFr(ans,D)}.`}
    else{do{a=rr(1,b-1);c=rr(1,d-1)}while(a*mb+c*md>D);ans=a*mb+c*md;
      text=`${stFr(a,b)} + ${stFr(c,d)} = ${stFr('?',D)}<div class="fstrips">${stStrip(b,i=>i<a?'a':'')}${stStrip(d,i=>i<c?'b':'')}</div>`;
      wr=[a+c,a*mb*c*md,ans+1,ans-1,a*mb];expl=`Make the bottoms match: both become ${D}. ${stFr(a,b)} = ${stFr(a*mb,D)} and ${stFr(c,d)} = ${stFr(c*md,D)}. Add the tops: ${a*mb} + ${c*md} = ${ans}. So the answer is ${stFr(ans,D)}.`}
    return {text,ans,ch:threeNums(ans,wr,1),line:null,demo:[],expl,t:type,rung:ST_RUNGS.findIndex(r=>r.includes(type))}}
  function fracLineSVG(q){
    const F=q.fline,W=780,x0=30,Y=150,N=F.d*F.max,X_=i=>x0+i*W/N;
    let o=`<div class="line-wrap"><svg viewBox="0 0 840 230" role="img" aria-label="A number line from 0 to ${F.max} cut into ${F.d} equal parts in each whole"><line x1="${X_(0)}" y1="${Y}" x2="${X_(N)}" y2="${Y}" stroke="var(--ink2)" stroke-width="4" stroke-linecap="round"/>`;
    for(let i=0;i<=N;i++){const whole=i%F.d===0;o+=`<line class="${whole?'nl-ten':'nl-tick'}" x1="${X_(i)}" x2="${X_(i)}" y1="${Y-(whole?24:13)}" y2="${Y+(whole?24:13)}"/>`;if(whole)o+=`<text class="nl-lab ten" x="${X_(i)}" y="${Y+56}">${i/F.d}</text>`}
    const b=(S.dragon&&S.dragon.body)||'#2a9d8f',x=X_(F.pos);
    o+=`<g transform="translate(${x},0)"><path d="M-8 ${Y-26} h16 l-8 11z" fill="${b}"/><circle cx="0" cy="${Y-42}" r="18" fill="${b}"/><circle cx="-6" cy="${Y-45}" r="3" fill="#fff"/><circle cx="6" cy="${Y-45}" r="3" fill="#fff"/><circle cx="-6" cy="${Y-45}" r="1.4" fill="#222"/><circle cx="6" cy="${Y-45}" r="1.4" fill="#222"/></g>`;
    return o+`</svg></div>`}
  let lastType=null;
  function nextType(){const open=rungsOpen(),list=openRungList(),tr=topicRungs();let r;
    if(tr.length&&Math.random()<.65)r=pick(tr);else r=(open>1&&Math.random()<.55)?open-1:pick(list);
    let t,g=0;do{t=pick(ST_RUNGS[r]);g++}while(t===lastType&&g<6);lastType=t;return t}

  /* ---------- the sheet ---------- */
  let X=null;
  function newSt(){return {typed:false,tyRight:null,usedFirst:false,wrong:0,done:false,stuck:false,msg:'',gone:[],anim:false}}
  function open(count,mode){
    if(!enabled())return false;
    X={mode,count,i:0,done:0,queue:[],parks:0,ember:0};
    for(let k=0;k<count;k++)X.queue.push(make(nextType()));
    X.cur=0;X.s=newSt();render();return true}
  const D=()=>esc((S.dragon&&S.dragon.name)||'Your dragon');
  function lineSVG(q,s){
    const L=q.line,span=L.hi-L.lo,step=780/span,Xn=n=>30+(n-L.lo)*step,Y=150;
    let o=`<div class="line-wrap"><svg viewBox="0 0 840 230" role="img" aria-label="Number line from ${sgn(L.lo)} to ${sgn(L.hi)}">`;
    o+=`<line x1="${Xn(L.lo)}" y1="${Y}" x2="${Xn(L.hi)}" y2="${Y}" stroke="var(--ink2)" stroke-width="4" stroke-linecap="round"/>`;
    for(let n=L.lo;n<=L.hi;n++){const z=n===0;o+=`<line class="${z?'nl-ten':'nl-tick'}" x1="${Xn(n)}" x2="${Xn(n)}" y1="${Y-(z?24:12)}" y2="${Y+(z?24:12)}"/><text class="nl-lab${z?' ten':''}" x="${Xn(n)}" y="${Y+(z?56:42)}">${sgn(n)}</text>`}
    if(!L.lock)for(let n=L.lo;n<=L.hi;n++)o+=`<rect class="nl-hit" data-sx="tick" data-n="${n}" x="${Xn(n)-step/2}" y="40" width="${step}" height="170"/>`;
    L.hops.forEach((h,k)=>{const x1=Xn(h.f),x2=Xn(h.t),d=Math.abs(x2-x1),ctl=Y-8-30-d*.45,apex=(Y-8+ctl)/2;
      o+=`<path class="nl-arc" pathLength="1" d="M${x1} ${Y-8} Q${(x1+x2)/2} ${ctl} ${x2} ${Y-8}" style="${s.anim&&k===L.hops.length-1?'':'animation:none;stroke-dashoffset:0'}"/><text class="nl-hoplab" x="${(x1+x2)/2}" y="${apex-8}">${h.t>h.f?'+':'−'}${Math.abs(h.t-h.f)}</text>`});
    (L.marks||[]).forEach(n=>{o+=`<circle cx="${Xn(n)}" cy="${Y-30}" r="12" fill="var(--gold)" stroke="var(--ink2)" stroke-width="2"/>`});
    if(L.pos!=null){const b=(S.dragon&&S.dragon.body)||'#2a9d8f';
      o+=`<g style="transform:translate(${Xn(L.pos)}px,0);transition:transform ${reduceMotion()?0:.45}s ease"><path d="M-8 ${Y-26} h16 l-8 11z" fill="${b}"/><circle cx="0" cy="${Y-42}" r="18" fill="${b}"/><circle cx="-6" cy="${Y-45}" r="3" fill="#fff"/><circle cx="6" cy="${Y-45}" r="3" fill="#fff"/><circle cx="-6" cy="${Y-45}" r="1.4" fill="#222"/><circle cx="6" cy="${Y-45}" r="1.4" fill="#222"/></g>`}
    return o+`</svg></div>`}
  function render(){
    if(!X)return;const q=X.queue[X.cur],s=X.s,sup=support(),full=sup===0,tab=sup===1;
    const open=typesOpen(),chips=shuffle([q.t].concat(shuffle(open.filter(t=>t!==q.t)).slice(0,2)));
    const askType=!s.done&&((full)||(tab&&s.stuck)||(sup===2&&s.stuck));
    const showAns=!full||s.typed||s.usedFirst;
    const banner=`Read it. Name the type. Do one small step.`;
    const supHtml=full?`<div class="sx-banner"><b>${D()}:</b> ${banner}</div>`
      :tab?`<button class="btn btn-ghost btn-sm" data-sx="stuck">${s.stuck?'Hide the start routine':'Start routine'}</button>${s.stuck?`<div class="sx-banner"><b>${D()}:</b> ${banner}</div>`:''}`
      :`<button class="btn btn-ghost btn-sm" data-sx="stuck">${s.stuck?'Hide help':'Stuck? Tap here'}</button>${s.stuck?`<div class="sx-banner"><b>${D()}:</b> ${banner}</div>`:''}`;
    const chipHtml=askType&&!s.typed?`<p class="sx-step"><b>Name the type.</b> What kind of question is this?</p><div class="sx-chips">${chips.map(t=>`<button class="btn" data-sx="type" data-t="${t}">${ST_TYPES[t].name}</button>`).join('')}</div>`:'';
    const note=s.msg?`<div class="sx-msg">${s.msg}</div>`:(s.typed||s.usedFirst?`<div class="sx-msg"><b>One small step:</b> ${ST_TYPES[q.t].first}</div>`:'');
    const ansHtml=showAns&&!s.done?`<div class="sx-ans">${q.ch.map(c=>`<button class="btn btn-big${s.gone.includes(c)?' sx-gone':''}" data-sx="pick" data-v="${c}" ${s.gone.includes(c)?'disabled':''}>${q.lab?q.lab[c]:q.deg?sgn(c)+'°':sgn(c)}</button>`).join('')}</div>`:'';
    const foot=s.done?`<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">${s.usedFirst&&X.mode==='set'?`<button class="btn" data-sx="same">Same again, new numbers</button>`:''}<button class="btn btn-ember btn-big" data-sx="next">${X.cur>=X.queue.length-1?'Finish':'Next'}</button></div>`
      :`<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="btn" data-sx="first">Show me the first step</button><button class="btn btn-ghost" data-sx="park">${X.mode==='puzzle'?'Not today':'Park it'}</button></div>`;
    const prog=X.mode==='set'?`<span class="sx-prog">Question ${Math.min(X.done+1,X.count)} of ${X.count}${X.parks?` · ${X.parks} parked`:''}</span>`:'';
    const line=q.fline?fracLineSVG(q):!q.line?'':q.t==='cold'?lineSVG(Object.assign({},q,{line:Object.assign({},q.line,{marks:(s.typed||s.usedFirst||s.done)?q.showMarks:[]})}),s):lineSVG(q,s);
    openSheet(`<div class="row spread"><h2>${X.mode==='puzzle'?"The dragon's puzzle":'Stretch questions'}</h2><button class="btn btn-ghost btn-sm" data-sx="close">${ic('close',18)} Not now</button></div>
      ${prog}${supHtml}<div class="sx-q" role="heading" aria-level="3">${q.text}</div>${chipHtml}${line}${note}${ansHtml}${foot}`,{wide:true});
    s.anim=false}
  function record(q,s,firstTry){
    const n=st().n;n.done++;if(firstTry)n.ok1++;if(s.usedFirst)n.first++;if(s.tyRight===true)n.tyOk++;if(s.tyRight===false)n.tyMiss++;
    st().att[q.rung]++;st().log.push({d:today(),t:q.t,ok:firstTry?1:0,fs:s.usedFirst?1:0,ty:s.tyRight==null?null:(s.tyRight?1:0)});if(st().log.length>60)st().log=st().log.slice(-60);}
  function giveEmber(){S.day=S.day||{};const got=S.day.stEmb||0;if(got>=ST_EMBER_CAP)return 0;S.day.stEmb=got+1;S.embers+=1;X.ember++;return 1}
  function hopTo(n,anim){const L=X.queue[X.cur].line;if(n===L.pos)return;L.hops.push({f:L.pos==null?n:L.pos,t:n});L.pos=n;X.s.anim=!!anim}
  async function demo(q){const s=X.s;if(!q.line){s.msg=`<b>One small step:</b> ${ST_TYPES[q.t].first} Now you pick the answer.`;render();return}const L=q.line;L.hops=[];L.pos=L.start;
    if(q.t==='read'){L.marks=[0];s.msg=`<b>One small step:</b> ${ST_TYPES.read.first}`;render();return}
    if(q.t==='cold'){s.msg=`<b>One small step:</b> ${ST_TYPES.cold.first}`;render();return}
    s.msg=`<b>One small step:</b> ${ST_TYPES[q.t].first}`;
    for(const [f,t] of q.demo.slice(0,q.t==='across'||q.t==='up'?1:q.demo.length)){L.hops.push({f,t});L.pos=t;s.anim=true;render();Audio_.fx('pop');await sleep(900)}
    s.msg+=(q.t==='across'||q.t==='up')?` The first hop takes you to 0. Now you do the rest.`:` Now you pick the answer.`;render()}
  function next(){
    const s=X.s;
    if(!s.done){return}
    X.cur++;
    if(X.cur>=X.queue.length){finish();return}
    X.s=newSt();render()}
  function finish(skipped){
    if(X.mode==='puzzle'){S.day.puz='done';if(skipped)st().skips++;else st().skips=0}
    saveState();
    const n=X.done,em=X.ember;
    openSheet(`<div class="center" style="padding:10px"><div class="hero-dragon">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'happy',stage:dragonStage(),wear:S.dragon.gear,uid:'sx'}):eggSVG(S.dragon)}</div>
      <h2>${n?'Nice one':'No problem'}</h2><p class="sub">${n?`You tried ${n} stretch question${n===1?'':'s'}${em?` (+${em} ember${em===1?'':'s'})`:''}.`:'Nothing to do today. The puzzles will be here whenever you like.'}${X.parks?` ${X.parks} ${X.parks===1?'is':'are'} parked for another day.`:''}</p>
      <button class="btn btn-ember btn-big" data-sx="close">Done</button></div>`);
    const was=X;X=null;if(was&&typeof was.after==='function')was.after()}
  function pick_(v){
    const q=X.queue[X.cur],s=X.s;if(s.done)return;
    if(v===q.ans){s.done=true;const first=s.wrong===0;record(q,s,first);X.done++;const e=giveEmber();Audio_.fx('good');
      s.msg=`<b>Yes!</b> ${q.expl}${e?' <b>+1 ember</b>':''}`;if(!first)s.msg=`<b>You got it!</b> ${q.expl}${e?' <b>+1 ember</b>':''}`;
      const L=q.line;if(L&&q.t!=='read'&&q.t!=='cold'){L.hops=(q.demo||[]).map(([f,t])=>({f,t}));L.pos=q.ans}
      render();saveState();return}
    s.wrong++;s.gone.push(v);Audio_.fx('tap');
    s.msg=s.wrong>=2?`Not that one. Tap <b>Show me the first step</b> and we will do it together.`:`Not quite. Have another look${X.queue[X.cur].line?' at the line':''}, then try another answer.`;
    render()}
  function park(){
    const q=X.queue[X.cur],s=X.s;
    st().n.park++;
    if(X.mode==='puzzle'){finish(true);return}
    X.parks++;q.parked=(q.parked||0)+1;
    if(X.queue.length-X.cur>1&&q.parked<=2){X.queue.push(q);X.queue.splice(X.cur,1)}else{X.queue.splice(X.cur,1)}
    if(X.cur>=X.queue.length){finish();return}
    saveState();X.s=newSt();render()}
  function same(){
    const q=X.queue[X.cur];X.queue.splice(X.cur+1,0,make(q.t));X.count++;st().n.same++;next()}

  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-sx]');if(!el)return;const a=el.dataset.sx;
    if(a==='week'){S.settings.weekTopic=el.dataset.t||'';saveState();openGrownups('settings');return}
    if(a==='toggle'){const cur=enabled();S.settings.stretch=!cur;saveState();openGrownups('settings');return}
    if(a==='puz-try'){const c=$('#puzzleCard');if(c)c.remove();X=null;open(1,'puzzle');return}
    if(a==='puz-no'){S.day.puz='done';st().skips++;saveState();const c=$('#puzzleCard');if(c)c.innerHTML=`<p class="sub" style="margin:0">No problem. It will be here another day.</p>`;return}
    if(a==='close'){const was=X;X=null;closeSheet();if(was&&was.mode==='puzzle'&&S.day.puz!=='done'){S.day.puz='done';if(was.s.done)st().skips=0;else st().skips++;saveState()}return}
    if(!X)return;
    if(a==='stuck'){X.s.stuck=!X.s.stuck;render();return}
    if(a==='type'){const q=X.queue[X.cur],s=X.s;s.typed=true;s.tyRight=el.dataset.t===q.t;s.stuck=s.stuck;
      s.msg=s.tyRight?`<b>Yes.</b> ${ST_TYPES[q.t].first}`:`That one is <b>${ST_TYPES[q.t].name}</b>. ${ST_TYPES[q.t].first}`;Audio_.fx('pop');render();return}
    if(a==='tick'){const q=X.queue[X.cur];if(X.s.done||!q.line||q.line.lock)return;if(q.line.pos==null){q.line.pos=+el.dataset.n;render();return}hopTo(+el.dataset.n,true);Audio_.fx('pop');render();return}
    if(a==='first'){const q=X.queue[X.cur];X.s.usedFirst=true;X.s.typed=true;demo(q);return}
    if(a==='pick'){pick_(+el.dataset.v);return}
    if(a==='park'){park();return}
    if(a==='next'){next();return}
    if(a==='same'){same();return}
  });

  /* ---------- the Dragon's puzzle (offered once after the day's practice is counted) ---------- */
  function puzzleEligible(){
    if(!enabled()||!S.day)return false;
    if(S.day.puz==='done')return false;
    const s=st(),gap=s.skips>=6?3:s.skips>=3?2:1,last=s.lastOffer;
    if(S.day.puz==='offered')return true;
    return last==null||(S.days.length-last)>=gap}
  function puzzleCard(){
    if(!puzzleEligible())return '';
    if(S.day.puz!=='offered'){S.day.puz='offered';st().lastOffer=S.days.length;saveState()}
    return `<div id="puzzleCard" class="box" style="max-width:520px;margin:8px auto;text-align:center"><p style="margin:0 0 8px"><b>A puzzle from the dragon.</b> Want to try one? It is optional.</p>
      <div class="row" style="justify-content:center;gap:8px"><button class="btn btn-ember" data-sx="puz-try">Try one</button><button class="btn btn-ghost" data-sx="puz-no">Not today</button></div></div>`}

  /* ---------- Grown-ups ---------- */
  function box(){
    const on=enabled(),n=st().n,log=st().log.slice(-20),pc=(a,b)=>b?Math.round(a/b*100)+'%':'–';
    const sup=['full prompts','small tab','on request only'][support()];
    return `<div class="box"><h3>Stretch maths</h3><p class="note">Negatives on a number line, then multiplying with negatives and BIDMAS, with a start routine: read it, name the type, do one small step. Optional, never timed, and nothing is lost for asking for help. The prompts fade as it gets familiar.</p>
      <div class="setrow"><span>Dragon's puzzle after practice, and Stretch questions at the school house</span><button class="btn btn-sm" data-sx="toggle" aria-pressed="${on}">${on?'On':'Off'}</button></div>
      ${on?`<table><tr><th>Questions done</th><td class="num">${n.done}</td></tr><tr><th>Right at the first try</th><td class="num">${pc(n.ok1,n.done)}</td></tr>
      <tr><th>Used "Show me the first step"</th><td class="num">${n.first}</td></tr><tr><th>Parked</th><td class="num">${n.park}</td></tr>
      <tr><th>Named the type right</th><td class="num">${pc(n.tyOk,n.tyOk+n.tyMiss)}</td></tr><tr><th>Start routine now shows</th><td>${sup}</td></tr>
      <tr><th>Rungs open</th><td class="num">${rungsOpen()} of ${ST_RUNGS.length} (negatives, BIDMAS, then fractions)</td></tr></table>
      <p class="note" style="margin-top:10px"><b>This week at school.</b> Pick the topic his class is on. Its stretch questions open at once and come up more often (in the Trial Hall Maths day too).</p>
      <div class="row" style="gap:6px;flex-wrap:wrap">${[['','Not set'],['negatives','Negative numbers'],['bidmas','BIDMAS'],['fractions','Fractions']].map(([k,n])=>`<button class="btn btn-sm" data-sx="week" data-t="${k}" aria-pressed="${((S.settings&&S.settings.weekTopic)||'')===k}">${n}</button>`).join('')}</div>`:'<p class="note">Off for this player. It is on by default for Ruan.</p>'}</div>`}
  function openFor(count,cb){if(!open(count,'set'))return false;const x=X;x.after=()=>cb(x.done);return true}
  return {enabled,open,openFor,box,puzzleCard,make,state:st,rungsOpen,support,openSet:()=>open(5,'set'),_x:()=>X};
})();
