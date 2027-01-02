const {open,create}=require('./th.js');
(async()=>{const {b,page}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page);
 const data=await page.evaluate(()=>{const out={};for(const f of EmberIsle.Trial.gen.CCF){out[f.id]=[];for(let lv=1;lv<=3;lv++)for(let i=0;i<300;i++){const q=f.gen(lv);out[f.id].push({lv,html:q.html,tabs:q.tabs,opts:q.opts.map(o=>({t:o.t,ok:o.ok,v:o.v})),expl:q.expl})}}return out});
 let bad=0,n=0;const F=(m)=>{bad++;if(bad<12)console.log('FAIL',m)};
 const strip=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'");
 const P=s=>Math.round(parseFloat(s.replace('£',''))*100);
 for(const q of data.ccprice){n++;const okc=q.opts.filter(o=>o.ok);if(okc.length!==1){F('price ok count');continue}
  const prices={};for(const m of q.tabs[0].h.matchAll(/<td>(\w+) of ([a-z ]+)<\/td><td>(£[\d.]+)<\/td>/g))prices[m[2]]=P(m[3]);
  const order=[...q.tabs[1].h.matchAll(/(\d+) (\w+?)s? of ([a-z ]+)(?:<br>|$)/g)].map(m=>({k:+m[1],w:m[3]}));
  const rule=strip(q.tabs[2].h);let sub=0,tot=0;for(const o of order){const p=prices[o.w];sub+=p*o.k;tot+=/third/.test(rule)?p*(o.k-Math.floor(o.k/3)):p*o.k}
  if(/£10.00 or more/.test(rule)&&sub>=1000)tot=sub-100;
  const chg=/change/.test(q.html);let want=tot;if(chg){const note=P(q.html.match(/£[\d.]+/)[0]);want=note-tot}
  const got=P(strip(okc[0].t));if(got!==want)F(`price got ${got} want ${want} ${q.html}`);
  if(q.opts.length<3)F('few opts '+JSON.stringify(q.opts)+q.html);if(new Set(q.opts.map(o=>o.t)).size!==q.opts.length)F('dup opts')}
 for(const q of data.ccmap){n++;const okc=q.opts.filter(o=>o.ok);if(okc.length!==1){F('map ok count');continue}
  const svg=q.tabs[0].h,cols='ABCDEF',lm=[...svg.matchAll(/x="(\d+)" y="(\d+)" text-anchor="middle" font-size="26">(.)<\/text><text[^>]*>([a-z ]+)<\/text>/gu)].map(m=>({c:(+m[1]-56)/64,r:(+m[2]-60)/64,n:m[4]}));
  if(lm.length!==5){F('map landmarks '+lm.length);continue}
  const wrapRef=(c,r)=>cols[c]+(r+1);
  if(/Which landmark/.test(q.html)){const ref=q.html.match(/<b>([A-F]\d)<\/b>/)[1],hit=lm.find(l=>wrapRef(l.c,l.r)===ref);if(!hit||strip(okc[0].t)!==hit.n)F('map landmark q')}
  else{const clue=strip(q.tabs[1].h);let m1=clue.match(/Walk (\d) squares? (\w+)(?: then (\d) squares? (\w+))? from the ([a-z ]+)\./),m2=clue.match(/The chest is (\d) squares? (\w+) of the ([a-z ]+)\./);
   let land,steps=[];if(m1){land=m1[5];steps.push([+m1[1],m1[2]]);if(m1[3])steps.push([+m1[3],m1[4]])}else{land=m2[3];steps.push([+m2[1],m2[2]])}
   const L=lm.find(l=>l.n===land);let c=L.c,r=L.r;for(const [k,d] of steps){if(d==='east')c+=k;if(d==='west')c-=k;if(d==='north')r-=k;if(d==='south')r+=k}
   if(c<0||c>5||r<0||r>4)F('map off grid');else if(lm.some(l=>l.c===c&&l.r===r))F('map on landmark');else if(strip(okc[0].t)!==wrapRef(c,r))F(`map got ${strip(okc[0].t)} want ${wrapRef(c,r)} ${clue}`)}
  if(new Set(q.opts.map(o=>o.t)).size!==q.opts.length)F('map dup opts')}
 const H=s=>{const m=s.match(/^(\d+) (am|pm)$/);return (+m[1]%12)+(m[2]==='pm'?12:0)};
 for(const q of data.ccdiary){n++;const okc=q.opts.filter(o=>o.ok);if(okc.length!==1){F('diary ok count');continue}
  const rows=[...q.tabs[1].h.matchAll(/<td>(\w+day)<\/td><td>([\d]+ [ap]m)<\/td><td>([\d]+ [ap]m)<\/td>/g)].map(m=>({d:m[1],s:H(m[2]),e:H(m[3])}));
  const need=q.tabs[0].h.match(/between (\d+ [ap]m) and (\d+ [ap]m)/);const a=H(need[1]),z=H(need[2]);
  if(/how many hours/i.test(q.html)){const d=q.html.match(/on (\w+day)\?/)[1],r=rows.find(x=>x.d===d);if(parseInt(strip(okc[0].t))!==r.e-r.s)F('diary hours')}
  else{const fit=rows.filter(r=>r.s<=a&&r.e>=z).map(r=>r.d);if(fit.length!==1||strip(okc[0].t)!==fit[0])F('diary fit '+fit+' got '+strip(okc[0].t))}}
 for(const q of data.ccsrc){n++;if(q.opts.filter(o=>o.ok).length!==1)F('src ok count');if(q.tabs.length!==2)F('src tabs')}
 console.log(bad?'FAILS '+bad:'ALL OK',n,'questions checked');await b.close()})();
