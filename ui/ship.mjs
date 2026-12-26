import {kit} from './kit.mjs'

export function ship() {
  const {box,pole,post,quad,tri,finish}=kit()
  const wood=0x653323, rope=0x3e2a21, gold=0xe6a744
  // Each station specifies longitudinal position, beam radius and sheer.
  const stations=[[-4.4,.72,.8],[-3,1.13,.38],[-1,1.26,.1],[1.6,1.22,0],[3.2,.89,.15],[4.6,.03,.53]]
  const layers=[[0,.72],[.45,.91],[.55,.94],[1,1],[1.1,1],[1.35,.98]]
  const bands=[0x4b281d,0xd29648,0x844527,gold,wood]
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1],b=stations[i]
    const at=([x,w,s],j,side)=>[x,layers[j][0]+s*j/5,w*layers[j][1]*side]
    for(const side of [-1,1]) {
      for(let j=0;j<5;j++) quad(at(a,j,side),at(b,j,side),at(b,j+1,side),at(a,j+1,side),bands[j])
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
    quad(at(a,5,-1),at(a,5,1),at(b,5,1),at(b,5,-1),0xc98a4b)
  }
  box(-3.64,1.84,0,1.6,1.24,1.69,wood)
  for(let i=0;i<4;i++) {
    box(-4.46,2.12,i*.36-.54,.05,.32,.24,0x21373d)
    box(-4.49,2.12,i*.36-.54,.04,.32,.036,gold)
    box(-3.05-i*.37,2.12,.86,.24,.32,.04,0x182f3e)
  }
  for(const y of [1.87,2.35,2.55]) box(-3.65,y,0,1.77,.085,1.87,gold)
  for(let i=-4;i<=4;i++) box(i*.58,.81+Math.max(-i,0)*.046,1.22-Math.abs(i)*.019,.24,.18,.10,0x241c1c)
  pole([3.2,1.6,0],[5.95,2.87,0],.092,wood,.04)
  for(let i=0;i<9;i++) {
    box(-3.15-i*.15,2.12,.912,.033,.48,.045,gold)
  }
  for(let i=0;i<12;i++) {
    const x=-2.75+i*.46
    box(x,1.47,1.19,.039,.26,.04,gold)
  }
  // Cargo hatch, grating, aft lanterns and deck stores.
  box(.86,1.47,0,1.14,.2,1.08,wood)
  for(let i=0;i<7;i++) box(.39+i*.15,1.59,0,.074,.05,1.05,0xbba174)
  for(const s of [-1,1]) {
    post(-4.24,2.52,s*.75,.47,.048,wood)
    post(-4.24,2.96,s*.75,.25,.095,0xffd881,.13)
    post(-4.24,3.21,s*.75,.14,.16,wood,.025)
    for(let i=0;i<3;i++) {
      const x=-1.15-i*.42
      post(x,1.62,s*.64,.46,.19,0xa76838)
      post(x,1.97,s*.64,.056,.2,rope)
    }
  }
  // Curved, partly reefed canvas. Separate panels alternate warm linen shades.
  function sail(x,y,w,h) {
    const point=(u,v)=>[x+u*w+.5*v,y-v*h-.17*Math.sin(Math.PI*u)*v,
      -.55*u*w+.38*Math.sin(Math.PI*v)]
    pole(point(-.58,0),point(.58,0),.052,wood)
    for(let i=0;i<10;i++) {
      const u=i/10-.5
      for(let j=0;j<4;j++) {
        const v=j/4
        quad(point(u,v),point(u+.1,v),point(u+.1,v+.25),point(u,v+.25),i%2?0xffe3ae:0xffedc6)
      }
    }
    for(const s of [-.5,.5]) pole([x,y+.78,0],point(s,0),.014,rope)
  }
  const masts=[[-3,5.45],[-.4,7.4],[2.35,5.85]]
  for(const [x,h] of masts) {
    post(x,1.28,0,h-1.28,.103,wood,.05)
    post(x,h-1.74,0,.22,.19,wood,.31,10)
    post(x,h-1.52,0,.05,.32,gold,.32,10)
    for(const side of [-1,1]) {
      for(let i=1;i<=10;i++) {
        const f=i/12
        const y=1.45+(h-2.95)*f,z=side*(x===-3?.82:1.14)*(1-f)
        pole([x-.65*(1-f),y,z],[x+.37*(1-f),y,z],.01,rope,.01,4)
      }
      for(let i=0;i<4;i++) pole([x-.65+i*.34,1.45,side*(x===-3?.82:1.14)],[x,h-1.5,0],.014,rope)
    }
    if(x===-3) {
      pole([-4.9,5.4,0],[-2.3,3.1,0],.045,wood)
      tri([-4.87,5.36,0],[-3.11,3.8,0],[-4.25,3.04,0],0xffebbd)
    } else {
      sail(x,h-.83,1.78,1.13)
      sail(x,h-2.18,2.27,x<0?1.37:.58)
    }
  }
  for(const [a,b] of [[[-4.4,2.5,0],[-3,5.4,0]],[[-3,5.4,0],[-.4,7.3,0]],[[-.4,7.3,0],[2.35,5.76,0]],[[2.35,5.76,0],[5.95,2.87,0]]]) pole(a,b,.018,rope)
  quad([-.4,7.4,0],[-1.44,7.58,.2],[-1.44,7.11,.2],[-.4,6.94,0],0xcc3221)
  tri([-1.44,7.58,.2],[-2.91,7.3,.05],[-1.44,7.11,.2],0xe54828)
  return finish('route')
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
