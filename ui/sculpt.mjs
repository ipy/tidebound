// The parts houses are made of: walls with real openings, tiled and thatched roofs, stairs, balconies, awnings and pots.
// The view never turns, so only the front (+z), the right side (+x) and the roof are worked in full. The far sides are plain walls that cast shadows.
import {unit} from './kit.mjs'
import {PARTS} from './skins.mjs'

export const INK=0x3a2a22,CREAM=0xf1e2c4,OAK=0x7a4c2c
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const FRONT=[1,0,0],SIDE=[0,0,-1]

// coarse leaves out what cannot be seen from the sea.
export function sculptor(k,{coarse=false}={}) {
  const {tri,quad,part,box,post,pole,as,random}=k
  // A block standing out from a wall: a, the lower left corner on the wall, along and up its size, out its depth.
  function slab(at,right,w,h,out,paint,{skin=null,face=null,lit=false}={}) {
    const n=cross(right,[0,1,0]),o=at,q=(u,v,d)=>add(add([o[0],o[1]+v,o[2]],right,u),n,d)
    const make=()=>{
      face?part(face,q(0,0,out),q(w,0,out),q(w,h,out),q(0,h,out),{lit}):quad(q(0,0,out),q(w,0,out),q(w,h,out),q(0,h,out),paint,[.9,.9,1,1])
      quad(q(0,h,out),q(w,h,out),q(w,h,0),q(0,h,0),paint,1.08); quad(q(0,0,0),q(w,0,0),q(w,0,out),q(0,0,out),paint,.6)
      quad(q(w,0,out),q(w,0,0),q(w,h,0),q(w,h,out),paint,.84); quad(q(0,0,0),q(0,0,out),q(0,h,out),q(0,h,0),paint,.95)
    }
    skin?as(skin,make):make()
  }
  // One opening: the wall is cut back to a painted door or window, with a surround that stands out from it.
  // Where the head is an arch, the corners over it belong to the wall.
  function opening(o,right,s,paint,skin) {
    const n=cross(right,[0,1,0]),{x,y,w,h,deep=.16,face,lit=false,arch=0,trim=CREAM,sill=true,lintel=true,jambs=false,shutters=null,box:flowers=false,glow=lit}=s
    const p=(u,v,d=0)=>add(add([o[0],o[1]+v,o[2]],right,u),n,d)
    // A way in at street level, for people to use.
    if(right[0]===1&&h>=1&&y<.5) k.doors.push(p(x+w/2,y,.1))
    const spring=h-arch*w/2,head=t=>arch?spring+Math.sqrt(Math.max(0,1-(2*t-1)**2))*w/2*arch*(s.point?1+.35*(1-Math.abs(2*t-1)):1):h,top=arch?head(.5):h,STEPS=arch?10:1
    if(face&&glow) k.lights.push(p(x+w/2,y+top/2,.03))
    if(face&&s.bare&&arch) {
      // On a wall without a hole the picture itself takes the shape of the arch.
      const [layer,X,Y,W,H]=PARTS[face],m=(t,v)=>[X+W*t,Y+H*(1-v/top)],kind=glow?2:1
      for(let i=0;i<STEPS;i++) { const a=i/STEPS,b=(i+1)/STEPS,A=head(a),B=head(b); quad(p(x+a*w,y,-deep),p(x+b*w,y,-deep),p(x+b*w,y+B,-deep),p(x+a*w,y+A,-deep),0xffffff,s.shade??1,[m(a,0),m(b,0),m(b,B),m(a,A),layer,kind]) }
    } else if(face) part(face,p(x,y,-deep),p(x+w,y,-deep),p(x+w,y+top,-deep),p(x,y+top,-deep),{lit:glow,shade:s.shade??1})
    else quad(p(x,y,-deep),p(x+w,y,-deep),p(x+w,y+top,-deep),p(x,y+top,-deep),s.dark??0x2a1f19,1)
    // The reveals, dark toward the back.
    if(!s.bare) as(skin,()=>{
      quad(p(x,y,0),p(x,y,-deep),p(x,y+spring,-deep),p(x,y+spring,0),paint,[.72,.5,.5,.72])
      quad(p(x+w,y,-deep),p(x+w,y,0),p(x+w,y+spring,0),p(x+w,y+spring,-deep),paint,[.6,.85,.85,.6])
      quad(p(x,y,0),p(x+w,y,0),p(x+w,y,-deep),p(x,y,-deep),paint,[1.05,1.05,.7,.7])
      for(let i=0;i<STEPS;i++) {
        const a=i/STEPS,b=(i+1)/STEPS
        quad(p(x+a*w,y+head(a),-deep),p(x+b*w,y+head(b),-deep),p(x+b*w,y+head(b),0),p(x+a*w,y+head(a),0),paint,[.42,.42,.6,.6])
        if(arch) quad(p(x+a*w,y+head(a)),p(x+b*w,y+head(b)),p(x+b*w,y+top),p(x+a*w,y+top),paint,1)
      }
    })
    if(coarse) return
    if(trim!==null) as('block',()=>{
      if(arch) {
        // Cut stones around the arch, each a little apart in tone.
        const N=s.stones??9,r=.13+w*.05,at=(t,d)=>{ const a=Math.PI*(1-t),X=x+w/2+Math.cos(a)*(w/2+d),lift=s.point?1+.35*(1-Math.abs(2*(.5+Math.cos(a)/2)-1)):1; return [X,y+spring+Math.sin(a)*(w/2*arch*lift+d)] }
        for(let i=0;i<N;i++) {
          const e=.008,[a,b]=[at(i/N+e,0),at((i+1)/N-e,0)],[c,d]=[at((i+1)/N-e,i===(N-1)/2?r*1.35:r),at(i/N+e,i===(N-1)/2?r*1.35:r)],tone=.94+((i*7)%5)*.035
          quad(p(...a,.05),p(...b,.05),p(...c,.05),p(...d,.05),trim,tone); quad(p(...d,.05),p(...c,.05),p(...c,0),p(...d,0),trim,1.12)
          if(i===N-1) quad(p(...b,.05),p(...b,0),p(...c,0),p(...c,.05),trim,.8)
        }
        for(const u of [x-r,x+w]) slab(p(u,y),right,r,spring-.02,.05,trim)
        for(const u of [x-r-.04,x+w-.04]) slab(p(u,y+spring-.07),right,r+.08,.1,.09,trim)
      } else {
        if(jambs) for(const u of [x-.1,x+w]) slab(p(u,y),right,.1,h,.045,trim)
        if(lintel) slab(p(x-.13,y+h),right,w+.26,.13,.07,trim)
        if(sill) slab(p(x-.11,y-.09),right,w+.22,.09,.12,trim)
      }
    })
    if(shutters) for(const e of [0,1]) {
      // Hung open, standing a little away from the wall at the outer edge.
      const [name,wide=w*.5]=[].concat(shutters),u=e?x+w+.02:x-wide-.02,near=.05,far=.12,a=p(u,y,e?near:far),b=p(u+wide,y,e?far:near),up=v=>add(v,[0,h,0])
      part(name,a,b,up(b),up(a)); quad(up(a),up(b),add(up(b),n,-.05),add(up(a),n,-.05),0x5f8a55,1.1)
      if(e) quad(b,add(b,n,-.06),add(up(b),n,-.06),up(b),0x3f6a45,.7)
    }
    if(flowers) { slab(p(x-.03,y-.17),right,w+.06,.15,.2,0xb56a42); blooms(p(x+w/2,y+.04,.14),w*.62,right) }
  }
  // A wall with holes in it. Holes are measured from its lower left corner and may not overlap.
  function wall(o,right,w,h,paint,{skin='lime',holes=[],foot=.76,eave=.8}={}) {
    const n=cross(right,[0,1,0]),p=(u,v)=>add([o[0],o[1]+v,o[2]],right,u),tall=s=>s.arch?s.h+(s.point?s.arch*s.w/2*.35:0):s.h
    // Darker where it meets the ground and under the eaves.
    const dim=v=>Math.min(1,foot+(1-foot)*Math.min(1,v/.55),eave+(1-eave)*Math.min(1,(h-v)/.4))
    const xs=[...new Set([0,w,...holes.flatMap(s=>[s.x,s.x+s.w])])].sort((a,b)=>a-b)
    as(skin,()=>{
      for(let i=0;i<xs.length-1;i++) {
        const [a,b]=[xs[i],xs[i+1]],own=holes.filter(s=>s.x<b-1e-6&&s.x+s.w>a+1e-6).sort((s,t)=>s.y-t.y),spans=[]
        let from=0
        for(const s of own) { if(s.y>from+1e-6) spans.push([from,s.y]); from=s.y+tall(s) }
        if(h>from+1e-6) spans.push([from,h])
        for(const [lo,hi] of spans) {
          const cuts=[lo,...[.55,h-.4].filter(v=>v>lo+.05&&v<hi-.05).sort((a,b)=>a-b),hi]
          for(let j=0;j<cuts.length-1;j++) { const [c,d]=[cuts[j],cuts[j+1]]; quad(p(a,c),p(b,c),p(b,d),p(a,d),paint,[dim(c),dim(c),dim(d),dim(d)]) }
        }
      }
    })
    for(const s of holes) opening(o,right,s,paint,skin)
  }
  // Four walls around a middle point. y is the ground, and the two faces the captain sees may have holes.
  function hall(x,y,z,w,h,d,paint,{skin='lime',front=[],side=[],corners=null,plinth=null}={}) {
    wall([x-w/2,y,z+d/2],FRONT,w,h,paint,{skin,holes:front}); wall([x+w/2,y,z+d/2],SIDE,d,h,paint,{skin,holes:side})
    as(skin,()=>{ quad([x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[x-w/2,y+h,z-d/2],[x+w/2,y+h,z-d/2],paint,.7); quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x-w/2,y+h,z+d/2],[x-w/2,y+h,z-d/2],paint,.85) })
    if(corners!==null) quoins(x,y,z,w,h,d,corners)
    if(plinth!==null) as('block',()=>{ for(const [a,r,l] of [[[x-w/2-.05,y,z+d/2],FRONT,w+.1],[[x+w/2,y,z+d/2+.05],SIDE,d+.05]]) {
      const holes=(r===FRONT?front:side).filter(s=>s.y<.3).map(s=>[s.x-.12,s.x+s.w+.12]).sort((s,t)=>s[0]-t[0]); let u=0
      for(const [p,q] of [...holes,[l,l]]) { if(p-u>.1) slab(add(a,r,u),r,p-u,.34,.06,plinth); u=q } } })
  }
  // Dressed stones climbing the corners, long and short in turn.
  function quoins(x,y,z,w,h,d,paint) {
    if(coarse) return
    as('block',()=>{ const n=Math.max(3,Math.round(h/.3)),s=h/n
      for(let i=0;i<n;i++) { const long=i%2?.36:.22,tall=s*.9,v=y+i*s
        slab([x+w/2-long,v,z+d/2],FRONT,long+.035,tall,.035,paint); slab([x+w/2,v,z+d/2+.03],SIDE,(i%2?.22:.36)+.03,tall,.035,paint); slab([x-w/2-.03,v,z+d/2],FRONT,long+.03,tall,.035,paint) } })
  }

  // One plane of a roof. The eave runs from a to b, the ridge from c (over a) to d (over b), as seen from outside.
  // Ribs run square to the eave whatever the outline, so hips and valleys are cut clean. lift curls the corners, sag bends the fall.
  function slope(a,b,c,d,paint,{cover='tile',lift=0,sag=0,shade=1,thick=.07,rib=.225}={}) {
    const e=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),long=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),ca=add(c,a,-1),L=dot(ca,e),R=dot(add(d,a,-1),e),rise=add(ca,e,-L),fall=Math.hypot(...rise),s=unit(rise),n=unit(cross(e,s))
    const ribbed=!coarse&&24*n[0]+43*n[1]+52*n[2]>6&&(cover==='tile'||cover==='grey'),span={tile:rib*8,grey:rib*8,slate:2.1,shingle:1.9,thatch:1.7,board:1.6}[cover]??2,bent=lift||sag
    const reach=u=>u<L?u/L:u>R?(long-u)/Math.max(1e-6,long-R):1
    const point=(u,t,out)=>{ const q=add(add(add(a,e,u),s,fall*t),n,out); if(bent) q[1]+=lift*Math.abs(2*u/long-1)**3*(1-t)**2-sag*fall*Math.sin(Math.PI*t)*.5; return q }
    const rows=bent?4:1,wave=ribbed?[[0,0],[.36,1]]:[[0,0]],count=ribbed?Math.max(2,Math.round(long/rib)):Math.max(2,Math.ceil(long/(bent?.7:9))),step=long/count,high=ribbed?step*.34:0
    const us=[]
    for(let i=0;i<count;i++) for(const [o,r] of wave) us.push([(i+o)*step,r*high])
    us.push([long,0])
    // Break the row where a hip begins, so that the edge stays straight.
    for(const cut of [L,R]) if(cut>.01&&cut<long-.01&&!us.some(([u])=>Math.abs(u-cut)<.01)) { const i=us.findIndex(([u])=>u>cut),[p,q]=[us[i-1],us[i]],t=(cut-p[0])/(q[0]-p[0]); us.splice(i,0,[cut,p[1]+(q[1]-p[1])*t]) }
    as(cover,()=>{
      for(let i=0;i<us.length-1;i++) {
        const [u,r]=us[i],[v,q]=us[i+1],ru=reach(u),rv=reach(v)
        for(let j=0;j<rows;j++) {
          const t=j/rows,w=(j+1)/rows,P=[[u,ru*t,r],[v,rv*t,q],[v,rv*w,q],[u,ru*w,r]],light=y=>shade*(.93+.1*y)*(ribbed?.9+.16*Math.min(1,(r+q)/(2*high)):1)
          quad(...P.map(g=>point(...g)),paint,P.map(g=>light(g[1])),P.map(([x,y])=>[x/span,-(y*fall)/span-.02]))
        }
        // The edge over the wall: open tile ends, or the cut of the thatch.
        const lo=[point(u,0,-thick),point(v,0,-thick),point(v,0,q),point(u,0,r)]
        quad(...lo,paint,cover==='thatch'?[.55,.55,.85,.85]:[.5,.5,.8,.8])
      }
    })
    return point
  }
  // A line of half-round caps along a ridge or a hip.
  function caps(a,b,paint,{r=.13,cover='tile',step=.36}={}) {
    if(coarse) return
    const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(l/step))
    as(cover,()=>{ for(let i=0;i<n;i++) pole(mix(a,b,i/n),mix(a,b,Math.min(1,(i+1.12)/n)),r,paint,r*.82,6) })
  }
  // How far a roof is raised so that its bend clears the top of the wall and the timbers on it.
  const clear=(half,h,over,sag)=>.07+sag*Math.hypot(half+over,h+over*h/half)*Math.sin(Math.PI*over/(half+over))*.5
  // Roofs over a rectangle w by d with its eaves at height y. over is how far they reach past the wall.
  function gabled(x,y,z,w,d,h,paint,{over=.28,end=.14,along='x',cover='tile',cap=paint,sag=0,lift=0,wallPaint=null,skin='lime',barge=null,r}={}) {
    const o={cover,sag,lift},half=(along==='x'?d:w)/2,drop=over*h/half,up=clear(half,h,over,sag),foot=y
    y+=up
    if(along==='x') {
      const X=w/2+end,Z=d/2+over
      slope([x-X,y-drop,z+Z],[x+X,y-drop,z+Z],[x-X,y+h,z],[x+X,y+h,z],paint,o); slope([x+X,y-drop,z-Z],[x-X,y-drop,z-Z],[x+X,y+h,z],[x-X,y+h,z],paint,{...o,shade:.75})
      if(cap!==null) caps([x-X,y+h,z],[x+X,y+h,z],cap,{cover:cover==='thatch'?'thatch':cover==='grey'?'grey':cover==='tile'?'tile':'wash',r})
      if(wallPaint!==null) as(skin,()=>{ quad([x+w/2,foot,z+d/2],[x+w/2,foot,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],wallPaint,.84); tri([x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x+w/2,y+h-.02,z],wallPaint,[.84,.84,.8]) })
      if(barge!==null) for(const s of [-1,1]) for(const e of [-1,1]) pole([x+e*X,y-drop,z+s*Z],[x+e*X,y+h,z],.06,barge,.06,4)
    } else {
      const X=w/2+over,Z=d/2+end
      slope([x+X,y-drop,z+Z],[x+X,y-drop,z-Z],[x,y+h,z+Z],[x,y+h,z-Z],paint,o); slope([x-X,y-drop,z-Z],[x-X,y-drop,z+Z],[x,y+h,z-Z],[x,y+h,z+Z],paint,{...o,shade:.95})
      if(cap!==null) caps([x,y+h,z+Z],[x,y+h,z-Z],cap,{cover:cover==='thatch'?'thatch':cover==='grey'?'grey':cover==='tile'?'tile':'wash',r})
      if(wallPaint!==null) as(skin,()=>{ quad([x-w/2,foot,z+d/2],[x+w/2,foot,z+d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],wallPaint,.84); tri([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x,y+h-.02,z+d/2],wallPaint,[.84,.84,.8]) })
      if(barge!==null) for(const s of [-1,1]) pole([x+s*X,y-drop,z+Z],[x,y+h,z+Z],.06,barge,.06,4)
    }
  }
  function hipped(x,y,z,w,d,h,paint,{over=.28,ridge=Math.max(0,w-d),cover='tile',cap=paint,sag=0,lift=0,r}={}) {
    y+=clear(d/2,h,over,sag)
    const X=w/2+over,Z=d/2+over,drop=over*h/(d/2),q=ridge/2,o={cover,sag,lift},A=[x-X,y-drop,z+Z],B=[x+X,y-drop,z+Z],C=[x+X,y-drop,z-Z],D=[x-X,y-drop,z-Z],P=[x-q,y+h,z],Q=[x+q,y+h,z]
    slope(A,B,P,Q,paint,o); slope(B,C,Q,Q,paint,{...o,shade:.94}); slope(C,D,Q,P,paint,{...o,shade:.75}); slope(D,A,P,P,paint,{...o,shade:.95})
    if(cap!==null) {
      const look={cover:cover==='thatch'?'thatch':cover==='grey'?'grey':cover==='tile'?'tile':'wash',r}
      if(ridge>.05) caps(P,Q,cap,look)
      // Hips follow the bend of the roof.
      for(const [a,b] of [[A,P],[B,Q],[C,Q]]) { const N=lift||sag?4:1,at=t=>{ const m=mix(a,b,t); m[1]+=lift*(1-t)**2-sag*Math.hypot(d/2,h)*Math.sin(Math.PI*t)*.5; return m }; for(let i=0;i<N;i++) caps(at(i/N),at((i+1)/N),cap,look) }
    }
  }
  // A single fall, high at the back.
  function leanTo(x,y,z,w,d,h,paint,{over=.18,cover='tile'}={}) {
    slope([x-w/2-.08,y,z+d+over],[x+w/2+.08,y,z+d+over],[x-w/2-.08,y+h,z],[x+w/2+.08,y+h,z],paint,{cover})
    as('wash',()=>tri([x+w/2,y,z+d],[x+w/2,y,z],[x+w/2,y+h,z],0xe6d3ac,.8))
  }

  // ---- things around a house ----
  function stairs(x,y,z,w,n,rise,run,paint=0xe9d8b8) { as('block',()=>{ for(let i=0;i<n;i++) box(x,y+rise*(i+.5),z-run*i,w,rise,run*1.6,paint) }) }
  function chimney(x,y,z,h,paint=CREAM,roof=0xe8956a) {
    if(coarse) return box(x,y+h/2+.2,z,.46,h+.4,.46,paint)
    as('lime',()=>box(x,y+h/2,z,.42,h,.42,paint)); box(x,y+h+.03,z,.54,.07,.54,paint)
    // The head: four posts around the smoke, a stone course, and a small roof of tiles on two falls.
    const t=y+h+.06; box(x,t+.13,z,.28,.26,.28,INK)
    for(const [a,b] of [[-.17,.17],[.17,.17],[.17,-.17],[-.17,-.17]]) box(x+a,t+.13,z+b,.11,.26,.11,paint)
    box(x,t+.29,z,.5,.07,.5,paint)
    as('lime',()=>tri([x-.23,t+.32,z+.23],[x+.23,t+.32,z+.23],[x,t+.49,z+.23],paint))
    as('tile',()=>{ for(const e of [-1,1]) { const q=[[x+e*.32,t+.29,z+.29],[x+e*.32,t+.29,z-.29],[x,t+.53,z-.29],[x,t+.53,z+.29]]; quad(...(e>0?q:[q[1],q[0],q[3],q[2]]),roof,e>0?.95:1.05) } })
    pole([x,t+.53,z+.3],[x,t+.53,z-.3],.045,roof,.045,5)
  }
  // Leaves are small faces turned every way, so that a bush has an edge against the wall.
  function leaves(at,spread,count,greens=[0x6f8f3a,0x8aa345,0x55752f],size=.13) {
    if(coarse) { count=Math.ceil(count/8); size*=2 }
    as('leaf',()=>{ for(let i=0;i<count;i++) {
      const a=random()*6.28,b=Math.acos(2*random()-1),r=Math.cbrt(random()),c=[at[0]+spread[0]*r*Math.sin(b)*Math.cos(a),at[1]+spread[1]*r*Math.cos(b),at[2]+spread[2]*r*Math.sin(b)*Math.sin(a)]
      const s=size*(.7+random()*.7),t=random()*3.14,u=[Math.cos(t)*s,Math.sin(t)*s*.6,-Math.sin(t)*s*.5],v=[-Math.sin(t)*s*.7,Math.cos(t)*s,.2*s],light=.72+.4*(.5+.5*Math.cos(b))
      quad(add(c,u,-1),add(c,v,-1),add(c,u),add(c,v),greens[i%greens.length],light)
    } })
  }
  function blooms(at,w,right=FRONT,colors=[0xd8344c,0xe85a6c,0xc42a44],count=16) {
    leaves(at,[Math.max(.09,Math.abs(right[0])*w),.1,Math.max(.09,Math.abs(right[2])*w)],count,[0x6f8f3a,0x55752f],.09)
    leaves([at[0],at[1]+.07,at[2]+.03],[Math.max(.08,Math.abs(right[0])*w),.08,Math.max(.08,Math.abs(right[2])*w)],Math.round(count*.7),colors,.065)
  }
  function pot(x,y,z,s=1,colors) {
    if(coarse) return
    as('wash',()=>{ for(const [a,b,h,g] of [[0,.13,.13,.21],[.13,.21,.17,.2],[.3,.2,.08,.13],[.38,.17,.05,.18]]) post(x,y+a*s,z,h*s,b*s,0xc47a4a,g*s,10) })
    blooms([x,y+.6*s,z],.26*s,FRONT,colors,Math.round(26*s))
  }
  function jar(x,y,z,s=1,paint=0xb56a42) { if(!coarse) as('wash',()=>{ for(const [a,b,h,g] of [[0,.11,.16,.24],[.16,.24,.2,.22],[.36,.22,.12,.11],[.48,.13,.05,.14]]) post(x,y+a*s,z,h*s,b*s,paint,g*s,10) }) }
  function barrel(x,y,z,s=1) {
    if(coarse) return
    as('wood',()=>{ post(x,y,z,.28*s,.19*s,0xa9713c,.24*s,10); post(x,y+.28*s,z,.28*s,.24*s,0xa9713c,.19*s,10) })
    for(const a of [.06,.24,.44]) post(x,y+a*s,z,.045*s,(a===.24?.247:.215)*s,0x4a3f38,(a===.24?.247:.215)*s,10)
  }
  // Pressed goods in sacking: a pillow drawn in by its cords.
  function bale(x,y,z,w=.6,h=.36,d=.42,paint=0xd9b787) {
    if(coarse) return
    // Only the seven corners from the front foot over the top to the back can be seen.
    const ring=(u,g)=>Array.from({length:8},(_,i)=>{ const t=-.55+i/7*(Math.PI+.8),c=Math.cos(t),s=Math.sin(t),p=.42; return [x+u*w,y+h/2+Math.sign(s)*Math.abs(s)**p*h/2*g,z+Math.sign(c)*Math.abs(c)**p*d/2*g] })
    const rows=[[-.5,.82,1],[-.25,.95,.82],[0,1.03,1],[.25,.95,.82],[.5,.82,1]],at=rows.map(r=>ring(r[0],r[1]))
    k.soft(()=>as('lime',()=>{ for(let r=1;r<rows.length;r++) for(let i=0;i<7;i++) { const e=rows[r-1][2],f=rows[r][2]; quad(at[r-1][i],at[r][i],at[r][i+1],at[r-1][i+1],paint,[e,f,f,e]) }
      const e=at[4]; for(let i=1;i<7;i++) tri(e[0],e[i+1],e[i],paint,.88) }),62)
    for(const u of [-.25,.25]) { const p=ring(u-.022,.985),q=ring(u+.022,.985); for(let i=0;i<7;i++) quad(p[i],q[i],q[i+1],p[i+1],0x7a5a38) }
  }
  function crate(x,y,z,s=.5) { if(coarse) return; as('board',()=>box(x,y+s/2,z,s,s,s,0xb58350)); for(const e of [-1,1]) { box(x+e*s*.46,y+s/2,z+s/2,.05,s,.05,0x7a5230); box(x,y+s/2+e*s*.46,z+s/2,s,.05,.05,0x7a5230) } }
  // A striped cloth over a stall, with a scalloped edge.
  function awning(x,y,z,w,d,drop,colors=[0xf4ead4,0xc8503c],stripe=.24) {
    const n=Math.max(3,Math.round(w/stripe)),s=w/n
    for(let i=0;i<n;i++) {
      const u=x-w/2+i*s,c=colors[i%colors.length]
      quad([u,y-drop,z+d],[u+s,y-drop,z+d],[u+s,y,z],[u,y,z],c,[.96,.96,1.05,1.05])
      quad([u,y-drop-.13,z+d+.01],[u+s,y-drop-.13,z+d+.01],[u+s,y-drop,z+d],[u,y-drop,z+d],c,.88); tri([u,y-drop-.13,z+d+.01],[u+s/2,y-drop-.2,z+d+.01],[u+s,y-drop-.13,z+d+.01],c,.85)
    }
  }
  function balcony(x,y,z,w,d,paint=0x8a5a34,{cross:braced=true}={}) {
    if(coarse) return box(x,y+.25,z+d/2,w,.6,d,paint)
    as('wood',()=>{
      box(x,y,z+d/2,w,.09,d,paint); for(let i=0;i<Math.round(w/.55)+1;i++) { const u=x-w/2+.12+i*(w-.24)/Math.round(w/.55); pole([u,y-.32,z],[u,y-.05,z+d*.8],.045,paint,.045,4) }
      const bars=Math.max(2,Math.round(w/.62))
      for(let i=0;i<=bars;i++) box(x-w/2+.04+i*(w-.08)/bars,y+.3,z+d-.04,.06,.52,.06,paint)
      box(x,y+.56,z+d-.04,w+.06,.07,.1,paint); box(x,y+.12,z+d-.04,w,.05,.05,paint); box(x+w/2-.03,y+.56,z+d/2,.07,.07,d,paint)
      if(braced) for(let i=0;i<bars;i++) { const a=x-w/2+.04+i*(w-.08)/bars,b=a+(w-.08)/bars; pole([a,y+.14,z+d-.04],[b,y+.54,z+d-.04],.022,paint,.022,4); pole([a,y+.54,z+d-.04],[b,y+.14,z+d-.04],.022,paint,.022,4) }
      else for(let i=0;i<w/.13;i++) box(x-w/2+.08+i*.13,y+.33,z+d-.04,.028,.42,.028,paint)
    })
  }
  function lamp(x,y,z) {
    if(coarse) return
    k.lights.push([x,y-.04,z+.36])
    pole([x,y+.16,z-.02],[x,y+.16,z+.3],.018,INK,.018,4); post(x,y-.14,z+.28,.2,.05,0xffd27a,.08,6); post(x,y+.06,z+.28,.1,.1,INK,.02,6)
  }
  // A round picture set in a wall, with a stone ring: a rose window or a clock.
  function round(name,at,right,r,{ring=CREAM,lit=false,n=20}={}) {
    if(lit) k.lights.push(add(at,cross(right,[0,1,0]),.04))
    const [layer,x,y,w,h]=PARTS[name],n0=cross(right,[0,1,0]),p=(a,q,d)=>add(add([at[0],at[1]+Math.sin(a)*q,at[2]],right,Math.cos(a)*q),n0,d)
    for(let i=0;i<n;i++) {
      const a=i/n*6.2832,b=(i+1)/n*6.2832,m=t=>[x+w*(.5+Math.cos(t)*.36),y+h*(.5-Math.sin(t)*.36)]
      tri(p(0,0,.02),p(a,r,.02),p(b,r,.02),0xffffff,1,[[x+w/2,y+h/2],m(a),m(b),layer,lit?2:1])
      if(ring!==null) as('block',()=>{ quad(p(a,r,.09),p(a,r*1.24,.09),p(b,r*1.24,.09),p(b,r,.09),ring,1.02); quad(p(a,r,.02),p(a,r,.09),p(b,r,.09),p(b,r,.02),ring,.6); quad(p(a,r*1.24,.09),p(a,r*1.24,0),p(b,r*1.24,0),p(b,r*1.24,.09),ring,.9) })
    }
  }
  // Paving a house stands on.
  function yard(x,y,z,w,d,paint=0xe3cfa9) { as('block',()=>box(x,y+.015,z,w,.07,d,paint)) }
  return {...k,slab,opening,wall,hall,quoins,slope,caps,gabled,hipped,leanTo,stairs,chimney,leaves,blooms,pot,jar,barrel,bale,crate,awning,balcony,lamp,round,yard}
}
