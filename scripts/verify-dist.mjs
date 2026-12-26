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
  const models=[...town(port),ship(),pier()]
  assert.deepEqual(models.map(mesh=>mesh.name),['town','market','log','route','berth'])
  console.log(port,models.map(triangles).reduce((a,b)=>a+b),'triangles across five selectable batches')
}
