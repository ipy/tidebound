import test from 'node:test'
import assert from 'node:assert/strict'
import {InstancedMesh,Matrix4} from 'three'
import {kit,lightPositions} from '../ui/kit.mjs'
import {sculptor} from '../ui/sculpt.mjs'
import {town,reachAbroad} from '../ui/town.mjs'

test('a halo follows the lit opening through each instance transform',()=>{
  const s=sculptor(kit())
  for(const x of [0,2]) s.opening([0,0,0],[1,0,0],{x,y:0,w:1,h:2,face:'portal',lit:x===0},0xffffff,'wash')
  const mesh=new InstancedMesh(s.geometry(),undefined,2)
  mesh.setMatrixAt(0,new Matrix4())
  mesh.setMatrixAt(1,new Matrix4().makeScale(1,1.5,1).setPosition(4,2,3))
  assert.deepEqual(lightPositions([mesh]),[.5,1,.03,4.5,3.5,3.03])
})

test('the church illuminates its own openings without lighting an empty square abroad',async()=>{
  await reachAbroad()
  const civic=port=>lightPositions(town(port).terrain.filter(m=>m.name==='log'))
  assert.ok(civic('venice').length>0)
  assert.deepEqual(civic('quanzhou'),[])
})
