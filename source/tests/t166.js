const {open,create,sleep}=require('./th.js');
(async()=>{let f=0;const chk=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok',m)};
for(const [d,exp] of [['2026-12-25T12:00:00',false],['2026-12-26T12:00:00',true]]){
const {b,page}=await open({pin:d});await page.waitForFunction(()=>window.EmberIsle);await create(page,'Ember','Ruan');
await page.evaluate(()=>{const S=EmberIsle.state();S.dragon.hatched=true;S.days=['a','b'];S.story={ch:{1:{done:true,doneDays:0},2:{done:true,doneDays:0}},clues:[],seen:true}});
const o=await page.evaluate(()=>EmberIsle.Village.st.stOpens(3));chk(o.open===exp,d+' chapter 3 open='+exp);await b.close()}
process.exit(f?1:0)})();
