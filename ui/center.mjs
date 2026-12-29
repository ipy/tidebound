// The middle of a town: street, square and the yard of its trade. See docs/town-center.md.
import {OAK} from './sculpt.mjs'
import {turned} from './quay.mjs'
import {KIN,WORKS,shop,trimOf,drying} from './works.mjs'

// Where things stand. The head of the square faces the water, the corner is at its left.
export const HEAD=[4.05,-11.75],CORNER=[-1.05,-4.95],YARD={x:-5.7,y:.75,z:-4.35},STORES=[[11.4,.75,-4.95],[12.6,.77,-12.55]]
export const SQUARE={west:-2.75,east:8.45,near:-2.55,far:-9.4}
const inside=(x,z)=>x>SQUARE.west&&x<SQUARE.east&&z<SQUARE.near&&z>SQUARE.far
// Paving of each family of coasts: field, band, and the stone or tree in the middle.
const FLOORS={
  south:[[0xd9a583,0xcf9875,0xe0b08f],0xf6e8cc,'fountain'],north:[[0xb3aa9c,0xa69d90,0xbfb6a7],0xded3bd,'cross'],
  sand:[[0xf3e3c0,0xead7b0,0xf8ebcd],0xc58f63,'kiosk'],earth:[[0xb98a5e,0xb08256,0xc09468],0xd8b98c,'tree'],grey:[[0xb9b5aa,0xaeaaa0,0xc3beb2],0xe3dccb,'lanterns']
}
const GROUND={south:'south',brick:'north',frame:'north',rag:'north',board:'north',sand:'sand',coral:'sand',thatch:'earth',palm:'earth',grey:'grey',dark:'grey'}
export const floorOf=style=>GROUND[KIN[style]]

// Quay, street and square are told apart by their stone. y is the top of the paving.
export function paving(k,tones,style,{square:open=true}={}) {
  const {box,random}=k,[field,band]=FLOORS[floorOf(style)],pick=list=>list[Math.floor(random()*list.length)]
  for(let j=0;j<12;j++) for(let i=-33;i<33;i++) {
    const x=i*1.08+j%2*.54,z=-.29-j*.59,c=pick(tones)
    if(!open||!inside(x,z)) box(x,.70,z,1.064,.093,.576,c)
    if(j<2) box(x,.19+j*.29,-.03,1.064,.275,.17,c)
  }
  // Setts of the street behind the shore, with a gutter down the middle.
  const worn=[0xbfa284,0xb4977b,0xc8ab8d]
  for(let j=0;j<6;j++) for(let i=-27;i<27;i++) {
    const x=i*1.32+j%2*.66,z=-7.3-j*.44
    if(!open||!inside(x,z)) box(x,.69+(j===2||j===3?-.03:0),z,1.29,.093,.42,pick(worn))
  }
  for(let i=-18;i<18;i++) { const x=i*2; if(!open||!inside(x,-7)) box(x,.74,-7.02,1.96,.11,.13,0xe9d7b4) }
  if(!open) return
  // Bands divide the square into panels. Panels are laid in rows across it.
  const {west,east,near,far}=SQUARE,columns=5,rows=3,w=(east-west)/columns,d=(near-far)/rows
  k.as('block',()=>{
    for(let c=0;c<=columns;c++) box(west+c*w,.72,(near+far)/2,c%columns?.22:.36,.1,near-far+.3,band)
    for(let r=0;r<=rows;r++) box((west+east)/2,.722,near-r*d,east-west,.1,r%rows?.22:.36,band)
  })
  // Brown earth is not wood, whatever its color says.
  k.as('wash',()=>{ for(let c=0;c<columns;c++) for(let r=0;r<rows;r++) for(let n=0;n<4;n++) for(let m=0;m<2;m++)
    box(west+c*w+(m+.5)*w/2,.70,near-(r+(n+.5)/4)*d,w/2-.02,.093,d/4-.02,pick(field)) })
}

