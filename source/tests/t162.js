const {open,create}=require('./th.js');
(async()=>{const {b,page,errs}=await open({});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Merryn');
const res=await page.evaluate(()=>{
 const out={bad:[],n:{}};const bad=m=>{if(out.bad.length<40)out.bad.push(m)};
 const G=EmberIsle.Trial.GEO,F=id=>G.find(f=>f.id===id),OTHER=EmberIsle.Trial.GENG.concat(EmberIsle.Trial.GSCI);
 const txt=h=>h.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
 const CAP={England:'London',Scotland:'Edinburgh',Wales:'Cardiff','Northern Ireland':'Belfast'};
 const CONT={Egypt:'Africa',Kenya:'Africa',Nigeria:'Africa',India:'Asia',China:'Asia',Japan:'Asia',France:'Europe',Spain:'Europe',Italy:'Europe',Canada:'North America',Mexico:'North America','the United States':'North America',Brazil:'South America',Peru:'South America',Argentina:'South America',Australia:'Oceania'};
 const MTN={'Ben Nevis':'Scotland',Snowdon:'Wales','Scafell Pike':'England','Slieve Donard':'Northern Ireland'};
 const RIV={'The River Thames':'London','The River Clyde':'Glasgow','The River Mersey':'Liverpool','The River Tyne':'Newcastle','The River Severn':'Gloucester'};
 const DIRS=['north','east','south','west'],OP={north:'south',south:'north',east:'west',west:'east','north-east':'south-west','south-west':'north-east','north-west':'south-east','south-east':'north-west'};
 for(const f of G){out.n[f.id]=0;for(let lv=1;lv<=4;lv++)for(let k=0;k<60;k++){const q=f.gen(lv);out.n[f.id]++;
  const ok=q.opts.filter(o=>o.ok);const ts=q.opts.map(o=>txt(String(o.t)));
  if(ok.length!==1)bad(f.id+': '+ok.length+' correct');
  if(q.opts.length<3||q.opts.length>5)bad(f.id+': option count '+q.opts.length);
  if(new Set(ts).size!==ts.length)bad(f.id+': duplicate options '+ts.join('|'));
  if(!q.expl||q.expl.length<20)bad(f.id+': no explanation');
  if(q.kind!=='single')bad(f.id+': kind');
  q.opts.filter(o=>!o.ok).forEach(o=>{if(!o.why)bad(f.id+': wrong option has no why')});
  const Q=txt(q.html),A=txt(String(ok[0].t));
  if(f.id==='geocap'){let m=Q.match(/^(.+) is the capital city of which country/);
    if(m){if(CAP[A]!==m[1])bad('cap rev: '+Q+' -> '+A)}else{m=Q.match(/capital city of (.+)\?$/);if(!m||CAP[m[1]]!==A)bad('cap: '+Q+' -> '+A)}}
  if(f.id==='geoland'){let m=Q.match(/^Which mountain is in (.+)\?$/);
    if(m){if(MTN[A]!==m[1])bad('mtn: '+Q+' -> '+A)}else if((m=Q.match(/^(.+) is a mountain\. In which country/))){if(MTN[m[1]]!==A)bad('mtn2: '+Q+' -> '+A)}
    else if((m=Q.match(/^(.+) flows through which city/))){if(RIV[m[1]]!==A)bad('river: '+Q+' -> '+A)}else bad('land unparsed: '+Q)}
  if(f.id==='geocont'){const m=Q.match(/^(.+) is a country\. Which continent/);if(m){if(CONT[m[1]]!==A&&CONT[m[1].replace(/^The/,'the')]!==A)bad('cont: '+Q+' -> '+A)}
    else{const e={'How many continents are there?':'7','Which is the biggest continent?':'Asia','Which continent is the coldest, covered in ice, with penguins?':'Antarctica','Which continent do we live on?':'Europe'};if(e[Q]!==A)bad('cont misc: '+Q+' -> '+A)}}
  if(f.id==='geocomp'){let m=Q.match(/^Which direction is opposite to (.+)\?$/);
    if(m){if(OP[m[1]]!==A)bad('opp: '+Q+' -> '+A);if(ts.includes(m[1]))bad('opp lists the same direction')}
    else if(/^Look at the map/.test(Q)){
      if(!/<svg/.test(q.html))bad('map has no svg');
      // independent read of the picture: house circle is red, other circle is the object; north is up
      const doc=new DOMParser().parseFromString(q.html,'text/html');const cs=[...doc.querySelectorAll('circle')];
      const h=cs.find(c=>c.getAttribute('stroke')==='#d9342b'),o=cs.find(c=>c!==h);
      const dx=+o.getAttribute('cx')-+h.getAttribute('cx'),dy=+o.getAttribute('cy')-+h.getAttribute('cy');
      const want=Math.abs(dx)>Math.abs(dy)?(dx>0?'east':'west'):(dy<0?'north':'south');
      if(want!==A)bad('compass picture says '+want+' but answer '+A);
      if(Math.abs(dx)>1&&Math.abs(dy)>1)bad('compass: not in line')}
    else bad('comp unparsed: '+Q)}
  if(f.id==='geouk'&&/north of England/.test(Q)&&A!=='Scotland')bad('north of England');
  if(f.id==='geosea'&&/east side/.test(Q)&&A!=='The North Sea')bad('east sea');
 }}
 for(const f of OTHER){out.n[f.id]=0;const seenQ=new Set();for(let lv=1;lv<=4;lv++)for(let k=0;k<80;k++){const q=f.gen(lv);out.n[f.id]++;const ok=q.opts.filter(o=>o.ok),ts=q.opts.map(o=>txt(String(o.t)));const Q=txt(q.html);seenQ.add(Q+'|'+ts[q.opts.findIndex(o=>o.ok)]);
   if(ok.length!==1)bad(f.id+': '+ok.length+' correct: '+Q);if(q.opts.length!==4)bad(f.id+': option count '+q.opts.length+' '+Q);if(new Set(ts).size!==ts.length)bad(f.id+': duplicate options '+Q);if(!q.expl||q.expl.length<15)bad(f.id+': no explanation');
   if(!txt(q.expl).toLowerCase().includes(txt(String(ok[0].t)).toLowerCase().replace(/ \(.*$/,'').slice(0,12))&&!/^(sci)/.test(f.id))bad(f.id+': explanation does not state the answer: '+Q)}
  if(seenQ.size<10)bad(f.id+': only '+seenQ.size+' different questions')}
 return out});
console.log(JSON.stringify(res.n));console.log(res.bad.length?res.bad:'0 faults');
await b.close();process.exit(res.bad.length?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
