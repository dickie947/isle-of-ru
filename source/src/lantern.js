/* ===== Build-time lantern (v2.10.0). Practice plus Trial Hall earn a day's building light. It burns only while building
   (the editor, the Yard, Your Town). A short extra practice relights it. It never takes a build away and never locks the rest of the game. ===== */
const LT={idle:Date.now(),said:false,el:null,lock:false};
['pointerdown','keydown','pointermove','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{LT.idle=Date.now()},{passive:true}));
function ltOn(){const s=(S&&S.settings)||{};if(s.lantern===true)return true;if(s.lantern===false)return false;return /^\s*ruan\s*$/i.test((S&&S.hero&&S.hero.name)||'')}
const ltMin=()=>Math.max(1,+((S.settings||{}).lanternMin)||10),ltRel=()=>Math.max(1,+((S.settings||{}).lanternRelight)||10),LT_MAXRELIGHT=4,LT_Q=10,LT_PASS=6;
function ltState(){if(!S.lantern||S.lantern.date!==today())S.lantern={date:today(),left:ltMin()*60,relit:0};return S.lantern}
const ltOK=()=>!ltOn()||ltState().left>0;
function ltFrac(){const l=ltState(),tot=ltMin()*60+l.relit*ltRel()*60;return Math.max(0,Math.min(1,l.left/tot))}
function ltInPlace(){return !!YE||(Z&&(Z.id==='yard'||Z.id==='town'))}
function ltPaint(){
  if(!LT.el){LT.el=document.createElement('div');LT.el.id='vlantern';LT.el.hidden=true;document.body.appendChild(LT.el)}
  const show=ltOn()&&S&&S.hero&&S.hero.done&&screen==='village'&&ltInPlace();LT.el.hidden=!show;if(!show)return;
  const f=ltFrac(),r=f>0?4+10*f:0,lo=f>0&&f<.2;
  LT.el.className=lo?'low':'';LT.el.setAttribute('aria-label',f<=0?'The lantern is out':f<.2?'The lantern is nearly out':'Building light left');
  LT.el.innerHTML=`<svg viewBox="0 0 34 44" width="34" height="44" aria-hidden="true"><path d="M13 5h8v3h-8z" fill="#5a4630"/><path d="M10 10h14l3 6v16l-3 5H10l-3-5V16z" fill="rgba(255,244,214,${f>0?.28:.08})" stroke="#5a4630" stroke-width="2.2"/>${f>0?`<ellipse cx="17" cy="26" rx="${r*.55}" ry="${r}" fill="#ffc94a"/><ellipse cx="17" cy="27" rx="${r*.28}" ry="${r*.55}" fill="#fff3b8"/>`:''}<path d="M10 38h14v3H10z" fill="#5a4630"/></svg><i style="width:${Math.round(f*100)}%"></i>`}
function ltTick(){
  if(!S||!S.hero||!S.hero.done||screen!=='village'||document.visibilityState!=='visible')return ltPaint();
  if(!ltOn())return ltPaint();
  const l=ltState();
  if(ltInPlace()&&Date.now()-LT.idle<60000&&l.left>0){
    l.left=Math.max(0,l.left-1);if(Math.round(l.left)%10===0)saveState();
    if(l.left<=0){saveState();ltOut(true)}}
  ltPaint()}
setInterval(ltTick,1000);
/* the lantern has gone out: kind words, one clear way to relight, nothing lost */
function ltOut(fresh){
  const l=ltState(),n=(S.dragon&&S.dragon.name)||'Your dragon';
  if(YE){LT.lock=true;const more=l.relit<LT_MAXRELIGHT;ydMsg(more?`The lantern has gone out. Your build is safe. Relight it with a short practice to keep building, or tap Done.`:`The lantern has burned down for today. Your build is safe. Tap Done, and it will be here tomorrow.`);if(more)ltRelightBtn();return}
  if(!fresh&&LT.said)return;LT.said=true;
  const more=l.relit<LT_MAXRELIGHT;
  vsay(more?`The lantern has burned down. ${n} says it is a good moment for a short practice to relight it. Your buildings are safe.`:`The lantern has burned down for today. Your buildings are safe and they will be here tomorrow. There is plenty more to do on the island.`,
    more?[{label:'Relight it',fn:ltRelightGo},{label:'Not now',fn:()=>{}}]:[{label:'OK',fn:()=>{}}])}
function ltRelightBtn(){const m=document.getElementById('ydmsg');if(m&&!document.getElementById('ltbtn')){const b=document.createElement('button');b.id='ltbtn';b.className='btn btn-sm btn-ember';b.dataset.yd='lt-relight';b.textContent='Relight it';b.style.marginLeft='8px';m.appendChild(b)}}
function ltRelightGo(){
  const l=ltState();if(l.relit>=LT_MAXRELIGHT){vsay('The lantern has been lit four times today. That is plenty of building. See you tomorrow!');return}
  const was=YE?YE.tgt:null;YE=null;closeSheetSafe();const back=()=>{if(was!==null&&was!==undefined&&ltOK())ydOpen(was)};
  const ok=Stretch.openFor&&Stretch.openFor(LT_Q,d=>{
    if(d>=LT_PASS){l.left+=ltRel()*60;l.relit++;LT.lock=false;LT.said=false;saveState();ltPaint();try{Audio_.fx('fanfare')}catch(_){}vtoast(`The lantern glows again! ${ltRel()} more minutes.`,3200);setTimeout(back,400)}
    else vsay(`Nearly! ${LT_PASS} right answers out of ${LT_Q} relight the lantern. Try again whenever you like.`,[{label:'Try again',fn:ltRelightGo},{label:'Not now',fn:()=>{}}])});
  if(!ok){vsay('The practice puzzles are not open yet. A grown-up can relight the lantern in Grown-ups.');back()}}
/* a grown-up can add light from Grown-ups */
function ltGrownBox(){
  const l=ltState(),on=ltOn();
  return `<div class="box"><h3>Build lantern</h3><p class="note">${on?`On for ${esc((S.hero&&S.hero.name)||'this player')}.`:'Off for this player.'} Light left today: ${Math.ceil(l.left/60)} minute${Math.ceil(l.left/60)===1?'':'s'}. Relit ${l.relit} time${l.relit===1?'':'s'}.</p>
    <div class="setrow"><span>Lantern for this player</span><select data-set="lantern">${[['auto','Ruan only (default)'],['on','On'],['off','Off']].map(([v,t])=>`<option value="${v}"${((S.settings.lantern===true?'on':S.settings.lantern===false?'off':'auto')===v)?' selected':''}>${t}</option>`).join('')}</select></div>
    <div class="setrow"><span>Building minutes each day</span><select data-set="lanternMin">${[5,8,10,12,15,20].map(m=>`<option value="${m}"${ltMin()===m?' selected':''}>${m}</option>`).join('')}</select></div>
    <div class="setrow"><span>Minutes for each relight</span><select data-set="lanternRelight">${[3,5,8,10].map(m=>`<option value="${m}"${ltRel()===m?' selected':''}>${m}</option>`).join('')}</select></div>
    <div class="setrow"><span>Add ${ltRel()} minutes now</span><button class="btn btn-sm" data-yd="lt-grown">Relight</button></div></div>`}
