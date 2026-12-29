// The companies of a landing: cast men who march without sliding and never outgrow their budget.
import test from 'node:test'
import assert from 'node:assert/strict'
import {ranks,march,MARCH,SIZE} from '../ui/ranks.mjs'
import {joints} from '../ui/figures.mjs'

test('a foot on the ground stays where it is while the man moves on',()=>{
  for(let u=.02;u<.44;u+=.04) {
    const at=v=>joints(march(v,'pike')).limbs[0].ankle[0]*SIZE+v*MARCH
    assert.ok(Math.abs(at(u+.04)-at(u))<.012,`slides ${at(u+.04)-at(u)} at ${u}`)
  }
})
test('the free arm swings with the leg of the other side',()=>{
  const {limbs:[right,left]}=joints(march(0,'pike'))
  assert.ok(right.ankle[0]>left.ankle[0]+.2,'right foot leads'); assert.ok(left.hand[0]>left.shoulder[0]+.1,'left hand leads')
})
test('two companies are cast whole, in budget and drawn as they are placed',()=>{
  const r=ranks([{coast:'west',livery:[0xb52a20,0xf0d9a2]},{coast:'levant',livery:[0x24506e,0xd9dcd4]}])
  r.begin(); for(let i=0;i<14;i++) r.add(0,i,i*.5,0,0,0,i/14); r.add(1,0,3,0,3,1,null); r.end(0)
  const men=r.group.children.filter(m=>m.name==='people')
  assert.equal(men.reduce((n,m)=>n+m.count,0),15); assert.equal(r.group.children.find(m=>m.name==='shadows').count,15)
  for(const m of men) {
    const p=m.geometry.attributes.position; assert.ok(p.array.every(Number.isFinite)); assert.ok(p.count/3<=760,`${p.count/3} triangles`)
    m.geometry.computeBoundingBox(); assert.ok(m.geometry.boundingBox.min.y>-.05,'stands on the ground')
  }
  r.drop()
})
