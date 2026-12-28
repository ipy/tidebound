// The hands of the quay. Each has a cart, a lane, a pallet and six sacks that never leave the scene. See docs/quay-life.md.
import * as T from 'three'
import {kit,surface} from './kit.mjs'
import {sculptor} from './sculpt.mjs'
import {crowd,joints,world} from './figures.mjs'
import {sack,SLOTS,BED,PALLET} from './quay.mjs'

// Where a hand stands at his cart and at his pallet.
export const LANES=[{cart:4.24,pallet:9.1,z:-1.12},{cart:-2.1,pallet:-5.8,z:-1.12},{cart:-13.3,pallet:-9.9,z:-1.12},{cart:-17,pallet:-20.4,z:-1.12}]
export const REACH=.4
const HANDS=.165,GRIP=.075,STEP=.4,BEAT=.44,LIFT=2.1,TURN=.95
const smooth=t=>t*t*(3-2*t),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(t,a,b)=>smooth(clamp((t-a)/(b-a))),mix=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

// Distances count in steps. A planted boot belongs to a paving stone, so its place does not follow the hips.
export function stride(steps,phase) {
  if(phase>=steps+1) return {travel:steps,feet:[0,0],lift:[0,0],tip:[0,0]}
  const step=Math.floor(phase),u=phase-step,side=step%2,start=Math.max(0,step-1),end=Math.min(steps,step+1)
  const travel=(step+start+(end-start)*(step===0?u*u:step===steps?1-(1-u)**2:u))/2
  const feet=[step-travel,step-travel],lift=[0,0],tip=[0,0],far=end-start>1
  feet[side]=start+(end-start)*smooth(u)-travel
  // The heel leaves first and lands first.
  lift[side]=.075*Math.sin(Math.PI*u)**2+(step>0?.05*(1-u)**3:0); tip[side]=step>0?mix(-.75*(1-u)**2,far?.32:0,u*u):0
  if(u>.55&&step<steps) { const h=((u-.55)/.45)**2; lift[1-side]=.05*h; tip[1-side]=-.75*h } else if(u<.18&&step>0&&step<=steps) tip[1-side]=.32*(1-u/.18)
  return {travel,feet,lift,tip}
}

// The market settles once a day, whether ships use the berths or not. A visit elsewhere does not start the day again.
export function stockBook() {
  const visits=new Map()
  return (port,hour,stock)=>{
    const day=Math.floor(hour/24),previous=visits.get(port)
    if(previous?.day===day) return false
    visits.set(port,{day,stock:{...stock}})
    const goods=Object.keys(stock)
    return goods.some(id=>stock[id]>0)&&goods.some(id=>stock[id]!==previous?.stock[id])
  }
}

const away=lane=>Math.sign(lane.pallet-lane.cart)
// The parts of one errand, in order. at is the pile he faces when it begins.
function errand(lane,at,from,to) {
  const steps=Math.max(3,Math.round(Math.abs(lane.pallet-lane.cart)/STEP)),walk=(steps+1)*BEAT,parts=[]
  const add=(kind,lasts,rest)=>parts.push({kind,lasts,...rest})
  if(at!==from) { add('turn',TURN,{at,loaded:false}); add('walk',walk,{from:at,to:from,steps,loaded:false}) }
  add('take',LIFT,{at:from}); add('turn',TURN,{at:from,loaded:true}); add('walk',walk,{from,to,steps,loaded:true}); add('lay',LIFT,{at:to})
  let t=0; for(const p of parts) { p.start=t; t+=p.lasts }
  return {parts,lasts:t}
}

