import {kit} from './kit.mjs'
import {sculptor} from './sculpt.mjs'
import {mason} from './mason.mjs'
import {WORKS,trimOf} from './works.mjs'
import {learn,designs,house,storehouse,church,rows} from './dwellings.mjs'
import {COLS,ROWS,CELLS,RESERVED,OPENING,TERRACES,cell,rowOf,colOf,hash,reach} from '../sim/region/ground.mjs'
import {isFounded} from '../sim/region/founded.mjs'

// The first nine towns are drawn from this file. The architecture of every other coast follows once it is needed.
let far=null,coming=null
export const drawable=port=>port in LOOK||far!==null
export const reachAbroad=()=>coming??=import('./abroad.mjs').then(m=>{ far=m; learn(m) },e=>{ coming=null; throw e })
const manner=port=>port in LOOK?['painted','church','med']:far.STYLES[port]
const palm=(...a)=>far.palm(...a)
// Ports where only some of a manner's designs are at home.
const LOCAL={quanzhou:[0,1],nanjing:[2,0,2]}
const design=(port,style,n)=>{ const own=LOCAL[port]; return own?own[Math.floor(n*own.length)]:Math.floor(n*designs(style)) }
const timber=0x70432f,pale=0xffedc7,shade=0x3c3430
const stone=[0xd4b792,0xe3c69f,0xc9ad90,0xdabd97]

function crane(k,x,z) {
  const {box,pole,post}=k
  const beam=(a,b,r)=>pole([a[0]+x,a[1]+.76,a[2]+z],[b[0]+x,b[1]+.76,b[2]+z],r,timber,r,5)
  for(const side of [-.57,.57]) {
    box(x+side,.89,z,.28,.27,2.3,timber)
    for(const end of [-1,1]) beam([side,.12,end],[side,2.97,0],.16)
    for(let i=0;i<14;i++) {
      const point=t=>[side,1.51+1.26*Math.cos(t),1.26*Math.sin(t)]
      beam(point(i*Math.PI/7),point((i+1)*Math.PI/7),.11)
      if(i%2===0) beam([side,1.51,0],point(i*Math.PI/7),.07)
      beam(point(i*Math.PI/7),[-side,...point(i*Math.PI/7).slice(1)],.053)
    }
  }
  beam([-.85,1.5,0],[.85,1.5,0],.19)
  beam([0,2.85,-.86],[-1.66,4.47,3.1],.19)
  beam([0,1.5,.32],[-1.36,4.32,2.48],.1)
  post(x-1.66,3,z+3.1,2.15,.032,shade)
  box(x-1.66,2.68,z+3.1,.72,.68,.75,0xb68347)
  for(const dx of [-.25,.25]) box(x-1.66+dx,2.68,z+3.1,.06,.7,.77,timber)
}

