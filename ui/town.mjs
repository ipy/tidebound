import {Color} from 'three'
import {kit} from './kit.mjs'
import {LANES,REACH} from './porters.mjs'
import {cart,wagon,stall,skiff,pallet,sack,freight} from './quay.mjs'
import {coastOf} from './figures.mjs'
import {sculptor} from './sculpt.mjs'
import {mason} from './mason.mjs'
import {WORKS,trimOf,bench,mansion} from './works.mjs'
import {course,CORNER,HEAD,STORES,middle,paving,yard} from './center.mjs'
import {learn,designs,house,storehouse,church,rows,doorOf} from './dwellings.mjs'
import {COLS,ROWS,CELLS,RESERVED,OPENING,TERRACES,cell,rowOf,colOf,hash,reach} from '../sim/region/ground.mjs'
import {PORTS,BUILDINGS} from '../sim/region/data.mjs'
import {isFounded} from '../sim/region/founded.mjs'

// The first nine towns are drawn from this file. The architecture of every other coast follows once it is needed.
let far=null,coming=null
export const drawable=port=>port in LOOK||far!==null
export const reachAbroad=()=>coming??=import('./abroad.mjs').then(m=>{ far=m; learn(m) },e=>{ coming=null; throw e })
// What grows where the olive and the cypress of the Mediterranean do not.
const WOODS={north:{olive:'broadleaf',cypress:'fir'},palm:{olive:'broadleaf',cypress:'broadleaf'}}
const manner=port=>port in LOOK?['painted','church','med']:far.STYLES[port]
const palm=(...a)=>far.palm(...a)
// Ports where only some of a manner's designs are at home.
const LOCAL={quanzhou:[0,1],nanjing:[2,0,2]}
const design=(port,style,n)=>{ const own=LOCAL[port]; return own?own[Math.floor(n*own.length)]:Math.floor(n*designs(style)) }
const timber=0x70432f,pale=0xffedc7,shade=0x3c3430
const stone=[0xd4b792,0xe3c69f,0xc9ad90,0xdabd97]

// The treadwheel crane: a braced frame, a wheel men walk in, a jib with an iron-bound tip, and a net of bales on the hook.
function crane(plain,x,z) {
  const s=sculptor(plain),y=.76,oak=0xa87a4a,pale=0xc09258,dark=0x6b4a30,iron=0x4a4039,at=([a,b,c])=>[a+x,b+y,c+z]
  const beam=(a,b,r,c=oak,n=7)=>s.pole(at(a),at(b),r,c,r*.92,n)
  s.as('board',()=>{ for(const e of [-.62,.62]) s.box(x+e,y+.1,z,.2,.2,2.5,oak); for(const e of [-1.05,1.05]) s.box(x,y+.12,z+e,1.4,.16,.18,oak) })
  for(const e of [-.62,.62]) {
    for(const d of [-1,1]) { beam([e,.18,d],[e,3.05,0],.095); beam([e,.95,d*.72],[e,.95,-d*.05],.05,dark) }
    s.pole(at([e-.13,1.5,0]),at([e+.13,1.5,0]),.13,iron,.13,10)
  }
  // Rims, treads and spokes.
  const n=20,p=(e,i,r)=>{ const t=i/n*Math.PI*2; return [e,1.5+r*Math.cos(t),r*Math.sin(t)] }
  s.as('wood',()=>{ for(const e of [-.42,.42]) for(let i=0;i<n;i++) { s.quad(at(p(e+.05,i,1.24)),at(p(e+.05,i+1,1.24)),at(p(e+.05,i+1,1.06)),at(p(e+.05,i,1.06)),pale); s.quad(at(p(e-.05,i,1.06)),at(p(e-.05,i+1,1.06)),at(p(e-.05,i+1,1.24)),at(p(e-.05,i,1.24)),pale); s.quad(at(p(e-.05,i,1.24)),at(p(e-.05,i+1,1.24)),at(p(e+.05,i+1,1.24)),at(p(e+.05,i,1.24)),pale); s.quad(at(p(e+.05,i,1.06)),at(p(e+.05,i+1,1.06)),at(p(e-.05,i+1,1.06)),at(p(e-.05,i,1.06)),dark) } })
  s.as('board',()=>{ for(let i=0;i<n*2;i+=1) { const a=p(-.4,i/2+.04,1.1),b=p(-.4,i/2+.4,1.1),q=v=>[-v[0],v[1],v[2]]; s.quad(at(b),at(a),at(q(a)),at(q(b)),i%2?pale:oak,.8); s.quad(at(a),at(b),at(q(b)),at(q(a)),i%2?pale:oak) } })
  for(const e of [-.42,.42]) for(let i=0;i<3;i++) beam(p(e,i*3.33+1,1.08),p(e,i*3.33+11,1.08),.04,dark,5)
  beam([-.8,1.5,0],[.8,1.5,0],.085,dark,8)
  // The jib reaches over the water side of the quay.
  const foot=[0,2.75,-.9],tip=[-1.7,4.45,3.05]
  beam(foot,tip,.12,oak,8); beam([0,1.9,.35],[-1.02,3.72,1.42],.07); beam([-.62,3,0],[.62,3,0],.1)
  for(const t of [.12,.55,.94]) { const a=foot.map((v,i)=>v+(tip[i]-v)*t),b=foot.map((v,i)=>v+(tip[i]-v)*(t+.02)); s.pole(at(a),at(b),.135,iron,.135,8) }
  s.pole(at([tip[0]-.05,4.36,3.02]),at([tip[0]+.05,4.36,3.02]),.13,dark,.13,12)
  const rope=0xcdb27a; s.pole(at([0,1.62,0]),at([tip[0],4.5,3.0]),.022,rope,.022,5); s.pole(at([tip[0],4.34,3.14]),at([tip[0],1.62,3.14]),.022,rope,.022,5)
  // A sling board with a chest and two bales.
  const [u,v]=[x+tip[0],z+3.14],bed=y+1.0
  for(const a of [-1,1]) for(const b of [-1,1]) s.pole([u,y+1.62,v],[u+a*.36,bed,v+b*.3],.014,rope,.014,4)
  s.as('board',()=>s.box(u,bed,v,.8,.06,.68,oak)); s.crate(u-.17,bed+.03,v,.4); sack(s,u+.2,bed+.03,v-.02); sack(s,u+.16,bed+.17,v)
}

