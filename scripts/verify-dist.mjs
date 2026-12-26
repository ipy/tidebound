import {district,sheets} from '../dist/ui/paint.mjs'
import assert from 'node:assert/strict'
import {existsSync, readdirSync} from 'node:fs'
import {town} from '../dist/ui/town.mjs'
import {ship,pier} from '../dist/ui/ship.mjs'

assert.deepEqual(readdirSync('dist').sort(),['console.html','index.html','sim','ui','vendor'])
assert.ok(existsSync('dist/vendor/THREE-LICENSE.txt'))
const triangles = mesh => {
  const {position,color,normal} = mesh.geometry.attributes
  for(const attr of [position,color,normal]) {
    assert.equal(attr.count,position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  assert.equal(position.count%3,0)
  assert.ok(position.count>0)
  return position.count/3
}
for (const port of ['saltbay','haven','reed']) {
  const {terrain,anchors}=town(port)
  const models=[...terrain,ship(),pier()]
  const {batches}=district(anchors)
  const names=new Set([...models.map(mesh=>mesh.name),...batches.map(b=>b.action)])
  assert.deepEqual(names,new Set(['town','market','log','route','berth']))
  for(const {uv,xyz,rgb,sheet} of batches) {
    assert.ok(existsSync('dist/ui/art/'+sheets[sheet]+'.png'))
    assert.ok(uv.length && uv.length%12===0 && uv.every(n=>n>0&&n<1))
    assert.equal(xyz.length,uv.length*1.5)
    assert.equal(rgb.length,xyz.length)
    assert.ok(xyz.every(Number.isFinite))
    for(let i=0;i<uv.length;i+=12) {
      assert.ok(uv[i+2]>uv[i] && uv[i+5]>uv[i+1])
    }
  }
  console.log(port,models.map(triangles).reduce((a,b)=>a+b),'solid triangles and',anchors.length,'painted instances')
}