// Working yards that identify a port from the water without a label.
function industry(k,trade,place,quayCloth,port,market) {
  const {box,post,pole}=k
  const x=8.7,z=-12.53,y=1.24
  if(trade==='salt') {
    for(let i=0;i<4;i++) for(let j=0;j<2;j++) {
      const u=x-4.2+2.8*i,v=z-1.35+2.7*j
      box(u,y,v,2.79,.28,2.69,0xdfb885)
      box(u,y+.15,v,2.55,.04,2.42,[0xa5c2b4,0xeadfcb,0xb9cdbd,0xe2d0ba][(i+j)%4])
    }
    for(const [u,v,w] of [[5.4,-14.1,2.35],[7.1,-14.26,1.41],[11.25,-10.13,1.8]]) {
      place('heaps',u,v,w,'market',1.4)
    }
    place('porter',8.84,-12.73,.53,'town',1.43)
    place('porter',12.01,-13.33,.52,'town',1.43)
  } else if(trade==='grain'&&!['painted','ottoman','timbered','gable','crow','bryggen'].includes(manner(port)[0])) {
    // Beyond the lands of tower mills: a flooded field, stooks, and a granary on posts.
    for(let i=0;i<3;i++) {
      const u=x-3.4+i*2.6
      box(u,y+.04,z-1.5,2.5,.26,3,0xb08a58)
      box(u,y+.19,z-1.5,2.2,.03,2.7,0x8fb0a0)
      for(let j=0;j<16;j++) post(u-.9+(j%4)*.6,y+.2,z-2.6+Math.floor(j/4)*.72,.42,.09,[0x7f9a45,0x93a94c][j%2],.02,4)
    }
    for(let i=0;i<6;i++) post(x-4.2+i*.95,y,z+1.5+(i%2)*.5,.95,.16,0xd9a441,.4,7)
    for(const dx of [-.9,.9]) for(const dz of [-.8,.8]) { post(x+4.1+dx,y,z+.4+dz,1.1,.1,timber); post(x+4.1+dx,y+.95,z+.4+dz,.08,.26,0xa99d88,.26,8) }
    k.as('plank',()=>box(x+4.1,y+1.85,z+.4,2.3,1.6,2.1,0xb07c4c))
    box(x+4.1,y+1.8,z+1.47,.6,.9,.05,timber)
    k.as('thatch',()=>{ for(const s of [-1,1]) k.quad([x+2.6,y+2.5,z+.4+s*1.6],[x+5.6,y+2.5,z+.4+s*1.6],[x+5.4,y+3.9,z+.4],[x+2.8,y+3.9,z+.4],0xc9a45c,s<0?.7:1) })
    for(const u of [2.95,5.25]) k.tri([x+u,y+2.6,z+1.4],[x+u,y+2.6,z-.6],[x+u,y+3.8,z+.4],0xb07c4c)
  } else if(trade==='grain') {
    post(x,y,z,5.3,1.68,pale,1.16,14)
    post(x,y+5.3,z,1.75,1.49,0x834b35,.15,14)
    box(x,y+1,z+1.51,.81,2,.26,timber)
    for(let i=0;i<4;i++) {
      const a=.59+i*Math.PI/2
      const point=(r,w)=>[x+Math.cos(a)*r-Math.sin(a)*w,y+4.86+Math.sin(a)*r+Math.cos(a)*w,z+1.76]
      pole(point(0,0),point(3.84,0),.077,timber)
      k.quad(point(1,0),point(3.8,0),point(3.8,.84),point(1,.57),0xf5dea6)
      for(let j=1;j<=5;j++) pole(point(.8+j*.56,0),point(.8+j*.56,.8),.035,timber)
    }
    for(const dir of [-1,1]) for(let j=0;j<12;j++)
      box(x+dir*(2.2+j*.28),1.54,z,.22,.65,4.7,j%2?0xd69a33:0xe1b344)
  } else if(trade==='timber') {
    for(const [u,v,rows] of [[5.6,-13.6,5],[9.3,-13.9,6],[12.6,-12.7,4]]) for(let r=0;r<rows;r++) for(let j=0;j<rows-r;j++)
      pole([u-1.6,y+.24+r*.42,v+(j+r/2)*.5],[u+1.5,y+.24+r*.42,v+(j+r/2)*.5],.24,[0xa8703f,0x94603a,0xb98350][(r+j)%3],.22,8)
    place('team',8.6,-11.3,2.6,'market',y)
  } else if(trade==='cloth') {
    const rack=quayCloth?{x:-6.7,z:-7.1,y:.74,gap:1.03}:{x:x-4,z,y,gap:2.1}
    for(let i=0;i<5;i++) {
      const {z,y}=rack,u=rack.x+i*rack.gap
      for(const dz of [-1.7,1.7]) post(u,y,z+dz,2.5,.07,timber)
      pole([u,y+2.45,z-1.7],[u,y+2.45,z+1.7],.05,timber)
      k.quad([u,y+2.4,z-1.55],[u,y+2.4,z+1.55],[u+.16,y+.5,z+1.5],[u+.16,y+.5,z-1.5],[0xb8413a,0x2f5f86,0xd9a441,0x6b7d3f,0x8c3b5e][i])
    }
  } else if(trade==='pitch') {
    for(const u of [5.4,8.7,12]) {
      post(u,y,z-.6,2,1.35,0x8a5a44,.75,12)
      post(u,y+2,z-.6,.9,.36,shade,.3,8)
      for(let i=0;i<5;i++) post(u-1+i*.5,y,z+1.5,.62,.23,0x54382a,.25,9)
    }
  } else {
    storehouse(sculptor(market),manner(port)[0],x+2.67,y,z)
    for(let i=0;i<3;i++) {
      const v=z-2+i*1.75
      for(const u of [x-5.1,x-.7]) post(u,y,v,2.15,.083,timber)
      box(x-2.9,y+2,v,4.8,.13,.13,timber)
      for(let j=0;j<13;j++) {
        const u=x-4.84+j*.32
        post(u,y+1,v,1,.035,0x839f9c,.155)
        post(u,y+.84,v,.18,.14,0x57817d,.025)
      }
    }
  }
}


