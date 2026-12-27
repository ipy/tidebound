import test from 'node:test'
import assert from 'node:assert/strict'
import {district} from '../ui/paint.mjs'
import {ATLAS,WIDTH,HEIGHT} from '../ui/atlas.mjs'
import {regional,regionWidth,regionHeight} from '../ui/minnan.mjs'
import {contacts,reef} from '../ui/relief.mjs'
import {PORT_IDS} from '../sim/region/data.mjs'
import {town,reachAbroad} from '../ui/town.mjs'

await reachAbroad()

test('solid surfaces preserve the painted orthographic projection and every pick target',()=>{
  const norm=Math.hypot(24,52),length=Math.hypot(24,43,52)
  for(const [kind,[left,top,w,h,feet]] of Object.entries({...ATLAS,...regional})) {
    if(!feet&&!contacts[kind]) continue
    const width=4,sw=regional[kind]?regionWidth:WIDTH,sh=regional[kind]?regionHeight:HEIGHT
    const anchors=[12,27].map(cell=>({kind,width,x:cell,y:0,z:0,cell}))
    const [{xyz,uv,cells,lit}]=district(anchors,sw,sh).batches
    assert.ok(lit,kind)
    assert.deepEqual([...new Set(cells)],[12,27])
    const depth=[]
    for(let i=0;i<xyz.length/3;i++) {
      const x=xyz[i*3]-cells[Math.floor(i/3)],y=xyz[i*3+1]-.033,z=xyz[i*3+2]
      const side=(52*x-24*z)/norm,away=-(24*x+52*z)/norm
      const up=(y*norm+away*43)/length
      depth.push(away)
      assert.ok(Math.abs(side-width*((uv[i*2]*sw-left)/w-.5))<1e-6,kind)
      assert.ok(Math.abs(up-width*(top+h-(1-uv[i*2+1])*sh)/w)<1e-6,kind)
    }
    assert.ok(Math.max(...depth)-Math.min(...depth)>.25,kind)
  }
})

test('every reef crosses the full wave range, clears land and has a surf outline',()=>{
  for(const port of PORT_IDS) {
    const anchors=town(port).anchors.filter(a=>a.kind==='rock')
    assert.ok(anchors.length)
    assert.equal(district(anchors).shadows.length,0)
    for(const anchor of anchors) {
      let low=Infinity,high=-Infinity,rings=0
      reef(anchor,(...face)=>{
        for(const [,y,z] of face) {
          low=Math.min(low,y); high=Math.max(high,y)
          assert.ok(z>0&&z<12,port)
        }
      },ring=>{
        assert.equal(ring.length,8)
        rings++
      })
      assert.ok(rings && low<-.069 && high>.069,port)
    }
  }
})