// What every hand is doing. The backlog is bounded, since a fast day passes in seconds.
export function shift() {
  let last=[]
  const jobs=LANES.map(lane=>({lane,elapsed:0,pending:0,at:'cart',from:'cart',cart:[0,1,2,3],pallet:[4,5],carried:null,plan:null}))
  function begin(job) {
    if(!job[job.from].length) job.from=job.from==='cart'?'pallet':'cart'
    const to=job.from==='cart'?'pallet':'cart'
    Object.assign(job,{to,elapsed:0,carried:job[job.from].at(-1),plan:errand(job.lane,job.at,job.from,to)})
  }
  function end(job) {
    job[job.to].push(job[job.from].pop())
    Object.assign(job,{at:job.to,plan:null,carried:null,elapsed:0,pending:job.pending-1})
  }
  function observe(berths,hour,bustle,stage=false) {
    let loads=0
    for(const [i,done] of berths.entries()) { const before=last[i]??hour; if(done>before) loads+=Math.max(1,Math.ceil((done-Math.max(before,hour))/2)) }
    if(last.length!==berths.length||berths.some((done,i)=>done!==last[i])) last=berths.slice()
    if(!loads&&stage) loads=1
    const hands=jobs.slice(0,bustle+1)
    for(let n=0;n<Math.min(loads,2*hands.length);n++) { const job=hands.reduce((a,b)=>a.pending<=b.pending?a:b); job.pending=Math.min(2,job.pending+1) }
  }
  function advance(dt) {
    if(!Number.isFinite(dt)||dt<=0) return
    for(const job of jobs) {
      let left=dt
      while(job.pending&&left>0) {
        if(!job.plan) begin(job)
        const need=job.plan.lasts-job.elapsed
        if(left<need) { job.elapsed+=left; left=0 } else { left-=need; end(job) }
      }
    }
  }
  return {jobs,observe,advance}
}

// Where a sack of a pile lies, as seen from the hand that faces the pile: ahead of him, up, and across.
const lies=(pile,n)=>[REACH+SLOTS[n][0]*.82,(pile==='cart'?BED:PALLET)+SLOTS[n][1]+GRIP,0]
// On the shoulder, beside the head.
const SHOULDERED=[-.01,1.165,.135]
const STANDING=[{f:.03,out:.012},{f:-.04,out:.018}]

