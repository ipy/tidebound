import test from 'node:test'
import assert from 'node:assert/strict'
import {town,reachAbroad,building,spotOf} from '../ui/town.mjs'
import {route,walkway,bustleOf,abroad,posture,PLACES,MOST,EDGE} from '../ui/streets.mjs'
import {Vector3} from 'three'
import {crowd,gait} from '../ui/figures.mjs'
import {PORT_IDS} from '../sim/region/data.mjs'
import {randomSource} from '../ui/kit.mjs'
await reachAbroad()

const square=kind=>PLACES[kind].map(([x,z])=>({x,z,y:.79,row:z<-7.5?1:0,square:true}))
test('from every door a way leads to every other door and to the square',()=>{
  for(const port of PORT_IDS) {
    const {doors,shops,flights}=town(port),some=doors.filter((_,i)=>i%5===0)
    for(const a of some) for(const b of [...some,...shops,...Object.keys(PLACES).flatMap(square)]) if(a!==b) {
      const way=route(a,b,flights); assert.ok(way,`${port} row ${a.row} to ${b.row}`)
      assert.ok(way.flat().every(Number.isFinite)); assert.deepEqual(way.at(-1),[b.x,b.y,b.z])
      // Nobody climbs more than a step of the way allows, and nobody jumps.
      for(let i=1;i<way.length;i++) assert.ok(Math.abs(way[i][1]-way[i-1][1])<=1.3)
    }
  }
})
test('a walk is even, without a jump in place or a sudden turn',()=>{
  const {doors,flights}=town('zara'),[a,b]=[doors.find(d=>d.row===3),doors.find(d=>d.row===1)],w=walkway(route(a,b,flights))
  let last=w.at(0)
  for(let s=.02;s<=w.long;s+=.02) { const q=w.at(s); assert.ok(Math.hypot(q.x-last.x,q.z-last.z)<.05); assert.ok(Math.abs(q.y-last.y)<.05); assert.ok(Math.abs(Math.atan2(Math.sin(q.yaw-last.yaw),Math.cos(q.yaw-last.yaw)))<.35); last=q }
})
test('people come out of doors and go in by doors, never in the open',()=>{
  const t=town('zara',{works:[{type:'curing',lot:15,done:true},{type:'sawmill',lot:16,done:true}]}),s=bustleOf(randomSource(5))
  s.settle({...t,steps:t.flights,pop:7200,pulse:'grow'},true)
  const inside=p=>[...t.doors,...t.shops].some(d=>Math.hypot(d.x-p.x,d.z-p.z)<.06)||Math.abs(p.x)>=EDGE-.1
  const where=new Map(),seen=new Set(); let most=0; s.welcome(2,true)
  for(let i=0;i<9000;i++) {
    s.advance(.05,11)
    let out=0
    for(const p of s.people()) {
      const now=posture(p,i*.05),was=where.get(p.id)
      if(now) { out++; seen.add(p.load); assert.ok(Number.isFinite(now.at.x+now.at.yaw)); if(!was) assert.ok(inside(now.at),`appears at ${now.at.x},${now.at.z}`); else assert.ok(Math.hypot(now.at.x-was.x,now.at.z-was.z)<.2,'no jump') }
      else if(was) assert.ok(inside(was),`is gone at ${was.x},${was.z}`)
      where.set(p.id,now?.at??null)
    }
    most=Math.max(most,out)
  }
  assert.ok(most>10&&most<=MOST); for(const load of ['sack','jar','basket']) assert.ok(seen.has(load),load)
})
test('more people are about in a larger town, by day, and where life is good',()=>{
  assert.ok(abroad(20000,12)>abroad(7000,12)&&abroad(7000,12)>abroad(800,12)); assert.ok(abroad(7000,2)<abroad(7000,12)/3); assert.ok(abroad(7000,12,'fall')<abroad(7000,12,'grow')); assert.ok(abroad(9e5,12)<=MOST)
})
test('a house begun is the very house that will stand there',()=>{
  for(const port of ['zara','danzig','quanzhou']) {
    const t=town(port),{cell,x,y,z}=t.homes.find(h=>h.cell!==null),[poles,mesh]=building(port,cell),{min,max}=mesh.geometry.boundingBox??(mesh.geometry.computeBoundingBox(),mesh.geometry.boundingBox)
    assert.ok(Math.abs((min.x+max.x)/2-spotOf(cell).x)<1.5&&max.y>y+2&&min.z<z); assert.ok(mesh.userData.grow.to>=max.y-.4,`${mesh.userData.grow.to} ${max.y}`); assert.ok(poles.geometry.attributes.position.count>0)
  }
})
test('the hem of a gown stays over the feet at every moment of a step',()=>{
  const mesh=crowd([{role:'woman',coast:'west'}],3),at=mesh.geometry.attributes.position,v=new Vector3()
  for(let u=0;u<1;u+=.05) {
    const {swing,...body}=gait(u); mesh.userData.set(0,{x:0,y:0,z:0},{...body,hands:[{swing:.4*swing,bend:.3},{swing:-.4*swing,bend:.3}]})
    let sum=0,n=0
    for(let i=0;i<at.count;i++) if(at.getY(i)<.1&&Math.hypot(at.getX(i),at.getZ(i))>.12) { mesh.applyBoneTransform(i,v.fromBufferAttribute(at,i)); sum+=v.x; n++ }
    assert.ok(n>10&&Math.abs(sum/n)<.06,`${sum/n} at ${u}`)
  }
})
