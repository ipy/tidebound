import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {idle} from '../sim/region/idle.mjs'
import {CHANCE_IDS,PLAIN,chanceHour,possible} from '../sim/region/chance.mjs'
import {earn,landfall,progress} from '../sim/region/renown.mjs'
import {RANKS,GOOD_IDS,HULLS} from '../sim/region/data.mjs'
import {flagship,creditLimit,loadOf,portOf} from '../sim/region/core.mjs'
import {capacity,isSea,maxHull} from '../sim/region/nav.mjs'
import {project} from '../sim/region/coast.mjs'
import {catalog,speaker} from '../ui/text.mjs'
import {told,words} from '../ui/panels.mjs'

const atSea=(seed,cash=720)=>{
  const w=start(seed),s=flagship(w)
  s.port=null; s.x-=22; w.companies.you.cash=cash; w.lairs=[]; w.ships=w.ships.filter(o=>o.owner!=='raider')
  return w
}
// The water, the day of the voyage and the state of the ship in which each meeting belongs.
const HOME=[43.6,14.6],OCEAN=[30,-40]
const WATERS={drift:{at:HOME},castaway:{at:HOME},fog:{at:[49.8,-3]},fishers:{at:HOME},glow:{at:OCEAN,hour:22},patrol:{at:[43.75,15]},race:{at:HOME},leak:{at:HOME,ship:s=>{ s.hp*=.6 }},
  stowaway:{at:HOME,ship:(s,w)=>{ s.trip={from:'zara',to:'ancona',hour:w.hour-20,sales:0,cost:0,fees:0} }},bottle:{at:HOME},whales:{at:OCEAN},calm:{at:[2,-25]},squall:{at:HOME,day:300},ice:{at:[72,30]},
  rain:{at:OCEAN},gums:{at:OCEAN,ship:(s,w)=>{ s.trip={from:'lisbon',to:null,hour:w.hour-26*24,sales:0,cost:0,fees:0} }},pilgrims:{at:[14,60],ship:s=>{ s.stores=200 }},outrigger:{at:[-3,127]},junk:{at:[25,121]},reef:{at:[18.5,-78]},spout:{at:[34,28],day:220}}