// The body and the sack of one hand at this moment. Points are in his own space: ahead, up, right.
export function act(job,time,index=0) {
  const {lane}=job,face=at=>at==='cart'?-away(lane):away(lane),yawOf=d=>d>0?0:Math.PI,breath=Math.sin(time*1.7+index*2),place=(at,yaw=yawOf(face(at)))=>({x:lane[at],z:lane.z,yaw})
  const rest={drop:.012,sway:.012*Math.sin(time*.6+index),lean:.02+.006*breath,nod:.03,look:.22*Math.sin(time*.31+index*1.7),feet:STANDING,hands:[{swing:.03,bend:.22},{swing:.01,bend:.24}]}
  if(!job.plan) return {part:'wait',loaded:false,at:place(job.at),pose:rest,sack:null}
  const part=job.plan.parts.findLast(p=>job.elapsed>=p.start),t=clamp((job.elapsed-part.start)/part.lasts)
  // How a loaded or an empty man holds himself while his legs work.
  const carry=(loaded,swing=0)=>({lean:loaded?.07:.035,side:loaded?.07:0,nod:loaded?0:.02,hands:[loaded?[.13,1.2,.17]:{swing:.62*swing,bend:.28+.22*Math.max(0,swing)},{swing:-(loaded?.45:.62)*swing,bend:.28+.22*Math.max(0,-swing)}]})
  if(part.kind==='walk') {
    const s=stride(part.steps,t*(part.steps+1)),length=Math.abs(lane.pallet-lane.cart)/part.steps,dir=Math.sign(lane[part.to]-lane[part.from]),feet=s.feet.map((f,i)=>({f:f*length,up:s.lift[i],tip:s.tip[i]}))
    // Right arm with left foot. The standing leg decides how high the hips ride.
    const swing=clamp(s.feet[1]-s.feet[0],-1,1),wide=Math.abs(feet[0].f-feet[1].f)/2,standing=feet[0].up<feet[1].up?1:-1
    return {part:'walk',loaded:part.loaded,swing,feet,at:{x:lane[part.from]+dir*s.travel*length,z:lane.z,yaw:yawOf(dir)},
      pose:{drop:.014+.62*(.64-Math.sqrt(Math.max(.1,.41-wide*wide)))+.02*Math.abs(swing),sway:.014*standing*(1-Math.abs(swing)),twist:.1*swing,hips:-.09*swing,look:0,feet,...carry(part.loaded,swing)},sack:part.loaded?{p:SHOULDERED,yaw:0}:null}
  }
  if(part.kind==='turn') {
    // Around on the spot by small steps, always past the side of the water.
    const yaw=yawOf(face(part.at))+Math.PI*smooth(t),u=t*4%1,n=Math.floor(t*4)%2,live=t>0&&t<1,feet=STANDING.map((f,i)=>({...f,f:f.f*Math.abs(1-2*t),up:live&&i===n?.05*Math.sin(Math.PI*u)**2:0}))
    return {part:'turn',loaded:part.loaded,at:place(part.at,yaw),pose:{...rest,twist:.18*Math.sin(Math.PI*t),...carry(part.loaded),feet},sack:part.loaded?{p:SHOULDERED,yaw:0}:null}
  }
  // Taking and laying are one movement, played one way or the other.
  const taking=part.kind==='take',u=taking?t:1-t,slot=taking?job[part.at].length-1:job[part.at].length,low=lies(part.at,slot),held=u>=.38
  const down=ease(u,0,.34)*(1-ease(u,.42,.74)),rise=clamp((u-.38)/.5),chest=[.27,.93,.03],q=smooth(rise)
  const p=blend(blend(low,chest,q),blend(chest,SHOULDERED,q),q),yaw=Math.PI/2*(1-ease(u,.6,.88))
  // Both ends of the sack, right hand first. The hands come to it before it moves and leave after it rests.
  const c=Math.cos(yaw),s=Math.sin(yaw),grips=[1,-1].map(e=>[p[0]+e*HANDS*c-.01,p[1]-.02,p[2]+e*HANDS*s]),near=ease(u,.02,.3),up=ease(u,.72,.95),free=joints({...rest,...carry(false),feet:STANDING}).limbs.map(l=>l.hand)
  const deep=clamp((.8-low[1])/.75),pose={...rest,look:0,nod:.03+.3*down,drop:.012+down*(.05+.2*deep),lean:.03+down*(.3+.78*deep)+.04*ease(u,.5,1),side:.07*up,shift:-.05*down*deep,
    hands:[blend(blend(free[0],grips[0],near),[.13,1.2,.17],up),up<1||near<1?blend(blend(free[1],grips[1],near),free[1],up):carry(true).hands[1]]}
  return {part:part.kind,loaded:held,at:place(part.at),pose,sack:held?{p,yaw}:null}
}
// Every sack of a hand in the world: the pile it lies on, or his hold.
export function load(job,now) {
  const out=[],put=(at,n)=>{ const d=at==='cart'?-away(job.lane):away(job.lane),[a,b]=lies(at,n); return {x:job.lane[at]+d*a,y:b,z:job.lane.z,yaw:0} }
  for(const at of ['cart','pallet']) job[at].forEach((id,n)=>{ out[id]=put(at,n) })
  // Once laid it rests on the new pile, though his errand is not over yet.
  if(now.part==='lay'&&!now.sack) out[job.carried]=put(job.to,job[job.to].length)
  if(now.sack) { const [x,y,z]=world({...now.at,y:0},now.sack.p); out[job.carried]={x,y,z,yaw:now.at.yaw+Math.PI/2+now.sack.yaw} }
  return out
}

