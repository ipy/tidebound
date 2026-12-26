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

test('build site defaults to west, accepts east, and records one site per port',()=>{
  const initial = start()
  assert.deepEqual(initial.berthSites,{})
  const legacy = step(initial,{type:'build'})
  assert.equal(legacy.player.cash,220)
  assert.deepEqual(legacy.berths,['saltbay'])
  assert.deepEqual(legacy.berthSites,{saltbay:'west'})
  const east = step(initial,{type:'build',site:'east'})
  assert.equal(east.player.cash,220)
  assert.deepEqual(east.berths,['saltbay'])
  assert.deepEqual(east.berthSites,{saltbay:'east'})
  assert.deepEqual(initial,start())
})

test('invalid build sites are rejected without mutation',()=>{
  const w = start()
  for (const site of [null,'north','',0,true,{},['west'],Symbol('west')]) {
    assert.equal(step(w,{type:'build',site}),null)
  }
  assert.deepEqual(w,start())
  const poor = start()
  poor.player.cash = 99
  assert.equal(step(poor,{type:'build',site:'east'}),null)
  assert.equal(step(poor,{type:'build'}),null)
  assert.deepEqual(poor.berthSites,{})
  assert.deepEqual(poor.berths,[])
})

test('duplicate berth purchase does not spend again',()=>{
  const built = step(start(),{type:'build',site:'east'})
  for (const site of ['west','east',undefined]) {
    const again = step(built,site === undefined ? {type:'build'} : {type:'build',site})
    assert.equal(again,null)
  }
  assert.equal(built.player.cash,220)
  assert.deepEqual(built.berths,['saltbay'])
  assert.deepEqual(built.berthSites,{saltbay:'east'})
})

test('built site persists through a return voyage and reset restores empty sites',()=>{
  const initial = start()
  for (const site of ['west','east']) {
    const built = step(initial,{type:'build',site})
    const awayTrip = step(built,out)
    assert.equal(awayTrip.player.port,'haven')
    assert.deepEqual(awayTrip.berthSites,{saltbay:site})
    const back = step(awayTrip,{...out,to:'saltbay'})
    assert.equal(back.player.port,'saltbay')
    assert.deepEqual(back.berthSites,{saltbay:site})
    assert.equal(back.player.cash,built.player.cash-8-10+2)
  }
  assert.deepEqual(start().berthSites,{})
  assert.deepEqual(start().berths,[])
})
