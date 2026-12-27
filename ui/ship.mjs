import * as T from 'three'
import {kit} from './kit.mjs'
import {SHAPES,shape,suit} from './fleet.mjs'

// Hull roles share one construction and differ in size, castles, masts and guns.
const PLANS={
  brigantine:{size:.74,beam:.95,masts:[[-1.9,6.1],[1.5,6.6]],ports:3,castle:.62},
  marciliana:{size:.9,beam:1.12,masts:[[-3,5.45],[-.4,7.4],[2.35,5.85]],ports:4,castle:1},
  carrack:{size:1.2,beam:1.2,masts:[[-3.1,6.1],[-.5,8.2],[2.4,6.6]],ports:7,castle:1.45,fore:true},
  galleon:{size:1.24,beam:1,masts:[[-3.1,6.4],[-.5,8.6],[2.4,7.2]],ports:9,castle:1.2,fore:true,twoDecks:true},
  fusta:{size:.8,beam:.66,masts:[[.3,5.6]],ports:0,castle:.4,lateen:true,oars:true}
}
export const reach=hull=>(PLANS[hull]??SHAPES[hull]).size
const cache=new Map()
// A group with the hull and three interchangeable suits of canvas.
export function vessel(hull,pennant=0xcc3221) {
  const key=hull+pennant
  if(!cache.has(key)) cache.set(key,PLANS[hull]?[build(hull,pennant),...[0,1,2].map(n=>canvas(hull,n))]:[shape(hull,pennant),...[0,1,2].map(n=>suit(hull,n))])
  const group=new T.Group()
  for(const mesh of cache.get(key)) group.add(mesh.clone())
  group.children.slice(1).forEach((m,i)=>{ m.visible=i===2 })
  group.scale.setScalar(reach(hull))
  group.userData.canvas=n=>group.children.slice(1).forEach((m,i)=>{ m.visible=i===n })
  return group
}
function build(hull,pennant) {
  const plan=PLANS[hull]
  const {box,pole,post,quad,tri,finish,as}=kit()
  const wood=0x653323, rope=0x3e2a21, gold=0xe6a744
  // Each station specifies longitudinal position, beam radius and sheer.
  const stations=[[-4.4,.72,.8],[-3,1.13,.38],[-1,1.26,.1],[1.6,1.22,0],[3.2,.89,.15],[4.6,.03,.53]]
  const layers=[[0,.72],[.45,.91],[.55,.94],[1,1],[1.1,1],[1.35,.98]]
  const bands=[0x4b281d,0xd29648,0x844527,gold,wood]
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1],b=stations[i]
    const at=([x,w,s],j,side)=>[x,layers[j][0]*(plan.oars?.72:1)+s*j/5,w*layers[j][1]*side*plan.beam]
    for(const side of [-1,1]) {
      as('plank',()=>{ for(let j=0;j<5;j++) quad(at(a,j,side),at(b,j,side),at(b,j+1,side),at(a,j+1,side),bands[j]) })
      for(const f of [.25,.5,.75]) {
        const plank=station=>at(station,2,side).map((v,k)=>v+(at(station,3,side)[k]-v)*f)
        pole(plank(a),plank(b),.012,wood,.012,4)
      }
      const p=at(a,5,side),q=at(b,5,side)
      pole(p,q,.055,gold)
      const raised=([x,y,z])=>[x,y+.25,z]
      pole(raised(p),raised(q),.04,wood)
      for(let k=0;k<5;k++) {
        const point=p.map((v,m)=>v+(q[m]-v)*k/5)
        pole(point,raised(point),.028,wood)
      }
    }
    as('plank',()=>quad(at(a,5,-1),at(a,5,1),at(b,5,1),at(b,5,-1),0xc98a4b))
  }
  const top=1.22+1.24*plan.castle,wide=1.69*Math.min(1.1,plan.beam)
  as('plank',()=>box(-3.64,(1.22+top)/2,0,1.6,top-1.22,wide,wood))
  if(plan.fore) { box(3,1.95,0,1.25,.8,1.3*plan.beam,wood); box(3,2.4,0,1.4,.09,1.45*plan.beam,gold) }
  for(let i=0;i<4;i++) {
    box(-4.46,top-.34,(i*.36-.54)*plan.beam,.05,.32,.24,0x21373d)
    box(-4.49,top-.34,(i*.36-.54)*plan.beam,.04,.32,.036,gold)
  }
  for(const y of [1.87,top-.1,top+.1]) if(y<top+.2) box(-3.65,y,0,1.77,.085,wide+.18,gold)
  for(const side of [-1,1]) for(let deck=0;deck<(plan.twoDecks?2:1);deck++) for(let i=0;i<plan.ports;i++) {
    const x=-2.5+i*5/Math.max(1,plan.ports-1)
    box(x,.81+deck*.36+Math.max(-x,0)*.08,side*(1.22-Math.abs(x)*.033)*plan.beam,.24,.18,.10,0x241c1c)
  }
  if(plan.oars) for(const side of [-1,1]) for(let i=0;i<13;i++) {
    const x=-2.7+i*.42
    pole([x,.98,side*.62],[x-.5,.1,side*2.5],.022,0xa7763f)
    box(x-.53,.08,side*2.58,.2,.03,.34,0xa7763f)
  }
  pole([3.2,1.6,0],[5.95,2.87,0],.092,wood,.04)
  for(let i=0;i<12;i++) {
    const x=-2.75+i*.46
    for(const side of [-1,1]) box(x,plan.oars?1.08:1.47,side*1.19*plan.beam,.039,.26,.04,gold)
  }
  // Cargo hatch, grating, aft lanterns and deck stores.
  if(!plan.oars) {
    box(.6,1.47,0,1.14,.2,1.08,wood)
    for(let i=0;i<7;i++) box(.13+i*.15,1.59,0,.074,.05,1.05,0xbba174)
  }
  for(const s of [-1,1]) {
    post(-4.24,top+.06,s*.75*plan.beam,.47,.048,wood)
    post(-4.24,top+.5,s*.75*plan.beam,.25,.095,0xffd881,.13)
    post(-4.24,top+.75,s*.75*plan.beam,.14,.16,wood,.025)
    for(let i=0;i<(plan.oars?0:3);i++) {
      const x=-1.15-i*.42
      post(x,1.62,s*.64,.46,.19,0xa76838)
      post(x,1.97,s*.64,.056,.2,rope)
    }
  }
  const {masts}=plan
  for(const [x,h] of masts) {
    post(x,1.28,0,h-1.28,.103,wood,.05)
    post(x,h-1.74,0,.22,.19,wood,.31,10)
    post(x,h-1.52,0,.05,.32,gold,.32,10)
    for(const side of [-1,1]) {
      for(let i=1;i<=10;i++) {
        const f=i/12
        const y=1.45+(h-2.95)*f,z=side*(x<-2.5?.82:1.14)*plan.beam*(1-f)
        pole([x-.65*(1-f),y,z],[x+.37*(1-f),y,z],.01,rope,.01,4)
      }
      for(let i=0;i<4;i++) pole([x-.65+i*.34,1.45,side*(x<-2.5?.82:1.14)*plan.beam],[x,h-1.5,0],.014,rope)
    }
  }
  const line=[[-4.4,top,0],...masts.map(([x,h])=>[x,h-.1,0]),[5.95,2.87,0]]
  line.slice(1).forEach((p,i)=>pole(line[i],p,.018,rope))
  const [mx,mh]=masts.reduce((a,b)=>b[1]>a[1]?b:a)
  quad([mx,mh,0],[mx-1.04,mh+.18,.2],[mx-1.04,mh-.29,.2],[mx,mh-.46,0],pennant)
  tri([mx-1.04,mh+.18,.2],[mx-2.51,mh-.1,.05],[mx-1.04,mh-.29,.2],pennant)
  return finish('ship')
}
// set: 0 furled on the yards, 1 reefed, 2 full.
function canvas(hull,set) {
  const plan=PLANS[hull]
  const {pole,quad,tri,finish}=kit()
  const wood=0x653323, rope=0x3e2a21
  const depth=[.16,.55,1][set]
  function sail(x,y,w,h) {
    const point=(u,v)=>[x+u*.16+.62*Math.sin(Math.PI*v*.8)*depth,y-v*h*depth-.12*Math.sin(Math.PI*(u+.5))*v,u*w*(1+.1*v)]
    pole(point(-.58,0),point(.58,0),.052,wood)
    for(let i=0;i<10;i++) {
      const u=i/10-.5
      for(let j=0;j<4;j++) {
        const v=j/4
        quad(point(u,v),point(u+.1,v),point(u+.1,v+.25),point(u,v+.25),i%2?0xffe3ae:0xffedc6)
      }
    }
    for(const s of [-.5,.5]) pole([x,y+.6,0],point(s,0),.014,rope)
  }
  const triangle=(a,b,c)=>{
    if(set===0) return pole(a,[(a[0]*2+c[0])/3,(a[1]*2+c[1])/3,a[2]],.1,0xe9d6a8,.05)
    const mid=[(b[0]+c[0])/2,(b[1]+c[1])/2,.42]
    tri(a,b,mid,0xffebbd); tri(a,mid,c,0xffe3ae)
  }
  plan.masts.forEach(([x,h],n)=>{
    if(plan.lateen||(n===0&&plan.masts.length>2)) {
      const l=plan.lateen?1.5:1
      pole([x-1.9*l,h-.05,0],[x+1.1*l,h-2.9*l,0],.05,wood)
      triangle([x-1.85*l,h-.12,0],[x+1*l,h-2.8*l,0],[x-1.3*l,h-3.1*l,0])
    } else {
      const span=(h>7?1:.84)*2.9*plan.beam
      sail(x+.12,h-.75,span*.74,1.42)
      sail(x+.12,h-2.3,span,h>7?2.5:1.95)
    }
  })
  if(!plan.lateen) triangle([5.7,2.95,0],[plan.masts.at(-1)[0]+.3,plan.masts.at(-1)[1]-1.3,0],[3.6,2.6,0])
  return finish('canvas')
}

export function pier() {
  const {box,post,finish}=kit()
  for(let i=0;i<24;i++) box(0,.66,.13+i*.25,2.65,.21,.24,i%2?0x995b39:0xb57849)
  for(const side of [-1,1]) for(let i=0;i<=3;i++) {
    const z=.25+i*1.85
    post(side*1.17,-.2,z,1.3,.115,0x5d3d29)
    post(side*1.17,.88,z,.12,.135,0xe2bb85)
  }
  return finish('berth')
}
