const {open,create,sleep}=require('./th.js');
(async()=>{const h=await open({viewport:{width:768,height:1024}});const pg=h.page;await pg.waitForFunction(()=>window.EmberIsle);await create(pg);
 await pg.evaluate(()=>{EmberIsle.state().tm={days:['a','b','c']};EmberIsle.act('gtab',{k:'progress'})});await sleep(500);
 await pg.evaluate(()=>{const e=[...document.querySelectorAll('h3')].find(x=>x.textContent==='Timed practice');e&&e.scrollIntoView()});await sleep(300);
 await pg.screenshot({path:'pshots/tm_gu.png'});await h.b.close()})();