// One course of cut stones round a middle. Each side has its own whole stones, mitred at the corners, a joint apart.
// out is the half width of the course over the flat sides, depth how far its top reaches in. A turn of 0 sets one side square to the quay.
export function course(s,x,y,z,{sides=8,out,h,depth=.3,stones=2,paint=0xeadbbd,gap=.012,inner=false}) {
  const step=Math.PI*2/sides,reach=Math.tan(step/2),tones=[1,.94,1.05,.97,1.02,.92,1.04]
  s.as('wash',()=>{
    for(let i=0;i<sides;i++) {
      const a=Math.PI/2-i*step,n=[Math.cos(a),Math.sin(a)],r=[Math.sin(a),-Math.cos(a)],at=(u,d,v)=>[x+n[0]*d+r[0]*u,y+v,z+n[1]*d+r[1]*u],back=out-depth
      for(let j=0;j<stones;j++) {
        const t=[-1+2*j/stones,-1+2*(j+1)/stones],e=[j?gap:gap/2,j<stones-1?gap:gap/2],o=[t[0]*out*reach+e[0],t[1]*out*reach-e[1]],q=[t[0]*back*reach+e[0],t[1]*back*reach-e[1]],tone=tones[(i*3+j*2)%7],b=.016
        // A small bevel catches the light on the upper edge.
        s.quad(at(o[0],out,0),at(o[1],out,0),at(o[1],out,h-b),at(o[0],out,h-b),paint,[.8*tone,.8*tone,.98*tone,.98*tone])
        s.quad(at(o[0],out,h-b),at(o[1],out,h-b),at(o[1],out-b,h),at(o[0],out-b,h),paint,1.16*tone)
        s.quad(at(o[0],out-b,h),at(o[1],out-b,h),at(q[1],back,h),at(q[0],back,h),paint,1.04*tone)
        if(inner) s.quad(at(q[1],back,h-inner),at(q[0],back,h-inner),at(q[0],back,h),at(q[1],back,h),paint,[.55,.55,.8,.8])
      }
      // The bed under the joints.
      s.quad(at(-out*reach,out-.02,0),at(out*reach,out-.02,0),at(out*reach,out-.02,h-.02),at(-out*reach,out-.02,h-.02),paint,.5); s.quad(at(-out*reach,out-.02,h-.012),at(out*reach,out-.02,h-.012),at(back*reach,back,h-.012),at(-back*reach,back,h-.012),paint,.55)
    }
  })
}
// A turned form: rings of [height, radius] with one soft skin.
const lathe=(s,x,y,z,rings,paint,n=16)=>s.soft(()=>{ for(let i=1;i<rings.length;i++) s.post(x,y+rings[i-1][0],z,rings[i][0]-rings[i-1][0],rings[i-1][1],paint,rings[i][1],n) })
const WATER=0x4f8f93,FOAM=0xe6f1ea

// Still water in a round basin: deep in the middle, pale at the rim, ringed where the drops fall.
function pool(s,x,y,z,r,rings=5,n=24) {
  const at=(q,i)=>[x+Math.cos(i/n*Math.PI*2)*q*r,y,z+Math.sin(i/n*Math.PI*2)*q*r]
  // The side away from the light is darker, and a band of sky lies across the water.
  const lit=(q,i)=>{ const a=i/n*Math.PI*2; return .82+.2*q+.16*q*Math.sin(a-.9)+.1*Math.cos(a*2+q*5) }
  s.soft(()=>{ for(let j=0;j<rings;j++) for(let i=0;i<n;i++) { const a=j/rings,b=(j+1)/rings; s.quad(at(a,i+1),at(b,i+1),at(b,i),at(a,i),j===rings-1?0x8fc0b8:j%2?0x639fa0:0x568f95,[lit(a,i+1),lit(b,i+1),lit(b,i),lit(a,i)]) } },80)
}

