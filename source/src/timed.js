/* ---------- Timed practice (v2.11.0): for Ruan, the daily practice and the Trial Hall each run as the set of questions PLUS bonus
   questions until a hidden clock reaches today's target. The target starts at 5 minutes and grows 5% for every day he finishes a
   timed session, up to 10 minutes. The clock only counts time he is really working (taps in the last minute, screen showing).
   There is never a countdown on screen. ---------- */
const TM_START=5,TM_MAX=10,TM_RATE=1.05;
let TM_LAST=Date.now();
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{TM_LAST=Date.now()},{capture:true,passive:true}));
function tmOn(){const v=S&&S.settings&&S.settings.timed;if(v===true)return true;if(v===false)return false;return !!(S&&S.hero&&/^ruan$/i.test(String(S.hero.name||'').trim()))}
function tmStore(){S.tm=S.tm||{days:[]};if(!Array.isArray(S.tm.days))S.tm.days=[];return S.tm}
function tmMinutes(){const st=Math.max(1,+(S.settings||{}).timedStart||TM_START),mx=Math.max(st,+(S.settings||{}).timedMax||TM_MAX);return Math.min(mx,st*Math.pow(TM_RATE,tmStore().days.length))}
function tmTarget(){return Math.round(tmMinutes()*60000)}
function tmMarkDay(){const t=tmStore(),d=today();if(!t.days.includes(d)){t.days.push(d);if(t.days.length>400)t.days=t.days.slice(-400)}}
/* starts a clock object {ms}; it stops itself when live() turns false */
function tmClock(live){const c={ms:0,iv:null};c.iv=setInterval(()=>{if(!live(c)){clearInterval(c.iv);return}
  if(document.visibilityState==='visible'&&Date.now()-TM_LAST<60000)c.ms+=1000},1000);return c}
const tmFmt=ms=>{const s=Math.round(ms/1000);return `${Math.floor(s/60)} min ${String(s%60).padStart(2,'0')} s`};
/* Grown-ups box */
function tmBox(){
  const on=tmOn(),sel=(k,opts,cur)=>`<select data-set="${k}">${opts.map(([v,t])=>`<option value="${v}"${String(cur)===String(v)?' selected':''}>${t}</option>`).join('')}</select>`;
  const cur=S.settings.timed===true?'on':S.settings.timed===false?'off':'auto';
  return `<div class="box"><h3>Timed practice</h3><p class="note">${on?`On for ${esc((S.hero&&S.hero.name)||'this player')}.`:'Off for this player.'} Practice and the Trial Hall run the usual questions, then extra ones until a hidden clock reaches the target. Nothing is shown on screen. Today's target: <b>${tmFmt(tmTarget())}</b>. Days finished so far: ${tmStore().days.length}.</p>
    <div class="setrow"><span>Timed practice for this player</span><select data-set="timed">${[['auto','Ruan only (default)'],['on','On'],['off','Off']].map(([v,t])=>`<option value="${v}"${cur===v?' selected':''}>${t}</option>`).join('')}</select></div>
    <div class="setrow"><span>Starting minutes</span>${sel('timedStart',[3,4,5,6,8].map(m=>[m,m]),Math.round(+S.settings.timedStart||TM_START))}</div>
    <div class="setrow"><span>Top minutes</span>${sel('timedMax',[8,10,12,15].map(m=>[m,m]),Math.round(+S.settings.timedMax||TM_MAX))}</div>
    <div class="setrow"><span>Start the 5% climb again from the beginning</span><button class="btn btn-sm" data-act="tm-reset">Reset</button></div></div>`}
