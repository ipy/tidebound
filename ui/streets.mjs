// Townspeople in the streets: who goes where, by which lane, and what they carry. See docs/quay-life.md.
// The first half knows nothing of drawing. It reads doors, steps and workshops, and tells where everyone is.
import * as T from 'three'
import {kit,surface} from './kit.mjs'
import {sculptor} from './sculpt.mjs'
import {crowd,gait,IDLE,world} from './figures.mjs'
import {spot,THROW} from './porters.mjs'
import {sack} from './quay.mjs'
import {basket} from './works.mjs'
import {rowOf,colOf} from '../sim/region/ground.mjs'

export const MOST=48,EDGE=53
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t
// The line people walk along in front of each row of houses. Row 0 is the quay, row 1 the street behind the square.
export const lane=r=>r===0?{y:.78,z:-1.95}:r===1?{y:.79,z:-9.15}:{y:.79+(r-1)*.46,z:-10.65-(r-1)*6}
const front=r=>-12.5-(r-1)*6
// Where the square lets people through from the street to the quay, between the corner and the fountain.
const PASSAGE=1.3
export const PLACES={
  market:[[6.3,-2.15,1.1],[7.95,-2.1,2],[5.7,-3.1,0]],
  water:[[2.7,-6.2,0],[2.65,-5.3,0],[4.2,-3.85,1.57]],
  prayer:[[2.9,-8.3,1.57],[4.1,-8.1,1.57],[5.3,-8.3,1.57]],
  quay:[[-1.9,-2.2,-1.57],[3.4,-2.1,-1.57],[5.1,-2,-1.57]]
}
const near=(list,a,b)=>list.reduce((m,x)=>Math.abs(x-a)+Math.abs(x-b)<Math.abs(m-a)+Math.abs(m-b)?x:m)

// The way between two places {x,y,z,row}, along the lanes and up the steps. Null when no steps lead there.
export function route(from,to,steps) {
  const way=[[from.x,from.y,from.z]],on=(r,x)=>{ const {y,z}=lane(r); way.push([x,y,z]) }
  let r=from.row,x=from.x
  if(!from.square) on(r,x)
  const dir=Math.sign(to.row-r)
  while(r!==to.row) {
    const low=Math.min(r,r+dir)
    if(low===0) {
      // Places in the square are reached between those who stand and talk there.
      const open=[from,to].find(p=>p.square&&p.row===0); x=PASSAGE; const a=lane(1),b=lane(0),hop=[[x,a.y,a.z],[x,b.y,open?open.z<-5?open.z:-3:b.z]]; way.push(...dir>0?hop.reverse():hop)
    } else {
      const flights=steps.filter(i=>rowOf(i)===low).map(i=>colOf(i)*5.7+(low%2?1.2:0))
      if(!flights.length) return null
      x=near(flights,x,to.x)
      const z=front(low),y=.75+(low-1)*.46+.1,hop=[[x,lane(low).y,lane(low).z],[x,y,z+2.4],[x,y,z-1.95],[x,y+.46,z-3.2],[x,lane(low+1).y,lane(low+1).z]]
      way.push(...dir>0?hop:hop.reverse())
    }
    r+=dir
  }
  if(!to.square) on(r,to.x); else if(from.square) return [way[0],[to.x,to.y,to.z]]
  way.push([to.x,to.y,to.z])
  return round(way)
}
// In front of the church its steps reach into the street, so the way bends out into the square.
const BEND=[[-1.2,.79,-9.15],[.6,.79,-7.9],[8.2,.79,-7.9],[9.8,.79,-9.15]]
function round(way) {
  return way.flatMap((q,i)=>{
    const p=way[i-1]
    if(!p||![p,q].every(o=>o[2]>=-9.2&&o[2]<=-7.9)) return [q]
    const [a,b]=[Math.min(p[0],q[0]),Math.max(p[0],q[0])],bend=BEND.filter(([x])=>x>a&&x<b)
    return [...q[0]>p[0]?bend:bend.toReversed(),q]
  })
}
// A way measured out, so that a distance gives a place. Corners are rounded and people keep to their right.
export function walkway(points) {
  const at=[0],p=points.filter((q,i)=>!i||Math.hypot(...q.map((v,j)=>v-points[i-1][j]))>1e-3)
  for(let i=1;i<p.length;i++) at.push(at[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][2]-p[i-1][2]))
  const long=at.at(-1),raw=s=>{ s=clamp(s,0,long); let i=1; while(i<at.length-1&&at[i]<s) i++; const t=at[i]>at[i-1]?(s-at[i-1])/(at[i]-at[i-1]):0; return p[i-1].map((v,j)=>mix(v,p[i][j],t)) }
  return {long,at(s) {
    const r=Math.min(.7,s,long-s),list=[-1,-.5,0,.5,1].map(k=>raw(s+k*r)),[x,y,z]=[0,1,2].map(j=>list.reduce((n,q)=>n+q[j],0)/5)
    const a=raw(s-Math.max(.35,r)),b=raw(s+Math.max(.35,r)),l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,u=(b[0]-a[0])/l,v=(b[2]-a[2])/l,side=.24*smooth(clamp(Math.min(s,long-s)/1.4))
    return {x:x-v*side,y,z:z+u*side,yaw:Math.atan2(-v,u)}
  }}
}
// How many are about, by residents, by hour, and by whether the town grows or is being left.
export function abroad(pop,hour,pulse) {
  const h=hour%24,day=smooth(clamp((h-5)/2.5))*(1-smooth(clamp((h-18.5)/3)))
  return Math.round(clamp(6+48*Math.sqrt(Math.max(0,pop-300)/22000),6,MOST)*(pulse==='fall'?.6:1)*(.14+.86*day))
}