// What stands in the middle of the square.
const MIDDLE={
  fountain(s,t,x,y,z) {
    const stone=0xeadbbd,white=0xf6ead2
    course(s,x,y,z,{out:1.62,h:.13,depth:.5,stones:3,paint:0xd9c8a6}); course(s,x,y+.13,z,{out:1.22,h:.1,depth:.2,stones:2,paint:stone})
    // Each side of the basin is one slab with a raised border, between corner piers.
    for(let i=0;i<8;i++) {
      const o=turned(s,[x,y+.23,z],i*Math.PI/4),w=.9
      o.as('wash',()=>{ o.box(0,.2,1.02,w,.4,.16,stone); for(const v of [.045,.355]) o.box(0,v,1.115,w-.14,.05,.03,white); for(const u of [-1,1]) o.box(u*(w/2-.095),.2,1.115,.05,.36,.03,white); o.box(0,.2,1.11,.16,.16,.03,white) })
      o.as('wash',()=>o.post(.452,0,1.092,.4,.075,white,.075,7))
    }
    course(s,x,y+.63,z,{out:1.3,h:.11,depth:.32,stones:2,paint:white,inner:.16})
    pool(s,x,y+.652,z,1.06,6)
    lathe(s,x,y+.6,z,[[0,.3],[.09,.3],[.13,.2],[.2,.15],[.36,.19],[.5,.13],[.68,.11],[.74,.17],[.78,.17]],white,14)
    lathe(s,x,y+1.36,z,[[0,.14],[.05,.3],[.12,.46],[.17,.52],[.21,.52],[.22,.47]],white,18)
    pool(s,x,y+1.587,z,.47,3,18); lathe(s,x,y+1.56,z,[[0,.1],[.08,.06],[.16,.09],[.24,.02]],white,10)
    // Water falls from the lip in thin threads.
    for(let i=0;i<6;i++) { const a=i*Math.PI/3+.52,p=(r,v)=>[x+Math.cos(a)*r,y+v,z+Math.sin(a)*r]; s.pole(p(.52,1.57),p(.59,1.3),.03,FOAM,.035,6); s.pole(p(.59,1.3),p(.63,.67),.035,FOAM,.05,6); s.post(p(.63,0)[0],y+.655,p(.63,0)[2],.006,.07,FOAM,.07,8) }
  },
  cross(s,t,x,y,z) {
    for(let i=0;i<3;i++) course(s,x,y+i*.17,z,{out:1.35-i*.36,h:.17,depth:i<2?.4:.63,stones:3-i,paint:[0xc9bfae,0xd6ccba,0xc9bfae][i]})
    lathe(s,x,y+.5,z,[[0,.24],[.14,.24],[.2,.15],[2.1,.12]],0xd8cebd,12)
    s.post(x,y+2.6,z,.14,.14,0xd8cebd,.26,8); s.box(x,y+3.02,z,.12,.62,.12,0xe4dac8); s.box(x,y+3.1,z,.46,.12,.12,0xe4dac8)
  },
  kiosk(s,t,x,y,z) {
    course(s,x,y,z,{out:1.35,h:.16,depth:.8,stones:3,paint:0xe9d7b2}); for(let i=0;i<2;i++) course(s,x,y+.16+i*.17,z,{out:.62,h:.17,depth:.2,stones:1+i,paint:0xf6e6c6}); course(s,x,y+.5,z,{out:.67,h:.09,depth:.18,stones:1,paint:0xfaf0da,inner:.1}); s.post(x,y+.52,z,.012,.5,WATER,.5,14)
    for(let i=0;i<4;i++) { const a=Math.PI/4+i*Math.PI/2; lathe(s,x+Math.cos(a)*1.05,y+.16,z+Math.sin(a)*1.05,[[0,.14],[.1,.14],[.15,.09],[1.34,.075],[1.42,.13],[1.5,.13]],0xfaf0da,10) }
    s.box(x,y+1.74,z,1.85,.2,1.85,0xf6e8cc); lathe(s,x,y+1.84,z,[0,1,2,3,4].map(i=>[i*.2,.82*Math.cos(i*.36)]),0x5f9a94,18); s.post(x,y+2.6,z,.36,.04,0xe6b44c,.02,6)
  },
  tree(s,t,x,y,z) {
    course(s,x,y,z,{sides:12,out:1.27,h:.2,depth:.2,stones:1,paint:0xc9a57c}); course(s,x,y+.2,z,{sides:12,out:1.31,h:.1,depth:.27,stones:1,paint:0xdcc19a}); s.post(x,y+.2,z,.06,1.06,0x9a7048,1.06,12); s.pole([x,y+.24,z],[x+.12,y+1.5,z],.2,0x7a5636,.13,9)
    for(const [a,b,c] of [[-.75,2.15,.1],[.85,2.2,0],[.1,2.6,-.2]]) { s.pole([x+.12,y+1.4,z],[x+a*.7,y+b-.15,z+c],.08,0x7a5636,.05,6); s.leaves([x+a,y+b,z+c],[.95,.5,.85],64,[0x5f8f42,0x7aa350,0x4b7a38],.2) }
  },
  lanterns(s,t,x,y,z) {
    s.as('block',()=>{ s.box(x,y+.12,z,1.3,.24,1,0xd3ccbc); for(const e of [-1.7,1.7]) { s.box(x+e,y+.1,z,.62,.2,.62,0xc6bfb0); s.post(x+e,y+.2,z,.95,.13,0xcfc8b9,.11,8); s.box(x+e,y+1.36,z,.46,.4,.46,0xddd6c6); s.post(x+e,y+1.56,z,.3,.5,0xb9b2a4,.05,4) } })
    for(const e of [-1.7,1.7]) { s.box(x+e,y+1.36,z+.235,.2,.22,.02,0xffd27a); s.lights.push([x+e,y+1.36,z+.3]) }
    // A bronze censer.
    for(const a of [-.3,.3]) for(const b of [-.2,.2]) s.post(x+a,y+.24,z+b,.3,.05,0x6f6a4a,.07,5); s.post(x,y+.5,z,.42,.36,0x7d7852,.5,12); s.post(x,y+.92,z,.05,.54,0x8f8a60,.54,12)
  }
}
export function middle(s,style) { const t=trimOf(style); MIDDLE[FLOORS[floorOf(style)][2]](s,t,(SQUARE.west+SQUARE.east)/2+1.2,.75,-5.55) }

