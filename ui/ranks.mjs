// Companies ashore as ranks of real people. See docs/quay-life.md, Soldiers.
// Each man is cast in eight steps of a march and one stand. The scene draws copies of the casts.
import * as T from 'three'
import {kit,surface} from './kit.mjs'
import {sculptor} from './sculpt.mjs'
import {cast} from './figures.mjs'
import {THROW} from './porters.mjs'

const STEPS=8,PACE=.42,MOST=100
export const SIZE=1.12,MARCH=2*PACE*SIZE
const ease=u=>u*u*(3-2*u)
// A foot stays on its stone for half of the round and is carried forward in the other half.
const footing=u=>{ u=(u%1+1)%1; if(u<.5) return {f:PACE*(.5-u*2),up:0,tip:u<.08?.22:0}; const w=u*2-1; return {f:PACE*(ease(w)-.5),up:.085*Math.sin(Math.PI*w),tip:.45*w-.25} }
export function march(u,arm) {
  const feet=[footing(u),footing(u+.5)],wide=Math.abs(feet[0].f-feet[1].f)/2,swing=(feet[1].f-feet[0].f)/PACE
  return {drop:.014+.62*(.64-Math.sqrt(.41-wide*wide)),lean:.05,twist:.05*swing,hips:-.08*swing,feet,hands:[grip(arm),{swing:-.5*swing+.05,bend:.4}]}
}
const grip=arm=>arm==='pike'?[.17,.86,.2]:[.19,.9,.13]
const stand=arm=>({drop:.014,lean:.02,feet:[{f:.05,out:.03},{f:-.05,out:.03}],hands:[grip(arm),{swing:.06,bend:.4}]})
function armed(person,arm,pose,seed) {
  const {geometry:body,body:j}=cast(person,pose,seed),s=sculptor(kit(3)),[x,y,z]=j.limbs[0].hand
  if(arm==='pike') { s.pole([x-.02,y-.8,z],[x+.06,y+1.25,z],.019,0x7a5230,.015,4); s.pole([x+.06,y+1.23,z],[x+.068,y+1.42,z],.034,0xc9cdd0,.004,4) }
  else { s.pole([x+.03,y-.06,z],[x-.24,y+.22,z],.034,0x6b4326,.022,5); s.pole([x-.2,y+.19,z],[x-.72,y+.76,z],.019,0x595c60,.016,5) }
  const tool=s.geometry(),whole=new T.BufferGeometry()
  for(const [name,{itemSize,array}] of Object.entries(body.attributes)) whole.setAttribute(name,new T.Float32BufferAttribute([...array,...tool.attributes[name].array],itemSize))
  body.dispose(); tool.dispose()
  return whole
}
function spot() {
  const n=32,map=new T.DataTexture(Uint8Array.from({length:n*n*4},(_,i)=>{ const p=i>>2,d=Math.hypot(p%n-15.5,(p/n|0)-15.5)/16; return 255*ease(Math.max(0,1-d)) }),n,n)
  return Object.assign(map,{magFilter:T.LinearFilter,minFilter:T.LinearFilter,needsUpdate:true})
}
// sides: [{coast,livery}]. Call begin, add every man, then end.
export function ranks(sides) {
  const group=new T.Group(),skin=surface(),m=new T.Matrix4(),turn=new T.Matrix4()
  const casts=sides.map((p,i)=>['pike','gun'].map((arm,k)=>[...Array(STEPS+1)].map((_,n)=>{
    const mesh=new T.InstancedMesh(armed({role:'soldier',...p},arm,n<STEPS?march(n/STEPS,arm):stand(arm),7+i*5+k),skin,MOST)
    mesh.name='people'; mesh.frustumCulled=false; mesh.receiveShadow=true; group.add(mesh); return mesh
  })))
  const under=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x2a1d1a,alphaMap:spot(),transparent:true,depthWrite:false}),MOST*2)
  under.name='shadows'; under.frustumCulled=false; under.renderOrder=-1; group.add(under)
  const all=casts.flat(2),yaw=Math.atan2(-THROW[1],THROW[0])
  return {group,
    begin() { for(const mesh of all) mesh.count=0; under.count=0 },
    // step runs from 0 to 1 over two paces. null stands still.
    add(side,i,x,y,z,facing,step) {
      const mesh=casts[side][i%2][step===null?STEPS:Math.floor(((step%1)+1)%1*STEPS)]
      if(mesh.count>=MOST) return
      mesh.setMatrixAt(mesh.count++,m.makeRotationY(facing).scale(new T.Vector3(SIZE,SIZE,SIZE)).setPosition(x,y,z))
      under.setMatrixAt(under.count++,m.makeRotationY(yaw).multiply(turn.makeScale(1.05,1,.5)).setPosition(x+THROW[0]*.5,y+.03,z+THROW[1]*.5))
    },
    end(night) { for(const mesh of [...all,under]) mesh.instanceMatrix.needsUpdate=true; under.material.opacity=.5*(1-.8*night) },
    drop() { for(const mesh of [...all,under]) { mesh.geometry.dispose(); mesh.dispose() } skin.dispose(); under.material.alphaMap.dispose(); under.material.dispose() }}
}