// The sun throws a point this far for each unit of height, east and north.
export const THROW=[19/30,-14/30]
// A round soft spot, for the shade of people seen from afar.
export function spot() {
  const n=32,map=new T.DataTexture(Uint8Array.from({length:n*n*4},(_,i)=>{ const p=i>>2,d=Math.hypot(p%n-15.5,(p/n|0)-15.5)/16; return 255*smooth(Math.max(0,1-d)) }),n,n)
  return Object.assign(map,{magFilter:T.LinearFilter,minFilter:T.LinearFilter,needsUpdate:true})
}
const LIMBS=6
// Soft shade under someone who moves, too often for the shadow map. It is gone where the sun does not reach.
function shade(count) {
  const segs=Array.from({length:count*LIMBS},()=>new T.Vector4()),thick=[.05,.05,.115,.085,.045,.1],geometry=new T.BufferGeometry(),xyz=new Float32Array(count*18),who=[]
  for(let i=0;i<count;i++) for(let j=0;j<6;j++) who.push(i)
  geometry.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)); geometry.setAttribute('who',new T.Float32BufferAttribute(who,1))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:count*18},(_,i)=>i%3===1?1:0),3))
  const material=new T.ShadowMaterial({color:0x2a1d1a,opacity:.42,depthWrite:false})
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{segs:{value:segs},thick:{value:thick}})
    s.vertexShader='attribute float who;varying float mine;varying vec2 ground;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmine=who;ground=position.xz;')
    s.fragmentShader=`uniform vec4 segs[${count*LIMBS}];uniform float thick[${LIMBS}];varying float mine;varying vec2 ground;\n`+s.fragmentShader.replace(/gl_FragColor = .*;/,`
      float dark=0.; int first=int(mine+.5)*${LIMBS};
      for(int i=0;i<${LIMBS};i++) { vec4 s=segs[first+i]; vec2 a=ground-s.xy,b=s.zw-s.xy; float r=thick[i],d=length(a-b*clamp(dot(a,b)/max(dot(b,b),1e-5),0.,1.)); dark=max(dark,1.-smoothstep(r*.55,r*1.35,d)); }
      gl_FragColor=vec4(color,opacity*dark*getShadowMask());`)
  }
  const mesh=new T.Mesh(geometry,material); mesh.name='shadows'; mesh.receiveShadow=true; mesh.frustumCulled=false
  mesh.userData.under=(i,at,body,held,y)=>{
    const fall=v=>{ const [a,b,c]=world({...at,y:0},v); return [a+THROW[0]*b,c+THROW[1]*b] },line=(n,a,b)=>segs[i*LIMBS+n].set(...fall(a),...fall(b)),[r,l]=body.limbs
    line(0,r.ankle,r.hip); line(1,l.ankle,l.hip); line(2,body.waist,body.neck); const head=body.crown([0,1.2,0]); line(3,head,head); line(4,l.elbow,l.hand)
    if(held) line(5,[held[0]-.1,held[1],held[2]],[held[0]+.1,held[1],held[2]]); else segs[i*LIMBS+5].set(1e4,1e4,1e4,1e4)
    const x=at.x+.4,z=at.z-.3; [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]].forEach(([a,b],j)=>xyz.set([x+a*1.1,y,z+b*.85],i*18+j*3))
    geometry.attributes.position.needsUpdate=true
  }
  return mesh
}

// The crew of a quay: bodies, sacks and the shade below them. ground is the height of the paving under the lanes.
export function porters(coast,bustle,ground,work) {
  const count=bustle+1,men=crowd(LANES.slice(0,count).map(()=>({role:'hand',coast})),11),under=shade(count)
  const s=sculptor(kit(4)); sack(s,0,-GRIP,0)
  const sacks=new T.InstancedMesh(s.geometry(),surface(),count*SLOTS.length),matrix=new T.Matrix4()
  sacks.name='people'; sacks.receiveShadow=true; sacks.frustumCulled=false
  const pose=time=>{
    for(let i=0;i<count;i++) {
      const job=work.jobs[i],now=act(job,time,i),at={...now.at,y:ground}
      under.userData.under(i,at,men.userData.set(i,at,now.pose),now.sack?.p,ground+.014)
      load(job,now).forEach((q,id)=>sacks.setMatrixAt(i*SLOTS.length+id,matrix.makeRotationY(q.yaw).setPosition(q.x,ground+q.y,q.z)))
    }
    sacks.instanceMatrix.needsUpdate=true
  }
  return {meshes:[men,sacks,under],pose,tone:d=>{ under.material.opacity=.42*(1-.8*d.night) }}
}
