// Days worth sailing for: twelve ports with one day of their own. Contract: docs/stories.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step} from '../sim/region/world.mjs'
import {scenes} from '../sim/region/story.mjs'
import {DAYS,DAY_PORTS,isDay,untilDay,dayHour,nextDay} from '../sim/region/days.mjs'
import {PORTS,GOOD_IDS} from '../sim/region/data.mjs'
import {flagship,portOf} from '../sim/region/core.mjs'
import {catalog} from '../ui/text.mjs'
import {backdrop} from '../ui/faces.mjs'

const date=h=>new Date(Date.UTC(1550,2,1,h))
const on=port=>{ const w=start(4); w.omen=1e9; w.hour=dayHour(port,w.hour); flagship(w).port=port; w.landed[port]=1; w.companies.you.cash=1000; return w }
const heard=(w,port)=>scenes(w).find(s=>s.id==='day.'+port)
test('each day falls on its date and lasts eleven days, this year or next',()=>{
  for(const port of DAY_PORTS) {
    const h=dayHour(port,0),at=date(h); assert.ok(PORTS[port]); assert.deepEqual([at.getUTCMonth()+1,at.getUTCDate()],DAYS[port].on); assert.ok(h<366*24)
    const open=[...Array(365).keys()].filter(d=>isDay(port,d*24)); assert.equal(open.length,11,port)
    assert.equal(untilDay(port,h),0); assert.ok(untilDay(port,h+6*24)>340)
  }
})
test('a captain takes part once, in person, and only on the day',()=>{
  for(const port of DAY_PORTS) for(const way of ['a','b']) {
    const w=on(port),deal=DAYS[port].ways[way],ship=flagship(w); for(const [g,n] of Object.entries(deal.goods??{})) ship.cargo[g]=n
    const fame=w.fame,standing=portOf(w,port).standing,cash=w.companies.you.cash
    assert.ok(heard(w,port)); const n=step(w,{type:'story',choice:`day.${port}.${way}`}); assert.equal(n.error,undefined,port+way+n.error)
    assert.equal(heard(n,port),undefined,'once'); assert.equal(n.fame,fame+(deal.fame??0)); assert.equal(n.companies.you.cash,cash+(deal.pay??0)-(deal.cost??0))
    assert.equal(Math.round(portOf(n,port).standing-standing),deal.stand??0); if(deal.stores) assert.ok(flagship(n).stores>=ship.stores)
    for(const g of GOOD_IDS) assert.equal(flagship(n).cargo[g],ship.cargo[g]-(deal.goods?.[g]??0)+(deal.gives?.[g]??0))
  }
  const late=on('venice'); late.hour+=7*24; assert.equal(heard(late,'venice'),undefined)
})
test('what is asked must be aboard',()=>{ assert.equal(step(on('hormuz'),{type:'story',choice:'day.hormuz.b'}).error,'gift') })
test('the journal names a day that can be reached, in a port already heard of',()=>{
  const w=start(4); w.hour=dayHour('venice',0)-30*24; w.reports.you.venice??={hour:0}; for(const id of DAY_PORTS) if(id!=='venice') w.kept[id]='a'
  assert.equal(nextDay(w,()=>200),'venice'); assert.equal(nextDay(w,()=>9000),null); w.kept.venice='a'; assert.equal(nextDay(w,()=>200),null)
})
test('every day is told in two beats in each language, with its painting',()=>{
  for(const port of DAY_PORTS) { assert.ok(backdrop('day.'+port)); for(const c of Object.values(catalog)) { assert.equal(c['story.day.'+port].split('¶').length,2); for(const key of ['day.'+port,...['a','b'].flatMap(x=>[`do.day.${port}.${x}`,`after.day.${port}.${x}`])]) assert.ok(c[key],key) } }
})
test('a day of the port speaks before anything that can wait',()=>{
  const w=start(5); w.hour=dayHour('venice',0); flagship(w).port='venice'
  const heard=scenes(w); assert.equal(heard[0].id,'day.venice'); assert.ok(heard.length>1)
})
