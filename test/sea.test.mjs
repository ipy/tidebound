import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {idle} from '../sim/region/idle.mjs'
import {CHANCE_IDS,PLAIN,chanceHour} from '../sim/region/chance.mjs'
import {earn,landfall,progress} from '../sim/region/renown.mjs'
import {RANKS,GOOD_IDS,HULLS} from '../sim/region/data.mjs'
import {flagship,creditLimit,loadOf,portOf} from '../sim/region/core.mjs'
import {capacity,isSea,maxHull} from '../sim/region/nav.mjs'
import {catalog,speaker} from '../ui/text.mjs'
import {told} from '../ui/panels.mjs'

const atSea=(seed,cash=720)=>{
  const w=start(seed),s=flagship(w)
  s.port=null; s.x-=22; w.companies.you.cash=cash; w.lairs=[]; w.ships=w.ships.filter(o=>o.owner!=='raider')
  return w
}
// Draws until the wanted meeting comes up, as it would in play.
function meet(id,seed,change=()=>{}) {
  for(let i=0;i<400;i++) {
    const w=atSea(seed+i*977); change(w); w.omen=1; w.omens=CHANCE_IDS.filter(o=>o!==id).slice(0,5)
    chanceHour(w)
    if(w.pending?.id===id) return w
  }
  throw Error('never met '+id)
}
test('every meeting comes up, every answer resolves it and every outcome has its words',()=>{
  const outcomes=new Set()
  for(const id of CHANCE_IDS) for(let seed=1;seed<14;seed++) {
    const w=meet(id,seed*31,w=>{ const s=flagship(w); s.cargo.pitch=2; s.basis.pitch=40; w.flow.found.pitch+=2; s.cargo.salt=8; s.basis.salt=60; w.flow.found.salt+=8 })
    assert.equal(step(w,{type:'chance',choice:'constructor'}).error,'input')
    assert.equal(step(w,{type:'sail',to:'ancona'}).error,'pending')
    assert.equal(w.pending.choices.length,2)
    for(const choice of w.pending.choices) {
      const n=step(w,{type:'chance',choice})
      assert.equal(n.error,undefined,id+' '+choice)
      assert.equal(n.pending,null)
      const s=flagship(n),note=n.notes.findLast(o=>o.kind==='fate')
      assert.ok(loadOf(s)<=capacity(s)&&s.hp>0&&s.hp<=maxHull(s)&&s.crew<=HULLS[s.hull].crew)
      assert.ok(n.companies.you.cash>=0&&GOOD_IDS.every(g=>s.cargo[g]>=0&&s.basis[g]>=0))
      outcomes.add(id+'.'+note.result)
      for(const lang of Object.keys(catalog)) assert.doesNotMatch(told(speaker(lang),note),/[{}]|undefined/)
    }
  }
  for(const id of ['drift.haul','castaway.thanks','castaway.talk','fog.clear','fog.scrape','patrol.clean','patrol.seized','race.won','race.lost','leak.wet','leak.dry','bottle.read']) assert.ok(outcomes.has(id),id)
})
test('a captain with no coin, a full hold and a battered hull always has a way out',()=>{
  for(const id of CHANCE_IDS) {
    let w
    try { w=meet(id,5,w=>{ w.companies.you.cash=0; const s=flagship(w); s.cargo.salt=capacity(s); s.hp=6 }) } catch { continue }
    assert.ok(w.pending.choices.some(choice=>!step(w,{type:'chance',choice}).error),id)
    assert.equal(step(w,{type:'chance',choice:PLAIN[id]}).error,undefined,id)
  }
})
test('a mate in charge answers meetings without spending the owner\'s money',()=>{
  const w=meet('race',3),cash=w.companies.you.cash
  const {world}=idle(w,1,'delegated')
  assert.equal(world.pending,null); assert.ok(world.companies.you.cash>=cash-20)
  assert.equal(idle(meet('race',3),5,'guarded').done,0)
})
test('the bottle marks water that can be reached, and sailing there pays once',()=>{
  let w=step(meet('bottle',9),{type:'chance',choice:'read'})
  assert.ok(isSea(...w.cache))
  w.omen=1e9
  const cash=w.companies.you.cash
  w=step(w,{type:'sail',at:w.cache}); assert.equal(w.error,undefined)
  for(let i=0;i<200&&w.cache;i++) advance(w,1)
  assert.equal(w.cache,null)
  assert.ok(w.companies.you.cash>cash+100)
  assert.equal(w.notes.filter(n=>n.result==='found').length,1)
})
test('renown lifts a rank once, pays its gift and never takes a rank back',()=>{
  const w=start(2),cash=w.companies.you.cash,credit=creditLimit(w),welcome=portOf(w,'zara').standing
  earn(w,RANKS[1].at)
  assert.equal(w.rank,1); assert.equal(w.companies.you.cash,cash+RANKS[1].gift)
  assert.ok(creditLimit(w)>credit&&portOf(w,'zara').standing>welcome)
  earn(w,-500); assert.equal(w.rank,1); assert.equal(w.fame,0); assert.equal(progress(w),0)
  earn(w,1e5); assert.equal(w.rank,RANKS.length-1); assert.equal(progress(w),1)
  const fame=w.fame; landfall(w,'zara',false); assert.equal(w.fame,fame); landfall(w,'goa',true); assert.equal(w.fame,fame+12)
})
