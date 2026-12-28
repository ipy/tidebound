import test from 'node:test'
import assert from 'node:assert/strict'
import {district} from '../ui/paint.mjs'
import {ATLAS,WIDTH,HEIGHT} from '../ui/atlas.mjs'
import {reef} from '../ui/relief.mjs'
import {PORT_IDS} from '../sim/region/data.mjs'
import {town,reachAbroad} from '../ui/town.mjs'

await reachAbroad()

test('painted trees keep the proportions of their painting and every pick target',()=>{
  const norm=Math.hypot(24,52),length=Math.hypot(24,43,52)
  for(const kind of ['olive','cypress','broadleaf','fir']) {
    const [left,top,w,h]=ATLAS[kind],width=4,batches=district([12,27].map(cell=>({kind,width,x:cell,y:0,z:0,cell})))
    assert.deepEqual([...new Set(batches.flatMap(b=>b.cells))],[12,27])
    for(const {xyz,uv,cells} of batches) {
      const side=[],high=[]
      for(let i=0;i<xyz.length/3;i++) { const x=xyz[i*3]-cells[Math.floor(i/3)],z=xyz[i*3+2]; side.push((52*x-24*z)/norm); high.push((xyz[i*3+1]*norm+(24*x+52*z)*-43/norm)/length); assert.ok(uv[i*2]>=left/WIDTH-1e-6&&uv[i*2]<=(left+w)/WIDTH+1e-6); assert.ok(1-uv[i*2+1]>=top/HEIGHT-1e-6&&1-uv[i*2+1]<=(top+h)/HEIGHT+1e-6) }
      const wide=Math.max(...side)-Math.min(...side),tall=Math.max(...high)-Math.min(...high)
      assert.ok(Math.abs(wide/tall/(w/h)-1)<.02,`${kind} ${wide/tall} against ${w/h}`)
    }
  }
})

test('every reef crosses the full wave range, clears land and has a surf outline',()=>{
  for(const port of PORT_IDS) {
    const anchors=town(port).anchors.filter(a=>a.kind==='rock')
    assert.ok(anchors.length)
    assert.ok(district(anchors).every(b=>b.rock))
    for(const anchor of anchors) {
      let low=Infinity,high=-Infinity,rings=0
      reef(anchor,(...face)=>{
        for(const [,y,z] of face) {
          low=Math.min(low,y); high=Math.max(high,y)
          assert.ok(z>0&&z<12,port)
        }
      },ring=>{
        assert.equal(ring.length,14)
        rings++
      })
      assert.ok(rings && low<-.069 && high>.069,port)
    }
  }
})
