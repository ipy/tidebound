import * as T from 'three'
import {ATLAS,WIDTH,HEIGHT} from './atlas.mjs'
import {contactShadows} from './paint.mjs'

// Cart, landing and lane. The central crew works west of the crane.
const lanes=[[4.24,9.34,-1.04],[-2,-5.78,-.85],[-13.38,-9.82,-.88],[-15.78,-14.52,-.85]]
const smooth=t=>t*t*(3-2*t)
const clamp=t=>Math.min(1,Math.max(0,t))
const pi=Math.PI

// Distances are measured along the current heading. A planted boot belongs to
// a paving stone, so its world position does not follow the pelvis.
export function stride(steps,phase) {
  if(phase>=steps+1) return {travel:steps,feet:[0,0],lift:[0,0],swing:0}
  const step=Math.floor(phase),u=phase-step,side=step%2
  const start=Math.max(0,step-1),end=Math.min(steps,step+1)
  const travel=(step+start+(end-start)*(step===0||step===steps?smooth(u):u))/2
  const feet=[step-travel,step-travel],lift=[0,0]
  feet[side]=start+(end-start)*smooth(u)-travel
  lift[side]=.085*Math.sin(pi*u)**2
  return {travel,feet,lift,swing:feet[1]-feet[0]}
}

// The market settles once a day, independently of ships using the berths.
// A visit to another square must not restart today's staging run.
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

// Bound the visual backlog when a fast day passes in seconds.
export function shift() {
  let last=[]
  const jobs=lanes.map(()=>({elapsed:0,pending:0,delivered:false}))
  function observe(berths,hour,bustle,stage=false) {
    let loads=0
    for(const [i,end] of berths.entries()) {
      const before=last[i]??hour
      if(end>before) loads+=Math.max(1,Math.ceil((end-Math.max(before,hour))/2))
    }
    if(last.length!==berths.length||berths.some((end,i)=>end!==last[i])) last=berths.slice()
    if(!loads&&stage) loads=1
    if(!loads) return
    const hands=jobs.slice(0,bustle+1)
    for(let n=0;n<Math.min(loads,2*hands.length);n++) {
      const job=hands.reduce((a,b)=>a.pending<=b.pending?a:b)
      job.pending=Math.min(2,job.pending+1)
    }
  }
  function advance(dt) {
    if(!Number.isFinite(dt)||dt<=0) return
    jobs.forEach((job,i)=>{
      if(!job.pending) return
      job.elapsed+=dt
      if(job.elapsed>=routes[i].duration) {
        job.delivered=true
        job.pending--
        job.elapsed=0
      }
    })
  }
  return {jobs,observe,advance}
}

const routes=lanes.map(([a,b,z],i)=>{
  const steps=Math.round(Math.abs(b-a)/.3),beat=.35+i*.012,walk=(steps+1)*beat
  const drop=1.2+walk,returnAt=drop+1.9,home=returnAt+walk
  return {a,b,z,steps,beat,drop,returnAt,home,duration:home+1.45}
})

export function task(i,job,time) {
  const {a,b,z,steps,beat,drop,returnAt,home}=routes[i],t=job.elapsed
  const ramp=(start,duration)=>smooth(clamp((t-start)/duration))
  const reverse=t>=returnAt,phase=Math.max(0,(t-(reverse?returnAt:1.2))/beat)
  const step=stride(steps,phase),distance=(b-a)/steps*(reverse?-1:1)
  const pivot=ramp(drop+1.1,.76)-ramp(home+.16,.78)
  const facing=Math.sign(b-a)*(pivot<.5?1:-1)
  const bend=ramp(0,.46)-ramp(.46,.74)+ramp(drop,.63)-ramp(drop+.7,.4)
  const load=ramp(.46,.74)-ramp(drop,.63)
  const x=(reverse?b:a)+step.travel*distance
  const cargoX=t<.46?a:t>drop+.63?b:x
  const lift=step.lift
  if(pivot>0&&pivot<1) lift[pivot<.5?0:1]=.045*Math.sin(2*pi*pivot)**2
  return {x,z,facing,bend,load,feet:step.feet.map(v=>v*distance),lift,
    swing:step.swing,turn:Math.sin(pi*pivot),breath:Math.sin(time*2.45+i*2),
    cargoX:cargoX+Math.sign(b-a)*.335,stack:job.delivered&&t<=drop+.63}
}