// Civic silhouettes. These are period-inspired inventions, not surveys of real buildings.
function landmark(plain,port) {
  const k=mason(plain)
  const {box,post,pole}=k
  const merlons=(x,y,z,r,n)=>{ for(let i=0;i<n;i++) { const a=i/n*2*Math.PI; box(x+Math.cos(a)*r,y,z+Math.sin(a)*r,.55,.7,.55,0xd9bf97) } }
  if(port==='venice') {
    const x=-9.6,z=-8.4
    for(let i=0;i<3;i++) box(x,.9+i*.22,z,3.3-i*.25,.22,3.3-i*.25,i%2?0xe2d3b0:pale)
    // Brick in courses, with raised pilasters, slit windows and a white string course.
    const brick=[0xd08a68,0xc67d5c,0xd79573,0xbd7453]
    for(let r=0;r<18;r++) for(let j=0;j<4;j++) {
      const s=-.93+j*.62+(r%2?.1:-.1)
      box(x+s,1.65+r*.25,z+1.1,.6,.235,.12,brick[(r*3+j)%4]); box(x+1.1,1.65+r*.25,z+s,.12,.235,.6,brick[(r+j*3)%4])
    }
    box(x,3.75,z,2.2,4.5,2.2,0xc07a5a)
    for(const d of [-1.08,-.36,.36,1.08]) { box(x+d,3.75,z+1.2,.2,4.5,.1,0xdca07e); box(x+1.2,3.75,z+d,.1,4.5,.2,0xdca07e) }
    for(let i=0;i<3;i++) { box(x,2.5+i*1.35,z+1.2,.2,.55,.06,shade); box(x+1.2,2.5+i*1.35,z,.06,.55,.2,shade) }
    box(x,6.12,z,2.8,.2,2.8,pale); box(x,6.3,z,2.55,.18,2.55,0xe2d3b0)
    box(x,7.05,z,1.5,1.4,1.5,0x4b3b34)
    for(let j=0;j<4;j++) { const s=-1.05+j*.7; for(const e of [-1,1]) { post(x+s,6.4,z+e*1.05,1.2,.1,pale); post(x+e*1.05,6.4,z+s,1.2,.1,pale) } }
    box(x,7.72,z,2.7,.24,2.7,pale); box(x,8.15,z,2.1,.65,2.1,0xd08a68); box(x,8.52,z,2.4,.14,2.4,pale)
    { const top=[x,11.2,z],q=[[-1.08,1.08],[1.08,1.08],[1.08,-1.08],[-1.08,-1.08]].map(([a,b])=>[x+a,8.6,z+b])
      for(let i=0;i<4;i++) k.tri(q[i],q[(i+1)%4],top,[0x7fae9b,0x6a9a8a,0x6a9a8a,0x7fae9b][i]) }
    post(x,11.1,z,.6,.05,0xe6b44c)
    for(let i=0;i<9;i++) { const u=-31+i*7.4; post(u,-.4,2.4,3,.09,i%2?0xc6452f:0x2f6a86,.07); post(u+.6,-.4,2.9,2.7,.09,0xe9d9b0,.07) }
  } else if(port==='ragusa') {
    post(22,-.2,2.2,5.4,4,0xd8bd92,3.5,18); post(22,5.2,2.2,.5,3.8,0xe6cfa6,3.8,18); merlons(22,6,2.2,3.5,16)
    post(22,5.4,2.2,3.2,1.5,0xd2b68b,1.4,14); merlons(22,8.9,2.2,1.25,8)
    box(36,2.4,-1.2,22,4.8,1.6,0xd6bb90)
    for(let i=0;i<14;i++) box(26+i*1.6,5.1,-.6,.8,.7,.5,0xe0c79c)
  } else if(port==='valona') {
    const x=.4,z=-10.4
    box(x,3,z,5.6,4.2,5.2,0xf2e6cb); box(x,5.2,z,6,.35,5.6,0xdccaa4)
    for(let i=0;i<6;i++) post(x,5.35+i*.36,z,.37,2.45*Math.sqrt(1-(i/6)**2),0x6f8f96,2.45*Math.sqrt(1-((i+1)/6)**2)+.02,18)
    post(x,7.5,z,.9,.06,0xe6b44c)
    for(let i=-1;i<2;i++) box(x+i*1.7,2.3,z+2.65,.8,1.8,.08,0x3f5a63)
    post(x+4,.8,z+1.2,9.6,.62,0xf6ecd5,.5,12); post(x+4,8.2,z+1.2,.35,.95,0xe4d4b2,.95,12); post(x+4,10.4,z+1.2,2.2,.62,0x5f7f88,.03,12)
  } else if(port==='ancona') {
    const x=22,z=2
    post(x,-.2,z,2,3.4,0xcdb48e,3,8); post(x,1.8,z,6.4,1.35,0xf0dfbd,1.05,8)
    post(x,8.2,z,.3,1.7,0xd8c39c,1.7,8); post(x,8.5,z,1.3,.75,0xffd27a,.75,8); post(x,9.8,z,1.1,1.2,0x9b4b34,.05,8)
    // A single-bay marble arch on steps, with an attic and engaged columns.
    const u=-9.6,v=-7.6
    box(u,.95,v,5.6,.4,2.9,0xd9ccb2); box(u,1.25,v,5,.3,2.4,0xe4d8bf)
    for(const d of [-1.55,1.55]) {
      box(u+d,3,v,1.35,3.4,1.6,0xe8dcc4); box(u+d,4.72,v,1.55,.2,1.8,0xd6c7a8)
      for(const e of [-.5,.5]) { post(u+d+e,1.5,v+.9,3,.15,0xf6eedb,.13,10); box(u+d+e,1.5,v+.9,.4,.2,.4,0xd6c7a8); box(u+d+e,4.55,v+.9,.4,.2,.4,0xd6c7a8) }
    }
    for(let i=0;i<9;i++) { const a=(i+.5)/9*Math.PI; box(u+Math.cos(a)*1.02,4.3+Math.sin(a)*.98,v,.34,.42,1.62,i===4?0xf7efdc:0xdccfb4) }
    box(u,5.62,v,4.6,.5,1.7,0xe8dcc4); box(u,5.95,v,5,.2,2.1,0xf4ead3)
    box(u,6.6,v,4.2,1.1,1.6,0xefe4cd); box(u,6.6,v+.82,2.9,.65,.05,0xcdbd9b); box(u,7.22,v,4.6,.18,1.9,0xf4ead3)
  } else if(port==='fiume') {
    box(-9.5,3.4,-8,2.8,5.4,2.8,0xd8cfbb); box(-9.5,1.1,-8,3.2,.6,3.2,0xb9ad95); box(-9.5,6.1,-8,3.2,.25,3.2,0xbfb298); post(-9.5,6.2,-8,2.7,2.1,0x5c6a60,.05,4)
    post(-9.5,8.8,-8,.8,.05,0xe6b44c); box(-9.5,5,-6.57,1.1,1.1,.08,0xf6f0dc); box(-9.5,5.12,-6.51,.07,.45,.04,shade); box(-9.35,5,-6.51,.35,.07,.04,shade)
    box(-9.5,1.9,-6.57,1.1,1.8,.08,shade); for(const d of [-1.3,1.3]) for(let i=0;i<5;i++) box(-9.5+d,1.6+i,-6.55,.35,.45,.1,0xbfb298)
  }
}