// Who lives in a town, in a fixed order: role, size and own pace.
const CAST=[['hand'],['woman'],['merchant'],['hand'],['woman'],['driver'],['woman',.7],['hand'],['woman'],['merchant'],['hand',.68],['hand'],['woman'],['hand'],['keeper'],['woman']]
export const FOLK=Array.from({length:MOST},(_,i)=>{ const [role,size=1]=CAST[i%CAST.length]; return {role,size,pace:(size<1?.98:.86)+(i*37%11)*.018} })
const FAMILY=[{role:'hand',load:'sack'},{role:'woman',load:'basket'},{role:'woman',child:true}]
const TASKS=[['work',.34],['market',.2],['water',.12],['visit',.16],['quay',.1],['prayer',.08]]

export function bustleOf(random=Math.random) {
  let place=null,people=[],queue=[],wait=0,meet=0
  const pick=list=>list[Math.floor(random()*list.length)]
  // A door, more often one near the quay, where more people are about.
  const somewhere=()=>[pick(place.open),pick(place.open)].reduce((a,b)=>b.row<a.row?b:a)
  const taken=(kind,i)=>people.some(p=>p.goal?.kind===kind&&p.goal.i===i)
  const free=kind=>PLACES[kind].map((_,i)=>i).filter(i=>!taken(kind,i))
  // Somebody within, who may come out: a grown person, or a child by chance.
  const idle=want=>people.filter(p=>!p.way&&want(p))
  function set(p,from,to,more) {
    const way=route(from,to,place.steps)
    if(!way) return false
    Object.assign(p,{way:walkway(way),s:0,rest:0,met:-9,from,to,still:null,...more}); return true
  }
  function task(p,home) {
    const morning=place.hour%24<11,roll=random()*(morning?1:1.15); let sum=0,kind=TASKS.find(([k,w])=>(sum+=w)>roll)?.[0]??'visit'
    if(p.size<1) kind=random()<.6?'visit':'market'
    if(kind==='work'&&(!place.shops.length||p.role==='merchant'||p.role==='keeper')) kind=p.role==='merchant'?'quay':'visit'
    if(kind==='water'&&p.role!=='woman') kind='market'
    if(kind==='work') {
      const shop=pick(place.shops),i=people.filter(q=>q.goal?.kind==='work'&&q.goal.at===shop).length
      if(i>1) kind='visit'
      // Whoever goes in by a workshop's door stays there. Others come out of it, on their way home.
      else if(!shop.yard) return random()<(morning?.8:.35)?set(p,home,shop,{goal:null,stay:0,home:shop,load:null,back:null}):set(p,shop,home,{goal:null,stay:0,home,load:null,back:null})
      else return set(p,home,{...shop,x:shop.x+(i?-1.2:1)},{goal:{kind,at:shop},stay:22+random()*30,home,load:null,back:null})
    }
    if(kind==='visit') { const to=somewhere(); return to!==home&&set(p,home,to,{goal:null,stay:0,home:to,load:p.role==='woman'&&random()<.3?'basket':null,back:null}) }
    const open=free(kind)
    if(!open.length) return false
    const i=pick(open),[x,z,yaw]=PLACES[kind][i],goal={kind,i,yaw}
    const load=kind==='quay'&&p.role==='hand'&&random()<.5?'sack':null,back={market:'basket',water:'jar'}[kind]??null
    return set(p,home,{x,z,y:.79,row:z<-7.5?1:0,square:true},{goal,stay:{market:7,water:9,prayer:12,quay:8}[kind]*(.7+.6*random()),home,load,back:p.role==='merchant'?null:back})
  }
  // A family comes along the street from the edge of the town, or leaves by it.
  function family({coming,lot}) {
    if(!place.open.length) return true
    const crew=FAMILY.map(f=>idle(p=>p.role===f.role&&(p.size<1)===Boolean(f.child)).find(p=>!p.kin)??null)
    if(crew.some(p=>!p)) return false
    const side=random()<.5?-1:1,door=place.doors.find(d=>lot!==null&&d.cell===lot)??somewhere(),far={x:side*EDGE,y:.79,z:lane(1).z,row:1}
    crew.forEach((p,i)=>{ set(p,coming?far:door,coming?door:far,{goal:null,stay:0,home:door,load:FAMILY[i].load??null,back:null,kin:true,slow:.86,late:i*1.15}) })
    return true
  }
  function finish(p) {
    if(p.goal&&!p.homeward) {
      // What he came for is done. Back home, with what he fetched.
      const {from,home}=p,here=p.to; p.homeward=true
      if(set(p,here,home??from,{goal:null,stay:0,load:p.back,back:null})) return
    }
    Object.assign(p,{way:null,goal:null,load:null,back:null,kin:false,slow:1,late:0,homeward:false,still:null})
  }
  function start(ahead=false) {
    if(!place.open.length) return
    const p=pick(idle(p=>!p.kin)); if(!p) return
    p.homeward=false; p.slow=1; p.late=0
    if(task(p,somewhere())&&ahead) p.s=p.way.long*random()
  }
  // next: {doors:[{x,y,z,row,cell,fresh}], shops:[{x,y,z,row,yard}], steps, pop, pulse}. moved when another port is shown.
  function settle(next,moved) {
    place={...next,open:next.doors.filter(d=>!d.fresh),hour:place?.hour??12}
    if(moved||!people.length) { people=FOLK.map((f,id)=>({...f,id,way:null,s:0,slow:1,late:0})); queue=[] }
    // Whoever was bound for a door that is gone goes in where he is nearest the end of his way.
    else for(const p of people) if(p.way&&p.home&&!place.doors.some(d=>d.x===p.home.x&&d.z===p.home.z)) p.home=null
  }
  function fill(hour) { place.hour=hour; for(let i=0,n=abroad(place.pop,hour,place.pulse);i<n*3&&people.filter(p=>p.way).length<n;i++) start(true) }
  function advance(dt,hour) {
    if(!place||!Number.isFinite(dt)||dt<=0) return
    place.hour=hour; wait-=dt; meet-=dt
    const out=people.filter(p=>p.way)
    if(wait<=0) {
      wait=.5+random()*.8
      if(queue.length&&family(queue[0])) { queue.shift(); wait=6 } else if(out.length<abroad(place.pop,hour,place.pulse)) start()
    }
    for(const p of out) {
      if(p.late>0) { p.late-=dt; continue }
      if(p.still) { p.still.left-=dt; if(p.still.left<=0) p.still=null; continue }
      if(p.s<p.way.long) p.s=Math.min(p.way.long,p.s+dt*p.pace*(p.slow??1)*(p.load?.93:1))
      else if((p.rest+=dt)>=p.stay) finish(p)
    }
    if(meet<=0) {
      meet=.6
      // Two who know each other stop where they meet on level ground.
      const walking=out.filter(p=>p.way&&!p.still&&!p.kin&&p.late<=0&&p.s>3&&p.s<p.way.long-3&&p.s>p.met+9)
      for(const [i,a] of walking.entries()) for(const b of walking.slice(i+1)) {
        const u=a.way.at(a.s),v=b.way.at(b.s),d=Math.hypot(u.x-v.x,u.z-v.z)
        if(d>1.05||d<.4||Math.abs(u.y-v.y)>.03||a.still||b.still) continue
        a.met=a.s; b.met=b.s
        if(random()<.35) { const left=5+random()*5; a.still={left,yaw:Math.atan2(-(v.z-u.z),v.x-u.x),act:'talk'}; b.still={left,yaw:Math.atan2(-(u.z-v.z),u.x-v.x),act:'listen'} }
      }
    }
  }
  const count=({pop,pulse})=>Object.assign(place,{pop,pulse})
  const welcome=(families,coming,lot=null)=>{ for(let i=0;i<families;i++) queue.push({coming,lot}); queue=queue.slice(-4) }
  return {settle,fill,advance,count,welcome,people:()=>people}
}