// Civic silhouettes. These are period-inspired inventions, not surveys of real buildings.
function landmark(plain,port) {
  const k=mason(plain)
  const {box,post,pole}=k
  const merlons=(x,y,z,r,n)=>{ for(let i=0;i<n;i++) { const a=i/n*2*Math.PI; box(x+Math.cos(a)*r,y,z+Math.sin(a)*r,.55,.7,.55,0xd9bf97) } }
  if(port==='venice') {
    const [x,z]=CORNER
    for(let i=0;i<3;i++) course(plain,x,.77+i*.23,z,{sides:4,out:1.68-i*.16,h:.23,depth:.5,stones:4,paint:i%2?0xe2d3b0:0xeadcbd})
    // Brick in running bond on the two faces in view, between raised strips that meet in small arches, with slit windows.
    const brick=[0xc98263,0xc0775a,0xd08d6c,0xb87053,0xca8868],top=6,out=1.12
    box(x,3.75,z,2.2,4.5,2.2,0xa9694f)
    const lay=(u,v,w,h,d,c,t)=>{ const q=(a,b)=>[x+a,b,z+d],r=(a,b)=>[x+d,b,z-a]; k.quad(q(u,v),q(u+w,v),q(u+w,v+h),q(u,v+h),c,t); k.quad(r(u,v),r(u+w,v),r(u+w,v+h),r(u,v+h),c,t*.97) }
    for(let r=0;r<30;r++) for(let j=0;j<8;j++) {
      const w=.285,u=Math.max(-1.1,-1.24+j*w+(r%2)*w/2),e=Math.min(1.1,-1.24+(j+1)*w+(r%2)*w/2)
      if(e-u>.05) lay(u,1.5+r*.15,e-u-.014,.136,out,brick[(r*3+j*7+(r*j)%4)%5],.95+((r*5+j*3)%7)*.018)
    }
    for(const d of [-1.02,-.34,.34,1.02]) { box(x+d,3.6,z+1.14,.17,4.2,.09,0xd29474); box(x+1.14,3.6,z+d,.09,4.2,.17,0xd29474) }
    for(let i=0;i<3;i++) for(let n=0;n<8;n++) { const c=-.68+i*.68,p=t=>[c-Math.cos(t)*.255,5.66+Math.sin(t)*.255],[a,b]=[p(n*Math.PI/8),p((n+1)*Math.PI/8)]
      k.quad([x+a[0],a[1],z+1.185],[x+b[0],b[1],z+1.185],[x+b[0],top,z+1.185],[x+a[0],top,z+1.185],0xd29474,1); k.quad([x+1.185,a[1],z-a[0]],[x+1.185,b[1],z-b[0]],[x+1.185,top,z-b[0]],[x+1.185,top,z-a[0]],0xd29474,.97) }
    const tower=sculptor(k)
    for(let i=0;i<3;i++) for(const [o,right] of [[[x-.13,2.2+i*1.35,z+1.13],[1,0,0]],[[x+1.13,2.2+i*1.35,z+.13],[0,0,-1]]]) tower.opening(o,right,{x:0,y:0,w:.26,h:.66,deep:-.006,face:'leaded',bare:true,arch:1,stones:5,lit:i===1},0xeadcbd,'block')
    box(x,6.12,z,2.8,.2,2.8,pale); box(x,6.3,z,2.55,.18,2.55,0xe2d3b0)
    box(x,7.05,z,1.5,1.4,1.5,0x4b3b34)
    for(let j=0;j<4;j++) { const s=-1.05+j*.7; for(const e of [-1,1]) { post(x+s,6.4,z+e*1.05,1.2,.1,pale); post(x+e*1.05,6.4,z+s,1.2,.1,pale) } }
    box(x,7.72,z,2.7,.24,2.7,pale); box(x,8.15,z,2.1,.65,2.1,0xd08a68); box(x,8.52,z,2.4,.14,2.4,pale)
    { const top=[x,11.2,z],q=[[-1.08,1.08],[1.08,1.08],[1.08,-1.08],[-1.08,-1.08]].map(([a,b])=>[x+a,8.6,z+b])
      for(let i=0;i<4;i++) k.tri(q[i],q[(i+1)%4],top,[0x7fae9b,0x6a9a8a,0x6a9a8a,0x7fae9b][i]) }
    post(x,11.1,z,.6,.05,0xe6b44c)
    for(let i=0;i<9;i++) if(i!==4) {
      // Mooring poles wear the colors of a house, wound around them, and a gilded knob.
      const u=-31+i*7.4,c=i%2?0xb2432f:0x2f5f7c
      for(const [a,z,h] of [[u,2.4,2.6],[u+.6,2.9,2.25]]) { const at=(t,j)=>{ const q=j/8*Math.PI*2; return [a+Math.cos(q)*.09,-.4+t,z+Math.sin(q)*.09] }
        k.soft(()=>{ for(let j=0;j<8;j++) for(let n=-2;n<h/.28;n++) { const f=(n+j/4)*.28,g=(n+1+j/4)*.28,cut=v=>Math.max(0,Math.min(h,v)); if(g>0&&f<h) k.quad(at(cut(f),j),at(cut(f+.07),j+1),at(cut(g+.07),j+1),at(cut(g),j),n&1?0xeadfc6:c) } },70)
        k.soft(()=>{ for(const [y,b,r,q] of [[h,.05,.09,.12],[h+.05,.07,.12,.12],[h+.12,.08,.12,.02]]) post(a,-.4+y,z,b,r,0xd9a84c,q,10) },70) } }
  } else if(port==='ragusa') {
    post(22,-.2,2.2,5.4,4,0xd8bd92,3.5,18); post(22,5.2,2.2,.5,3.8,0xe6cfa6,3.8,18); merlons(22,6,2.2,3.5,16)
    post(22,5.4,2.2,3.2,1.5,0xd2b68b,1.4,14); merlons(22,8.9,2.2,1.25,8)
    box(36,2.4,-1.2,22,4.8,1.6,0xd6bb90)
    for(let i=0;i<14;i++) box(26+i*1.6,5.1,-.6,.8,.7,.5,0xe0c79c)
  } else if(port==='valona') {
    const [x,z]=[HEAD[0]-.5,HEAD[1]]
    // A lead dome on a windowed drum over one square hall, with a porch of three small domes toward the square.
    const t=sculptor(plain),{PI,cos,sin}=Math,LEAD=0x8296a0,GOLD=0xd9a84c
    const spun=(x,z,rows,paint,n=24,skin='wash')=>t.soft(()=>t.as(skin,()=>{ for(let j=1;j<rows.length;j++) for(let i=0;i<n;i++) { const at=([y,r],i)=>[x+cos(i/n*2*PI)*r,y,z+sin(i/n*2*PI)*r]; t.quad(at(rows[j-1],i+1),at(rows[j-1],i),at(rows[j],i),at(rows[j],i+1),paint) } }),46)
    const dome=(x,y,z,r,h,n)=>{ const at=(v,i,o=0)=>{ const a=v*PI/2; return [x+cos(i/n*2*PI)*(r*cos(a)+o),y+h*sin(a)**.94,z+sin(i/n*2*PI)*(r*cos(a)+o)] }
      t.soft(()=>{ for(let j=0;j<8;j++) for(let i=0;i<n;i++) t.quad(at(j/8,i+1),at(j/8,i),at((j+1)/8,i),at((j+1)/8,i+1),LEAD,[.86+j*.02,.86+j*.02,.88+j*.02,.88+j*.02]) },60)
      // Raised seams of the lead sheets.
      if(r>1) for(let i=0;i<n;i+=2) for(let j=0;j<7;j++) t.pole(at(j/8,i,.01),at((j+1)/8,i,.01),.022,0x71858f,.02,3)
      spun(x,z,[[y+h-.03,.05*r+.03],[y+h+.12,.09],[y+h+.2,.03],[y+h+.34,.08],[y+h+.44,.02],[y+h+.8,.012]],GOLD,8) }
    box(x,3,z-.3,5.6,4.2,4.6,0xf2e6cb); t.as('block',()=>{ t.box(x,5.17,z-.3,5.9,.16,4.9,0xe6d8b8); t.box(x,5.31,z-.3,6.05,.12,5.05,0xf4ead2); t.box(x,5.5,z-.3,5.7,.28,4.7,0xe0d0ac) })
    spun(x,z-.3,[[5.6,2.42],[5.66,2.42],[5.7,2.3],[6.5,2.3],[6.54,2.42],[6.64,2.42],[6.68,2.3]],0xeadcbd,28,'lime')
    for(let i=0;i<9;i++) { const a=PI*(i*.105-.1); t.opening([x+cos(a)*2.3-sin(a)*.17,5.78,z-.3+sin(a)*2.3+cos(a)*.17],[sin(a),0,-cos(a)],{x:0,y:0,w:.34,h:.62,deep:-.03,face:'leaded',bare:true,arch:1,trim:null,sill:false,lit:i%3===1},0xf4ead2,'block') }
    dome(x,6.62,z-.3,2.34,1.95,28)
    for(const u of [-1,1]) for(const v of [-1,1]) spun(x+u*2.4,z-.3+v*1.9,[[5.6,.34],[6.1,.3],[6.14,.38],[6.24,.34],[6.6,.05],[6.62,.02]],LEAD,10)
    const q=z+3.05
    t.as('block',()=>{ t.box(x,.9,q,5.8,.22,2.1,0xe0d0ac); t.box(x,3.72,q,5.8,.34,2,0xf0e4c8); t.box(x,3.93,q,6,.1,2.2,0xf7eed8) })
    for(const u of [-1.9,0,1.9]) dome(x+u,3.96,q,.82,.62,16)
    for(const u of [-2.7,-.95,.95,2.7]) spun(x+u,q+.82,[[1,.2],[1.1,.2],[1.16,.13],[3.0,.115],[3.06,.19],[3.24,.22],[3.56,.24]],0xf4ead2,12)
    for(const [c,w] of [[-1.825,1.55],[0,1.7],[1.825,1.55]]) t.as('block',()=>{ for(let i=0;i<8;i++) { const f=v=>[x+c-cos(v*PI/8)*w/2,2.95+sin(v*PI/8)*.6,q+.99],g=v=>[f(v)[0],3.58,q+.99]; t.quad(f(i),f(i+1),g(i+1),g(i),i%2?0xd9a48a:0xf4ead2) } })
    t.opening([x-.5,1.02,z+2.02],[1,0,0],{x:0,y:0,w:1,h:1.85,deep:-.02,face:'oak',bare:true,arch:1,stones:9},0xf4ead2,'block')
    // The minaret: a faceted foot, a slender shaft, a gallery on carved rings and a tall lead cap.
    const [m,n]=[x+4,z+1.2]
    spun(m,n,[[.77,.95],[1.5,.95],[1.62,.86],[2.3,.84],[2.9,.6]],0xe9dcbe,8,'block'); spun(m,n,[[2.9,.6],[3,.62],[3.06,.56],[8,.5]],0xf6ecd5,16,'block')
    spun(m,n,[[7.9,.5],[8.02,.58],[8.1,.58],[8.2,.72],[8.28,.72],[8.4,.9],[8.5,.92],[8.96,.92],[8.98,.84],[8.6,.82],[8.58,.44]],0xf4e8cc,16); spun(m,n,[[8.5,.44],[10.2,.42],[10.28,.52],[10.36,.5]],0xf6ecd5,16)
    t.soft(()=>{ for(let i=0;i<16;i++) { const at=(r,y,i)=>[m+cos(i/16*2*PI)*r,y,n+sin(i/16*2*PI)*r]; t.quad(at(.5,10.34,i+1),at(.5,10.34,i),at(.03,12.4,i),at(.03,12.4,i+1),LEAD) } },60)
    spun(m,n,[[12.36,.04],[12.48,.09],[12.56,.03],[12.68,.07],[12.76,.02],[13.1,.012]],GOLD,8)
  } else if(port==='ancona') {
    const x=22,z=2
    const t=sculptor(plain)
    // A round mole of dressed stone in three drawn-in rings, then the eight-sided tower with its lit slits.
    t.soft(()=>t.as('block',()=>{ for(const [y,h,r,q] of [[-.4,1,3.5,3.35],[.6,.16,3.5,3.5],[.76,.7,3.15,3.05],[1.46,.14,3.2,3.2]]) t.post(x,y,z,h,r,0xe0ceac,q,28) }),40)
    post(x,1.6,z,.5,1.6,0xe9dcbe,1.5,8); post(x,1.8,z,6.4,1.35,0xf0dfbd,1.05,8); post(x,4.6,z,.14,1.3,0xf7eed8,1.3,8)
    for(const [y,r] of [[2.6,1.24],[5.4,1.1]]) t.opening([x-.16,y,z+r-.03],[1,0,0],{x:0,y:0,w:.32,h:.72,deep:-.03,face:'leaded',bare:true,arch:1,stones:5,lit:true},0xf7eed8,'block')
    post(x,8.2,z,.3,1.7,0xd8c39c,1.7,8); post(x,8.5,z,1.3,.75,0xffd27a,.75,8); post(x,9.8,z,1.1,1.2,0x9b4b34,.05,8)
    // A single-bay marble arch on steps, with an attic and engaged columns.
    const u=CORNER[0]+1.1,v=-4.6
    box(u,.95,v,5.6,.4,2.9,0xd9ccb2); box(u,1.25,v,5,.3,2.4,0xe4d8bf)
    for(const d of [-1.55,1.55]) {
      box(u+d,3,v,1.35,3.4,1.6,0xe8dcc4); box(u+d,4.72,v,1.55,.2,1.8,0xd6c7a8)
      for(const e of [-.5,.5]) { post(u+d+e,1.5,v+.9,3,.15,0xf6eedb,.13,10); box(u+d+e,1.5,v+.9,.4,.2,.4,0xd6c7a8); box(u+d+e,4.55,v+.9,.4,.2,.4,0xd6c7a8) }
    }
    for(let i=0;i<9;i++) { const a=(i+.5)/9*Math.PI; box(u+Math.cos(a)*1.02,4.3+Math.sin(a)*.98,v,.34,.42,1.62,i===4?0xf7efdc:0xdccfb4) }
    box(u,5.62,v,4.6,.5,1.7,0xe8dcc4); box(u,5.95,v,5,.2,2.1,0xf4ead3)
    box(u,6.6,v,4.2,1.1,1.6,0xefe4cd); box(u,6.6,v+.82,2.9,.65,.05,0xcdbd9b); box(u,7.22,v,4.6,.18,1.9,0xf4ead3)
  } else if(port==='fiume') {
    const [x,z]=CORNER
    box(x,3.4,z,2.8,5.4,2.8,0xd8cfbb); box(x,1.1,z,3.2,.6,3.2,0xb9ad95); box(x,6.1,z,3.2,.25,3.2,0xbfb298); post(x,6.2,z,2.7,2.1,0x5c6a60,.05,4)
    post(x,8.8,z,.8,.05,0xe6b44c); box(x,5,z+1.43,1.1,1.1,.08,0xf6f0dc); box(x,5.12,z+1.49,.07,.45,.04,shade); box(x+.15,5,z+1.49,.35,.07,.04,shade)
    box(x,1.9,z+1.43,1.1,1.8,.08,shade); for(const d of [-1.3,1.3]) for(let i=0;i<5;i++) box(x+d,1.6+i,z+1.45,.35,.45,.1,0xbfb298)
  }
}