// A low fence round three sides of a yard. The side to the quay stays open for carts.
function fence(s,x,y,z,w,d,paint=0x8a5f3c) {
  const stakes=[]
  for(let i=0;i<=5;i++) stakes.push([x-w/2+i*w/5,z-d/2])
  for(let i=1;i<=4;i++) for(const e of [-1,1]) stakes.push([x+e*w/2,z-d/2+i*d/4])
  s.as('wood',()=>{
    for(const [u,v] of stakes) s.box(u,y+.42,v,.1,.84,.1,paint)
    for(const h of [.34,.68]) { s.box(x,y+h,z-d/2+.06,w,.09,.05,0xa8774c); for(const e of [-1,1]) s.box(x+e*w/2,y+h,z,.05,.09,d,0xa8774c) }
  })
}
const TILLED=0xb99a68
const TRADES={
  // Pans fill from the sea, dry in the sun and are raked into heaps.
  salt:(s,t,x,y,z)=>WORKS.saltpans(s,t,x,y,z),
  fish:(s,t,x,y,z)=>WORKS.curing(s,t,x,y,z),
  cloth(s,t,x,y,z) {
    shop(s,t,x-1.35,y,z-1.05,2.1,1.75,1.75,{door:.3})
    // Three vats of one bath each, then the bolts on the line.
    for(const [i,c] of [0x274f78,0xa8322c,0xd39a2e].entries()) { s.as('wood',()=>s.post(x-2.05+i*.85,y,z+1.2,.5,.33,0x9a6a3e,.38,12)); s.post(x-2.05+i*.85,y+.5,z+1.2,.02,.33,c,.33,12); for(const h of [.12,.36]) s.post(x-2.05+i*.85,y+h,z+1.2,.05,.375,0x4a3a2e,.38,12) }
    s.pole([x-1.5,y+.2,z+1.55],[x-1.1,y+1.25,z+1.15],.03,OAK,.03,5)
    drying(s,x+1.25,y,z-1.3,2.5,[0x274f78,0x3f719c,0x7aa3bf]); drying(s,x+1.25,y,z+.35,2.5,[0xa8322c,0xc65a42,0xe0a08a])
    s.bale(x+.75,y,z+1.65,.6,.34,.4,0xe9dcc0); s.bale(x+1.45,y,z+1.6,.6,.34,.4,0xb8413a); s.bale(x+1.1,y+.34,z+1.62,.6,.34,.4,0x2f5f86)
  },
  timber(s,t,x,y,z) {
    for(const [u,v,rows] of [[-1.15,-1.7,4],[1.35,-1.75,4]]) for(let r=0;r<rows;r++) for(let j=0;j<rows-r;j++) s.pole([x+u-1.15,y+.2+r*.34,z+v+(j+r/2)*.4],[x+u+1.05,y+.2+r*.34,z+v+(j+r/2)*.4],.2,[0xa8703f,0x94603a,0xb98350][(r+j)%3],.19,8)
    // A log on trestles, half sawn, with the long saw standing in the cut.
    s.as('wood',()=>{ for(const u of [-1.5,.2]) for(const e of [-1,1]) s.pole([x+u,y+1.02,z+.9],[x+u,y,z+.9+e*.5],.06,OAK,.06,5) }); s.pole([x-2.1,y+1.2,z+.9],[x+.85,y+1.2,z+.9],.19,0xb98350,.17,10)
    s.box(x-.6,y+1.35,z+.9,.03,1.35,.16,0xaeb4b2); for(const h of [.66,2.05]) s.pole([x-.6,y+h,z+.65],[x-.6,y+h,z+1.15],.035,OAK,.035,5)
    s.as('board',()=>{ for(let i=0;i<5;i++) s.box(x+1.65+i%2*.04,y+.08+i*.13,z+1.1,1.5,.07,.62,[0xd9a86c,0xc9965a][i%2]) }); for(const u of [1.1,2.2]) for(let i=0;i<4;i++) s.box(x+u,y+.145+i*.13,z+1.1,.08,.06,.62,OAK)
  },
  pitch(s,t,x,y,z) {
    // Turf kilns sweat the tar out of pine. It runs into the barrel at the foot.
    for(const u of [-1.55,.35]) { s.post(x+u,y,z-.85,.5,.95,0x8a6a48,.9,14); s.post(x+u,y+.5,z-.85,.95,.9,0x7a6a48,.22,14); s.post(x+u,y+1.42,z-.85,.2,.2,0x3a2f28,.24,8); s.box(x+u,y+.25,z+.06,.42,.5,.1,0x2c211b); s.box(x+u,y+.26,z+.12,.22,.22,.03,0xf08a3a); s.lights.push([x+u,y+.26,z+.2]); s.pole([x+u+.3,y+.2,z+.05],[x+u+.45,y+.12,z+.55],.05,0x4a3a2e,.05,5); s.barrel(x+u+.5,y,z+.85) }
    for(let r=0;r<3;r++) for(let j=0;j<4-r;j++) s.pole([x+1.35,y+.12+r*.2,z-1.6+(j+r/2)*.25],[x+2.35,y+.12+r*.2,z-1.6+(j+r/2)*.25],.115,0xa8703f,.105,7)
    for(let i=0;i<6;i++) s.barrel(x-2+i*.5,y,z+1.65+(i%2)*.1); for(let i=0;i<3;i++) s.barrel(x+1.45+i*.42,y,z+.55+(i%2)*.4)
  },
  grain(s,t,x,y,z,mill) {
    const stook=(u,v)=>{ s.as('thatch',()=>{ s.post(x+u,y,z+v,.5,.22,0xd9a441,.1,8); s.post(x+u,y+.46,z+v,.26,.1,0xe6b955,.24,8) }) }
    if(mill) {
      const u=x+.95,v=z-.7,top=y+4.1
      s.as('lime',()=>s.post(u,y,v,4.1,1.25,0xf6ead0,.88,18)); s.as('tile',()=>s.post(u,top,v,1.25,1.12,t.roof??0xc4754c,.1,18)); s.box(u-.05,y+.75,v+1.18,.62,1.4,.16,OAK); s.box(u+.1,y+2.6,v+1,.3,.44,.1,0x3a2c22)
      const point=(a,r,w)=>[u+Math.cos(a)*r-Math.sin(a)*w,top-.25+Math.sin(a)*r+Math.cos(a)*w,v+1.32]
      s.pole([u,top-.25,v+.6],[u,top-.25,v+1.42],.12,OAK,.1,7)
      for(let i=0;i<4;i++) { const a=.59+i*Math.PI/2; s.pole(point(a,0,0),point(a,2.75,0),.055,OAK,.04,5); s.quad(point(a,.7,0),point(a,2.7,0),point(a,2.7,.58),point(a,.7,.42),0xf5dea6); for(let j=1;j<=4;j++) s.pole(point(a,.5+j*.5,0),point(a,.5+j*.5,.56),.022,OAK,.022,4) }
    } else {
      // A granary on posts, out of reach of rats and floods.
      for(const a of [-.75,.75]) for(const b of [-.65,.65]) { s.post(x+.95+a,y,z-.8+b,.85,.09,OAK,.09,7); s.as('block',()=>s.post(x+.95+a,y+.72,z-.8+b,.08,.22,0xb8ad98,.22,9)) }
      s.as('board',()=>s.box(x+.95,y+1.5,z-.8,2,1.3,1.7,0xb07c4c)); s.box(x+.95,y+1.45,z+.07,.5,.8,.05,OAK); s.gabled(x+.95,y+2.15,z-.8,2,1.7,.95,t.cover==='tile'?t.roof:0xc9a45c,{cover:t.flat||!t.cover?'thatch':t.cover,over:.35,wallPaint:0xb07c4c,sag:t.sag??0})
    }
    // The threshing floor, sheaves and sacks.
    s.as('wash',()=>s.post(x-1.35,y+.01,z+.35,.05,1.15,0xe3cda0,1.15,16)); for(let i=0;i<6;i++) { const a=i*1.05; s.pole([x-1.35+Math.cos(a)*.25,y+.1,z+.35+Math.sin(a)*.25],[x-1.35+Math.cos(a)*.85,y+.09,z+.35+Math.sin(a)*.8],.09,0xdcae50,.15,5) }
    for(let i=0;i<8;i++) stook(-2.2+i%4*.56,-1.75+(i>>2)*.62); for(const [u,v,h] of [[.5,1.55,0],[1.1,1.5,0],[1.7,1.55,0],[.8,1.5,.34],[1.4,1.52,.34]]) s.bale(x+u,y+h,z+v,.56,.34,.42,0xe6d3a4)
  }
}
const MILLS=new Set(['south','brick','frame','rag','board'])
export function yard(s,trade,style) {
  const {x,y,z}=YARD,t=trimOf(style)
  s.as('wash',()=>s.box(x,y+.01,z,5.3,.06,4.45,trade==='grain'?TILLED:0xc3a071))
  fence(s,x,y+.03,z,5.25,4.4)
  TRADES[trade](s,t,x,y+.04,z,MILLS.has(KIN[style]))
}

// Which part of the town a point on something solid belongs to. mesh is the name of the solid it was found on.
export function quarter(mesh,x,y,z,precinct=false) {
  if(mesh==='market') {
    if(Math.abs(x-YARD.x)<2.9&&z<-1.9) return 'yard'
    if(z>-2.7&&x>8.8&&x<12.3) return 'crane'
    return x>8.2&&z<-2.7?'stores':null
  }
  if(mesh==='log') {
    if(z<-38.6) return 'hill'
    if(z>-2.4&&x>9&&y>1.2) return 'bay'
    if(z>-7.5&&x<2.6) return 'corner'
    return z<-7&&z>-16?'head':null
  }
  if(precinct&&z<-9.6&&z>-16&&x>-.8&&x<14.6) return 'head'
  return inside(x,z)?'square':null
}
