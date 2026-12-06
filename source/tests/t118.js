/* Trial Hall: independent check that every answer key is mathematically right (parsed from the question text, not from the generator) */
const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const r=await page.evaluate(()=>{
  const T=EmberIsle.Trial,bad=[],F={};T.gen.MATHS.forEach(f=>F[f.id]=f);
  const strip=h=>h.replace(/<br>/g,' ').replace(/&nbsp;/g,' ').replace(/<[^>]+>/g,'');
  const frs=h=>[...h.matchAll(/<span class="fr"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g)].map(m=>[+m[1],+m[2]]);
  const num=s=>+String(s).replace(/−/g,'-');
  const okOpt=q=>q.opts.find(o=>o.ok);
  let n=0;
  const fail=(f,lv,msg)=>bad.push(f+' L'+lv+': '+msg);
  for(let lv=1;lv<=4;lv++)for(let k=0;k<300;k++){
   // impr
   {const q=F.impr.gen(lv),h=q.html,fl=frs(h),w=(h.match(/<span class="frm">(\d+)<\/span>/)||[])[1];n++;
    if(w){const [nn,d]=fl[0],top=+w*d+nn;if(okOpt(q).v!==top+'/'+d)fail('impr',lv,'mixed->improper '+w+' '+nn+'/'+d+' key '+okOpt(q).v)}
    else{const [top,d]=fl[0],ok=okOpt(q).v.match(/^(\d+) (\d+)\/(\d+)$/);if(!ok||+ok[3]!==d||+ok[1]*d+ +ok[2]!==top||+ok[2]>=d)fail('impr',lv,'improper->mixed '+top+'/'+d+' key '+okOpt(q).v)}}
   // proto
   {const q=F.proto.gen(lv),L=[...q.diag.matchAll(/<line x1="260" y1="250" x2="([\d.]+)" y2="([\d.]+)" stroke="#2a2118" stroke-width="4"/g)].map(m=>Math.round(Math.atan2(250-m[2],m[1]-260)*180/Math.PI));n++;
    if(L.length!==2||Math.abs(L[1]-L[0])!==okOpt(q).v)fail('proto',lv,'rays '+L+' key '+okOpt(q).v)}
   // angle
   {const q=F.angle.gen(lv),d=q.diag,given=[...d.matchAll(/>(\d+)°</g)].map(m=>+m[1]),ys=(d.match(/>y</g)||[]).length,key=okOpt(q).v;n++;let exp;
    if(d.includes('<polygon')){const right=d.includes('stroke-width="2.5"');
      if(right)exp=180-90-given[0];else if(ys===2)exp=(180-given[0])/2;else exp=180-given[0]-given[1]}
    else{const lines=(d.match(/<line /g)||[]).length;const total=lines>=5?360:180;exp=total-given.reduce((a,c)=>a+c,0)}
    if(exp!==key)fail('angle',lv,'given '+given+' ys '+ys+' key '+key+' expected '+exp)}
   // trap
   {const q=F.trap.gen(lv),t=strip(q.html),key=okOpt(q).v;n++;let exp;
    let m;if(m=t.match(/(\d+) single .* one pair of .* every day/))exp=+m[1]/2/7;
    else if(m=t.match(/(\d+) m (\d+) cm long.*each (\d+) cm long/))exp=(+m[1]*100+ +m[2])/+m[3];
    else if(m=t.match(/leaves at (\d\d):(\d\d).*takes (\d) hours? and (\d+) minutes/)){const tot=+m[1]*60+ +m[2]+ +m[3]*60+ +m[4];exp=String(Math.floor(tot/60)).padStart(2,'0')+':'+String(tot%60).padStart(2,'0')}
    else exp='?unparsed';
    if(String(exp)!==String(key))fail('trap',lv,t.slice(0,60)+' key '+key+' expected '+exp)}
   // fracof
   {const q=F.fracof.gen(lv),h=q.html,fl=frs(h);n++;let exp;
    if(/of a number is/.test(h)){const val=+strip(h).match(/is (\d+)\./)[1];exp=val/fl[0][0]*fl[0][1]}else{const amt=+strip(h).match(/of (\d+)\?/)[1];exp=amt/fl[0][1]*fl[0][0]}
    if(String(exp)!==q.ans)fail('fracof',lv,strip(h)+' key '+q.ans+' expected '+exp)}
   // bidmas
   {const q=F.bidmas.gen(lv),t=strip(q.html).replace(/^What is /,'').replace(/ \?$/,'').replace(/×/g,'*').replace(/−/g,'-'),exp=Function('return '+t)(),key=okOpt(q).v;n++;
    if(exp!==key)fail('bidmas',lv,t+' key '+key+' expected '+exp)}
   // neg
   {const q=F.neg.gen(lv),key=okOpt(q);n++;
    if(/smallest/.test(q.html)){const vals=q.opts.map(o=>num(o.t));if(num(key.t)!==Math.min(...vals))fail('neg',lv,'smallest key '+key.t)}
    else{const t=strip(q.html).replace(/^What is /,'').replace(/ \?$/,'').replace(/×/g,'*').replace(/−/g,'-'),exp=Function('return '+t)();if(exp!==key.v)fail('neg',lv,t+' key '+key.v+' expected '+exp)}}
   // factor
   {const q=F.factor.gen(lv),t=strip(q.html),vals=q.opts.map(o=>o.v),keys=q.opts.filter(o=>o.ok).map(o=>o.v);n++;
    const isP=x=>{if(x<2)return false;for(let i=2;i*i<=x;i++)if(x%i===0)return false;return true};let pred;let m;
    if(m=t.match(/factors of both (\d+) and (\d+)/))pred=x=>m[1]%x===0&&m[2]%x===0;
    else if(m=t.match(/factors of (\d+)/))pred=x=>m[1]%x===0;
    else if(m=t.match(/multiples of (\d+)/))pred=x=>x%m[1]===0;
    else if(/prime/.test(t))pred=isP;else pred=()=>false;
    const exp=vals.filter(pred);if(exp.slice().sort().join()!==keys.slice().sort().join()||exp.length!==2)fail('factor',lv,t+' opts '+vals+' keys '+keys+' expected '+exp)}
   // miss
   {const q=F.miss.gen(lv),t=strip(q.html).split('Which digit')[0].replace(/One digit is hidden by a \?\./,'').trim(),tok=t.split(/\s+/);n++;
    const parts=[[]];const ops=[];tok.forEach(x=>{if(x==='+'||x==='−'||x==='×'){ops.push(x);parts.push([])}else if(x==='='){ops.push('=');parts.push([])}else parts[parts.length-1].push(x)});
    const nums=parts.map(p=>p.join('').replace('?',q.ans));const a=+nums[0],bb=+nums[1],c=+nums[2],op=ops[0];
    const val=op==='+'?a+bb:op==='×'?a*bb:a-bb;if(val!==c)fail('miss',lv,t+' ans '+q.ans)
    // uniqueness: no other digit works
    let works=0;for(let dd=0;dd<10;dd++){const nn=parts.map(p=>+p.join('').replace('?',dd));const v2=op==='+'?nn[0]+nn[1]:op==='×'?nn[0]*nn[1]:nn[0]-nn[1];if(v2===nn[2])works++}if(works!==1)fail('miss',lv,t+' ambiguous ('+works+' digits work)')}
   // perim
   {const q=F.perim.gen(lv),t=strip(q.html);n++;let m,exp;
    if(m=t.match(/(\d+) m long and (\d+) m wide\. What is its perimeter/))exp=2*(+m[1]+ +m[2]);
    else if(m=t.match(/(\d+) m long and (\d+) m wide\. What is its area/))exp=+m[1]* +m[2];
    else if(m=t.match(/square has a perimeter of (\d+) cm/))exp=+m[1]/4;
    else if(m=t.match(/perimeter of (\d+) cm\. One side is (\d+) cm long/))exp=+m[1]/2- +m[2];
    else if(m=t.match(/area of (\d+) square cm\. It is (\d+) cm long/))exp=2*(+m[1]/+m[2]+ +m[2]);
    else exp='?unparsed';
    if(String(exp)!==q.ans)fail('perim',lv,t.slice(0,70)+' key '+q.ans+' expected '+exp)}
  }
  return {bad:[...new Set(bad)],n}});
 console.log('checked',r.n,'questions; wrong keys:',r.bad.length);r.bad.slice(0,20).forEach(x=>console.log(' -',x));console.log('page errors:',errs.length?errs:'none');
 await b.close();process.exit(r.bad.length?1:0)})();
