/* ---------- v2.23.0: the Metrics page (Grown-ups tab). Adults only; nothing here is ever shown to the child.
   It reads the daily history that the Trial Hall keeps (first tries only; repeats after a mistake are counted apart). ---------- */
const Metrics=(function(){
  const M=()=>Trial.M;
  const pc=(k,n)=>n?Math.round(k/n*100)+'%':'–';
  const COL={strong:'#3f7f4a',build:'#b98a2b',help:'#b5503a',few:'#8b8b86'};
  const LAB={strong:'Going well',build:'Building',help:'Needs extra help',few:'Not enough yet'};
  const ARW={up:'↑ improving',down:'↓ slipping',flat:'→ steady'};
  let sel=null;
  const fmtDay=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  const secs=ms=>ms==null?'–':Math.round(ms/1000)+'s';
  const nm=()=>esc((S.hero&&S.hero.name)||'the child');
  const famsNow=()=>M().fams();
  const stats=()=>famsNow().map(f=>Object.assign({},f,{s:M().famStat(f.id)}));
  /* totals over dates start..end inclusive (absolute dates) */
  function aggDates(start,end){const r={a:0,ok:0,days:0},D=M().mx().daily;for(const d in D){if(d<start||d>end)continue;r.a+=D[d].q;r.ok+=D[d].ok;if(D[d].q)r.days++}return r}
  function firstDay(){const k=Object.keys(M().mx().daily).filter(d=>M().mx().daily[d].q>0).sort();return k[0]||null}
  const testDate=()=>(S.settings&&S.settings.testDate)||'2027-01-09';
  function lastReview(){const r=M().mx().reviews;return r.length?r[r.length-1]:null}
  function due(){
    if(!S)return false;
    const fd=firstDay();if(!fd)return false;const lr=lastReview();
    return lr?daysBetween(lr.d,today())>=7:daysBetween(fd,today())>=3}

  /* ---------- signals and actions: the rules agreed in advance ---------- */
  function suggestions(){
    const out=[],st=stats(),o=M().agg(0,6),p=M().agg(7,13);
    const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[Math.floor(s.length/2)]:null};
    const ms=st.filter(x=>x.s.n>=8).map(x=>x.s.avgMs);const mMed=med(ms);
    st.filter(x=>x.s.status==='help').sort((a,b)=>a.s.acc-b.s.acc).slice(0,3).forEach(x=>{
      out.push({sig:`${x.name}: ${pc(x.s.ok,x.s.n)} right on ${x.s.n} first tries.`,act:`Teach the method away from the screen, using the first step: "${x.first}" Sit beside ${nm()} for five of these, and ask ${nm()} to say the first step aloud before picking. Add no extra volume until ${nm()} can.`})});
    st.filter(x=>(x.s.status==='strong'||x.s.status==='build')&&x.s.acc>=.75&&mMed&&x.s.avgMs>1.6*mMed&&x.s.n>=8).slice(0,2).forEach(x=>{
      out.push({sig:`${x.name}: accurate (${pc(x.s.ok,x.s.n)}) but slow (${secs(x.s.avgMs)} a question).`,act:`Speed comes from fluency. Keep the clock off this type for now and do it in short bursts at an easy level.`})});
    const ov=(()=>{const c={},D=M().mx().daily;for(const d in D){const k=daysBetween(d,today());if(k<0||k>13)continue;for(const x in D[d].ctx){c[x]=c[x]||[0,0];c[x][0]+=D[d].ctx[x][0];c[x][1]+=D[d].ctx[x][1]}}return c})();
    const cl=ov.clock,un=[ov.count,ov.mock].reduce((a,b)=>b?[(a?a[0]:0)+b[0],(a?a[1]:0)+b[1]]:a,null);
    if(cl&&un&&cl[0]>=12&&un[0]>=8){const ac=cl[1]/cl[0],au=un[1]/un[0];
      if(au-ac>=.1)out.push({sig:`Accuracy is ${Math.round((au-ac)*100)} points lower on clock days (${pc(cl[1],cl[0])}) than on untimed days (${pc(un[1],un[0])}).`,act:`The pressure is the issue, not the knowledge. Practise the clock separately on easy questions, and keep the daily clock gentle.`});
      else if(ac-au>=.1&&ov.mock&&ov.mock[0]>=8)out.push({sig:`Mock days are weaker (${pc(un[1],un[0])}) than clock days (${pc(cl[1],cl[0])}).`,act:`${nm()} may be leaning on the explanations. Practise answering without seeing the answers, and talk through the mistakes afterwards.`})}
    if(o.began-o.fin>=2)out.push({sig:`${o.began-o.fin} sittings started but not finished in the last 7 days.`,act:`Shorten sessions and drop to an easier level for a day or two. Ask ${nm()} what felt hard, and listen without fixing.`});
    if(o.park>=4)out.push({sig:`${o.park} questions parked in the last 7 days.`,act:`Parking is fine in the real test. Many parked questions can mean worry. Check which types are being parked and go back to the method for those.`});
    if(o.slow>=3)out.push({sig:`${o.slow} answers took over two minutes in the last 7 days.`,act:`Long pauses can be freezing. Look at the types ${nm()} is slow on, and practise them at an easier level.`});
    if(p.ra>=0&&o.ra+p.ra>=8&&(o.rok+p.rok)/(o.ra+p.ra)<.5)out.push({sig:`Only ${pc(o.rok+p.rok,o.ra+p.ra)} right on the repeat straight after seeing how it works.`,act:`The explanations are not landing. Read one through together out loud, then ask ${nm()} to explain it back to you.`});
    /* flat for three practised days */
    const D=M().mx().daily,ds=Object.keys(D).filter(d=>D[d].q>=4).sort();
    if(ds.length>=6){const sum=a=>a.reduce((r,d)=>{r.a+=D[d].q;r.ok+=D[d].ok;for(const k in D[d].fam){r.l+=D[d].fam[k][3]}return r},{a:0,ok:0,l:0}),A=sum(ds.slice(-3)),B=sum(ds.slice(-6,-3));
      const dA=A.ok/A.a-B.ok/B.a,dL=A.l/A.a-B.l/B.a;if(Math.abs(dA)<.04&&Math.abs(dL)<.3&&A.ok/A.a<.85)out.push({sig:`Flat for three practised days (${pc(A.ok,A.a)} first-try accuracy, no rise in level).`,act:`Change one thing, not everything: the time of day, who sits alongside, or the mix of types. Then judge it next week.`})}
    const good=st.filter(x=>x.s.status==='strong'&&x.s.n>=12).map(x=>x.name);
    if(good.length)out.push({sig:`Going well: ${good.slice(0,4).join(', ')}.`,act:`Ease off drilling these. Spend the time on the types that need help.`});
    if(!out.length)out.push({sig:'Nothing is flagged.',act:'Keep going, keep sleep regular, and review again next week.'});
    return out}

  /* ---------- page pieces ---------- */
  function spark(id,w,h){const d=M().spark(id),mxq=Math.max(1,...d.map(x=>x.a)),bw=w/d.length;
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="First-try accuracy for each of the last 14 days">${d.map((x,i)=>{
      if(!x.a)return `<rect x="${(i*bw+1).toFixed(1)}" y="${h-3}" width="${(bw-2).toFixed(1)}" height="3" fill="var(--line)" opacity=".5"/>`;
      const acc=x.ok/x.a,bh=Math.max(4,acc*(h-4)),c=acc>=.8?COL.strong:acc>=.6?COL.build:COL.help;
      return `<rect x="${(i*bw+1).toFixed(1)}" y="${(h-bh).toFixed(1)}" width="${(bw-2).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${c}"><title>${fmtDay(x.d)}: ${x.ok} of ${x.a}</title></rect>`}).join('')}</svg>`}
  function tile(x){const s=x.s,c=COL[s.status],on=sel===x.id;
    return `<button class="mxt${on?' on':''}" data-mx="sel" data-id="${x.id}" style="border-color:${c};background:${c}${on?'44':'22'}" aria-label="${x.name}: ${LAB[s.status]}">
      <b>${x.name}</b><span class="num">${s.n?pc(s.ok,s.n)+' · '+s.n:'new'}</span><i>${s.trend?ARW[s.trend].split(' ')[0]:''}</i></button>`}
  function detail(){
    if(!sel)return '<p class="note">Tap a type to see how it is going, the most common slip and what to do.</p>';
    const f=famsNow().find(x=>x.id===sel);if(!f)return '';const s=M().famStat(sel),miss=M().missFor(sel),c=COL[s.status];
    const range=s.n>=8?`likely between ${Math.round(s.lo*100)}% and ${Math.round(s.hi*100)}%`:'too few answers to say';
    return `<div class="mxd" style="border-color:${c}"><div class="row spread"><b>${f.name}</b><span class="mxb" style="background:${c}">${LAB[s.status]}${s.trend?' · '+ARW[s.trend]:''}</span></div>
      <table><tr><th>First tries</th><td class="num">${s.n?s.ok+' of '+s.n+' right ('+pc(s.ok,s.n)+')':'none yet'}</td></tr><tr><th>True accuracy is</th><td>${range}</td></tr>
      <tr><th>Average level reached</th><td class="num">${s.avgLv?s.avgLv.toFixed(1)+' of 4':'–'}</td></tr><tr><th>Average time</th><td class="num">${secs(s.avgMs)}</td></tr>
      <tr><th>Right on the repeat after an explanation</th><td class="num">${s.ra?pc(s.rok,s.ra)+' ('+s.ra+')':'–'}</td></tr></table>
      <div class="note">Last 14 days, first-try accuracy</div>${spark(sel,280,46)}
      ${miss.length?`<div><b>Most common slips</b><ul>${miss.map(m=>`<li>${m.t} <span class="note">(${m.n} times)</span></li>`).join('')}</ul></div>`:''}
      <div><b>The first step to teach:</b> ${f.first}</div></div>`}
  function lists(){
    const st=stats(),help=st.filter(x=>x.s.status==='help').sort((a,b)=>a.s.acc-b.s.acc).slice(0,4),good=st.filter(x=>x.s.status==='strong').sort((a,b)=>b.s.lo-a.s.lo).slice(0,4),few=st.filter(x=>x.s.status==='few').length;
    const li=x=>`<li><button class="linkb" data-mx="sel" data-id="${x.id}"><b>${x.name}</b></button> <span class="num">${pc(x.s.ok,x.s.n)} of ${x.s.n}</span>${x.s.trend?' <span class="note">'+ARW[x.s.trend]+'</span>':''}</li>`;
    return `<div class="grid2"><div class="box"><h3>Needs extra help</h3>${help.length?`<ul>${help.map(li).join('')}</ul>`:'<p class="note">Nothing is flagged. A type is only judged after 8 first tries.</p>'}</div>
      <div class="box"><h3>Going well</h3>${good.length?`<ul>${good.map(li).join('')}</ul>`:'<p class="note">None yet. A type needs 8 first tries and a steady 80% before it is called strong.</p>'}</div></div>
      <p class="note">${few} of ${st.length} types do not have 8 first tries yet, so they are not judged.</p>`}
  function tiles(){
    const st=stats(),regs=M().regions();
    return regs.map(r=>{const fs=r.fams.map(id=>st.find(x=>x.id===id)).filter(Boolean);if(!fs.length)return '';
      return `<div class="mxr"><h4>${r.name}</h4><div class="mxg">${fs.map(tile).join('')}</div></div>`}).join('')}
  function tiles4(){
    const o=M().agg(0,6),p=M().agg(7,13),a14=M().agg(0,13),dd=Object.keys(M().mx().daily).filter(d=>{const k=daysBetween(d,today());return k>=0&&k<=13&&M().mx().daily[d].q>0}).length;
    const td=testDate(),left=(Trial.enabled()&&td>=today())?daysBetween(today(),td):null;
    const acc=o.a>=10?pc(o.ok,o.a):'too few',prior=p.a>=10?pc(p.ok,p.a):'–';
    return `<div class="mxs"><div class="mxk"><span>Days practised</span><b>${dd} of 14</b><small>${left!=null?left+' days to the test':'last 14 days'}</small></div>
      <div class="mxk"><span>First-try accuracy, 7 days</span><b>${acc}</b><small>${o.a} questions · week before ${prior}</small></div>
      <div class="mxk"><span>Level reached</span><b>${o.a?(o.lv/o.a).toFixed(1):'–'} of 4</b><small>${p.a?'week before '+(p.lv/p.a).toFixed(1):'harder is better'}</small></div>
      <div class="mxk"><span>Right after an explanation</span><b>${a14.ra>=5?pc(a14.rok,a14.ra):'–'}</b><small>${a14.ra} repeats, 14 days</small></div></div>`}
  function pace(){
    const D=M().mx().daily,rows=[];for(let k=0;k<7;k++){const d=addDays(today(),-k),x=D[d];if(x&&(x.q||x.began))rows.push(`<tr><th>${fmtDay(d)}</th><td class="num">${x.q}</td><td class="num">${pc(x.ok,x.q)}</td><td class="num">${x.q?secs(x.ms/x.q):'–'}</td><td class="num">${x.slow}</td><td class="num">${x.park}</td><td class="num">${x.began?x.fin+' of '+x.began:'–'}</td></tr>`)}
    const c={};for(const d in D){const k=daysBetween(d,today());if(k<0||k>13)continue;for(const z in D[d].ctx){c[z]=c[z]||[0,0];c[z][0]+=D[d].ctx[z][0];c[z][1]+=D[d].ctx[z][1]}}
    const NM={clock:'Clock days (timed)',count:'Fixed-length days',mock:'Saturday mock (no answers shown)',quest:'Quests'};
    return `<div class="box"><h3>Pace and calm</h3><p class="note">Long gaps, parked questions and unfinished sittings are the freezing signals. Read them next to the accuracy.</p>
      <table><tr><th>Day</th><th>Qs</th><th>Right</th><th>Avg time</th><th>Over 2 min</th><th>Parked</th><th>Finished</th></tr>${rows.join('')||'<tr><td colspan="7" class="note">No practice recorded yet.</td></tr>'}</table>
      <table><tr><th>By kind of sitting (14 days)</th><th>Qs</th><th>Right</th></tr>${Object.keys(NM).filter(k=>c[k]).map(k=>`<tr><th>${NM[k]}</th><td class="num">${c[k][0]}</td><td class="num">${pc(c[k][1],c[k][0])}</td></tr>`).join('')||'<tr><td colspan="3" class="note">Nothing yet.</td></tr>'}</table></div>`}
  function checkpoints(){
    const ck=(S.checkups||[]).slice(-5).reverse(),pp=M().mx().paper.slice().reverse().slice(0,8);
    return `<div class="box"><h3>Checkpoints</h3><p class="note">Run the calm check-up from the Progress tab on 26 Dec, 2 Jan and 7 Jan, and add one booklet "Test yourself" section on paper each week. The paper score is the one that shows whether practice transfers.</p>
      <table><tr><th>Calm check-ups</th><th>Clean</th></tr>${ck.map(c=>`<tr><th>${fmtDay(c.date)}${c.partial?' (partial)':''}</th><td class="num">${c.clean} of ${c.total}</td></tr>`).join('')||'<tr><td colspan="2" class="note">None yet.</td></tr>'}</table>
      <table><tr><th>Paper scores</th><th>Score</th><th></th></tr>${pp.map((r,i)=>`<tr><th>${fmtDay(r.d)} · ${r.label}</th><td class="num">${r.score} of ${r.out}</td><td><button class="btn btn-sm btn-ghost" data-mx="delpaper" data-d="${r.d}" data-l="${encodeURIComponent(r.label)}" aria-label="Remove">✕</button></td></tr>`).join('')||'<tr><td colspan="3" class="note">None yet.</td></tr>'}</table>
      <div class="row" style="gap:6px;flex-wrap:wrap"><input class="field" id="mxpl" placeholder="Which section? e.g. Matching 2D and 3D shapes" style="flex:2;min-width:180px;font-size:1rem;min-height:44px"><input class="field" id="mxps" type="number" min="0" placeholder="Score" style="width:90px;font-size:1rem;min-height:44px"><input class="field" id="mxpo" type="number" min="1" value="4" style="width:80px;font-size:1rem;min-height:44px" aria-label="Out of"><button class="btn btn-sm" data-mx="addpaper">Add</button></div></div>`}
  function review(){
    const lr=lastReview(),sg=suggestions(),rs=M().mx().reviews.slice().reverse().slice(0,4);
    const result=r=>{if(daysBetween(r.d,today())<7)return '<span class="note">Too soon to judge. Look again after 7 days.</span>';
      const a=aggDates(addDays(r.d,-7),addDays(r.d,-1)),b=aggDates(addDays(r.d,0),addDays(r.d,7));
      if(a.a<8||b.a<8)return '<span class="note">Not enough practice either side to compare.</span>';
      const d=Math.round((b.ok/b.a-a.ok/a.a)*100);return `Accuracy ${pc(a.ok,a.a)} the week before, ${pc(b.ok,b.a)} the week after (${d>=0?'+':''}${d} points).`};
    return `<div class="box"><h3>Weekly review${due()?' · due now':''}</h3>
      <p class="note">One standing 15 minutes, every Saturday evening. Read the signals below, choose one change, write it down, and judge it next week. ${lr?'Last review: '+fmtDay(lr.d)+'.':'No review yet.'}</p>
      <ol class="mxsig">${sg.map(x=>`<li><b>${x.sig}</b><br><span>${x.act}</span></li>`).join('')}</ol>
      <label for="mxchg"><b>The one change this week</b></label><textarea id="mxchg" rows="2" class="field" style="font-size:1rem;min-height:70px" placeholder="e.g. Ten minutes a day on the weakest type, with me beside them"></textarea>
      <div class="row"><button class="btn btn-sm btn-ember" data-mx="saverev">Save this review</button></div>
      ${rs.length?`<table><tr><th>Earlier reviews</th></tr>${rs.map(r=>`<tr><td><b>${fmtDay(r.d)}:</b> ${r.change||'(no change written)'}<br>${result(r)}</td></tr>`).join('')}</table>`:''}</div>`}
  function settingsBox(){
    const on=Trial.M.smartOn(),sl=Trial.M.revSlots(),q=M().mx().queue,du=M().dueEntries().length;
    const names=id=>(famsNow().find(x=>x.id===id)||{name:id}).name;
    return `<div class="box"><h3>Practice that adjusts itself</h3>
      <p class="note">When this is on, a question type that was missed comes back after 1 day, then after 3 days, and leaves after two right answers in a row. The weakest types are also chosen more often. It happens inside the normal sittings, so it adds no time. The child sees only "This kind came up a few days ago."</p>
      <div class="setrow"><span>Smart practice</span><button class="btn btn-sm" data-mx="smart" aria-pressed="${on}">${on?'On':'Off'}</button></div>
      <div class="setrow"><span>Review questions in each sitting</span><select data-set="revSlots">${[0,1,2,3,4].map(v=>`<option value="${v}" ${v===sl?'selected':''}>${v===0?'None':v}</option>`).join('')}</select></div>
      <div class="setrow"><span>Date of the test</span><input type="date" class="field" id="mxtd" value="${testDate()}" style="max-width:190px;font-size:1rem;min-height:44px"></div>
      <p class="note">Waiting in the queue: ${q.length?q.map(e=>names(e.id)+(e.due<=today()?' (due)':' (from '+fmtDay(e.due)+')')).join(', '):'nothing'}. ${du} due now.</p></div>`}
  function page(){
    const fd=firstDay();
    return `<div class="mxp"><p class="note">${fd?'Measuring since '+fmtDay(fd)+'. ':'No measurements yet: they start with the next Trial Hall sitting. '}Only <b>first tries</b> count. The "same kind again" repeats after a mistake are reported apart, because they come straight after the explanation and are easier. Earlier totals in the Progress tab mix the two. A type is only judged after 8 first tries, and small samples are noisy: a gap of 10 points on 20 answers can be luck. Nothing on this page is shown to the child.</p>
      ${due()?'<div class="box" style="border-color:#b5503a"><b>The weekly review is due.</b> It is at the foot of this page.</div>':''}
      ${tiles4()}${lists()}
      <div class="box"><h3>The map</h3><div class="mxl"><span><i style="background:${COL.help}"></i>Needs extra help</span><span><i style="background:${COL.build}"></i>Building</span><span><i style="background:${COL.strong}"></i>Going well</span><span><i style="background:${COL.few}"></i>Not enough yet</span></div>${tiles()}<div id="mxdet">${detail()}</div></div>
      ${pace()}${checkpoints()}${review()}${settingsBox()}</div>`}

  /* ---------- events ---------- */
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-mx]');if(!el)return;const a=el.dataset.mx;
    if(a==='sel'){sel=el.dataset.id;openGrownups('metrics');setTimeout(()=>{const d=document.getElementById('mxdet');if(d&&d.scrollIntoView)d.scrollIntoView({block:'center'})},50);return}
    if(a==='smart'){S.settings.smart=!Trial.M.smartOn();saveState();openGrownups('metrics');return}
    if(a==='saverev'){const t=document.getElementById('mxchg'),o=M().agg(0,6);
      M().mx().reviews.push({d:today(),change:t?t.value.trim().slice(0,300):'',acc:o.a?o.ok/o.a:null,n:o.a});saveState();openGrownups('metrics');return}
    if(a==='addpaper'){const l=document.getElementById('mxpl'),s=document.getElementById('mxps'),o=document.getElementById('mxpo');
      if(!l||!s||!o||s.value===''||!(+o.value>0))return;M().mx().paper.push({d:today(),label:(l.value.trim()||'Paper section').slice(0,60),score:+s.value,out:+o.value});saveState();openGrownups('metrics');return}
    if(a==='delpaper'){const P=M().mx().paper,i=P.findIndex(r=>r.d===el.dataset.d&&r.label===decodeURIComponent(el.dataset.l));if(i>=0){P.splice(i,1);saveState()}openGrownups('metrics');return}
  });
  document.addEventListener('change',e=>{const el=e.target.closest('#mxtd');if(el&&el.value){S.settings.testDate=el.value;saveState();openGrownups('metrics')}});
  /* styles */
  (function(){const c=document.createElement('style');c.textContent=`
  .mxp{display:grid;gap:14px}.mxs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
  .mxk{background:var(--surface2);border:2px solid var(--line);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.mxk span{font-size:.8rem;color:var(--ink2)}.mxk b{font-size:1.6rem;font-family:var(--font-display)}.mxk small{font-size:.78rem;color:var(--ink2)}
  .mxr h4{margin:8px 0 4px;font-size:.95rem;color:var(--ink2)}.mxg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
  .mxt{display:grid;grid-template-columns:1fr auto;gap:2px 6px;text-align:left;padding:8px 10px;border-radius:12px;border:2px solid;color:var(--ink);font:inherit;font-size:.84rem;min-height:56px;cursor:pointer}.mxt b{grid-column:1/3;font-weight:700;line-height:1.15}.mxt.on{outline:3px solid var(--ink)}.mxt i{font-style:normal;font-weight:700}
  .mxd{border:3px solid;border-radius:16px;padding:12px;margin-top:10px;display:grid;gap:8px;background:var(--surface)}.mxb{color:#fff;border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:700}
  .mxl{display:flex;gap:12px;flex-wrap:wrap;font-size:.8rem;color:var(--ink2)}.mxl i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}
  .mxsig{margin:0;padding-left:1.3em;display:grid;gap:8px}.mxsig span{color:var(--ink2)}.linkb{background:none;border:0;padding:0;font:inherit;color:var(--ink);text-decoration:underline;cursor:pointer}
  .mxp ul{margin:4px 0;padding-left:1.2em}`;document.head.appendChild(c)})();
  return {page,due,suggestions};
})();
