/* ===== Trial Hall (Drop 1, v2.7.0): a second daily session that rehearses the Abingdon / Quest 11+ question styles =====
   Why: Ruan sits the Quest assessment on 9 Jan 2027. The aim is familiarity with every question style and calm confidence,
   not scores. He can do the maths but freezes when a question looks unfamiliar, so every question carries the same start routine
   (Read it. Name the type. Do one small step.), hard questions are explained as a good sign (the real test gets harder when you do well),
   and a wrong answer shows why it was tempting.
   Rules: no timer, no running score shown to Ruan; right/wrong and a worked solution after each weekday answer, nothing is lost for asking for help, Park it is always there. Embers are for finishing, not for
   right answers. The Builder's Yard opens only after the daily practice AND the day's Trial Hall (Sunday is a rest day).
   Ruan only by default (Grown-ups can switch it on for anyone). All questions are original; they copy the STYLE of the Abingdon
   familiarisation test, never its wording. */
const TH_NAMES={maths:'Maths',english:'English',reason:'Verbal and Non-Verbal Reasoning',puzzles:'Puzzles and Problem Solving',cc:'Creative Comprehension',mixed:'Mixed sitting',geo:'Map Quest'};
const TH_BY_DAY={1:'maths',2:'english',3:'reason',4:'puzzles',5:'cc',6:'mixed',0:null};   /* getDay(): 0 is Sunday */
const TH_BUILT=['maths','reason','english','puzzles','cc'];      /* sections that have questions so far; a day whose section is not built yet uses Maths */
const TH_COUNT=8, TH_EMBERS=3, GEO_COUNT=6;
/* Norse pieces for the Builder's Yard, earned by finishing a section's Trial Hall day (players with no Trial Hall have them all from the start, and everyone sees the daily commission) (the ember shop is unchanged: a piece still costs ordinary materials) */
const TH_PIECES={maths:['rune','Rune stone'],reason:['shield','Shield wall'],english:['prow','Dragon prow'],puzzles:['mead','Mead hall roof']};
/* one building brief a day, shown after the Trial Hall with a teaser for tomorrow (index = getDay()) */
const TH_COMM=[
 {t:'Free build: make anything you like. It is a rest day.',s:'a free build for the rest day'},
 {t:"Nanna needs a kennel for Murphy that Millie the cat cannot climb. Four walls, a door and a roof.",s:"a kennel for Murphy"},
 {t:'The hens would like a snug henhouse with a roof that keeps off the rain.',s:'a snug henhouse'},
 {t:'Build a longship: a long hull, a mast and a big sail.',s:'a longship'},
 {t:'Ember wants a lookout tower to watch the sea. Make it tall.',s:'a lookout tower'},
 {t:'Build a mead hall for the Friday feast. Long walls and a long roof.',s:'a mead hall'},
 {t:'Build your best fort. Take your time, it is the weekend.',s:'your best fort'}];

