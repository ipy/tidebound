import test from 'node:test'
import assert from 'node:assert/strict'
import {porters,stride} from '../ui/porters.mjs'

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

test('the whole quay shares one batch and rebuilding preserves its pose',()=>{
  for(const camp of [true,false]) {
    const crew=porters(3,camp)
    assert.ok(crew.isInstancedMesh)
    const poses=crew.instanceMatrix.array
    for(let frame=0;frame<480;frame++) {
      crew.userData.pose(frame/24)
      assert.ok(poses.every(Number.isFinite))
      for(let j=0;j<crew.count;j++) {
        const x=poses[j*16+12],z=poses[j*16+14]
        assert.ok(x<1.85||x>3.6,'clear of the crane')
        assert.ok(z<-.48,'clear of the water and bollards')
      }
    }
    const initial=poses.slice()
    crew.userData.pose(13.7)
    assert.notDeepEqual(initial,poses)
    assert.deepEqual(poses,porters(3,camp,13.7).instanceMatrix.array)
  }
})
