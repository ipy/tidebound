import test from 'node:test'
import assert from 'node:assert/strict'
import {handle} from '../sim/region/core.mjs'
import {start} from '../sim/region/world.mjs'
import {act,LANES,load,porters,shift,stockBook,stride} from '../ui/porters.mjs'
import {joints,world} from '../ui/figures.mjs'

const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
// Plays one hand for a while and hands every frame to the visitor.
function play(visit,{job=0,loads=2,seconds=80,dt=1/30}={}) {
  const work=shift(),hand=work.jobs[job]
  hand.pending=loads
  for(let t=0;t<seconds;t+=dt) { const now=act(hand,t,job); visit(now,joints(now.pose),hand,t); work.advance(dt) }
  return hand
}

test('one boot stays on the same stone while the other swings through',()=>{
  for(const steps of [6,13,20]) {
    let previous=0
    for(let i=0;i<=steps;i++) for(const fraction of [0,.1,.25,.5,.75,.9,.99999]) {
      const {travel,feet,lift}=stride(steps,i+fraction),stance=1-i%2
      assert.ok(Math.abs(feet[stance]+travel-i)<1e-9)
      assert.ok(lift[stance]<=.05)
      if(fraction>.05) assert.ok(lift[1-stance]>0)
      assert.ok(travel>=previous-1e-9&&travel<=steps)
      previous=travel
    }
    assert.deepEqual(stride(steps,steps+1).feet,[0,0])
  }
})

test('each arm swings with the opposite leg',()=>{
  let empty=0,loaded=0
  play((now,{limbs:[r,l]})=>{
    if(now.part!=='walk'||Math.abs(now.swing)<.35) return
    const left=l.ankle[0]-r.ankle[0],arms=[r,l].map(v=>v.hand[0]-v.shoulder[0])
    assert.ok(Math.abs(left)>.05)
    if(now.loaded) loaded++
    else { empty++; assert.ok(Math.sign(arms[0]-arms[1])===Math.sign(left),'the right hand goes with the left foot') }
    if(now.loaded) { const free=l.hand[0]-l.elbow[0]; assert.ok(Number.isFinite(free)) }
  })
  assert.ok(empty>50&&loaded>50)
})

test('a hand stands upright with nothing to carry, and nearly so with a sack on the shoulder',()=>{
  const lean=body=>Math.atan2(body.neck[0]-body.waist[0],body.neck[1]-body.waist[1])
  let seen=0
  play((now,body)=>{
    if(now.part==='take'||now.part==='lay') return
    seen++
    assert.ok(Math.abs(lean(body))<(now.loaded?.12:.08),`${now.part} leans ${lean(body)}`)
    assert.ok(now.pose.nod<.1)
  })
  assert.ok(seen>300)
})

test('six sacks stay in the scene and none of them ever jumps',()=>{
  for(const job of LANES.keys()) {
    let before=null,moved=0
    const dt=1/60
    const hand=play((now,body,hand)=>{
      const sacks=load(hand,now)
      assert.equal(sacks.filter(Boolean).length,6)
      if(before) sacks.forEach((s,i)=>{ const d=gap([s.x,s.y,s.z],[before[i].x,before[i].y,before[i].z]); if(d>1e-6) moved++; assert.ok(d<.09,`a sack jumped ${d} during ${now.part}`) })
      before=sacks
    },{job,dt})
    assert.equal(hand.pending,0)
    assert.deepEqual([...hand.cart,...hand.pallet].sort(),[0,1,2,3,4,5])
    assert.ok(moved>200)
  }
})

test('a sack moves only while hands or a shoulder hold it',()=>{
  let held=0
  play((now,body)=>{
    if(!now.sack) return
    held++
    const [r,l]=body.limbs,near=Math.min(gap(r.hand,now.sack.p),gap(l.hand,now.sack.p),gap(r.shoulder,now.sack.p))
    assert.ok(near<.32,`${near} from the sack during ${now.part}`)
  })
  assert.ok(held>200)
})

test('piles run both ways, so that work never runs out of sacks',()=>{
  const work=shift(),hand=work.jobs[0],directions=new Set()
  for(let i=0;i<4000;i++) { if(!hand.pending) hand.pending=2; work.advance(.1); directions.add(hand.from) }
  assert.deepEqual([...directions].sort(),['cart','pallet'])
})

test('a quiet landing calls no one and a berth reservation brings a bounded errand',()=>{
  const work=shift(),berths=[0,5],hand=work.jobs[0]
  work.observe(berths,40,0); work.advance(3)
  assert.equal(hand.pending,0)
  handle({hour:40},{id:'zara',berths,moved:0},{owner:'you',free:0},6)
  work.observe(berths,40,0)
  assert.equal(hand.pending,1)
  for(const dt of [-1,NaN,Infinity,0]) work.advance(dt)
  assert.equal(hand.elapsed,0)
  for(let i=0;i<600;i++) { work.observe(berths,40+i,0); work.advance(1/10) }
  assert.equal(hand.pending,0)
  work.observe([1e6,1e6],41,3)
  assert.ok(work.jobs.every(j=>j.pending<=2))
})

test('a fresh market brings out its goods once a day, even with no berth taken',()=>{
  const w=start(),p=w.ports.find(p=>p.id==='zara'),visit=stockBook(),work=shift(),initial=structuredClone(p),hand=work.jobs[0]
  const observe=()=>work.observe(p.berths,w.hour,0,visit(p.id,w.hour,p.stock))
  assert.ok(p.berths.every(end=>end<=w.hour))
  observe()
  assert.equal(hand.pending,1)
  for(let i=0;i<600;i++) { observe(); work.advance(.1) }
  assert.equal(hand.pending,0)
  assert.deepEqual(p,initial)
  assert.equal(visit('empty',w.hour,{fish:0}),false)
  assert.equal(visit(p.id,24,p.stock),false)
  p.stock.fish++; p.stock.salt--
  assert.equal(visit(p.id,48,p.stock),true)
  assert.equal(visit(p.id,49,p.stock),false)
})

test('crews keep to the paving, clear of the crane, and keep their place through a rebuild',()=>{
  for(const job of LANES.keys()) play((now,body)=>{
    for(const v of [...body.limbs.flatMap(l=>[l.hand,l.ankle]),body.neck,...now.sack?[now.sack.p]:[]]) {
      const [x,,z]=world({...now.at,y:0},v)
      assert.ok(z<-.45&&z>-2.2,`z ${z}`)
      assert.ok(x<10.1,`x ${x}`)
    }
  },{job,dt:1/12})
  const work=shift(); work.jobs[0].pending=1; work.advance(4)
  const at=()=>{ const crew=porters('west',0,.77,work); crew.pose(4); const m=crew.meshes.find(m=>m.isInstancedMesh).instanceMatrix.array.slice(); for(const v of crew.meshes) v.geometry.dispose(); return m }
  assert.deepEqual(at(),at())
})
