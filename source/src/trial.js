/* ===== Trial Hall (Drop 1, v2.7.0): a second daily session that rehearses the Abingdon / Quest 11+ question styles =====
   Why: Ruan sits the Quest assessment on 9 Jan 2027. The aim is familiarity with every question style and calm confidence,
   not scores. He can do the maths but freezes when a question looks unfamiliar, so every question carries the same start routine
   (Read it. Name the type. Do one small step.), hard questions are explained as a good sign (the real test gets harder when you do well),
   and a wrong answer shows why it was tempting.
   Rules: no timer, no score shown to Ruan, nothing is lost for asking for help, Park it is always there. Embers are for finishing, not for
   right answers. The Builder's Yard opens only after the daily practice AND the day's Trial Hall (Sunday is a rest day).
   Ruan only by default (Grown-ups can switch it on for anyone). All questions are original; they copy the STYLE of the Abingdon
   familiarisation test, never its wording. */
const TH_NAMES={maths:'Maths',english:'English',reason:'Verbal and Non-Verbal Reasoning',puzzles:'Puzzles and Problem Solving',cc:'Creative Comprehension',mixed:'Mixed sitting'};
const TH_BY_DAY={1:'maths',2:'english',3:'reason',4:'puzzles',5:'cc',6:'mixed',0:null};   /* getDay(): 0 is Sunday */
const TH_BUILT=['maths'];      /* sections that have questions so far; a day whose section is not built yet uses Maths */
const TH_COUNT=8, TH_EMBERS=3;