// Where a cell stands. Odd terraces are set a little to the right, so streets do not line up like a grid.
export const spotOf=i=>{ const r=rowOf(i); return {x:colOf(i)*5.7+(r%2?1.2:0),y:r?.77+(r-1)*.46:.75,z:r?-12.5-(r-1)*6:-4.3} }
// The front 1.805 units of the terrace are the public lane.
const middle=spotOf(cell(1,1))
export const precinct={x:middle.x,y:middle.y+.12,z:middle.z-.94}

// The cell under a point on the ground, or null.
export function cellAt(x,z) {
  const r=z>-7.6?0:Math.round((-12.3-z)/6)+1
  if(r<0||r>=ROWS||z>0) return null
  const c=Math.round((x-(r%2?1.2:0))/5.7)
  return Math.abs(c)>6?null:cell(r,c)
}
// A vacant cell near the quay is a kerbed meadow, staked and roped. Uphill it is rough grass and olives.
function meadow(k,i,place) {
  const {x,y,z}=spotOf(i),{box,post,pole}=k,shore=!rowOf(i)
  box(x,y,z,5.2,.06,4.4,shore?0xa9a468:0xa8a068)
  for(let j=0;j<(shore?70:34);j++) {
    const u=x+(k.random()-.5)*4.8,v=z+(k.random()-.5)*4,h=.12+k.random()*.24
    post(u,y,v,h,.11,[0x7f9150,0x97a05a,0xb3aa64,0x6d8348][j%4],.01,4)
    if(j%4===0) post(u,y+h*.8,v,.08,.07,[0xf0e6cf,0xe7bf4f,0xc95f6e,0xf0e6cf,0xb98ac0][j/4%5],.05,5)
  }
  if(shore) {
    for(const b of [-2.2,2.2]) for(let j=0;j<6;j++) box(x-2.25+j*.9,y+.05,z+b,.86,.14,.2,stone[(j+i)%4])
    for(const a of [-2.6,2.6]) for(let j=0;j<5;j++) box(x+a,y+.05,z-1.8+j*.9,.2,.14,.86,stone[(j+i+1)%4])
    for(const [a,b] of [[-2.5,-2.1],[2.5,-2.1],[-2.5,2.1],[2.5,2.1]]) post(x+a,y,z+b,.75,.07,timber)
    for(const b of [-2.1,2.1]) pole([x-2.5,y+.62,z+b],[x+2.5,y+.62,z+b],.022,0xead9ae)
    for(const a of [-2.5,2.5]) pole([x+a,y+.62,z-2.1],[x+a,y+.62,z+2.1],.022,0xead9ae)
  } else for(let j=0;j<2;j++) if(hash('tree',i*2+j)<.55) place(hash('kind',i+j)<.7?'olive':'cypress',x-1.4+j*2.7,z-.6+hash('z',i+j)*1.4,2+hash('w',i+j)*1.1,'town',y,0xe6ecd2,i)
}
// A paved way up to the next terrace, with treads at the back and a low wall each side.
function flight(k,i) {
  const {x,y,z}=spotOf(i),{box,post}=k
  box(x,y,z,5.4,.06,5,0xa8a068)
  for(let j=0;j<9;j++) for(let n=0;n<4;n++) box(x-1.23+n*.82+(j%2?.12:-.12),y+.05,z+2.5-j*.5,.8,.06,.47,stone[(j*3+n)%4])
  for(let j=0;j<4;j++) box(x,y+.07+j*.115,z-2.1-j*.3,3.3,.13,.34,j%2?0xe3cda6:0xf0dfbd)
  for(const side of [-1.85,1.85]) { box(x+side,y+.22,z-.1,.26,.44,5.3,0xd4b792); box(x+side,y+.46,z-.1,.36,.08,5.4,0xeadcb8) }
  for(const side of [-1.85,1.85]) { post(x+side,y+.5,z+2.4,.5,.22,0xc77b58,.28,8); post(x+side,y+.95,z+2.4,.42,.3,0x6f8a4a,.1,7) }
}
// What the captain owns, in the manner of the coast.
function cellWork(work,port) {
  const i=work.lot,k=kit(70+i,{still:true}),{x,y,z}=spotOf(i),{box,post,pole}=k,id='cell'+i,style=manner(port)[0]
  if(work.type==='steps'&&work.done) { flight(k,i); return k.finish(id) }
  box(x,y,z,5.2,.06,4.6,0xc7a878)
  if(work.done) {
    const s=sculptor(k)
    if(work.type==='warehouse') storehouse(s,style,x,y,z-.1)
    else if(work.type==='homes') house(s,style,design(port,style,hash(port,i+200)),x,y,z-.1)
    else WORKS[work.type](s,trimOf(style),x,y,z)
    return k.finish(id)
  }
  // Going up: a floor, walls in courses as far as the work has come, and poles tied around them.
  const share=work.share,high=.4+share*2.6
  k.as('block',()=>box(x,y+.17,z,4.2,.3,3.4,0xcdb48e))
  for(const a of [-2.2,-.75,.75,2.2]) for(const b of [-1.8,1.8]) post(x+a,y,z+b,3.7,.06,timber,.05,6)
  for(const h of [1.25,2.45,3.5]) { for(const b of [-1.8,1.8]) pole([x-2.45,y+h,z+b],[x+2.45,y+h,z+b],.045,0x9c6b41,.045,5); for(const a of [-2.2,2.2]) pole([x+a,y+h,z-2],[x+a,y+h,z+2],.045,0x9c6b41,.045,5) }
  k.as('plank',()=>{ for(const b of [1.62]) box(x,y+1.3,z+b,4.5,.06,.42,0xb98350); if(share>.5) box(x,y+2.5,z+1.62,4.5,.06,.42,0xb98350) })
  if(share>.1) k.as('block',()=>{ for(const [a,b,w,d] of [[0,1.2,3.7,.28],[0,-1.2,3.7,.28],[1.71,0,.28,2.4],[-1.71,0,.28,2.4]]) box(x+a,y+.3+high/2,z+b,w,high,d,0xe0c9a0); for(let j=0;j<4;j++) box(x-1.4+j*.95,y+.42+high,z+1.2,.44,.24,.28,0xd4bb90) })
  pole([x+.6,y,z+2.35],[x+.6,y+2.6,z+1.75],.04,timber,.04,5); pole([x+.95,y,z+2.35],[x+.95,y+2.6,z+1.75],.04,timber,.04,5); for(let j=1;j<9;j++) pole([x+.6,y+j*.28,z+2.35-j*.065],[x+.95,y+j*.28,z+2.35-j*.065],.025,timber,.025,4)
  k.as('block',()=>{ for(let j=0;j<7;j++) box(x-1.7+j%4*.42+(j>3?.2:0),y+.16+(j>3?.26:0),z+2.15,.38,.25,.3,[0xe0c9a0,0xd4bb90][j%2]) })
  return k.finish(id)
}

