import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step} from '../sim/world.mjs'

const salt = {type:'trade',good:'salt',quantity:8}
const out = {type:'sail',to:'haven',route:'coast'}

test('deterministic four-day trading voyage with rival delivery and auto sale',()=>{
  const initial = start()
  const replay = () => [salt,{type:'auto',enabled:true},out].reduce(step,initial)
  const w = replay()
  assert.deepEqual(w,replay())
  assert.deepEqual(initial,start())
  assert.equal(w.day,4)
  assert.equal(w.delivery.day,4)
  assert.equal(w.player.cargo.salt,0)
  assert.ok(w.player.cash > initial.player.cash)
  assert.equal(w.player.port,'haven')
})

test('arrival rebate applies once, invalid commands are atomic',()=>{
  const w = step(start(),{type:'build'})
  assert.equal(w.player.cash,220)
  for (const c of [{type:'build'},{...salt,quantity:99},{...out,to:'saltbay'},{}]) {
    assert.equal(step(w,c),null)
  }
  const back = step(step(w,out),{...out,to:'saltbay'})
  assert.equal(back.player.cash,220-8-10+2)
})

test('loss, rescue and funded charter with no cash',()=>{
  const w = step(start(),salt)
  w.seed = 1972
  w.player.cash = 4
  const lost = step(w,{...out,route:'outer'})
  assert.ok(lost.rescued)
  assert.equal(lost.player.cash,0)
  assert.equal(lost.player.cargo.salt,0)
  assert.equal(step(lost,salt),null)
  const safe = step(lost,out)
  assert.equal(safe.player.cash,40)
  assert.equal(safe.rescued,false)
  assert.equal(step(safe,{...out,to:'reed'}).player.cash,32)
})

test('stranded empty vessel can work for passage',()=>{
  const w = start()
  w.player.cash = 0
  assert.equal(step(w,out).player.cash,40)
})
