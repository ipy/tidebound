import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {RIVALS,COMPANIES} from '../sim/region/data.mjs'
import {portOf,flagship,leads,quote,part} from '../sim/region/core.mjs'
import {plansFor,ownChoice,skillOf,ANSWER} from '../sim/region/plans.mjs'

const calm=w=>{ w.ships=w.ships.filter(s=>s.owner!=='raider'); w.omen=1e9; w.wars=[]; return w }
const drift=(w,hours)=>{ for(let left=hours;left>0;) { if(w.pending) w.pending=null; left-=advance(w,left)||1 } return w }
const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)+n.error); return n }
const refused=(w,c,code)=>{ const before=JSON.stringify(w); assert.equal(step(w,c).error,code); assert.equal(JSON.stringify(w),before) }

test('harder houses usually earn more from the same start and are given nothing',()=>{
  const run=level=>{
    const earned=RIVALS.map(()=>0),first=[]
    for(const seed of [1,2,3]) {
      const w=start(seed); w.rivalry=level; first.push(RIVALS.map(id=>[w.companies[id].cash,w.ships.filter(s=>s.owner===id).length]))
      drift(w,24*120); RIVALS.forEach((id,i)=>{ earned[i]+=w.companies[id].earned })
    }
    return {first,earned}
  }
  const low=run(0),high=run(3); assert.deepEqual(low.first,high.first)
  // One rich house must not decide this, so ratios are averaged, not sums.
  const typical=Math.exp(RIVALS.reduce((n,_,i)=>n+Math.log(high.earned[i]/low.earned[i]),0)/RIVALS.length)
  assert.ok(typical>1.1,'typical house earns '+typical.toFixed(2)+' times as much')
  const w=start(1); refused(w,{type:'rivalry',level:4},'input'); assert.equal(skillOf(ok(w,{type:'rivalry',level:3}),'esposito'),3)
})
test('a courted port sees more of that house',()=>{
  const landed=port=>[1,2,3].reduce((n,seed)=>{
    const w=calm(start(seed)); let sum=0
    for(let i=0;i<90;i++) { for(const id of RIVALS) w.plans[id]={name:'steady',kind:'steady',port:null,by:'house',since:w.hour}
      if(port) w.plans.marojevic={name:'court.'+port,kind:'court',port,by:'house',since:w.hour}
      const before=portOf(w,'ancona').brought.marojevic||0; drift(w,24); sum+=Math.max(0,(portOf(w,'ancona').brought.marojevic||0)-before) }
    return n+sum
  },0)
  const plain=landed(null),courted=landed('ancona'); assert.ok(courted>plain*1.1,`${plain} to ${courted}`)
})
test('a house plans from its own reports and state',()=>{
  const w=calm(start(4)); w.companies.marojevic.cash=500
  const plan=ownChoice(w,'marojevic'); assert.match(plan,/^court\./)
  for(const p of w.ports) for(const g in p.stock) p.stock[g]=Math.round(p.stock[g]/9)
  assert.equal(ownChoice(w,'marojevic'),plan)
  assert.ok(!plansFor(w,'bellaver').includes('court.hirado'))
  w.companies.marojevic.lost=w.hour; w.hour+=24; assert.equal(ownChoice(w,'marojevic'),'guard')
  w.companies.marojevic.cash=100; assert.equal(ownChoice(w,'marojevic'),'save')
  Object.assign(w.companies.marojevic,{cash:4000,lost:undefined}); assert.equal(ownChoice(w,'marojevic'),'grow')
  Object.assign(w.companies.marojevic,{cash:500}); w.regard.marojevic.n=-60; portOf(w,'bari').brought.you=30
  assert.equal(ownChoice(w,'marojevic'),'court.bari')
})
test('the first supplier pays no dues, gains standing and can lose the place',()=>{
  const w=calm(start(5)),p=portOf(w,'zara'); p.brought={you:60,bellaver:20}
  assert.ok(leads(p,'you')); assert.equal(quote(w,flagship(w),'ancona').dues,0); assert.equal(part(p,'you'),.75)
  p.brought.bellaver=80; assert.ok(quote(w,flagship(w),'ancona').dues>0); p.brought={you:19}; assert.ok(!leads(p,'you'))
  p.brought={you:60}; const before=p.standing; w.hour=24*7-1; w.pending=null; advance(w,1); assert.equal(p.standing,before+.5); assert.equal(p.brought.you,51)
  drift(w,24*7*8); assert.ok(!leads(portOf(w,'zara'),'you'))
})
test('advice from outside names one open plan, once, in time',()=>{
  const w=drift(calm(start(6)),24),{since}=w.plans.lin,cmd={type:'counsel',rival:'lin',plan:'save',since,said:'We wait. <b>'}
  const next=ok(w,cmd); assert.equal(next.plans.lin.by,'model'); assert.equal(next.plans.lin.kind,'save'); assert.equal(next.plans.lin.said,'We wait. b')
  refused(next,cmd,'late'); refused(w,{...cmd,plan:'court.venice'},'authority'); refused(w,{...cmd,plan:'sell every ship'},'authority')
  refused(w,{...cmd,since:since-1},'late'); refused(w,{...cmd,rival:'you'},'input'); refused(w,{...cmd,said:5},'input')
  const old=structuredClone(w); old.hour+=ANSWER+1; refused(old,cmd,'late')
  drift(next,24*31); assert.equal(next.plans.lin.by,'house')
  assert.equal(COMPANIES.lin.skill,2)
})