const Trial=(function(){
  const rr=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const sg=n=>n<0?'−'+(-n):String(n);
  const fr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const mixedH=(w,n,d)=>`<span class="frm">${w}</span>${fr(n,d)}`;
  const frFmt=s=>{let m=String(s).match(/^(\d+) (\d+)\/(\d+)$/);if(m)return mixedH(m[1],m[2],m[3]);m=String(s).match(/^(\d+)\/(\d+)$/);return m?fr(m[1],m[2]):s};
  const st=()=>{const s=S.trial=S.trial||{};s.n=s.n||{sessions:0,q:0,ok:0,fast:0,park:0,tyOk:0,tyMiss:0};s.fam=s.fam||{};s.lv=s.lv||{};s.log=s.log||[];s.days=s.days||[];return s};

  /* ---------- the schedule and the building gate ---------- */
  function enabled(){ if(!S||!S.dragon)return false; if(S.settings&&typeof S.settings.trial==='boolean')return S.settings.trial;
    return /^ruan$/i.test(((S.hero&&S.hero.name)||'').trim()); }
  function todays(){
    const wd=new Date(today()+'T12:00:00').getDay(),want=TH_BY_DAY[wd];
    if(want===null)return {rest:true,key:null,name:'Rest day'};
    const built=want==='mixed'||TH_BUILT.includes(want);
    return {rest:false,want,key:want==='mixed'?'maths':built?want:'maths',name:TH_NAMES[want==='mixed'?'mixed':built?want:'maths'],fallback:!built&&want!=='mixed',exam:want==='mixed'||!!(S.settings&&S.settings.trialExam)};}
  const doneToday=()=>!!(S.day&&S.day.trial==='done');
  function gateOK(){ if(!enabled()||(S.settings&&S.settings.exploreAny))return true; return doneToday()||todays().rest; }
  function pill(){ if(!enabled())return ''; return doneToday()?'Trial Hall done. ':todays().rest?'Rest day. ':'Next: the Trial Hall. '; }
  function pending(){ return enabled()&&!!S.day&&!!S.day.trained&&!doneToday()&&!todays().rest; }
  /* Ruan's play time goes from 25 to 35 minutes once (a Grown-ups choice afterwards sticks). Called from rollDay. */
  function migrate(){
    if(!S||!S.settings||S.settings.allow35)return;
    const nm=((S.hero&&S.hero.name)||'').trim();if(!nm)return;
    if(/^ruan$/i.test(nm)&&(S.settings.allowMin==null||+S.settings.allowMin===25))S.settings.allowMin=35;
    S.settings.allow35=true;}

  /* ---------- question helpers ---------- */
  function opts(correct,wrongs,fmt,o={}){
    fmt=fmt||(v=>String(v));const seen=new Set([String(correct)]),out=[{v:correct,ok:true,why:''}];
    const add=(v,why)=>{const k=String(v);if(out.length>=5||seen.has(k))return;if(o.pos&&!(v>0))return;if(o.max!=null&&v>o.max)return;seen.add(k);out.push({v,ok:false,why})};
    wrongs.forEach(([v,why])=>add(v,why));
    if(typeof correct==='number'){let k=1;while(out.length<5&&k<60){add(correct+k,'Close, but a little out. Check your last step.');add(correct-k,'Close, but a little out. Check your last step.');k+=(o.step||1)}}
    out.forEach(x=>x.t=fmt(x.v));
    if(o.cmp)return out.sort(o.cmp);return (o.sort&&typeof correct==='number')?out.sort((a,b)=>a.v-b.v):shuffle(out)}
  const unit=u=>v=>v+u;

  /* ---------- diagrams (not drawn to scale unless the question is about reading a scale) ---------- */
  const polar=(cx,cy,deg,r)=>[cx+r*Math.cos(deg*Math.PI/180),cy-r*Math.sin(deg*Math.PI/180)];
  function protSVG(a,b){
    const cx=260,cy=250,R=205,P=(d,r)=>polar(cx,cy,d,r);
    let s=`<svg viewBox="0 0 520 280" class="th-fig" role="img" aria-label="A protractor with two lines drawn from its centre">`;
    s+=`<path d="M${cx-R-14} ${cy} A${R+14} ${R+14} 0 0 1 ${cx+R+14} ${cy} Z" fill="#f4efe0" stroke="#8a7a58" stroke-width="2"/>`;
    for(let d=0;d<=180;d+=5){const lg=d%10===0,[x1,y1]=P(d,R-(lg?16:9)),[x2,y2]=P(d,R);
      s+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#6b5d44" stroke-width="${lg?1.5:.8}"/>`;
      if(lg){const [tx,ty]=P(d,R-31),[ux,uy]=P(d,R-52);
        s+=`<text x="${tx.toFixed(1)}" y="${(ty+4).toFixed(1)}" font-size="12" text-anchor="middle" fill="#2a2118">${d}</text><text x="${ux.toFixed(1)}" y="${(uy+4).toFixed(1)}" font-size="11" text-anchor="middle" fill="#2c6a72">${180-d}</text>`}}
    const [w1x,w1y]=P(a,78),[w2x,w2y]=P(b,78);
    s+=`<path d="M${cx} ${cy} L${w1x.toFixed(1)} ${w1y.toFixed(1)} A78 78 0 0 0 ${w2x.toFixed(1)} ${w2y.toFixed(1)} Z" fill="rgba(44,106,114,.35)"/>`;
    [a,b].forEach(d=>{const [x,y]=P(d,R+34);s+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2a2118" stroke-width="4" stroke-linecap="round"/>`});
    s+=`<line x1="${cx-R-14}" y1="${cy}" x2="${cx+R+14}" y2="${cy}" stroke="#8a7a58" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="5" fill="#2a2118"/></svg>`;
    return s}
  function sectFig(angs,labels){   /* rays at display angles (degrees, anticlockwise from the right); labels for each sector, 'y' marks the unknown */
    const cx=260,cy=150,R=120;let s=`<svg viewBox="0 0 520 300" class="th-fig" role="img" aria-label="Angles around a point. Not drawn to scale.">`;
    angs.forEach(d=>{const [x,y]=polar(cx,cy,d,R);s+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2a2118" stroke-width="3" stroke-linecap="round"/>`});
    for(let i=0;i<angs.length-1;i++){const mid=(angs[i]+angs[i+1])/2,[x,y]=polar(cx,cy,mid,62),u=labels[i]==='y';
      s+=`<text x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="${u?800:500}" fill="${u?'#d9531e':'#2a2118'}">${u?'y':labels[i]+'°'}</text>`}
    s+=`<circle cx="${cx}" cy="${cy}" r="4" fill="#2a2118"/><text x="260" y="292" text-anchor="middle" font-size="12" fill="#5b4d3b">Not drawn to scale</text></svg>`;return s}
  function triSVG(labels,right){
    const pts=right?[[90,230],[400,230],[400,40]]:[[60,230],[430,230],[270,40]];
    let s=`<svg viewBox="0 0 520 280" class="th-fig" role="img" aria-label="A triangle with angles marked. Not drawn to scale.">`;
    s+=`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="rgba(44,106,114,.12)" stroke="#2a2118" stroke-width="3" stroke-linejoin="round"/>`;
    const cen=[(pts[0][0]+pts[1][0]+pts[2][0])/3,(pts[0][1]+pts[1][1]+pts[2][1])/3];
    pts.forEach((p,i)=>{const dx=cen[0]-p[0],dy=cen[1]-p[1],L=Math.hypot(dx,dy),x=p[0]+dx/L*46,y=p[1]+dy/L*46,u=labels[i]==='y';
      if(labels[i]!==''){s+=`<text x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}" text-anchor="middle" font-size="19" font-weight="${u?800:500}" fill="${u?'#d9531e':'#2a2118'}">${u?'y':labels[i]+'°'}</text>`}});
    if(right)s+=`<path d="M${400-22} 230 L${400-22} ${230-22} L400 ${230-22}" fill="none" stroke="#2a2118" stroke-width="2.5"/>`;
    s+=`<text x="260" y="272" text-anchor="middle" font-size="12" fill="#5b4d3b">Not drawn to scale</text></svg>`;return s}

  /* ---------- Maths families ---------- */
  const MATHS=[
   {id:'impr',name:'Fractions',first:'Multiply the whole number by the bottom number, then add the top number. The bottom number stays the same.',
    gen(lv){
      const d=rr(2,lv<=1?4:lv<=2?6:lv<=3?9:12),w=rr(1,lv<=2?3:6),n=rr(1,d-1),top=w*d+n,rev=lv>=4&&Math.random()<.6;
      if(!rev){const o=opts(top+'/'+d,[[(w+n)+'/'+d,'You added the whole number to the top. Multiply it by the bottom number first.'],[(w*n+d)+'/'+d,'You multiplied the whole number by the top number. It is the bottom number you multiply by.'],[(w*d)+'/'+d,'This only counts the whole ones. The extra '+n+'/'+d+' is missing.'],[top+'/'+(d+1),'The bottom number never changes when you rewrite a mixed number.'],[(top+d)+'/'+d,'One whole too many.'],[(top-d)+'/'+d,'One whole too few.'],[(top+1)+'/'+d,'One out. Check the multiplying and adding.']],frFmt);
        return {html:`What is ${mixedH(w,n,d)} as an improper fraction?`,kind:'choice',opts:o,expl:`${w} × ${d} = ${w*d}, and ${w*d} + ${n} = ${top}. So ${mixedH(w,n,d)} = ${fr(top,d)}.`}}
      const mk=(a,b,c)=>a+' '+b+'/'+c;
      const o=opts(mk(w,n,d),[[mk(w+1,n,d),'One whole too many. Count how many times '+d+' fits into '+top+'.'],[mk(w,d-n,d),'You used the wrong remainder.'],[w>1?mk(w-1,n+d,d):mk(w+2,n,d),w>1?'The fraction part is still bigger than one whole. Take another whole out.':'Too many wholes.'],[w<d?mk(n,w,d):mk(w,n,d+1),'The whole number and the top number are mixed up.'],[mk(w,n,d+1),'The bottom number never changes.'],[mk(w+2,n,d),'Too many wholes.'],[mk(w+3,n,d),'Too many wholes.'],[mk(w,n,d+2),'The bottom number never changes.']],frFmt);
      return {html:`Write ${fr(top,d)} as a mixed number.`,kind:'choice',opts:o,expl:`${top} ÷ ${d} = ${w} with ${n} left over. So ${fr(top,d)} = ${mixedH(w,n,d)}.`}}},
   {id:'proto',name:'Reading an angle',first:'Pick one scale and keep to it. Read where each line crosses that scale, then take one reading away from the other.',
    gen(lv){
      const step=lv<=2?10:5;let a,b;
      do{a=rr(1,Math.floor(100/step))*step;b=a+rr(Math.ceil(20/step),Math.floor(110/step))*step}while(b>170);
      const size=b-a,o=opts(size,[[b,'You read where one line points. The angle is the gap between the two lines.'],[180-size,'You measured the big side. The angle between the lines is the smaller wedge.'],[Math.abs(180-b-a),'You read one line from each scale. Use the same scale for both lines.'],[a+b,'You added the two readings. Take one away from the other.']],unit('°'),{sort:true,pos:true,max:180});
      return {html:'Calculate the size of this angle.',diag:protSVG(a,b),kind:'choice',opts:o,expl:`The lines are at ${b}° and ${a}° on the same scale. ${b} − ${a} = ${size}.`}}},
   {id:'angle',name:'Missing angle',first:'Say the rule out loud: a straight line is 180, a triangle is 180, a full turn is 360. Then take away what you know.',
    gen(lv){
      const kinds=lv<=1?['rt']:lv<=2?['line','tri']:lv<=3?['tri','iso','line2']:['iso','around','line2'];
      const k=pick(kinds);let ans,diag,expl,wr;
      if(k==='rt'){const a=rr(2,7)*10+rr(0,1)*5;ans=90-a;diag=triSVG([a,'','y'],true);
        wr=[[180-a,'You forgot the right angle. It already uses 90 of the 180.'],[90+a,'You added. The three angles add up to 180, so take away.'],[a,'This is the angle you were given, not the missing one.']];expl=`A triangle adds up to 180. The right angle is 90, so ${a} + ${ans} = 90. y = 90 − ${a} = ${ans}.`}
      else if(k==='line'){const a=rr(4,16)*10+(lv>2?5:0);ans=180-a;diag=sectFig([0,180-a,180],['y',a]);
        wr=[[90-a>0?90-a:a+90,'You used 90. Angles on a straight line add up to 180.'],[360-a,'You used 360. That is a full turn, not a straight line.'],[a,'This is the angle you were given.']];expl=`Angles on a straight line add up to 180. y = 180 − ${a} = ${ans}.`}
      else if(k==='tri'){const a=rr(3,10)*10,b=rr(3,10)*10+(lv>2?5:0);ans=180-a-b;if(ans<15){return MATHS[2].gen(lv)}diag=triSVG([a,b,'y'],false);
        wr=[[a+b,'You added the two angles but did not take them from 180.'],[180-a,'You only took away one of the angles.'],[360-a-b,'You used 360. A triangle adds up to 180.']];expl=`A triangle adds up to 180. ${a} + ${b} = ${a+b}, and 180 − ${a+b} = ${ans}.`}
      else if(k==='iso'){const p=rr(4,14)*10;ans=(180-p)/2;diag=triSVG(['y','y',p],false);
        wr=[[180-p,'That is both bottom angles together. They are equal, so share it between two.'],[p/2,'You halved the top angle. Take it from 180 first.'],[p,'This is the angle you were given.']];expl=`The two bottom angles are equal. 180 − ${p} = ${180-p}, and ${180-p} ÷ 2 = ${ans}. The question shows one of them marked y.`}
      else if(k==='line2'){const a=rr(3,8)*10,b=rr(3,8)*10;ans=180-a-b;diag=sectFig([0,60,120,180],['y',b,a]);
        wr=[[a+b,'You added the two angles but did not take them from 180.'],[180-a,'You only took away one angle.'],[360-a-b,'Use 180 for a straight line, not 360.']];expl=`Angles on a straight line add up to 180. ${a} + ${b} = ${a+b}, and 180 − ${a+b} = ${ans}.`}
      else{const a=rr(5,10)*10,b=rr(5,10)*10,c=rr(5,10)*10;ans=360-a-b-c;if(ans<20){return MATHS[2].gen(lv)}diag=sectFig([0,90,180,270,360],['y',a,b,c]);
        wr=[[180-a-b-c>0?180-a-b-c:a+b+c-180,'You used 180. Angles around a point add up to 360.'],[a+b+c,'You added them up but did not take the total from 360.'],[360-a-b,'You left one of the angles out.']];expl=`Angles around a point add up to 360. ${a} + ${b} + ${c} = ${a+b+c}, and 360 − ${a+b+c} = ${ans}.`}
      return {html:'What is the size of the missing angle <i>y</i>?',diag,kind:'choice',opts:opts(ans,wr,unit('°'),{sort:true,pos:true,max:k==='around'?360:180}),expl}}},
   {id:'trap',name:'Word problem',first:'Read it twice. Underline what it asks for, and the units. Do one thing at a time.',
    gen(lv){
      const t=pick(['pairs','rope','ferry']);
      if(t==='pairs'){const k=rr(lv<=2?2:4,lv<=2?4:9),pairs=7*k,n=pairs*2,it=pick([['mittens','mitten','knitted'],['boots','boot','made'],['gloves','glove','sewed']]);
        const o=opts(k,[[n/7,'You counted every single '+it[1]+' as a day. A pair is two '+it[0]+'.'],[pairs,'That is the number of days. The question asks for weeks.'],[n,'That is how many '+it[0]+' there are.'],[k+1,'Close. Divide the days by 7 carefully.']],unit(' weeks'),{sort:true,pos:true});
        return {html:`Marit ${it[2]} ${n} single ${it[0]} to sell at the Yule market.<br><br>If she sells one pair of ${it[0]} every day, how many weeks will it take her to sell them all?`,kind:'choice',opts:o,expl:`${n} single ${it[0]} make ${n} ÷ 2 = ${pairs} pairs. One pair a day is ${pairs} days, and ${pairs} ÷ 7 = ${k} weeks.`}}
      if(t==='rope'){const p=pick(lv<=2?[10,20]:[20,25,50]),q=rr(6,lv<=2?14:19),tot=p*q,m=Math.floor(tot/100),c=tot%100;
        const o=opts(q,[[Math.floor(m*100/p),'You left out the extra '+c+' cm.'],[q*10,'A place value slip. Check metres and centimetres.'],[Math.round(q/10),'A place value slip. Check metres and centimetres.'],[tot,'That is the total length in centimetres, not the number of pieces.']],v=>String(v),{sort:true,pos:true});
        return {html:`A rope is ${m} m ${c} cm long.<br><br>Torvald cuts it into pieces that are each ${p} cm long. How many pieces does he get?`,kind:'choice',opts:o,expl:`${m} m ${c} cm = ${tot} cm. ${tot} ÷ ${p} = ${q} pieces.`}}
      const h=rr(7,11),mi=pick([20,25,35,40,50,55]),dh=rr(1,2),dm=pick([25,35,45,50]);const tot=h*60+mi+dh*60+dm,f=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
      const o=opts(f(tot),[[f(tot-60),'You forgot that the minutes went past 60. Add the extra hour.'],[f(tot+10),'Ten minutes out. Add the minutes carefully.'],[f(tot-10),'Ten minutes out. Add the minutes carefully.'],[f(tot+60),'One hour too many.']],v=>v,{cmp:(a,b)=>a.v<b.v?-1:1});
      return {html:`The ferry to Snowcap leaves at ${f(h*60+mi)}.<br><br>The trip takes ${dh} hour${dh>1?'s':''} and ${dm} minutes. At what time does it arrive?`,kind:'choice',opts:o,expl:`${f(h*60+mi)} plus ${dh} hour${dh>1?'s':''} is ${f((h+dh)*60+mi)}. Then plus ${dm} minutes is ${f(tot)}.`}}},
   {id:'fracof',name:'Fraction of an amount',first:'Divide by the bottom number to find one share. Then multiply by the top number.',
    gen(lv){
      if(lv>=4&&Math.random()<.6){const d=rr(3,6),n=rr(2,d-1),k=rr(3,9),val=n*k,whole=d*k;
        return {html:`${fr(n,d)} of a number is ${val}. What is the number?`,kind:'typed',ans:String(whole),expl:`${val} ÷ ${n} = ${k} is one share. ${d} shares make ${k} × ${d} = ${whole}.`}}
      const d=pick(lv<=1?[2,4,5,10]:lv<=2?[3,4,5,6,8,10]:[3,4,5,6,7,8,9,12]),k=rr(2,lv<=2?9:12),amt=d*k,n=lv<=1?1:rr(2,d-1);
      return {html:`What is ${fr(n,d)} of ${amt}?`,kind:'typed',ans:String(n*k),expl:`${amt} ÷ ${d} = ${k}. ${k} × ${n} = ${n*k}.`}}},
   {id:'bidmas',name:'Order of operations',first:'Brackets first. Then times and divide. Then add and take away. Do not just go left to right.',
    gen(lv){
      let txt,ans,lr,why='You worked from left to right. Times comes before adding.';
      const a=rr(2,9),b=rr(2,9),c=rr(2,7),d=rr(1,9);
      if(lv<=1){txt=`${a} + ${b} × ${c}`;ans=a+b*c;lr=(a+b)*c}
      else if(lv<=2){if(Math.random()<.5){txt=`(${a} + ${b}) × ${c}`;ans=(a+b)*c;lr=a+b*c;why='You ignored the brackets. Do what is inside them first.'}else{txt=`${a*c} − ${b} × ${c}`;ans=a*c-b*c;lr=(a*c-b)*c}}
      else if(lv<=3){txt=`${a} + ${b} × ${c} − ${d}`;ans=a+b*c-d;lr=(a+b)*c-d}
      else{const n=rr(3,9);txt=`−${n} + ${a+4} × ${c} − ${d}`;ans=-n+(a+4)*c-d;lr=(-n+(a+4))*c-d}
      const o=opts(ans,[[lr,why],[ans+c,'One of the steps is out. Check each step in order.'],[ans-c,'One of the steps is out. Check each step in order.']],sg,{sort:true});
      return {html:`What is ${txt} ?`,kind:'choice',opts:o,expl:lv<=1?`Times first: ${b} × ${c} = ${b*c}. Then add ${a}: ${ans}.`:`Follow the order: brackets, then times, then add and take away. The answer is ${sg(ans)}.`}}},
   {id:'neg',name:'Negative numbers',first:'Picture the number line. Right is bigger, left is smaller. Taking away goes left, adding goes right.',
    gen(lv){
      if(lv<=1){const pool=shuffle([-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7,8,9]);let nums=pool.slice(0,5);if(nums.filter(x=>x<0).length<2)nums=[-6,-2,0,3,5];const mn=Math.min(...nums);
        const arr=nums.slice().sort((x,y)=>x-y).map(v=>({v,t:sg(v),ok:v===mn,why:v<0?`${sg(v)} is closer to zero than ${sg(mn)}, so it is bigger.`:'A negative number is always smaller than zero or a positive number.'}));
        return {html:'Which of these numbers is the smallest?',kind:'choice',opts:arr,expl:`${sg(mn)} is furthest to the left on the number line, so it is the smallest.`}}
      let txt,ans,wr;const a=rr(2,9),b=rr(2,9);
      if(lv<=2){const x=Math.min(a,b),y=Math.max(a,b)+(a===b?1:0);txt=`${x} − ${y}`;ans=x-y;wr=[[y-x,'The answer goes below zero. It is negative.'],[x+y,'You added. The sum says take away.'],[-(x+y),'You added and then made it negative.']]}
      else if(lv<=3){const x=Math.min(a,b),y=Math.max(a,b)+(a===b?1:0);txt=`−${x} − ${y}`;ans=-x-y;wr=[[x+y,'Starting below zero and taking away goes further down, so it is negative.'],[y-x,'You took one from the other. Both numbers take you left.'],[x-y,'You took one from the other. Both numbers take you left.']];
        if(Math.random()<.5){txt=`−${x} + ${y+x}`;ans=y;wr=[[-y,'You went the wrong way. Adding takes you right, past zero.'],[x+y+x,'You added the three numbers up.'],[y+2*x,'You added the three numbers up.']]}}
      else{if(Math.random()<.5){txt=`${a} − (−${b})`;ans=a+b;wr=[[a-b,'Taking away a negative turns around into adding.'],[-(a+b),'Taking away a negative gives a bigger number, not a smaller one.']]}
        else{txt=`−${a} × −${b}`;ans=a*b;wr=[[-a*b,'Two negatives multiplied make a positive.'],[-(a+b),'You added instead of multiplying.'],[a+b,'You added instead of multiplying.']]}}
      return {html:`What is ${txt} ?`,kind:'choice',opts:opts(ans,wr,sg,{sort:true}),expl:`${txt} = ${sg(ans)}.`}}},
   {id:'factor',name:'Factors and multiples',first:'Say what the word means. A factor divides into the number exactly. A multiple is in the times table. Try each one.',
    gen(lv){
      const isPrime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
      let html,good,decoys,why,expl,fmt=String;
      if(lv<=1){const N=pick([12,18,20,24,30,36,40,48]),fs=[];for(let i=2;i<N;i++)if(N%i===0)fs.push(i);good=shuffle(fs).slice(0,2);decoys=[];for(let i=2;i<N&&decoys.length<20;i++)if(N%i!==0)decoys.push(i);decoys=shuffle(decoys).slice(0,4);
        html=`Choose the <b>two</b> numbers that are factors of ${N}.`;why=v=>`${v} does not divide into ${N} exactly.`;expl=`${good.join(' and ')} both divide into ${N} exactly: ${N} ÷ ${good[0]} = ${N/good[0]} and ${N} ÷ ${good[1]} = ${N/good[1]}.`}
      else if(lv<=2){const k=rr(3,9),ms=shuffle([3,4,5,6,7,8,9,10,11,12]).slice(0,2);good=ms.map(m=>m*k);decoys=[];shuffle([2,3,4,5,6,7,8,9,10,11,12]).forEach(m=>{[m*k+1,m*k-1].forEach(v=>{if(v>0&&v%k!==0&&!decoys.includes(v)&&decoys.length<4&&Math.random()<.7)decoys.push(v)})});
        while(decoys.length<4){const v=rr(10,100);if(v%k!==0&&!decoys.includes(v)&&!good.includes(v))decoys.push(v)}decoys=decoys.slice(0,4);
        html=`Choose the <b>two</b> numbers that are multiples of ${k}.`;why=v=>`${v} is not in the ${k} times table.`;expl=`${good[0]} = ${k} × ${good[0]/k} and ${good[1]} = ${k} × ${good[1]/k}.`}
      else if(lv<=3){let A,B,cf;do{A=pick([12,18,24,30,36,48]);B=pick([12,18,24,30,36,48,42,60]);cf=[];for(let i=2;i<=Math.min(A,B);i++)if(A%i===0&&B%i===0)cf.push(i)}while(A===B||cf.length<2);
        good=shuffle(cf).slice(0,2);const only=[];for(let i=2;i<=Math.max(A,B);i++)if(!cf.includes(i)&&(A%i===0||B%i===0))only.push(i);decoys=shuffle(only).slice(0,4);while(decoys.length<4){const v=rr(5,15);if(!cf.includes(v)&&!decoys.includes(v)&&!good.includes(v))decoys.push(v)}
        html=`Choose the <b>two</b> numbers that are factors of <b>both</b> ${A} and ${B}.`;why=v=>(A%v===0&&B%v!==0)?`${v} divides into ${A} but not ${B}.`:(B%v===0&&A%v!==0)?`${v} divides into ${B} but not ${A}.`:`${v} divides into neither number.`;expl=`${good.join(' and ')} divide exactly into both ${A} and ${B}.`}
      else{const primes=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47],comps=[9,15,21,25,27,33,35,39,49,51,55,57,63,65,77,91];good=shuffle(primes).slice(0,2);decoys=shuffle(comps).slice(0,4);
        html='Choose the <b>two</b> prime numbers.';why=v=>{const f=[3,5,7,11,13].find(x=>v%x===0&&x<v);return `${v} is not prime. It divides by ${f||'another number'}.`};expl=`${good.join(' and ')} are prime: they only divide by 1 and themselves.`}
      const o=good.map(v=>({v,t:fmt(v),ok:true,why:''})).concat(decoys.map(v=>({v,t:fmt(v),ok:false,why:why(v)}))).sort((a,b)=>a.v-b.v);
      return {html,kind:'multi',n:2,opts:o,expl}}},
   {id:'miss',name:'Missing digits',first:'Start with the units column. Work out what the hidden digit must be so that column works, then check the next column.',
    gen(lv){
      let A,B,C,sym;
      if(lv<=1){A=rr(120,640);B=rr(120,350);C=A+B;sym='+'}
      else if(lv<=2){B=rr(120,480);C=rr(150,480);A=B+C;sym='−';}
      else if(lv<=3){A=rr(1200,6400);B=rr(1200,3400);C=A+B;sym='+'}
      else{A=rr(120,490);B=rr(3,8);C=A*B;sym='×'}
      const nums=[A,B,C].map(String);let which=(sym==='×')?pick([0,2]):pick([0,1,2]),digs=nums[which].split(''),ix=rr(0,digs.length-1);
      const ans=digs[ix];digs[ix]='?';const sh=nums.slice();sh[which]=digs.join('');
      const sp=s=>s.split('').join(' ');
      return {html:`One digit is hidden by a ?.<br><br><span class="th-sum">${sp(sh[0])} &nbsp;${sym}&nbsp; ${sp(sh[1])} &nbsp;=&nbsp; ${sp(sh[2])}</span><br><br>Which digit does the ? stand for?`,kind:'typed',ans,expl:`The full sum is ${A} ${sym} ${B} = ${C}. The hidden digit is ${ans}.`}}},
   {id:'perim',name:'Area and perimeter',first:'Draw the shape. Perimeter is all the way round. Area is how much is inside. Label the sides you know.',
    gen(lv){
      const l=rr(6,16),w=rr(3,Math.min(l-1,9));
      if(lv<=1)return {html:`A rectangular garden is ${l} m long and ${w} m wide. What is its perimeter, in metres?`,kind:'typed',ans:String(2*(l+w)),expl:`${l} + ${w} + ${l} + ${w} = ${2*(l+w)} m.`};
      if(lv<=2)return {html:`A rectangular field is ${l} m long and ${w} m wide. What is its area, in square metres?`,kind:'typed',ans:String(l*w),expl:`Area = length × width = ${l} × ${w} = ${l*w} square metres.`};
      if(lv<=3){if(Math.random()<.5){const s=rr(4,12);return {html:`A square has a perimeter of ${4*s} cm. How long is one side, in cm?`,kind:'typed',ans:String(s),expl:`A square has four equal sides. ${4*s} ÷ 4 = ${s} cm.`}}
        return {html:`A rectangle has a perimeter of ${2*(l+w)} cm. One side is ${l} cm long. How long is the other side, in cm?`,kind:'typed',ans:String(w),expl:`Two sides of ${l} make ${2*l}. ${2*(l+w)} − ${2*l} = ${2*w}, shared between two sides: ${w} cm.`}}
      return {html:`A rectangle has an area of ${l*w} square cm. It is ${l} cm long. What is its perimeter, in cm?`,kind:'typed',ans:String(2*(l+w)),expl:`The width is ${l*w} ÷ ${l} = ${w} cm. The perimeter is ${l} + ${w} + ${l} + ${w} = ${2*(l+w)} cm.`}}}
  ];
  const POOLS={maths:MATHS};
  const poolFor=sec=>POOLS[sec]||MATHS;

  /* ---------- the session ---------- */
  let T=null;
  const D=()=>esc((S.dragon&&S.dragon.name)||'Your dragon');
  function sup(){const q=st().n.q;return q<16?0:q<48?1:2}
  function newS(){return {sel:[],typed:'',t0:Date.now(),chipDone:false,chipOpen:false,msg:'',checked:false,res:null}}
  function makeQ(){
    const pool=poolFor(T.key);let fam,g=0;
    do{fam=pick(pool);g++}while((T.recent.includes(fam.id)||(T.recent.length>1&&T.recent[0]===fam.id))&&g<20);
    T.recent.unshift(fam.id);T.recent=T.recent.slice(0,3);
    const q=fam.gen(T.lv);q.fam=fam.id;q.famName=fam.name;q.first=fam.first;q.lv=T.lv;return q}
  function nextQ(){
    if(T.replay)return T.queue[T.answered];
    if(T.parked.length&&T.answered>=TH_COUNT-T.parked.length){const q=T.parked.shift();q.reserved=true;return q}
    return makeQ()}
  function start(){
    if(!enabled())return false;
    if(T&&T.day===today()&&!T.fin){render();return true}
    const td=todays();
    if(td.rest){openSheet(`<div class="center" style="padding:10px"><h2>Rest day</h2><p class="sub">There is no Trial Hall on Sundays. The Builder's Yard is open once practice is done.</p><button class="btn btn-ember btn-big" data-th="close">Okay</button></div>`);return true}
    T={day:today(),key:td.key,name:td.name,exam:td.exam,lv:2,maxLv:2,recent:[],parked:[],answered:0,results:[],q:null,s:newS(),intro:true,coach:'',fin:false,hardSaid:false,replay:false,fastQs:[]};
    render();return true}
  function render(){
    if(!T)return;
    if(T.intro){
      openSheet(`<div class="center" style="padding:6px 6px 10px"><div class="hero-dragon" style="max-width:150px;margin:0 auto">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'happy',stage:dragonStage(),wear:S.dragon.gear,uid:'th'}):eggSVG(S.dragon)}</div>
        <h2>The Trial Hall</h2><p class="sub" style="max-width:520px;margin:6px auto"><b>Today: ${esc(T.name)}.</b> ${TH_COUNT} questions, just like the real test. ${T.exam?'This one is like the real thing: you will not see the answers until the end.':`${D()} will help you.`}</p>
        <p style="max-width:520px;margin:6px auto">Some questions will get <b>harder when you do well</b>. That means you are winning. There is no timer and no score. Every question has the same plan: <b>read it, name the type, do one small step.</b></p>
        ${todays().fallback?`<p class="note" style="max-width:520px;margin:6px auto">${esc(TH_NAMES[todays().want])} questions are coming soon. Maths today.</p>`:''}
        <div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn btn-ember btn-big" data-th="begin">Begin</button><button class="btn btn-ghost" data-th="close">Not now</button></div></div>`);
      return}
    if(!T.q){T.q=nextQ();T.s=newS()}
    const total=T.replay?T.count:TH_COUNT,q=T.q,s=T.s,idx=Math.min(T.answered+1,total),pct=Math.round(T.answered/total*100);
    const sp=sup();
    const types=shuffle([q.famName].concat(shuffle(poolFor(T.key).map(f=>f.name).filter(n=>n!==q.famName)).slice(0,2)));
    const showChips=!s.checked&&((sp===0)||(sp===1&&s.chipOpen)||(sp===2&&s.chipOpen));
    const chipHtml=showChips&&!s.chipDone?`<p class="sx-step"><b>Name the type.</b> What kind of question is this? <span class="note">(optional)</span></p><div class="sx-chips">${types.map(t=>`<button class="btn" data-th="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:'';
    const chipBtn=(!s.checked&&sp>=1&&!s.chipOpen)?`<button class="btn btn-ghost btn-sm" data-th="chipopen">${sp===1?'What kind is this?':'Stuck? Tap here'}</button>`:'';
    let ans='';
    if(q.kind==='typed')ans=`<div class="th-typed"><input id="thty" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" value="${esc(s.typed)}" ${s.checked?'disabled':''} aria-label="Your answer"></div>`;
    else ans=`<div class="th-opts th-n${q.opts.length}">${q.opts.map((o,i)=>{const on=s.sel.includes(i),cls=s.checked?(o.ok?' right':on?' wrong':''):'';return `<button class="th-opt${on?' on':''}${cls}" data-th="opt" data-i="${i}" aria-pressed="${on}" ${s.checked?'disabled':''}><b>${'ABCDEF'[i]}</b><span>${o.t}</span></button>`}).join('')}</div>`;
    const need=q.kind==='multi'?q.n:1,ready=q.kind==='typed'?s.typed.trim().length>0:s.sel.length>=need;
    const isLast=T.answered>=total-1&&!T.parked.length;
    const canPark=!q.reserved&&!s.checked&&T.parked.length<2&&!isLast&&!T.replay;
    const foot=s.checked?`<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-ember btn-big" data-th="next">${T.answered>=total?'Finish':'Next'}</button></div>`
      :`<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap;justify-content:space-between"><span>${canPark?`<button class="btn btn-ghost" data-th="park">Park it</button>`:''} ${chipBtn}</span><button class="btn btn-ember btn-big" data-th="check" ${ready?'':'disabled'}>${T.exam?(isLast?'Finish':'Next'):'Check'}</button></div>`;
    const fb=s.checked&&s.msg?`<div class="th-fb ${s.res?'good':'soft'}" role="status" aria-live="polite">${s.msg}</div>`:'';
    const coach=T.coach&&!s.checked?`<div class="sx-banner"><b>${D()}:</b> ${T.coach}</div>`:'';
    openSheet(`<div class="row spread"><b>Trial Hall · ${esc(T.name)}</b><span class="note">${T.replay?'Looking again':`Question ${idx} of ${total}`}</span><button class="btn btn-ghost btn-sm" data-th="close">${ic('close',18)} Not now</button></div>
      <div class="th-bar"><i style="width:${pct}%"></i></div>${coach}
      <div class="th-q">${q.html}</div>${q.diag?`<div class="th-diag">${q.diag}</div>`:''}${q.kind==='multi'?`<p class="th-hint">Choose ${q.n}.</p>`:''}
      ${chipHtml}${s.msg&&!s.checked?`<div class="sx-msg">${s.msg}</div>`:''}${ans}${fb}${foot}`,{wide:true});
    if(q.kind==='typed'&&!s.checked){const i=document.getElementById('thty');if(i)try{i.focus({preventScroll:true})}catch(e){}}}
  const norm=x=>String(x).replace(/[,\s£]/g,'').replace(/−/g,'-').replace(/^\+/,'');
  function correct(q,s){
    if(q.kind==='typed'){const a=norm(s.typed),b=norm(q.ans);return a===b||(a!==''&&!isNaN(+a)&&!isNaN(+b)&&+a===+b)}
    const picked=s.sel.slice().sort().join(),ok=q.opts.map((o,i)=>o.ok?i:-1).filter(i=>i>=0).join();return picked===ok}
  function record(q,s,ok,ms){
    const n=st().n,f=st().fam[q.fam]=st().fam[q.fam]||{a:0,ok:0},l=st().lv[q.lv]=st().lv[q.lv]||{a:0,ok:0};
    if(!T.replay){n.q++;if(ok)n.ok++;f.a++;if(ok)f.ok++;l.a++;if(ok)l.ok++;
      if(s.chipTried){if(s.chipRight)n.tyOk++;else n.tyMiss++}
      const fast=ms<2000;if(fast){n.fast++;T.fastQs.push(q)}
      st().log.push({d:today(),s:T.key,f:q.fam,lv:q.lv,ok:ok?1:0,ms:Math.min(ms,600000),fast:fast?1:0});if(st().log.length>160)st().log=st().log.slice(-160)}
    T.results.push({q,ok,sel:s.sel.slice(),typed:s.typed,ms})}
  function check(){
    const q=T.q,s=T.s;if(s.checked)return;
    const need=q.kind==='multi'?q.n:1;if(q.kind==='typed'?!s.typed.trim():s.sel.length<need)return;
    const ms=Date.now()-s.t0,ok=correct(q,s);
    record(q,s,ok,ms);T.answered++;
    if(!T.replay){const was=T.lv;T.lv=ok?Math.min(4,T.lv+1):Math.max(1,T.lv-1);T.maxLv=Math.max(T.maxLv,T.lv);
      if(ok&&T.lv>was&&T.lv>=3&&!T.hardSaid){T.hardSaid=true;T.coach='That last one went well, so this one is harder. The real test does the same. <b>Harder means you are winning.</b>'}else if(ok&&T.lv>was&&T.lv>=3)T.coach='Harder again. Good sign.';else T.coach=''}
    s.checked=true;s.res=ok;
    if(T.exam&&!T.replay){s.msg='';Audio_.fx('tap');next();return}
    if(ok){Audio_.fx('good');s.msg=`<b>Yes!</b> ${q.expl}`}
    else{Audio_.fx('tap');let why='';if(q.kind!=='typed')why=s.sel.map(i=>q.opts[i]).filter(o=>!o.ok&&o.why).map(o=>`<br><b>Why it is tempting:</b> ${o.why}`).join('');
      s.msg=`<b>Not this time.</b>${why}<br><b>How it works:</b> ${q.expl}`}
    render()}
  function next(){
    if(!T||!T.s.checked&&!T.exam)return;
    if(T.answered>=(T.replay?T.count:TH_COUNT)){finish();return}
    T.q=null;render()}
  function park(){
    const q=T.q;if(!q||q.reserved||T.parked.length>=2||T.s.checked)return;
    st().n.park++;T.parked.push(q);T.q=null;Audio_.fx('tap');render()}
  function finish(){
    const wasReplay=T.replay;
    if(!wasReplay){
      S.day.trial='done';let em=0;
      if(!S.day.trialEmb){S.day.trialEmb=TH_EMBERS;S.embers+=TH_EMBERS;em=TH_EMBERS}
      const n=st().n;n.sessions++;if(!st().days.includes(today()))st().days.push(today());if(st().days.length>120)st().days=st().days.slice(-120);
      T.em=em;saveState();try{Village.hud()}catch(e){}}
    T.fin=true;const res=T.results,wrong=res.filter(r=>!r.ok),fastQs=T.fastQs||[];
    const look=(T.exam&&!wasReplay&&wrong.length)?`<h3 style="margin:10px 0 4px">Let us look back</h3>${wrong.map(r=>`<div class="th-back"><div class="th-q" style="font-size:20px;margin:0">${r.q.html}</div><div class="note"><b>How it works:</b> ${r.q.expl}</div></div>`).join('')}`:'';
    const winning=T.maxLv>=3?`<p style="max-width:520px;margin:6px auto"><b>You reached the harder questions today.</b> In a test that adapts, that is what winning looks like.</p>`:'';
    const replayBtn=(!wasReplay&&fastQs.length>=3)?`<p class="note" style="max-width:520px;margin:6px auto">A few went very quickly. Want to look at them again together? There is no pressure.</p><button class="btn" data-th="replay">Look again</button>`:'';
    const yard=!wasReplay?`<p style="max-width:520px;margin:6px auto">${S.day.trained?`The Builder's Yard is open.`:`Do today's practice and the Builder's Yard opens.`}</p>`:'';
    openSheet(`<div class="center" style="padding:10px"><div class="hero-dragon" style="max-width:150px;margin:0 auto">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'cheer',stage:dragonStage(),wear:S.dragon.gear,uid:'th2'}):eggSVG(S.dragon)}</div>
      <h2>${wasReplay?'Well looked':'Trial Hall done'}</h2><p class="sub">${wasReplay?'That is how you slow down and read it properly.':`${D()} is proud of you for finishing.${T.em?` <b>+${T.em} embers</b>`:''}`}</p>${winning}${yard}${look}
      <div class="row" style="justify-content:center;gap:8px;margin-top:10px">${replayBtn}<button class="btn btn-ember btn-big" data-th="done">Done</button></div></div>`,{wide:true});
    Audio_.fx('fanfare')}
  function replay(){
    const qs=(T.fastQs||[]).slice(0,6);if(!qs.length)return;
    const keep=T;T={day:today(),key:keep.key,name:keep.name,exam:false,lv:2,maxLv:2,recent:[],parked:[],answered:0,results:[],q:null,s:newS(),intro:false,coach:'',fin:false,hardSaid:true,replay:true,fastQs:[]};
    T.queue=qs.map(q=>Object.assign({},q,{reserved:true}));T.count=T.queue.length;render()}

  /* ---------- events ---------- */
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-th]');if(!el)return;const a=el.dataset.th;
    if(a==='toggle'){S.settings.trial=!enabled();saveState();openGrownups('settings');return}
    if(a==='examtoggle'){S.settings.trialExam=!S.settings.trialExam;saveState();openGrownups('settings');return}
    if(a==='skip'){S.day.trial='done';saveState();try{Village.hud()}catch(_){}openGrownups('settings');return}
    if(a==='card-start'||a==='start'){const c=$('#thCard');if(c)c.remove();start();return}
    if(a==='close'){closeSheet();return}
    if(a==='done'){closeSheet();T=null;try{Village.hud()}catch(_){}return}
    if(!T)return;
    if(a==='begin'){T.intro=false;render();return}
    if(a==='opt'){const q=T.q,s=T.s;if(s.checked)return;const i=+el.dataset.i;
      if(q.kind==='multi'){if(s.sel.includes(i))s.sel=s.sel.filter(x=>x!==i);else{s.sel.push(i);if(s.sel.length>q.n)s.sel.shift()}}
      else s.sel=[i];
      Audio_.fx('tap');render();return}
    if(a==='check'){check();return}
    if(a==='next'){next();return}
    if(a==='park'){park();return}
    if(a==='chipopen'){T.s.chipOpen=true;render();return}
    if(a==='chip'){const s=T.s,q=T.q;s.chipDone=true;s.chipTried=true;s.chipRight=el.dataset.t===q.famName;Audio_.fx('pop');
      s.msg=s.chipRight?`<b>Yes.</b> One small step: ${q.first}`:`That one is <b>${esc(q.famName)}</b>. One small step: ${q.first}`;render();return}
    if(a==='replay'){replay();return}
  });
  document.addEventListener('input',e=>{if(T&&e.target&&e.target.id==='thty'){T.s.typed=e.target.value;const b=document.querySelector('[data-th="check"]');if(b)b.disabled=!e.target.value.trim()}});
  document.addEventListener('keydown',e=>{if(T&&e.target&&e.target.id==='thty'&&e.key==='Enter'){e.preventDefault();if(!T.s.checked)check()}});

  /* ---------- entry points ---------- */
  function card(){
    if(!pending())return '';
    return `<div id="thCard" class="box" style="max-width:520px;margin:8px auto;text-align:center"><p style="margin:0 0 8px"><b>Next: the Trial Hall.</b> ${esc(todays().name)}, ${TH_COUNT} questions. Then the Builder's Yard opens.</p>
      <div class="row" style="justify-content:center;gap:8px"><button class="btn btn-ember" data-th="card-start">Go to the Trial Hall</button></div></div>`}

  /* ---------- Grown-ups ---------- */
  function box(){
    const on=enabled(),n=st().n,pc=(a,b)=>b?Math.round(a/b*100)+'%':'–',td=todays();
    const fams=poolFor('maths').map(f=>{const r=st().fam[f.id]||{a:0,ok:0};return `<tr><th>${esc(f.name)}</th><td class="num">${r.a}</td><td class="num">${pc(r.ok,r.a)}</td></tr>`}).join('');
    const lvs=[1,2,3,4].map(l=>{const r=st().lv[l]||{a:0,ok:0};return `<tr><th>Level ${l}</th><td class="num">${r.a}</td><td class="num">${pc(r.ok,r.a)}</td></tr>`}).join('');
    return `<div class="box"><h3>Trial Hall</h3><p class="note">A second daily session for the Abingdon assessment on 9 Jan: ${TH_COUNT} questions in the real test styles, one section a day (Mon Maths, Tue English, Wed Reasoning, Thu Puzzles, Fri Creative Comprehension, Sat mixed, Sun rest). No timer and no score shown to the child. The Builder's Yard opens once the daily practice and the Trial Hall are both done.</p>
      <div class="setrow"><span>Trial Hall for this player</span><button class="btn btn-sm" data-th="toggle" aria-pressed="${on}">${on?'On':'Off'}</button></div>
      ${on?`<div class="setrow"><span>Real-test mode every day (no answers until the end)</span><button class="btn btn-sm" data-th="examtoggle" aria-pressed="${!!S.settings.trialExam}">${S.settings.trialExam?'On':'Off'}</button></div>
      <p class="note">Today: ${td.rest?'rest day':esc(td.name)}${td.fallback?' (stand-in until '+esc(TH_NAMES[td.want])+' is built)':''}. ${doneToday()?'Done.':td.rest?'':'Not done yet.'}</p>
      ${(!doneToday()&&!td.rest)?`<div class="setrow"><span>Skip today's Trial Hall (opens the Builder's Yard)</span><button class="btn btn-sm" data-th="skip">Skip today</button></div>`:''}
      <table><tr><th>Sessions finished</th><td class="num">${n.sessions}</td></tr><tr><th>Questions done</th><td class="num">${n.q}</td></tr><tr><th>Right at the first try</th><td class="num">${pc(n.ok,n.q)}</td></tr>
      <tr><th>Parked</th><td class="num">${n.park}</td></tr><tr><th>Answered in under 2 seconds</th><td class="num">${n.fast}</td></tr><tr><th>Named the type right</th><td class="num">${pc(n.tyOk,n.tyOk+n.tyMiss)}</td></tr></table>
      <table><tr><th>Maths type</th><th>Done</th><th>Right</th></tr>${fams}</table><table><tr><th>Question level</th><th>Done</th><th>Right</th></tr>${lvs}</table>`:'<p class="note">Off for this player. It is on by default for Ruan.</p>'}</div>`}
  return {enabled,todays,doneToday,gateOK,pill,pending,migrate,start,card,box,state:st,gen:{MATHS,POOLS},opts,_t:()=>T,_render:()=>render()};
})();
