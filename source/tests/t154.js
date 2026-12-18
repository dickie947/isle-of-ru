const {open,create,sleep}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
 const res=await page.evaluate(()=>{
  const PUZ=EmberIsle.Trial.gen.PUZ,out={bad:[],n:0,counts:{}};
  const bad=(f,lv,m)=>{if(out.bad.length<40)out.bad.push(f+' L'+lv+': '+m)};
  const txt=h=>h.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');
  const perms=(a)=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
  const solveSlots=(q,w)=>{ // try every way to place tiles into slots; return a state that is ok, or null
    const tn=q.ui.init().slot.length,nt=(()=>{const v=q.ui.view(q.ui.init(),false);return (v.match(/data-pz-t=/g)||[]).length})();
    const idx=[...Array(nt).keys()];let found=null,oks=0;
    const rec=(pos,used,cur)=>{if(pos===tn){const s=q.ui.init();s.slot=cur.slice();if(q.ui.ok(s)){oks++;if(!found)found=s}return}
      for(const t of idx){if(used.has(t))continue;used.add(t);cur[pos]=t;rec(pos+1,used,cur);used.delete(t)}};
    rec(0,new Set(),Array(tn).fill(-1));return {found,oks,nt,tn}};
  for(const f of PUZ){if(f.id==='pzpath'||f.id==='pzpics')continue;out.counts[f.id]=0;
   for(let lv=1;lv<=4;lv++)for(let k=0;k<150;k++){
    let q;try{q=f.gen(lv)}catch(e){bad(f.id,lv,'threw '+e.message);continue}
    out.n++;out.counts[f.id]++;
    if(!q.html||!q.expl){bad(f.id,lv,'missing html/expl');continue}
    if(q.kind==='work'){
      if(!q.ui||q.opts){bad(f.id,lv,'work kind needs ui and no options');continue}
      const w0=q.ui.init();if(q.ui.ready(w0)&&f.id!=='pzarr')bad(f.id,lv,'ready before anything placed');
      if(q.ui.ok(w0))bad(f.id,lv,'ok before anything placed');
      if(f.id!=='pzlink'){const r=solveSlots(q);
        if(!r.found){bad(f.id,lv,'no arrangement of the tiles is accepted (unsolvable)');continue}
        const v=q.ui.view(r.found,false),done=Object.assign({},r.found);
        if(!q.ui.ready(r.found))bad(f.id,lv,'solved state not ready');
        if(f.id==='pzdigits'){ // independent: read the filled column sum back out of the page and do the arithmetic
          const wd=+(v.match(/repeat\((\d+),46px\)/)||[])[1];const cells=[...v.matchAll(/<span class="pz-fix">([^<]*)<\/span>|<button[^>]*class="pz-slot[^"]*"[^>]*>([^<]*)<\/button>/g)].map(m=>m[1]!==undefined?m[1]:m[2]);
          // layout: [blank,row0 x wd,op,row1 x wd,'=',row2 x wd]
          const row=(o)=>cells.slice(o,o+wd).join('').replace(/\s/g,'');const r0=row(1),op=cells[1+wd],r1=row(2+wd),r2=row(3+2*wd);
          if(/\D/.test(r0+r1+r2))bad(f.id,lv,'unfilled cell in solved view '+[r0,op,r1,r2]);
          else{const A=+r0,B=+r1,C=+r2,okk=op==='+'?A+B===C:A-B===C;if(!okk)bad(f.id,lv,`solved view is not a true sum: ${A} ${op} ${B} = ${C}`)}}
        if(f.id==='pzmagic'){const S=+(txt(q.html).match(/add up to (\d+)/)||[])[1];const nums=[...v.matchAll(/<span class="pz-fix pz-given">(\d+)<\/span>|<button[^>]*class="pz-slot fill"[^>]*>(\d+)<\/button>/g)].map(m=>+(m[1]||m[2]));
          if(nums.length!==9)bad(f.id,lv,'square has '+nums.length+' cells');else{const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];if(!L.every(l=>l.reduce((s,i)=>s+nums[i],0)===S))bad(f.id,lv,'solved square lines differ from '+S)}
          if(new Set(nums).size!==9)bad(f.id,lv,'repeated numbers')}
        if(f.id==='pzseat'){const names=[...new Set([...v.matchAll(/<b>(\w+)<\/b>/g)].map(m=>m[1]))];const line=[...v.matchAll(/<small>\d<\/small><button[^>]*>(?:<span class="pz-nm">(\w+)<\/span>)?<\/button>/g)].map(m=>m[1]);
          const n=line.length;const clues=[...v.matchAll(/<li>(.*?)<\/li>/g)].map(m=>m[1]);const pos=x=>line.indexOf(x);let allOk=true;
          for(const c of clues){const nm=[...c.matchAll(/<b>(\w+)<\/b>/g)].map(m=>m[1]),X=nm[0],Y=nm[1],t=txt(c);let r;
            if(/is at the front/.test(t))r=pos(X)===0;else if(/is at the back/.test(t))r=pos(X)===n-1;else if(/is not at the front/.test(t))r=pos(X)!==0;else if(/is not at the back/.test(t))r=pos(X)!==n-1;
            else if(/somewhere in front of/.test(t))r=pos(X)<pos(Y);else if(/directly behind/.test(t))r=pos(X)===pos(Y)+1;else if(/next to/.test(t))r=Math.abs(pos(X)-pos(Y))===1;
            else{const o=['first','second','third','fourth','fifth'].findIndex(w=>t.includes('is '+w+' in'));r=o>=0&&pos(X)===o}
            if(!r)allOk=false}
          if(!allOk)bad(f.id,lv,'clues not satisfied by accepted line '+line);
          if(r.oks!==1)bad(f.id,lv,'clues have '+r.oks+' solutions')}
      } else { // pzlink
        const w=q.ui.init(),v0=q.ui.view(w,false);const labels=[...v0.matchAll(/aria-label="([^"]+), count the ([^"]+)"/g)].map(m=>[m[1],m[2]]);
        const cards=[...v0.matchAll(/aria-label="Number (\d+)"/g)].map(m=>+m[1]);
        const T={'triangle':{c:3},'square':{c:4},'pentagon':{c:5},'hexagon':{c:6},'octagon':{c:8},'cube':{v:8,e:12,f:6},'triangular pyramid':{v:4,e:6,f:4},'square pyramid':{v:5,e:8,f:5},'triangular prism':{v:6,e:9,f:5}};
        let good=true;const s=q.ui.init();labels.forEach(([nm,lab],i)=>{const t=T[nm];const key=lab.startsWith('corners')?(t.c!==undefined?'c':'v'):lab==='edges'?'e':'f';const want=t[key];const j=cards.indexOf(want);if(j<0)good=false;else{s.link[i]=j}});
        if(!good)bad(f.id,lv,'a correct number is not on the cards');
        else{if(!q.ui.ok(s))bad(f.id,lv,'correct joins not accepted');const s2=JSON.parse(JSON.stringify(s));if(cards.length>1){const a=s2.link[0];s2.link[0]=s2.link[1];s2.link[1]=a;if(q.ui.ok(s2))bad(f.id,lv,'swapped joins accepted')}}
        if(new Set(cards).size!==cards.length)bad(f.id,lv,'duplicate cards')}
    } else {
      const oks=q.opts.filter(o=>o.ok);if(oks.length!==1)bad(f.id,lv,oks.length+' correct options');
      if(new Set(q.opts.map(o=>o.t)).size!==q.opts.length)bad(f.id,lv,'duplicate option text');
      if(q.opts.length<4)bad(f.id,lv,'only '+q.opts.length+' options');
      const ok=oks[0];
      if(f.id==='pzarr'){const rules=txt(q.ui.view(q.ui.init(),false)).match(/Rules?:(.*?)(?:Clear|$)/);const n=(q.html.match(/\((.*?)\)/)[1].split(', ')).length;const L='ABCDE'.slice(0,n).split('');
        const rt=txt(q.ui.view(q.ui.init(),false));const pr=a=>a.length<2?[a]:a.flatMap((x,i)=>pr(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
        let cnt=0;for(const p of pr(L)){let good=true;const pi=x=>p.indexOf(x);
          for(const m of rt.matchAll(/(\w) cannot stand first/g))if(pi(m[1])===0)good=false;
          for(const m of rt.matchAll(/(\w) must stand somewhere in front of (\w)/g))if(pi(m[1])>pi(m[2]))good=false;
          for(const m of rt.matchAll(/(\w) and (\w) must stand side by side/g))if(Math.abs(pi(m[1])-pi(m[2]))!==1)good=false;
          if(good)cnt++}
        if(String(cnt)!==ok.t)bad(f.id,lv,'independent count '+cnt+' vs answer '+ok.t)}
      if(f.id==='pzcoin'){const t=txt(q.html);const total=+(t.match(/exactly (\d+)p/)||[])[1],coins=[...t.matchAll(/(\d+)p/g)].map(m=>+m[1]).slice(0,-1).filter((v,i,a)=>a.indexOf(v)===i);
        const dp=Array(total+1).fill(0);dp[0]=1;for(const c of coins)for(let a=c;a<=total;a++)dp[a]+=dp[a-c];if(String(dp[total])!==ok.t)bad(f.id,lv,'coins '+coins+' total '+total+' independent '+dp[total]+' vs '+ok.t)}
      if(f.id==='pzsq'){const m=q.diag.match(/A grid of (\d+) by (\d+)/);const c=+m[1],r=+m[2];let cnt=0;if(/rectangles/.test(q.html)){for(let h=1;h<=r;h++)for(let w=1;w<=c;w++)cnt+=(r-h+1)*(c-w+1)}else{for(let s=1;s<=Math.min(c,r);s++)cnt+=(c-s+1)*(r-s+1)}
        if(String(cnt)!==ok.t)bad(f.id,lv,'grid '+c+'x'+r+' independent '+cnt+' vs '+ok.t)}
      if(f.id==='pzbal'){const m=q.expl.match(/(\d+) g\.$/);if(!m||m[1]!==String(ok.v))bad(f.id,lv,'explanation ends '+(m&&m[1])+' but answer '+ok.v)}
    }
   }}
  return out});
 console.log('generated',res.n,JSON.stringify(res.counts));console.log('problems:',res.bad.length);res.bad.forEach(x=>console.log('  ',x));
 console.log('errs',JSON.stringify(errs));await b.close();process.exitCode=res.bad.length?1:0})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