// ---- drawing ----
const LOADS={
  sack:{at:[-.01,1.165,.135],hands:[[.13,1.2,.17],null],lean:.07,side:.07},
  jar:{at:[-.005,1.3,0],hands:[[.03,1.36,.1],null],lean:0,side:0},
  basket:{at:[.17,.74,.12],hands:[[.18,.8,.24],[.22,.8,-.02]],lean:.02,side:-.03}
}
const DWELL={market:'browse',water:'mend',prayer:'listen',quay:'talk',work:'toil'}
// How one of them stands or walks at this moment, or null for someone indoors.
export function posture(p,time) {
  if(!p.way||p.late>0) return null
  const at=p.way.at(p.s),load=LOADS[p.load],size=p.size,resting=p.s>=p.way.long,turn=(yaw,k)=>{ const d=Math.atan2(Math.sin(yaw-at.yaw),Math.cos(yaw-at.yaw)); return at.yaw+d*smooth(clamp(k)) }
  if(p.still) return {at:{...at,yaw:turn(p.still.yaw,1),size},pose:hold(IDLE[p.still.act](time+p.id*2.7),load)}
  if(resting&&p.goal) return {at:{...at,yaw:turn(p.goal.yaw??(p.id%2?1.2:2.2),p.rest*1.6),size},pose:hold(IDLE[DWELL[p.goal.kind]==='mend'?'browse':DWELL[p.goal.kind]](time+p.id*2.7),load)}
  const {swing,...body}=gait(p.s/(size*.84)+p.id*.37)
  return {at:{...at,size},pose:hold({...body,lean:.035,nod:.02,look:.12*Math.sin(time*.3+p.id),hands:[{swing:.5*swing,bend:.26+.2*Math.max(0,swing)},{swing:-.5*swing,bend:.26+.2*Math.max(0,-swing)}]},load)}
}
const hold=(pose,load)=>load?{...pose,lean:(pose.lean??0)*.5+load.lean,side:load.side,hands:load.hands.map((h,i)=>h??pose.hands[i])}:pose

