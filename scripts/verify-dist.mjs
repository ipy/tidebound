import {district,sheets} from '../dist/ui/paint.mjs'
import assert from 'node:assert/strict'
import {existsSync, readdirSync, readFileSync} from 'node:fs'
import {town} from '../dist/ui/town.mjs'
import {vessel,pier} from '../dist/ui/ship.mjs'
import {PORT_IDS,HULLS,BUILDINGS,LOTS} from '../dist/sim/region/data.mjs'

assert.deepEqual(readdirSync('dist').sort(),['console.html','index.html','sim','ui','vendor'])
assert.ok(existsSync('dist/vendor/THREE-LICENSE.txt'))
// The page must run offline from its own files. A model address is the owner's to add.
for(const file of ['dist/index.html','dist/ui/style.css',...readdirSync('dist/ui').filter(f=>f.endsWith('.mjs')).map(f=>'dist/ui/'+f)]) {
  assert.doesNotMatch(readFileSync(file,'utf8'),/https?:\/\//,file)
}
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
const count=object=>{ let n=0; object.traverse(o=>{ if(o.isMesh) n+=triangles(o) }); return n }
const layouts=new Set()
for (const port of PORT_IDS) {
  const kinds=Object.keys(BUILDINGS).filter(b=>b!=='berth')
  for(const done of [true,false]) for(let at=0;at<kinds.length;at+=LOTS) {
    const works=kinds.slice(at,at+LOTS).map((type,lot)=>({type,lot,done,share:.5}))
    const {terrain,anchors}=town(port,{pop:1800,works})
    const {batches}=district(anchors)
    const names=new Set([...terrain.map(mesh=>mesh.name),...batches.map(b=>b.action)])
    for(const name of ['town','market','log',...works.map(w=>'lot'+w.lot)]) assert.ok(names.has(name),`${port} lacks ${name}`)
    for(const {uv,xyz,rgb,sheet} of batches) {
      assert.ok(existsSync('dist/ui/art/'+sheets[sheet]+'.png'))
      assert.ok(uv.length && uv.length%12===0 && uv.every(n=>n>0&&n<1))
      assert.equal(xyz.length,uv.length*1.5)
      assert.equal(rgb.length,xyz.length)
      assert.ok(xyz.every(Number.isFinite))
      for(let i=0;i<uv.length;i+=12) assert.ok(uv[i+2]>uv[i] && uv[i+5]>uv[i+1])
    }
    if(done&&!at) {
      layouts.add(JSON.stringify(anchors.map(a=>[a.kind,Math.round(a.x),Math.round(a.z)])))
      console.log(port,terrain.reduce((n,m)=>n+count(m),0),'solid triangles and',anchors.length,'painted instances')
    }
  }
}
assert.equal(layouts.size,PORT_IDS.length,'each port has its own layout')
console.log(Object.keys(HULLS).map(h=>`${h} ${count(vessel(h,0xffffff))}`).join(', '),'triangles, pier',count(pier()))
