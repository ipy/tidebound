import test from 'node:test'
import assert from 'node:assert/strict'
import {handle} from '../sim/region/core.mjs'
import {porters,stride,shift,task} from '../ui/porters.mjs'

test('one boot stays on the same stone as the other foot swings through',()=>{
  for(const steps of [6,13,20]) {
    let previous=0
    for(let i=0;i<=steps;i++) for(const fraction of [0,.1,.25,.5,.75,.9,.99999]) {
      const {travel,feet,lift}=stride(steps,i+fraction),stance=1-i%2
      assert.equal(feet[stance]+travel,i)
      assert.equal(lift[stance],0)
      if(fraction>0) assert.ok(lift[1-stance]>0)
      assert.ok(travel>=previous&&travel<=steps)
      previous=travel
    }
    assert.deepEqual(stride(steps,steps+1),{travel:steps,feet:[0,0],lift:[0,0],swing:0})
  }
})

test('a quiet landing does not dispatch workers and a berth advance commissions a finite delivery',()=>{
  const work=shift(),berths=[0,5],hand=work.jobs[0]
  work.observe(berths,40,0)
  work.advance(3)
  assert.equal(hand.pending,0)
  const start=task(0,hand,0)
  handle({hour:40},{id:'zara',berths,moved:0},{owner:'you',free:0},6)
  work.observe(berths,40,0)
  assert.equal(hand.pending,1)
  for(const dt of [-1,NaN,Infinity,0]) work.advance(dt)
  assert.equal(hand.elapsed,0)
  let loaded=false,empty=false,drop
  for(let frame=0;frame<600;frame++) {
    work.observe(berths,40+frame,0)
    work.advance(1/24)
    const pose=task(0,hand,frame/24)
    if(pose.load===1&&pose.x>start.x) {
      loaded=true
      assert.ok(Math.abs(pose.cargoX-pose.x-.335)<1e-6)
    }
    if(loaded&&pose.load===0&&hand.pending) {
      drop??=pose.cargoX
      assert.equal(pose.cargoX,drop)
      if(pose.x<drop-1) empty=true
    }
  }
  assert.ok(loaded&&empty&&hand.delivered)
  assert.equal(hand.pending,0)
  assert.equal(task(0,hand,25).x,start.x)
  assert.equal(task(0,hand,25).stack,true)
})

test('painted crews stay on the quay and retain poses through a rebuild',()=>{
  const work=shift()
  work.observe([2,4,5,200],3,3)
  assert.deepEqual(work.jobs.map(j=>j.pending),[2,2,2,2])
  for(const camp of [true,false]) {
    const [crew,shadow]=porters(null,3,camp,work)
    const poses=crew.geometry.attributes.position
    const uv=crew.geometry.attributes.uv
    assert.ok(uv.array.every(value=>value>=0&&value<=1))
    assert.equal(uv.count,poses.count)
    for(let frame=0;frame<480;frame++) {
      work.advance(1/24)
      crew.userData.pose(frame/24)
      assert.ok(poses.array.every(Number.isFinite))
      for(let j=0;j<poses.count;j++) {
        const x=poses.getX(j),z=poses.getZ(j)
        assert.ok(x<10.25||x>11.95,'clear of the crane')
        assert.ok(z<-.48,'clear of the water and bollards')
      }
      assert.ok(shadow.geometry.attributes.position.array.every(Number.isFinite))
    }
    const [rebuilt]=porters(null,3,camp,work)
    rebuilt.userData.pose(479/24)
    assert.deepEqual(poses.array,rebuilt.geometry.attributes.position.array)
  }
})