const THINGS={sack:s=>sack(s,0,-.075,0),jar:s=>s.jar(0,0,0,.62),basket:s=>basket(s,0,0,0,.13,0x9aa84a)}
// Everyone who may be out at once is one body of cloth and bones. Whoever is indoors is folded to nothing.
export function townsfolk(coast,streets) {
  const mesh=crowd(FOLK.map(f=>({role:f.role,coast})),23,{coarse:.48}),m=new T.Matrix4(),turn=new T.Matrix4(),yaw=Math.atan2(-THROW[1],THROW[0])
  const under=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x2a1d1a,alphaMap:spot(),transparent:true,depthWrite:false}),MOST)
  under.name='shadows'; under.renderOrder=-1
  const things=Object.fromEntries(Object.entries(THINGS).map(([name,make])=>{ const s=sculptor(kit(5)); make(s); const mesh=new T.InstancedMesh(s.geometry(),surface(),MOST); mesh.name='people'; mesh.receiveShadow=true; return [name,mesh] }))
  const all=[under,...Object.values(things)]; for(const t of all) t.frustumCulled=false
  const gone={x:0,y:-60,z:0,size:.001},rest={feet:[{f:0},{f:0}],hands:[{swing:0,bend:0},{swing:0,bend:0}]}
  function pose(time) {
    for(const t of all) t.count=0
    for(const p of streets.people()) {
      const now=posture(p,time)
      if(!now) { mesh.userData.set(p.id,gone,rest); continue }
      mesh.userData.set(p.id,now.at,now.pose)
      const {x,y,z,size}=now.at
      under.setMatrixAt(under.count++,m.makeRotationY(yaw).multiply(turn.makeScale(1.05*size,1,.5*size)).setPosition(x+THROW[0]*.5*size,y+.025,z+THROW[1]*.5*size))
      if(p.load) { const t=things[p.load],q=world({x:0,y:0,z:0,yaw:now.at.yaw},LOADS[p.load].at.map(v=>v*size)); t.setMatrixAt(t.count++,m.makeRotationY(now.at.yaw+Math.PI/2).setPosition(x+q[0],y+q[1]-(now.pose.drop??0)*size,z+q[2])) }
    }
    for(const t of all) t.instanceMatrix.needsUpdate=true
  }
  return {meshes:[mesh,...all],pose,tone:d=>{ under.material.opacity=.45*(1-.8*d.night) }}
}
