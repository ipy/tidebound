import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step} from '../sim/region/world.mjs'
import {RANKS,HULLS,MATES,OFFICE,PORTS} from '../sim/region/data.mjs'
import {LETTERS,owed,seatStanding} from '../sim/region/letters.mjs'
import {earn} from '../sim/region/renown.mjs'
import {portOf,flagship} from '../sim/region/core.mjs'
import {catalog} from '../ui/text.mjs'

const ok=(w,cmd)=>{ const n=step(w,cmd); assert.equal(n.error,undefined,JSON.stringify(cmd)+' '+n.error); return n }
const risen=rank=>{ const w=start(4); w.rises=[rank]; return w }
test('a rise is a choice, and each rank is asked in turn',()=>{
  let w=start(4); const cash=w.companies.you.cash; earn(w,RANKS[2].at); assert.deepEqual(w.rises,[1,2])
  assert.equal(step(w,{type:'rise',choice:'both'}).error,'input')
  w=ok(w,{type:'rise',choice:'coin'}); assert.equal(w.companies.you.cash,cash+RANKS[1].gift); assert.deepEqual(w.letters,{})
  w=ok(w,{type:'rise',choice:'letter'}); assert.equal(w.companies.you.cash,cash+RANKS[1].gift); assert.deepEqual(w.letters,{work:400}); assert.deepEqual(w.rises,[])
  assert.equal(step(w,{type:'rise',choice:'coin'}).error,'input')
})
test('a letter always pays more than the coin, and only toward its own thing',()=>{
  for(let r=1;r<RANKS.length;r++) { const w=ok(risen(r),{type:'rise',choice:'letter'}),{on,worth}=LETTERS[r]; assert.ok(worth>RANKS[r].gift); for(const kind of ['ship','work','mate','seat','leave']) assert.equal(owed(w,kind,1e6),kind===on?1e6-worth:1e6) }
})
test('a letter is drawn on until it is used up',()=>{
  let w=ok(risen(1),{type:'rise',choice:'letter'}); w.companies.you.cash=5000; const hull=PORTS.zara.sells[0],{price}=HULLS[hull]
  w=ok(w,{type:'buyShip',hull}); assert.equal(w.companies.you.cash,5000-Math.max(0,price-180)); w.letters.ship&&assert.equal(w.letters.ship,180-price)
  w=ok(w,{type:'buyShip',hull}); assert.equal(w.companies.you.cash,5000-(2*price-180)); assert.equal(w.letters.ship,undefined)
  // Two companions, one letter.
  w=ok(risen(3),{type:'rise',choice:'letter'}); w.companies.you.cash=0; flagship(w).port=MATES.ines.home; w=ok(w,{type:'recruit',mate:'ines'}); assert.equal(w.letters.mate,600-MATES.ines.fee)
})
test('what the letter does not cover must still be paid, and nothing is lost by asking',()=>{
  const w=ok(risen(3),{type:'rise',choice:'letter'}); w.letters.mate=10; w.companies.you.cash=5; flagship(w).port=MATES.ines.home
  assert.equal(step(w,{type:'recruit',mate:'ines'}).error,'cash'); assert.equal(w.letters.mate,10)
})
test('a council opens its door sooner to a letter, and pays it out',()=>{
  let w=start(4); assert.equal(seatStanding(w),OFFICE.standing); w.rises=[4]; w=ok(w,{type:'rise',choice:'letter'})
  const p=portOf(w,'zara'); p.standing=20; p.works=[{type:'warehouse',lot:20,done:true,left:0,mats:{},spent:1}]; w.companies.you.cash=0
  w=ok(w,{type:'office'}); assert.equal(w.offices.zara,'even'); assert.equal(w.companies.you.cash,0); assert.equal(seatStanding(w),OFFICE.standing)
})
test('every rise can be read in every language',()=>{
  for(const c of Object.values(catalog)) for(let r=1;r<RANKS.length;r++) { assert.ok(c['rise.letter.'+r]); assert.ok(c['letter.'+LETTERS[r].on].includes('{n}')) }
})
