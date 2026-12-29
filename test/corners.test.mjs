import test from 'node:test'
import assert from 'node:assert/strict'
import {MATES,MATE_IDS} from '../sim/region/data.mjs'
import {start} from '../sim/region/world.mjs'
import {guestOf} from '../sim/region/core.mjs'
import {catalog} from '../ui/text.mjs'
import {town,reachAbroad} from '../ui/town.mjs'
import {PLACES,lane} from '../ui/streets.mjs'
import {SQUARE} from '../ui/center.mjs'
import {isWoman} from '../ui/corners.mjs'
await reachAbroad()

test('a companion who stays has a corner on the square, out of everybody’s way',()=>{
  for(const id of MATE_IDS) {
    const {role,home,parts}=MATES[id],port=parts[2].at,bare=town(port),t=town(port,{guest:{id,role,home}}),corner=t.terrain.find(m=>m.name==='corner')
    assert.ok(corner,id); assert.ok(!bare.terrain.some(m=>m.name==='corner'))
    corner.geometry.computeBoundingBox(); const {min,max}=corner.geometry.boundingBox
    assert.ok(min.y>.74&&min.y<.8&&max.y<3.5,`${id} stands on the ground, ${min.y} to ${max.y}`)
    assert.ok(min.x>SQUARE.west-.4&&(port==='sakai'?max.x<SQUARE.east+.3:max.x<1.3)&&max.z<SQUARE.near&&min.z>lane(1).z+.2,`${id} keeps the ways free, ${min.x} ${max.x} ${min.z}`)
    // No hall, porch or tower stands in it.
    for(const m of bare.terrain) { const p=m.geometry.attributes.position; for(let i=0;i<p.count;i++) if(p.getY(i)>.95&&p.getY(i)<3) assert.ok(!(p.getX(i)>min.x&&p.getX(i)<max.x&&p.getZ(i)>min.z&&p.getZ(i)<max.z),`${port}: ${m.name} stands in the corner`) }
    for(const [x,z] of Object.values(PLACES).flat()) assert.ok(x<min.x-.2||x>max.x+.2||z<min.z-.2||z>max.z+.2)
    const [one]=t.folk.filter(p=>p.coast); assert.equal(one.role,isWoman(id)?'woman':'merchant'); assert.ok(one.z>lane(1).z+.4)
  }
})
test('only one who chose to stay is met there',()=>{
  const w=start(3); assert.equal(guestOf(w,'lisbon'),null)
  w.tales.ines=['a','a','a']; assert.equal(guestOf(w,'lisbon'),null)
  w.tales.ines=['a','a','b']; assert.equal(guestOf(w,'lisbon'),'ines'); assert.equal(guestOf(w,'seville'),null)
})
test('every last part is told in two beats in each language, and every craft has a name for its corner',()=>{
  for(const c of Object.values(catalog)) for(const id of MATE_IDS) { assert.equal(c[`story.tale.${id}.3`].split('¶').length,2,id); assert.ok(c['corner.'+MATES[id].role]); assert.ok(c[`after.tale.${id}.3b`]) }
})
