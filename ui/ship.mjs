import * as T from 'three'
import {kit} from './kit.mjs'
import {SHAPES,shape,suit,fair,furl,jib,canvas as sew} from './fleet.mjs'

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
  const {box,pole,post,quad,part:piece,finish,as,soft}=kit()
  const wood=0x653323, rope=0x3e2a21, gold=0xd9a04a, deck=0xc0854a, low=plan.oars?.72:1
  // Each station specifies longitudinal position, beam radius and sheer.
  const lines=fair([[-4.4,.78,.86],[-3,1.13,.38],[-1,1.26,.1],[1.6,1.22,0],[3.2,.89,.15],[4.6,.03,.53]],4)
  // Strakes from the keel up: height reached and color.
  // The hull is dark with tar at the water and paler with sun and salt toward the rail. Shade runs over every strake.
  const strakes=[[.26,0x3a231b],[.5,0x4d2f20],[.57,0x2f1d17],[.8,0x7a4a2e],[1,0x8f5a38],[1.07,0x4a2a1c],[1.27,0x9a6440],[1.35,gold]],tone=h=>.66+.34*Math.min(1,h/1.1)
  // A round bilge that draws in again towards the rail, a raked stem and a counter that leans out over the rudder.
  const at=([x,w,s],h,side)=>[x+Math.max(0,(x-2.2)/2.4)**2*.75*h/1.35-Math.max(0,(-3-x)/1.4)*.3*h,h*low+s*h/1.35,
    w*plan.beam*side*(h<1?.5+.5*Math.sin(Math.min(1,h/.9)*Math.PI/2):1-.12*(h-1))]
  soft(()=>as('plank',()=>{
    for(let i=1;i<lines.length;i++) for(const side of [-1,1]) strakes.forEach(([h,c],j)=>{
      const from=j?strakes[j-1][0]:0; quad(at(lines[i-1],from,side),at(lines[i],from,side),at(lines[i],h,side),at(lines[i-1],h,side),c,[tone(from),tone(from),tone(h),tone(h)])
    })
  }),48)
  as('plank',()=>{
    for(let i=1;i<lines.length;i++) { const [a,b]=[lines[i-1],lines[i]]; quad(at(a,1.24,-1),at(a,1.24,1),at(b,1.24,1),at(b,1.24,-1),deck) }
    strakes.forEach(([h,c],j)=>{ const from=j?strakes[j-1][0]:0; quad(at(lines[0],from,-1),at(lines[0],from,1),at(lines[0],h,1),at(lines[0],h,-1),c) })
  })
  const stem=lines.at(-1); for(const [a,b] of [[0,.5],[.5,1],[1,1.5]]) pole(at(stem,a,0),at(stem,b,0),.07,0x43241b,.075,6)
  for(let i=1;i<lines.length;i++) for(const side of [-1,1]) {
    const p=at(lines[i-1],1.35,side),q=at(lines[i],1.35,side),raised=([x,y,z])=>[x,y+.24,z]
    pole(p,q,.05,0x6b3d26,.05,5); pole(raised(p),raised(q),.036,wood,.036,5)
    // Wales, the thick strakes that take the blows of a quay.
    for(const h of [.535,1.035]) pole(at(lines[i-1],h,side),at(lines[i],h,side),.045,0x3f261b,.045,5)
    if(i%2) pole(p,raised(p),.03,wood,.02,4)
  }
  // Castles carry the sides of the hull up, drawing in as they rise. Their decks climb away from the waist.
  const castle=(from,to,rise,tilt)=>{
    const part=lines.filter(l=>l[0]>=from-.01&&l[0]<=to+.01),wall=(l,t,side)=>{ const [x,y,z]=at(l,1.35,side),lean=tilt*(l[0]-(from+to)/2); return [x-(tilt<0?.16:-.1)*t,y+(rise+lean)*t,z*(1-.13*t)] }
    soft(()=>as('plank',()=>{ for(let i=1;i<part.length;i++) for(const side of [-1,1]) for(const [a,b,c] of [[0,.4,0x8f5a38],[.4,.52,0x9c3a2a],[.52,1,0x7a4a2e]]) quad(wall(part[i-1],a,side),wall(part[i],a,side),wall(part[i],b,side),wall(part[i-1],b,side),c) }),48)
    as('plank',()=>{ for(let i=1;i<part.length;i++) quad(wall(part[i-1],.97,-1),wall(part[i-1],.97,1),wall(part[i],.97,1),wall(part[i],.97,-1),deck)
      for(const l of [part[0],part.at(-1)]) quad(wall(l,0,-1),wall(l,0,1),wall(l,1,1),wall(l,1,-1),0x5a3020) })
    for(const t of [.02,.46,1]) { for(let i=1;i<part.length;i++) for(const side of [-1,1]) pole(wall(part[i-1],t,side),wall(part[i],t,side),t===1?.05:.032,gold,t===1?.05:.032,4); for(const l of [part[0],part.at(-1)]) pole(wall(l,t,-1),wall(l,t,1),.036,gold,.036,4) }
    for(let i=0;i<part.length;i++) for(const side of [-1,1]) { const p=wall(part[i],1,side),q=[p[0],p[1]+.26,p[2]]; pole(p,q,.026,wood,.02,4); if(i) { const o=wall(part[i-1],1,side); pole([o[0],o[1]+.26,o[2]],q,.03,gold,.03,4) } }
    return {wall,part}
  }
  const rise=1.24*plan.castle-.3,{wall,part}=castle(-4.4,-2.6,rise,-.12)
  if(plan.fore) castle(2.24,3.76,.62,.1)
  // The stern windows, framed in gold leaf, and the rudder.
  const aft=(u,t)=>{ const a=wall(part[0],t,-1),b=wall(part[0],t,1); return a.map((v,i)=>v+(b[i]-v)*u-(i?0:.04)) }
  const n=plan.beam>1?4:3; for(let i=0;i<n;i++) { const u=(i+.5)/n,w=.3/n
    quad(aft(u-w,.56),aft(u+w,.56),aft(u+w,.9),aft(u-w,.9),0x2b4a50); for(const [p,q] of [[[u-w,.56],[u+w,.56]],[[u-w,.9],[u+w,.9]],[[u-w,.56],[u-w,.9]],[[u+w,.56],[u+w,.9]],[[u,.56],[u,.9]]]) pole(aft(...p),aft(...q),.02,gold,.02,4) }
  { const f=at(lines[0],0,0),g=at(lines[0],1.2,0); as('plank',()=>quad([f[0]-.42,f[1]-.1,0],[f[0],f[1]-.1,0],[g[0],g[1],0],[g[0]-.26,g[1],0],0x43241b)) }
  const top=1.35+lines[0][2]+rise
  // Gun ports with their lids up.
  for(const side of [-1,1]) for(let row=0;row<(plan.twoDecks?2:1);row++) for(let i=0;i<plan.ports;i++) {
    const x=-2.5+i*5/Math.max(1,plan.ports-1),j=Math.max(1,lines.findIndex(l=>l[0]>=x)),f=(x-lines[j-1][0])/(lines[j][0]-lines[j-1][0]),l=lines[j-1].map((v,m)=>v+(lines[j][m]-v)*f),[px,y,z]=at(l,row?1.18:.76,side)
    box(px,y,z,.24,.17,.07,0x241c1c); quad([px-.13,y+.1,z+side*.04],[px+.13,y+.1,z+side*.04],[px+.13,y+.2,z+side*.2],[px-.13,y+.2,z+side*.2],0x9c3a2a)
  }
  if(plan.oars) for(const side of [-1,1]) for(let i=0;i<13;i++) {
    const x=-2.7+i*.42
    pole([x,.98,side*.62],[x-.5,.1,side*2.5],.022,0xa7763f)
    box(x-.53,.08,side*2.58,.2,.03,.34,0xa7763f)
  }
  pole([3.2,1.6,0],[5.95,2.87,0],.092,wood,.04)
  // The beak: two rails and a knee that run out under the bowsprit to a gilded head.
  const peak=[5.75,2.05,0]
  if(!plan.oars) {
    for(const side of [-1,1]) for(const [h,drop] of [[1.35,0],[1.02,.2]]) { const [x,y,z]=at(lines.at(-3),h,side),m=[(x+peak[0])/2,(y+peak[1])/2-.16-drop*.5,z*.62]; pole([x,y,z],m,.045,h>1.2?gold:wood,.04,6); pole(m,[peak[0]-.06,peak[1]-drop,0],.04,h>1.2?gold:wood,.03,6) }
    pole(at(stem,.75,0),[peak[0]-.1,peak[1]-.16,0],.085,0x4a2a1c,.05,6)
    soft(()=>{ pole([peak[0]-.12,peak[1]-.12,0],[peak[0]+.05,peak[1]+.1,0],.06,gold,.1,8); pole([peak[0]+.05,peak[1]+.1,0],[peak[0]+.16,peak[1]+.2,0],.1,gold,.02,8) },80)
  }
  // Cargo hatch, grating, aft lanterns and deck stores.
  if(!plan.oars) {
    box(.6,1.36,0,1.14,.2,1.08,wood)
    for(let i=0;i<7;i++) box(.13+i*.15,1.48,0,.074,.05,1.0,0xa98a5c)
    for(let i=0;i<5;i++) box(.6,1.485,-.4+i*.2,1.04,.05,.05,0x8f7048)
    // Capstan, coils of rope and the way up to the quarterdeck.
    soft(()=>{ post(-.62,1.25,0,.1,.24,0x5a3524,.22,14); post(-.62,1.35,0,.32,.13,0x8a5a34,.16,12); post(-.62,1.67,0,.1,.22,0x5a3524,.2,14) },40)
    for(let i=0;i<6;i++) { const a=i*Math.PI/3; pole([-.62,1.72,0],[-.62+Math.cos(a)*.5,1.72,Math.sin(a)*.5],.022,0xa7763f,.018,5) }
    for(const [x,z,r] of [[1.55,.62*plan.beam,.17],[1.5,-.66*plan.beam,.15],[-1.55,-.2,.14]]) for(let i=0;i<3;i++) post(x,1.25+i*.045,z,.045,r-i*.012,[0xc9a870,0xb08c58,0xc2a067][i],r-i*.012,12)
    const front=part.at(-1),face=(u,t)=>{ const a=wall(front,t,1),b=wall(front,t,-1); return a.map((v,i)=>v+(b[i]-v)*u+(i?0:.03)) },door=.13
    const lean=(n,u,v,a,b)=>piece(n,face(u,a),face(v,a),face(v,b),face(u,b))
    lean('oak',.5-door,.5+door,.03,Math.min(.9,.95/Math.max(.6,rise))); if(rise>.45) for(const u of [.12,.72]) lean('leaded',u,u+.16,.34,.78)
    { const foot=wall(front,0,1),x=foot[0]+.05,h=rise,z=foot[2]*.62; for(const s of [-.13,.13]) pole([x+.42,1.27,z+s],[x-.04,1.3+h,z+s],.026,0x8a5a34,.026,5); for(let i=1;i<6;i++) box(x+.42-.46*i/6,1.27+(h+.03)*i/6,z,.1,.03,.26,0xb07c48) }
    // Guns run out along the waist.
    if(plan.beam>1||plan.fore) for(const side of [-1,1]) for(const x of plan.fore?[-1.9,1.75]:[1.75]) { const z=side*.86*plan.beam; box(x,1.32,z-side*.1,.17,.1,.4,0x6b3d26); soft(()=>{ pole([x,1.45,z-side*.36],[x,1.47,z+side*.3],.068,0x6a5f3f,.045,10); pole([x,1.45,z-side*.4],[x,1.45,z-side*.36],.03,0x6a5f3f,.068,10) }); for(const u of [-.1,.1]) for(const v of [-.22,.04]) pole([x+u-.02,1.27,z+side*v],[x+u+.02,1.27,z+side*v],.05,0x3f261b,.05,8) }
    // The ship's boat rides on the hatch.
    if(plan.fore) { const keel=1.52,rim=fair([[-.75,.2,.3],[-.35,.27,.24],[.35,.25,.24],[.85,.01,.34]],3),b=([x,w,h],t,side)=>[.6+x*(.86+.14*t),keel+h*t,w*side*(.25+.75*Math.sqrt(t))]
      soft(()=>as('plank',()=>{ for(let i=1;i<rim.length;i++) for(const side of [-1,1]) for(const [t,v,c] of [[0,.5,0x8a5a34],[.5,1,0xb98a52]]) quad(b(rim[i-1],t,side),b(rim[i],t,side),b(rim[i],v,side),b(rim[i-1],v,side),c) }),60)
      for(let i=1;i<rim.length;i++) for(const side of [-1,1]) pole(b(rim[i-1],1,side),b(rim[i],1,side),.018,0x9c3a2a,.018,4); for(const x of [-.4,0,.4]) box(.6+x,keel+.2,0,.09,.025,.44,0xc89a60) }
  }
  for(const s of [-1,1]) {
    const [x,y,z]=wall(part[0],1,s*.94)
    post(x,y,z,.62,.035,wood,.03,5); post(x,y+.6,z,.2,.085,0xffd881,.11,8); post(x,y+.8,z,.12,.14,wood,.02,8)
    // Casks and coiled rope in the waist.
    for(let i=0;i<(plan.oars?0:3);i++) {
      const u=-1.15-i*.42,v=s*.62*plan.beam
      soft(()=>{ post(u,1.3,v,.22,.15,0xa76838,.19,10); post(u,1.52,v,.22,.19,0xa76838,.15,10) },75)
      for(const h of [1.37,1.62]) post(u,h,v,.035,.18,rope,.18,10)
    }
  }
  const {masts}=plan
  for(const [x,h] of masts) {
    post(x,1.2,0,h-1.2,.11,0x7a4a2c,.045,8)
    post(x,h-1.74,0,.22,.13,wood,.29,12)
    post(x,h-1.52,0,.09,.3,0x9a6234,.32,12)
    for(const side of [-1,1]) {
      // The channel, a shelf outside the hull that spreads the shrouds, with its deadeyes.
      const z0=side*(x<-2.5?.82:1.14)*plan.beam,shelf=!plan.oars&&x>-2.5
      if(shelf) { box(x-.14,1.36,z0,1.3,.05,.2,0x5a3524); for(let i=0;i<4;i++) { post(x-.65+i*.34,1.38,z0,.09,.036,0x3f261b,.036,6); post(x-.65+i*.34,1.52,z0,.07,.034,0x3f261b,.034,6) } }
      for(let i=1;i<=10;i++) {
        const f=i/12
        const y=1.45+(h-2.95)*f,z=side*(x<-2.5?.82:1.14)*plan.beam*(1-f)
        pole([x-.65*(1-f),y,z],[x+.37*(1-f),y,z],.01,rope,.01,4)
      }
      for(let i=0;i<4;i++) pole([x-.65+i*.34,1.45,side*(x<-2.5?.82:1.14)*plan.beam],[x,h-1.5,0],.014,rope)
    }
  }
  const line=[[-4.6,top,0],...masts.map(([x,h])=>[x,h-.1,0]),[5.95,2.87,0]]
  line.slice(1).forEach((p,i)=>pole(line[i],p,.018,rope))
  const [mx,mh]=masts.reduce((a,b)=>b[1]>a[1]?b:a)
  // A swallow pennant streaming aft.
  soft(()=>{ const f=(t,s)=>[mx-2.6*t,mh-.2-.16*t+s*.24*(1-t*.86)+.09*Math.sin(t*7),.24*Math.sin(t*5.2)*t**.5]; for(let i=0;i<9;i++) quad(f(i/9,-1),f((i+1)/9,-1),f((i+1)/9,1),f(i/9,1),pennant) },80)
  return finish('ship')
}
// set: 0 furled on the yards, 1 reefed, 2 full.
function canvas(hull,set) {
  const plan=PLANS[hull]
  const k=kit(),{pole,finish}=k
  const wood=0x653323, rope=0x3e2a21
  const depth=[.16,.55,1][set]
  function sail(x,y,w,h) {
    const point=(u,v)=>[x+u*.16+.62*Math.sin(Math.PI*v*.8)*depth,y-v*h*depth-.12*Math.sin(Math.PI*(u+.5))*v,u*w*(1+.1*v)]
    pole(point(-.58,0),point(.58,0),.052,wood)
    if(!set) furl(k,point(-.5,0),point(.5,0),.17,0xf0deb4,6)
    else sew(k,(u,v)=>{ const p=point(u-.5,v); p[0]+=.34*Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,v*.8+.1))*depth; p[1]+=.16*Math.sin(Math.PI*u)*v*v*depth; return p },[0xfdf2dc,0xf9ead0],{cloths:Math.max(5,Math.round(w*3)),rows:6,reefs:h>1.6?[.16,.34]:[.2]})
    for(const s of [-.5,.5]) pole([x,y+.6,0],point(s,0),.014,rope)
  }
  const triangle=(a,b,c)=>{
    if(set===0) return furl(k,a,[(a[0]*2+c[0])/3,(a[1]*2+c[1])/3,a[2]],.13,0xe9d6a8,4)
    jib(k,a,b,c,[0xfdf2dc,0xf9ead0],.5)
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