// Ports with a painted stone precinct of their own, in towers.mjs.
export const TOWERS=new Set(['quanzhou','nanjing'])
// Quayside trade and wall tints of the first nine ports.
const LOOK={
  venice:['cloth',[0xf7c4ae,0xeeb79c,0xffd9c2,0xe5b3a1]],fiume:['timber',[0xdde3e2,0xe8e4d8,0xcfd8d8,0xf0eadd]],
  zara:['salt',[0xffefdc,0xf0e9d9,0xffffff,0xedd9c6]],spalato:['fish',[0xfff1d5,0xf1e4c8,0xfffaf0,0xe6d6bb]],
  ragusa:['cloth',[0xfffaf0,0xf4ecdc,0xffffff,0xeae0cb]],valona:['pitch',[0xffffff,0xf4f1e4,0xf9efd8,0xe9ecec]],
  bari:['grain',[0xffffff,0xfff6e2,0xf6efe0,0xffeccf]],ancona:['grain',[0xf5d5b4,0xefc9a6,0xffe5c8,0xe7c8ab]],
  comisa:['fish',[0xfff0da,0xf3e6d2,0xffffff,0xe9dbc4]],
}

// How busy the quay looks, from 0 to 3, by loads handled in a week.
export const bustle=trade=>trade<12?0:trade<45?1:trade<110?2:3
// One building alone, to carry over the ground while a captain chooses.
export const sketch=(port,type,lot)=>cellWork({type,lot,done:true,share:1},port)
// houses and steps are cells of the townspeople. works is what the player owns, piers left out.
// A founded town opens as a camp, becomes a village and then looks like any other port of its country.
export const ageOf=(port,houses)=>!isFounded(port)||houses.length>11?'town':houses.length>4?'village':'camp'
function tent(k,x,y,z,w,d,paint) {
  const {quad,tri,pole,box}=k,h=w*.62,a=x-w/2,b=x+w/2,f=z+d/2,r=z-d/2
  k.as('wash',()=>{
    quad([a,y,f],[x,y+h,f],[x,y+h,r],[a,y,r],paint,[.8,1.05,1.05,.8]); quad([b,y,r],[x,y+h,r],[x,y+h,f],[b,y,f],paint,[.75,1,1,.75])
    // The front hangs open on one side.
    tri([a,y,f],[x-.12,y,f],[x,y+h,f],paint,[.7,.7,.95]); tri([x+w*.3,y,f],[b,y,f],[x,y+h,f],paint,[.7,.7,.95]); tri([x-.12,y,f-.05],[x+w*.3,y,f-.05],[x,y+h,f-.05],0x3b2a20,[.5,.5,.8])
  })
  pole([x,y,f+.03],[x,y+h+.3,f+.03],.045,timber); pole([a-.1,y+h,z].map((v,i)=>i===0?x:v),[x,y+h,f+.35],.04,timber)
  for(const e of [-1,1]) { pole([x+e*w/2,y+.02,f],[x+e*(w/2+.35),y,f+.3],.018,0xd9c49a,.018,4); box(x+e*(w/2+.35),y+.06,f+.3,.07,.16,.07,timber) }
}
// Solid ground and works, houses as rows of one design each, and the painted cards for trees, carts and people.
export function town(port,{bustle:stir=1,houses=OPENING[port].houses,steps=OPENING[port].steps,works=[]}={}) {
  const [trade,tones]=LOOK[port]??far.LOOK[port]
  works=works.filter(w=>typeof w.lot==='number')
  const age=ageOf(port,houses),camp=age==='camp'
  const top=reach({steps,works}),lived=houses.length>12
  const seed=[...port].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,7)>>>0
  const k=kit(seed,{still:true}),market=kit(seed+1,{still:true})
  const anchors=[],homes=[]
  const place=(kind,x,z,width,action='town',y=.78,tint=0xffffff,at=null)=>{
    anchors.push({kind,x,y,z,width,action,tint,cell:at})
  }
  const {box,random,post}=k,[style,holy,green]=manner(port)
  box(0,.04,-36,140,1.32,72,0xc3a179)
  if(camp) {
    // Trodden earth, and planks on piles where the boats land.
    box(0,.7,-7.2,140,.08,14,0xb79a6c)
    for(let j=0;j<3;j++) for(let i=-22;i<22;i++) k.as('plank',()=>box(i*3.1+j*1.1,.72,-.38-j*.6,3.06,.1,.57,[0xa97c4f,0x9a6f45,0xb58a5c][Math.floor(random()*3)]))
    for(let i=-44;i<44;i++) post(i*1.55,-.3,-.02,1.1,.13,timber)
  } else for(let j=0;j<24;j++) for(let i=-33;i<33;i++) {
    const x=i*1.08+j%2*.54
    const c=stone[Math.floor(random()*4)]
    box(x,.70,-.29-j*.59,1.064,.093,.576,c)
    if(j<2) box(x,.19+j*.29,-.03,1.064,.275,.17,c)
  }
  for(let x=-32;x<33;x+=2.4) {
    post(x,.74,-.33,.41,.1,0x574234)
    post(x,1.07,-.33,.09,.15,timber)
  }
  // Terraces hold a lane where one leads. Beyond them the hill is olives and scrub.
  for(let row=1;row<=ROWS;row++) {
    const y=.75+(row-1)*.46,z=-12.5-(row-1)*6,open=row<=Math.min(top,ROWS-1)
    box(0,y-.23,z,108,.45,6,open&&lived?0xc9ad82:0xa8a068)
    if(open&&!camp) {
      for(let i=-36;i<36;i++) for(let j=0;j<3;j++) box(i*1.08+j%2*.54,y+.005,z+2.68-j*.6,1.06,.03,.57,stone[Math.floor(random()*4)])
      for(let i=-27;i<27;i++) box(i*2+row%2,y-.2,z+3.03,1.95,.4,.1,stone[Math.floor(random()*4)])
      box(0,y+.05,z+3,108,.13,.24,0xeadcb8)
    } else box(0,y+.04,z+2.95,108,.14,.22,0xcdbf90)
  }
  const plant=(x,y,z,i)=>{
    if(green==='palm'&&hash('palm',i)<.5) palm(k,x,y,z,2.4+hash('ph',i)*1.4,random)
    else place(green!=='palm'&&hash('tree',i)>.48?'cypress':'olive',x,z,1.8+hash('tw',i)*1.65,'town',y,green==='palm'?0xc6e59a:0xffffff)
  }
  const settle=(i,x,y,z)=>{
    homes.push({style,v:design(port,style,hash(port,i+200)),x,y,z:z-.1,tint:tones[i%tones.length],tall:.95+hash(port,i+400)*.12,cell:i<CELLS?i:null})
    if(rowOf(i)) plant(x-2.9,y+.03,z+2.45,i)
  }
  for(let i=0;i<CELLS;i++) if(!RESERVED.has(i)&&!works.some(w=>w.lot===i)) {
    const {x,y,z}=spotOf(i)
    if(steps.includes(i)) flight(k,i)
    else if(houses.includes(i)) settle(i,x,y,z)
    else meadow(k,i,place)
  }
  // Beyond the plan the town, or the hill, goes on.
  for(let row=1;row<=ROWS;row++) for(const c of row===ROWS?[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6]:[-8,-7,7,8]) {
    const i=row*17+c+300,x=c*5.7+(row%2?1.2:0),y=.77+(row-1)*.46,z=-12.5-(row-1)*6
    if(TERRACES[port]>=row&&hash(port,i)>.12) settle(cell(1,0)+i,x,y,z)
    else if(hash(port,i)<.75) place(hash('kind',i)<.7?'olive':'cypress',x+hash('x',i)*2,z+hash('z',i)*2,2.2+hash('w',i)*1.6,'town',y,0xe6ecd2)
  }
  // Work is posted at the church, or at the landmark where there is none.
  const civic=kit(seed+2,{still:true})
  if(age==='town') {
    if(port!=='valona'&&holy==='church') church(sculptor(civic),-.1,.77,-11.6)
    industry(k,trade,place,TOWERS.has(port),port,market)
    landmark(civic,port)
    if(!(port in LOOK)) far.monument(civic,port,precinct)
    for(const x of [5.96,11.96]) storehouse(sculptor(market),style,x,.75,-6)
  } else {
    // The founder's hall, where work is posted.
    storehouse(sculptor(civic),style,-.1,.77,-11.6)
    civic.pole([2.9,.77,-9.4],[2.9,5.4,-9.4],.06,timber); civic.quad([2.95,4.4,-9.4],[4.3,4.3,-9.2],[4.3,5.1,-9.2],[2.95,5.2,-9.4],0xb23b34,[1,.85,.9,1.05])
    if(camp) {
      for(const [x,z,w,d,c] of [[6.4,-12.4,2.7,3,0xeadfc4],[10,-11.7,2.3,2.7,0xdccba6],[13.4,-12.6,2.6,3,0xf0e7d2]]) tent(k,x,.77,z,w,d,c)
      tent(market,6.4,.75,-5.6,3.3,3.2,0xe6d8b8)
      // Timber for the first houses.
      for(let j=0;j<3;j++) for(let i=0;i<5-j;i++) market.pole([10.2,.9+j*.24,-4.8-i*.3-j*.15],[13.4,.9+j*.24,-4.8-i*.3-j*.15],.14,0x9a6f45)
    } else {
      storehouse(sculptor(market),style,5.96,.75,-6)
      industry(k,trade,place,false,port,market)
    }
  }
  place('cypress',2.54,-4.71,2.44)
  if(!camp) place('stand',-8.55,-2.03,3.21,'market')
  place('merchants',-5.68,-2.12,.97,'market')
  if(!camp) place('flowers',1.77,-8.55,2.05)
  if(!camp) place('horse',.14,-5.51,3.19,'market')
  place('porter',.23,-1.83,.58,'market')
  place('porter',6.51,-.57,.57,'market')
  place('porter',9.92,-1.94,.55,'market')
  place('merchants',9.65,-.67,1.02,'market')
  // Carts and teams gather as cargo does.
  for(const [least,kind,x,z,width] of [[0,'cart',-1.62,-2.18,1.63],[1,'cart',-13.6,-1.5,1.76],[1,'team',7.52,-1.3,2.65],[2,'cart',12.46,-3.04,1.8],[2,'team',-20,-1,2.51],
    [3,'cart',15.6,-1.35,1.7],[3,'merchants',-10.9,-1.1,1],[3,'team',-16.6,-1.9,2.5],[3,'porter',3.9,-.62,.56]]) if(stir>=least) place(kind,x,z,width,'market')
  for(const [x,z,w] of [[-14,3.4,2.73],[5.76,6.54,2.65]])
    place('skiff',x,z,w,'market',-.115)
  for(const side of [-1,1]) {
    for(let i=0;i<10;i++) {
      const x=side*(18.3+i*3.8)
      // A sea wall or lighthouse stands here in some ports.
      if(side>0&&i<4&&(port==='ragusa'||port==='ancona'||far?.seaward(port)&&!(port in LOOK))) continue
      const z=i===0?1.45:2+Math.sin(i*1.43)*1.46+random()*1.8
      const width=i===0?3.73:3.54+random()*3.13
      place('rock',x,Math.max(z,width*.36),width,'shore',0,tones[i%4])
      if(i%3===1) place('rock',x-2*side,z+1.54,1.74,'shore',0,0xd4d8cd)
      if(i%2===0) place('olive',x,-.44,3.07)
    }
  }
  const lots=works.map(w=>cellWork(w,port))
  for(const x of [8.02,8.64,9.26]) {
    for(let i=0;i<2;i++) {
      const y=1.04+i*.59
      box(x,y,-3.43,.56,.56,.6,0xb0753e)
      for(const side of [-1,1]) {
        box(x,y+side*.23,-3.11,.57,.064,.062,timber)
        box(x+side*.24,y,-3.11,.062,.5,.06,timber)
      }
    }
  }
  if(!camp) crane(market,2.76,-1.77)
  for(let i=0;i<12;i++) {
    const x=4.32+i%4*.57,z=-1.54-Math.floor(i/4)*.62
    post(x,.75,z,.64,.23,0xaa6e3b,.25,9)
    for(const y of [.87,1.26]) post(x,y,z,.048,.255,shade,.255,9)
  }
  return {terrain:[k.finish('town'),market.finish('market'),civic.finish('log'),...lots],houses:rows(homes,'town'),homes,anchors}
}
