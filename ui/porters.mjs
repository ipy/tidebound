import * as T from 'three'

// Endpoints keep the feet clear of the crane, casks, stalls and bollards.
const errands=[
  [-4.7,1.35,-.83],[4,8.92,-.83],[-12.2,-5.4,-.86],[10.35,14.86,-.9],
  [-4.95,-2.42,-2.34],[6.68,9.16,-2.48],[-15.9,-12.85,-.86],
  [10.6,13.45,-2.58],[-11.98,-10.04,-2.45],[15.54,17.38,-.9]
]
const waiting=[[.23,-1.83],[6.51,-1.66],[9.92,-1.94]]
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

function pose(i,time) {
  const breath=Math.sin(time*2.6+i*4)
  if(i<0) {
    const [x,z]=waiting[-i-1]
    return {x,z,yaw:i===-2?-.65:-2.5,lean:.07+.085*breath,bob:.009*breath,feet:[0,0],lift:[0,0],swing:0}
  }
  const [a,b,z]=errands[i],steps=Math.round((b-a)/.32),length=(b-a)/steps
  const beat=.32+i%4*.028,walk=(steps+1)*beat,half=walk+1.55+i%3*.33
  const clock=time+(i*3.77+.6)%half,back=Math.floor(clock/half)%2,local=clock%half
  const phase=local/beat,step=stride(steps,phase)
  const turn=clamp((local-walk-.42)/.84)
  if(turn>0&&turn<1) step.lift[Math.floor(turn*2)]=.048*Math.sin(turn*2*pi)**2
  return {
    x:(back?b:a)+(back?-1:1)*step.travel*length,z,yaw:pi*(back+smooth(turn)),
    feet:step.feet.map(f=>f*length),lift:step.lift,swing:step.swing,
    lean:.025+.02*breath,bob:.005*breath+.023*Math.max(...step.lift)/.085
  }
}

// One mesh for the crew. Each instance is a rounded volume aligned between
// two joints, with pigment varied by garment and occupation.
export function porters(bustle,camp,time=0) {
  const count=4+2*bustle
  const geometry=new T.IcosahedronGeometry(1,0)
  geometry.setAttribute('normal',geometry.getAttribute('position').clone())
  const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:1}),23*(count+waiting.length))
  mesh.name='people'
  mesh.receiveShadow=true
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const up=new T.Vector3(0,1,0),dir=new T.Vector3(),center=new T.Vector3(),size=new T.Vector3()
  const turn=new T.Quaternion(),rot=new T.Quaternion(),matrix=new T.Matrix4(),paint=new T.Color()
  let index=0
  function part(a,b,r,color,depth=r) {
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    size.set(r,dir.length()*.62,depth)
    rot.setFromUnitVectors(up,dir.normalize()).premultiply(turn)
    center.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2).applyQuaternion(turn).add(origin)
    mesh.setMatrixAt(index,matrix.compose(center,rot,size))
    if(!ready) mesh.setColorAt(index,paint.setHex(color))
    index++
  }
  const origin=new T.Vector3()
  let ready=false
  function draw(t) {
    index=0
    for(let i=-waiting.length;i<count;i++) {
      const {x,z,yaw,lean,bob,feet,lift,swing}=pose(i,t)
      origin.set(x,camp?(z> -1.8?.77:.74):.747,z)
      turn.setFromAxisAngle(up,yaw)
      const n=i+waiting.length,loaded=n%3!==1,hip=.421+bob,neck=hip+.287,head=lean+(loaded?.083:0)
      const coat=[0x974631,0x315368,0xce9862,0x744238][n%4],skin=[0xbf8059,0xe3ac79,0x915333][n%3]
      const trouser=n%2?0x654737:0x956139,linen=0xf1dfbd,boot=0x432b22
      part([0,.003,0],[0,.009,0],.244,0x927452,.135)
      for(let j=0;j<2;j++) {
        const side=j?1:-1,h=side*.062,f=feet[j],ankle=.054+lift[j]
        // Two equal bones. The knee lies ahead of the hip-to-ankle midpoint.
        const dy=hip-ankle,d=Math.hypot(f,dy),bend=Math.sqrt(Math.max(0,.21**2-d*d/4))/d
        const knee=[f/2+dy*bend,(hip+ankle)/2+f*bend,h]
        part([0,hip,h],knee,.082,trouser)
        part(knee,[f,ankle,h],.052,linen)
        part([f-.046,ankle-.014,h],[f+.106,ankle-.02,h],.043,boot,.056)
        const shoulder=[head*.7,neck-.05,side*.124]
        const reach=loaded?.055:-swing*side*.105
        const elbow=[head*.6+reach-.03,neck-.199,side*.154]
        const hand=[head+(loaded?.045:reach*1.6+.05),neck-(loaded?.088:.29),side*.132]
        if(loaded) part([head-.066,neck+.026,side*.111],hand,.023,0x784327)
        part(shoulder,elbow,.061,linen)
        part(elbow,hand,.043,skin)
        part(hand,[hand[0]+.015,hand[1]+.04,hand[2]],.043,skin)
      }
      part([0,hip-.056,0],[head*.65,neck,0],.135,coat,.157)
      part([0,hip,0],[.01,hip+.064,0],.143,boot,.159)
      part([head,neck-.027,0],[head,neck+.172,0],.101,skin,.093)
      part([head-.05,neck+.105,0],[head+.015,neck+.203,0],.121,n%2?0x9c3722:coat,.121)
      part([head+.076,neck+.063,0],[head+.108,neck+.081,0],.026,skin)
      if(loaded) {
        part([-.154,hip+.026,0],[head-.192,neck+.151,0],.157,0xdab67c,.164)
        part([-.185,hip+.156,0],[head-.214,neck+.096,0],.014,0x9e7647,.17)
        part([head-.208,neck+.146,0],[head-.16,neck+.237,0],.071,0xb38550)
      }
    }
    mesh.count=index
    mesh.instanceMatrix.needsUpdate=true
    ready=true
  }
  draw(time)
  mesh.userData.pose=draw
  return mesh
}