const Trial=(function(){
  const rr=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const sg=n=>n<0?'−'+(-n):String(n);
  const fr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const mixedH=(w,n,d)=>`<span class="frm">${w}</span>${fr(n,d)}`;
  const frFmt=s=>{let m=String(s).match(/^(\d+) (\d+)\/(\d+)$/);if(m)return mixedH(m[1],m[2],m[3]);m=String(s).match(/^(\d+)\/(\d+)$/);return m?fr(m[1],m[2]):s};
  const st=()=>{const s=S.trial=S.trial||{};s.n=s.n||{sessions:0,q:0,ok:0,fast:0,park:0,tyOk:0,tyMiss:0};s.fam=s.fam||{};s.lv=s.lv||{};s.log=s.log||[];s.days=s.days||[];return s};

  /* ---------- v2.23.0: measurement. Daily history (fresh questions only), the error queue, weakness weighting, statistics ---------- */
  const mx=()=>{const s=st();s.daily=s.daily||{};s.queue=s.queue||[];s.miss=s.miss||{};s.reviews=s.reviews||[];s.paper=s.paper||[];return s};
  const dayRec=()=>{const m=mx(),d=today();if(!m.daily[d]){m.daily[d]={q:0,ok:0,ms:0,slow:0,park:0,began:0,fin:0,rep:0,repOk:0,fam:{},ctx:{}};const ks=Object.keys(m.daily).sort();while(ks.length>70)delete m.daily[ks.shift()]}return m.daily[d]};
  const smartOn=()=>!(S.settings&&S.settings.smart===false);
  const revSlots=()=>{const v=S.settings&&S.settings.revSlots;return v==null||v===''?3:+v};
  const REVPOS=[[],[3],[2,5],[2,5,8],[1,3,5,7]];
  /* sums of fresh-question stats for days between fromAgo and toAgo days ago (0 is today); one family or everything */
  function agg(fromAgo,toAgo,famId){
    const m=mx(),r={a:0,ok:0,ms:0,lv:0,ra:0,rok:0,slow:0,park:0,began:0,fin:0,days:0};
    for(const d in m.daily){const k=daysBetween(d,today());if(k<fromAgo||k>toAgo)continue;const x=m.daily[d];
      if(famId){const f=x.fam[famId];if(f&&(f[0]||f[4])){r.a+=f[0];r.ok+=f[1];r.ms+=f[2];r.lv+=f[3];r.ra+=f[4];r.rok+=f[5];if(f[0])r.days++}}
      else{r.a+=x.q;r.ok+=x.ok;r.ms+=x.ms;r.ra+=x.rep;r.rok+=x.repOk;r.slow+=x.slow;r.park+=x.park;r.began+=x.began;r.fin+=x.fin;for(const k in x.fam)r.lv+=x.fam[k][3];if(x.q)r.days++}}
    return r}
  function wilson(k,n,z){if(!n)return [0,1];const p=k/n,z2=z*z,den=1+z2/n,c=p+z2/(2*n),h=z*Math.sqrt(p*(1-p)/n+z2/(4*n*n));return [(c-h)/den,(c+h)/den]}
  /* how one question type is going, on first tries only. Needs 8 answers before any verdict. */
  function famStat(id){
    const all=agg(0,999,id),a1=agg(0,6,id),a0=agg(7,13,id),n=all.a,acc=n?all.ok/n:null,w=wilson(all.ok,n,1.28);
    let status='few';if(n>=8)status=(acc>=.8&&w[0]>=.62)?'strong':(acc<.6&&w[1]<.78)?'help':'build';
    let trend=null;if(a1.a>=5&&a0.a>=5){const dA=a1.ok/a1.a-a0.ok/a0.a,dL=a1.lv/a1.a-a0.lv/a0.a;trend=(dA>=.1||(dL>=.5&&dA>=-.05))?'up':(dA<=-.1||(dL<=-.5&&dA<=.05))?'down':'flat'}
    return {id,n,ok:all.ok,acc,lo:w[0],hi:w[1],avgLv:n?all.lv/n:null,avgMs:n?all.ms/n:null,ra:all.ra,rok:all.rok,status,trend,days:all.days,recent:a1,prior:a0}}
  /* accuracy for each of the last 14 days (oldest first), null where he did none */
  function spark(id){const m=mx(),o=[];for(let k=13;k>=0;k--){const d=addDays(today(),-k),x=m.daily[d],f=x&&(id?x.fam[id]:null);
    if(id)o.push(f&&f[0]?{d,a:f[0],ok:f[1]}:{d,a:0,ok:0});else o.push(x&&x.q?{d,a:x.q,ok:x.ok}:{d,a:0,ok:0})}return o}
  function missFor(id){const m=(mx().miss[id])||{};return Object.keys(m).filter(k=>m[k]>=2).sort((a,b)=>m[b]-m[a]).slice(0,3).map(k=>({t:k,n:m[k]}))}
  function noteMiss(q,s){
    if(!q.opts||!s.sel)return;const o=s.sel.map(i=>q.opts[i]).filter(x=>x&&!x.ok&&x.why)[0];if(!o)return;
    const t=String(o.why).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().slice(0,110),m=mx().miss[q.fam]=mx().miss[q.fam]||{};
    m[t]=(m[t]||0)+1;const ks=Object.keys(m);if(ks.length>8){ks.sort((a,b)=>m[a]-m[b]);delete m[ks[0]]}}
  /* the error queue: a missed type comes back after 1 day, then 3 days, and leaves after two successes in a row */
  function queueUpdate(q,ok){
    const m=mx(),t=today();let e=m.queue.find(x=>x.id===q.fam);
    if(!ok){const d=addDays(t,1);if(e){e.due=d;e.streak=0;e.lv=q.lv||e.lv}else m.queue.push({id:q.fam,lv:q.lv||1,due:d,streak:0,since:t});
      if(m.queue.length>24)m.queue=m.queue.sort((a,b)=>a.since<b.since?1:-1).slice(0,24)}
    else if(e&&e.due<=t){e.streak++;if(e.streak>=2)m.queue=m.queue.filter(x=>x!==e);else e.due=addDays(t,3)}}
  const dueEntries=()=>{const t=today();return mx().queue.filter(e=>e.due<=t).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0)};
  function wpick(pool){const ws=pool.map(f=>{const s=famStat(f.id);return s.status==='help'?3:s.status==='build'?(s.acc<.7?2:1.3):s.status==='few'?1.4:.6});
    let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){r-=ws[i];if(r<=0)return pool[i]}return pool[pool.length-1]}

  /* ---------- the schedule and the building gate ---------- */
  function enabled(){ if(!S||!S.dragon)return false; if(S.settings&&typeof S.settings.trial==='boolean')return S.settings.trial;
    return /^ruan$/i.test(((S.hero&&S.hero.name)||'').trim()); }
  function todays(){
    const wd=new Date(today()+'T12:00:00').getDay(),want=TH_BY_DAY[wd];
    if(want===null)return {rest:true,key:null,name:'Rest day'};
    const built=want==='mixed'||TH_BUILT.includes(want);
    return {rest:false,want,key:want==='mixed'?'mixed':built?want:'maths',name:TH_NAMES[want==='mixed'?'mixed':built?want:'maths'],fallback:!built&&want!=='mixed',exam:want==='mixed'||!!(S.settings&&S.settings.trialExam)};}
  function geoOn(){ if(!S||!S.dragon)return false; if(S.settings&&typeof S.settings.geo==='boolean')return S.settings.geo;
    return /^merryn$/i.test(((S.hero&&S.hero.name)||'').trim()); }
  const geoDone=()=>!!(S.day&&S.day.geo==='done');
  const geoPending=()=>geoOn()&&!!S.day&&!!S.day.trained&&!geoDone();
  const doneToday=()=>!!(S.day&&S.day.trial==='done');
  function gateOK(){ if(!enabled()||(S.settings&&S.settings.exploreAny))return true; return doneToday()||todays().rest; }
  function pill(){ if(!enabled())return ''; return doneToday()?'Trial Hall done. ':todays().rest?'Rest day. ':'Next: the Trial Hall. '; }
  const dayOf=off=>new Date(new Date(today()+'T12:00:00').getTime()+off*86400000).getDay();
  const commission=off=>TH_COMM[dayOf(off||0)];
  function lamps(dn){ if(!enabled())return ''; const a=!!dn,b=doneToday()||todays().rest;
    return `<em class="lamps" aria-hidden="true"><i class="lamp${a?' on':''}"></i><i class="lamp${b?' on':''}"></i><i class="lamp${a&&b?' on':''}"></i></em>`; }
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
  /* ---------- Verbal Reasoning families (Drop 2). All word lists and puzzles are original. ---------- */
  const COMPSET=new Set('bellflower bellhouse bellwind bellwood bookboard bookcase bookland bookshelf bookwork bowwood breakstone breakwind brushball brushland brushwood brushwork butterball buttercup butterfish butterflower butterfly casebook casewood casework castlework cupboard cupflower cupstone daybook daybreak dayflower dayfly daylight daystar daywork doorbell doorcase doorstone dragonfish dragonfly driftland driftwind driftwood fireball fireboard firebreak fireflower firefly firehouse firelight fireplace fireside firestone firewood firework fishhouse fishwood flowerwork flyball flyflower football footboard footlight footstone footwork hairbrush hairstone hairwood hairwork horsefish horsefly horsefoot horsehair horseshoe horsewood houseball housebreak housefly housework landbook landship landside lighthouse lightship lightwood millboard millhouse millstone millwork moonfish moonflower moonlight moonstone rainbow rainlight sandboard sandcastle sandfish sandflower sandstone sandwood seaboard seafish seaflower seahorse seashell seaside shellfire shellfish shellflower shellwork shipboard shipside shipwork shoebrush shoeflower sideboard snowball snowbell snowbreak snowdrift snowflower snowhouse snowland snowshoe starboard starfish starflower starlight starship starstone stonebow stonebreak stonefish stonewood stonework sunbow sunbreak suncup sunday sunfish sunflower sunland sunlight sunstone toothbrush toothcup toothflower toothwork windball windbreak windfish windflower windmill woodfish woodhorse woodhouse woodland woodside woodstone woodwork workbook workday workhouse workplace workship'.split(' '));
  const COMP_ANS=[['sun','flower'],['moon','light'],['star','fish'],['rain','bow'],['snow','ball'],['wind','mill'],['fire','place'],['sea','shell'],['sand','castle'],['day','break'],['book','case'],['door','bell'],['horse','shoe'],['foot','ball'],['cup','board'],['butter','fly'],['drift','wood'],['dragon','fly'],['tooth','brush'],['hair','brush'],['fire','fly'],['sun','light'],['day','light']];
  const COMP_POOL='sun moon star rain snow wind fire sea sand day light flower fish shell bow ball place mill break castle brush tooth hair book case bell door horse shoe foot cup board butter fly drift wood dragon shelf ship land side stone work house'.split(' ');
  const SYN=[
    {id:'brave',d:'feel',w:['brave','bold','courageous','fearless']},{id:'afraid',d:'feel',w:['frightened','scared','terrified','petrified']},
    {id:'calm',d:'feel',w:['calm','tranquil','serene','peaceful']},{id:'angry',d:'feel',w:['angry','furious','irate','enraged']},
    {id:'happy',d:'feel',w:['happy','joyful','cheerful','delighted']},{id:'sad',d:'feel',w:['sad','unhappy','miserable','gloomy']},
    {id:'tired',d:'feel',w:['tired','weary','exhausted','drained']},{id:'hungry',d:'feel',w:['hungry','starving','ravenous','famished']},
    {id:'tiny',d:'size',w:['tiny','minute','miniature','petite']},{id:'huge',d:'size',w:['huge','enormous','gigantic','colossal']},
    {id:'quick',d:'size',w:['quick','rapid','swift','speedy']},{id:'brief',d:'size',w:['brief','short','concise','succinct']},{id:'ancient',d:'size',w:['ancient','old','aged','antique']},
    {id:'clever',d:'char',w:['clever','intelligent','astute','shrewd']},{id:'stubborn',d:'char',w:['stubborn','obstinate','headstrong','unyielding']},
    {id:'generous',d:'char',w:['generous','charitable','benevolent','giving']},{id:'dull',d:'char',w:['dull','boring','tedious','monotonous']},
    {id:'strange',d:'char',w:['strange','peculiar','unusual','bizarre']},{id:'dirty',d:'char',w:['dirty','filthy','grubby','grimy']},
    {id:'rich',d:'char',w:['rich','wealthy','affluent','prosperous']},{id:'fragile',d:'char',w:['fragile','delicate','brittle','flimsy']},
    {id:'begin',d:'act',w:['begin','start','commence','initiate']},{id:'finish',d:'act',w:['finish','end','conclude','complete']},
    {id:'shout',d:'act',w:['shout','yell','bellow','holler']},{id:'whisper',d:'act',w:['whisper','murmur','mutter','mumble']},
    {id:'look',d:'act',w:['gaze','stare','peer','glare']},{id:'walk',d:'act',w:['stroll','amble','wander','saunter']},
    {id:'reply',d:'act',w:['reply','answer','respond','retort']},{id:'protect',d:'act',w:['protect','guard','defend','shield']},
    {id:'scatter',d:'act',w:['scatter','spread','disperse','sprinkle']},
    {id:'gift',d:'thing',w:['gift','present','donation','offering']},{id:'rubbish',d:'thing',w:['rubbish','garbage','waste','litter']},
    {id:'journey',d:'thing',w:['journey','voyage','trip','expedition']},{id:'enemy',d:'thing',w:['enemy','foe','rival','adversary']},
    {id:'danger',d:'thing',w:['danger','peril','hazard','threat']},{id:'ruler',d:'thing',w:['ruler','monarch','sovereign','emperor']}];
  const GEO_OPP=[['tiny','huge'],['happy','sad'],['begin','finish'],['shout','whisper'],['calm','angry'],['brave','afraid']];
  const gById=id=>SYN.find(g=>g.id===id);
  const ODD=[
    {id:'birds',w:['eagle','raven','sparrow','falcon','robin','owl','swan']},{id:'trees',w:['oak','birch','willow','pine','maple','elm']},
    {id:'metals',w:['iron','copper','silver','tin','gold','zinc']},{id:'planets',w:['Mars','Venus','Saturn','Jupiter','Neptune','Uranus']},
    {id:'tools',w:['hammer','chisel','saw','spanner','drill','axe']},{id:'instruments',w:['drum','flute','harp','violin','trumpet','piano']},
    {id:'gods',w:['Odin','Thor','Loki','Freya','Tyr','Baldr']},{id:'shapes',w:['circle','triangle','square','hexagon','oval','pentagon']},
    {id:'weather',w:['rain','snow','hail','fog','thunder','frost']},{id:'fruit',w:['apple','pear','plum','cherry','grape','peach']},
    {id:'body',w:['elbow','knee','wrist','ankle','shoulder','hip']},{id:'vehicles',w:['lorry','bus','tram','van','taxi','scooter']},
    {id:'clothes',w:['scarf','jacket','glove','boot','sock','cloak']},{id:'furniture',w:['table','chair','stool','bench','wardrobe','shelf']},
    {id:'insects',w:['bee','ant','wasp','beetle','moth','cricket']},{id:'veg',w:['carrot','leek','onion','turnip','cabbage','parsnip']}];
  const ODD_CLOSE=[['birds','insects'],['fruit','veg'],['tools','instruments'],['metals','tools'],['trees','fruit']];
  const oddById=id=>ODD.find(g=>g.id===id);
  const NAMES=['Freya','Leif','Sigrid','Bjorn','Astrid','Erik','Ingrid','Gunnar','Thora','Olaf','Helga','Ragnar'];
  const CMP=[['taller','shorter','tallest','shortest','tall'],['older','younger','oldest','youngest','old'],['faster','slower','fastest','slowest','fast'],['heavier','lighter','heaviest','lightest','heavy'],['stronger','weaker','strongest','weakest','strong']];
  const ordn=n=>['first','second','third','fourth','fifth'][n-1];
  const CODE_WORDS=['EMBER','RAVEN','DRAGON','SHIELD','FJORD','HAMMER','LONGSHIP','THUNDER','ISLAND','TREASURE','VIKING','SAGA','RUNES','HELMET','ANCHOR','FOREST','WINTER','BRIDGE'];
  const shiftWord=(w,k)=>w.split('').map(c=>String.fromCharCode((c.charCodeAt(0)-65+k+260)%26+65)).join('');
  const toks=a=>a.map(w=>({v:w,t:w}));

  const VERBAL=[
   {id:'compound',name:'Joining words',first:'Try each word with each other word, out loud. Does it make one real word?',
    gen(lv){
      let a,b,ds,bad,tries=0;
      do{[a,b]=pick(COMP_ANS);ds=shuffle(COMP_POOL.filter(w=>w!==a&&w!==b)).slice(0,4);const all=[a,b].concat(ds);bad=false;
        for(const x of all)for(const y of all)if(x!==y&&COMPSET.has(x+y)&&!(x===a&&y===b))bad=true;tries++}while(bad&&tries<500);
      const o=[{v:a,t:a,ok:true,why:''},{v:b,t:b,ok:true,why:''}].concat(ds.map(w=>({v:w,t:w,ok:false,why:`"${w}" does not join with any other word here to make a real word.`})));
      return {html:'Choose the <b>two</b> words that join together to make one new word.',kind:'multi',n:2,opts:shuffle(o),expl:`${a} and ${b} join to make "${a+b}".`}}},
   {id:'synonym',name:'Same meaning',first:'Say the word in a sentence. Then ask: which option could take its place?',
    gen(lv){
      const g=pick(SYN),t=pick(g.w),s=pick(g.w.filter(x=>x!==t));
      const others=SYN.filter(x=>x!==g),same=shuffle(others.filter(x=>x.d===g.d)),diff=shuffle(others.filter(x=>x.d!==g.d));
      const ordr=lv>=3?same.concat(diff):diff.concat(same);
      const ds=ordr.slice(0,4).map(x=>pick(x.w));
      const o=[{v:s,t:s,ok:true,why:''}].concat(ds.map(w=>({v:w,t:w,ok:false,why:`"${w}" means something different from "${t}".`})));
      return {html:`Which word means the <b>same</b> as <b>${t}</b>?`,kind:'choice',opts:shuffle(o),expl:`"${s}" and "${t}" mean nearly the same thing.`}}},
   {id:'opposite',name:'Opposite meaning',first:'Think of what the word means first. Then look for its opposite. A word that means the same is a trap.',
    gen(lv){
      const pr=pick(GEO_OPP),flip=Math.random()<.5,g1=gById(flip?pr[1]:pr[0]),g2=gById(flip?pr[0]:pr[1]);
      const t=pick(g1.w),a=pick(g2.w),syn=pick(g1.w.filter(x=>x!==t));
      const far=shuffle(SYN.filter(x=>x.d!==g1.d&&x.d!==g2.d)),ds=far.slice(0,3).map(x=>pick(x.w));
      const o=[{v:a,t:a,ok:true,why:''},{v:syn,t:syn,ok:false,why:`"${syn}" means the same as "${t}", not the opposite.`}].concat(ds.map(w=>({v:w,t:w,ok:false,why:`"${w}" is not the opposite of "${t}".`})));
      return {html:`Which word means the <b>opposite</b> of <b>${t}</b>?`,kind:'choice',opts:shuffle(o),expl:`"${a}" is the opposite of "${t}".`}}},
   {id:'odd',name:'Odd one out',first:'Find the group first. Say what four of them have in common. The odd one is left over.',
    gen(lv){
      let gA,gB;if(lv>=3&&Math.random()<.8){const pr=pick(ODD_CLOSE),f=Math.random()<.5;gA=oddById(f?pr[1]:pr[0]);gB=oddById(f?pr[0]:pr[1])}
      else{gA=pick(ODD);do{gB=pick(ODD)}while(gB===gA||ODD_CLOSE.some(p=>p.includes(gA.id)&&p.includes(gB.id)))}
      const four=shuffle(gA.w).slice(0,4),odd=pick(gB.w);
      const o=four.map(w=>({v:w,t:w,ok:false,why:`"${w}" belongs with the others. The odd one is not in their group.`})).concat([{v:odd,t:odd,ok:true,why:''}]);
      return {html:'Which word is the <b>odd one out</b>?',kind:'choice',opts:shuffle(o),expl:`${four.join(', ')} are all ${gA.id}. "${odd}" is ${gB.id}.`}}},
   {id:'deduce',name:'Who is it?',first:'Draw a short line. Put each person on it as you read each clue. Then read the line.',
    gen(lv){
      const n=lv<=2?3:lv<=3?4:5,ppl=shuffle(NAMES).slice(0,n),c=pick(CMP),rank=ppl;   /* rank[0] has the most */
      const sts=[];for(let i=0;i<n-1;i++){const flip=Math.random()<.5;sts.push(flip?`${rank[i+1]} is ${c[1]} than ${rank[i]}.`:`${rank[i]} is ${c[0]} than ${rank[i+1]}.`)}
      const clues=shuffle(sts);
      let pos,ask;const r=Math.random();
      if(lv<=2){pos=r<.5?1:n;}else{pos=r<.34?1:r<.67?n:rr(2,n-1)}
      ask=pos===1?c[2]:pos===n?c[3]:`${ordn(pos)} ${c[2]}`;
      const ans=rank[pos-1];
      const people=ppl.slice(),extras=shuffle(NAMES.filter(x=>!ppl.includes(x))).slice(0,Math.max(0,5-n));
      const o=shuffle(people.map(p=>({v:p,t:p,ok:p===ans,why:p===ans?'':`${p} is ${ordn(rank.indexOf(p)+1)} from the ${c[2]}, not ${ordn(pos)}.`})));
      return {html:`${clues.join(' ')}<br><br>Who is the <b>${pos===1||pos===n?ask:ask}</b>?`,kind:'choice',opts:o,expl:`Put them in a line from ${c[2]} to ${c[3]}: ${rank.join(', ')}. So ${ans} is ${pos===1?'the '+c[2]:pos===n?'the '+c[3]:'the '+ask}.`}}},
   {id:'code',name:'Secret code',first:'Look at the first letter in the example. How far did it move, and which way? Check one more letter. Then use the same move.',
    gen(lv){
      const k=lv<=1?1:lv<=2?pick([1,2]):lv<=3?pick([2,3,-1]):pick([3,-2,4,-3]);
      const ws=shuffle(CODE_WORDS.filter(w=>w.length<=(lv<=2?6:8)));const ex=ws[0],tg=ws[1];
      const right=shiftWord(tg,k),dirn=k>0?'forward':'back',m=Math.abs(k);
      const lastOff=right.slice(0,-1)+String.fromCharCode((right.charCodeAt(right.length-1)-65+1)%26+65);
      const o=opts(right,[[shiftWord(tg,-k),'The letters moved the other way. Look at which way the example moved.'],[shiftWord(tg,k>0?k+1:k-1),'The letters moved one step too far.'],[shiftWord(tg,k>0?k-1:k+1),'The letters moved one step too few.'],[lastOff,'The last letter is one out. Check every letter, not just the first few.'],[tg.split('').reverse().join(''),'This only turns the word round. The code moves each letter.']],v=>v);
      return {html:`In a secret code, every letter moves ${m} place${m>1?'s':''} ${dirn} in the alphabet.<br><br>So <b>${ex}</b> is written as <b>${shiftWord(ex,k)}</b>.<br><br>How is <b>${tg}</b> written in the same code?`,kind:'choice',opts:o,expl:`Each letter moves ${m} place${m>1?'s':''} ${dirn}. ${tg.split('').map((c,i)=>c+'→'+right[i]).join(', ')}. So ${tg} is written as ${right}.`}}}
  ];
  /* ---------- English: original questions only (words, sentences and passages written for this game) ---------- */
  const EN_WORDS=[
   ['reluctant','unwilling and not sure you want to','She was reluctant to jump into the cold lake.'],['ancient','very, very old','The ancient castle had stood for a thousand years.'],
   ['cautious','careful to keep away from danger','The cautious fox sniffed the air before stepping out.'],['fragile','easily broken','Wrap the fragile glass in soft paper.'],
   ['generous','happy to give more than is needed','The generous baker gave every child a bun.'],['vast','extremely large','A vast desert stretched in every direction.'],
   ['peculiar','strange or unusual','A peculiar smell drifted up from the cellar.'],['eager','keen and full of excitement','The eager puppy waited by the door.'],
   ['gloomy','dark and rather sad','The gloomy room had no windows.'],['abandon','to leave behind for good','The crew had to abandon the sinking ship.'],
   ['ferocious','fierce and savage','A ferocious growl came from the cave.'],['trudge','to walk slowly with heavy steps','They had to trudge home through the deep snow.'],
   ['gleam','to shine softly','Her armour began to gleam in the sunrise.'],['obvious','easy to see or understand','The answer was obvious once he looked again.'],
   ['rapid','happening very quickly','The rapid river swept the log away.'],['scarce','hard to find, with not enough to go round','Food was scarce in the long winter.'],
   ['sturdy','strong and well made','The sturdy bridge held the weight of the wagon.'],['timid','shy and easily frightened','The timid fawn hid behind its mother.'],
   ['vanish','to disappear suddenly','The magician made the coin vanish.'],['weary','very tired','The weary travellers rested by the fire.'],
   ['conceal','to hide something','She tried to conceal the present behind her back.'],['dwell','to live in a place','Dragons dwell high in the mountains.'],
   ['fortunate','lucky','We were fortunate to find shelter.'],['humble','not proud or boastful','Despite his fame, he stayed humble.'],
   ['loyal','faithful to your friends, always','The loyal hound never left his master\'s side.'],['noble','honourable and brave','The noble knight returned the stolen purse.'],
   ['ponder','to think about something carefully','He pondered the riddle all afternoon.'],['quarrel','an angry argument','The two brothers had a quarrel over the map.'],
   ['refuge','a safe place to shelter','The cave offered refuge from the storm.'],['tranquil','calm and peaceful','The lake was tranquil at dawn.']];
  const EN_PUNCT=[
   ["The dragon's wings were wider than the barn.","The dragons wings were wider than the barn.","The dragons' wing's were wider than the barn.","The dragon's wings, were wider than the barn."],
   ['"Where are you going?" asked Mum.','"Where are you going"? asked Mum.','"Where are you going?" Asked Mum.','Where are you going? asked Mum.'],
   ['We packed bread, cheese, apples and a flask of tea.','We packed bread cheese apples and a flask of tea.','We packed, bread cheese apples and a flask of tea.','We packed bread, cheese, apples, and a flask, of tea.'],
   ['On Tuesday, Freya sailed to Iceland.','on Tuesday, Freya sailed to iceland.','On Tuesday, Freya sailed to Iceland','On Tuesday Freya, sailed to Iceland.'],
   ['It was cold, so we lit a fire.','It was cold so, we lit a fire.','It was cold, so we lit a fire','it was cold, so we lit a fire.'],
   ['"Run!" shouted Leif. "The bridge is falling!"','"Run"! shouted Leif. "The bridge is falling"!','"Run!" shouted Leif "The bridge is falling!"','Run! shouted Leif. The bridge is falling!'],
   ["My sister's friends brought three cakes.","My sisters friends brought three cakes.","My sister's friend's brought three cakes.","My sister's friends, brought three cakes."],
   ['The children, who were tired, went to bed early.','The children who were tired, went to bed early.','The children, who were tired went to bed early.','The children who, were tired, went to bed early.'],
   ['Are you ready to begin?','Are you ready to begin.','are you ready to begin?','Are you ready, to begin?'],
   ['Amy said, "I\'ve lost my gloves."','Amy said, "Ive lost my gloves."','Amy said, "I\'ve lost my gloves".','Amy said "I\'ve lost my gloves."'],
   ['After the storm, the fishermen mended their nets.','After the storm the fishermen, mended their nets.','after the storm, the fishermen mended their nets.','After the storm, the fishermen mended their nets'],
   ['There were twelve eggs; only three were cracked.','There were twelve eggs, only three were cracked.','There were twelve eggs: only, three were cracked.','There were twelve eggs; Only three were cracked.']];
  const EN_HOMO=[
   ['___ going to the beach tomorrow.',"They're",['Their','There']],['The dragon guarded ___ treasure.','its',["it's","its'"]],['Put the books over ___.','there',['their',"they're"]],
   ['She wanted ___ ride the horse.','to',['too','two']],['It was ___ cold to swim.','too',['to','two']],['I have ___ brothers.','two',['to','too']],
   ['We ___ late for school.','were',['where','wear']],['___ did you leave your coat?','Where',['Were','Wear']],['I will ___ my warm hat.','wear',['where','were']],
   ['___ boots are these?','Whose',["Who's","Whos'"]],['___ my best friend.',"You're",['Your','Youre']],['Is this ___ pencil?','your',["you're",'youre']],
   ['She ran faster ___ him.','than',['then','thin']],['First we ate, ___ we slept.','then',['than','them']],["Don't ___ the window.",'break',['brake','brack']],
   ['The rain will ___ the match.','affect',['effect','afect']],['We ___ the castle on the hill.','passed',['past','pasted']]];
  const EN_POS=[
   [['The','det'],['brave','adj'],['knight','noun'],['carried','verb'],['a','det'],['heavy','adj'],['shield','noun']],
   [['Dragons','noun'],['sleep','verb'],['soundly','adverb'],['beneath','prep'],['the','det'],['mountains','noun']],
   [['The','det'],['tired','adj'],['sailors','noun'],['quickly','adverb'],['lowered','verb'],['the','det'],['sails','noun']],
   [['A','det'],['tiny','adj'],['mouse','noun'],['nibbled','verb'],['the','det'],['golden','adj'],['cheese','noun']],
   [['She','pron'],['whispered','verb'],['softly','adverb'],['and','conj'],['the','det'],['dragon','noun'],['listened','verb']],
   [['Heavy','adj'],['rain','noun'],['fell','verb'],['on','prep'],['the','det'],['old','adj'],['village','noun']],
   [['The','det'],['clever','adj'],['fox','noun'],['slipped','verb'],['silently','adverb'],['through','prep'],['the','det'],['dark','adj'],['forest','noun']],
   [['Brave','adj'],['warriors','noun'],['sang','verb'],['loudly','adverb'],['and','conj'],['marched','verb'],['proudly','adverb']],
   [['The','det'],['young','adj'],['girl','noun'],['opened','verb'],['the','det'],['creaking','adj'],['door','noun'],['slowly','adverb']],
   [['Their','det'],['enormous','adj'],['ship','noun'],['sailed','verb'],['across','prep'],['the','det'],['icy','adj'],['sea','noun']],
   [['Thunder','noun'],['rumbled','verb'],['and','conj'],['lightning','noun'],['flashed','verb'],['above','prep'],['the','det'],['hills','noun']],
   [['The','det'],['baker','noun'],['kneaded','verb'],['the','det'],['sticky','adj'],['dough','noun'],['carefully','adverb']],
   [['Gentle','adj'],['waves','noun'],['washed','verb'],['over','prep'],['the','det'],['smooth','adj'],['stones','noun']],
   [['We','pron'],['eagerly','adverb'],['climbed','verb'],['the','det'],['steep','adj'],['grassy','adj'],['hill','noun']]];
  const EN_POSNAME={noun:'nouns',verb:'verbs',adj:'adjectives',adverb:'adverbs'},EN_POSHELP={noun:'A noun names a person, place or thing.',verb:'A verb is an action or a state: something that is done or happens.',adj:'An adjective describes a noun.',adverb:'An adverb tells you how, when or where something is done.'};
  const EN_PASS=[
   {t:'The Lighthouse Keeper',s:['Old Mara had kept the lighthouse on Gull Rock for forty winters.','Every evening, whatever the weather, she climbed the one hundred and twelve steps to light the great lamp.','Tonight the wind howled like a hungry wolf and the sea threw itself against the rocks.','Her knees ached, but she did not stop, for she knew that somewhere out in the dark a ship was looking for her light.','At the top she trimmed the wick with steady hands and the lamp flared into life.','Far below, a small fishing boat turned its bow towards the glow and found the safe way home.'],
    ev:[{q:'Which <b>two</b> sentences show that Mara is determined?',show:[1,2,3,4,5],ok:[1,3],expl:'She climbs the steps whatever the weather, and she carries on even though her knees ache.'},{q:'Which <b>two</b> sentences show that Mara\'s work matters to other people?',show:[0,2,3,4,5],ok:[3,5],expl:'A ship is looking for her light, and a boat uses it to find the way home.'}],
    cp:[{q:'What does <b>trimmed the wick</b> most likely mean?',ok:'cut the burning thread of the lamp so it burns well',wrong:['painted the wick a bright colour','lit the lamp with a match','washed the glass of the lamp'],expl:'The wick is the thread that burns in a lamp. Trimming it means cutting it to the right length.'},{q:'Why does the writer say the wind howled <b>like a hungry wolf</b>?',ok:'to show the wind was fierce and frightening',wrong:['to show that wolves lived on the rock','to show that Mara was hungry','to show that the wind was quiet'],expl:'A howling wolf sounds wild and fierce, so the comparison makes the wind sound fierce too.'}]},
   {t:'The Plank',s:['Bjorn ran his thumb along the curved plank and frowned.','It was smooth enough, but the grain twisted like a river bend, and a twisted plank would not last one winter at sea.','His father, Arne, had taught him to listen to the wood before he cut it.','"Wood tells the truth," Arne would say, "but only to those who are patient."','So Bjorn set the plank aside, fetched a fresh log from the pile and began again.','By dusk his arms trembled, yet the new plank lay beside the keel as straight as a spear.'],
    ev:[{q:'Which <b>two</b> sentences show that Bjorn takes care over his work?',show:[1,2,3,4,5],ok:[1,4],expl:'He spots that the grain is twisted and would not last, and he starts again with fresh wood.'}],
    cp:[{q:'What does <b>the grain twisted like a river bend</b> tell us?',ok:'the lines in the wood curved and were uneven, so it would be weak',wrong:['the plank was wet from the river','the plank was too short for the boat','Bjorn had cut the plank in a curve on purpose'],expl:'The grain is the pattern of lines in the wood. Twisting lines make the plank weak.'},{q:'What does <b>patient</b> mean as Arne uses it?',ok:'willing to wait calmly and take your time',wrong:['good at running fast','very strong','often in a bad mood'],expl:'Arne says the wood only tells the truth to people who wait and listen.'}]},
   {t:'The Dragon in the Cellar',s:['Nobody in the village of Hollow Hill had seen a dragon for a hundred years, so when Tilda heard scratching in the cellar she assumed it was rats.','She crept down the creaking steps with a candle trembling in her hand.','The scratching stopped.','Two amber eyes, each as large as a dinner plate, blinked at her from the shadows.','Tilda should have screamed, but curiosity was stronger than fear.','"You are rather small for a dragon," she whispered.','The creature huffed a tiny curl of smoke, which she took to mean that it agreed.'],
    ev:[{q:'Which <b>two</b> sentences show that Tilda is curious rather than frightened?',show:[0,1,4,5,6],ok:[4,5],expl:'Curiosity is stronger than her fear, and she speaks to the creature as if it were an ordinary visitor.'}],
    cp:[{q:'Why did Tilda first think the scratching was <b>rats</b>?',ok:'nobody had seen a dragon in the village for a hundred years',wrong:['rats had eaten the candle','the creature was as small as a rat','her mother had told her about rats'],expl:'The first sentence says no dragon had been seen for a hundred years, so a dragon was the last thing she expected.'},{q:'What does <b>assumed</b> mean?',ok:'supposed something without checking',wrong:['was told for certain','was frightened by','looked at carefully'],expl:'She supposed it was rats, but she had not looked yet.'}]},
   {t:'A Storm Coming',s:['The morning broke cold and grey upon the wide Atlantic, and the little brig tossed and pitched like a cork upon the swell.','Old Captain Harding stood at the helm, his weather-beaten face turned towards the horizon, where a bank of dark cloud was slowly rising.','"We shall have a storm before nightfall, lads," said he, in a voice that was calm and grave.','The men looked at one another in silence, for they knew well that the captain was seldom wrong.','Without a word of complaint they went about their tasks, reefing the sails and lashing the barrels fast to the deck.'],
    ev:[{q:'Which <b>two</b> sentences show that the crew trusted the captain?',show:[0,1,2,3,4],ok:[3,4],expl:'They know he is seldom wrong, and they get on with their work without complaining.'}],
    cp:[{q:'What does <b>seldom</b> mean?',ok:'not often',wrong:['very often','never ever','almost always'],expl:'"Seldom wrong" means he was not often wrong.'},{q:'What does <b>tossed and pitched like a cork</b> tell us about the brig?',ok:'it was bobbing about on the waves',wrong:['it was made of cork','it was sailing smoothly','it was sinking fast'],expl:'A cork floats and bobs about on the water, so the ship was being thrown about by the sea.'}]},
   {t:'How Bees Make Honey',s:['A honeybee visits hundreds of flowers each day, sipping a sugary liquid called nectar.','She stores the nectar in a special stomach and carries it back to the hive.','There, worker bees pass the nectar from mouth to mouth until it thickens.','The bees then spread it into wax cells and fan it with their wings to dry it out.','Once the honey is ready, the cells are sealed with wax to keep it fresh.','A single bee makes only about one twelfth of a teaspoon of honey in her whole life.'],
    ev:[{q:'Which <b>two</b> sentences explain how the nectar becomes thicker?',show:[0,1,2,3,4],ok:[2,3],expl:'Passing it from bee to bee thickens it, and fanning it with wings dries it out.'}],
    cp:[{q:'What does the last sentence suggest about making honey?',ok:'it takes the work of a very large number of bees',wrong:['it is very easy for one bee to do','bees only make honey in summer','honey is not worth collecting'],expl:'One bee makes a tiny amount, so a jar of honey needs the work of very many bees.'},{q:'Why do the bees <b>fan</b> the wax cells with their wings?',ok:'to help the honey dry out',wrong:['to keep themselves cool','to scare away other insects','to make the wax melt'],expl:'The passage says they fan it "to dry it out".'}]},
   {t:'The Trip',s:['Ruby had waited all term for the school trip, and now it was raining so hard that she could barely see the minibus through the window.','"It will be cancelled," she muttered, sliding down in her chair.','Mr Okafor, however, was already pulling on his wellington boots.','"A little water never hurt anyone," he said with a grin, handing round waterproofs.','Ruby sighed, but she took one, and by the time they reached the gate she was surprised to find herself smiling.'],
    ev:[{q:'Which <b>two</b> sentences show that Mr Okafor is cheerful and positive?',show:[0,1,2,3,4],ok:[2,3],expl:'He is already getting ready, and he grins and jokes about the rain.'}],
    cp:[{q:'What does the word <b>however</b> do in the third sentence?',ok:'it shows that Mr Okafor feels differently from Ruby',wrong:['it shows that the rain had stopped','it shows that Ruby agrees with him','it tells us the trip was cancelled'],expl:'"However" signals a contrast: Ruby is gloomy but Mr Okafor is getting ready.'},{q:'How do Ruby\'s feelings change in the passage?',ok:'she goes from disappointed to cheerful',wrong:['she goes from excited to bored','she stays angry all the way through','she goes from cheerful to frightened'],expl:'She starts out sure the trip is spoilt, and ends up smiling.'}]}];
  const enPass=(p,extra)=>`<div class="th-pass"><b>${esc(p.t)}</b>${p.s.map((x,i)=>`<p><span class="th-sn">${i+1}</span> ${esc(x)}</p>`).join('')}</div>${extra}`;
  const ENGLISH=[
   {id:'vocab',name:'Word meanings',first:'Read the sentence. Put each meaning in place of the word. Which one still makes sense?',
    gen(lv){const w=pick(EN_WORDS),others=shuffle(EN_WORDS.filter(x=>x!==w)).slice(0,3);
      const o=[{v:w[1],t:w[1],ok:true,why:''}].concat(others.map(x=>({v:x[1],t:x[1],ok:false,why:`That is what "${x[0]}" means.`})));
      return {html:`<div class="th-pass"><p>${esc(w[2]).replace(new RegExp('('+w[0]+'\\w*)','i'),'<b>$1</b>')}</p></div>What does the word in <b>bold</b> mean?`,opts:shuffle(o),expl:`"${w[0]}" means ${w[1]}.`}}},
   {id:'punct',name:'Punctuation',first:'Read each one out loud. Look at capital letters, commas, speech marks and full stops.',
    gen(lv){const it=pick(EN_PUNCT),o=it.map((s,i)=>({v:s,t:esc(s),ok:i===0,why:i===0?'':'Something is missing or in the wrong place.'}));
      return {html:'Which sentence is punctuated <b>correctly</b>?',opts:shuffle(o),expl:`Correct: ${esc(it[0])}`}}},
   {id:'homo',name:'Choose the right word',first:'Say the sentence with each word. Which one is spelt for this job?',
    gen(lv){const it=pick(EN_HOMO),o=[it[1]].concat(it[2]).map((v,i)=>({v,t:esc(v),ok:i===0,why:i===0?'':`"${esc(v)}" is a different word with a different job.`}));
      return {html:`Choose the word that fits the gap.<div class="th-pass"><p>${esc(it[0]).replace('___','<b>_____</b>')}</p></div>`,opts:shuffle(o),expl:`"${it[1]}" fits: ${it[0].replace('___',it[1])}`}}},
   {id:'pos',name:'Types of word',first:'Say what each word does in the sentence. Is it a name, an action, a describing word?',
    gen(lv){const sent=pick(EN_POS);let kind,pool,g=0;
      do{kind=pick(['noun','verb','adj','adverb']);pool=sent.filter(w=>w[1]===kind);g++}while(pool.length<2&&g<40);
      const right=shuffle(pool).slice(0,2),other=shuffle(sent.filter((w,i,arr)=>w[1]!==kind&&arr.findIndex(x=>x[0]===w[0])===i)).slice(0,3);
      const txt=sent.map(w=>w[0]).join(' ').replace(/^(.)/,c=>c)+'.',o=right.map(w=>({v:w[0],t:w[0],ok:true,why:''})).concat(other.map(w=>({v:w[0],t:w[0],ok:false,why:`"${esc(w[0])}" is not ${kind==='adj'?'an adjective':'a'+(kind==='adverb'?'n adverb':' '+kind)}.`})));
      return {html:`<div class="th-pass"><p>${esc(txt)}</p></div>Choose the <b>two ${EN_POSNAME[kind]}</b> in this sentence.<br><small>${EN_POSHELP[kind]}</small>`,kind:'multi',n:2,opts:shuffle(o),expl:`The ${EN_POSNAME[kind]} here are ${right.map(w=>'"'+w[0]+'"').join(' and ')}.`}}},
   {id:'evid',name:'Finding evidence',first:'Read the whole passage once. Then go back and find the sentences that prove it.',
    gen(lv){const p=pick(EN_PASS),e=pick(p.ev),o=e.show.map(i=>({v:i,t:esc(p.s[i]),ok:e.ok.includes(i),why:e.ok.includes(i)?'':'This sentence does not prove it.'}));
      return {html:enPass(p,e.q),kind:'multi',n:2,opts:shuffle(o),expl:e.expl}}},
   {id:'comp',name:'Reading closely',first:'Find the part of the passage the question is about. Read the sentences around it.',
    gen(lv){const p=pick(EN_PASS),c=pick(p.cp),o=[{v:c.ok,t:esc(c.ok),ok:true,why:''}].concat(c.wrong.map(w=>({v:w,t:esc(w),ok:false,why:'That does not fit what the passage says.'})));
      return {html:enPass(p,c.q),opts:shuffle(o),expl:c.expl}}}];
  /* ---------- NON-VERBAL REASONING (Drop 4a): original picture questions, all drawn by code ---------- */
  let NV_ID=0;
  const NV_INK='#2a2118',NV_FILL='#2c6a72',NV_BG='#fffaf0';
  const nvSvg=(w,h,inner,defs)=>`<svg class="nvr" viewBox="0 0 ${w} ${h}" role="img" aria-label="A picture puzzle"><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="10" fill="${NV_BG}" stroke="#c9b98f" stroke-width="2"/>${defs||''}${inner}</svg>`;
  const nvPat=()=>{const id='nvh'+(++NV_ID);return {id,def:`<defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="${NV_BG}"/><line x1="0" y1="0" x2="0" y2="7" stroke="${NV_FILL}" stroke-width="3.2"/></pattern></defs>`}};
  const NV_SHAPES=['circle','square','triangle','pentagon','hexagon','star'];
  const NV_FILLS=['o','s','h'],NV_FILLN={o:'empty',s:'solid',h:'striped'};
  const nvPoly=(n,cx,cy,r,rot,star)=>{const pts=[];const m=star?n*2:n;for(let i=0;i<m;i++){const a=(rot-90+i*360/m)*Math.PI/180,rr_=star&&i%2?r*.45:r;pts.push((cx+rr_*Math.cos(a)).toFixed(1)+','+(cy+rr_*Math.sin(a)).toFixed(1))}return pts.join(' ')};
  function nvShape(kind,cx,cy,r,fill,rot,pid){
    const f=fill==='o'?'none':fill==='s'?NV_FILL:`url(#${pid})`,st=`fill="${f}" stroke="${NV_INK}" stroke-width="3" stroke-linejoin="round"`;
    if(kind==='circle')return `<circle cx="${cx}" cy="${cy}" r="${r}" ${st}/>`;
    if(kind==='square')return `<rect x="${cx-r*.85}" y="${cy-r*.85}" width="${r*1.7}" height="${r*1.7}" ${st} transform="rotate(${rot} ${cx} ${cy})"/>`;
    const n=kind==='triangle'?3:kind==='pentagon'?5:kind==='hexagon'?6:5;
    return `<polygon points="${nvPoly(n,cx,cy,r,rot,kind==='star')}" ${st}/>`}
  const nvNames={circle:'circles',square:'squares',triangle:'triangles',pentagon:'pentagons',hexagon:'hexagons',star:'stars'};
  const nvLabel=(kind,fill)=>`${NV_FILLN[fill]} ${nvNames[kind]}`;
  /* one tile with a single shape */
  const nvTile=(kind,fill,rot,size)=>{const p=nvPat();return nvSvg(100,100,nvShape(kind,50,50,size||30,fill,rot||0,p.id),p.def)};
  const nvOpts=(items,correctIdx,whyFn,desc)=>shuffle(items.map((t,i)=>({v:i,t,ok:i===correctIdx,why:i===correctIdx?'':whyFn(i),_d:desc?desc[i]:null})));
  const nvKey=o=>JSON.stringify(o);

  /* 1. odd one out */
  function nvOdd(lv){
    const kind=pick(NV_SHAPES),fill=pick(NV_FILLS);let oddK=kind,oddF=fill,how;
    const mode=lv>=2&&Math.random()<.6?'fill':'shape';
    if(mode==='shape'){const sim=lv>=3?{pentagon:'hexagon',hexagon:'pentagon',circle:'hexagon',square:'pentagon',triangle:'square',star:'pentagon'}[kind]:pick(NV_SHAPES.filter(s=>s!==kind));oddK=sim;how=`Four are ${nvLabel(kind,fill)}. This one is a ${oddK}.`}
    else{oddF=pick(NV_FILLS.filter(f=>f!==fill));how=`Four are ${nvLabel(kind,fill)}. This one is ${NV_FILLN[oddF]}.`}
    const items=[];for(let i=0;i<5;i++)items.push(nvTile(kind,fill,rr(0,359)));const oi=rr(0,4);items[oi]=nvTile(oddK,oddF,rr(0,359));
    return {html:'Four of these shapes belong together. <b>Which one is the odd one out?</b><span class="note" style="display:block">Turning a shape round does not change it.</span>',kind:'single',opts:items.map((t,i)=>({v:i,t,ok:i===oi,why:i===oi?'':`This one fits with the others. ${how.split('.')[0]}.`,_d:i===oi?{k:oddK,f:oddF}:{k:kind,f:fill}})),expl:how,chk:{type:'odd',kind,fill,oddK,oddF,oi}}}

  /* 2. what comes next */
  const nvArrow=(ang,cx,cy,s)=>`<g transform="rotate(${ang} ${cx} ${cy})"><line x1="${cx}" y1="${cy+s}" x2="${cx}" y2="${cy-s}" stroke="${NV_INK}" stroke-width="5" stroke-linecap="round"/><polygon points="${cx},${cy-s-8} ${cx-12},${cy-s+10} ${cx+12},${cy-s+10}" fill="${NV_FILL}" stroke="${NV_INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy+s}" r="6" fill="#d9531e" stroke="${NV_INK}" stroke-width="2"/></g>`;
  const nvDots=(n,s)=>{const pos=[[28,28],[50,28],[72,28],[28,50],[50,50],[72,50],[28,72],[50,72],[72,72]];return pos.slice(0,n).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="${NV_FILL}" stroke="${NV_INK}" stroke-width="2.5"/>`).join('')};
  function nvStrip(tiles){ /* tiles: array of svg-inner strings drawn in 100x100 boxes, last is the question mark */
    const W=tiles.length*108+8;return `<svg class="nvr nvr-strip" viewBox="0 0 ${W} 116" role="img" aria-label="A row of pictures"><rect x="1" y="1" width="${W-2}" height="114" rx="10" fill="${NV_BG}" stroke="#c9b98f" stroke-width="2"/>${tiles.map((t,i)=>`<g transform="translate(${8+i*108},8)"><rect width="100" height="100" rx="8" fill="#fff" stroke="#d8cba8" stroke-width="2"/>${t}</g>`).join('')}</svg>`}
  const nvQ='<text x="50" y="68" text-anchor="middle" font-size="56" font-weight="800" fill="#d9531e">?</text>';
  const nvOptTile=inner=>nvSvg(100,100,inner);
  function nvSeq(lv){
    const t=pick(lv>=2?['turn','count','fill','turn']:['turn','count','fill']);
    if(t==='turn'){
      const step=pick([45,90,135]),dir=Math.random()<.5?1:-1,a0=pick([0,45,90,135,180,225,270,315]);const ang=i=>((a0+dir*step*i)%360+360)%360;
      const tiles=[0,1,2,3].map(i=>nvArrow(ang(i),50,50,22)).concat([nvQ]);const right=ang(4);
      const cand=[right];for(const k of [ang(3),ang(5),ang(4)+180,ang(2),ang(4)+90,ang(4)+45,ang(6)]){const v=((k%360)+360)%360;if(!cand.includes(v)&&cand.length<5)cand.push(v)}
      return {html:'Look at the pattern. <b>Which picture comes next?</b>',diag:nvStrip(tiles),kind:'single',opts:nvOpts(cand.map(a=>nvOptTile(nvArrow(a,50,50,22))),0,i=>`The arrow turns ${step}° each time ${dir>0?'clockwise':'anticlockwise'}. This one does not point the right way.`,cand),expl:`The arrow turns ${step}° ${dir>0?'clockwise':'anticlockwise'} every step, so the next one points ${right}° round from straight up.`,chk:{type:'seq-turn',a0,step,dir,right}}}
    if(t==='count'){
      const step=pick([1,1,2]),s=step===2?1:rr(1,5);const cnt=i=>s+step*i;const right=cnt(4);
      const tiles=[0,1,2,3].map(i=>nvDots(cnt(i))).concat([nvQ]);
      const cand=[right];for(const k of [right-1,right+1,right-step*2,right+step,right+2]){if(k>=1&&k<=9&&!cand.includes(k)&&cand.length<5)cand.push(k)}let g=2;while(cand.length<5){if(!cand.includes(g)&&g<=9)cand.push(g);g++}
      return {html:'Look at the pattern. <b>Which picture comes next?</b>',diag:nvStrip(tiles),kind:'single',opts:nvOpts(cand.map(n=>nvOptTile(nvDots(n))),0,()=>`The dots go up by ${step} each time. This one has the wrong number.`,cand),expl:`There ${cnt(0)===1?'is':'are'} ${cnt(0)}, ${cnt(1)}, ${cnt(2)}, ${cnt(3)} dots, going up by ${step} each time. Next is ${right}.`,chk:{type:'seq-count',s,step,right}}}
    const kind=pick(NV_SHAPES),order=shuffle(NV_FILLS),p=nvPat();
    const fi=i=>order[i%3];const tile=(f,k)=>nvShape(k||kind,50,50,30,f,0,p.id);
    const tiles=[0,1,2,3].map(i=>tile(fi(i))).concat([nvQ]),right=fi(4);
    const cand=[[kind,right]];for(const f of NV_FILLS.filter(x=>x!==right))cand.push([kind,f]);const other=pick(NV_SHAPES.filter(s=>s!==kind));cand.push([other,right]);cand.push([other,fi(3)]);
    return {html:'Look at the pattern. <b>Which picture comes next?</b>',diag:nvStrip(tiles).replace('</svg>',p.def+'</svg>'),kind:'single',opts:nvOpts(cand.map(c=>nvOptTile(nvShape(c[0],50,50,30,c[1],0,p.id)).replace('</svg>',p.def+'</svg>')),0,i=>`The shape stays the same and its fill follows a repeating pattern. This one breaks it.`,cand.map(c=>({k:c[0],f:c[1]}))),expl:`The fill goes ${order.map(f=>NV_FILLN[f]).join(', ')}, then starts again. So the next one is ${NV_FILLN[right]}.`,chk:{type:'seq-fill',order,right,kind}}}

  /* 3. matrix (3 by 3 grid with one missing) */
  function nvMatrix(lv){
    const shapes=shuffle(NV_SHAPES).slice(0,3),fills=shuffle(NV_FILLS),latin=lv>=2&&Math.random()<.7;
    const cell=(r,c)=>latin?{k:shapes[(r+c)%3],f:fills[r]}:{k:shapes[r],f:fills[c]};
    const p=nvPat();let g='';for(let r=0;r<3;r++)for(let c=0;c<3;c++){g+=`<g transform="translate(${8+c*84},${8+r*84})"><rect width="76" height="76" rx="8" fill="#fff" stroke="#d8cba8" stroke-width="2"/>`;if(r===2&&c===2)g+=`<text x="38" y="56" text-anchor="middle" font-size="46" font-weight="800" fill="#d9531e">?</text>`;else{const x=cell(r,c);g+=nvShape(x.k,38,38,22,x.f,0,p.id)}g+='</g>'}
    const right=cell(2,2),cand=[right];const tryAdd=x=>{if(cand.length<5&&!cand.some(y=>y.k===x.k&&y.f===x.f))cand.push(x)};
    tryAdd({k:right.k,f:pick(NV_FILLS.filter(f=>f!==right.f))});tryAdd({k:pick(shapes.filter(s=>s!==right.k)),f:right.f});tryAdd({k:pick(NV_SHAPES.filter(s=>!shapes.includes(s))),f:right.f});
    let guard=0;while(cand.length<5&&guard++<50)tryAdd({k:pick(NV_SHAPES),f:pick(NV_FILLS)});
    return {html:'Each row and column follows a rule. <b>Which picture goes in the empty square?</b>',diag:nvSvg(260,260,g,p.def),kind:'single',opts:nvOpts(cand.map(x=>nvTile(x.k,x.f,0,30)),0,()=>'Check the row and the column. This one does not fit both.',cand),expl:latin?`Each row uses all three shapes and each row has its own fill. The missing one is a ${NV_FILLN[right.f]} ${right.k}.`:`Along a row the shape stays the same, and down a column the fill stays the same. So the missing one is a ${NV_FILLN[right.f]} ${right.k}.`,chk:{type:'matrix',latin,shapes,fills,right}}}

  /* grid shapes (polyominoes) for turning and flipping */
  const pnNorm=cs=>{let mx=Math.min(...cs.map(c=>c[0])),my=Math.min(...cs.map(c=>c[1]));return cs.map(c=>[c[0]-mx,c[1]-my]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
  const pnKey=cs=>JSON.stringify(pnNorm(cs));
  const pnRot=cs=>pnNorm(cs.map(([x,y])=>[-y,x]));      /* quarter turn clockwise (screen y points down) */
  const pnFlipX=cs=>pnNorm(cs.map(([x,y])=>[-x,y]));
  const pnFlipY=cs=>pnNorm(cs.map(([x,y])=>[x,-y]));
  const pnRotN=(cs,n)=>{let c=cs;for(let i=0;i<n;i++)c=pnRot(c);return c};
  const pnChiral=cs=>{const m=pnFlipX(cs),k=pnKey(m);for(let i=0;i<4;i++)if(pnKey(pnRotN(cs,i))===k)return false;return new Set([0,1,2,3].map(i=>pnKey(pnRotN(cs,i)))).size===4};
  function pnRandom(n){for(let t=0;t<500;t++){let cs=[[1,1]];while(cs.length<n){const [x,y]=pick(cs),d=pick([[1,0],[-1,0],[0,1],[0,-1]]),nx=x+d[0],ny=y+d[1];if(nx<0||ny<0||nx>3||ny>3)continue;if(!cs.some(c=>c[0]===nx&&c[1]===ny))cs.push([nx,ny])}cs=pnNorm(cs);const w=Math.max(...cs.map(c=>c[0]))+1,h=Math.max(...cs.map(c=>c[1]))+1;if(w>4||h>4)continue;if(pnChiral(cs)&&w>1&&h>1)return cs}return pnNorm([[0,0],[0,1],[0,2],[1,2],[1,0]].slice(0,4).concat([[2,2]]))}
  function pnDraw(cs,box,opt){box=box||100;const w=Math.max(...cs.map(c=>c[0]))+1,h=Math.max(...cs.map(c=>c[1]))+1,u=Math.min(18,(box-16)/Math.max(w,h)),ox=(box-w*u)/2,oy=(box-h*u)/2;
    return cs.map(([x,y])=>`<rect x="${(ox+x*u).toFixed(1)}" y="${(oy+y*u).toFixed(1)}" width="${u}" height="${u}" fill="${NV_FILL}" stroke="${NV_BG}" stroke-width="2"/>`).join('')+`<rect x="${ox}" y="${oy}" width="${w*u}" height="${h*u}" fill="none" stroke="#c9b98f" stroke-width="0"/>`}
  /* a mark so children can tell which way round the shape is: the cell nearest the top-left corner gets a dot */
  const pnTile=cs=>nvSvg(100,100,pnDraw(cs,100));
  function nvTurn(lv){
    const cs=pnRandom(lv>=3?6:5),mode=pick(['cw','flip','ccw']);
    let right,label;
    if(mode==='cw'){right=pnRot(cs);label='turned a quarter turn clockwise (like a clock hand moving from 12 to 3)'}
    else if(mode==='ccw'){right=pnRotN(cs,3);label='turned a quarter turn anticlockwise (like a clock hand moving from 12 to 9)'}
    else{right=pnFlipX(cs);label='flipped over, as if in a mirror standing to the right of it'}
    const wrongs=[];const all=[['cw',pnRot(cs)],['ccw',pnRotN(cs,3)],['half',pnRotN(cs,2)],['flipx',pnFlipX(cs)],['flipy',pnFlipY(cs)],['same',cs],['flipdiag',pnRot(pnFlipX(cs))],['flipdiag2',pnRotN(pnFlipX(cs),3)]];
    const rk=pnKey(right);const seen=new Set([rk]);const cand=[right];for(const [n,x] of shuffle(all)){const k=pnKey(x);if(!seen.has(k)&&cand.length<5){seen.add(k);cand.push(x)}}
    return {html:`Here is a shape. <b>Which picture shows it ${label}?</b>`,diag:pnTile(cs).replace('class="nvr"','class="nvr nvr-sm"'),kind:'single',opts:nvOpts(cand.map(pnTile),0,()=>'Check this one against the shape cell by cell. It is turned or flipped the wrong way.',cand),expl:`Imagine picking the shape up and ${mode==='flip'?'flipping it over':mode==='cw'?'turning it clockwise':'turning it anticlockwise'}. Only one picture matches every square.`,chk:{type:'turn',cs,mode,right}}}

  /* 4. cubes (isometric stacks): how many cubes make this? */
  function nvCubeSvg(h){
    const W=26,H=15,Z=17,ox=110,oy=40;let s='';const cells=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++)cells.push([x,y,h[y][x]]);
    cells.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
    for(const [x,y,n] of cells)for(let z=0;z<n;z++){const cx=ox+(x-y)*W,cy=oy+(x+y)*H-z*Z;
      s+=`<polygon points="${cx},${cy-H} ${cx+W},${cy} ${cx},${cy+H} ${cx-W},${cy}" fill="#8fd0d8" stroke="${NV_INK}" stroke-width="1.8" stroke-linejoin="round"/>`
       +`<polygon points="${cx-W},${cy} ${cx},${cy+H} ${cx},${cy+H+Z} ${cx-W},${cy+Z}" fill="#2c6a72" stroke="${NV_INK}" stroke-width="1.8" stroke-linejoin="round"/>`
       +`<polygon points="${cx+W},${cy} ${cx},${cy+H} ${cx},${cy+H+Z} ${cx+W},${cy+Z}" fill="#4aa0aa" stroke="${NV_INK}" stroke-width="1.8" stroke-linejoin="round"/>`}
    return nvSvg(220,190,s)}
  function nvCubes(lv){
    let h,tot;do{h=[0,1,2].map(()=>[0,1,2].map(()=>Math.random()<.2?0:rr(1,lv>=3?4:3)));tot=h.flat().reduce((a,b)=>a+b,0)}while(tot<6||tot>(lv>=3?20:14)||h[2][2]===0&&h[2][1]===0);
    const cand=[tot];for(const k of [tot-1,tot+1,tot-2,tot+2,tot-3,tot+3]){if(k>0&&!cand.includes(k)&&cand.length<5)cand.push(k)}
    const visible=(()=>{let v=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++){const n=h[y][x];if(n===0)continue;for(let z=0;z<n;z++){/* top face visible if nothing above; side faces visible if front neighbour lower */let vis=z===n-1||(x+1>2||h[y][x+1]<=z)||(y+1>2||h[y+1][x]<=z);if(vis)v++}}return v})();
    if(cand.length<5)cand.push(tot+4);
    return {html:'This is a stack of cubes. Every tower is solid, with no gaps underneath, even where you cannot see. <b>How many cubes are there altogether?</b>',diag:nvCubeSvg(h),kind:'single',opts:nvOpts(cand.map(n=>`<span class="th-num">${n}</span>`),0,()=>`Count each tower, including the cubes hidden behind the taller ones. The tower heights add up to ${tot}.`,cand),expl:`Add up the heights of the nine towers: ${h.flat().join(' + ')} = ${tot}. Some cubes are hidden behind others, but they are still there.`,chk:{type:'cubes',h,tot,visible}}}

  /* 5. paper folded and cut */
  function nvHole(kind,x,y,dir,s){
    const st=`fill="#fff" stroke="${NV_INK}" stroke-width="2.4" stroke-linejoin="round"`;
    if(kind==='circle')return `<circle cx="${x}" cy="${y}" r="${s}" ${st}/>`;
    return dir>0?`<polygon points="${x-s},${y-s} ${x+s},${y} ${x-s},${y+s}" ${st}/>`:`<polygon points="${x+s},${y-s} ${x-s},${y} ${x+s},${y+s}" ${st}/>`}
  function nvSheet(holes,w,fold){ /* square sheet 100 wide drawn at scale, holes as [x,y,dir] centred coordinates */
    let s=`<rect x="14" y="14" width="${w}" height="${w}" fill="#bfe3e7" stroke="${NV_INK}" stroke-width="3"/>`;
    s+=holes.map(h=>nvHole(h.kind,14+h[0],14+h[1],h[2],8)).join('');
    if(fold)s+=`<line x1="${14+fold}" y1="8" x2="${14+fold}" y2="${22+w}" stroke="#d9531e" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    return s}
  function nvFold(lv){
    const kind=lv>=2&&Math.random()<.65?'tri':'circle';
    const d=rr(14,34),y=rr(22,78);                    /* hole in the folded half: d from the fold (left edge of folded paper) */
    const dir=1;                                      /* triangle points away from the fold */
    const right=[[50+d,y,dir],[50-d,y,-dir]];        /* unfolded square 100 wide, fold at x=50 */
    const mk=(a,b)=>[a,b].filter(Boolean).map(h=>Object.assign([h[0],h[1],h[2]],{kind}));
    const folded=`<rect x="14" y="14" width="50" height="100" fill="#bfe3e7" stroke="${NV_INK}" stroke-width="3"/><line x1="14" y1="8" x2="14" y2="122" stroke="#d9531e" stroke-width="2.5" stroke-dasharray="6 4"/>`+nvHole(kind,14+d,14+y,dir,8);
    const cand=[[[50+d,y,dir],[50-d,y,-dir]]],seen=new Set([JSON.stringify(cand[0])]);const norm=hs=>JSON.stringify(hs.map(h=>[h[0],h[1],kind==='circle'?0:h[2]]).sort());
    const seenN=new Set([norm(cand[0])]);
    const alts=[[[50+d,y,dir]],[[50-d,y,-dir]],[[50+d,y,dir],[50-d,y,dir]],[[50+d,y,dir],[50-d,100-y,-dir]],[[50+d,y,dir],[50-d+rr(8,14),y,-dir]],[[50+d,y,dir],[50-d,y,-dir],[50+d,100-y,dir]],[[50+d,y,dir],[50-(d+rr(6,12)),y,-dir]],[[50+d,y,dir],[50-d,y+rr(14,24),-dir]]];
    for(const a of shuffle(alts)){const k=norm(a);if(!seenN.has(k)&&cand.length<5){seenN.add(k);cand.push(a)}}
    const tile=hs=>nvSvg(128,128,nvSheet(hs.map(h=>Object.assign([h[0],h[1],h[2]],{kind})),100,50).replace(/<line [^>]*stroke-dasharray[^>]*\/>/,'')+'');
    const stem=`<svg class="nvr nvr-fold" viewBox="0 0 180 130" role="img" aria-label="Folded paper with a hole cut out"><rect x="1" y="1" width="178" height="128" rx="10" fill="${NV_BG}" stroke="#c9b98f" stroke-width="2"/><g transform="translate(20,0)">${folded}</g><text x="136" y="70" text-anchor="middle" font-size="12" fill="#5b4d3b">folded in</text><text x="136" y="86" text-anchor="middle" font-size="12" fill="#5b4d3b">half</text></svg>`;
    const tileSvg=hs=>nvSvg(128,128,nvSheet(hs.map(h=>Object.assign([h[0],h[1],h[2]],{kind})),100,0));
    return {html:`A square piece of paper is folded in half along the dashed line. A ${kind==='circle'?'round':'triangle'} hole is cut out, then the paper is opened out flat again. <b>What does it look like?</b>`,diag:stem,kind:'single',opts:nvOpts(cand.map(tileSvg),0,()=>`Unfold it in your head. The hole is cut through both layers, so it appears on both sides of the fold, as a mirror picture.`,cand),expl:`The fold is a mirror. The hole is the same distance from the fold on both sides and at the same height${kind==='tri'?', and the triangle flips to point the other way':''}.`,chk:{type:'fold',kind,d,y,right}}}

  /* 6. hidden shape: which picture has the pattern inside it (same way up) */
  const NV_E=(()=>{const e=[];for(let y=0;y<4;y++)for(let x=0;x<4;x++){if(x<3)e.push([x,y,x+1,y]);if(y<3)e.push([x,y,x,y+1])}return e})();   /* 24 edges of a 4 by 4 dot grid */
  const nvEk=e=>e.join(',');
  function nvEdges(set,col,sw,sc,ox,oy){return set.map(k=>{const [a,b,c,d]=k.split(',').map(Number);return `<line x1="${ox+a*sc}" y1="${oy+b*sc}" x2="${ox+c*sc}" y2="${oy+d*sc}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`}).join('')+[0,1,2,3].flatMap(y=>[0,1,2,3].map(x=>`<circle cx="${ox+x*sc}" cy="${oy+y*sc}" r="2.6" fill="#a89a78"/>`)).join('')}
  function nvTarget(len){for(let t=0;t<400;t++){let p=[rr(0,3),rr(0,3)],edges=[],seen=new Set(),turns=0,last=null;for(let i=0;i<len*4&&edges.length<len;i++){const nb=NV_E.filter(e=>(e[0]===p[0]&&e[1]===p[1])||(e[2]===p[0]&&e[3]===p[1])).filter(e=>!seen.has(nvEk(e)));if(!nb.length)break;const e=pick(nb);seen.add(nvEk(e));edges.push(nvEk(e));const nx=(e[0]===p[0]&&e[1]===p[1])?[e[2],e[3]]:[e[0],e[1]];const dir=(e[0]===e[2])?'v':'h';if(last&&last!==dir)turns++;last=dir;p=nx}if(edges.length===len&&turns>=2)return edges}return null}
  function nvHidden(lv){
    const len=lv>=3?6:5;let target=nvTarget(len);let g=0;while(!target&&g++<20)target=nvTarget(len);
    const tset=new Set(target),others=NV_E.map(nvEk).filter(k=>!tset.has(k));
    const figures=[];const subset=f=>target.every(k=>f.has(k));
    const right=new Set(target.concat(shuffle(others).slice(0,rr(4,6))));figures.push({set:right,ok:true});
    let guard=0;while(figures.length<5&&guard++<400){const drop=pick(target);const pool=others.filter(k=>k!==drop);const f=new Set(target.filter(k=>k!==drop).concat(shuffle(pool).slice(0,rr(5,7))));if(subset(f))continue;if(figures.some(x=>[...x.set].sort().join()===[...f].sort().join()))continue;figures.push({set:f,ok:false})}
    const tile=f=>nvSvg(100,100,nvEdges([...f.set],NV_INK,3.4,22,17,17));
    const stem=nvSvg(100,100,nvEdges(target,'#d9531e',4.2,22,17,17));
    return {html:'Look at the orange pattern. <b>Which picture has this pattern hidden inside it?</b><span class="note" style="display:block">The pattern is not turned. It sits in the same way up.</span>',diag:stem.replace('class="nvr"','class="nvr nvr-sm"'),kind:'single',opts:shuffle(figures.map((f,i)=>({v:i,t:tile(f),ok:f.ok,why:f.ok?'':'Trace the pattern line by line. One piece of it is missing in this picture.',_set:[...f.set]}))),expl:'Trace the pattern one line at a time. Only one picture has every line of it.',chk:{type:'hidden',target}}}

  /* ---------- 3D BLOCK QUESTIONS (Drop 6): shapes made of cubes, drawn in isometric view; pieces can be turned ---------- */
  const PC_ROT=(()=>{const out=[],perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    const par=p=>{let n=0;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(p[i]>p[j])n++;return n%2?-1:1};
    for(const p of perms)for(const sx of [1,-1])for(const sy of [1,-1])for(const sz of [1,-1])if(par(p)*sx*sy*sz===1)out.push({p,s:[sx,sy,sz]});return out})();   /* the 24 ways to turn a solid */
  const pcApply=(c,r)=>[r.s[0]*c[r.p[0]],r.s[1]*c[r.p[1]],r.s[2]*c[r.p[2]]];
  const pcNorm=cells=>{const mx=Math.min(...cells.map(c=>c[0])),my=Math.min(...cells.map(c=>c[1])),mz=Math.min(...cells.map(c=>c[2]));return cells.map(c=>[c[0]-mx,c[1]-my,c[2]-mz]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])};
  const pcKey=cells=>cells.map(c=>c.join(',')).join(';');
  const pcOrients=cells=>{const m=new Map();for(const r of PC_ROT){const n=pcNorm(cells.map(c=>pcApply(c,r)));m.set(pcKey(n),n)}return [...m.values()]};
  const pcCanon=cells=>pcOrients(cells).map(pcKey).sort()[0];
  const pcMirror=cells=>pcNorm(cells.map(c=>[-c[0],c[1],c[2]]));
  const pcAdj=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])===1;
  const pcConnected=cells=>{if(!cells.length)return false;const seen=new Set([0]),q=[0];while(q.length){const i=q.pop();cells.forEach((c,j)=>{if(!seen.has(j)&&pcAdj(cells[i],c)){seen.add(j);q.push(j)}})}return seen.size===cells.length};
  const PC_DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  function pcRandom(n,box){let cells=[[rr(0,box-1),rr(0,box-1),rr(0,box-1)]];const has=c=>cells.some(d=>d[0]===c[0]&&d[1]===c[1]&&d[2]===c[2]);let g=0;
    while(cells.length<n&&g++<2000){const b=pick(cells),d=pick(PC_DIR),c=[b[0]+d[0],b[1]+d[1],b[2]+d[2]];if(c.some(v=>v<0||v>=box)||has(c))continue;cells.push(c)}return pcNorm(cells)}
  /* can these pieces (each may be turned) be fitted together to make exactly this target? */
  function pcCanTile(target,pieces){
    const key=c=>c.join(','),T=new Set(target.map(key)),order=target.slice().sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);
    if(pieces.reduce((s,p)=>s+p.length,0)!==target.length)return false;
    const orients=pieces.map(pcOrients),used=new Array(pieces.length).fill(false),filled=new Set();let nodes=0;
    const rec=()=>{if(filled.size===target.length)return true;if(++nodes>200000)return false;
      const cell=order.find(c=>!filled.has(key(c)));
      for(let p=0;p<pieces.length;p++){if(used[p])continue;
        for(const o of orients[p])for(const anchor of o){const dx=cell[0]-anchor[0],dy=cell[1]-anchor[1],dz=cell[2]-anchor[2];
          const placed=o.map(c=>[c[0]+dx,c[1]+dy,c[2]+dz]);if(!placed.every(c=>T.has(key(c))&&!filled.has(key(c))))continue;
          placed.forEach(c=>filled.add(key(c)));used[p]=true;if(rec())return true;used[p]=false;placed.forEach(c=>filled.delete(key(c)))}}
      return false};
    return rec()}
  function pcSplit(cells,k){
    for(let t=0;t<300;t++){const owner=Array(cells.length).fill(-1);shuffle(cells.map((_,i)=>i)).slice(0,k).forEach((s,i)=>owner[s]=i);let left=cells.length-k,g=0;
      while(left>0&&g++<800){const i=rr(0,cells.length-1);if(owner[i]>=0)continue;const nb=cells.map((c,j)=>j).filter(j=>owner[j]>=0&&pcAdj(cells[j],cells[i]));if(!nb.length)continue;owner[i]=owner[pick(nb)];left--}
      if(left>0)continue;const parts=Array.from({length:k},(_,p)=>cells.filter((_,i)=>owner[i]===p));if(parts.every(p=>p.length>=2))return parts.map(pcNorm)}
    return null}
  const pcSetKey=parts=>parts.map(pcCanon).sort().join('#');
  /* change a set of pieces a little: move one cube from one piece to somewhere else on a piece (or add / remove one) */
  function pcTweak(parts,mode){
    const P=parts.map(p=>p.map(c=>c.slice()));
    const free=(p,c)=>!p.some(d=>d[0]===c[0]&&d[1]===c[1]&&d[2]===c[2]);
    const grow=p=>{const opts=[];p.forEach(c=>PC_DIR.forEach(d=>{const n=[c[0]+d[0],c[1]+d[1],c[2]+d[2]];if(free(p,n)&&!opts.some(o=>pcKey([o])===pcKey([n])))opts.push(n)}));return opts.length?pick(opts):null};
    const shrink=p=>{const idx=shuffle(p.map((_,i)=>i)).find(i=>p.length>2&&pcConnected(p.filter((_,j)=>j!==i)));return idx===undefined?null:idx};
    const a=rr(0,P.length-1),b=rr(0,P.length-1);
    if(mode==='move'){const i=shrink(P[a]);if(i===null)return null;P[a].splice(i,1);const n=grow(P[b]);if(!n)return null;P[b].push(n)}
    else if(mode==='add'){const n=grow(P[a]);if(!n)return null;P[a].push(n)}
    else{const i=shrink(P[a]);if(i===null)return null;P[a].splice(i,1)}
    return P.every(p=>pcConnected(p))?P.map(pcNorm):null}
  const PC_COL=[['#8fd0d8','#2c6a72','#4aa0aa'],['#f6c97a','#b8741a','#dc9a3a'],['#c9b0e6','#6a4a9a','#9a7acb'],['#a8dca0','#3d7a3a','#6fb06a']];
  function pcIso(cells,col,W,H,Z){
    const cs=cells.slice().sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])-0.01*(a[2]-b[2]));let g='',x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(const [x,y,z] of cs){const cx=(x-y)*W,cy=(x+y)*H-z*Z;
      g+=`<polygon points="${cx},${cy-H} ${cx+W},${cy} ${cx},${cy+H} ${cx-W},${cy}" fill="${col[0]}" stroke="${NV_INK}" stroke-width="1.6" stroke-linejoin="round"/>`
        +`<polygon points="${cx-W},${cy} ${cx},${cy+H} ${cx},${cy+H+Z} ${cx-W},${cy+Z}" fill="${col[1]}" stroke="${NV_INK}" stroke-width="1.6" stroke-linejoin="round"/>`
        +`<polygon points="${cx+W},${cy} ${cx},${cy+H} ${cx},${cy+H+Z} ${cx+W},${cy+Z}" fill="${col[2]}" stroke="${NV_INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
      x0=Math.min(x0,cx-W);x1=Math.max(x1,cx+W);y0=Math.min(y0,cy-H);y1=Math.max(y1,cy+H+Z)}
    return {g,x0,x1,y0,y1}}
  /* draw several shapes side by side, scaled to fit a box */
  function pcRow(shapes,cols,bw,bh,W,H,Z,gap){
    const parts=shapes.map((s,i)=>pcIso(s,cols[i%cols.length],W,H,Z)),tw=parts.reduce((s,p)=>s+(p.x1-p.x0),0)+gap*(parts.length-1),th=Math.max(...parts.map(p=>p.y1-p.y0));
    const sc=Math.min(1.4,(bw-20)/tw,(bh-20)/th);let x=(bw-tw*sc)/2,o='';
    parts.forEach(p=>{o+=`<g transform="translate(${(x-p.x0*sc).toFixed(1)},${((bh-(p.y1-p.y0)*sc)/2-p.y0*sc).toFixed(1)}) scale(${sc.toFixed(3)})">${p.g}</g>`;x+=(p.x1-p.x0)*sc+gap*sc});return o}

  /* 8. which set of pieces builds the shape */
  function nvBuild(lv){
    const n=lv<=1?6:lv===2?7:8,k=lv>=3?3:2;let target,parts,tries=0;
    do{target=pcRandom(n,3);parts=pcSplit(target,k);tries++}while((!parts||Math.max(...target.map(c=>c[2]))<1||pcConnected(target)===false)&&tries<300);
    if(!parts)return nvBuild(lv);
    const seen=new Set([pcSetKey(parts)]),sets=[parts];let g=0;
    while(sets.length<5&&g++<600){const mode=lv<=2&&sets.length>=3&&Math.random()<.6?pick(['add','remove']):'move';
      const t=pcTweak(parts,mode);if(!t)continue;const sk=pcSetKey(t);if(seen.has(sk))continue;
      if(t.reduce((s,p)=>s+p.length,0)===n&&pcCanTile(target,t))continue;seen.add(sk);sets.push(t)}
    if(sets.length<5)return nvBuild(lv);
    const stem=nvSvg(230,180,pcRow([target],[PC_COL[0]],230,180,22,13,15,0));
    const opt=s=>nvSvg(270,130,pcRow(s,[PC_COL[1],PC_COL[2],PC_COL[3]],270,130,14,8,9.5,14)).replace('class="nvr"','class="nvr nvr-set"');
    const sizes=s=>s.map(p=>p.length).join(' + ');
    return {dbg:{target,sets},html:`Here is a solid shape made from <b>${n} cubes</b>. <b>Which set of pieces can be fitted together to make exactly this shape?</b><span class="note" style="display:block">You may turn the pieces round any way you like. They must fit with no gaps and nothing left over.</span>`,diag:stem.replace('class="nvr"','class="nvr nvr-sm"'),kind:'single',
      opts:nvOpts(sets.map(opt),0,i=>{const s=sets[i],tot=s.reduce((a,p)=>a+p.length,0);return tot!==n?`These pieces have ${tot} cubes altogether, but the shape has ${n}.`:`These have the right number of cubes (${sizes(s)}), but they cannot be fitted together to make the shape. Try building it.`}),
      expl:`Count first: the shape has ${n} cubes, so the pieces must have ${n} between them. The right set has pieces of ${sizes(parts)} cubes. Then try to build it: start with the biggest piece and see where it fits, turning it until it matches. In the wrong sets there is always a piece that cannot go anywhere, or the cubes do not add up to ${n}.`}}

  /* 9. the same solid, turned */
  function nvRot3(lv){
    const n=lv<=1?5:lv===2?6:7;let base,tries=0;
    do{base=pcRandom(n,3);tries++}while(tries<600&&(pcCanon(base)===pcCanon(pcMirror(base))||Math.max(...base.map(c=>c[2]))<1||Math.max(...base.map(c=>c[0]))<1));
    const chiral=pcCanon(base)!==pcCanon(pcMirror(base));
    const turned=sh=>{let r,o,g=0;do{r=pick(PC_ROT);o=pcNorm(sh.map(c=>pcApply(c,r)));g++}while(g<60&&pcKey(o)===pcKey(base));return o};
    const right=turned(base),items=[{cells:right,why:''}];const seen=new Set([pcCanon(base)]);
    if(chiral){const m=turned(pcMirror(base));seen.add(pcCanon(m));items.push({cells:m,why:'This is the mirror image. Like a left glove and a right glove, you can turn it as much as you like and it will never become the original.'})}
    let g=0;while(items.length<5&&g++<800){const t=pcTweak([base],'move');if(!t)continue;const c=pcCanon(t[0]);if(seen.has(c))continue;seen.add(c);items.push({cells:turned(t[0]),why:'One of the cubes is in a different place from the original shape, so this is not the same shape.'})}
    if(items.length<5)return nvRot3(lv);
    const stem=nvSvg(200,170,pcRow([base],[PC_COL[0]],200,170,20,12,14,0));
    const tile=c=>nvSvg(150,130,pcRow([c],[PC_COL[0]],150,130,15,9,10.5,0));
    return {dbg:{base,items:items.map(i=>i.cells)},html:`This solid is made of ${n} cubes. <b>Which of these is the same solid, just turned round?</b><span class="note" style="display:block">Turning is allowed. A mirror image is not the same solid.</span>`,diag:stem.replace('class="nvr"','class="nvr nvr-sm"'),kind:'single',
      opts:nvOpts(items.map(i=>tile(i.cells)),0,i=>items[i].why),
      expl:`Pick one cube that sticks out, and follow it. Hold the shape in your mind and turn it. The right answer has every cube in the same place relative to the others. ${chiral?'Take care with the mirror image: it looks very similar but the cubes are the other way round.':'Count the cubes in each row and column to compare.'}`}}

  /* ---------- v2.22.0: more Non-Verbal Reasoning types, after the school's NVR booklet (analogies, two rules, odd one out by a property, sums in grids, cube nets) ---------- */
  const nvCircPos=n=>({1:[[50,50]],2:[[33,50],[67,50]],3:[[22,50],[50,50],[78,50]],4:[[34,34],[66,34],[34,66],[66,66]],5:[[34,34],[66,34],[50,50],[34,66],[66,66]],6:[[22,34],[50,34],[78,34],[22,66],[50,66],[78,66]]})[n]||[];
  const nvCircles=(n,fill)=>{const r=n<=3?11:n===4?12:n===5?9:10;return nvCircPos(n).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill==='s'?NV_FILL:'none'}" stroke="${NV_INK}" stroke-width="3"/>`).join('')};
  const nvDotAt=(x,y)=>`<circle cx="${x}" cy="${y}" r="9" fill="${NV_FILL}" stroke="${NV_INK}" stroke-width="2.5"/>`;
  const NV_CORNERS=[[24,24],[76,24],[76,76],[24,76]],NV_CORNER_NAME=['top left','top right','bottom right','bottom left'];
  const nvDistinct=(arr,cap)=>{const seen=new Set(),out=[];for(const x of arr){const k=JSON.stringify(x);if(!seen.has(k)&&out.length<cap){seen.add(k);out.push(x)}}return out};

  /* A. analogies: the first picture changes into the second; do the same to the third */
  function nvAna(lv){
    const types=lv>=3?['fill','size','turn','count','both']:lv>=2?['fill','size','turn','count']:['fill','size','count'];
    const type=pick(types),p=nvPat();
    let A,B,C,right,cands,rule,wrongWhy;
    const shp=(k,f,r)=>`${nvShape(k,50,50,r,f,0,p.id)}`;
    if(type==='fill'||type==='size'||type==='both'){
      const k1=pick(NV_SHAPES),k2=pick(NV_SHAPES.filter(s=>s!==k1)),f1=pick(NV_FILLS),f2=pick(NV_FILLS.filter(f=>f!==f1)),f3=pick(NV_FILLS.filter(f=>f!==f1&&f!==f2));
      const s1=type==='fill'?28:15,s2=type==='fill'?28:34;
      const fa=type==='size'?f1:f1,fb=type==='size'?f1:f2;
      const from={k:k1,f:fa,r:s1},to={k:k1,f:fb,r:s2},cFrom={k:k2,f:fa,r:s1},cTo={k:k2,f:fb,r:s2};
      A=shp(from.k,from.f,from.r);B=shp(to.k,to.f,to.r);C=shp(cFrom.k,cFrom.f,cFrom.r);right=cTo;
      cands=[cTo,{k:k2,f:fa,r:s1}];
      if(type==='fill')cands.push({k:k2,f:f3,r:28},{k:k1,f:fb,r:28},{k:pick(NV_SHAPES.filter(s=>s!==k1&&s!==k2)),f:fb,r:28});
      else if(type==='size')cands.push({k:k2,f:fa,r:s1===15?22:22},{k:k1,f:fa,r:34},{k:pick(NV_SHAPES.filter(s=>s!==k1&&s!==k2)),f:fa,r:34},{k:k2,f:f3,r:34});
      else cands.push({k:k2,f:fb,r:15},{k:k2,f:fa,r:34},{k:k1,f:fb,r:34},{k:k2,f:f3,r:34});
      rule=type==='fill'?`The first picture goes from ${NV_FILLN[fa]} to ${NV_FILLN[fb]}, and nothing else changes. So the ${nvNames[k2].slice(0,-1)} must go from ${NV_FILLN[fa]} to ${NV_FILLN[fb]}.`
        :type==='size'?`The first picture gets bigger and nothing else changes. So the ${nvNames[k2].slice(0,-1)} must get bigger too.`
        :`The first picture gets bigger and goes from ${NV_FILLN[fa]} to ${NV_FILLN[fb]}. Both changes happen to the ${nvNames[k2].slice(0,-1)} too.`;
      cands=nvDistinct(cands,5);
      var tiles=cands.map(c=>nvOptTile(shp(c.k,c.f,c.r)).replace('</svg>',p.def+'</svg>'));
      var chk={type,right:cands[0]};
    } else if(type==='turn'){
      const q=pick([90,180,270]),a=pick([0,90,180,270]),c0=pick([0,45,90,135,180,225,270,315].filter(x=>x!==a));
      const ang=x=>((x%360)+360)%360;
      A=nvArrow(a,50,50,22);B=nvArrow(ang(a+q),50,50,22);C=nvArrow(c0,50,50,22);right=ang(c0+q);
      cands=nvDistinct([right,ang(c0-q),c0,ang(c0+180),ang(c0+q+90),ang(c0+q+45),ang(c0+q-45)].map(Number),5);
      var tiles=cands.map(x=>nvOptTile(nvArrow(x,50,50,22)));
      rule=`The arrow turns ${q===90?'a quarter-turn clockwise':q===180?'a half-turn':'a quarter-turn anticlockwise'} (${q}° clockwise). Turn the third arrow the same way.`;
      var chk={type,right:cands[0]};
    } else {
      const k=pick([1,2,3]),a=rr(1,6-k),c0=rr(1,6-k);const a2=a+k,c2=c0+k;
      A=nvCircles(a,'o');B=nvCircles(a2,'o');C=nvCircles(c0,'o');right=c2;
      cands=nvDistinct([c2,c2-1,c2+1,c0,c2+2,c2-2,k].filter(x=>x>=1&&x<=6),5);
      let g=1;while(cands.length<5){if(!cands.includes(g))cands.push(g);g++}
      var tiles=cands.map(n=>nvOptTile(nvCircles(n,'o')));
      rule=`${k===1?'One more circle is':k+' more circles are'} added: ${a} becomes ${a2}. So ${c0} becomes ${c2}.`;
      var chk={type,right:cands[0],k,a,c0};
    }
    const diag=nvStrip([A,B,C,nvQ]).replace('</svg>',p.def+'</svg>');
    return {html:'The first picture changes into the second. <b>Make the same change to the third picture. Which picture goes at the ?</b><span class="note" style="display:block">Say the change out loud: what is different in the second picture?</span>',diag,kind:'single',opts:nvOpts(tiles,0,()=>'This does not make exactly the same change as the first pair.',cands),expl:rule,chk}}

  /* B. what comes next, with two rules at once, or a picture that moves round the corners, or two sequences woven together */
  function nvSeq2(lv){
    const type=pick(lv>=2?['both','corner','alt','both']:['both','corner']);
    if(type==='both'){
      const s=pick([1,2]),f0=pick(['o','s']),f1=f0==='o'?'s':'o',cnt=i=>s+i,fil=i=>i%2?f1:f0;
      const tiles=[0,1,2].map(i=>nvCircles(cnt(i),fil(i))).concat([nvQ]);const R={n:cnt(3),f:fil(3)};
      const c=nvDistinct([R,{n:R.n,f:R.f==='o'?'s':'o'},{n:R.n-1,f:R.f},{n:R.n+1,f:R.f},{n:cnt(2),f:R.f},{n:R.n+1,f:R.f==='o'?'s':'o'}].filter(x=>x.n>=1&&x.n<=6),5);
      let g=1;while(c.length<4){const x={n:g,f:R.f};if(!c.some(y=>y.n===x.n&&y.f===x.f))c.push(x);g++}
      return {html:'Look at the pattern. <b>Which picture comes next?</b><span class="note" style="display:block">Two things change at once. Check the number AND the shading.</span>',diag:nvStrip(tiles),kind:'single',opts:nvOpts(c.map(x=>nvOptTile(nvCircles(x.n,x.f))),0,()=>'Check both things: the number of circles and whether they are empty or solid.',c),expl:`The number goes up by one each time (${cnt(0)}, ${cnt(1)}, ${cnt(2)}, so ${cnt(3)}). The circles also alternate ${NV_FILLN[f0]}, ${NV_FILLN[f1]}, ${NV_FILLN[f0]}, so the next ones are ${NV_FILLN[R.f]}.`,chk:{type,right:R,s,f0}}}
    if(type==='corner'){
      const a0=rr(0,3),dir=Math.random()<.5?1:-1,at=i=>((a0+dir*i)%4+4)%4;
      const tiles=[0,1,2].map(i=>nvDotAt(...NV_CORNERS[at(i)])).concat([nvQ]);const right=at(3);
      const c=[right].concat([0,1,2,3].filter(x=>x!==right)).slice(0,4);c.push('mid');
      return {html:'Look at the pattern. <b>Where does the dot go next?</b><span class="note" style="display:block">Follow the dot from one picture to the next. Which way is it travelling?</span>',diag:nvStrip(tiles),kind:'single',opts:nvOpts(c.map(x=>nvOptTile(x==='mid'?nvDotAt(50,50):nvDotAt(...NV_CORNERS[x]))),0,i=>c[i]==='mid'?'The dot only ever sits in a corner.':'The dot keeps moving the same way round, one corner at a time. This is not the next corner.',c),expl:`The dot moves one corner ${dir>0?'clockwise':'anticlockwise'} each time: ${[0,1,2].map(i=>NV_CORNER_NAME[at(i)]).join(', ')}. Next is ${NV_CORNER_NAME[right]}.`,chk:{type,a0,dir,right}}}
    /* alt: pictures 1, 3, 5 follow one rule and 2, 4, 6 follow another */
    const a=rr(1,3),b=rr(5,6),odd=i=>a+i,even=i=>b-i,seq=[odd(0),even(0),odd(1),even(1),odd(2)];const right=even(2);
    const c=nvDistinct([right,right+2,right+1,right-1,odd(3),even(1)+0,odd(2)].filter(x=>x>=1&&x<=6),5);let g=1;while(c.length<5){if(!c.includes(g))c.push(g);g++}
    return {html:'Look at the pattern. <b>Which picture comes next?</b><span class="note" style="display:block">Every second picture follows its own rule. Compare pictures 1, 3 and 5, then 2, 4 and 6.</span>',diag:nvStrip(seq.map(n=>nvCircles(n,'s')).concat([nvQ])),kind:'single',opts:nvOpts(c.map(n=>nvOptTile(nvCircles(n,'s'))),0,()=>'Work out the rule for the pictures in the same places (1, 3, 5 or 2, 4, 6). This number does not fit it.',c),expl:`Pictures 1, 3 and 5 go up by one: ${odd(0)}, ${odd(1)}, ${odd(2)}. Pictures 2, 4 and 6 go down by one: ${even(0)}, ${even(1)}, so picture 6 has ${even(2)}.`,chk:{type,a,b,right}}}

  /* C. odd one out by a property (curved or straight, odd or even number of sides) */
  function nvOddP(lv){
    const mode=pick(['curve','parity']),fill=pick(NV_FILLS),p=nvPat();let oddK,pool,why,expl;
    if(mode==='curve'){oddK='circle';pool=['triangle','square','pentagon','hexagon'];why=()=>'This shape has straight sides and corners, like the other four.';expl='Four shapes have straight sides and corners. The circle has one curved edge and no corners.'}
    else{const evenOnes=Math.random()<.5;pool=evenOnes?['square','hexagon']:['triangle','pentagon'];oddK=pick(evenOnes?['triangle','pentagon']:['square','hexagon']);
      const nm=evenOnes?'even':'odd',om=evenOnes?'odd':'even',sd={triangle:3,square:4,pentagon:5,hexagon:6};
      why=()=>`This shape has an ${nm} number of sides, like the other four.`;expl=`Count the sides: four shapes have an ${nm} number of sides (${pool.map(k=>sd[k]).join(' or ')}). The ${oddK} has ${sd[oddK]}, an ${om} number.`}
    const four=mode==='curve'?shuffle(pool):shuffle([pool[0],pool[1],pool[0],pool[1]]);const oi=rr(0,4),ks=four.slice();ks.splice(oi,0,oddK);
    return {html:'Four of these shapes belong together. <b>Which one is the odd one out?</b><span class="note" style="display:block">Look for something all the others share. Count before you trust how it looks.</span>',kind:'single',opts:ks.map((k,i)=>({v:i,t:nvTile(k,fill,rr(0,359)),ok:i===oi,why:i===oi?'':why(),_d:{k,f:fill}})),expl,chk:{type:mode,kinds:ks,oi}}}

  /* D. grids where the pictures add up (or take away) */
  function nvMatSum(lv){
    const minus=lv>=3&&Math.random()<.5;const rows=[];let guard=0;
    while(rows.length<3&&guard++<200){let a,b,c;if(minus){a=rr(3,6);b=rr(1,a-1);c=a-b}else{a=rr(1,4);b=rr(1,5-a+1);c=a+b;if(c>6)continue}
      if(!rows.some(r=>r[0]===a&&r[1]===b))rows.push([a,b,c])}
    const right=rows[2][2];
    let g='';for(let r=0;r<3;r++)for(let c=0;c<3;c++){g+=`<g transform="translate(${8+c*84},${8+r*84})"><rect width="76" height="76" rx="8" fill="#fff" stroke="#d8cba8" stroke-width="2"/>`;
      if(r===2&&c===2)g+=`<text x="38" y="56" text-anchor="middle" font-size="46" font-weight="800" fill="#d9531e">?</text>`;else g+=`<g transform="scale(.76)">${nvCircles(rows[r][c],'o')}</g>`;g+='</g>'}
    const c=nvDistinct([right,right+1,right-1,rows[2][0],rows[2][1],right+2,right-2].filter(x=>x>=1&&x<=6),5);let k=1;while(c.length<5){if(!c.includes(k))c.push(k);k++}
    return {html:'Each row follows a rule. <b>Which picture goes in the empty square?</b><span class="note" style="display:block">Start with a complete row. Does the third box have more circles or fewer than the first two?</span>',diag:nvSvg(260,260,g),kind:'single',opts:nvOpts(c.map(n=>nvOptTile(nvCircles(n,'o'))),0,()=>'Test your rule on a complete row first. This does not fit it.',c),expl:minus?`In each row, the circles in the second box are taken away from the first box: ${rows[0][0]} − ${rows[0][1]} = ${rows[0][2]}. So the last row gives ${rows[2][0]} − ${rows[2][1]} = ${right}.`:`In each row, the circles in the first two boxes add up to the number in the third: ${rows[0][0]} + ${rows[0][1]} = ${rows[0][2]}. So the last row gives ${rows[2][0]} + ${rows[2][1]} = ${right}.`,chk:{type:minus?'diff':'sum',rows,right}}}

  /* E. cube nets: which flat shape folds up into a cube? */
  const NV_DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
  const nvCanon=cs=>{let best=null;for(let r=0;r<4;r++){const a=pnRotN(cs,r);for(const m of [a,pnFlipX(a)]){const k=pnKey(m);if(best===null||k<best)best=k}}return best};
  function nvCubeNet(cs){ /* roll a cube over the squares: a net works when every square meets a different face */
    const has=(x,y)=>cs.some(c=>c[0]===x&&c[1]===y),seen=new Set(),faces=new Set();
    const roll=(s,dx,dy)=>{const n=Object.assign({},s);
      if(dx===1){n.b=s.e;n.e=s.t;n.t=s.w;n.w=s.b}else if(dx===-1){n.b=s.w;n.w=s.t;n.t=s.e;n.e=s.b}
      else if(dy===1){n.b=s.s;n.s=s.t;n.t=s.n;n.n=s.b}else{n.b=s.n;n.n=s.t;n.t=s.s;n.s=s.b}return n};
    let ok=true;const go=(x,y,s)=>{const k=x+','+y;if(seen.has(k))return;seen.add(k);if(faces.has(s.b))ok=false;faces.add(s.b);for(const [dx,dy] of NV_DIRS)if(has(x+dx,y+dy))go(x+dx,y+dy,roll(s,dx,dy))};
    go(cs[0][0],cs[0][1],{t:0,b:1,n:2,s:3,e:4,w:5});return ok&&faces.size===6}
  let NV_NETS=null;
  function nvNetSet(){
    if(NV_NETS)return NV_NETS;let level=new Map([[nvCanon([[0,0]]),[[0,0]]]]);
    for(let n=1;n<6;n++){const nxt=new Map();for(const cs of level.values())for(const [x,y] of cs)for(const [dx,dy] of NV_DIRS){const c=[x+dx,y+dy];if(cs.some(q=>q[0]===c[0]&&q[1]===c[1]))continue;const ns=pnNorm(cs.concat([c])),k=nvCanon(ns);if(!nxt.has(k))nxt.set(k,ns)}level=nxt}
    const all=[...level.values()];NV_NETS={good:all.filter(nvCubeNet),bad:all.filter(c=>!nvCubeNet(c))};return NV_NETS}
  const nvNetWhy=cs=>{const set=new Set(cs.map(c=>c[0]+','+c[1]));const block=cs.some(([x,y])=>set.has((x+1)+','+y)&&set.has(x+','+(y+1))&&set.has((x+1)+','+(y+1)));
    const rowRun=Math.max(...[0,1].map(ax=>{let best=0;const lines={};cs.forEach(c=>{const key=ax?c[0]:c[1];(lines[key]=lines[key]||[]).push(ax?c[1]:c[0])});Object.values(lines).forEach(a=>{a.sort((p,q)=>p-q);let run=1;for(let i=1;i<a.length;i++){run=a[i]===a[i-1]+1?run+1:1;best=Math.max(best,run)}best=Math.max(best,a.length?1:0)});return best}));
    return block?'Four of these squares make a block. When you fold, two of them land on the same face, so one face of the cube is left empty.':rowRun>=5?'Five squares in a row wrap right round the cube and the next one lands on the first. Two squares land on the same face.':'Fold it in your head, one square at a time. Two squares land on the same face, so one face of the cube is left empty.'};
  function nvNet(lv){
    const S=nvNetSet(),moves=cs=>{let m=pnRotN(cs,rr(0,3));if(Math.random()<.5)m=pnFlipX(m);return m};
    const good=moves(pick(S.good));let bads=shuffle(S.bad.slice());if(lv<=1){const easy=bads.filter(c=>nvNetWhy(c).startsWith('Four')||nvNetWhy(c).startsWith('Five'));if(easy.length>=3)bads=easy}
    const pickB=[];for(const b of bads){if(pickB.length<4)pickB.push(moves(b))}
    const all=[good].concat(pickB);
    return {html:'One of these five flat shapes can be folded up to make a cube. <b>Which one?</b><span class="note" style="display:block">Each square becomes one face of the cube. Imagine folding the squares up around one in the middle.</span>',kind:'single',opts:nvOpts(all.map(c=>nvSvg(100,100,pnDraw(c,100))),0,i=>nvNetWhy(all[i]),all.map(c=>nvCanon(c))),expl:'Pick one square as the bottom and fold the others up around it. A net works when the six squares become six different faces. Opposite faces can never touch along an edge, and four squares in a row (or a block of four) is the clue to check.',chk:{type:'net',nets:all}}}
  /* ---------- v2.22.0: after the school's second booklet: cube nets with patterned faces, "which belongs to the group", two-rule analogies ---------- */
  const v3={dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],scl:(a,s)=>a.map(x=>x*s),add:(a,b)=>a.map((x,i)=>x+b[i]),neg:a=>a.map(x=>-x)};
  v3.nrm=a=>{const l=Math.hypot(a[0],a[1],a[2]);return a.map(x=>x/l)};
  const NV_AX=[[1,0,0],[0,1,0],[0,0,1]];
  /* fold a net (squares as [x,y]) with the pictures on the OUTSIDE. Each square keeps a frame: u (along x), v (along y), n (outward normal).
     World: x right, y down, z into the page, so the first square starts with its outward normal toward the reader (0,0,-1). */
  function nvFrames(cs){const has=(x,y)=>cs.some(c=>c[0]===x&&c[1]===y),out=new Map();
    const go=(x,y,u,v,n)=>{const k=x+','+y;if(out.has(k))return;out.set(k,{u,v,n});
      if(has(x+1,y))go(x+1,y,v3.neg(n),v,u);if(has(x-1,y))go(x-1,y,n,v,v3.neg(u));if(has(x,y+1))go(x,y+1,u,v3.neg(n),v);if(has(x,y-1))go(x,y-1,u,n,v3.neg(v))};
    go(cs[0][0],cs[0][1],[1,0,0],[0,1,0],[0,0,-1]);return out}
  /* the 24 ways to look at a cube corner-on with one face on top: top, left and right faces (as normals) */
  function nvViews(){const out=[];for(let ui=0;ui<3;ui++)for(const us of [1,-1])for(const s1 of [1,-1])for(const s2 of [1,-1]){
    const up0=v3.scl(NV_AX[ui],us),hs=[0,1,2].filter(i=>i!==ui).map(i=>NV_AX[i]);
    const c=v3.add(v3.add(up0,v3.scl(hs[0],s1)),v3.scl(hs[1],s2)),f=v3.nrm(v3.neg(c)),r=v3.nrm(v3.cross(f,up0));
    const side=[v3.scl(hs[0],s1),v3.scl(hs[1],s2)].sort((a,b)=>v3.dot(a,r)-v3.dot(b,r));out.push({top:up0,left:side[0],right:side[1]})}return out}
  const CS_SYMS=['ring','dot','box','blk','cross','target'];
  const csDraw=s=>{const I=NV_INK;switch(s){
    case 'ring':return `<circle cx="50" cy="50" r="24" fill="none" stroke="${I}" stroke-width="8"/>`;
    case 'dot':return `<circle cx="50" cy="50" r="25" fill="${I}"/>`;
    case 'box':return `<rect x="27" y="27" width="46" height="46" fill="none" stroke="${I}" stroke-width="8"/>`;
    case 'blk':return `<rect x="26" y="26" width="48" height="48" fill="${NV_FILL}" stroke="${I}" stroke-width="6"/>`;
    case 'cross':return `<path d="M26 26 L74 74 M74 26 L26 74" stroke="${I}" stroke-width="9" stroke-linecap="round"/>`;
    default:return `<circle cx="50" cy="50" r="30" fill="none" stroke="${I}" stroke-width="7"/><circle cx="50" cy="50" r="12" fill="${I}"/>`}};
  const csName={ring:'empty circle',dot:'solid circle',box:'empty square',blk:'solid square',cross:'cross',target:'target'};
  /* a net drawn as a group of squares; label(i) gives each square's inner picture */
  function nvNetDraw(cs,label){const w=Math.max(...cs.map(c=>c[0]))+1,h=Math.max(...cs.map(c=>c[1]))+1,U=Math.min(34,Math.floor(230/w),Math.floor(150/h)),W=w*U+20,H=h*U+20;
    const g=cs.map((c,i)=>`<g transform="translate(${10+c[0]*U},${10+c[1]*U}) scale(${U/100})"><rect width="100" height="100" fill="#fff" stroke="${NV_INK}" stroke-width="4"/>${label(i)}</g>`).join('');
    return nvSvg(W,H,g).replace('class="nvr"','class="nvr nvr-net"')}
  /* a cube seen corner-on: top, left and right faces carry symbols */
  function nvCubeDraw(top,left,right){const S=38,r=[-1/Math.SQRT2,1/Math.SQRT2,0],up=[-1/Math.sqrt(6),-1/Math.sqrt(6),2/Math.sqrt(6)];
    const P=p=>[50+S*v3.dot(p,r),52-S*v3.dot(p,up)];
    const face=(N,U,V,sym)=>{const C=v3.scl(N,.5),pt=(a,b)=>P(v3.add(C,v3.add(v3.scl(U,a),v3.scl(V,b)))),o=pt(-.5,-.5),pu=pt(.5,-.5),pv=pt(-.5,.5),q=pt(.5,.5);
      const m=[(pu[0]-o[0])/100,(pu[1]-o[1])/100,(pv[0]-o[0])/100,(pv[1]-o[1])/100,o[0],o[1]].map(x=>x.toFixed(4)).join(' ');
      return `<polygon points="${o.join(',')} ${pu.join(',')} ${q.join(',')} ${pv.join(',')}" fill="#fff" stroke="${NV_INK}" stroke-width="2.2" stroke-linejoin="round"/><g transform="matrix(${m})">${csDraw(sym)}</g>`};
    return nvSvg(100,100,face([1,0,0],[0,1,0],[0,0,1],left)+face([0,1,0],[1,0,0],[0,0,1],right)+face([0,0,1],[1,0,0],[0,1,0],top))}
  const nvRandNet=()=>{const S=nvNetSet();let cs=pnRotN(pick(S.good),rr(0,3));if(Math.random()<.5)cs=pnFlipX(cs);return cs};
  /* F. which face is opposite? */
  function nvOpp(lv){
    const cs=nvRandNet(),fr=nvFrames(cs),letters=shuffle(['a','b','c','d','e','f']),L=cs.map((c,i)=>letters[i]);
    const idx=new Map(cs.map((c,i)=>[c[0]+','+c[1],i]));const byN=new Map();fr.forEach((f,k)=>byN.set(f.n.join(','),idx.get(k)));
    const target=rr(0,5),oppI=byN.get(v3.neg(fr.get(cs[target][0]+','+cs[target][1]).n).join(','));
    const others=[0,1,2,3,4,5].filter(i=>i!==target).sort((a,b)=>L[a]<L[b]?-1:1);
    const tile=i=>nvOptTile(`<text x="50" y="68" text-anchor="middle" font-size="58" font-weight="800" fill="${NV_INK}">${L[i]}</text>`);
    const same=cs.filter((c,i)=>i!==target&&i!==oppI&&false);
    const t=cs[target],o=cs[oppI],inLine=(t[0]===o[0]&&Math.abs(t[1]-o[1])===2)||(t[1]===o[1]&&Math.abs(t[0]-o[0])===2);
    const expl=inLine?`Face ${L[oppI]} is in the same straight line as face ${L[target]}, with exactly one square between them. In a line of squares, the ones two apart end up on opposite sides of the cube.`:`Fold the squares up around face ${L[target]} one at a time. Face ${L[oppI]} ends up on the far side. Opposite faces never touch, and you can tell them apart because you have to go round two folds to get from one to the other.`;
    return {html:`This net is folded to make a cube. <b>Which face will be opposite face ${L[target]}?</b><span class="note" style="display:block">Pick one face as the bottom. Fold the others up around it.</span>`,diag:nvNetDraw(cs,i=>`<text x="50" y="68" text-anchor="middle" font-size="58" font-weight="800" fill="${NV_INK}">${L[i]}</text>`),kind:'single',
      opts:others.map(i=>({v:i,t:tile(i),ok:i===oppI,why:i===oppI?'':`Face ${L[i]} ${nvTouches(cs,fr,target,i)?'touches face '+L[target]+' on the cube, so it cannot be opposite.':'is not opposite face '+L[target]+'. Fold it up in your head to check.'}`,_d:L[i]})),expl,chk:{type:'opp',cs,letters:L,target,answer:oppI}}}
  const nvTouches=(cs,fr,a,b)=>{const na=fr.get(cs[a][0]+','+cs[a][1]).n,nb=fr.get(cs[b][0]+','+cs[b][1]).n;return v3.dot(na,nb)===0};
  /* G. which cube can be made from this net? (symbols that look the same when turned a quarter, so only the order matters) */
  function nvCubeNetSym(lv){
    const cs=nvRandNet(),fr=nvFrames(cs),syms=shuffle(CS_SYMS.slice()),faceSym={},symIdx={};
    cs.forEach((c,i)=>{faceSym[fr.get(c[0]+','+c[1]).n.join(',')]=syms[i];symIdx[syms[i]]=i});
    const sym=n=>faceSym[n.join(',')],views=nvViews().map(v=>[sym(v.top),sym(v.left),sym(v.right)]);
    const valid=new Set(views.map(v=>v.join('|'))),show=pick(views),hidden=syms.filter(s=>!show.includes(s));
    const pool=[];const swaps=[[1,0,2],[2,1,0],[0,2,1]].map(p=>p.map(i=>show[i]));
    const reps=[];hidden.forEach(h=>{for(let k=0;k<3;k++){const t=show.slice();t[k]=h;reps.push(t)}});
    let sw=shuffle(swaps.filter(x=>!valid.has(x.join('|')))),rp=shuffle(reps.filter(x=>!valid.has(x.join('|'))));
    const need=4,chosen=[];if(lv>=2&&sw.length)chosen.push(sw.shift());if(rp.length)chosen.push(rp.shift());
    for(const x of shuffle(sw.concat(rp))){if(chosen.length<need&&!chosen.some(y=>y.join('|')===x.join('|')))chosen.push(x)}
    const all=[show].concat(chosen.slice(0,4)),opp=s=>{const n=fr.get(cs[symIdx[s]][0]+','+cs[symIdx[s]][1]).n;return faceSym[v3.neg(n).join(',')]};
    const why=t=>{for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(opp(t[i])===t[j])return `The ${csName[t[i]]} and the ${csName[t[j]]} are opposite faces on this net, so they can never be next to each other on the cube.`;
      const h=t.filter(x=>!show.includes(x));return h.length?`Look at the faces that meet at one corner. This cube has a ${csName[h[0]]} next to two faces it does not touch on this net.`:'The three faces are right, but they go round the corner in the wrong order. Check which face is on the left.'};
    return {html:'This net is folded up, with the pictures on the outside, to make a cube. <b>Which of these cubes can be made from the net?</b><span class="note" style="display:block">Find two faces that are opposite on the net. They can never be seen together on the cube.</span>',diag:nvNetDraw(cs,i=>csDraw(syms[i])),kind:'single',
      opts:nvOpts(all.map(t=>nvCubeDraw(t[0],t[1],t[2])),0,i=>why(all[i]),all.map(t=>t.join('|'))),
      expl:`Each cube shows three faces that meet at a corner. On this net the ${csName[show[0]]}, the ${csName[show[1]]} and the ${csName[show[2]]} do meet at a corner: top, left and right. To check, find pairs that are opposite on the net (two apart in a line) and rule out any cube that shows them together.`,
      chk:{type:'cubesym',cs,syms,show,all,top:show}}}
  /* H. which picture belongs with this group? */
  function nvGroup(lv){
    const KS=['circle','square','pentagon','hexagon'],FS=['o','s','h'],dim=['kind','fill','dots'],free=pick(dim),fixed=dim.filter(d=>d!==free);
    const dom={kind:KS,fill:FS,dots:[1,2,3,4]};const base={};fixed.forEach(d=>base[d]=pick(dom[d]));
    const freeVals=shuffle(dom[free]).slice(0,3);
    const mk=o=>Object.assign({},base,o);
    const grp=freeVals.map(v=>mk({[free]:v}));
    const right=mk({[free]:pick(dom[free])});
    const wrongs=[];const viol=(d)=>pick(dom[d].filter(x=>x!==base[d]));
    wrongs.push(Object.assign({},right,{[fixed[0]]:viol(fixed[0])}));
    wrongs.push(Object.assign({},right,{[fixed[1]]:viol(fixed[1])}));
    wrongs.push(Object.assign({},right,{[fixed[0]]:viol(fixed[0]),[fixed[1]]:viol(fixed[1])}));
    let w4=Object.assign({},right,{[fixed[0]]:viol(fixed[0])});w4[free]=pick(dom[free]);wrongs.push(w4);
    const uniq=[right];for(const w of wrongs){if(!uniq.some(x=>JSON.stringify(x)===JSON.stringify(w)))uniq.push(w)}
    let g=0;while(uniq.length<5&&g++<50){const w=Object.assign({},right);const d=pick(fixed);w[d]=viol(d);if(!uniq.some(x=>JSON.stringify(x)===JSON.stringify(w)))uniq.push(w)}
    const DOTP=[[38,44],[62,44],[38,62],[62,62]];
    const pic=d=>{const p=nvPat();const body=nvShape(d.kind,50,50,38,d.fill,0,p.id)+DOTP.slice(0,d.dots).map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="7.5" fill="#fff" stroke="${NV_INK}" stroke-width="2.5"/>`).join('');return {inner:body,def:p.def}};
    const gp=grp.map(pic),pdef=gp.map(x=>x.def).join('');
    const strip=nvStrip(gp.map(x=>x.inner)).replace('</svg>',pdef+'</svg>');
    const names={kind:d=>nvNames[d.kind],fill:d=>NV_FILLN[d.fill],dots:d=>d.dots+(d.dots===1?' small circle':' small circles')};
    const feat=d=>d==='kind'?`they are all ${nvNames[base.kind]}`:d==='fill'?`they are all ${NV_FILLN[base.fill]}`:`they each have ${base.dots} small ${base.dots===1?'circle':'circles'} inside`;
    const tiles=uniq.map(d=>{const p=pic(d);return nvOptTile(p.inner).replace('</svg>',p.def+'</svg>')});
    return {html:'Look at the first three pictures. What do they have in common? <b>Which of the five pictures belongs with them?</b><span class="note" style="display:block">Some things are the same in all three. Other things change. Find what stays the same.</span>',diag:strip,kind:'single',
      opts:nvOpts(tiles,0,i=>{const o=uniq[i],bad=fixed.filter(d=>o[d]!==base[d]);return `This one breaks the rule: ${bad.length>1?'two things are different':'it is not true that '+feat(bad[0])}.`},uniq),
      expl:`Two things stay the same in all three: ${feat(fixed[0])}, and ${feat(fixed[1])}. The ${free==='kind'?'shape':free==='fill'?'shading':'number of circles'} changes, so it does not matter. Only one picture has both things.`,chk:{type:'group',base,free,fixed,group:grp,right,options:uniq}}}
  /* I. analogies with two changes at once */
  function nvAna2(lv){
    const type=pick(['fillcount','turnshade','cornerfill']),p=nvPat();
    let A,B,C,cands,tiles,rule,chk;
    if(type==='fillcount'){
      const k=pick([1,2]),a=rr(1,5-k),c0=rr(1,5-k),a2=a+k,c2=c0+k,f1=pick(['o','s']),f2=f1==='o'?'s':'o';
      A=nvCircles(a,f1);B=nvCircles(a2,f2);C=nvCircles(c0,f1);
      cands=nvDistinct([{n:c2,f:f2},{n:c2,f:f1},{n:c0,f:f2},{n:c2+1,f:f2},{n:c2-1,f:f2},{n:c2+1,f:f1}].filter(x=>x.n>=1&&x.n<=6),5);
      let g=1;while(cands.length<5){const x={n:g,f:f2};if(!cands.some(y=>y.n===x.n&&y.f===x.f))cands.push(x);g++}
      tiles=cands.map(x=>nvOptTile(nvCircles(x.n,x.f)));
      rule=`Two things change: ${k===1?'one more circle is':k+' more circles are'} added, and the circles go from ${NV_FILLN[f1]} to ${NV_FILLN[f2]}. ${c0} ${NV_FILLN[f1]} circle${c0>1?'s become':' becomes'} ${c2} ${NV_FILLN[f2]} circles.`;
      chk={type,right:{n:c2,f:f2},k,a,c0,f1,f2}}
    else if(type==='turnshade'){
      const q=pick([90,180,270]),a=pick([0,90,180,270]),c0=pick([0,90,180,270]),f1=pick(['w','g']),f2=f1==='w'?'g':'w',ang=x=>((x%360)+360)%360;
      const bg=f=>f==='g'?'<rect x="0" y="0" width="100" height="100" fill="#c9dfe2"/>':'';
      const t=(ang_,f)=>nvArrow(ang_,50,50,22).replace(/^/,bg(f));
      A=t(a,f1);B=t(ang(a+q),f2);C=t(c0,f1);const right=ang(c0+q);
      cands=nvDistinct([{a:right,f:f2},{a:right,f:f1},{a:c0,f:f2},{a:ang(c0-q),f:f2},{a:ang(right+90),f:f2},{a:ang(right+180),f:f1}],5);let g=0;while(cands.length<5){const x={a:g*90,f:f2};if(!cands.some(y=>y.a===x.a&&y.f===x.f))cands.push(x);g++}
      tiles=cands.map(x=>nvOptTile(t(x.a,x.f)));
      rule=`Two things change: the arrow turns ${q}° clockwise, and the background goes from ${f1==='w'?'white to grey':'grey to white'}. Do both to the third picture.`;
      chk={type,right:{a:right,f:f2},q,a,c0,f1,f2}}
    else{
      const q=pick([1,2,3]),a0=rr(0,3),c0=rr(0,3),f1=pick(['o','s']),f2=f1==='o'?'s':'o',cx=i=>((i%4)+4)%4;
      const dotT=(ci,f)=>`<circle cx="${NV_CORNERS[ci][0]}" cy="${NV_CORNERS[ci][1]}" r="10" fill="${f==='s'?NV_FILL:'#fff'}" stroke="${NV_INK}" stroke-width="3"/>`;
      A=dotT(a0,f1);B=dotT(cx(a0+q),f2);C=dotT(c0,f1);const right=cx(c0+q);
      cands=nvDistinct([{c:right,f:f2},{c:right,f:f1},{c:c0,f:f2},{c:cx(c0-q),f:f2},{c:cx(right+2),f:f2},{c:cx(right+2),f:f1}],5);let g=0;while(cands.length<5){const x={c:g,f:f2};if(!cands.some(y=>y.c===x.c&&y.f===x.f))cands.push(x);g++}
      tiles=cands.map(x=>nvOptTile(dotT(x.c,x.f)));
      rule=`Two things change: the dot moves ${q===1?'one corner':q+' corners'} clockwise, and it goes from ${NV_FILLN[f1]} to ${NV_FILLN[f2]}. Do both to the third picture.`;
      chk={type,right:{c:right,f:f2},q,a0,c0,f1,f2}}
    return {html:'The first picture changes into the second, and two things change. <b>Make the same two changes to the third picture. Which picture goes at the ?</b><span class="note" style="display:block">Write the two rules down in your head, then do both.</span>',diag:nvStrip([A,B,C,nvQ]),kind:'single',opts:nvOpts(tiles,0,()=>'This makes only one of the two changes, or makes a change that is not in the first pair.',cands),expl:rule,chk}}
  const NVR=[
   {id:'nvodd',name:'Odd one out (shapes)',first:'Look at the shapes one at a time. What is the same about four of them? Which one breaks it?',gen:nvOdd},
   {id:'nvseq',name:'What comes next (pictures)',first:'Cover the question mark. Say what changes from one picture to the next. Then do it once more.',gen:nvSeq},
   {id:'nvmat',name:'Missing square (grid)',first:'Look along one row, then down one column. What stays the same and what changes?',gen:nvMatrix},
   {id:'nvturn',name:'Turn or flip a shape',first:'Pick one corner of the shape. Where does it end up after the turn or flip?',gen:nvTurn},
   {id:'nvcube',name:'Counting cubes',first:'Count the towers one at a time, front to back. Remember the cubes hidden behind.',gen:nvCubes},
   {id:'nvfold',name:'Fold and cut',first:'Unfold it in your head. The fold is like a mirror. Where will the hole appear on the other side?',gen:nvFold},
   {id:'nvhid',name:'Hidden pattern',first:'Trace the pattern with your finger, one line at a time. Which picture has every line?',gen:nvHidden},
   {id:'nvbuild',name:'Build the solid (pieces)',first:'Count the cubes in the shape, then in each set of pieces. Then try fitting the biggest piece in first.',gen:nvBuild},
   {id:'nvana',name:'Analogies (A is to B as C is to ?)',first:'Look at the first picture and the second. Say what changed: number, shading, size or direction. Then do exactly that to the third.',gen:nvAna},
   {id:'nvseq2',name:'What comes next (two rules)',first:'Name the number. Name the shading or the place. Does every second picture have its own rule? Check each rule on every picture.',gen:nvSeq2},
   {id:'nvoddp',name:'Odd one out (sides and corners)',first:'Count the sides of each shape. Is any curved? What do four of them share that one does not?',gen:nvOddP},
   {id:'nvmatsum',name:'Missing square (adding up)',first:'Take a complete row. Do the first two boxes join together or take away to make the third? Test it on the next row.',gen:nvMatSum},
   {id:'nvnet',name:'Cube nets',first:'Pick one square as the bottom. Fold the others up around it in your head. Do two squares land on the same face?',gen:nvNet},
   {id:'nvopp',name:'Opposite face on a net',first:'Pick one face as the bottom. Fold the others up around it. Which face ends up on the far side?',gen:nvOpp},
   {id:'nvcube2',name:'Which cube from this net',first:'Find two faces that are opposite on the net. They can never be seen together. Then check the order round one corner.',gen:nvCubeNetSym},
   {id:'nvgroup',name:'Belongs to the group',first:'What is the same in all three pictures? Say two things. Then check each answer against both.',gen:nvGroup},
   {id:'nvana2',name:'Analogies (two changes)',first:'Name both changes between the first two pictures. Number, shading, direction or place? Do both to the third.',gen:nvAna2},
   {id:'nvrot3d',name:'Turn the solid',first:'Pick one cube that sticks out and follow it as you turn the shape in your mind. Watch out for mirror images.',gen:nvRot3}];
  /* ---------- Puzzles and Problem Solving families (Drop 5). Interactive areas: tiles to place, pairs to join, line-ups to try. All questions are original. ---------- */
  const pzPlain=h=>String(h).replace(/<[^>]+>/g,'');
  const pzTile=(label,i,on)=>`<button type="button" class="pz-tile${on?' sel':''}" data-pz-t="${i}" aria-label="Tile ${esc(pzPlain(label))}">${label}</button>`;
  const pzSlotB=(inner,i,filled)=>`<button type="button" class="pz-slot${filled?' fill':''}" data-pz-s="${i}" aria-label="Box ${i+1}${filled?', holds '+esc(pzPlain(inner)):', empty'}">${inner||''}</button>`;
  /* tiles into slots: tap a tile then a box, or drag. cfg: tiles (html), n slots, draw(w,slotHtml), ready(w), ok(w), btn(w,name), after(w), mode */
  function slotUI(c){
    c.tiles=c.tiles.map(String);
    return {mode:c.mode||'graded',
      init:()=>({slot:Array(c.n).fill(-1),sel:-1,saved:[],msg:''}),
      view(w,lock){
        const sh=i=>{const t=w.slot[i];return pzSlotB(t>=0?c.tiles[t]:'',i,t>=0)};
        const bank=c.tiles.map((t,i)=>w.slot.includes(i)?'':pzTile(t,i,w.sel===i)).join('');
        return c.draw(w,sh)+`<div class="pz-bank" aria-label="Tiles to place">${bank||'<span class="note">Every tile is placed.</span>'}</div>`
          +(lock?'':`<div class="pz-btns"><button type="button" class="btn btn-sm btn-ghost" data-pz-b="clear">Clear all</button>${c.btns?c.btns(w):''}</div>`)+(c.after?c.after(w):'')},
      act(w,k,v){
        if(k==='b'){if(v==='clear'){w.slot.fill(-1);w.sel=-1;return true}return c.btn?c.btn(w,v):false}
        if(k==='t'){if(w.slot.includes(v)){w.slot[w.slot.indexOf(v)]=-1;return true}w.sel=w.sel===v?-1:v;return true}
        if(k==='s'){if(w.sel>=0){w.slot[v]=w.sel;w.sel=-1;if(c.auto&&w.slot.every(x=>x>=0))c.auto(w);return true}if(w.slot[v]>=0){w.slot[v]=-1;return true}return false}
        if(k==='d'){const [t,s]=v;const o=w.slot.indexOf(t);if(o>=0)w.slot[o]=-1;w.slot[s]=t;w.sel=-1;if(c.auto&&w.slot.every(x=>x>=0))c.auto(w);return true}
        return false},
      ready:c.ready,ok:c.ok}}
  const pzNum=(w,tiles,idx)=>{const d=idx.map(i=>w.slot[i]>=0?tiles[w.slot[i]]:null);if(d.some(x=>x===null))return null;if(d.length>1&&d[0]===0)return NaN;return +d.join('')};

  /* 1. fill the column sum */
  function pzDigits(lv){
    let a,b,op;
    if(lv<=1){op='+';a=rr(25,68);b=rr(25,68)}
    else if(lv===2){op='−';a=rr(240,890);b=rr(21,99)}
    else if(lv===3){op='−';let g=0;do{a=rr(500,990);b=rr(130,Math.min(a-100,480));g++}while(g<200&&(a%10)>=(b%10)&&(Math.floor(a/10)%10)>=(Math.floor(b/10)%10))}
    else{op='−';a=rr(2100,9300);b=rr(310,Math.min(a-900,980))}
    const c=op==='+'?a+b:a-b,rows=[String(a),String(b),String(c)];
    const wd=Math.max(...rows.map(r=>r.length));
    const cells=[];rows.forEach((r,ri)=>{for(let k=0;k<r.length;k++)cells.push({r:ri,col:wd-r.length+k,d:+r[k]})});
    const nb=lv<=1?3:lv===2?3:lv===3?4:5;
    const pickIdx=shuffle(cells.map((_,i)=>i));let blanks=pickIdx.slice(0,nb);
    /* always blank one units digit so the child has a place to start */
    const units=cells.map((x,i)=>x.col===wd-1?i:-1).filter(i=>i>=0);if(!blanks.some(i=>units.includes(i))){blanks[0]=pick(units)}
    blanks=Array.from(new Set(blanks));
    const tiles=blanks.map(i=>cells[i].d);if(lv>=4)tiles.push(rr(0,9));
    const order=shuffle(tiles.map((d,i)=>i)),tl=order.map(i=>tiles[i]);
    const slotOf={};blanks.forEach((ci,si)=>slotOf[ci]=si);
    const ui=slotUI({tiles:tl,n:blanks.length,
      draw:(w,sh)=>{const g=ri=>{let h='';const rc=cells.map((x,i)=>({x,i})).filter(o=>o.x.r===ri);
          for(let col=0;col<wd;col++){const o=rc.find(q=>q.x.col===col);h+=o?(slotOf[o.i]!==undefined?sh(slotOf[o.i]):`<span class="pz-fix">${o.x.d}</span>`):`<span class="pz-fix"></span>`}return h};
        return `<div class="pz-col" style="grid-template-columns:34px repeat(${wd},46px)" role="group" aria-label="${a} ${op} ${b} = ${c} with some digits missing"><span class="pz-fix"></span>${g(0)}<span class="pz-fix">${op}</span>${g(1)}<span class="pz-rule" style="grid-column:1/-1"></span><span class="pz-fix">=</span>${g(2)}</div>`},
      ready:w=>w.slot.every(x=>x>=0),
      ok:w=>{if(!w.slot.every(x=>x>=0))return false;const n=r=>{const idx=cells.map((x,i)=>x.r===r?i:-1).filter(i=>i>=0);const ds=idx.map(i=>slotOf[i]===undefined?cells[i].d:tl[w.slot[slotOf[i]]]);if(ds[0]===0)return NaN;return +ds.join('')};
        const A=n(0),B=n(1),C=n(2);return !isNaN(A)&&!isNaN(B)&&!isNaN(C)&&(op==='+'?A+B===C:A-B===C)}});
    const inv=op==='+'?`${c} − ${b} = ${a}`:`${c} + ${b} = ${a}`;
    return {html:`Tap a tile, then tap an empty box (or drag the tile) to make this ${op==='+'?'addition':'subtraction'} correct.${lv>=4?' <b>One tile is not needed.</b>':' Every tile is used once.'}`,kind:'work',ui,
      expl:`The finished sum is ${a} ${op} ${b} = ${c}. Start with the units column on the right, then move left one column at a time${op==='−'?', borrowing when the top digit is too small':', carrying when a column makes ten or more'}. Check it with the opposite sum: ${inv}.`}}

  /* 2. magic square */
  function pzMagic(lv){
    const base=[[2,7,6],[9,5,1],[4,3,8]];let g=base.map(r=>r.slice());
    for(let k=rr(0,3);k>0;k--)g=g[0].map((_,i)=>g.map(r=>r[i]).reverse());if(Math.random()<.5)g=g.map(r=>r.slice().reverse());
    const m=lv<=2?1:pick([1,2,3]),d=lv<=1?pick([0,1,2]):lv===2?pick([3,5,10]):pick([0,4,7,10]),S=15*m+3*d;
    const val=g.map(r=>r.map(v=>v*m+d)),nb=lv<=1?4:lv===2?5:6;
    const cells=shuffle([0,1,2,3,4,5,6,7,8]);let blanks=cells.slice(0,nb);
    const slotOf={};blanks.forEach((ci,si)=>slotOf[ci]=si);
    const tl=shuffle(blanks.map(ci=>val[Math.floor(ci/3)][ci%3]));
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const at=(w,ci)=>slotOf[ci]===undefined?val[Math.floor(ci/3)][ci%3]:(w.slot[slotOf[ci]]>=0?tl[w.slot[slotOf[ci]]]:null);
    const ui=slotUI({tiles:tl,n:nb,
      draw:(w,sh)=>`<div class="pz-mag" role="group" aria-label="A three by three square">${[0,1,2,3,4,5,6,7,8].map(ci=>slotOf[ci]!==undefined?sh(slotOf[ci]):`<span class="pz-fix pz-given">${val[Math.floor(ci/3)][ci%3]}</span>`).join('')}</div>`,
      ready:w=>w.slot.every(x=>x>=0),
      ok:w=>w.slot.every(x=>x>=0)&&lines.every(l=>l.reduce((s,ci)=>s+at(w,ci),0)===S)});
    const row=(r)=>val[r].join(' + ')+' = '+S;
    return {html:`Make a magic square. <b>Every row, every column and both corner-to-corner lines must add up to ${S}.</b> Place the tiles in the empty boxes. Every tile is used once.`,kind:'work',ui,
      expl:`Find a line that has only one box missing: the missing number is ${S} take away the other two. For example ${row(0)}. Then use the new number to find the next gap. The middle number is always ${S} ÷ 3 = ${S/3}.`}}

  /* 3. who stands where (clue puzzle) */
  const PZ_NAMES=['Asha','Bram','Cleo','Dev','Elin','Finn'];
  function pzSeat(lv){
    const n=lv<=2?3:lv===3?4:5,names=shuffle(PZ_NAMES).slice(0,n);
    const perms=(a)=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
    const all=perms(names.map((_,i)=>i)),secret=pick(all);   /* secret[pos]=person */
    const posOf=(p,x)=>p.indexOf(x);
    const mk=(kind,x,y)=>{const T={front:p=>posOf(p,x)===0,end:p=>posOf(p,x)===n-1,notfront:p=>posOf(p,x)!==0,notend:p=>posOf(p,x)!==n-1,before:p=>posOf(p,x)<posOf(p,y),behind:p=>posOf(p,x)===posOf(p,y)+1,next:p=>Math.abs(posOf(p,x)-posOf(p,y))===1,place:p=>posOf(p,x)===y};
      const nm=i=>`<b>${names[i]}</b>`,ord=['first','second','third','fourth','fifth'];
      const txt={front:`${nm(x)} is at the front.`,end:`${nm(x)} is at the back.`,notfront:`${nm(x)} is not at the front.`,notend:`${nm(x)} is not at the back.`,before:`${nm(x)} is somewhere in front of ${nm(y)}.`,behind:`${nm(x)} stands directly behind ${nm(y)}.`,next:`${nm(x)} stands next to ${nm(y)}.`,place:`${nm(x)} is ${ord[y]} in the line.`}[kind];
      return {kind,x,y,f:T[kind],txt}};
    const cands=[];for(let x=0;x<n;x++){cands.push(mk('front',x),mk('end',x),mk('notfront',x),mk('notend',x));for(let k=0;k<n;k++)cands.push(mk('place',x,k));for(let y=0;y<n;y++)if(x!==y){cands.push(mk('before',x,y),mk('behind',x,y),mk('next',x,y))}}
    const good=cands.filter(c=>c.f(secret));let clues=[],left=all;
    while(left.length>1){const sc=good.map(c=>[left.filter(c.f).length,c]).filter(x=>x[0]<left.length).sort((a,b)=>a[0]-b[0]);const top=sc.slice(0,Math.min(3,sc.length)),ch=pick(top);clues.push(ch[1]);left=left.filter(ch[1].f)}
    /* drop clues that turned out not to be needed */
    for(let i=clues.length-1;i>=0;i--){const rest=clues.filter((_,j)=>j!==i);if(all.filter(p=>rest.every(c=>c.f(p))).length===1)clues=rest}
    const tl=shuffle(names.map((_,i)=>i)).map(i=>`<span class="pz-nm">${names[i]}</span>`),nmOf=t=>names.findIndex(nm=>`<span class="pz-nm">${nm}</span>`===tl[t]);
    const ui=slotUI({tiles:tl,n,
      draw:(w,sh)=>`<ol class="pz-clues">${clues.map(c=>`<li>${c.txt}</li>`).join('')}</ol><div class="pz-line"><span class="pz-end">Front</span>${Array.from({length:n},(_,i)=>`<span class="pz-pos"><small>${i+1}</small>${sh(i)}</span>`).join('')}<span class="pz-end">Back</span></div>`,
      ready:w=>w.slot.every(x=>x>=0),
      ok:w=>{if(!w.slot.every(x=>x>=0))return false;const p=w.slot.map(nmOf);return clues.every(c=>c.f(p))}});
    return {html:`${n} children are queuing to meet the dragon. Use the clues to work out where each child stands. Tap a name, then tap a place in the line (or drag the name).`,kind:'work',ui,
      expl:`Start with the clue that tells you the most, then use the others to rule places out. The line from front to back is ${secret.map(i=>names[i]).join(', ')}. Read each clue again against this line to check it.`}}

  /* 4. join the pairs */
  const PZ_SOLID={cube:{n:'cube',V:[[6,20],[30,20],[30,44],[6,44],[18,8],[42,8],[42,32],[18,32]],E:[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]],v:8,e:12,f:6},
    tetra:{n:'triangular pyramid',V:[[4,42],[36,42],[22,30],[20,6]],E:[[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]],v:4,e:6,f:4},
    pyr:{n:'square pyramid',V:[[4,42],[34,42],[46,30],[16,30],[25,6]],E:[[0,1],[1,2],[2,3],[3,0],[4,0],[4,1],[4,2],[4,3]],v:5,e:8,f:5},
    prism:{n:'triangular prism',V:[[4,44],[30,44],[17,22],[18,32],[44,32],[31,10]],E:[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]],v:6,e:9,f:5}};
  const pzSolidSVG=(k,x,y,s)=>{const o=PZ_SOLID[k],f=s/50;return `<g transform="translate(${x-25*f},${y-25*f}) scale(${f})" fill="none" stroke="#5a4029" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${o.E.map(([a,b])=>`<line x1="${o.V[a][0]}" y1="${o.V[a][1]}" x2="${o.V[b][0]}" y2="${o.V[b][1]}"/>`).join('')}${o.V.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.2" fill="#a8332b" stroke="none"/>`).join('')}</g>`};
  const PZ_POLY={3:'triangle',4:'square',5:'pentagon',6:'hexagon',8:'octagon'};
  const pzPolySVG=(n,x,y,r)=>{const pts=Array.from({length:n},(_,i)=>{const a=-Math.PI/2+(n%2===0?Math.PI/n:0)+i*2*Math.PI/n;return (x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1)}).join(' ');return `<polygon points="${pts}" fill="#f3e3b8" stroke="#5a4029" stroke-width="2.6" stroke-linejoin="round"/>`};
  function pzLink(lv){
    let items;
    if(lv<=1){const ns=shuffle([3,4,5,6,8]).slice(0,5);items=ns.map(k=>({draw:(x,y)=>pzPolySVG(k,x,y,24),label:'corners',name:PZ_POLY[k],ans:k}))}
    else{const ks=shuffle(Object.keys(PZ_SOLID));
      if(lv===2)items=ks.map(k=>({draw:(x,y)=>pzSolidSVG(k,x,y,56),label:'corners (vertices)',name:PZ_SOLID[k].n,ans:PZ_SOLID[k].v}));
      else if(lv===3)items=ks.map(k=>({draw:(x,y)=>pzSolidSVG(k,x,y,56),label:'edges',name:PZ_SOLID[k].n,ans:PZ_SOLID[k].e}));
      else{let tries=0,pr;do{pr=ks.map(k=>pick(['v','e','f']));tries++}while(tries<300&&new Set(ks.map((k,i)=>PZ_SOLID[k][pr[i]])).size<4);
        const W={v:'corners',e:'edges',f:'faces'};items=ks.map((k,i)=>({draw:(x,y)=>pzSolidSVG(k,x,y,56),label:W[pr[i]],name:PZ_SOLID[k].n,ans:PZ_SOLID[k][pr[i]]}))}}
    const n=items.length,vals=shuffle(items.map(i=>i.ans)),rowH=64,H=n*rowH+8;
    const ui={mode:'graded',init:()=>({link:{},sel:-1}),
      view(w,lock){const cy=i=>8+rowH*i+rowH/2;let s=`<svg class="pz-link" viewBox="0 0 420 ${H}" role="group" aria-label="Join each shape on the left to its number on the right">`;
        items.forEach((it,i)=>{const c=w.link[i];if(c!==undefined)s+=`<line x1="212" y1="${cy(i)}" x2="318" y2="${cy(c)}" stroke="#2c6a72" stroke-width="4" stroke-linecap="round"/>`});
        items.forEach((it,i)=>{const on=w.sel===i;s+=`<g data-pz-t="${i}" style="cursor:pointer" role="button" aria-label="${esc(it.name)}, count the ${it.label}"><rect x="6" y="${cy(i)-28}" width="210" height="56" rx="12" fill="${on?'#f6c445':'#fffaf0'}" stroke="${on?'#b07a1a':'#8a7a58'}" stroke-width="2.4"/>${it.draw(40,cy(i))}<text x="76" y="${cy(i)-3}" font-size="13" font-weight="700" fill="#2a2118">${esc(it.name)}</text><text x="76" y="${cy(i)+15}" font-size="13" fill="#5a4a33">${it.label}</text><circle cx="212" cy="${cy(i)}" r="5" fill="#2c6a72"/></g>`});
        vals.forEach((v,j)=>{const linked=Object.values(w.link).includes(j);s+=`<g data-pz-s="${j}" style="cursor:pointer" role="button" aria-label="Number ${v}"><rect x="318" y="${cy(j)-24}" width="92" height="48" rx="12" fill="${linked?'#f3e3b8':'#fff'}" stroke="#8a7a58" stroke-width="2.4"/><circle cx="318" cy="${cy(j)}" r="5" fill="#2c6a72"/><text x="364" y="${cy(j)+9}" text-anchor="middle" font-size="26" font-weight="800" fill="#2a2118">${v}</text></g>`});
        return s+'</svg>'+(lock?'':`<div class="pz-btns"><button type="button" class="btn btn-sm btn-ghost" data-pz-b="clear">Clear all</button></div>`)},
      act(w,k,v){
        if(k==='b'&&v==='clear'){w.link={};w.sel=-1;return true}
        if(k==='t'){if(w.sel===v){w.sel=-1;return true}delete w.link[v];w.sel=v;return true}
        if(k==='s'){if(w.sel>=0){Object.keys(w.link).forEach(i=>{if(w.link[i]===v)delete w.link[i]});w.link[w.sel]=v;w.sel=-1;return true}
          const i=Object.keys(w.link).find(i=>w.link[i]===v);if(i!==undefined){delete w.link[i];return true}return false}
        return false},
      ready:w=>Object.keys(w.link).length===n,
      ok:w=>items.every((it,i)=>w.link[i]!==undefined&&vals[w.link[i]]===it.ans)};
    return {html:`Join each picture to the number that matches. Tap a picture, then tap a number. ${lv<=1?'Count the corners of each shape.':lv===2?'Count the corners (vertices) of each solid. Each red dot is a corner.':lv===3?'Count the edges of each solid. An edge is a line where two faces meet.':'Read the word under each picture. It says what to count.'}`,kind:'work',ui,
      expl:`Count carefully, one at a time, and tick them off. ${items.map(i=>`The ${i.name} has ${i.ans} ${i.label.replace(' (vertices)','')}.`).join(' ')}`}}

  /* 5. line-ups to try, then count them */
  const PZ_COL=['#d9342b','#2c6a72','#e0b83a','#7a5a9a','#3d8a4a'];
  function pzArr(lv){
    const n=lv<=2?3:4,L='ABCDE'.slice(0,n).split(''),chip=i=>`<span class="pz-ch" style="background:${PZ_COL[i]}">${L[i]}</span>`;
    const perms=(a)=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
    const all=perms(L.map((_,i)=>i));let rules=[];
    const R={first:x=>({t:`${L[x]} cannot stand first.`,f:p=>p[0]!==x}),before:(x,y)=>({t:`${L[x]} must stand somewhere in front of ${L[y]}.`,f:p=>p.indexOf(x)<p.indexOf(y)}),next:(x,y)=>({t:`${L[x]} and ${L[y]} must stand side by side.`,f:p=>Math.abs(p.indexOf(x)-p.indexOf(y))===1}),last:x=>({t:`${L[x]} must stand last.`,f:p=>p[n-1]===x})};
    if(lv<=1)rules=[R.first(rr(0,n-1))];else if(lv===2)rules=[R.before(0,1)];else if(lv===3)rules=[R.next(rr(0,1),2)];else rules=[R.first(0),R.next(1,2)];
    const valid=all.filter(p=>rules.every(r=>r.f(p))),cnt=valid.length,txt=p=>p.map(i=>L[i]).join('');
    const ui=slotUI({mode:'tool',tiles:L.map((_,i)=>chip(i)),n,
      draw:(w,sh)=>`<p class="pz-rule-t"><b>${rules.length>1?'Rules':'Rule'}:</b> ${rules.map(r=>r.t).join(' ')}</p><div class="pz-line">${Array.from({length:n},(_,i)=>`<span class="pz-pos"><small>${i+1}</small>${sh(i)}</span>`).join('')}</div>`,
      btns:w=>`<button type="button" class="btn btn-sm" data-pz-b="save">Save this line-up</button>`,
      btn:(w,name)=>{if(name!=='save')return false;
        if(!w.slot.every(x=>x>=0)){w.msg='Fill every place first.';return true}
        const p=w.slot.slice(),t=txt(p);
        if(!rules.every(r=>r.f(p)))w.msg=`${t} breaks a rule, so it does not count. Try another.`;
        else if(w.saved.includes(t))w.msg=`You already have ${t}.`;
        else{w.saved.push(t);w.msg=`Saved ${t}.`}
        w.slot.fill(-1);w.sel=-1;return true},
      after:w=>`<div class="pz-saved"><b>Line-ups you have found: ${w.saved.length}</b>${w.saved.length?`<div>${w.saved.map(t=>`<span class="pz-sv">${t}</span>`).join('')}</div>`:''}${w.msg?`<div class="pz-msg" role="status">${w.msg}</div>`:''}</div>`,
      ready:()=>true,ok:()=>true});
    const total=all.length;
    return {html:`${n} friends (${L.join(', ')}) line up to climb on the dragon. <b>How many different line-ups follow the rule${rules.length>1?'s':''}?</b> Use the try-it area to find them, then choose your answer below.`,kind:'choice',ui,
      opts:opts(cnt,[[total,'That is every line-up. You forgot that the rule rules some out.'],[total-cnt,'That is the number the rule rules out, not the number that are allowed.'],[cnt+1,'One more than there are. Did you count one twice?'],[cnt-1,'One too few. Be systematic: fix who is first, then list the others.']].filter(x=>x[0]>0)),
      expl:`List them in order: fix who stands first, then list the others. The ones that follow the rule are ${valid.map(txt).join(', ')}. That is ${cnt}.`}}

  /* 6. balance scales */
  const pzShape=(k,x,y,s)=>{const c={sq:'#2c6a72',ci:'#d9342b',tr:'#e0b83a'}[k];return k==='sq'?`<rect x="${x-s/2}" y="${y-s}" width="${s}" height="${s}" rx="3" fill="${c}" stroke="#2a2118" stroke-width="1.6"/>`:k==='ci'?`<circle cx="${x}" cy="${y-s/2}" r="${s/2}" fill="${c}" stroke="#2a2118" stroke-width="1.6"/>`:`<polygon points="${x-s/2},${y} ${x+s/2},${y} ${x},${y-s}" fill="${c}" stroke="#2a2118" stroke-width="1.6"/>`};
  const pzPan=(items,cx,y)=>{ /* items: [{k,n} or {g}] drawn in one row sitting on the pan */
    const flat=[];items.forEach(it=>{for(let i=0;i<(it.n||1);i++)flat.push(it)});const s=24,gap=3,w=flat.length*(s+gap);let x=cx-w/2+s/2,o='';
    flat.forEach(it=>{if(it.g!==undefined){o+=`<rect x="${x-s/2-2}" y="${y-s}" width="${s+4}" height="${s}" rx="3" fill="#8f949c" stroke="#2a2118" stroke-width="1.6"/><text x="${x}" y="${y-s/2+5}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${it.g}g</text>`}else o+=pzShape(it.k,x,y,s);x+=s+gap});return o};
  const pzBalance=(L,R,y0)=>`<g>${`<path d="M190 ${y0+104} L190 ${y0+46}" stroke="#5a4029" stroke-width="6"/><path d="M150 ${y0+106} h80" stroke="#5a4029" stroke-width="8" stroke-linecap="round"/><path d="M72 ${y0+46} H308" stroke="#5a4029" stroke-width="7" stroke-linecap="round"/><circle cx="190" cy="${y0+46}" r="7" fill="#e0b83a" stroke="#5a4029" stroke-width="2"/>`}${[[72,L],[308,R]].map(([x,it])=>`<path d="M${x-48} ${y0+82} H${x+48} Q${x+40} ${y0+96} ${x} ${y0+96} Q${x-40} ${y0+96} ${x-48} ${y0+82} Z" fill="#cf9a5c" stroke="#5a4029" stroke-width="2.4"/><path d="M${x} ${y0+46} L${x-40} ${y0+82} M${x} ${y0+46} L${x+40} ${y0+82}" stroke="#5a4029" stroke-width="1.6"/>${pzPan(it,x,y0+82)}`).join('')}</g>`;
  function pzBal(lv){
    const K=shuffle(['sq','ci','tr']),NM={sq:'square',ci:'circle',tr:'triangle'};let rows,ans,expl,q,wr=[];
    if(lv<=2){const w2=pick([2,3,4,5,6]),b=pick([2,3,4]),a=pick([2,3]);if((b*w2)%a||b*w2/a===w2){return pzBal(lv)}const w1=b*w2/a;
      rows=[{L:[{k:K[0],n:a}],R:[{k:K[1],n:b}]},{L:[{k:K[1]}],R:[{g:w2}]}];ans=w1;
      q=`The scales are balanced. Each ${NM[K[1]]} weighs the same as the others. <b>How much does one ${NM[K[0]]} weigh?</b>`;
      wr=[[b*w2,'That is the weight of all the other shapes together. The question asks for just one.'],[w1+a,'Adding does not help here. Think about how many of one shape balance the other.'],[w2,'That is the weight of the other shape.']];expl=`One ${NM[K[1]]} weighs ${w2} g. ${b} ${NM[K[1]]}s weigh ${b} × ${w2} = ${b*w2} g. That balances ${a} ${NM[K[0]]}s, so one ${NM[K[0]]} weighs ${b*w2} ÷ ${a} = ${w1} g.`}
    else if(lv===3){const w3=pick([2,3,4,5]),a=pick([2,3]),b=pick([2,3,4]);ans=a*b*w3;
      rows=[{L:[{k:K[0]}],R:[{k:K[1],n:a}]},{L:[{k:K[1]}],R:[{k:K[2],n:b}]},{L:[{k:K[2]}],R:[{g:w3}]}];
      q=`All three pictures balance. <b>How much does one ${NM[K[0]]} weigh?</b>`;
      wr=[[b*w3,'That is the middle shape. One more step to go.'],[a*b+w3,'You added. Each step multiplies instead.'],[a*w3,'You missed out one of the steps.']];expl=`One ${NM[K[2]]} weighs ${w3} g. One ${NM[K[1]]} balances ${b} ${NM[K[2]]}s, so it weighs ${b} × ${w3} = ${b*w3} g. One ${NM[K[0]]} balances ${a} ${NM[K[1]]}s, so it weighs ${a} × ${b*w3} = ${ans} g.`}
    else{const w2=pick([3,4,5,6,7]),a=pick([2,3,4]);const tot=(a+1)*w2;ans=a*w2;
      rows=[{L:[{k:K[0]}],R:[{k:K[1],n:a}]},{L:[{k:K[0]},{k:K[1]}],R:[{g:tot}]}];
      q=`Both pictures balance. <b>How much does one ${NM[K[0]]} weigh?</b>`;
      wr=[[tot,'That is both shapes together. The question asks for just the first one.'],[w2,'That is the weight of the other shape.'],[tot-a,'Take care. Work out one of the lighter shapes first.']];expl=`The first picture says one ${NM[K[0]]} is ${a} ${NM[K[1]]}s. So in the second picture, one ${NM[K[0]]} and one ${NM[K[1]]} are ${a} + 1 = ${a+1} ${NM[K[1]]}s, which weigh ${tot} g. One ${NM[K[1]]} is ${tot} ÷ ${a+1} = ${w2} g, so one ${NM[K[0]]} is ${a} × ${w2} = ${ans} g.`}
    const svg=`<svg viewBox="0 0 380 ${rows.length*122}" class="th-fig" role="img" aria-label="${rows.length} balanced sets of scales">${rows.map((r,i)=>pzBalance(r.L,r.R,i*122-6)).join('')}</svg>`;
    return {html:q,diag:svg,kind:'choice',opts:opts(ans,wr.filter(x=>x[0]>0&&x[0]!==ans),v=>v+' g',{sort:true,pos:true,step:lv<=2?1:2}),expl}}

  /* 7. ways to pay */
  function pzCoin(lv){
    const sets=lv<=1?[[1,2,5],[6,7,8]]:lv===2?[[1,2,5],[9,10,11,12]]:lv===3?[[1,2,5,10],[10,11,12]]:[[2,5,10],[20,22,24,25]];
    const coins=sets[0],total=pick(sets[1]);
    const ord=coins.slice().reverse();const w2=[];(function rec(i,left,cur){if(left===0){w2.push(cur.slice());return}if(i>=ord.length)return;const c=ord[i];for(let k=Math.floor(left/c);k>=0;k--){const nx=cur.slice();for(let m=0;m<k;m++)nx.push(c);rec(i+1,left-k*c,nx)}})(0,total,[]);
    const cnt=w2.length,show=w2.map(w=>{const g={};w.forEach(c=>g[c]=(g[c]||0)+1);return Object.keys(g).sort((a,b)=>b-a).map(c=>`${g[c]}×${c}p`).join(' + ')});
    return {html:`You have lots of ${coins.map(c=>c+'p').join(', ').replace(/, ([^,]*)$/,' and $1')} coins. <b>How many different ways can you pay exactly ${total}p?</b> Paying with different numbers of each coin counts as a different way.`,kind:'choice',
      opts:opts(cnt,[[cnt+1,'One too many. Did you count a way twice?'],[cnt-1,'One too few. Be systematic: start with the biggest coin and use fewer of it each time.'],[coins.length,'That is the number of kinds of coin, not the number of ways.']].filter(x=>x[0]>0),null,{sort:true,pos:true}),
      expl:`Be systematic: start with as many of the biggest coin as you can, then use one fewer each time and fill the rest with smaller coins. The ways are ${show.join('; ')}. That is ${cnt}.`}}

  /* 8. counting squares and rectangles */
  function pzSq(lv){
    const rect=lv>=4,c=lv<=1?2:lv===2?3:lv===3?4:pick([2,3]),r=rect?(lv>=4?pick([2,3]):c):c;
    let ans,expl;
    if(!rect){ans=0;const parts=[];for(let s=1;s<=c;s++){const k=(c-s+1)*(c-s+1);ans+=k;parts.push(`${s} by ${s}: ${k}`)}expl=`Count by size. ${parts.join('. ')}. Add them: ${ans}.`}
    else{let rs=0;for(let a=1;a<=r;a++)for(let b=1;b<=c;b++)rs+=(r-a+1)*(c-b+1);ans=rs;expl=`Choose where a rectangle starts and ends along the top and down the side. Along the top there are ${(c+1)*c/2} ways to choose, down the side there are ${(r+1)*r/2}. ${(c+1)*c/2} × ${(r+1)*r/2} = ${ans}.`}
    const cell=44,W=c*cell+16,H=r*cell+16;let g=`<svg viewBox="0 0 ${W} ${H}" class="th-fig" style="max-width:${Math.max(200,W*1.3)}px" role="img" aria-label="A grid of ${c} by ${r} small squares">`;
    g+=`<rect x="8" y="8" width="${c*cell}" height="${r*cell}" fill="#f3e3b8" stroke="#5a4029" stroke-width="3"/>`;for(let i=1;i<c;i++)g+=`<line x1="${8+i*cell}" y1="8" x2="${8+i*cell}" y2="${8+r*cell}" stroke="#5a4029" stroke-width="3"/>`;for(let j=1;j<r;j++)g+=`<line x1="8" y1="${8+j*cell}" x2="${8+c*cell}" y2="${8+j*cell}" stroke="#5a4029" stroke-width="3"/>`;g+='</svg>';
    const wr=[[c*r,'That counts only the smallest squares. There are bigger ones too.'],[ans+1,'One too many.'],[ans-1,'One too few. Count by size so you miss none.']];
    return {html:rect?`How many rectangles can you find in this grid? <b>A square counts as a rectangle.</b>`:`How many squares of every size can you find in this picture? <b>Count the big ones as well as the small ones.</b>`,diag:g,kind:'choice',opts:opts(ans,wr.filter(x=>x[0]>0),null,{sort:true,pos:true}),expl}}

  /* ---------- Path puzzle and picture line-ups (Drop 6) ---------- */
  function pzItems(lv,n){   /* the shapes to count, each with its answer */
    if(lv<=1){const ns=shuffle([3,4,5,6,8]).slice(0,n);return ns.map(k=>({draw:(x,y)=>pzPolySVG(k,x,y,21),label:'corners',short:'',name:PZ_POLY[k],ans:k}))}
    const ks=shuffle(Object.keys(PZ_SOLID)).slice(0,n);
    if(lv===2)return ks.map(k=>({draw:(x,y)=>pzSolidSVG(k,x,y,46),label:'corners',short:'',name:PZ_SOLID[k].n,ans:PZ_SOLID[k].v}));
    if(lv===3)return ks.map(k=>({draw:(x,y)=>pzSolidSVG(k,x,y,46),label:'edges',short:'',name:PZ_SOLID[k].n,ans:PZ_SOLID[k].e}));
    let tries=0,pr;do{pr=ks.map(()=>pick(['v','e','f']));tries++}while(tries<400&&new Set(ks.map((k,i)=>PZ_SOLID[k][pr[i]])).size<ks.length);
    const W={v:'corners',e:'edges',f:'faces'};return ks.map((k,i)=>({draw:(x,y)=>pzSolidSVG(k,x,y,40),label:W[pr[i]],short:W[pr[i]],name:PZ_SOLID[k].n,ans:PZ_SOLID[k][pr[i]]}))}
  /* find paths on a grid that join each pair without touching or crossing; returns the paths or null */
  function pzRoute(W,H,pairs,cap){
    const N=W*H,blocked=new Array(N).fill(false),used=new Array(N).fill(false),res=[];let nodes=0;pairs.forEach(([a,b])=>{blocked[a]=blocked[b]=true});
    const nbrs=c=>{const x=c%W,y=Math.floor(c/W),o=[];if(x>0)o.push(c-1);if(x<W-1)o.push(c+1);if(y>0)o.push(c-W);if(y<H-1)o.push(c+W);return shuffle(o)};
    const route=i=>{if(i===pairs.length)return true;const [s,t]=pairs[i],path=[s];
      const dfs=c=>{if(++nodes>cap)return false;
        if(c===t){res[i]=path.slice();return route(i+1)}
        for(const n of nbrs(c)){if(n===t||(!blocked[n]&&!used[n])){if(n!==t)used[n]=true;path.push(n);if(dfs(n))return true;path.pop();if(n!==t)used[n]=false}}return false};
      return dfs(s)};
    return route(0)?res:null}
  const PZ_PC=['#d9342b','#2c6a72','#e0b83a','#7a5a9a'];
  function pzPath(lv){
    const cfg=lv<=1?{W:5,H:4,k:3}:lv===2?{W:5,H:5,k:3}:lv===3?{W:6,H:5,k:4}:{W:6,H:6,k:4},CS=64,M=6,{W,H,k}=cfg;
    let items,sc,nc,vals,sol=null;
    for(let at=0;at<400&&!sol;at++){
      items=pzItems(lv,k);const cells=shuffle([...Array(W*H).keys()]);sc=cells.slice(0,k);nc=cells.slice(k,2*k);vals=shuffle(items.map(i=>i.ans));
      const pairs=items.map((it,i)=>[sc[i],nc[vals.indexOf(it.ans)]]);
      const md=([a,b])=>Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W));if(pairs.some(p=>md(p)<3))continue;
      /* make it a real puzzle: the shortest straight routes should get in each other's way */
      const box=([a,b])=>[Math.min(a%W,b%W),Math.max(a%W,b%W),Math.min(Math.floor(a/W),Math.floor(b/W)),Math.max(Math.floor(a/W),Math.floor(b/W))];
      let clash=0;for(let i=0;i<k;i++)for(let j=i+1;j<k;j++){const A=box(pairs[i]),B=box(pairs[j]);if(A[0]<=B[1]&&B[0]<=A[1]&&A[2]<=B[3]&&B[2]<=A[3])clash++}
      if(clash<2)continue;
      sol=pzRoute(W,H,pairs,60000)}
    if(!sol)return pzPath(lv);
    const pairs=items.map((it,i)=>[sc[i],nc[vals.indexOf(it.ans)]]);
    const ctr=c=>[M+(c%W)*CS+CS/2,M+Math.floor(c/W)*CS+CS/2];
    const shapeAt={},numAt={};sc.forEach((c,i)=>shapeAt[c]=i);nc.forEach((c,j)=>numAt[c]=j);
    const nb=(a,b)=>Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))===1;
    const complete=p=>p&&p.length>1&&numAt[p[p.length-1]]!==undefined;
    const taken=(w,cell,except)=>Object.keys(w.paths).some(i=>+i!==except&&w.paths[i].includes(cell));
    const extend=(w,i,cell)=>{const p=w.paths[i];if(!p||complete(p))return false;
      if(p.length>1&&cell===p[p.length-2]){p.pop();return true}
      const last=p[p.length-1];if(!nb(last,cell)||p.includes(cell))return false;
      if(shapeAt[cell]!==undefined)return false;
      if(numAt[cell]!==undefined){if(taken(w,cell,i))return false;p.push(cell);w.act=-1;return true}
      if(taken(w,cell,i))return false;p.push(cell);return true};
    const pathsHtml=w=>{let s='';Object.keys(w.paths).forEach(i=>{const p=w.paths[i];if(!p||p.length<2)return;
        s+=`<polyline points="${p.map(c=>ctr(c).join(',')).join(' ')}" fill="none" stroke="${PZ_PC[i]}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`});
      if(w.act>=0&&w.paths[w.act]){const e=ctr(w.paths[w.act][w.paths[w.act].length-1]);s+=`<circle cx="${e[0]}" cy="${e[1]}" r="11" fill="none" stroke="${PZ_PC[w.act]}" stroke-width="4"><animate attributeName="r" values="9;15;9" dur="1.2s" repeatCount="indefinite"/></circle>`}
      return s};
    const ui={mode:'graded',init:()=>({paths:{},act:-1}),
      view(w,lock){const SW=W*CS+2*M,SH=H*CS+2*M;let s=`<svg class="pz-path" viewBox="0 0 ${SW} ${SH}" style="touch-action:none;max-width:min(${Math.min(520,SW*1.4)}px,calc(44vh*${(SW/SH).toFixed(3)}))" role="group" aria-label="A grid. Draw a path from each shape to its number. Paths must not cross.">`;
        s+=`<rect x="${M}" y="${M}" width="${W*CS}" height="${H*CS}" rx="10" fill="#fff" stroke="#8a7a58" stroke-width="2.4"/>`;
        for(let c=0;c<W*H;c++)s+=`<rect x="${M+(c%W)*CS+2}" y="${M+Math.floor(c/W)*CS+2}" width="${CS-4}" height="${CS-4}" rx="7" fill="#f7efd8" stroke="#e3d6ac" stroke-width="1"/>`;
        s+=`<g id="pzpl" style="pointer-events:none">${pathsHtml(w)}</g>`;
        items.forEach((it,i)=>{const [x,y]=ctr(sc[i]);s+=`<g style="pointer-events:none"><rect x="${x-CS/2+4}" y="${y-CS/2+4}" width="${CS-8}" height="${CS-8}" rx="10" fill="#fffaf0" stroke="${PZ_PC[i]}" stroke-width="4"/>${it.draw(x,y-(it.short?4:0))}${it.short?`<text x="${x}" y="${y+CS/2-9}" text-anchor="middle" font-size="10" font-weight="700" fill="#5a4a33">${it.short}</text>`:''}</g>`});
        vals.forEach((v,j)=>{const [x,y]=ctr(nc[j]);s+=`<g style="pointer-events:none"><rect x="${x-CS/2+4}" y="${y-CS/2+4}" width="${CS-8}" height="${CS-8}" rx="10" fill="#fff" stroke="#5a4a33" stroke-width="3"/><text x="${x}" y="${y+10}" text-anchor="middle" font-size="30" font-weight="800" fill="#2a2118">${v}</text></g>`});
        for(let c=0;c<W*H;c++)s+=`<rect data-pz-g="${c}" x="${M+(c%W)*CS}" y="${M+Math.floor(c/W)*CS}" width="${CS}" height="${CS}" fill="rgba(0,0,0,0)" style="cursor:pointer"/>`;
        return s+'</svg>'+(lock?'':`<div class="pz-btns"><button type="button" class="btn btn-sm btn-ghost" data-pz-b="clear">Clear all paths</button></div>`)},
      patch(w){const el=document.getElementById('pzpl');if(el)el.innerHTML=pathsHtml(w)},
      act(w,kk,v){
        if(kk==='b'&&v==='clear'){w.paths={};w.act=-1;return true}
        if(kk==='gd'){const cell=v;
          if(shapeAt[cell]!==undefined){const i=shapeAt[cell];w.paths[i]=[cell];w.act=i;return true}
          for(const i of Object.keys(w.paths)){const p=w.paths[i],ix=p.indexOf(cell);if(ix>=0){if(ix<p.length-1||complete(p)){p.length=complete(p)&&ix===p.length-1?p.length-1:ix+1}w.act=+i;return true}}
          if(w.act>=0)return extend(w,w.act,cell);return false}
        if(kk==='gm'){if(w.act>=0)return extend(w,w.act,v);return false}
        return false},
      ready:w=>items.every((_,i)=>complete(w.paths[i])),
      ok:w=>{if(!items.every((_,i)=>complete(w.paths[i])))return false;const seen=new Set();
        for(let i=0;i<items.length;i++){const p=w.paths[i];if(p[0]!==sc[i])return false;
          for(let j=0;j<p.length;j++){if(j&&!nb(p[j-1],p[j]))return false;if(seen.has(p[j]))return false;seen.add(p[j])}
          if(vals[numAt[p[p.length-1]]]!==items[i].ans)return false}return true}};
    const word=lv<=1?'corners':lv===2?'corners (vertices)':lv===3?'edges':'what its word says';
    return {dbg:{W,H,sc,nc,vals,ans:items.map(i=>i.ans),sol},html:`Draw a path from <b>each picture</b> to the <b>number that matches it</b> (count the ${word}). <b>Paths must not cross or touch each other.</b> Drag your finger along the squares, or tap them one at a time.`,kind:'work',ui,sol,
      expl:`First count for each picture: ${items.map(i=>`the ${i.name} has ${i.ans}`).join(', ')}. Then plan the routes. Start with the path that has the least room, such as one that starts in a corner or is boxed in. Paths can only go up, down, left or right, and each square can be used once. If you get stuck, rub out a path by tapping on it and try a different way round.`}}

  /* picture line-ups with an automatic count */
  const PZ_PIC={sun:'Sun',moon:'Moon',star:'Star',tree:'Tree',boat:'Boat',house:'House'};
  const pzIcon=(k,s)=>{const sz=s||44;const body={
    sun:`<circle cx="22" cy="22" r="9" fill="#f6c445" stroke="#8a5a10" stroke-width="2"/>${[0,45,90,135,180,225,270,315].map(a=>`<line x1="${22+13*Math.cos(a*Math.PI/180)}" y1="${22+13*Math.sin(a*Math.PI/180)}" x2="${22+19*Math.cos(a*Math.PI/180)}" y2="${22+19*Math.sin(a*Math.PI/180)}" stroke="#d98a10" stroke-width="3" stroke-linecap="round"/>`).join('')}`,
    moon:`<path d="M28 6 A17 17 0 1 0 38 30 A14 14 0 1 1 28 6 Z" fill="#c9c2e8" stroke="#4a3f7a" stroke-width="2" stroke-linejoin="round"/>`,
    star:`<polygon points="${nvPoly(5,22,23,18,0,true)}" fill="#f0c43a" stroke="#8a5a10" stroke-width="2" stroke-linejoin="round"/>`,
    tree:`<rect x="19" y="30" width="6" height="10" fill="#7a5230"/><polygon points="22,4 36,22 8,22" fill="#3d8a4a" stroke="#1f5a2a" stroke-width="2" stroke-linejoin="round"/><polygon points="22,14 39,34 5,34" fill="#4aa05a" stroke="#1f5a2a" stroke-width="2" stroke-linejoin="round"/>`,
    boat:`<path d="M5 28 H39 L33 38 H11 Z" fill="#a8673a" stroke="#5a3418" stroke-width="2" stroke-linejoin="round"/><line x1="22" y1="6" x2="22" y2="28" stroke="#5a3418" stroke-width="2.4"/><polygon points="24,8 36,25 24,25" fill="#fff" stroke="#5a4a33" stroke-width="2" stroke-linejoin="round"/><polygon points="20,12 20,25 9,25" fill="#d9342b" stroke="#5a4a33" stroke-width="2" stroke-linejoin="round"/>`,
    house:`<rect x="8" y="20" width="28" height="19" fill="#e8d3a0" stroke="#5a4029" stroke-width="2"/><polygon points="5,21 22,6 39,21" fill="#c8483a" stroke="#5a2a20" stroke-width="2" stroke-linejoin="round"/><rect x="18" y="27" width="8" height="12" fill="#7a5230"/>`}[k];
    return `<svg viewBox="0 0 44 44" width="${sz}" height="${sz}" role="img" aria-label="${PZ_PIC[k]}"><title>${PZ_PIC[k]}</title>${body}</svg>`};
  function pzPics(lv){
    const n=lv<=1?3:4,ks=shuffle(Object.keys(PZ_PIC)).slice(0,n),nm=i=>PZ_PIC[ks[i]].toLowerCase();
    const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
    const all=perms(ks.map((_,i)=>i));
    const RL={nf:x=>({t:`The ${nm(x)} cannot go in the first frame.`,f:p=>p[0]!==x}),nl:x=>({t:`The ${nm(x)} cannot go in the last frame.`,f:p=>p[n-1]!==x}),
      ne:x=>({t:`The ${nm(x)} cannot go at either end.`,f:p=>p[0]!==x&&p[n-1]!==x}),
      adj:(x,y)=>({t:`The ${nm(x)} and the ${nm(y)} must be in frames next to each other.`,f:p=>Math.abs(p.indexOf(x)-p.indexOf(y))===1}),
      nadj:(x,y)=>({t:`The ${nm(x)} and the ${nm(y)} must not be in frames next to each other.`,f:p=>Math.abs(p.indexOf(x)-p.indexOf(y))!==1}),
      bef:(x,y)=>({t:`The ${nm(x)} must be somewhere to the left of the ${nm(y)}.`,f:p=>p.indexOf(x)<p.indexOf(y)})};
    const mkRules=()=>{const [a,b,c]=shuffle(ks.map((_,i)=>i));
      if(lv<=1)return [pick([RL.nf(a),RL.nl(a),RL.bef(a,b)])];
      if(lv===2)return [pick([RL.adj(a,b),RL.ne(a),RL.bef(a,b),RL.nadj(a,b)])];
      if(lv===3)return [pick([RL.adj(a,b),RL.bef(a,b)]),pick([RL.nf(c),RL.nl(c),RL.ne(c)])];
      return [pick([RL.nadj(a,b),RL.adj(a,b)]),RL.bef(c,a),pick([RL.nf(b),RL.nl(b)])]};
    let rules,valid,g=0;const lo=lv<=1?2:4,hi=lv<=1?5:lv===2?12:lv===3?10:9;
    do{rules=mkRules();valid=all.filter(p=>rules.every(r=>r.f(p)));g++}while(g<300&&(valid.length<lo||valid.length>hi));
    const cnt=valid.length,showN=p=>p.map(i=>PZ_PIC[ks[i]]).join(', ');
    const ui=slotUI({mode:'tool',tiles:ks.map(k=>pzIcon(k,46)),n,
      draw:(w,sh)=>`<p class="pz-rule-t"><b>${rules.length>1?'Rules':'Rule'}:</b> ${rules.map(r=>r.t).join(' ')}</p><div class="pz-line pz-pics">${Array.from({length:n},(_,i)=>`<span class="pz-pos"><small>Frame ${i+1}</small>${sh(i)}</span>`).join('')}</div>`,
      auto:w=>{const p=w.slot.slice(),key=p.join('');let res,why='';
        const broken=rules.find(r=>!r.f(p));
        if(broken){res='bad';why=broken.t}else if(w.saved.includes(key)){res='dup'}else{res='new';w.saved.push(key)}
        w.last={p,res,why};w.slot.fill(-1);w.sel=-1},
      after:w=>{const row=(p,s)=>p.map(i=>pzIcon(ks[i],s)).join('');let h='<div class="pz-saved">';
        if(w.last){h+=`<div class="pz-msg" role="status"><span class="pz-mini">${row(w.last.p,28)}</span> ${w.last.res==='new'?'<b>New arrangement saved.</b>':w.last.res==='dup'?'<b>You already have that one.</b>':'<b>That does not follow the rules.</b> '+w.last.why}</div>`}
        h+=`<div class="pz-count"><b>Arrangements found so far: <span class="pz-big">${w.saved.length}</span></b></div>`;
        if(w.saved.length)h+=`<div class="pz-found">${w.saved.map(k=>`<span class="pz-sv pz-mini">${row(k.split('').map(Number),24)}</span>`).join('')}</div>`;
        return h+'</div>'},
      btns:()=>'',ready:()=>true,ok:()=>true});
    const ex=valid.slice(0,6).map(showN);
    return {dbg:{n,rules:rules.map(r=>r.t),ks,valid},html:`${n} pictures hang in a row of ${n} frames, one picture in each frame. <b>How many different ways can they be hung, following the ${rules.length>1?'rules':'rule'}?</b> Put the pictures in the frames. The computer keeps count of the new ones you find. When you think you have found every one, type the number.`,kind:'typed',ans:String(cnt),ui,
      expl:`The answer is ${cnt}. Be systematic: decide which picture goes in the first frame, find every way to arrange the others, then change the first picture and do it again. Cross out any that break a rule. A few of them are: ${ex.join('; ')}${valid.length>6?'; and more':''}.`}}

  const PUZ=[
   {id:'pzdigits',name:'Fill the column sum',first:'Look at the units column on the right. Which box can you work out first? Then move left.',gen:pzDigits},
   {id:'pzmagic',name:'Magic square',first:'Find a line with only one gap. The gap must be the total take away the other two.',gen:pzMagic},
   {id:'pzseat',name:'Who stands where',first:'Start with the clue that tells you exactly where someone stands. Then use the others to rule places out.',gen:pzSeat},
   {id:'pzlink',name:'Join the pairs',first:'Count one picture at a time. Touch each corner or edge as you count so you do not miss one.',gen:pzLink},
   {id:'pzarr',name:'Count the line-ups',first:'Do not guess. Fix who stands first, then list the others in order. Use the try-it area.',gen:pzArr},
   {id:'pzbal',name:'Balance scales',first:'Start with the picture that has a weight on it. Work out one shape, then use it in the next picture.',gen:pzBal},
   {id:'pzcoin',name:'Ways to pay',first:'Start with as many of the biggest coin as you can. Then use one fewer each time.',gen:pzCoin},
   {id:'pzsq',name:'Count the shapes',first:'Count by size: all the smallest first, then the next size up. Write the totals down.',gen:pzSq},
   {id:'pzpath',name:'Draw the paths',first:'Count each picture first. Then start with the path that has the least room. Paths cannot cross or touch.',gen:pzPath},
   {id:'pzpics',name:'Pictures in frames',first:'Do not guess. Decide what goes in the first frame, then try every way to fill the rest. Then change the first picture.',gen:pzPics}];

  /* ---------- MAP QUEST (Merryn): geography for Year 2 and 3 of the UK national curriculum ---------- */
  const GEO_CAP={England:'London',Scotland:'Edinburgh',Wales:'Cardiff','Northern Ireland':'Belfast'};
  const GEO_CITYX=['Dublin','Manchester','Glasgow','Birmingham','Swansea','Paris'];
  const geoQ=(html,correct,wrongs,expl,whyFn,diag)=>{const q={html,kind:'single',opts:opts(correct,wrongs.map(v=>[v,whyFn?whyFn(v):'That is a different answer. The answer below shows how it works.']),null,{}),expl};if(diag)q.html=html+`<div style="margin:8px 0">${diag}</div>`;return q};
  function geoCap(lv){
    const ctry=Object.keys(GEO_CAP),c=pick(ctry),cap=GEO_CAP[c],other=ctry.filter(x=>x!==c);
    if(lv>=2&&Math.random()<.5){   /* the other way round */
      const rev=Object.keys(GEO_CAP).find(k=>GEO_CAP[k]===cap);
      return geoQ(`<b>${cap}</b> is the capital city of which country?`,rev,other,`${cap} is the capital city of ${rev}. The four capitals are London (England), Edinburgh (Scotland), Cardiff (Wales) and Belfast (Northern Ireland).`,v=>`The capital of ${v} is ${GEO_CAP[v]}, not ${cap}.`)}
    const wrong=shuffle(other.map(x=>GEO_CAP[x]).concat(lv>=2?GEO_CITYX:['Dublin'])).slice(0,4);
    const owner=v=>{const k=Object.keys(GEO_CAP).find(x=>GEO_CAP[x]===v);return k?`${v} is the capital of ${k}. It is not the capital of ${c}.`:`${v} is a big city, but it is not the capital of ${c}.`};
    return geoQ(`What is the capital city of <b>${c}</b>?`,cap,wrong,`The capital city of ${c} is ${cap}. The four capitals are London (England), Edinburgh (Scotland), Cardiff (Wales) and Belfast (Northern Ireland).`,owner)}
  const GEO_UK=[
   ['Which country is to the <b>north</b> of England?','Scotland',['Wales','Northern Ireland','France','Ireland'],'Scotland is the country north of England. Wales is to the west.'],
   ['Which country is to the <b>west</b> of England?','Wales',['Scotland','Northern Ireland','France','Spain'],'Wales is the country on the west side of England. Scotland is to the north.'],
   ['How many countries are in the United Kingdom?','4',['3','5','2','6'],'The United Kingdom has four countries: England, Scotland, Wales and Northern Ireland.'],
   ['Which three countries are on the island called Great Britain?','England, Scotland and Wales',['England, Wales and Northern Ireland','Scotland, Wales and Northern Ireland','England, Scotland and Northern Ireland','England, Ireland and Wales'],'Great Britain is the big island with England, Scotland and Wales on it. Northern Ireland is on a different island, with the Republic of Ireland.'],
   ['Which country of the United Kingdom is on the island of Ireland?','Northern Ireland',['Wales','Scotland','England','France'],'Northern Ireland shares the island of Ireland with the Republic of Ireland. It is not on Great Britain.'],
   ['Which country is the <b>biggest</b> of the four in the United Kingdom?','England',['Scotland','Wales','Northern Ireland','Ireland'],'England is the biggest of the four countries, and most people live there. Scotland is the next biggest.'],
   ['The flag with a red cross on white is the flag of which country?','England',['Scotland','Wales','Northern Ireland','France'],'The red cross on a white background is the flag of England, the cross of St George. Scotland has a white cross on blue. Wales has a red dragon.'],
   ['Which country has a red dragon on its flag?','Wales',['England','Scotland','Northern Ireland','France'],'The flag of Wales has a red dragon on it. Ru and Ember would like it.']];
  function geoUk(lv){const it=pick(GEO_UK);const k=it[1],wr=shuffle(it[2]).slice(0,4);return geoQ(it[0],k,wr,it[3],v=>`${it[3]}`)}
  const GEO_LAND=[
   ['Ben Nevis','the highest mountain in the United Kingdom','Scotland',['Wales','England','Northern Ireland']],
   ['Snowdon','the highest mountain in Wales','Wales',['Scotland','England','Northern Ireland']],
   ['Scafell Pike','the highest mountain in England','England',['Scotland','Wales','Northern Ireland']],
   ['Slieve Donard','the highest mountain in Northern Ireland','Northern Ireland',['Scotland','Wales','England']]];
  const GEO_RIV=[['the River Thames','London'],['the River Clyde','Glasgow'],['the River Mersey','Liverpool'],['the River Tyne','Newcastle'],['the River Severn','Gloucester']];
  function geoLand(lv){
    if(Math.random()<.5){const it=pick(GEO_LAND);
      if(lv>=2&&Math.random()<.5)return geoQ(`<b>${it[0]}</b> is a mountain. In which country is it?`,it[2],it[3].concat(['Ireland']),`${it[0]} is ${it[1]}. It is in ${it[2]}.`,v=>`${it[0]} is not in ${v}. It is in ${it[2]}.`);
      const names=GEO_LAND.map(x=>x[0]);return geoQ(`Which mountain is in <b>${it[2]}</b>?`,it[0],names.filter(n=>n!==it[0]).concat(['Mount Everest']).slice(0,4),`${it[0]} is ${it[1]}.`,v=>{const o=GEO_LAND.find(x=>x[0]===v);return o?`${v} is in ${o[2]}, not ${it[2]}.`:`Mount Everest is the highest mountain in the whole world, but it is far away in Asia.`})}
    const it=pick(GEO_RIV);const all=GEO_RIV.map(x=>x[1]);
    return geoQ(`<b>${it[0].replace('the ','The ')}</b> flows through which city?`,it[1],all.filter(c=>c!==it[1]).concat(['Cardiff']).slice(0,4),`${it[0].replace('the ','The ')} flows through ${it[1]}. Cities are often built beside a river.`,v=>{const o=GEO_RIV.find(x=>x[1]===v);return o?`${o[0].replace('the ','The ')} flows through ${v}.`:`That city is not on this river.`})}
  const GEO_SEA=[
   ['Which sea is on the <b>east</b> side of England and Scotland?','The North Sea',['The Irish Sea','The English Channel','The Mediterranean Sea','The Red Sea'],'The North Sea is on the east coast of England and Scotland.'],
   ['Which sea is <b>between</b> Great Britain and Ireland?','The Irish Sea',['The North Sea','The English Channel','The Black Sea','The Baltic Sea'],'The Irish Sea lies between Great Britain and Ireland.'],
   ['Which water is between the south of England and France?','The English Channel',['The North Sea','The Irish Sea','The Red Sea','The Black Sea'],'The English Channel is the narrow sea between southern England and France.'],
   ['Which big ocean is to the <b>west</b> of the United Kingdom?','The Atlantic Ocean',['The Pacific Ocean','The Indian Ocean','The Arctic Ocean','The Southern Ocean'],'The Atlantic Ocean is to the west of the United Kingdom. It is between Europe and America.'],
   ['The United Kingdom is an <b>island</b> country. What does island mean?','Land with water all round it',['Land with mountains all round it','A very hot place','A place with no people','A big city'],'An island is land with water all the way round it. Great Britain is an island.']];
  function geoSea(lv){const it=pick(GEO_SEA);return geoQ(it[0],it[1],shuffle(it[2]).slice(0,4),it[3],v=>`${it[3]}`)}
  const GEO_CONT=[['Egypt','Africa'],['Kenya','Africa'],['Nigeria','Africa'],['India','Asia'],['China','Asia'],['Japan','Asia'],['France','Europe'],['Spain','Europe'],['Italy','Europe'],['Canada','North America'],['Mexico','North America'],['the United States','North America'],['Brazil','South America'],['Peru','South America'],['Argentina','South America'],['Australia','Oceania']];
  const GEO_CONTS=['Africa','Antarctica','Asia','Europe','North America','Oceania','South America'];
  function geoCont(lv){
    if(lv>=3&&Math.random()<.4){const f=pick([['How many continents are there?','7',['5','6','8','9'],'There are seven continents: Africa, Antarctica, Asia, Europe, North America, Oceania and South America.'],['Which is the <b>biggest</b> continent?','Asia',['Europe','Africa','Antarctica','Oceania'],'Asia is the biggest continent, and the most people live there.'],['Which continent is the <b>coldest</b>, covered in ice, with penguins?','Antarctica',['Africa','Asia','Europe','Oceania'],'Antarctica is the coldest continent. It is at the South Pole and nearly all of it is covered in ice.'],['Which continent do we live on?','Europe',['Asia','Africa','North America','Oceania'],'The United Kingdom is in Europe.']]);return geoQ(f[0],f[1],f[2],f[3],v=>`${f[3]}`)}
    const it=pick(GEO_CONT);const wr=shuffle(GEO_CONTS.filter(c=>c!==it[1])).slice(0,4);
    return geoQ(`<b>${it[0].replace(/^the /,'the ')}</b> is a country. Which continent is it in?`,it[1],wr,`${it[0].replace(/^t/,'T')} is in ${it[1]}. The seven continents are Africa, Antarctica, Asia, Europe, North America, Oceania and South America.`,v=>`It is not in ${v}. It is in ${it[1]}.`)}
  const GEO_OC=[
   ['Which is the <b>biggest</b> ocean in the world?','The Pacific Ocean',['The Atlantic Ocean','The Indian Ocean','The Arctic Ocean','The Southern Ocean'],'The Pacific Ocean is the biggest ocean. It is bigger than all the land put together.'],
   ['Which ocean is round the <b>North Pole</b>, and is icy?','The Arctic Ocean',['The Pacific Ocean','The Indian Ocean','The Atlantic Ocean','The Southern Ocean'],'The Arctic Ocean is round the North Pole. Much of it is frozen.'],
   ['Which ocean is round <b>Antarctica</b>, at the bottom of the world?','The Southern Ocean',['The Arctic Ocean','The Indian Ocean','The Atlantic Ocean','The Pacific Ocean'],'The Southern Ocean is round Antarctica, at the bottom of the world.'],
   ['Which ocean is between <b>Europe and America</b>?','The Atlantic Ocean',['The Pacific Ocean','The Indian Ocean','The Arctic Ocean','The Southern Ocean'],'The Atlantic Ocean lies between Europe and America. A ship from the United Kingdom to New York crosses it.'],
   ['Which ocean is to the south of <b>India</b>?','The Indian Ocean',['The Atlantic Ocean','The Arctic Ocean','The Pacific Ocean','The Southern Ocean'],'The Indian Ocean is to the south of India, and it is named after India.'],
   ['How many oceans are there?','5',['3','4','6','7'],'There are five oceans: Pacific, Atlantic, Indian, Southern and Arctic.']];
  function geoOcean(lv){const it=pick(GEO_OC);return geoQ(it[0],it[1],shuffle(it[2]).slice(0,4),it[3],v=>`${it[3]}`)}
  const GEO_CLI=[
   ['Which place is the <b>hottest</b>: near the Equator, or near the North Pole?','Near the Equator',['Near the North Pole','Near the South Pole','The same everywhere'],'The Equator is the line round the middle of the Earth. The sun shines straight down there, so it is hot. The poles are at the top and bottom, and are very cold.'],
   ['Where do <b>polar bears</b> live?','The Arctic, near the North Pole',['Antarctica, near the South Pole','In the desert','In a hot rainforest'],'Polar bears live in the Arctic, near the North Pole. There are no polar bears in Antarctica.'],
   ['Where do <b>penguins</b> like emperor penguins live?','Antarctica, near the South Pole',['The Arctic, near the North Pole','In the desert','In a hot rainforest'],'Emperor penguins live in Antarctica, near the South Pole. It is the coldest place on Earth.'],
   ['Which animal lives in a hot, dry <b>desert</b>?','A camel',['A polar bear','A penguin','A seal'],'A camel can live in a hot desert, because it can go a long time without water.'],
   ['A hot, wet forest near the Equator is called a …','Rainforest',['Desert','Glacier','Meadow'],'A rainforest is a hot, wet forest near the Equator. Parrots and monkeys live there.'],
   ['The North Pole and the South Pole are the two …','Coldest places on Earth',['Hottest places on Earth','Biggest cities','Longest rivers'],'The North Pole and the South Pole are at the top and bottom of the Earth. They are very cold and covered in ice and snow.'],
   ['What do we call a very hot, dry place with sand and few plants?','A desert',['A rainforest','A glacier','A harbour'],'A desert is hot and dry, with very little rain. The Sahara is the biggest hot desert.']];
  function geoClim(lv){const it=pick(GEO_CLI);return geoQ(it[0],it[1],shuffle(it[2]).slice(0,4),it[3],v=>`${it[3]}`)}
  const GCOMP_DIRS=['north','east','south','west'],GCOMP_OPP={north:'south',south:'north',east:'west',west:'east',northeast:'south-west','north-east':'south-west','south-west':'north-east','north-west':'south-east','south-east':'north-west'};
  const gcCap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
  function geoCompassSVG(items){   /* a little map: the home square is in the middle; a compass rose in the corner */
    const S=44,w=5*S+10,h=5*S+10;let s=`<svg viewBox="0 0 ${w+90} ${h}" class="th-fig" style="max-width:360px" role="img" aria-label="A small map with a compass"><rect x="4" y="4" width="${5*S}" height="${5*S}" rx="8" fill="#e8f0d8" stroke="#8a7a58" stroke-width="2"/>`;
    for(let i=1;i<5;i++){s+=`<line x1="${4+i*S}" y1="4" x2="${4+i*S}" y2="${4+5*S}" stroke="#c9d6b0"/><line x1="4" y1="${4+i*S}" x2="${4+5*S}" y2="${4+i*S}" stroke="#c9d6b0"/>`}
    items.forEach(it=>{const cx=4+it.x*S+S/2,cy=4+it.y*S+S/2;s+=`<circle cx="${cx}" cy="${cy}" r="${S/2-3}" fill="#fffaf0" stroke="${it.c||'#5a4a33'}" stroke-width="2.5"/><text x="${cx}" y="${cy+8}" text-anchor="middle" font-size="22">${it.e}</text>`});
    const rx=w+34,ry=48;s+=`<g font-family="Georgia,serif" font-weight="800" fill="#2a2118" text-anchor="middle"><polygon points="${rx},${ry-30} ${rx+7},${ry} ${rx},${ry+30} ${rx-7},${ry}" fill="#d9342b" opacity=".85"/><polygon points="${rx-30},${ry} ${rx},${ry-7} ${rx+30},${ry} ${rx},${ry+7}" fill="#2c6a72" opacity=".85"/><text x="${rx}" y="${ry-35}" font-size="15">N</text><text x="${rx}" y="${ry+50}" font-size="15">S</text><text x="${rx-39}" y="${ry+5}" font-size="15">W</text><text x="${rx+39}" y="${ry+5}" font-size="15">E</text></g></svg>`;return s}
  function geoCompass(lv){
    if(lv<=1&&Math.random()<.5){const d=pick(GCOMP_DIRS);return geoQ(`Which direction is <b>opposite</b> to ${d}?`,GCOMP_OPP[d],GCOMP_DIRS.filter(x=>x!==GCOMP_OPP[d]&&x!==d),`The opposite of ${d} is ${GCOMP_OPP[d]}. North and south are opposites, and so are east and west.`,v=>v===d?`That is the same direction, not the opposite.`:`${gcCap1(v)} is a different direction. The opposite of ${d} is ${GCOMP_OPP[d]}.`)}
    if(lv>=3&&Math.random()<.4){const d=pick(['north-east','north-west','south-east','south-west']);return geoQ(`Which direction is <b>opposite</b> to ${d}?`,GCOMP_OPP[d],['north-east','north-west','south-east','south-west','north','south'].filter(x=>x!==GCOMP_OPP[d]&&x!==d).slice(0,4),`The opposite of ${d} is ${GCOMP_OPP[d]}. Flip north to south and east to west.`,v=>v===d?`That is the same direction, not the opposite.`:`The opposite of ${d} is ${GCOMP_OPP[d]}.`)}
    const d=pick(GCOMP_DIRS),E=['⛵','🌳','⛺','🏫','🐑','🏰'];const things=shuffle(E).slice(0,2),home={x:2,y:2,e:'🏠',c:'#d9342b'};
    const k=rr(1,2),dx={north:0,south:0,east:k,west:-k}[d],dy={north:-k,south:k,east:0,west:0}[d];
    const items=[home,{x:2+dx,y:2+dy,e:things[0]}];
    return geoQ(`Look at the map. The ${{'⛵':'boat','🌳':'tree','⛺':'tent','🏫':'school','🐑':'sheep','🏰':'castle'}[things[0]]} is to the … of the house.`,d,GCOMP_DIRS.filter(x=>x!==d),`Look at where the compass says north is: straight up. The ${{'⛵':'boat','🌳':'tree','⛺':'tent','🏫':'school','🐑':'sheep','🏰':'castle'}[things[0]]} is ${k} square${k>1?'s':''} ${d} of the house.`,v=>`It is not ${v}. Find the house, then count which way you go to reach it: it is ${d}.`,geoCompassSVG(items))}
  const GEO=[
   {id:'geocap',name:'Capital cities',first:'Say the four countries and their capitals in your head: England, Scotland, Wales, Northern Ireland.',gen:geoCap},
   {id:'geouk',name:'The four countries',first:'Picture a map of the United Kingdom. Where is each country?',gen:geoUk},
   {id:'geoland',name:'Hills and rivers',first:'Think of the country first, then the mountain or the river.',gen:geoLand},
   {id:'geosea',name:'Seas and islands',first:'Picture the coast. Which water is on which side of Britain?',gen:geoSea},
   {id:'geocont',name:'Continents',first:'There are seven continents. Picture a world map and find the country.',gen:geoCont},
   {id:'geoocean',name:'Oceans',first:'There are five oceans. Which one is by the cold poles, and which is the biggest?',gen:geoOcean},
   {id:'geoclim',name:'Hot and cold places',first:'The Equator is hot. The poles are cold. Which animal fits which place?',gen:geoClim},
   {id:'geocomp',name:'Maps and compass',first:'North is up on a map. East is to the right. Find the house first.',gen:geoCompass}];

  /* ---------- Merryn's Word Quest (English vocabulary) and Science Quest: Year 2/3, with rising levels ---------- */
  function mqBank(id,name,first,items){
    return {id,name,first,gen:lv=>{
      const ok=items.filter(i=>(i[4]||1)<=lv),pool=ok.length?ok:items,top=pool.filter(i=>(i[4]||1)===Math.min(lv,3)),it=(top.length&&Math.random()<.6)?pick(top):pick(pool);
      return geoQ(it[0],it[1],shuffle(it[2]).slice(0,3),it[3]||('The answer is '+it[1]+'.'),null)}}}
  const mqSyn=(w,a,x,l)=>[`Which word means the same as <b>${w}</b>?`,a,x,`<b>${w}</b> means the same as <b>${a}</b>.`,l];
  const mqOpp=(w,a,x,l)=>[`Which word means the opposite of <b>${w}</b>?`,a,x,`The opposite of <b>${w}</b> is <b>${a}</b>.`,l];
  const mqMean=(w,a,x,l)=>[`What does <b>${w}</b> mean?`,a,x,`<b>${w}</b> means ${a}.`,l];
  const mqFit=(s,a,x,l)=>[`Which word fits best? <i>${s}</i>`,a,x,`<b>${a}</b> fits best: ${s.replace('___','<b>'+a+'</b>')}`,l];
  const GENG=[
   mqBank('engsyn','Same meaning','Say the word in a sentence. Then try each answer in the same sentence.',[
    mqSyn('big','huge',['tiny','soft','slow'],1),mqSyn('happy','glad',['angry','tired','hungry'],1),mqSyn('small','little',['loud','tall','cold'],1),mqSyn('fast','quick',['slow','heavy','quiet'],1),
    mqSyn('sad','unhappy',['cheerful','excited','proud'],1),mqSyn('begin','start',['finish','stop','hide'],1),mqSyn('shout','yell',['whisper','sing','mumble'],1),mqSyn('tired','sleepy',['lively','hungry','careful'],1),
    mqSyn('scared','frightened',['brave','calm','proud'],2),mqSyn('clever','smart',['silly','lazy','shy'],2),mqSyn('hurry','rush',['dawdle','linger','rest'],2),mqSyn('reply','answer',['question','argue','wonder'],2),
    mqSyn('enormous','gigantic',['miniature','ordinary','gentle'],2),mqSyn('brave','bold',['timid','cruel','tidy'],2),mqSyn('seldom','rarely',['often','always','daily'],3),mqSyn('peculiar','strange',['ordinary','polite','famous'],3),
    mqSyn('tremble','shake',['march','climb','wander'],3),mqSyn('delighted','very pleased',['very upset','very tired','very late'],3),mqSyn('ancient','very old',['brand new','very small','far away'],3)]),
   mqBank('engopp','Opposites','Think of the word, then ask: what is the very other end of it?',[
    mqOpp('hot','cold',['wet','dry','sweet'],1),mqOpp('up','down',['over','high','top'],1),mqOpp('day','night',['morning','light','sun'],1),mqOpp('full','empty',['heavy','round','tall'],1),
    mqOpp('loud','quiet',['noisy','brave','fast'],1),mqOpp('open','shut',['wide','broken','tidy'],1),mqOpp('rough','smooth',['bumpy','sharp','hard'],2),mqOpp('wide','narrow',['long','short','thick'],2),
    mqOpp('arrive','depart',['reach','enter','visit'],2),mqOpp('cheap','expensive',['small','plain','useful'],2),mqOpp('brave','cowardly',['bold','fearless','strong'],2),mqOpp('increase','decrease',['grow','rise','add'],3),
    mqOpp('generous','selfish',['kind','rich','polite'],3),mqOpp('victory','defeat',['success','prize','match'],3),mqOpp('ancient','modern',['old','tidy','late'],3),mqOpp('sharp','blunt',['pointy','thin','shiny'],3)]),
   mqBank('engmean','What does it mean?','Look for a smaller word inside it, or think where you have heard it before.',[
    mqMean('gentle','soft and kind',['loud and rough','tall and thin','quick and clever'],1),mqMean('delicious','tasting very good',['smelling very bad','looking very old','feeling very cold'],1),
    mqMean('journey','a trip from one place to another',['a kind of boat','a long sleep','a loud noise'],1),mqMean('sprint','to run very fast',['to walk slowly','to jump up and down','to sit down'],1),
    mqMean('curious','wanting to find out',['very sleepy','very angry','very tidy'],2),mqMean('miserable','very unhappy',['very hungry','very clean','very quick'],2),mqMean('ravenous','very, very hungry',['very, very tired','very, very small','very, very loud'],2),
    mqMean('fragile','easily broken',['very heavy','very shiny','very old'],2),mqMean('vanish','to disappear',['to arrive','to shout','to grow'],2),mqMean('dwelling','a place where someone lives',['a kind of dance','a sharp tool','a loud storm'],3),
    mqMean('predator','an animal that hunts other animals',['an animal that eats plants','a baby animal','a pet animal'],3),mqMean('reluctant','not wanting to do something',['very keen to do something','able to do something','sorry for something'],3),
    mqMean('stroll','a slow, relaxed walk',['a fast run','a high jump','a long swim'],3),mqMean('exhausted','extremely tired',['extremely hungry','extremely clever','extremely tall'],3)]),
   mqBank('engfit','Which word fits?','Read the sentence with each word in the gap. Which one makes sense?',[
    mqFit('The cat crept ___ across the room so nobody would hear.','silently',['loudly','angrily','happily'],1),mqFit('It was a ___ day, with not a cloud in the sky.','sunny',['gloomy','stormy','foggy'],1),
    mqFit('She spoke ___ so the baby would not wake.','softly',['loudly','rudely','proudly'],1),mqFit('The ___ soup burned my tongue.','hot',['cold','dry','noisy'],1),
    mqFit('It was so ___ outside that we wore our thickest coats.','freezing',['boiling','sunny','noisy'],2),mqFit('The baby was ___, so she fell asleep at once.','exhausted',['excited','curious','cheerful'],2),
    mqFit('The knight was very ___ and was not afraid of the dragon.','brave',['timid','lazy','greedy'],2),mqFit('We ___ the cake equally between the four of us.','shared',['wasted','hid','dropped'],2),
    mqFit('After the long walk, we were ___ for a drink of water.','desperate',['tidy','proud','bored'],3),mqFit('I was ___ when I saw my cake on the floor.','upset',['delighted','generous','relaxed'],3),
    mqFit('The ___ clouds meant it was going to rain.','dark',['sticky','friendly','crunchy'],2),mqFit('The ___ old house had been empty for years.','gloomy',['cheerful','brand new','tasty'],3)])];
  const GSCI=[
   mqBank('sciplant','Plants','Think about the parts of a plant and what each part does.',[
    ['Which part of a plant takes in water from the soil?','The roots',['The petals','The leaves','The fruit'],'The roots take in water from the soil and hold the plant in place.',1],
    ['Which part of a plant holds it up and carries water to the leaves?','The stem',['The seeds','The petals','The fruit'],'The stem holds the plant up and carries water to the leaves.',1],
    ['Which part of a plant makes food using sunlight?','The leaves',['The roots','The seeds','The soil'],'Leaves use sunlight, water and air to make food for the plant.',1],
    ['Which part of a plant is often bright and brings insects to it?','The flower',['The root','The stem','The seed'],'Bright flowers bring insects such as bees. Flowers can then make seeds.',1],
    ['What do plants need to grow well?','Light, water and warmth',['Only salt and sand','Darkness and ice','Sweets and milk'],'Plants need light, water and warmth, and they take what they need from the soil and the air.',1],
    ['A plant kept in a dark cupboard will ...','turn pale and become weak',['grow big and strong','turn bright blue','grow faster'],'Plants need light to make food. Without it they turn pale and weak.',2],
    ['What does a seed need to start to grow?','Water and warmth',['Bright light and ice','Salt and stones','Wind and noise'],'A seed starts to grow (germinate) when it has water and warmth.',2],
    ['Which of these grows from a bulb?','A daffodil',['A sunflower','An oak tree','A pea'],'A daffodil grows from a bulb. A sunflower and a pea grow from seeds.',2],
    ['Which type of tree keeps its leaves all year round?','Evergreen',['Deciduous','Tropical','Wild'],'Evergreen trees, like pine trees, keep their leaves all year. Deciduous trees lose theirs in autumn.',3],
    ['Trees that lose their leaves in autumn are called ...','deciduous',['evergreen','tropical','wild'],'Deciduous trees, like oak and beech, drop their leaves in autumn.',3],
    ['Seeds being carried away by wind, water or animals is called seed ...','dispersal',['storage','melting','freezing'],'Seed dispersal helps new plants grow far from the parent plant.',3],
    ['Which of these is a flowering plant?','A rose',['A moss','A fern','A mushroom'],'A rose has flowers. Mosses and ferns do not, and a mushroom is not a plant at all.',3]]),
   mqBank('sciani','Animals and us','Sort the animal or body part by what it does and how it lives.',[
    ['A fish breathes using its ...','gills',['lungs','wings','whiskers'],'Fish breathe underwater with gills.',1],
    ['Which of these is a bird?','A penguin',['A bat','A dolphin','A frog'],'A penguin is a bird. It has feathers and lays eggs, but cannot fly.',1],
    ['What is a baby frog called?','A tadpole',['A caterpillar','A cub','A chick'],'A baby frog is a tadpole. It grows legs and becomes a frog.',1],
    ['What does a caterpillar turn into?','A butterfly',['A beetle','A tadpole','A bird'],'A caterpillar makes a chrysalis and turns into a butterfly or a moth.',1],
    ['Which sense do we use our tongue for?','Taste',['Smell','Hearing','Sight'],'We taste with our tongue. We smell with our nose.',1],
    ['An animal that eats only plants is a ...','herbivore',['carnivore','omnivore','predator'],'Herbivores eat plants. Carnivores eat animals. Omnivores eat both.',2],
    ['An animal that eats only other animals is a ...','carnivore',['herbivore','omnivore','insect'],'Carnivores eat only animals. A lion is a carnivore.',2],
    ['Which of these is a reptile?','A snake',['A frog','A whale','A robin'],'A snake is a reptile. It has dry scales.',2],
    ['Which of these is an amphibian?','A frog',['A lizard','A snake','A goldfish'],'A frog is an amphibian. It starts life in water and later lives on land too.',2],
    ['How many legs does an insect have?','6',['4','8','10'],'An insect has 6 legs. A spider has 8, so a spider is not an insect.',2],
    ['What does the heart do?','Pumps blood around the body',['Digests food','Helps us see','Holds up the body'],'The heart pumps blood all round the body.',2],
    ['What do bones do?','Hold up and protect our body',['Make food','Pump blood','Help us breathe'],'Our skeleton holds us up and protects soft parts, like the brain and heart.',2],
    ['Which animals have fur or hair and feed their babies milk?','Mammals',['Reptiles','Birds','Insects'],'Mammals, like dogs, whales and people, have hair and feed their babies milk.',3],
    ['Which food helps to build strong bones and teeth?','Milk and cheese',['Sweets','Fizzy drinks','Crisps'],'Milk and cheese have calcium, which helps build strong bones and teeth.',3]]),
   mqBank('scihab','Habitats and food chains','A food chain starts with a plant. Follow the arrows to see who eats whom.',[
    ['A place where an animal or plant lives is its ...','habitat',['hobby','harvest','habit'],'A habitat is the place where a plant or animal lives, like a pond or a wood.',1],
    ['Where would you most likely find a coral reef?','In warm seas',['In a desert','At the North Pole','In a forest'],'Coral reefs grow in warm, shallow seas.',2],
    ['A woodlouse likes to live in a place that is ...','damp and dark',['hot and dry','bright and windy','icy and bare'],'Woodlice like damp, dark places, such as under logs.',2],
    ['Which animal has thick fur and fat to live in a very cold place?','A polar bear',['A camel','A parrot','A frog'],'A polar bear has thick fur and a layer of fat to keep it warm.',2],
    ['In a food chain, which living thing makes its own food?','The plant',['The rabbit','The fox','The owl'],'Plants make their own food using sunlight. Animals eat plants or other animals.',2],
    ['What do some animals do in winter when food is hard to find?','Hibernate, which means sleep through the winter',['Make food in their leaves','Turn into plants','Lay seeds'],'Some animals, like hedgehogs, hibernate: they sleep through the winter.',2],
    ['In the food chain grass → rabbit → fox, which is the predator?','The fox',['The grass','The rabbit','The sun'],'The predator hunts and eats. The fox hunts the rabbit.',2],
    ['In the food chain grass → rabbit → fox, which is the prey?','The rabbit',['The fox','The sun','The soil'],'The prey is the animal that gets hunted. The fox hunts the rabbit.',3],
    ['What is a camel\'s hump for?','It stores fat for energy',['It stores water','It helps it swim','It hides it in the sand'],'A camel\'s hump stores fat, which it can use as energy when food is hard to find.',3],
    ['Which of these is a tiny habitat, called a micro-habitat?','Under a log',['A whole forest','The Atlantic Ocean','A mountain range'],'A micro-habitat is a very small place where small animals live, like under a log.',3],
    ['A pond is a habitat. Which of these would live in it?','A tadpole',['A camel','A polar bear','A parrot'],'Tadpoles live in ponds. The others live somewhere else.',1],
    ['Why do animals need a habitat?','It gives them food, water and shelter',['It gives them a car','It gives them homework','It gives them money'],'A habitat gives animals the food, water and shelter they need.',1]]),
   mqBank('scimat','Materials','Think about what the material is like: hard or soft, bendy or stiff, see-through or not.',[
    ['Which material is transparent, so you can see through it?','Glass',['Wood','Metal','Brick'],'Glass is transparent: light goes through it, so you can see through it.',1],
    ['Which of these is a solid?','A brick',['Orange juice','Air','Steam'],'A brick is a solid. It keeps its shape.',1],
    ['Which of these is a liquid?','Orange juice',['A pencil','A rock','A coin'],'A liquid flows and takes the shape of its container, like juice.',1],
    ['Which material is waterproof?','Plastic',['Paper','Cotton','Tissue'],'Plastic is waterproof: water cannot soak through it.',1],
    ['Why are wellies made of rubber?','It is waterproof and bendy',['It is see-through','It is magnetic','It dissolves'],'Rubber keeps water out, and it bends so you can walk.',2],
    ['Which of these is a natural material?','Wool',['Plastic','Nylon','Concrete'],'Wool comes from sheep, so it is natural. The others are made by people.',2],
    ['Which of these is made by people (man-made)?','Plastic',['Wood','Cotton','Stone'],'People make plastic in factories. The others come from nature.',2],
    ['A material that bends easily is ...','flexible',['rigid','transparent','shiny'],'Flexible means easy to bend. Rigid means stiff.',2],
    ['Which would be best to mop up a spill?','A sponge',['A plastic bag','A metal spoon','A glass cup'],'A sponge is absorbent, so it soaks up liquid.',2],
    ['Which of these would float in water?','A cork',['A coin','A stone','A key'],'Cork is light for its size, so it floats.',2],
    ['When ice is heated, it ...','melts',['freezes','falls','breaks'],'Heat melts ice into water.',2],
    ['Which of these is a gas?','Air',['Milk','Sand','Ice'],'Air is a mixture of gases.',2],
    ['What is it called when water turns into a gas, water vapour?','Evaporation',['Freezing','Melting','Hatching'],'Evaporation is when a liquid turns into a gas.',3],
    ['Which of these dissolves in water?','Sugar',['Sand','Pebbles','Wood chips'],'Sugar dissolves: it mixes in so you cannot see it. Sand does not.',3],
    ['Which material is rigid: stiff and hard to bend?','A steel bar',['A rubber band','A wool jumper','A paper towel'],'A steel bar is rigid. The others bend or stretch.',3]]),
   mqBank('sciforce','Forces and magnets','A force is a push or a pull. A magnet pulls (or pushes) some things.',[
    ['A push or a pull is called a ...','force',['light','sound','shadow'],'A force is a push or a pull.',1],
    ['A magnet has two ends called ...','poles',['wings','roots','legs'],'A magnet has a north pole and a south pole.',1],
    ['Which of these will a magnet pick up?','A steel paper clip',['A plastic spoon','A wooden pencil','A glass marble'],'Magnets pick up things with iron or steel in them, like a paper clip.',1],
    ['Which of these will a magnet NOT pick up?','A plastic spoon',['An iron nail','A steel paper clip','A steel screw'],'A plastic spoon has no iron in it, so a magnet does not attract it.',1],
    ['If you let go of a ball in the air, it ...','falls to the ground because of gravity',['floats away','turns into a bird','goes sideways'],'Gravity pulls everything down towards the ground.',1],
    ['Which force pulls things down towards the ground?','Gravity',['Magnetism','Friction','Wind'],'Gravity pulls things towards the Earth.',2],
    ['Which force slows things down when two surfaces rub together?','Friction',['Gravity','Magnetism','Light'],'Friction is a force when things rub together. It slows things down.',2],
    ['A toy car will roll furthest on ...','a smooth floor',['thick carpet','long grass','sand'],'A smooth floor has the least friction, so the car rolls furthest.',2],
    ['Two north poles of magnets are put together. They ...','push apart',['pull together','stick forever','do nothing'],'Two poles that are the same push apart. Different poles (north and south) pull together.',2],
    ['Which surface has the most friction?','Rough carpet',['Smooth ice','A wet floor','Polished glass'],'A rough surface has lots of friction. Ice is very slippery.',2],
    ['Why do football boots have studs on the bottom?','For grip, because more friction stops you slipping',['To make them heavier','To make them magnetic','To make them float'],'Studs grip the grass. More friction means less slipping.',3],
    ['The unit we use to measure force is the ...','newton',['metre','kilogram','second'],'Force is measured in newtons.',3],
    ['Which pole of a magnet will pull on the south pole of another magnet?','The north pole',['The south pole','Neither one','Both poles push'],'Different poles pull together: north pulls on south.',3]]),
   mqBank('scilite','Light and shadows','Light comes from a source and travels in straight lines. Shadows are where light is blocked.',[
    ['What is our main source of light in the daytime?','The Sun',['The Moon','A candle','Mars'],'The Sun is our main source of light by day.',1],
    ['Which of these makes its own light?','A torch',['The Moon','A mirror','A window'],'A torch makes its own light. The Moon only reflects the Sun\'s light.',1],
    ['Why should we never look straight at the Sun?','It can damage our eyes',['It is too far away','It is too small','It makes our hair grow'],'The Sun is very bright and can damage our eyes.',1],
    ['A shadow is made when ...','light is blocked by an object',['light bends','an object makes its own light','the wind blows'],'A shadow is a dark shape where an object blocks the light.',2],
    ['Which would make the darkest shadow?','A piece of card',['A sheet of clear glass','A clear plastic bag','A window'],'Card blocks the light. Clear things let light through.',2],
    ['What do mirrors and shiny things do to light?','They bounce it back',['They soak it all up','They turn it into sound','They make it disappear'],'Reflective things bounce light back. That is why you see yourself in a mirror.',2],
    ['Why do cyclists wear reflective strips at night?','Car lights bounce off them so drivers can see them',['To keep them warm','To make them faster','To make light of their own'],'Reflective strips bounce a car\'s lights back to the driver.',2],
    ['When is your shadow longest?','When the Sun is low in the sky',['When the Sun is high up','At midnight','When it is cloudy'],'A low Sun, in the morning or late afternoon, makes long shadows.',3],
    ['Light travels in ...','straight lines',['circles','spirals','zigzags'],'Light travels in straight lines. That is why we get sharp shadows.',3],
    ['Which word means "lets no light through"?','Opaque',['Transparent','Translucent','Reflective'],'Opaque things, like wood, block all the light. Transparent things let it all through.',3],
    ['Which word means "lets all the light through"?','Transparent',['Opaque','Shadow','Solid'],'Transparent things, like clear glass, let all the light through.',3],
    ['Where do we see the Sun in the sky at midday?','High up',['Low down in the west','Not at all','Under our feet'],'At midday the Sun is at its highest in the sky.',1]]),
   mqBank('scielec','Electricity and sound','A circuit is a loop. Sound is made when something shakes, called a vibration.',[
    ['Which is a safe source of electricity to use for school experiments?','A battery',['A wall socket','A power line','Lightning'],'Batteries are safe for experiments. Never play with plugs or sockets.',1],
    ['Which of these is dangerous?','Poking a fork into a socket',['Using a battery torch','Switching off a light','Reading by a lamp'],'Never put anything into a socket. Mains electricity can badly hurt you.',1],
    ['Which part of the body do we hear with?','Ears',['Eyes','Nose','Tongue'],'We hear with our ears.',1],
    ['What happens to a sound as you move further away from it?','It gets quieter',['It gets louder','It turns into light','It stops at once'],'Sound spreads out and gets quieter the further away you are.',1],
    ['For a bulb to light up, the circuit must ...','be a complete loop with a battery',['have a gap in it','have no battery','have no wires'],'A circuit must be a complete loop. Any gap stops the electricity.',2],
    ['A circuit has a gap in it. The bulb will ...','stay off',['get brighter','make a sound','melt'],'Electricity cannot flow across a gap, so the bulb stays off.',2],
    ['Which material is a good conductor of electricity?','Metal',['Plastic','Wood','Rubber'],'Metals let electricity flow through them.',2],
    ['Sound is made when something ...','vibrates (shakes quickly)',['is still','freezes','melts'],'Sound comes from vibrations, like a guitar string shaking.',2],
    ['A drum is hit harder. The sound is ...','louder',['quieter','silent','a different colour'],'A harder hit makes bigger vibrations, so a louder sound.',2],
    ['Which is an insulator, which does not let electricity flow?','Plastic',['Copper','Iron','Aluminium'],'Plastic is an insulator. Metals like copper are conductors.',3],
    ['Why are electrical wires covered in plastic?','Plastic does not let electricity through, so it keeps us safe',['It makes them heavier','It makes them magnetic','It makes them louder'],'The plastic is an insulator, so the electricity stays in the wire.',3],
    ['Sound cannot travel through ...','empty space',['water','air','a metal pipe'],'Sound needs something to travel through. In empty space there is nothing.',3],
    ['How high or low a sound is, is called its ...','pitch',['volume','echo','speed'],'Pitch is how high or low a sound is. Volume is how loud it is.',3]]),
   mqBank('sciearth','Earth and space','Think about the Earth, the Sun and the Moon, and how they move.',[
    ['What is the name of the star at the centre of our solar system?','The Sun',['The Moon','Mars','Venus'],'The Sun is the star at the centre of our solar system.',1],
    ['Which season comes after winter?','Spring',['Summer','Autumn','Winter'],'The seasons go spring, summer, autumn, winter.',1],
    ['Which season has the longest days?','Summer',['Winter','Autumn','Spring'],'Summer has the longest days and the most daylight.',1],
    ['Which tool measures temperature?','A thermometer',['A ruler','A clock','A scale'],'A thermometer measures how hot or cold something is.',1],
    ['What causes day and night?','The Earth spinning',['The Sun going around the Earth','The Moon blocking the Sun','Clouds covering the Sun'],'The Earth spins. The side facing the Sun has day, and the other side has night.',2],
    ['How long does the Earth take to spin round once?','One day',['One year','One week','One hour'],'The Earth spins once in about 24 hours, which is one day.',2],
    ['How long does the Earth take to go once around the Sun?','One year',['One day','One week','One month'],'The Earth takes one year to go round the Sun.',2],
    ['Which planet is known as the Red Planet?','Mars',['Venus','Jupiter','Mercury'],'Mars looks red because of the rusty dust on it.',2],
    ['The Moon goes around ...','the Earth',['Mars','Jupiter','a comet'],'The Moon goes around the Earth, about once a month.',2],
    ['Which is the biggest planet in our solar system?','Jupiter',['Earth','Mars','Mercury'],'Jupiter is the biggest planet.',3],
    ['Which planet is closest to the Sun?','Mercury',['Neptune','Earth','Jupiter'],'Mercury is the closest planet to the Sun.',3],
    ['The Moon seems to change shape each month. We call these its ...','phases',['seasons','tides','orbits'],'The Moon\'s phases, like a crescent or a full Moon, change over about a month.',3],
    ['Which of these rocks is very hard?','Granite',['Chalk','Clay','Soil'],'Granite is very hard. Chalk is soft.',3],
    ['A fossil is ...','what is left of a plant or animal from long, long ago',['a kind of seed','a type of metal','a new seashell'],'Fossils are the remains or prints of living things from very long ago, found in rock.',3],
    ['Which tool measures how much rain has fallen?','A rain gauge',['A thermometer','A compass','A ruler'],'A rain gauge catches rain so you can measure it.',3]])];

  /* ---------- THE MIST MAP (Drop 4b): every question type is a patch of mist that clears with practice. It counts tries, never right answers, and shows no scores. ---------- */
  const MIST_GLYPH={engsyn:'=',engopp:'≠',engmean:'Aa',engfit:'___',sciplant:'🌱',sciani:'🐾',scihab:'🌿',scimat:'⬛',sciforce:'🧲',scilite:'💡',scielec:'⚡',sciearth:'🌙',geocap:'★',geouk:'UK',geoland:'⛰',geosea:'≈',geocont:'🌍',geoocean:'〰',geoclim:'☀',geocomp:'N',impr:'½',proto:'∠',angle:'°',trap:'?',fracof:'⅖',bidmas:'( )',neg:'−',factor:'×',miss:'□',perim:'▭',compound:'+',synonym:'=',opposite:'≠',odd:'☆',deduce:'?!',code:'#',vocab:'Aa',punct:'!',homo:'to',pos:'n v',evid:'“ ”',comp:'Rd',nvodd:'△',nvseq:'→',nvmat:'▦',nvturn:'↻',nvcube:'▣',nvfold:'◧',nvhid:'◇',pzdigits:'7−',pzmagic:'▦',pzseat:'1 2 3',pzlink:'⟷',pzarr:'ABC',pzbal:'⚖',pzcoin:'p',pzsq:'▣',nvbuild:'▦',nvrot3d:'⟳',pzpath:'~',pzpics:'▢▢'};
  const MIST_REG=()=>(enabled()||!geoOn()?MIST_REG0():[]).concat(geoOn()?[{id:'geo',name:'The Map Isles',x:16,y:enabled()?776:36,w:768,h:250,cols:4,fams:GEO,col:'#3f6f8a'},{id:'gen',name:'Word Wharf',x:16,y:(enabled()?776:36)+270,w:768,h:170,cols:4,fams:GENG,col:'#6a5a8a'},{id:'gsc',name:'Discovery Dunes',x:16,y:(enabled()?776:36)+460,w:768,h:250,cols:4,fams:GSCI,col:'#4a7a52'}]:[]);
  const MIST_REG0=()=>[
    {id:'num',name:'Number Hills',x:16,y:36,w:392,h:222,cols:5,fams:MATHS,col:'#4a7a52'},
    {id:'wrd',name:'Word Woods',x:424,y:36,w:360,h:222,cols:3,fams:ENGLISH,col:'#3f7466'},
    {id:'cod',name:'Cipher Cove',x:16,y:278,w:240,h:262,cols:3,fams:VERBAL,col:'#5b6b8a'},
    {id:'shp',name:'Shape Shore',x:272,y:278,w:512,h:262,cols:6,fams:NVR,col:'#7a6a4a'},
    {id:'puz',name:'Puzzle Peaks',x:16,y:560,w:768,h:196,cols:5,fams:PUZ,col:'#8a5a5a'},
    {id:'src',name:'Source Springs',x:16,y:776,w:768,h:150,cols:4,fams:CCF,col:'#6a5a8a'}];
  const mistStage=a=>a>=16?4:a>=9?3:a>=4?2:a>=1?1:0;
  const MIST_WORDS=['Deep mist','Thick mist','Thinning','Nearly clear','Clear'];
  const MIST_FOG=[.96,.8,.56,.3,0];
  const mistTries=id=>((st().fam[id]||{}).a)||0;
  const MIST_SAY=[
    'Nothing has been tried here yet. Mist is only a place you have not been. Walk in and it starts to lift.',
    'You have stepped in. The mist is thick, and that is normal. Every try lifts a little.',
    'The mist is thinning. You can see shapes now. Keep going.',
    'Nearly clear. You know this place well.',
    'All clear. This one is yours.'];
  let M={sel:null};
  function mistAll(){return MIST_REG().flatMap(r=>r.fams.map(f=>({f,r})))}
  const mistH=()=>Math.max.apply(null,MIST_REG().map(r=>r.y+r.h))+16;
  function mistSVG(){
    let g='',fog='',lab='';
    for(const r of MIST_REG()){
      g+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="18" fill="${r.col}" stroke="#d9c88f" stroke-width="2.5"/><text x="${r.x+16}" y="${r.y+26}" font-size="19" font-weight="800" fill="#fff6dc" font-family="Cinzel,Georgia,serif">${r.name}</text>`;
      const n=r.fams.length,cols=r.cols,rows=Math.ceil(n/cols),cw=(r.w-30)/cols,top=r.y+46,ch=(r.h-56)/rows;
      r.fams.forEach((f,i)=>{
        const c=i%cols,rw=Math.floor(i/cols),cx=r.x+15+cw*(c+.5),cy=top+ch*(rw+.5),s=mistStage(mistTries(f.id)),sel=M.sel===f.id;
        g+=`<g data-th="mistp" data-id="${f.id}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="30" fill="${s===4?'#f3d67a':'#2c3a36'}" stroke="${sel?'#fff':s===4?'#fff3b0':'#9fb7a5'}" stroke-width="${sel?5:3}" opacity="${.45+s*.14}"/><text x="${cx}" y="${cy+9}" text-anchor="middle" font-size="${(MIST_GLYPH[f.id]||'').length>2?20:27}" font-weight="800" fill="${s===4?'#4a3200':'#eef5ee'}" opacity="${.35+s*.17}">${MIST_GLYPH[f.id]||'•'}</text><circle cx="${cx}" cy="${cy}" r="34" fill="transparent"/></g>`;
        const o=MIST_FOG[s];if(o>0){const seed=f.id.charCodeAt(0)+f.id.charCodeAt(1);
          fog+=[[-9,-4,36,24],[10,5,34,22],[0,-12,30,20],[-4,10,32,20]].map((e,k)=>`<ellipse cx="${(cx+e[0]+((seed+k*7)%5-2)).toFixed(1)}" cy="${(cy+e[1]).toFixed(1)}" rx="${e[2]}" ry="${e[3]}" fill="#e9f0f2" opacity="${(o*(.75+((seed+k)%3)*.1)).toFixed(2)}"/>`).join('')}
      })}
    return `<svg class="mistmap" viewBox="0 0 800 ${mistH()}" role="img" aria-label="A map of the question types, covered by mist that clears with practice"><defs><filter id="mblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="800" height="${mistH()}" rx="16" fill="#24454b"/>${g}<g filter="url(#mblur)" pointer-events="none">${fog}</g></svg>`}
  function openMist(){
    const all=mistAll(),stg=all.map(x=>mistStage(mistTries(x.f.id))),clear=stg.filter(s=>s===4).length,thin=stg.filter(s=>s>=1&&s<4).length;
    const sel=M.sel&&all.find(x=>x.f.id===M.sel),s=sel?mistStage(mistTries(sel.f.id)):null;
    const info=sel?`<div class="box" style="margin-top:8px"><b>${esc(sel.f.name)}</b> <span class="note">· ${sel.r.name} · ${MIST_WORDS[s]}</span><br>${MIST_SAY[s]}</div>`:`<p class="note" style="margin-top:8px">Tap a patch to see what it is.</p>`;
    openSheet(`<div class="row spread"><h2>The Mist Map</h2><button class="btn btn-ghost btn-sm" data-th="mistclose">${ic('close',18)} Close</button></div>
      <p class="sub">Each patch is a kind of question. Mist clears each time you try one. Getting one wrong and learning how it works counts too. Hard ones are where the treasure is.</p>${mistSVG()}
      <p style="margin:8px 0 0"><b>${clear}</b> of ${all.length} patches clear · <b>${thin}</b> clearing</p>${info}`,{wide:true})}
  function mistClose(){
    if(T&&T.intro&&!T.fin){render();return}
    closeSheet();if(T&&T.fin){T=null;try{Village.hud()}catch(e){}}}
  function mistChanges(){ /* patches whose mist lifted a stage during this sitting */
    if(!T||!T.mist0)return [];
    return mistAll().filter(x=>mistStage(mistTries(x.f.id))>mistStage(T.mist0[x.f.id]||0)).map(x=>x.f.name)}
  /* ---------- CREATIVE COMPREHENSION (Drop 6): several short sources, one question. Everything original. ---------- */
  const CC_DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const ccP=p=>'£'+(p/100).toFixed(2);
  const ccHr=h=>`${h%12||12} ${h<12?'am':'pm'}`;
  const ccTabs=(q,s)=>{const i=Math.min((s&&s.tab)||0,q.tabs.length-1);
    return `<div class="cc-tabs" role="tablist">${q.tabs.map((t,k)=>`<button class="cc-tab${k===i?' on':''}" role="tab" aria-selected="${k===i}" data-th="tab" data-i="${k}">${esc(t.n)}</button>`).join('')}</div><div class="cc-src">${q.tabs[i].h}</div><div class="cc-ask">${q.html}</div>`};
  const ccAll=q=>q.tabs?q.tabs.map(t=>`<div class="cc-src"><b>${esc(t.n)}</b><br>${t.h}</div>`).join('')+`<div class="cc-ask">${q.html}</div>`:q.html;
  const CC_ITEMS=[['jar','marmalade',[240,260,280,300,320]],['tin','shortbread',[350,380,400,420,450]],['jar','honey',[300,320,350,380]],['bag','oat biscuits',[180,200,220,250]],['jar','plum chutney',[260,280,300,340]]];
  const CC_LM=[['🗼','lighthouse'],['🌳','old oak'],['⛲','well'],['⛵','harbour'],['🏰','tower'],['🛖','hut']];
  const CC_SETS=[
   {tabs:[['Poster',"<b>THE MIDWINTER FEAST</b><br>Isle of Ru, Friday 8 January.<br>Doors open at six o'clock. Please bring a lantern.<br>Bring one dish to share (no dragon may bring more than one).<br>Songs by the fire at seven. Pudding at eight.<br>Nanna's marmalade will be served with everything, because she insists."],['Note from Daddy',"Remember that the boat back to the mainland leaves at half past eight. If we wait for the pudding, we shall miss it, and I refuse to swim. I have packed two lanterns and the tea caddy. Please do not let Andy anywhere near the pudding."]],
    qs:[{q:'Why might the family have a problem at the feast?',ok:'The pudding is served after the boat is due to leave.',wrong:['The doors open too late for the songs.','Nobody is allowed to bring a lantern.','Nanna has not been invited to the feast.'],expl:'The poster says pudding is at eight. Daddy says the boat leaves at half past eight. Read the two sources side by side.'},
        {q:'Which of these do BOTH sources tell you about?',ok:'Lanterns',wrong:['Swimming','Songs by the fire','The tea caddy'],expl:'The poster asks guests to bring a lantern, and Daddy has packed two lanterns.'}]},
   {tabs:[["Captain's log","Day 4. We have crossed the Grey Sea. The crew are cheerful; the biscuits are not. The mast creaks like an old door. Tomorrow, if the wind holds, we reach the Fire Isles and the harbour at Skarn."],['Weather warning',"<b>WARNING from the Harbour Master at Skarn.</b><br>A great storm is expected to reach the Fire Isles by the end of tomorrow. Ships should arrive before dark, or wait at sea for three days."]],
    qs:[{q:'What should the captain do?',ok:'Reach the harbour at Skarn before dark tomorrow.',wrong:['Turn back across the Grey Sea.','Wait at sea for a whole week.','Sail into the storm to save time.'],expl:'The log says the ship can reach Skarn tomorrow. The warning says to arrive before dark or wait three days. So the sensible plan is to arrive before dark.'},
        {q:'What does the writer suggest about the biscuits?',ok:'They are not very nice.',wrong:['They are the best part of the journey.','They have run out.','They are being saved for the storm.'],expl:'“The crew are cheerful; the biscuits are not” means the biscuits are not cheerful, which is a joke for saying they are not good.'}]},
   {tabs:[['Leaflet',"<b>CARING FOR A YOUNG DRAGON</b><br>Feed small meals, three times a day. Brush the scales once a day, always from head to tail. Never tickle a dragon's tummy: it is the softest part. Young dragons may sleep for up to fourteen hours."],["Crissie's notes","Tuesday. Ember slept nine hours last night. Brushed her scales at breakfast (tail to head, oops). Ember sneezed sparks twice. Her tummy looked a bit pink, so I did not tickle it, as the leaflet says."]],
    qs:[{q:'Which instruction from the leaflet did Crissie NOT follow properly?',ok:'Brushing the scales from head to tail',wrong:['Never tickling the tummy','Brushing the scales once a day','Letting a young dragon sleep'],expl:'The leaflet says head to tail. Crissie brushed tail to head, and she wrote “oops”.'},
        {q:'Why did Crissie not tickle Ember?',ok:"The leaflet says the tummy is the softest part, and Ember's looked pink.",wrong:['Ember was asleep for fourteen hours.','Ember had just sneezed sparks twice.','The leaflet says dragons dislike breakfast.'],expl:'Her notes say she did not tickle it “as the leaflet says”, and the leaflet gives the reason: the tummy is the softest part.'}]},
   {tabs:[['Museum card',"<b>VIKING DRINKING HORN</b><br>About one thousand years old. Found in a bog on the Isle of Ru in 1962. Made from the horn of a bull. Too fragile to touch."],['Visitor guide',"Open Tuesday to Saturday, ten until four. Children under ten must hold a grown-up's hand in the Viking Hall. Please do not touch anything, and do not blow the horn, even though you will want to."]],
    qs:[{q:'A nine-year-old wants to visit on a Monday. What is true?',ok:'The museum is closed on Mondays.',wrong:['She must hold a grown-up\'s hand, and then she can go in.','She can blow the horn if she asks nicely.','The museum opens at four.'],expl:'The guide says the museum is open Tuesday to Saturday, so Monday is closed. Her hand-holding would matter on another day.'},
        {q:'Which sentence is supported by the museum card?',ok:'The horn was found on the Isle of Ru.',wrong:['The horn was made in 1962.','The horn came from a sheep.','Visitors may touch the horn gently.'],expl:'It says found on the Isle of Ru in 1962. The horn is about a thousand years old, it came from a bull, and it is too fragile to touch.'}]}];
  const ccOpt=(ok,wrongs,why)=>shuffle([{v:ok,t:esc(ok),ok:true,why:''}].concat(wrongs.map(w=>({v:w,t:esc(w),ok:false,why}))));
  const CCF=[
   {id:'ccprice',name:"Nanna's stall: prices and offers",first:'Read each source once. Write down which prices and numbers you need. Then check the rule.',
    gen(lv){const its=shuffle(CC_ITEMS).slice(0,4).map(([c,w,ps])=>({c,w,p:pick(ps)})),n=lv>=2?3:2,buy=shuffle(its).slice(0,n).map(x=>({x,k:rr(1,lv>=2?4:3)}));
      const rule=lv>=2?pick(['free','off','none']):'none';
      const line=b=>rule==='free'?b.x.p*(b.k-Math.floor(b.k/3)):b.x.p*b.k,sub=buy.reduce((a,b)=>a+b.x.p*b.k,0);
      let tot=buy.reduce((a,b)=>a+line(b),0);if(rule==='off'&&sub>=1000)tot=sub-100;
      const wrongs=[[sub,'That is the total without using the stall rule.'],[buy.reduce((a,b)=>a+b.x.p,0),'That counts each kind only once.'],[tot+100,'Look again at the stall rule.'],[Math.max(10,tot-100),'Look again at the stall rule.']];
      const ruleTxt=rule==='free'?'Every third jar, tin or bag of the same kind is free.':rule==='off'?'If the bill comes to £10.00 or more, take £1.00 off the bill.':'No special offers this week.';
      const tabs=[{n:'Price list',h:`<table class="cct"><tr><th>Item</th><th>Price each</th></tr>${its.map(i=>`<tr><td>${esc(i.c)} of ${esc(i.w)}</td><td>${ccP(i.p)}</td></tr>`).join('')}</table>`},
        {n:"Mr Okafor's order",h:`Mr Okafor would like:<br>${buy.map(b=>`${b.k} ${esc(b.x.c)}${b.k>1?'s':''} of ${esc(b.x.w)}`).join('<br>')}`},{n:'Stall rule',h:`<i>${ruleTxt}</i>`}];
      const chg=Math.random()<.4;const note=[1000,2000,3000,5000,6000].find(x=>x>=tot)||10000;
      const html=chg?`Mr Okafor pays with a ${ccP(note)} note. How much change does he get?`:'How much does Mr Okafor pay in total?';
      const o=chg?opts(note-tot,wrongs.map(([v,w])=>[note-v,w]),ccP,{pos:true}):opts(tot,wrongs,ccP,{pos:true});
      return {html,tabs,opts:o,expl:`Work out each line first, then use the stall rule (${ruleTxt}) Total ${ccP(tot)}${chg?', so the change is '+ccP(note-tot):''}.`}}},
   {id:'ccmap',name:"Grimble's map: grid references",first:'Find the landmark on the map first. Then count the squares one step at a time.',
    gen(lv){const cols='ABCDEF',lm=shuffle(CC_LM).slice(0,5),cells=new Set(),pos=lm.map(()=>{let c,r,k;do{c=rr(0,5);r=rr(0,4);k=c+','+r}while(cells.has(k));cells.add(k);return [c,r]});
      const svgh=`<svg class="cc-map" viewBox="0 0 408 348" role="img" aria-label="A treasure map on a grid"><rect x="1" y="1" width="406" height="346" rx="10" fill="#fffaf0" stroke="#c9b98f" stroke-width="2"/>`+
        cols.split('').map((ch,i)=>`<text x="${24+i*64+32}" y="17" text-anchor="middle" font-size="15" font-weight="700" fill="#5b4d3b">${ch}</text>`).join('')+
        [1,2,3,4,5].map(r=>`<text x="12" y="${24+(r-1)*64+38}" text-anchor="middle" font-size="15" font-weight="700" fill="#5b4d3b">${r}</text>`).join('')+
        Array.from({length:30},(_,k)=>{const c=k%6,r=(k/6)|0;return `<rect x="${24+c*64}" y="${24+r*64}" width="64" height="64" fill="${(c+r)%2?'#f3ead0':'#fbf3dc'}" stroke="#c9b98f"/>`}).join('')+
        pos.map((p,i)=>`<text x="${24+p[0]*64+32}" y="${24+p[1]*64+36}" text-anchor="middle" font-size="26">${lm[i][0]}</text><text x="${24+p[0]*64+32}" y="${24+p[1]*64+56}" text-anchor="middle" font-size="11" fill="#2a2118">${lm[i][1]}</text>`).join('')+`</svg>`;
      const ref=(c,r)=>cols[c]+(r+1);
      if(Math.random()<.3){const i=rr(0,4),a=ref(pos[i][0],pos[i][1]);
        return {html:`Which landmark is in square <b>${a}</b>?`,tabs:[{n:'Map',h:svgh}],opts:ccOpt(lm[i][1],lm.filter((_,j)=>j!==i).map(x=>x[1]).slice(0,3),'That landmark is in a different square. Find the letter along the top, then the number down the side.'),expl:`Find ${a[0]} along the top and ${a.slice(1)} down the side. The square where they meet holds the ${lm[i][1]}.`}}
      let i,dx,dy,tx,ty,g=0;const DIR=[['east',1,0],['west',-1,0],['north',0,-1],['south',0,1]];
      do{i=rr(0,4);const d1=pick(DIR),n1=rr(1,lv>=2?3:2);dx=d1[1]*n1;dy=d1[2]*n1;let t2='';
        if(lv>=2&&Math.random()<.6){const d2=pick(DIR.filter(d=>(d[1]!==0)!==(d1[1]!==0))),n2=rr(1,2);dx+=d2[1]*n2;dy+=d2[2]*n2;t2=` then ${n2} square${n2>1?'s':''} ${d2[0]}`;var clue=`Walk ${n1} square${n1>1?'s':''} ${d1[0]}${t2} from the ${lm[i][1]}.`}else var clue=`The chest is ${n1} square${n1>1?'s':''} ${d1[0]} of the ${lm[i][1]}.`;
        tx=pos[i][0]+dx;ty=pos[i][1]+dy;g++}while(g<60&&(tx<0||tx>5||ty<0||ty>4||cells.has(tx+','+ty)));
      const ans=ref(tx,ty),w=[[ref(pos[i][0],pos[i][1]),'That is the square of the landmark itself, where you start counting.'],[(ty+1)+cols[tx],'The letter comes first, then the number.'],[cols[Math.max(0,Math.min(5,pos[i][0]-dx))]+(Math.max(0,Math.min(4,pos[i][1]-dy))+1),'Check which way you walked.'],[cols[Math.max(0,Math.min(5,tx+1))]+(ty+1),'One square out. Count again one step at a time.'],[cols[tx]+(Math.max(0,Math.min(4,ty+1))+1),'One square out. Count again one step at a time.']];
      return {html:'Which square is the chest buried in?',tabs:[{n:'Map',h:svgh},{n:"Grimble's clue",h:`<i>“${esc(clue)}”</i>`}],opts:opts(ans,w,v=>'<b>'+esc(v)+'</b>'),expl:`Start at the ${lm[i][1]} (${ref(pos[i][0],pos[i][1])}) and count the squares one at a time. Letters go along the top, numbers down the side. The chest is in ${ans}.`}}},
   {id:'ccdiary',name:"Grimble's diary and the tide table",first:'Underline what Grimble needs. Then check each day in the table.',
    gen(lv){const a=rr(9,11),len=2,wins={},ans=pick(CC_DAYS);
      CC_DAYS.forEach(d=>{let s,e;if(d===ans){s=rr(Math.max(6,a-3),a);e=rr(a+len,Math.min(16,a+len+3))}else{do{s=rr(6,12);e=s+rr(3,5)}while(s<=a&&e>=a+len)}wins[d]=[s,e]});
      const tabs=[{n:'Diary',h:`<i>Monday.</i> The causeway to the mainland is only safe while the tide is fully out. I must cross between ${ccHr(a)} and ${ccHr(a+len)}, and I shall need all ${len} hours for it. No other time will do.`},
        {n:'Tide table',h:`<table class="cct"><tr><th>Day</th><th>Tide out from</th><th>Tide out until</th></tr>${CC_DAYS.map(d=>`<tr><td>${d}</td><td>${ccHr(wins[d][0])}</td><td>${ccHr(wins[d][1])}</td></tr>`).join('')}</table>`}];
      if(Math.random()<.35){const d=pick(CC_DAYS),h=wins[d][1]-wins[d][0];return {html:`For how many hours is the tide out on ${d}?`,tabs,opts:opts(h,[[h+1,'Count the hours between the two times again.'],[h-1,'Count the hours between the two times again.'],[wins[d][1],'That is the time it ends, not how long it lasts.']],v=>v+' hours',{pos:true}),expl:`${d}: from ${ccHr(wins[d][0])} until ${ccHr(wins[d][1])} is ${h} hours.`}}
      const others=shuffle(CC_DAYS.filter(d=>d!==ans)).slice(0,3);
      return {html:'On which day can Grimble make his crossing?',tabs,opts:ccOpt(ans,others,'On that day the tide is not out for the whole of the time he needs.'),expl:`He needs the tide out from ${ccHr(a)} to ${ccHr(a+len)}. Only ${ans} covers all of that.`}}},
   {id:'ccsrc',name:'Two sources, one answer',first:'Read both sources. Which one answers the question, or do you need both?',
    gen(lv){const set=pick(CC_SETS),q=pick(set.qs);return {html:esc(q.q),tabs:set.tabs.map(([n,h])=>({n,h})),opts:ccOpt(q.ok,q.wrong,'The sources do not say that. Go back and check them both.'),expl:q.expl}}}];
  const NVR_LIVE=true;   /* Drop 4a: switched on once the picture questions are tested */
  const REASON=NVR_LIVE?VERBAL.concat(NVR):VERBAL;
  const POOLS={geo:GEO,geoeng:GENG,geosci:GSCI,maths:MATHS,reason:REASON,english:ENGLISH,puzzles:PUZ,cc:CCF,mixed:MATHS.concat(VERBAL,ENGLISH,NVR_LIVE?NVR:[],PUZ,CCF)};
  const poolFor=sec=>POOLS[sec]||MATHS;

  /* ---------- the session ---------- */
  let T=null;
  const D=()=>esc((S.dragon&&S.dragon.name)||'Your dragon');
  function sup(){const q=st().n.q;return q<16?0:q<48?1:2}
  function newS(){return {w:null,sel:[],typed:'',t0:Date.now(),chipDone:false,chipOpen:false,msg:'',checked:false,res:null}}
  function makeQ(){
    if(T.mock)return mockQ();
    /* after a wrong answer: the same kind of question again with new numbers, up to three tries in all */
    if(T.again&&!T.again.issued){const a=T.again,f=mistAll().map(x=>x.f).find(x=>x.id===a.fam);
      if(f){let q,g=0;do{q=f.gen(a.lv||T.lv);g++}while(g<14&&(a.html||[]).includes(q.html+'|'+q.expl));
        a.issued=true;q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=a.lv||T.lv;q.again=true;return q}
      T.again=null}
    if(smartOn()&&!T.replay&&revSlots()>0){const pos=REVPOS[Math.min(4,revSlots())][T.revDone||0];
      if(pos!=null&&T.answered>=pos){T.revDone=(T.revDone||0)+1;
        const all=mistAll().map(x=>x.f),prev=T.recent[0];let f=null,lvl=T.lv;
        const due=dueEntries().filter(e=>e.id!==prev&&all.some(x=>x.id===e.id));
        if(due.length){f=all.find(x=>x.id===due[0].id);lvl=Math.max(1,Math.min(due[0].lv||1,T.lv))}
        else{const wk=all.filter(x=>x.id!==prev).map(x=>({x,s:famStat(x.id)})).filter(o=>o.s.status==='help'||(o.s.status==='build'&&o.s.acc<.7)).sort((a,b)=>a.s.acc-b.s.acc)[0];if(wk)f=wk.x}
        if(f){const q=f.gen(lvl);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=lvl;q.rev=true;T.recent.unshift(f.id);T.recent=T.recent.slice(0,3);T.coach='This kind came up a few days ago. A second look helps it stick.';return q}}}
    let pool=poolFor(T.key);let fam,g=0;
    if(T.key==='reason'&&NVR_LIVE)pool=(T.answered%2)?NVR:VERBAL;
    const wk=(S.settings&&S.settings.weekTopic)||'',wf=wk==='negatives'?'neg':wk==='bidmas'?'bidmas':wk==='fractions'?pick(['impr','fracof']):'';
    if(wf&&(T.key==='maths'||T.key==='mixed')&&Math.random()<.4&&!T.recent.includes(wf)){const f=pool.find(x=>x.id===wf);if(f){T.recent.unshift(f.id);T.recent=T.recent.slice(0,3);const q=f.gen(T.lv);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=T.lv;return q}}
    do{fam=smartOn()?wpick(pool):pick(pool);g++}while((T.recent.includes(fam.id)||(T.recent.length>1&&T.recent[0]===fam.id))&&g<20);
    T.recent.unshift(fam.id);T.recent=T.recent.slice(0,3);
    const q=fam.gen(T.lv);q.fam=fam.id;q.famName=fam.name;q.first=fam.first;q.lv=T.lv;return q}
  function nextQ(){
    if(T.replay)return T.queue[T.answered];
    if(T.parked.length&&T.answered>=T.total-T.parked.length){const q=T.parked.shift();q.reserved=true;return q}
    return makeQ()}
  /* ---------- MOCK SITTING (Drop 6): a full rehearsal across the six real sections, started by a grown-up ---------- */
  const MOCK_SECS=[{k:'english',name:'English',n:6},{k:'verbal',name:'Verbal Reasoning',n:4},{k:'maths',name:'Maths',n:6},{k:'nvr',name:'Non-Verbal Reasoning',n:4},{k:'puzzles',name:'Puzzles and Problem Solving',n:4},{k:'cc',name:'Creative Comprehension',n:6}];
  const MOCK_N=MOCK_SECS.reduce((a,s)=>a+s.n,0),MOCK_SEC_S=90;   /* 90 seconds a question for the optional clock */
  const mockPool=k=>k==='verbal'?VERBAL:k==='nvr'?NVR:poolFor(k);
  function mockSec(ans){let c=0;for(let i=0;i<MOCK_SECS.length;i++){c+=MOCK_SECS[i].n;if(ans<c)return i}return MOCK_SECS.length-1}
  const mockBoundary=ans=>{let c=0;for(const s of MOCK_SECS){c+=s.n;if(ans===c)return ans<MOCK_N}return false};
  function mockQ(){const sc=MOCK_SECS[mockSec(T.answered)],pool=mockPool(sc.k);let f,g=0;
    do{f=pick(pool);g++}while(g<20&&(T.recent.includes(f.id)));T.recent.unshift(f.id);T.recent=T.recent.slice(0,3);
    const q=f.gen(T.lv);q.fam=f.id;q.famName=f.name;q.first=f.first;q.lv=T.lv;q.sec=sc.k;return q}
  const mockClockTxt=()=>{const left=Math.max(0,MOCK_N*MOCK_SEC_S-Math.round((Date.now()-T.day0)/1000));return Math.floor(left/60)+':'+String(left%60).padStart(2,'0')};
  let mockTimer=null;
  function mockTick(){if(mockTimer)clearInterval(mockTimer);mockTimer=setInterval(()=>{if(!T||!T.mock||T.fin){clearInterval(mockTimer);mockTimer=null;return}const e=document.getElementById('mclk');if(e)e.textContent=mockClockTxt()},1000)}
  function startMock(){
    if(!S||!S.dragon)return false;
    if(T&&T.mock&&!T.fin){render();return true}
    T={day:today(),key:'mixed',mock:true,name:'Mock sitting',exam:true,lv:2,maxLv:2,recent:[],day0:Date.now(),total:MOCK_N,fixed:false,tm:false,parked:[],answered:0,results:[],q:null,s:newS(),intro:true,coach:'',fin:false,hardSaid:true,replay:false,fastQs:[],brk:true};
    T.mist0={};for(const k in st().fam)T.mist0[k]=st().fam[k].a||0;
    if(S.settings.mockClock)mockTick();render();return true}
  function mockDone(){const by={};T.results.forEach(r=>{const k=r.q.sec;const o=by[k]=by[k]||{n:0,ok:0,ms:0};o.n++;if(r.ok)o.ok++;o.ms+=r.ms||0});
    const m=st().mocks=st().mocks||[];m.push({d:today(),ms:Date.now()-T.day0,secs:MOCK_SECS.map(s=>({k:s.k,name:s.name,n:(by[s.k]||{}).n||0,ok:(by[s.k]||{}).ok||0,ms:(by[s.k]||{}).ms||0}))});if(m.length>12)m.splice(0,m.length-12);saveState()}
  function mockBox(){const ms=(st().mocks||[]).slice(-3).reverse();
    return `<div class="box"><h3>Mock sitting</h3><p class="note">A full rehearsal of the real structure: ${MOCK_N} questions across English, Verbal Reasoning, Maths, Non-Verbal Reasoning, Puzzles and Creative Comprehension, about 40 minutes. No answers and no hints until the end, a calm pause screen between sections, and a gentle look back afterwards. It does not count as the day's Trial Hall. Best done once, in the last days, on the device he will use.</p>
      <div class="setrow"><span>Show a countdown clock (off by default; a real timer is on screen in the test)</span><button class="btn btn-sm" data-th="mockclock" aria-pressed="${!!S.settings.mockClock}">${S.settings.mockClock?'On':'Off'}</button></div>
      <div class="setrow"><span>Start a mock sitting now</span><button class="btn btn-sm btn-ember" data-th="mockstart">Start</button></div>
      ${ms.length?`<table class="tbl"><tr><th>Date</th>${MOCK_SECS.map(s=>`<th>${esc(s.name.split(' ')[0])}</th>`).join('')}</tr>${ms.map(m=>`<tr><th>${esc(m.d)}</th>${m.secs.map(s=>`<td class="num">${s.ok}/${s.n}</td>`).join('')}</tr>`).join('')}</table>`:'<p class="note">No mock sittings yet.</p>'}</div>`}
  function start(){
    if(!enabled())return false;
    if(T&&T.day===today()&&!T.fin){render();return true}
    const td=todays();
    if(td.rest){openSheet(`<div class="center" style="padding:10px"><h2>Rest day</h2><p class="sub">There is no Trial Hall on Sundays. The Builder's Yard is open once practice is done.</p><button class="btn btn-ember btn-big" data-th="close">Okay</button></div>`);return true}
    T={day:today(),key:td.key,name:td.name,exam:td.exam,lv:2,maxLv:2,recent:[],day0:Date.now(),total:(tmOn()&&!td.exam)?fixedN():TH_COUNT,fixed:tmOn()&&!td.exam,tm:false,parked:[],answered:0,results:[],q:null,s:newS(),intro:true,coach:'',fin:false,hardSaid:false,replay:false,fastQs:[]};
    T.mist0={};for(const k in st().fam)T.mist0[k]=st().fam[k].a||0;
    render();return true}
  const GQ_SUBJ={geo:{name:'Map Quest',short:'maps and places',intro:'maps and places'},geoeng:{name:'Word Quest',short:'words and their meanings',intro:'words and what they mean'},geosci:{name:'Science Quest',short:'science',intro:'science and how things work'}};
  const GQ_BY_DAY={1:'geo',2:'geoeng',3:'geosci',4:'geo',5:'geoeng',6:'geosci',0:null};
  const geoKeyToday=()=>GQ_BY_DAY[new Date(today()+'T12:00:00').getDay()];
  const geoName=()=>{const k=geoKeyToday();return k?GQ_SUBJ[k].name:'Quest of your choice'};
  function geoChoose(){
    openSheet(`<div class="center" style="padding:10px"><div class="hero-dragon" style="max-width:130px;margin:0 auto">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'happy',stage:dragonStage(),wear:S.dragon.gear,uid:'th'}):eggSVG(S.dragon)}</div><h2>Sunday quest</h2><p class="sub">It is Sunday, so you choose. What shall ${D()} and you look at today?</p>
      <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px">${Object.keys(GQ_SUBJ).map(k=>`<button class="btn btn-ember btn-big" data-th="geosub" data-k="${k}">${GQ_SUBJ[k].name}</button>`).join('')}</div><div class="row" style="justify-content:center;margin-top:8px"><button class="btn btn-ghost" data-th="close">Not now</button></div></div>`)}
  function startGeo(sub){
    if(!geoOn())return false;
    if(T&&T.day===today()&&!T.fin&&T.geo){render();return true}
    const key=sub||geoKeyToday();if(!key){geoChoose();return true}
    T={day:today(),key,geo:true,name:GQ_SUBJ[key].name,exam:false,lv:1,maxLv:1,recent:[],day0:Date.now(),total:GEO_COUNT,tm:false,parked:[],answered:0,results:[],q:null,s:newS(),intro:true,coach:'',fin:false,hardSaid:true,replay:false,fastQs:[]};
    T.mist0={};for(const k in st().fam)T.mist0[k]=st().fam[k].a||0;
    render();return true}
  function render(){
    if(!T)return;
    if(T.intro&&T.geo){
      openSheet(`<div class="center" style="padding:6px 6px 10px"><div class="hero-dragon" style="max-width:150px;margin:0 auto">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'happy',stage:dragonStage(),wear:S.dragon.gear,uid:'th'}):eggSVG(S.dragon)}</div>
        <h2>The ${esc(T.name)}</h2><p class="sub" style="max-width:520px;margin:6px auto"><b>Today: ${GQ_SUBJ[T.key].intro}.</b> A few short questions. There is no timer. If one is tricky, you will see how it works, then you try the same kind again. ${D()} is coming with you.</p>
        <div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn btn-ember btn-big" data-th="begin">Begin</button><button class="btn" data-th="mist">The mist map</button><button class="btn btn-ghost" data-th="close">Not now</button></div></div>`);
      return}
    if(T.intro&&T.mock){
      openSheet(`<div class="center" style="padding:6px 6px 10px"><div class="hero-dragon" style="max-width:150px;margin:0 auto">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'happy',stage:dragonStage(),wear:S.dragon.gear,uid:'th'}):eggSVG(S.dragon)}</div>
        <h2>A practice run of the real thing</h2><p class="sub" style="max-width:540px;margin:6px auto">This is a rehearsal of test day, in the same order as the real test: ${MOCK_SECS.map(s=>esc(s.name)).join(', ')}. You will not see the answers until the end, and that is normal. Some questions will be hard. If one is tricky, do one small step, then move on. Nothing here is a score. It is just practice at sitting down, breathing, and carrying on.</p>
        <div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn btn-ember btn-big" data-th="begin">Begin</button><button class="btn btn-ghost" data-th="close">Not now</button></div></div>`);
      return}
    if(T.mock&&T.brk&&!T.intro){const i=mockSec(T.answered),sc=MOCK_SECS[i];
      openSheet(`<div class="center" style="padding:10px"><p class="note">Section ${i+1} of ${MOCK_SECS.length}</p><h2>${esc(sc.name)}</h2><p class="sub" style="max-width:520px;margin:6px auto">${sc.n} questions. ${i?'Take a slow breath and a sip of water if you want one. ':''}${D()} is right here. Read it, name the type, do one small step.</p><button class="btn btn-ember btn-big" data-th="secgo" style="margin-top:10px">Start this section</button></div>`);
      return}
    if(T.intro){
      openSheet(`<div class="center" style="padding:6px 6px 10px"><div class="hero-dragon" style="max-width:150px;margin:0 auto">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'happy',stage:dragonStage(),wear:S.dragon.gear,uid:'th'}):eggSVG(S.dragon)}</div>
        <h2>The Trial Hall</h2><p class="sub" style="max-width:520px;margin:6px auto"><b>Today: ${esc(T.name)}.</b> Questions just like the real test. ${T.exam?'This one is like the real thing: you will not see the answers until the end.':`${D()} will help you.`}</p>
        <p style="max-width:520px;margin:6px auto">Some questions will get <b>harder when you do well</b>. That means you are winning. There is no timer on screen. After each answer you will see whether it was right, and if not, how it works.${T.fixed?'':' Then you get the same kind of question again with new numbers.'} Every question has the same plan: <b>read it, name the type, do one small step.</b></p>
        ${todays().fallback?`<p class="note" style="max-width:520px;margin:6px auto">${esc(TH_NAMES[todays().want])} questions are coming soon. Maths today.</p>`:''}
        <div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn btn-ember btn-big" data-th="begin">Begin</button><button class="btn" data-th="mist">The mist map</button><button class="btn btn-ghost" data-th="close">Not now</button></div></div>`);
      return}
    if(!T.q){T.q=nextQ();T.s=newS()}
    const total=T.replay?T.count:T.total,q=T.q,s=T.s,idx=Math.min(T.answered+1,total),pct=T.tm&&!T.replay?0:Math.round(T.answered/total*100),tmReached=T.tm&&!T.replay&&T.clk.ms>=T.tmTarget;
    const sp=sup();
    const types=shuffle([q.famName].concat(shuffle(poolFor(T.key).map(f=>f.name).filter(n=>n!==q.famName)).slice(0,2)));
    const showChips=!T.geo&&!s.checked&&((sp===0)||(sp===1&&s.chipOpen)||(sp===2&&s.chipOpen));
    const chipHtml=showChips&&!s.chipDone&&!T.mock?`<p class="sx-step"><b>Name the type.</b> What kind of question is this? <span class="note">(optional)</span></p><div class="sx-chips">${types.map(t=>`<button class="btn" data-th="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:'';
    const chipBtn=(!T.geo&&!T.mock&&!s.checked&&sp>=1&&!s.chipOpen)?`<button class="btn btn-ghost btn-sm" data-th="chipopen">${sp===1?'What kind is this?':'Stuck? Tap here'}</button>`:'';
    let ans='';
    if(q.kind==='typed')ans=`<div class="th-typed"><input id="thty" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" value="${esc(s.typed)}" ${s.checked?'disabled':''} aria-label="Your answer"></div>`;
    else if(q.kind!=='work')ans=`<div class="th-opts th-n${q.opts.length}">${q.opts.map((o,i)=>{const on=s.sel.includes(i),cls=s.checked?(o.ok?' right':on?' wrong':''):'';return `<button class="th-opt${on?' on':''}${cls}" data-th="opt" data-i="${i}" aria-pressed="${on}" ${s.checked?'disabled':''}><b>${'ABCDEF'[i]}</b><span>${o.t}</span></button>`}).join('')}</div>`;
    if(q.ui){if(!s.w)s.w=q.ui.init();const pzh=`<div class="pz" id="pz">${q.ui.view(s.w,s.checked)}</div>`;ans=q.kind==='work'?pzh:pzh+ans}
    const need=q.kind==='multi'?q.n:1,ready=q.kind==='work'?!!q.ui.ready(s.w):q.kind==='typed'?s.typed.trim().length>0:s.sel.length>=need;
    const isLast=T.answered>=total-1&&!T.parked.length&&(!T.tm||T.replay||tmReached);
    const canPark=!T.geo&&!T.mock&&!q.reserved&&!s.checked&&T.parked.length<2&&!isLast&&!T.replay;
    const foot=s.checked?`<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-ember btn-big" data-th="next">${(T.tm&&!T.replay?(T.answered>=total&&tmReached):T.answered>=total)?'Finish':'Next'}</button></div>`
      :`<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap;justify-content:space-between"><span>${canPark?`<button class="btn btn-ghost" data-th="park">Park it</button>`:''} ${chipBtn}</span><button class="btn btn-ember btn-big" data-th="check" ${ready?'':'disabled'}>${T.exam?(isLast?'Finish':'Next'):'Check'}</button></div>`;
    const fb=s.checked&&s.msg?`<div class="th-fb ${s.res?'good':'soft'}" role="status" aria-live="polite">${s.msg}</div>`:'';
    const coach=T.coach&&!s.checked?`<div class="sx-banner"><b>${D()}:</b> ${T.coach}</div>`:'';
    openSheet(`<div class="row spread"><b>${T.geo?esc(T.name):T.mock?'Mock sitting · '+esc(MOCK_SECS[mockSec(T.answered)].name):'Trial Hall · '+esc(T.name)}</b><span class="note">${T.replay?'Looking again':T.mock&&S.settings.mockClock?'<b id="mclk">'+mockClockTxt()+'</b> left':''}</span><button class="btn btn-ghost btn-sm" data-th="close">${ic('close',18)} Not now</button></div>
      <div class="th-bar"${T.tm&&!T.replay?' hidden':''}><i style="width:${pct}%"></i></div>${coach}
      <div class="th-q">${q.tabs?ccTabs(q,s):q.html}</div>${q.diag?`<div class="th-diag">${q.diag}</div>`:''}${q.kind==='multi'?`<p class="th-hint">Choose ${q.n}.</p>`:''}
      ${chipHtml}${s.msg&&!s.checked?`<div class="sx-msg">${s.msg}</div>`:''}${ans}${fb}${foot}`,{wide:true});
    if(q.kind==='typed'&&!s.checked){const i=document.getElementById('thty');if(i)try{i.focus({preventScroll:true})}catch(e){}}}
  const norm=x=>String(x).replace(/[,\s£]/g,'').replace(/−/g,'-').replace(/^\+/,'');
  function correct(q,s){
    if(q.kind==='work')return !!q.ui.ok(s.w);
    if(q.kind==='typed'){const a=norm(s.typed),b=norm(q.ans);return a===b||(a!==''&&!isNaN(+a)&&!isNaN(+b)&&+a===+b)}
    const picked=s.sel.slice().sort().join(),ok=q.opts.map((o,i)=>o.ok?i:-1).filter(i=>i>=0).join();return picked===ok}
  function record(q,s,ok,ms){
    const n=st().n,f=st().fam[q.fam]=st().fam[q.fam]||{a:0,ok:0},l=st().lv[q.lv]=st().lv[q.lv]||{a:0,ok:0};
    if(!T.replay){n.q++;if(ok)n.ok++;f.a++;if(ok)f.ok++;l.a++;if(ok)l.ok++;
      if(s.chipTried){if(s.chipRight)n.tyOk++;else n.tyMiss++}
      const fast=ms<2000;if(fast){n.fast++;T.fastQs.push(q)}
      st().log.push({d:today(),s:T.key,f:q.fam,lv:q.lv,ok:ok?1:0,ms:Math.min(ms,600000),fast:fast?1:0});if(st().log.length>160)st().log=st().log.slice(-160);
      const dd=dayRec(),fe=dd.fam[q.fam]=dd.fam[q.fam]||[0,0,0,0,0,0];
      if(!q.again){const ms2=Math.min(ms,180000);dd.q++;if(ok)dd.ok++;dd.ms+=ms2;if(ms>120000)dd.slow++;fe[0]++;if(ok)fe[1]++;fe[2]+=ms2;fe[3]+=q.lv||1;
        const cx=T.geo?'quest':T.exam?'mock':T.tm?'clock':'count',c=dd.ctx[cx]=dd.ctx[cx]||[0,0];c[0]++;if(ok)c[1]++;
        if(!ok)noteMiss(q,s);queueUpdate(q,ok)}
      else{dd.rep++;if(ok)dd.repOk++;fe[4]++;if(ok)fe[5]++}}
    T.results.push({q,ok,sel:s.sel.slice(),typed:s.typed,ms})}
  function check(){
    const q=T.q,s=T.s;if(s.checked)return;
    const need=q.kind==='multi'?q.n:1;if(q.kind==='work'?!q.ui.ready(s.w):q.kind==='typed'?!s.typed.trim():s.sel.length<need)return;
    const ms=Date.now()-s.t0,ok=correct(q,s);
    record(q,s,ok,ms);T.answered++;
    if(!T.replay){const was=T.lv;T.lv=ok?Math.min(4,T.lv+1):Math.max(1,T.lv-1);T.maxLv=Math.max(T.maxLv,T.lv);
      if(ok&&T.lv>was&&T.lv>=3&&!T.hardSaid){T.hardSaid=true;T.coach='That last one went well, so this one is harder. The real test does the same. <b>Harder means you are winning.</b>'}else if(ok&&T.lv>was&&T.lv>=3)T.coach='Harder again. Good sign.';else T.coach=''}
    s.checked=true;s.res=ok;
    if(T.exam&&!T.replay){s.msg='';Audio_.fx('tap');next();return}
    if(!T.replay){const ag=T.again;
      if(!ok){const n=(ag&&ag.fam===q.fam?ag.n:0)+1;
        if(!T.fixed&&n<3){T.again={fam:q.fam,n,lv:q.lv,html:((ag&&ag.fam===q.fam&&ag.html)||[]).concat([q.html+'|'+q.expl])};T.total++;T.coach='Same kind of question again, with new numbers. Use the method you have just seen.';s.again=true}
        else T.again=null}
      else T.again=null}
    if(ok){Audio_.fx('good');s.msg=`<b>Yes!</b>${q.again?' You used the method.':''} ${q.expl}`}
    else{Audio_.fx('tap');let why='';if(q.kind!=='typed'&&q.kind!=='work')why=s.sel.map(i=>q.opts[i]).filter(o=>!o.ok&&o.why).map(o=>`<br><b>${T.geo?'Have a look:':'Why it is tempting:'}</b> ${o.why}`).join('');
      s.msg=`<b>Not this time.</b>${why}<br><b>How it works:</b> ${q.expl}${s.again?'<br><b>Next:</b> the same kind of question again with new numbers, so you can use the method.':''}`}
    render()}
  function next(){
    if(!T||!T.s.checked&&!T.exam)return;
    if(T.answered>=(T.replay?T.count:T.total)){
      if(T.tm&&!T.replay&&T.clk.ms<T.tmTarget&&Date.now()-T.day0<(T.tmTarget/60000+8)*60000)T.total++;else{finish();return}}
    T.q=null;if(T.mock&&mockBoundary(T.answered))T.brk=true;render()}
  function park(){
    const q=T.q;if(!q||q.reserved||T.parked.length>=2||T.s.checked)return;
    st().n.park++;dayRec().park++;T.parked.push(q);T.q=null;Audio_.fx('tap');render()}
  function finish(){
    const wasReplay=T.replay;
    if(!wasReplay&&T.mock){mockDone();dayRec().fin++;T.em=0;saveState()}
    else if(!wasReplay){
      if(T.geo)S.day.geo='done';else S.day.trial='done';if(T.fixed)tmMarkDay();let em=0;
      if(T.geo){if(!S.day.geoEmb){S.day.geoEmb=TH_EMBERS;S.embers+=TH_EMBERS;em=TH_EMBERS}}
      else if(!S.day.trialEmb){S.day.trialEmb=TH_EMBERS;S.embers+=TH_EMBERS;em=TH_EMBERS}
      dayRec().fin++;const n=st().n;n.sessions++;if(!st().days.includes(today()))st().days.push(today());if(st().days.length>120)st().days=st().days.slice(-120);
      const pc=T.geo?null:TH_PIECES[T.key];if(pc){const y=S.yard=S.yard||{};y.earned=y.earned||[];if(!y.earned.includes(pc[0])){y.earned.push(pc[0]);T.newPiece=pc[1]}}
      T.em=em;saveState();try{Village.hud()}catch(e){}}
    T.fin=true;const res=T.results,wrong=res.filter(r=>!r.ok),fastQs=T.fastQs||[];
    const look=(T.exam&&!wasReplay&&wrong.length)?`<h3 style="margin:10px 0 4px">Let us look back</h3>${wrong.map(r=>`<div class="th-back"><div class="th-q" style="font-size:20px;margin:0">${ccAll(r.q)}</div><div class="note"><b>How it works:</b> ${r.q.expl}</div></div>`).join('')}`:'';
    const winning=T.maxLv>=3?`<p style="max-width:520px;margin:6px auto"><b>You reached the harder questions today.</b> In a test that adapts, that is what winning looks like.</p>`:'';
    const replayBtn=(!wasReplay&&fastQs.length>=3)?`<p class="note" style="max-width:520px;margin:6px auto">A few went very quickly. Want to look at them again together? There is no pressure.</p><button class="btn" data-th="replay">Look again</button>`:'';
    const comm=(!wasReplay&&!T.geo&&!T.mock&&S.day.trained)?`<div class="box" style="max-width:520px;margin:8px auto;text-align:left"><b>Today's commission</b><br>${esc(commission(0).t)}<br><span class="note">Tomorrow: ${esc(commission(1).s)}.</span></div>`:'';
    const piece=(!wasReplay&&T.newPiece)?`<p style="max-width:520px;margin:6px auto"><b>New piece for your yard: ${esc(T.newPiece)}.</b></p>`:'';
    const mc=(!wasReplay)?mistChanges():[];const mist=mc.length?`<p style="max-width:520px;margin:6px auto"><b>The mist is lifting</b> over ${mc.slice(0,4).map(esc).join(', ')}${mc.length>4?' and more':''}.</p>`:'';
    const yard=(!wasReplay&&!T.geo&&!T.mock)?`<p style="max-width:520px;margin:6px auto">${S.day.trained?`The Builder's Yard is open.`:`Do today's practice and the Builder's Yard opens.`}</p>`:'';
    openSheet(`<div class="center" style="padding:10px"><div class="hero-dragon" style="max-width:150px;margin:0 auto">${S.dragon.hatched?dragonSVG(S.dragon,{mood:'cheer',stage:dragonStage(),wear:S.dragon.gear,uid:'th2'}):eggSVG(S.dragon)}</div>
      <h2>${wasReplay?'Well looked':T.geo?esc(T.name)+' done':'Trial Hall done'}</h2><p class="sub">${wasReplay?'That is how you slow down and read it properly.':`${D()} is proud of you for finishing.${T.em?` <b>+${T.em} embers</b>`:''}`}</p>${winning}${mist}${yard}${piece}${comm}${look}
      <div class="row" style="justify-content:center;gap:8px;margin-top:10px">${replayBtn}<button class="btn" data-th="mist">The mist map</button><button class="btn btn-ember btn-big" data-th="done">Done</button></div></div>`,{wide:true});
    Audio_.fx('fanfare')}
  function replay(){
    const qs=(T.fastQs||[]).slice(0,6);if(!qs.length)return;
    const keep=T;T={day:today(),key:keep.key,name:keep.name,exam:false,lv:2,maxLv:2,recent:[],day0:Date.now(),total:TH_COUNT,tm:false,parked:[],answered:0,results:[],q:null,s:newS(),intro:false,coach:'',fin:false,hardSaid:true,replay:true,fastQs:[]};
    T.queue=qs.map(q=>Object.assign({},q,{reserved:true}));T.count=T.queue.length;render()}

  /* ---------- events ---------- */
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-th]');if(!el)return;const a=el.dataset.th;
    if(a==='toggle'){S.settings.trial=!enabled();saveState();openGrownups('settings');return}
    if(a==='examtoggle'){S.settings.trialExam=!S.settings.trialExam;saveState();openGrownups('settings');return}
    if(a==='skip'){S.day.trial='done';saveState();try{Village.hud()}catch(_){}openGrownups('settings');return}
    if(a==='geosub'){startGeo(el.dataset.k);return}
    if(a==='geo-start'){const c=$('#thCard');if(c)c.remove();startGeo();return}
    if(a==='geotoggle'){S.settings.geo=!geoOn();saveState();openGrownups('settings');return}
    if(a==='card-start'||a==='start'){const c=$('#thCard');if(c)c.remove();start();return}
    if(a==='mist'){M.sel=null;openMist();return}
    if(a==='mistp'){M.sel=el.dataset.id;openMist();return}
    if(a==='mistclose'){mistClose();return}
    if(a==='tab'){if(T&&T.s){T.s.tab=+el.dataset.i||0;render()}return}
    if(a==='secgo'){T.brk=false;render();return}
    if(a==='mockstart'){startMock();return}
    if(a==='mockclock'){S.settings.mockClock=!S.settings.mockClock;saveState();openGrownups('settings');return}
    if(a==='close'){closeSheet();return}
    if(a==='done'){closeSheet();T=null;try{Village.hud()}catch(_){}return}
    if(!T)return;
    if(a==='begin'){if(!T.began&&!T.replay){T.began=true;dayRec().began++}T.intro=false;render();return}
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

  /* ---------- the puzzle area: tap a tile then a box, or drag; works with a finger or a mouse ---------- */
  function pzRefresh(){
    if(!T||!T.q||!T.q.ui)return;const el=document.getElementById('pz');if(!el)return;
    if(T.q.ui.patch&&document.getElementById('pzpl'))T.q.ui.patch(T.s.w);else el.innerHTML=T.q.ui.view(T.s.w,T.s.checked);
    const b=document.querySelector('[data-th="check"]');if(b&&T.q.kind==='work')b.disabled=!T.q.ui.ready(T.s.w)}
  function pzAct(k,v){
    if(!T||!T.q||!T.q.ui||T.s.checked)return;
    if(T.q.ui.act(T.s.w,k,v)){if(k!=='gm')Audio_.fx('tap');pzRefresh()}}
  let pzSuppress=0,pzDrag=null;
  document.addEventListener('click',e=>{
    if(Date.now()<pzSuppress)return;
    const el=e.target.closest&&e.target.closest('[data-pz-t],[data-pz-s],[data-pz-b]');if(!el||!T)return;
    if(el.dataset.pzT!==undefined)pzAct('t',+el.dataset.pzT);else if(el.dataset.pzS!==undefined)pzAct('s',+el.dataset.pzS);else pzAct('b',el.dataset.pzB)});
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest&&e.target.closest('.pz-tile[data-pz-t]');if(!el||!T||!T.q||!T.q.ui||T.s.checked)return;
    pzDrag={el,t:+el.dataset.pzT,x:e.clientX,y:e.clientY,ghost:null,id:e.pointerId}});
  document.addEventListener('pointermove',e=>{
    if(!pzDrag)return;const d=pzDrag;
    if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>9){d.ghost=d.el.cloneNode(true);d.ghost.className='pz-tile pz-ghost';d.ghost.removeAttribute('data-pz-t');document.body.appendChild(d.ghost);d.el.style.opacity='.35'}
    if(d.ghost){d.ghost.style.left=(e.clientX-24)+'px';d.ghost.style.top=(e.clientY-28)+'px';e.preventDefault()}},{passive:false});
  /* drawing paths on a grid: press on a square and drag, or tap squares one by one */
  let pzGrid=null;
  document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('[data-pz-g]');if(!el||!T||!T.q||!T.q.ui||T.s.checked)return;e.preventDefault();pzGrid={last:+el.dataset.pzG,id:e.pointerId};try{el.setPointerCapture(e.pointerId)}catch(_){}pzAct('gd',+el.dataset.pzG)});
  document.addEventListener('dragstart',e=>{if(pzGrid)e.preventDefault()});document.addEventListener('selectstart',e=>{if(pzGrid)e.preventDefault()});
  document.addEventListener('pointermove',e=>{if(!pzGrid)return;const u=document.elementFromPoint(e.clientX,e.clientY),el=u&&u.closest&&u.closest('[data-pz-g]');if(!el)return;const c=+el.dataset.pzG;if(c!==pzGrid.last){pzGrid.last=c;pzAct('gm',c)}e.preventDefault()},{passive:false});
  const pzGridEnd=()=>{pzGrid=null};document.addEventListener('pointerup',pzGridEnd);document.addEventListener('pointercancel',pzGridEnd);
  const pzEnd=e=>{
    if(!pzDrag)return;const d=pzDrag;pzDrag=null;
    if(!d.ghost)return;d.ghost.remove();d.el.style.opacity='';pzSuppress=Date.now()+60;
    const under=document.elementFromPoint(e.clientX,e.clientY),slot=under&&under.closest&&under.closest('[data-pz-s]');
    if(slot)pzAct('d',[d.t,+slot.dataset.pzS]);else pzRefresh()};
  document.addEventListener('pointerup',pzEnd);document.addEventListener('pointercancel',pzEnd);
  document.addEventListener('input',e=>{if(T&&e.target&&e.target.id==='thty'){T.s.typed=e.target.value;const b=document.querySelector('[data-th="check"]');if(b)b.disabled=!e.target.value.trim()}});
  document.addEventListener('keydown',e=>{if(T&&e.target&&e.target.id==='thty'&&e.key==='Enter'){e.preventDefault();if(!T.s.checked)check()}});

  /* ---------- entry points ---------- */
  function card(){
    if(geoPending()&&!pending())return `<div id="thCard" class="box" style="max-width:520px;margin:8px auto;text-align:center"><p style="margin:0 0 8px"><b>Next: the ${esc(geoName())}.</b> A few short questions.</p>
      <div class="row" style="justify-content:center;gap:8px"><button class="btn btn-ember" data-th="geo-start">Let us go</button></div></div>`;
    if(!pending())return '';
    return `<div id="thCard" class="box" style="max-width:520px;margin:8px auto;text-align:center"><p style="margin:0 0 8px"><b>Next: the Trial Hall.</b> ${esc(todays().name)}. Then the Builder's Yard opens.</p>
      <div class="row" style="justify-content:center;gap:8px"><button class="btn btn-ember" data-th="card-start">Go to the Trial Hall</button></div></div>`}

  /* ---------- Grown-ups ---------- */
  function geoBox(){return `<div class="box"><h3>Daily Quest (Merryn)</h3><p class="note">A short daily quest (${GEO_COUNT} questions, about 10 minutes, no timer) on a rotation: Mon and Thu Map Quest (UK Year 2/3 geography), Tue and Fri Word Quest (vocabulary), Wed and Sat Science Quest (Year 2/3 science), Sunday her choice. Questions start easy and get harder as she does well. On by default for Merryn.</p>
      <div class="setrow"><span>Daily Quest for this player</span><button class="btn btn-sm" data-th="geotoggle" aria-pressed="${geoOn()}">${geoOn()?'On':'Off'}</button></div>
      ${geoOn()?`<p class="note">Today: ${geoDone()?'done.':'not done yet.'}</p>`:''}</div>`}
  function box(){return enabled()?boxMain():geoBox()+boxMain()}
  function boxMain(){
    const on=enabled(),n=st().n,pc=(a,b)=>b?Math.round(a/b*100)+'%':'–',td=todays();
    const fams=poolFor('mixed').map(f=>{const r=st().fam[f.id]||{a:0,ok:0};return `<tr><th>${esc(f.name)}</th><td class="num">${r.a}</td><td class="num">${pc(r.ok,r.a)}</td></tr>`}).join('');
    const lvs=[1,2,3,4].map(l=>{const r=st().lv[l]||{a:0,ok:0};return `<tr><th>Level ${l}</th><td class="num">${r.a}</td><td class="num">${pc(r.ok,r.a)}</td></tr>`}).join('');
    return mockBox()+`<div class="box"><h3>Trial Hall</h3><p class="note">A second daily session for the Abingdon assessment on 9 Jan: ${TH_COUNT} questions in the real test styles, one section a day (Mon Maths, Tue English, Wed Verbal and Non-Verbal Reasoning, Thu Puzzles, Fri Creative Comprehension, Sat mixed, Sun rest). No timer or score on screen. After a wrong answer he sees how it works. Sets on the fixed-length plan add no extra questions; otherwise the same kind comes again (up to three tries). Saturday's mixed sitting shows no answers until the end. The Builder's Yard opens once the daily practice and the Trial Hall are both done.</p>
      <div class="setrow"><span>Trial Hall for this player</span><button class="btn btn-sm" data-th="toggle" aria-pressed="${on}">${on?'On':'Off'}</button></div>
      ${on?`<div class="setrow"><span>Real-test mode every day (no answers until the end)</span><button class="btn btn-sm" data-th="examtoggle" aria-pressed="${!!S.settings.trialExam}">${S.settings.trialExam?'On':'Off'}</button></div>
      <p class="note">Today: ${td.rest?'rest day':esc(td.name)}${td.fallback?' (stand-in until '+esc(TH_NAMES[td.want])+' is built)':''}. ${doneToday()?'Done.':td.rest?'':'Not done yet.'}</p>
      ${(!doneToday()&&!td.rest)?`<div class="setrow"><span>Skip today's Trial Hall (opens the Builder's Yard)</span><button class="btn btn-sm" data-th="skip">Skip today</button></div>`:''}
      <table><tr><th>Sessions finished</th><td class="num">${n.sessions}</td></tr><tr><th>Questions done</th><td class="num">${n.q}</td></tr><tr><th>Right (counts repeats after a mistake too; see the Metrics tab for first tries)</th><td class="num">${pc(n.ok,n.q)}</td></tr>
      <tr><th>Parked</th><td class="num">${n.park}</td></tr><tr><th>Answered in under 2 seconds</th><td class="num">${n.fast}</td></tr><tr><th>Named the type right</th><td class="num">${pc(n.tyOk,n.tyOk+n.tyMiss)}</td></tr>
      <tr><th>Buildings standing in Your Town</th><td class="num">${((S.yard&&S.yard.town)||[]).length}</td></tr><tr><th>Surveyor questions right (about the child's own buildings)</th><td class="num">${S.yard&&S.yard.surv?S.yard.surv.ok+' of '+S.yard.surv.q:'–'}</td></tr></table>
      <table><tr><th>Question type</th><th>Done</th><th>Right</th></tr>${fams}</table><table><tr><th>Question level</th><th>Done</th><th>Right</th></tr>${lvs}</table>`:'<p class="note">Off for this player. It is on by default for Ruan.</p>'}</div>`}
  return {startMock,enabled,geoOn,geoPending,geoDone,startGeo,geoName,GEO,GENG,GSCI,todays,doneToday,gateOK,pill,lamps,commission,pending,migrate,start,card,box,state:st,mist:{open:()=>{M.sel=null;openMist()},stage:mistStage,tries:mistTries,all:mistAll,svg:mistSVG},gen:{MATHS,VERBAL,ENGLISH,NVR,PUZ,CCF,POOLS,EN_PASS,EN_POS,EN_WORDS,EN_PUNCT,EN_HOMO},opts,M:{mx,agg,famStat,spark,missFor,wilson,dueEntries,smartOn,revSlots,fams:()=>mistAll().map(x=>({id:x.f.id,name:x.f.name,first:x.f.first,region:x.r.name,rid:x.r.id})),regions:()=>MIST_REG().map(r=>({id:r.id,name:r.name,fams:r.fams.map(f=>f.id)}))},_t:()=>T,_makeQ:()=>makeQ(),_render:()=>render()};
})();