const place=(w,[lat,lon])=>{ const s=flagship(w); s.port=null; [s.x,s.y]=project(lat,lon); return s }
// Lets the wanted meeting be the only news and draws until the hour and the wind suit it.
function meet(id,seed,change=()=>{}) {
  const {at,day=0,hour=14,ship=()=>{}}=WATERS[id]
  for(let i=0;i<60;i++) {
    const w=atSea(seed+i*977); w.hour=day*24+hour+(id==='glow'?0:i*7); ship(place(w,at),w); change(w); w.omen=1
    w.omens=Object.fromEntries(CHANCE_IDS.filter(o=>o!==id).map(o=>[o,{times:1,hour:w.hour}]))
    chanceHour(w)
    if(w.pending?.id===id) return w
  }
  throw Error('never met '+id)
}
test('every meeting comes up, every answer resolves it and every outcome has its words',()=>{
  const outcomes=new Set()
  for(const id of CHANCE_IDS) for(let seed=1;seed<14;seed++) {
    const w=meet(id,seed*31,w=>{ const s=flagship(w); s.cargo.pitch=2; s.basis.pitch=40; w.flow.found.pitch+=2; s.cargo.salt=8; s.basis.salt=60; w.flow.found.salt+=8 })
    for(const lang of Object.keys(catalog)) for(const key of ['text',...w.pending.choices.flatMap(c=>[c,c+'.why'])]) assert.doesNotMatch(speaker(lang)(`met.${id}.${key}`,words(speaker(lang),w.pending)),/[{}]|undefined/)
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
  for(const id of ['drift.haul','castaway.thanks','castaway.talk','fog.clear','fog.scrape','patrol.clean','patrol.seized','race.won','race.lost','leak.wet','leak.dry','bottle.read','whales.amber','whales.follow','squall.torn','squall.clear','ice.struck','ice.clear','reef.silver','reef.lost','spout.broke','spout.struck','outrigger.buy','junk.buy','pilgrims.share','gums.bear','rain.catch']) assert.ok(outcomes.has(id),id)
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
test('renown lifts a rank once, waits for its answer and never takes a rank back',()=>{
  const w=start(2),cash=w.companies.you.cash,credit=creditLimit(w),welcome=portOf(w,'zara').standing
  earn(w,RANKS[1].at)
  assert.equal(w.rank,1); assert.equal(w.companies.you.cash,cash); assert.deepEqual(w.rises,[1])
  assert.ok(creditLimit(w)>credit&&portOf(w,'zara').standing>welcome)
  earn(w,-500); assert.equal(w.rank,1); assert.equal(w.fame,0); assert.equal(progress(w),0)
  earn(w,1e5); assert.equal(w.rank,RANKS.length-1); assert.equal(progress(w),1)
  const fame=w.fame; landfall(w,'zara',false); assert.equal(w.fame,fame); landfall(w,'goa',true); assert.equal(w.fame,fame+12)
})

test('a meeting comes only in its own waters and season',()=>{
  const here=(at,day=0,hour=14,ship=()=>{})=>{ const found=new Set(); for(let i=0;i<40;i++) { const w=start(3+i); w.hour=day*24+hour+i; ship(place(w,at)); possible(w).forEach(id=>found.add(id)) } return found }
  const never=(at,ids,...more)=>{ const found=here(at,...more); for(const id of ids) assert.ok(!found.has(id),id+' at '+at) }
  never(OCEAN,['patrol','fishers','race','castaway','drift','fog','ice','junk','outrigger','pilgrims','reef','spout'])
  never([10,-150],['patrol','fishers','race','castaway','drift','junk','outrigger'])
  never(HOME,['whales','calm','ice','rain','pilgrims','outrigger','junk','reef','leak'],0)
  never(HOME,['squall'],120); never(HOME,['glow'],0,8); never([72,30],['ice','glow'],120)
  never([25,121],['patrol','fishers','race','reef'])
  assert.ok(here([72,30]).has('ice')); assert.ok(here(HOME,300).has('squall'))
})
test('a patrol names a real port nearby and its flag, and never your own',()=>{
  const w=meet('patrol',4); assert.equal(portOf(w,w.pending.port).flag,w.pending.flag)
  const own=atSea(4); place(own,WATERS.patrol.at); for(const p of own.ports) p.flag='you'
  assert.ok(!possible(own).includes('patrol'))
})
test('a year under way never repeats a meeting within four months, nor a third time within eight, and the stowaway comes once',()=>{
  for(const at of [HOME,OCEAN]) {
    const w=atSea(8),met=[]; w.companies.you.cash=5000
    for(let h=0;h<365*24;h++) {
      const s=place(w,at); w.hour++; s.stores=300; s.hp=maxHull(s); s.rig=100; s.trip={from:'zara',to:null,hour:w.hour-40,sales:0,cost:0,fees:0}; w.cache=null
      chanceHour(w)
      if(w.pending) { met.push([w.pending.id,w.hour]); w.pending=null }
    }
    assert.ok(met.length>8&&met.length<120,at+' '+met.length)
    met.forEach(([id,hour],i)=>{ const past=met.slice(0,i).filter(m=>m[0]===id); if(past.length) assert.ok(hour-past.at(-1)[1]>=120*24*past.length,id) })
    assert.ok(met.filter(m=>m[0]==='stowaway').length<=1)
  }
})
test('the card lists what a meeting changed',()=>{
  const n=step(meet('fishers',3),{type:'chance',choice:'buy'}),{changed}=n.notes.findLast(o=>o.kind==='fate')
  assert.deepEqual(changed,[['cash',-70],['good.fish',10]])
  const aid=step(meet('castaway',3),{type:'chance',choice:'leave'}); assert.deepEqual(aid.notes.findLast(o=>o.kind==='fate').changed.filter(c=>c[0]!=='fame'),[])
})
