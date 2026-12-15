const {open,create,sleep}=require('./th.js');
const SCAN=()=>{const lum=c=>{let m=c.match(/[\d.]+/g).map(Number);if(/^color\(/.test(c))m=m.map((v,i)=>i<3?v*255:v);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return {l:.2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]),a:m.length>3?m[3]:1}};
 const bgOf=el=>{for(let e=el;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;const L=lum(c);if(L.a>.6)return L.l}return null};
 const bad=[];document.querySelectorAll('body *').forEach(el=>{if(!el.offsetParent&&getComputedStyle(el).position!=='fixed')return;
  const t=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');if(!t)return;
  const cs=getComputedStyle(el);if(cs.visibility==='hidden'||+cs.opacity===0)return;const fg=lum(cs.color);const bg=bgOf(el);if(bg===null)return;
  const hi=Math.max(fg.l,bg)+.05,lo=Math.min(fg.l,bg)+.05,r=hi/lo;if(r<3.2)bad.push([r.toFixed(2),t.slice(0,40),el.className||el.tagName])});return bad.slice(0,12)};
(async()=>{for(const scheme of ['dark','light']){
 const h=await open({viewport:{width:1024,height:768},pin:'2026-12-15T12:00:00'});const pg=h.page;await pg.emulateMedia({colorScheme:scheme});await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{const S=EmberIsle.state();S.day.trained=true;S.settings.stretch=true});
 const all=[];
 await pg.evaluate(()=>EmberIsle.Trial.start());await sleep(400);all.push(['intro',await pg.evaluate(SCAN)]);await pg.click('[data-th="begin"]');await sleep(300);
 for(let k=0;k<8;k++){
  all.push(['q'+k,await pg.evaluate(SCAN)]);
  const q=await pg.evaluate(()=>{const T=EmberIsle.Trial._t();return {fam:T.q.fam,ok:T.q.opts.map((o,i)=>o.ok?i:-1).filter(i=>i>=0)}});
  for(const i of q.ok)await pg.click(`[data-th="opt"][data-i="${i}"]`);
  await pg.click('[data-th="check"]');await sleep(250);all.push(['fb'+k+' '+q.fam,await pg.evaluate(SCAN)]);
  if(k===0)await pg.screenshot({path:'pshots/en_'+scheme+'.png'});
  await pg.click('[data-th="next"]');await sleep(250)}
 // more screens: stretch question, yard editor, grown-ups, town book
 const more=async(n,fn)=>{try{await pg.evaluate(fn);await sleep(500);all.push([n,await pg.evaluate(SCAN)])}catch(e){all.push([n,['ERR '+e.message.slice(0,60)]])}};
 // fraction stretch
 await pg.evaluate(()=>{EmberIsle.Stretch.open(4,'set')});await sleep(300);
 for(const t of ['fread','feq','fadd','fdiff']){await pg.evaluate(t=>{const x=EmberIsle.Stretch._x();x.queue[x.cur]=EmberIsle.Stretch.make(t);EmberIsle.Stretch._render&&EmberIsle.Stretch._render()},t);}
 all.push(['stretch',await pg.evaluate(SCAN)]);
 await more('grownups',()=>{EmberIsle.act('gtab',{k:'progress'})});
 await pg.evaluate(()=>{document.querySelectorAll('.sheet [data-th="close"],[data-sx="close"]').forEach(b=>b.click())});
 await more('yard',()=>{EmberIsle.Village.travelTo('yard')});
 console.log(scheme.toUpperCase());for(const [n,r] of all)if(r.length)console.log(' ',n,JSON.stringify(r));
 await h.b.close()}})();
