import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../ui/text.mjs'
import {town,reachAbroad,spotOf,nameOf,TOWERS} from '../ui/town.mjs'
import {SQUARE,quarter} from '../ui/center.mjs'
import {CELLS,OPENING,RESERVED} from '../sim/region/ground.mjs'
import {PORT_IDS} from '../sim/region/data.mjs'
await reachAbroad()
const crowd=Array(20).fill(-1),plots=[...Array(CELLS).keys()].filter(i=>!RESERVED.has(i)).map(i=>({i,...spotOf(i)}))
// The middle of every face of the town's own solids.
function* faces(port) {
  for(const m of town(port,{houses:crowd,steps:[]}).terrain) if(['log','market'].includes(m.name)) {
    const {array:a,count}=m.geometry.attributes.position
    for(let i=0;i<count*3;i+=9) yield [m.name,(a[i]+a[i+3]+a[i+6])/3,(a[i+1]+a[i+4]+a[i+7])/3,(a[i+2]+a[i+5]+a[i+8])/3]
  }
}
test('every town keeps to its middle, and everything that stands there has a name',()=>{
  const words=catalog.en,used=new Set()
  for(const port of PORT_IDS) {
    const found=new Set(TOWERS.has(port)?['head']:[])
    for(const [mesh,x,y,z] of faces(port)) {
      const part=quarter(mesh,x,y,z)
      if(part) found.add(part)
      if(y<1.1||z>-1.9) continue
      const on=plots.find(p=>Math.abs(x-p.x)<2.4&&Math.abs(z-p.z)<2.1&&y>p.y+.3)
      assert.ok(!on,`${port}: the town's own ${mesh} stands on plot ${on?.i}`)
      if(z<-6.9&&z>-9.3) assert.ok(x>SQUARE.west-.3&&x<15.4,`${port}: something stands in the street at ${x.toFixed(1)}`)
    }
    for(const part of ['yard','head','stores','crane']) assert.ok(found.has(part),port+' has no '+part)
    for(const part of [...found,'square','stall']) {
      const key=nameOf(port,part,OPENING[port].houses)
      assert.ok(key&&words['sight.'+key],`${port} ${part} has no name: ${key}`); used.add('sight.'+key)
    }
  }
  // Nothing in the catalog names a landmark that is not there.
  const spare=Object.keys(words).filter(k=>k.startsWith('sight.')&&!used.has(k)&&!['sight.home','sight.open','sight.rising','sight.founder'].includes(k))
  assert.deepEqual(spare,[])
})