// Where a cell stands. Odd terraces are set a little to the right, so streets do not line up like a grid.
export const spotOf=i=>{ const r=rowOf(i); return {x:colOf(i)*5.7+(r%2?1.2:0),y:r?.77+(r-1)*.46:.75,z:r?-12.5-(r-1)*6:-4.3} }
// The front 1.805 units of the terrace are the public lane.
const terrace=spotOf(cell(1,1))
export const precinct={x:terrace.x,y:terrace.y+.12,z:terrace.z-.94}

// The cell under a point on the ground, or null.
export function cellAt(x,z) {
  const r=z>-7.6?0:Math.round((-12.3-z)/6)+1
  if(r<0||r>=ROWS||z>0) return null
  const c=Math.round((x-(r%2?1.2:0))/5.7)
  return Math.abs(c)>6?null:cell(r,c)
}
// A vacant cell near the quay is a kerbed meadow, staked and roped. Uphill it is rough grass and olives.
const UP=[[0,1,0],[0,1,0],[0,1,0]]
function meadow(k,i,place) {
  const {x,y,z}=spotOf(i),{box,post,pole}=k,shore=!rowOf(i)
  box(x,y,z,5.2,.06,4.4,shore?0xa9a468:0xa8a068)
  for(let j=0;j<(shore?70:34);j++) {
    const u=x+(k.random()-.5)*4.8,v=z+(k.random()-.5)*4,h=.16+k.random()*.22,green=[0x7f9150,0x97a05a,0xb3aa64,0x6d8348][j%4]
    // Blades fan out across the view, the way a pen flicks them.
    for(const [lean,tall] of [[-.8,.7],[-.25,1],[.35,.9],[.95,.6]]) { const a=u+lean*.05,b=u+lean*h*.6; k.tri([a-.022,y+.03,v+.01],[a+.022,y+.03,v-.01],[b,y+.03+h*tall,v-lean*h*.27],green,[.78,.78,1.12],undefined,UP) }
    if(j%4===0) { const f=y+h+.03,c=[0xf0e6cf,0xe7bf4f,0xc95f6e,0xf0e6cf,0xb98ac0][j/4%5]; for(const [a,b] of [[0,0],[.1,-.03],[-.07,.05]]) k.quad([u+a-.045,f+b,v],[u+a,f+b-.045,v+.02],[u+a+.045,f+b,v],[u+a,f+b+.045,v-.02],c,1,undefined,[UP[0],UP[0],UP[0],UP[0]]) }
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
// Poles tied around the two sides in view, with planks where the masons stand, a ladder and dressed stone.
function scaffold(k,x,y,z,top) {
  const {box,pole,post}=k,high=Math.max(1.5,Math.min(4.6,top*.72)),tie=0xa87a4c,F=z+2.02,R=x+2.5
  for(const a of [-2.35,-.8,.8,2.5]) post(x+a,y,F,high+.3,.05,0x8a5a38,.04,6)
  for(const b of [-1.6,.2]) post(R,y,z+b,high+.3,.05,0x8a5a38,.04,6)
  for(let h=1.35;h<high+.2;h+=1.35) {
    pole([x-2.55,y+h,F],[R+.15,y+h,F],.035,tie,.035,5); pole([R,y+h,z-1.75],[R,y+h,F+.15],.035,tie,.035,5)
    k.as('plank',()=>{ box(x,y+h+.05,F-.2,4.8,.05,.34,0xc79a62); box(R-.18,y+h+.05,z+.1,.32,.05,3.5,0xc79a62) })
  }
  for(const e of [0,.34]) pole([x+1.3+e,y,F+.5],[x+1.3+e,y+2.1,F+.06],.035,timber,.03,5); for(let j=1;j<8;j++) pole([x+1.3,y+j*.26,F+.5-j*.054],[x+1.64,y+j*.26,F+.5-j*.054],.022,timber,.022,4)
  k.as('block',()=>{ for(let j=0;j<6;j++) box(x-1.9+j%3*.42+(j>2?.2:0),y+.16+(j>2?.26:0),F+.3,.38,.25,.3,[0xe0c9a0,0xd4bb90][j%2]) })
}
// A building that goes up: the thing itself, to be shown as far as share says, and what stands around it.
function rising(name,{x,y,z},share,make,base=y) {
  const whole=kit(7,{still:false}),around=kit(9,{still:true}); make(sculptor(whole))
  const mesh=whole.finish(name); mesh.geometry.computeBoundingBox()
  const top=mesh.geometry.boundingBox.max.y-base
  around.box(x,y,z,5.2,.06,4.6,0xc7a878); if(top>1.5) scaffold(around,x,y,z,top)
  // The poles are always one stage ahead of the walls.
  const poles=around.finish(name); poles.userData.grow={from:y+1.7,to:y+top+1.7,share}
  mesh.userData.grow={from:y+.1,to:y+top+.05,share}
  return [poles,mesh]
}
// What the captain owns, in the manner of the coast.
function cellWork(work,port) {
  const i=work.lot,k=kit(70+i,{still:true}),at=spotOf(i),{x,y,z}=at,id='cell'+i,style=manner(port)[0],old=()=>design(port,style,hash(port,i+200))
  const make=s=>{
    if(work.type==='warehouse') storehouse(s,style,x,y,z-.1)
    else if(work.type==='homes'&&work.rank===2) mansion(s,trimOf(style),x,y,z,i)
    else if(work.type==='homes') { house(s,style,old(),x,y,z-.1); if(work.rank) bench(s,trimOf(style),x,y,z) }
    else (WORKS[work.type]??far.CRAFTS[work.type])(s,trimOf(style),x,y,z)
  }
  if(work.type==='steps'&&work.done) { flight(k,i); return [k.finish(id)] }
  if(!work.done&&!(work.type==='homes'&&work.rank)) return work.type==='steps'?rising(id,at,work.share,s=>flight(s,i)):rising(id,at,work.share,make)
  k.box(x,y,z,5.2,.06,4.6,0xc7a878)
  if(work.done) make(sculptor(k))
  // A row being raised keeps its house, with builders' poles up to the eaves.
  else { house(sculptor(k),style,old(),x,y,z-.1); scaffold(k,x,y,z,6) }
  return [k.finish(id)]
}
// The house that stands on a plot of the townspeople: always the same one.
const homeOf=(port,i)=>{ const [style]=manner(port),tones=(LOOK[port]??far.LOOK[port])[1]; return {style,v:design(port,style,hash(port,i+200)),tint:tones[i%tones.length],tall:.95+hash(port,i+400)*.12} }
// That house, just begun.
export function building(port,i) {
  const at=spotOf(i),{style,v,tint,tall}=homeOf(port,i),made=rising('town',at,0,s=>house(s,style,v,0,0,0),0),mesh=made[1],geometry=mesh.geometry,{r,g,b}=new Color(tint),color=geometry.attributes.color
  geometry.scale(1,tall,1).translate(at.x,at.y,at.z-.1); for(let n=0;n<color.count;n++) color.setXYZ(n,color.getX(n)*r,color.getY(n)*g,color.getZ(n)*b)
  return made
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

// The catalog key for a part of a town that quarter() found, or null where nothing special stands.
const NEAR={venice:{head:'church',bay:'poles'},fiume:{head:'church'},zara:{head:'church'},spalato:{head:'church'},ragusa:{head:'church'},valona:{head:'mosque'},bari:{head:'church'},ancona:{head:'church',bay:'lighthouse'},comisa:{head:'church'}}
// Landmarks with a name of their own.
const FAMOUS={corner:'venice ancona fiume seville brindisi',bay:'ragusa alexandria genoa seville lisbon london danzig elmina santodomingo lubeck malindi basra cochin hakata sakai japara',head:'constantinople nanjing quanzhou hirado trebizond benin naha',hill:'benin cairo ternate naples leith saotome banda kagoshima hoian campeche'}
export const nameOf=(port,part,houses)=>{
  if(part==='yard') return 'yard.'+(LOOK[port]??far.LOOK[port])[0]
  if(['square','stores','crane','stall'].includes(part)) return part
  if(part==='head'&&ageOf(port,houses)!=='town') return 'founder'
  if(FAMOUS[part].split(' ').includes(port)) return port+'.'+part
  return (NEAR[port]??far.names(port))[part]??null
}

// Dyes for the cloth over a stall: madder, woad, weld, moss and plum.
const AWNINGS=[0xc8503c,0x4f7f8a,0xd39a35,0x6f8a4a,0x8a4f6a]
// How busy the quay looks, from 0 to 3, by loads handled in a week.
export const bustle=trade=>trade<12?0:trade<45?1:trade<110?2:3
// One building alone, to carry over the ground while a captain chooses.
export const sketch=(port,type,lot)=>cellWork({type,lot,done:true,share:1},port)[0]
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
// Solid ground and works, houses as rows of one design each, painted cards for trees, and where people stand.
export function town(port,{bustle:stir=1,houses=OPENING[port].houses,steps=OPENING[port].steps,works=[],begun=[],guest=null,fine=false}={}) {
  const [trade,tones]=LOOK[port]??far.LOOK[port]
  works=works.filter(w=>typeof w.lot==='number')
  const age=ageOf(port,houses),camp=age==='camp'
  const top=reach({steps,works}),lived=houses.length>12
  const seed=[...port].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,7)>>>0
  const k=kit(seed,{still:true}),market=kit(seed+1,{still:true})
  const anchors=[],homes=[],folk=[],goods=kit(seed+3,{still:true}),pair=(x,z,yaw)=>{ const [c,s]=[Math.cos(yaw)*.3,Math.sin(yaw)*.3]; folk.push({role:'merchant',x:x-c,y:.77,z:z+s,yaw:yaw-.35,act:'talk'},{role:'merchant',x:x+c,y:.77,z:z-s,yaw:yaw+Math.PI+.35,act:'listen'}) }
  const place=(kind,x,z,width,action='town',y=.78,tint=0xffffff,at=null)=>{
    anchors.push({kind:WOODS[manner(port)[2]]?.[kind]??kind,x,y,z,width,action,tint,cell:at})
  }
  const {box,random,post}=k,[style,holy,green]=manner(port)
  box(0,.04,-22,160,1.32,44,0xc3a179)
  // The hill goes on behind the last terrace, with trees where nothing else stands.
  k.as('wash',()=>box(0,1.6,-88,190,2.9,86,['flat','tower','kasbah'].includes(style)?0xc2a36c:0x9aa062))
  if(camp) {
    // Trodden earth, and planks on piles where the boats land.
    box(0,.7,-7.2,140,.08,14,0xb79a6c)
    for(let j=0;j<3;j++) for(let i=-22;i<22;i++) k.as('plank',()=>box(i*3.1+j*1.1,.72,-.38-j*.6,3.06,.1,.57,[0xa97c4f,0x9a6f45,0xb58a5c][Math.floor(random()*3)]))
    for(let i=-44;i<44;i++) post(i*1.55,-.3,-.02,1.1,.13,timber)
  } else paving(k,stone,style)
  for(let x=-32;x<33;x+=2.4) {
    // Cast bollards, worn round, with a turn of rope on every other one. A painting is drawn once and can afford them rounder.
    const ring=(rows,paint,n=fine?24:9)=>k.soft(()=>{ for(let j=1;j<rows.length;j++) for(let i=0;i<n;i++) { const at=([y,r],i)=>[x+Math.cos(i/n*Math.PI*2)*r,y,-.33+Math.sin(i/n*Math.PI*2)*r]; k.quad(at(rows[j-1],i+1),at(rows[j-1],i),at(rows[j],i),at(rows[j],i+1),paint) } },70)
    ring(fine?[[.75,.17],[.78,.135],[.84,.107],[.94,.099],[1.02,.105],[1.06,.13],[1.09,.155],[1.13,.158],[1.165,.135],[1.19,.085],[1.2,0]]:[[.75,.17],[.83,.105],[1.03,.1],[1.09,.16],[1.16,.13],[1.2,0]],0x5c4a3e)
    if(Math.round(x/2.4)%2===0) ring([[.87,.11],[.9,.14],[.93,.115],[.96,.14],[.99,.11]],0xb99a64)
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
    else place(green!=='palm'&&hash('tree',i)>.48?'cypress':'olive',x,z,1.8+hash('tw',i)*1.65,'town',y,green==='palm'?0xe6f6c4:0xffffff)
  }
  const settle=(i,x,y,z)=>{
    homes.push({...homeOf(port,i),x,y,z:z-.1,cell:i<CELLS?i:null})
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
  const trees=['flat','tower','kasbah'].includes(style)?6:20
  for(let i=0;i<trees;i++) place(hash('wood',i)<.6?'olive':'cypress',-46+i*92/trees+hash('wx',i)*4,-47-hash('wz',i)*17,2.6+hash('ww',i)*1.8,'town',3.05,0xdde6c4)
  // Work is posted at the head of the square, or at the corner landmark where a painted precinct fills the terrace.
  const civic=kit(seed+2,{still:true}),[hx,hz]=HEAD
  if(age==='town') {
    if(port!=='valona'&&holy==='church') church(sculptor(civic),hx+.1,.77,hz+.05)
    landmark(civic,port)
    if(!(port in LOOK)) far.monument(civic,port,precinct)
    for(const [x,y,z] of STORES.slice(0,TOWERS.has(port)?1:2)) storehouse(sculptor(market),style,x,y,z)
  } else {
    // The founder's hall, where work is posted.
    storehouse(sculptor(civic),style,hx,.77,hz-.1)
    civic.pole([hx+3.2,.77,-9.7],[hx+3.2,5.4,-9.7],.06,timber); civic.quad([hx+3.25,4.4,-9.7],[hx+4.6,4.3,-9.5],[hx+4.6,5.1,-9.5],[hx+3.25,5.2,-9.7],0xb23b34,[1,.85,.9,1.05])
    const [x,y,z]=STORES[0]
    if(camp) {
      for(const [u,v,w,d,c] of [[9.9,-12.4,2.7,3,0xeadfc4],[12.6,-11.7,2.3,2.7,0xdccba6],[15,-12.6,2.4,3,0xf0e7d2]]) tent(k,u,.77,v,w,d,c)
      tent(market,x,y,z,3.3,3.2,0xe6d8b8)
      // Timber for the first houses.
      for(let j=0;j<3;j++) for(let i=0;i<5-j;i++) market.pole([-7.4,.9+j*.24,-3.8-i*.3-j*.15],[-4.2,.9+j*.24,-3.8-i*.3-j*.15],.14,0x9a6f45)
    } else storehouse(sculptor(market),style,x,y,z)
  }
  if(!camp) {
    yard(sculptor(market),trade,style); middle(sculptor(k),style)
    if(!TOWERS.has(port)) { place('cypress',.2,-9.75,2.1); place('cypress',8.75,-9.75,2.1) }
    stall(sculptor(goods),7.1,.77,-3.5,[0xf4ead4,AWNINGS[Math.floor(hash(port,7)*AWNINGS.length)]])
    folk.push({role:'keeper',x:7.1,y:.77,z:-3.98,yaw:-1.57,act:'sell'},{role:'woman',x:6.55,y:.77,z:-2.5,yaw:1.7,act:'browse'},{role:'merchant',x:7.55,y:.77,z:-2.45,yaw:1.2,act:'listen'})
    pair(2.4,-4.2,.4); wagon(sculptor(goods),-14.2,.79,-8.1,0); folk.push({role:'driver',x:-12.4,y:.79,z:-7.5,yaw:-1.9,act:'lead'})
  }
  pair(1.4,-1.75,-.2)
  // A companion who settled here has a corner of the square, by craft. guest: {id,role,home}.
  let corner=null
  if(guest) {
    const {CORNERS,standOf,spotFor,isWoman}=far,SPOT=spotFor(port),made=kit(seed+5),[a,b,yaw=-1.57]=standOf(guest.role,port)
    CORNERS[guest.role](sculptor(made),made,port); corner=made.finish('corner'); corner.geometry.translate(SPOT.x,.765,SPOT.z); corner.geometry.userData.lights=made.lights.map(([x,y,z])=>[x+SPOT.x,y+.765,z+SPOT.z])
    folk.push({role:isWoman(guest.id)?'woman':'merchant',x:SPOT.x+a,y:.77,z:SPOT.z+b,yaw,act:'listen',coast:coastOf(manner(guest.home)[0])})
  }
  // Carts and wagons gather as cargo does. The bare carts are those the hands work at.
  LANES.slice(0,stir+1).forEach(({cart:x,pallet:to,z})=>{ const d=Math.sign(to-x); cart(sculptor(goods),x-d*(REACH+.12),.77,z,d>0?Math.PI:0); pallet(sculptor(goods),to+d*(REACH+.18),.77,z) })
  if(stir>0) { wagon(sculptor(goods),19.6,.77,-1.35,0,{coat:0x6a4a3a,load:'casks'}); folk.push({role:'driver',x:21.3,y:.77,z:-.75,yaw:-1.7,act:'lead'}) }
  if(stir>1&&!camp) { wagon(sculptor(goods),16.6,.79,-8.1,0,{coat:0xb08a62}); cart(sculptor(goods),-8.1,.77,-1.6,.25,{load:'casks'}) }
  if(stir>2) pair(-11.8,-1.75,.3)
  for(const [x,z,turn] of [[-14,3.4,.1],[5.76,6.54,-.12]]) { skiff(sculptor(goods),x,-.12,z,turn); const [a,b]=[Math.cos(turn),Math.sin(turn)]; folk.push({role:'fisher',x:x-.42*a,y:-.2,z:z+.42*b,yaw:turn,act:'mend'}) }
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
  const lots=works.flatMap(w=>cellWork(w,port))
  // What the port makes most of waits where ships load.
  if(!camp) [...PORTS[port].makes].sort((a,b)=>b[1]-a[1]).slice(0,2).forEach(([good],i)=>freight(sculptor(k),good,[13.5,15.8][i],.75,[-1.75,-1.45][i]))
  if(!camp) crane(market,11.1,-1.45)
  // Ways in, for the people who live and work here. A workshop without a door toward the street has its yard.
  const doors=homes.map(h=>({...doorOf(h),fresh:begun.includes(h.cell),row:rowOf(h.cell??0)||Math.round((-12.5-h.z)/6)+1,cell:h.cell})).filter(d=>d.row<=top||d.cell===null&&d.row<=top)
  const shops=works.filter(w=>w.done&&BUILDINGS[w.type].hands).map(w=>{ const {x,y,z}=spotOf(w.lot),d=lots.find(m=>m.name==='cell'+w.lot).geometry.userData.doors[0]; return {row:rowOf(w.lot),...d?{x:d[0],y:d[1],z:d[2]}:{x,y:y+.04,z:z+1.95,yard:true}} }).filter(s=>s.row<=top)
  for(const w of works) if(w.done&&w.type==='homes') { const d=lots.find(m=>m.name==='cell'+w.lot).geometry.userData.doors[0]; if(d&&rowOf(w.lot)<=top) doors.push({x:d[0],y:d[1],z:d[2],row:rowOf(w.lot),cell:w.lot}) }
  const flights=[...steps,...works.filter(w=>w.type==='steps'&&w.done).map(w=>w.lot)]
  return {doors,shops,flights,terrain:[k.finish('town'),market.finish('market'),civic.finish('log'),goods.finish('goods'),...corner?[corner]:[],...lots],houses:rows(homes.filter(h=>!begun.includes(h.cell)),'town'),homes,anchors,folk,coast:coastOf(style)}
}