// Rigid pieces traced on a 4x view of the team and a 5x view of the porter.
// The outlines keep the original ink, highlights and folds under magnification.
function piece(region,points) {
  const [left,top]=ATLAS[region],scale=region==='team'?4:5
  const outline=points.map(([u,v])=>new T.Vector2(u,v))
  const indices=T.ShapeUtils.triangulateShape(outline,[]).flat()
  const uv=points.flatMap(([u,v])=>[(left+u/scale)/WIDTH,1-(top+v/scale)/HEIGHT])
  return {points,indices,uv}
}
const shirt=piece('team',[[472,252],[510,224],[544,247],[580,292],[572,326],[537,351],[498,342],[486,292],[466,277]])
const head=piece('team',[[448,194],[492,187],[519,205],[511,237],[495,255],[474,264],[459,251],[450,225]])
const sleeve=piece('team',[[516,244],[536,249],[541,273],[532,302],[521,315],[498,302],[501,274]])
const wrist=piece('team',[[501,296],[521,308],[496,340],[473,353],[458,342],[464,330],[481,326]])
const thigh=piece('porter',[[137,202],[172,193],[184,244],[203,245],[150,311],[119,318],[83,304],[75,281],[100,244]])
const shin=piece('porter',[[89,294],[126,310],[81,393],[58,386],[72,352]])
const boot=piece('porter',[[0,380],[57,381],[74,390],[86,392],[79,425],[0,425]])
const sack=piece('team',[[278,177],[294,158],[324,145],[354,149],[384,165],[396,194],[376,219],[348,232],[307,228],[284,212]])
const parts=[thigh,shin,boot,sleeve,wrist,thigh,shin,boot,shirt,head,sack,sack,sleeve,wrist]
export const harborEye=new T.Vector3(24,43,52)
const toward=harborEye.clone().normalize()
const norm=Math.hypot(harborEye.x,harborEye.z),right=harborEye.z/norm,away=harborEye.x/norm,cos=norm/harborEye.length()
const unit=.003

export function porters(map,bustle,camp,work) {
  const count=1+bustle,uv=[],index=[],colors=[]
  for(let i=0;i<count;i++) for(const [k,part] of parts.entries()) {
    const offset=uv.length/2
    for(const j of part.indices) index.push(offset+j)
    uv.push(...part.uv)
    const shade=k<5?.72:1
    for(let n=0;n<part.points.length;n++) colors.push(shade,shade,shade)
  }
  const geometry=new T.BufferGeometry()
  const position=new T.BufferAttribute(new Float32Array(uv.length/2*3),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',position)
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.42,alphaToCoverage:true,side:T.DoubleSide}))
  mesh.name='people'
  const paving=z=>camp?(z< -1.8?.74:.77):.747
  const shadow=contactShadows(lanes.slice(0,count).map(([,,z])=>({x:0,z,y:paving(z),width:.56})))
  const contact=shadow.geometry.attributes.position,base=contact.array.slice()
  mesh.frustumCulled=shadow.frustumCulled=false
  function draw(time) {
    let vertex=0
    for(let i=0;i<count;i++) {
      const p=task(i,work.jobs[i],time),mirror=-p.facing
      const ground=paving(p.z)
      const hip=-122+31*p.bend+6*p.turn-68*Math.max(...p.lift)
      // Project planted feet along the quay, keeping the vertical depth
      // component of each step. Separate layers along the viewing ray so
      // the depth buffer can order them without shifting the painted joints.
      let layer=0
      function place(x,y,u,v,angle=0,scale=1,flip=mirror,origin=p.x) {
        const part=parts[layer++],c=Math.cos(angle)*scale,s=Math.sin(angle)*scale
        const depth=layer*.001
        for(const [a,b] of part.points) {
          const dx=(x+flip*((a-u)*c-(b-v)*s))*unit,dy=y+(a-u)*s+(b-v)*c
          position.setXYZ(vertex++,origin+right*dx+toward.x*depth,ground-dy*unit/cos+toward.y*depth,p.z-away*dx+toward.z*depth)
        }
      }
      function leg(j) {
        const f=p.feet[j],side=j?1:-1
        const x=f*right/unit+side*9,y=(f*away*.6-p.lift[j]*cos)/unit-14+side*2
        const dx=x*mirror,dy=y-hip,d=Math.hypot(dx,dy)
        const angle=Math.atan2(-dx,dy),bend=Math.acos(Math.min(1,d/138))
        const kx=-69*Math.sin(angle+bend),ky=hip+69*Math.cos(angle+bend)
        place(0,hip,161,216,angle+bend-.56,.76)
        place(kx*mirror,ky,108,303,angle-bend-.43,.79)
        place(x,y,67,391,0,.55)
      }
      function arm(far) {
        const reach=p.load+p.bend*(1-p.load),offset=far?-1:1
        const angle=reach*.14+(1-reach)*(.24*p.swing*offset-.27)
        const x=mirror*(-16-34*p.bend+(far?-32:0)),y=hip-83+14*p.bend+p.breath*2
        place(x,y,524,255,angle)
        place(x-mirror*(16*Math.cos(angle)+48*Math.sin(angle)),y+48*Math.cos(angle)-16*Math.sin(angle),509,304,angle-.42*(1-reach))
      }
      leg(0); arm(true); leg(1)
      const tilt=-.43*p.bend+.018*p.breath-.05*p.load
      place(0,hip,532,333,tilt)
      place(mirror*(-42*Math.cos(tilt)+96*Math.sin(tilt)),hip-96*Math.cos(tilt)-42*Math.sin(tilt),489,237,tilt+.06*p.breath)
      const {b,a}=routes[i]
      const height=85+Math.sign(b-a)*28
      place(0,-43-height*p.load,337,189,0,.91,1,p.cargoX)
      place(0,-43,337,189,0,p.stack?.91:0,1,b+Math.sign(b-a)*.335)
      arm(false)
      for(let j=6*i;j<6*i+6;j++) contact.setX(j,base[j*3]+p.x)
    }
    position.needsUpdate=contact.needsUpdate=true
  }
  mesh.userData.pose=draw
  return [mesh,shadow]
}
