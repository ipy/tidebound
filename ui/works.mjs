// What a captain builds, and the trades of a town. Every coast builds them from its own walls and roofs.
import {CREAM,OAK,INK} from './sculpt.mjs'
import {dome} from './adriatic.mjs'

const F=[1,0,0],R=[0,0,-1],STONE=0xffeac8,SAIL=0xf4ead4
// Walls, roof and openings of a workshop by family of manners.
const TRIMS={
  south:{wall:0xffe6bf,skin:'lime',roof:0xe08d5c,cover:'tile',door:'plank',window:'grille',corners:STONE,frame:CREAM},
  brick:{wall:0xc4694c,skin:'brick',roof:0xa8583e,cover:'tile',door:'teal',window:'sash',corners:0xeadcc0,frame:0xf2e6cc},
  frame:{wall:0xf2e6c8,skin:'lime',roof:0xa06a48,cover:'shingle',door:'oak',window:'leaded',beams:0x4a3223,frame:null},
  rag:{wall:0xb5ada0,skin:'rag',roof:0x707b82,cover:'slate',door:'ruddy',window:'sash',corners:0xd0c8b8,frame:0xd8cfbe},
  board:{wall:0xb5492f,skin:'board',roof:0x8a6a50,cover:'shingle',door:'hatch',window:'sash',frame:0xf4ead4},
  sand:{wall:0xf6e6c4,skin:'mud',flat:true,door:'blue',window:'mashrabiya',frame:0xf4ead4,arch:true},
  coral:{wall:0xfff6e4,skin:'lime',flat:true,door:'swahili',window:'mashrabiya',frame:0xf6eedb},
  thatch:{wall:0xc08a5c,skin:'mud',roof:0xd0a95e,cover:'thatch',door:'palmdoor',window:'niche',frame:null},
  palm:{wall:0xd9b678,skin:'mat',roof:0xb8955a,cover:'thatch',door:'palmdoor',window:'niche',raised:.5,frame:null},
  grey:{wall:0xf3ead8,skin:'lime',roof:0x7d8688,cover:'grey',door:'leaf-door',window:'bars',plinth:0xc9bfaa,sag:.12,frame:null,posts:0x7a3a28},
  dark:{wall:0xe6d3ae,skin:'lime',roof:0x68737a,cover:'grey',door:'koshi',window:'koshi',beams:0x4a3226,sag:.08,frame:null}
}
export const KIN={painted:'south',gable:'brick',timbered:'frame',crow:'rag',bryggen:'board',flat:'sand',tower:'sand',kasbah:'sand',haveli:'sand',coral:'coral',ottoman:'south',thatch:'thatch',clay:'thatch',bangla:'thatch',
  steep:'palm',siam:'palm',saddle:'palm',tiled:'grey',redtile:'grey',hanok:'grey',machiya:'dark'}
export const trimOf=style=>{ const t=TRIMS[KIN[style]]; return style==='redtile'?{...t,roof:0xc9623f}:style==='clay'?{...t,wall:0xb5623f}:t }

// A small workshop with a door and a window or two, w by d, its floor at y.
export function shop(s,t,x,y,z,w,d,h,{door=.35,size=.62,windows=1,tall=.36,open=null,lit=true}={}) {
  const base=t.raised??0,Y=y+base,Z=z+d/2,holes=[{x:w*door-size/2,y:.06,w:size,h:Math.min(1.3,h-.3),face:t.door,sill:false,trim:t.frame,arch:t.arch?1:0}]
  if(open) holes[0]={x:w*door-open/2,y:.04,w:open,h:Math.min(1.45,h-.35),dark:0x34241b,deep:.6,sill:false,trim:t.frame,arch:t.arch||t.cover==='tile'?1:0}
  for(let i=0;i<windows;i++) { const u=w*(door<.5?.72:.28)+(i-(windows-1)/2)*.75; holes.push({x:u-.2,y:h*.42,w:.4,h:.5,face:t.window,lit:lit&&!i,trim:t.frame}) }
  if(base) { s.as('wood',()=>{ for(const a of [-.46,0,.46]) for(const b of [-.42,.42]) s.post(x+a*w,y,z+b*d,base,.09,OAK); s.box(x,Y-.05,z,w+.35,.1,d+.4,OAK) }) }
  if(t.plinth) s.as('block',()=>s.box(x,Y+.09,z,w+.24,.18,d+.24,t.plinth))
  s.hall(x,Y,z,w,h,d,t.wall,{skin:t.skin,corners:t.corners??null,front:holes,side:[{x:d*.4,y:h*.42,w:.36,h:.46,face:t.window,trim:t.frame}]})
  if(t.beams) beams(s,x,Y,z,w,h,d,t.beams)
  if(t.posts) for(let i=0;i<=3;i++) s.post(x-w/2+i*w/3,Y+.15,Z+.05,h-.15,.07,t.posts,.07,8)
  if(t.flat) parapet(s,x,Y+h,z,w,d,t.wall,t.skin)
  else s.gabled(x,Y+h,z,w,d,h*(t.cover==='thatch'?.75:.42),t.roof,{cover:t.cover,wallPaint:t.wall,skin:t.skin,sag:t.sag??0,over:t.cover==='thatch'?.42:.26,end:t.cover==='grey'?.25:.14,cap:t.cover==='grey'?0xb9b4a6:t.roof})
  return Y+h
}
// Posts, rails and braces standing out from plaster.
export function beams(s,x,y,z,w,h,d,paint,{every=.62,brace=true,lines=[.04,.96]}={}) {
  s.as('wood',()=>{ for(const [o,r,l] of [[[x-w/2,y,z+d/2],F,w],[[x+w/2,y,z+d/2],R,d]]) {
    const n=Math.max(2,Math.round(l/every)),at=(u,v)=>[o[0]+r[0]*u,o[1]+v,o[2]+r[2]*u]
    for(let i=0;i<=n;i++) s.slab(at(Math.min(l-.11,Math.max(0,i*l/n-.055)),0),r,.11,h,.045,paint)
    for(const v of lines) s.slab(at(0,Math.min(h-.12,v*h)),r,l,.12,.055,paint)
    if(brace) for(const [a,b] of [[.02,1/n],[1-.02,1-1/n]]) { const n0=r===F?[0,0,.03]:[.03,0,0],p=at(a*l,h*.1),q=at(b*l,h*.9); s.pole([p[0]+n0[0],p[1],p[2]+n0[2]],[q[0]+n0[0],q[1],q[2]+n0[2]],.05,paint,.05,4) }
  } })
}
// A flat roof behind a low wall, plastered and a little uneven.
export function parapet(s,x,y,z,w,d,paint,skin='mud',{h=.3,merlon=null}={}) {
  s.as(skin,()=>{ s.box(x,y+.02,z,w-.1,.05,d-.1,paint); for(const [a,b,p,q] of [[0,d/2-.08,w,.16],[0,-d/2+.08,w,.16],[w/2-.08,0,.16,d],[-w/2+.08,0,.16,d]]) s.box(x+a,y+h/2,z+b,p,h,q,paint)
    if(merlon) for(let i=0;i<Math.round(w/.42);i++) s.post(x-w/2+.2+i*.42,y+h,z+d/2-.08,.2,.13,paint,.02,4) })
}

const cask=(s,x,y,z,n)=>{ for(let i=0;i<n;i++) s.barrel(x+i*.52,y,z+(i%2)*.12,1) }
export const basket=(s,x,y,z,r=.22,fill=0xd9a441)=>{ s.as('mat',()=>s.post(x,y,z,r*1.1,r*.72,0xc49a5c,r,9)); s.leaves([x,y+r*1.15,z],[r*.75,.05,r*.75],12,[fill],.07) }
// Bolts of cloth on a line between two posts, w wide, turned to the quay. Each hangs in soft folds from a pegged edge.
export function drying(s,x,y,z,w,colors,h=1.95) {
  for(const e of [-1,1]) { s.pole([x+e*w/2,y,z],[x+e*w/2,y+h+.12,z],.06,OAK,.05,6); s.pole([x+e*w/2,y+h*.62,z],[x+e*(w/2+.02),y,z-.55],.035,OAK,.035,5) }
  const each=(w-.16)/colors.length,line=u=>y+h-.09*Math.sin(Math.PI*(u-x+w/2)/w)
  for(let i=0;i<8;i++) { const a=x-w/2+i*w/8,b=a+w/8; s.pole([a,line(a),z],[b,line(b),z],.018,0xe6d3ac,.018,4) }
  for(const [i,c] of colors.entries()) {
    const from=x-w/2+.08+i*each+.05,wide=each-.1,low=y+.38+(i%2)*.13,N=8
    const at=(n,v)=>{ const u=from+wide*n/N,fold=Math.sin(n*1.75+i)*.075*v; return [u,line(u)+(low-line(u))*v+(v===1?.05*Math.sin(n*.9+i*2):0),z+.03+fold] }
    for(let n=0;n<N;n++) { const lit=v=>[1,.8,1.08,.9][(n+v)%4]; s.as('wash',()=>{ s.quad(at(n,1),at(n+1,1),at(n+1,.06),at(n,.06),c,[lit(0),lit(1),lit(1)*.96,lit(0)*.96]); s.quad(at(n,.06),at(n+1,.06),at(n+1,0),at(n,0),c,1.14) }) }
    for(const n of [1,N/2,N-1]) { const p=at(n,0); s.box(p[0],p[1],p[2]+.03,.03,.1,.03,0xd9b787) }
  }
}
// Sawn boards stacked with gaps to dry, and round logs in a heap. Both lie along x.
const boards=(s,x,y,z,w,rows,n=4)=>s.as('plank',()=>{ for(let j=0;j<rows;j++) for(let i=0;i<n;i++) s.box(x+(j%2?.05:-.04),y+.08+j*.13,z+(i-(n-1)/2)*.27,w,.08,.24,[0xd9a566,0xc78f52,0xe6b87a][(i+j)%3]) })
export const logs=(s,x,y,z,w,base,r=.17)=>{ for(let j=0;j<base;j++) for(let i=0;i<base-j;i++) { const a=[x-w/2+(i+j)%2*.07,y+r+j*r*1.72,z+(i-(base-1-j)/2)*r*2.05],b=[a[0]+w,a[1],a[2]]; s.as('wood',()=>s.pole(a,b,r,[0x8f6540,0x7d5636,0xa07148][(i+j*2)%3],r*.92,9)); s.as('wood',()=>s.pole([b[0]-.01,b[1],b[2]],[b[0]+.015,b[1],b[2]],r*.86,0xe2b67c,r*.86,9)) } }
export const embers=(s,at,right,w,h,arch=1)=>s.opening(at,right,{x:0,y:0,w,h,arch,face:'saffron',lit:true,sill:false,deep:.14,trim:0xeadcc0},0xc4664a,'brick')
export const chimney=(s,x,y,z,h,r=.34,paint=0xb8573f)=>{ s.as('brick',()=>{ s.post(x,y,z,h,r,paint,r*.72,10); s.post(x,y+h,z,.16,r*.88,0xa84a36,r*.88,10) }) }
const crossed=(s,x,y,z,n,paint)=>{ for(let i=0;i<n;i++) s.post(x+(i%3)*.4,y,z+(i>2?.36:0),.5,.17,paint,.2,9) }
// An open shed: posts and a roof in the manner of the coast.
export function shed(s,t,x,y,z,w,d,h) {
  s.as('wood',()=>{ for(const a of [-1,0,1]) for(const b of [-1,1]) s.box(x+a*(w/2-.12),y+h/2,z+b*(d/2-.12),.15,h,.15,OAK); for(const b of [-1,1]) s.box(x,y+h-.06,z+b*(d/2-.12),w,.14,.14,OAK) })
  if(t.flat) { s.as('thatch',()=>s.box(x,y+h+.09,z,w+.5,.16,d+.5,0xd0a95e)); s.as('wood',()=>{ for(let i=0;i<=6;i++) s.pole([x-w/2+i*w/6,y+h+.02,z-d/2-.35],[x-w/2+i*w/6,y+h+.02,z+d/2+.35],.045,OAK,.045,5) }) }
  else s.gabled(x,y+h,z,w,d,Math.min(1.1,h*.45),t.roof,{cover:t.cover,over:.3,end:.2,sag:t.sag??0,cap:t.cover==='grey'?0xb9b4a6:t.roof})
}
export const WORKS={
  sawmill(s,t,x,y,z) {
    shed(s,t,x-.55,y,z-.75,3.5,2.1,2.05)
    // A log on trestles with the long saw standing in it, between the man above and the man below.
    s.as('wood',()=>{ for(const a of [-1.75,.45]) for(const b of [-1,1]) s.pole([x+a,y,z-.75+b*.5],[x+a,y+1.02,z-.75+b*.12],.075,OAK,.075,6) })
    s.as('wood',()=>s.pole([x-2.15,y+1.2,z-.75],[x+.95,y+1.2,z-.75],.24,0x8f6540,.21,11)); s.as('wood',()=>s.pole([x+.94,y+1.2,z-.75],[x+.97,y+1.2,z-.75],.19,0xe2b67c,.19,11))
    s.slab([x-.62,y+.55,z-.46],F,.13,1.35,.03,0xc3ccd0); s.as('wood',()=>{ for(const h of [.52,1.93]) s.pole([x-.86,y+h,z-.45],[x-.24,y+h,z-.45],.04,0x9a6238,.04,6) })
    boards(s,x-1.2,y,z+1.35,2.3,6); logs(s,x+1.55,y,z+.95,1.9,4)
    s.as('wash',()=>s.post(x-.4,y,z+.35,.26,.55,0xe8c78e,.08,12)); s.as('wood',()=>{ s.box(x+2.05,y+.24,z-1.15,.4,.48,.4,0x8a5530); s.pole([x+2.05,y+.45,z-1.15],[x+2.35,y+1.1,z-1.05],.035,0xc08a52,.03,5) }); s.slab([x+1.92,y+.42,z-1.0],F,.24,.22,.04,0x9aa6aa)
  },
  tarworks(s,t,x,y,z) {
    // Billets smolder under turf. The tar runs down a gutter into casks.
    s.as('leaf',()=>{ s.post(x-.95,y+.04,z-.35,1.15,1.6,0x8a8450,1.02,16); s.post(x-.95,y+1.19,z-.35,.5,1.02,0x7c7846,.34,16) }); s.as('mud',()=>{ s.post(x-.95,y,z-.35,.3,1.72,0xa07c56,1.62,16); s.post(x-.95,y+1.69,z-.35,.16,.36,0x4a382c,.3,12) })
    for(let i=0;i<11;i++) { const a=-.35-i*.26; s.as('wood',()=>s.pole([x-.95+Math.cos(a)*1.66,y+.06,z-.35-Math.sin(a)*1.66],[x-.95+Math.cos(a)*1.1,y+1.15,z-.35-Math.sin(a)*1.1],.075,0x7d5636,.06,6)) }
    embers(s,[x-1.2,y+.1,z+1.27],F,.5,.5)
    s.as('wood',()=>{ s.pole([x+.45,y+.42,z+.2],[x+1.3,y+.3,z+.75],.11,0x6b4628,.11,7) }); for(let i=0;i<5;i++) { const a=x+.95+(i%3)*.52,b=z+1.05+(i>2?.5:0); s.as('wood',()=>s.post(a,y,b,.62,.21,0x3a2c24,.21,10)); for(const u of [.08,.48]) s.post(a,y+u,b,.05,.225,0x201813,.225,10); if(i%2) s.post(a,y+.6,b,.03,.17,0x15100d,.17,10) }
    shop(s,t,x+1.45,y,z-1.1,1.9,1.7,1.55,{door:.3,windows:0,open:.8}); logs(s,x-1.35,y,z+1.85,1.6,2,.13)
  },
  foundry(s,t,x,y,z) {
    shop(s,t,x+1.05,y,z-.55,2.7,2.5,2,{door:.35,open:1.1})
    // The furnace is a tapering stack of stone, charged from a ramp behind.
    s.as('block',()=>{ s.post(x-1.35,y,z-.35,.4,1.32,0xd9c4a0,1.28,4); s.post(x-1.35,y+.4,z-.35,2.5,1.24,0xe6d2ae,.74,8) }); s.as('brick',()=>{ s.post(x-1.35,y+2.9,z-.35,.75,.74,0xb8573f,.6,10); s.post(x-1.35,y+3.65,z-.35,.18,.7,0xa84a36,.7,10) }); s.post(x-1.35,y+3.84,z-.35,.02,.5,0x3a2018,.5,10)
    for(const h of [1.05,1.9]) s.post(x-1.35,y+h,z-.35,.07,1.17-.2*h+.14,0x4a4643,1.15-.2*h+.14,8)
    embers(s,[x-1.72,y+.16,z+.86],F,.74,.78); s.as('mud',()=>s.box(x-1.35,y+.1,z+1.5,.8,.14,1.05,0xb08a5e)); s.part('saffron',[x-1.42,y+.19,z+2],[x-1.28,y+.19,z+2],[x-1.28,y+.19,z+.95],[x-1.42,y+.19,z+.95],{lit:true,tint:0xffa040})
    s.as('wash',()=>{ s.box(x-.05,y+.62,z+.25,.62,.4,.5,0x8a5a3a) }); s.pole([x-.35,y+.6,z+.2],[x-.85,y+.45,z-.05],.07,0x4a4643,.05,7)
    for(let j=0;j<3;j++) for(let i=0;i<4-j;i++) s.box(x+.85+i*.24+j*.12,y+.1+j*.14,z+1.45,.2,.12,1,[0x5c6469,0x6b757a][(i+j)%2]); s.as('wash',()=>{ s.post(x+2.1,y,z+1.35,.42,.48,0x2c2623,.1,11); s.post(x+2.35,y,z+1.8,.26,.32,0x38302c,.08,10) })
  },
  smithy(s,t,x,y,z) {
    const top=shop(s,t,x-.75,y,z-.55,3,2.4,1.95,{door:.72,windows:1,size:.7}); chimney(s,x-1.7,top-.5,z-.9,1.95)
    // The forge stands in the open shade beside the house.
    s.as('wood',()=>{ for(const [a,b] of [[2.35,.75],[2.35,-1.55],[.85,.75]]) s.box(x+a,y+.95,z+b,.14,1.9,.14,OAK); s.box(x+1.6,y+1.86,z+.75,1.7,.13,.14,OAK) })
    if(t.flat) s.as('thatch',()=>s.box(x+1.6,y+2,z-.4,1.95,.12,2.7,0xd0a95e)); else s.gabled(x+1.6,y+1.92,z-.4,1.6,2.4,.62,t.roof,{along:'z',cover:t.cover,over:.2,end:.18,cap:t.cover==='grey'?0xb9b4a6:t.roof})
    s.as('brick',()=>s.box(x+1.75,y+.42,z-.85,1.05,.84,.95,0xb8573f)); s.as('wash',()=>s.post(x+1.75,y+.84,z-.85,.1,.36,0x2c2623,.26,10)); s.part('saffron',[x+1.5,y+.95,z-.62],[x+2,y+.95,z-.62],[x+2,y+.95,z-1.05],[x+1.5,y+.95,z-1.05],{lit:true,tint:0xff9a3c})
    s.as('wood',()=>s.post(x+1.35,y,z+.35,.46,.25,0x8a5530,.23,10)); s.box(x+1.35,y+.56,z+.35,.3,.2,.2,0x4c5559); s.box(x+1.35,y+.7,z+.35,.52,.12,.24,0x5f6a6f); s.pole([x+1.6,y+.7,z+.35],[x+1.86,y+.72,z+.35],.09,0x5f6a6f,.01,7)
    // What it makes, on a rack toward the street.
    s.as('wood',()=>{ for(const a of [-1.9,-.3]) s.box(x+a,y+.6,z+1.5,.09,1.2,.09,OAK); for(const h of [.55,1.12]) s.box(x-1.1,y+h,z+1.5,1.7,.07,.07,OAK) })
    for(let i=0;i<5;i++) { const u=x-1.75+i*.33; s.as('wood',()=>s.pole([u,y+.12,z+1.62],[u,y+1.3,z+1.52],.026,0xb98350,.026,5)); if(i%3===0) s.box(u,y+1.32,z+1.52,.3,.11,.09,0x5f6a6f); else if(i%3===1) s.slab([u-.12,y+1.16,z+1.57],F,.24,.26,.03,0x8b979c); else for(const a of [-.08,0,.08]) s.pole([u+a,y+1.28,z+1.52],[u+a,y+1.52,z+1.52],.014,0x5f6a6f,.01,4) }
    s.crate(x+.3,y,z+1.65,.46); s.barrel(x+2.2,y,z+1.6)
  },
  powdermill(s,t,x,y,z) {
    // Thick walls, a light roof and a turning edge stone, away from any fire.
    s.as('block',()=>{ for(const [a,b,w,d] of [[-1,-1.55,3,.42],[-2.35,-.55,.42,2],[.35,-.55,.42,2]]) s.box(x+a,y+.95,z+b,w,1.9,d,0xe6d2ae) })
    s.as('wood',()=>{ s.box(x-1,y+1.86,z+.38,3,.15,.16,OAK); for(const a of [-2.35,.35]) s.box(x+a,y+.95,z+.42,.2,1.9,.2,OAK) })
    if(t.flat) s.as('thatch',()=>s.box(x-1,y+2,z-.6,3.5,.13,2.6,0xd0a95e)); else s.gabled(x-1,y+1.92,z-.6,3.1,2.3,.85,t.roof,{cover:t.cover,over:.25,end:.2,cap:t.cover==='grey'?0xb9b4a6:t.roof})
    s.as('block',()=>{ s.post(x-1,y,z-.4,.42,.98,STONE,.94,14); s.pole([x-1.12,y+.9,z-.05],[x-.88,y+.9,z-.05],.48,0xd8c8a8,.48,16) }); s.post(x-1,y+.42,z-.4,.03,.8,0x3a3632,.8,14); s.as('wood',()=>{ s.box(x-1,y+1.05,z-.4,.14,1.3,.14,OAK); s.pole([x-1,y+.9,z-.5],[x-1,y+.9,z+.9],.05,0x9a6238,.05,6) })
    // The store is a low vault with an iron door, behind a bank of earth.
    s.as('block',()=>{ s.box(x+1.7,y+.6,z-.95,1.5,1.2,1.5,STONE); s.pole([x+.95,y+1.2,z-.95],[x+2.45,y+1.2,z-.95],.74,0xf0dcb6,.74,14) }); s.opening([x+1.42,y+.05,z-.19],F,{x:0,y:0,w:.56,h:.95,face:t.door,arch:1,sill:false,deep:.03,trim:STONE},STONE,'block')
    s.as('leaf',()=>{ for(const [a,b,r] of [[2.4,.15,.55],[1.2,.3,.42],[1.85,.42,.36]]) s.post(x+a,y,z+b,r*.8,r,0x8a9450,r*.35,10) })
    for(let i=0;i<6;i++) { const a=x-.55+(i%3)*.46,b=z+1.25+(i>2?.44:0); s.as('wood',()=>s.post(a,y,b,.46,.17,0x9c5a3c,.17,10)); for(const u of [.07,.33]) s.post(a,y+u,b,.04,.182,0xd9a441,.182,10) }
    s.pole([x-2.2,y,z+1.7],[x-2.2,y+1.9,z+1.7],.045,OAK,.03,6); s.quad([x-2.2,y+1.25,z+1.7],[x-1.45,y+1.3,z+1.75],[x-1.45,y+1.72,z+1.75],[x-2.2,y+1.82,z+1.7],0xc8402e,[.8,1.05,1.05,.8])
  },
  oilmill(s,t,x,y,z) {
    shop(s,t,x+.95,y,z-.6,2.9,2.4,1.9,{door:.68,windows:1})
    // A round trough with its upright stone, driven by a beam that a mule walks round.
    s.as('block',()=>{ s.post(x-1.25,y,z+.1,.5,1.12,STONE,1.06,16); s.post(x-1.25,y+.5,z+.1,.12,1.14,0xffeeca,1.14,16) }); s.post(x-1.25,y+.62,z+.1,.02,.96,0x6b6a2e,.96,16)
    s.as('block',()=>s.pole([x-1.02,y+1.12,z+.42],[x-.72,y+1.12,z+.52],.52,0xe2cfa6,.52,16)); s.as('wood',()=>{ s.box(x-1.25,y+1.35,z+.1,.17,1.5,.17,OAK); s.pole([x-1.25,y+1.14,z+.1],[x+.5,y+1.02,z+.75],.055,0x9a6238,.055,6) })
    for(let i=0;i<4;i++) s.jar(x+.55+i*.5,y,z+1.15+(i%2)*.32,1.05,[0xb56a42,0xc47a4e][i%2]); for(const [a,b,c] of [[-2.2,1.5,0x59603a],[-1.65,1.75,0x6d6a3a]]) basket(s,x+a,y,z+b,.27,c)
    s.as('mat',()=>{ for(let i=0;i<5;i++) s.post(x+2.35,y+i*.09,z+.95,.075,.29,i%2?0xc49a5c:0xb58a4c,.29,12) })
  },
  press(s,t,x,y,z) {
    shop(s,t,x-.7,y,z-.45,3.1,2.4,1.9,{door:.3,open:1.05})
    // The beam press stands in the yard: two posts, a long lever, a stone and a vat.
    s.as('wood',()=>{ for(const a of [-.32,.32]) s.box(x+1.55,y+1,z-.7+a,.2,2,.2,OAK); s.box(x+1.55,y+1.95,z-.7,.3,.2,1,OAK); s.pole([x+1.55,y+1.5,z-1],[x+1.5,y+1.05,z+1.85],.13,OAK,.1,7); s.post(x+1.55,y,z+.05,.62,.62,0x9a6238,.56,12); s.post(x+1.55,y+.8,z+.05,.1,.5,0x8a5530,.5,12) })
    s.post(x+1.55,y+.55,z+.05,.09,.52,0x6a2338,.52,12); s.as('block',()=>s.post(x+1.5,y+.2,z+1.7,.55,.24,STONE,.24,10)); s.pole([x+1.5,y+.75,z+1.75],[x+1.5,y+1.05,z+1.75],.03,INK,.03,5)
    cask(s,x-1.9,y,z+1.45,4); basket(s,x+.5,y,z+1.5,.27,0x6a2f5a)
  },
  weaving(s,t,x,y,z) {
    shop(s,t,x-.55,y,z-.35,3.2,2.5,2,{door:.28,windows:2})
    // Dyed lengths drying on a rail, and vats of color.
    drying(s,x+1.75,y,z-1.2,1.35,[0xb8413a,0xd9a441]); drying(s,x+1.75,y,z+.45,1.35,[0x2f5f86,0xe9dcc0])
    for(const [i,c] of [0x2f5f86,0xb8413a,0xd9a441].entries()) { s.as('block',()=>s.post(x-1.7+i*.8,y,z+1.6,.42,.32,STONE,.32,12)); s.post(x-1.7+i*.8,y+.36,z+1.6,.07,.27,c,.27,12) }
  },
  curing(s,t,x,y,z) {
    shop(s,t,x+1.05,y,z-.3,2.4,2.3,1.75,{door:.35})
    s.as('wood',()=>{ for(let r=0;r<3;r++) { for(const a of [-2.35,-1.25,-.2]) s.post(x+a,y,z-1.5+r*1.35,1.85,.05,OAK,.05,6); s.pole([x-2.45,y+1.82,z-1.5+r*1.35],[x-.1,y+1.82,z-1.5+r*1.35],.04,OAK,.04,5) } })
    for(let r=0;r<3;r++) for(let j=0;j<9;j++) { const u=x-2.25+j*.25,v=z-1.5+r*1.35; s.post(u,y+1.05,v,.66,.07,0x8fa5a2,.025,5); s.post(u,y+.86,v,.19,.09,0x64847f,.02,4) }
    cask(s,x+.35,y,z+1.6,4)
  },
  saltpans(s,t,x,y,z) {
    for(let r=0;r<2;r++) for(let j=0;j<3;j++) { const u=x-1.7+j*1.7,v=z-1+r*2; s.as('mud',()=>{ s.box(u,y+.05,v,1.6,.1,1.9,0xd9b98a); for(const [a,b,p,q] of [[0,.88,1.66,.14],[0,-.88,1.66,.14],[.76,0,.14,1.9],[-.76,0,.14,1.9]]) s.box(u+a,y+.14,v+b,p,.2,q,0xcaa572) }); s.box(u,y+.13,v,1.4,.04,1.62,[0x9cc4bc,0xe6ddd2,0xf2ece0,0xb5d0c8,0xeae2d6,0xa8cac0][r*3+j]) }
    for(const [u,v,q] of [[1.75,1,.62],[0,-1.1,.42],[-1.6,1.2,.34]]) { s.post(x+u,y+.14,z+v,q,q*1.05,0xfffaf0,.04,12); s.post(x+u+.3,y+.14,z+v+.25,q*.5,q*.6,0xf4eee2,.03,10) }
    s.pole([x+.7,y+.12,z+1.6],[x+1.35,y+1.1,z+1.2],.03,OAK,.03,5); s.as('wood',()=>s.box(x+.62,y+.2,z+1.68,.5,.16,.05,OAK))
  },
  well(s,t,x,y,z) {
    s.yard(x,y,z,5,4.4,0xf0dcb6)
    s.as('block',()=>{ s.post(x,y+.03,z,.2,1.75,STONE,1.75,8); s.post(x,y+.22,z,.72,1,0xffe9c6,.98,12); s.post(x,y+.92,z,.12,1.12,STONE,1.12,12) }); s.post(x,y+1.03,z,.03,.8,0x2f4f55,.8,14)
    s.as('wood',()=>{ for(const a of [-1,1]) s.box(x+a*1.02,y+1.65,z,.17,1.35,.17,OAK); s.pole([x-1.25,y+2.1,z],[x+1.25,y+2.1,z],.09,OAK,.09,8); s.pole([x+1.25,y+2.1,z],[x+1.25,y+1.75,z+.1],.04,OAK,.04,5) })
    for(let i=0;i<4;i++) s.post(x-.18+i*.12,y+2.1,z,.001,.001,OAK); s.pole([x,y+2.1,z],[x,y+1.45,z],.025,0xe6d3ac,.025,5); s.as('wood',()=>s.post(x,y+1.2,z,.3,.15,0x9a6238,.19,9))
    if(t.flat) s.hipped(x,y+2.35,z,2.2,1.5,.7,0xd0a95e,{cover:'thatch',ridge:.7,over:.2}); else s.gabled(x,y+2.38,z,2.3,1.3,.62,t.roof,{cover:t.cover,end:.1,over:.24,sag:t.sag??0,cap:t.cover==='grey'?0xb9b4a6:t.roof})
    s.jar(x+1.7,y+.05,z+1.35,.9); s.jar(x+2.1,y+.05,z+1.05,.7,0xc47a4e); s.pot(x-1.9,y+.05,z+1.4,1); s.as('block',()=>s.box(x-1.95,y+.3,z-.9,.5,.5,1.7,STONE)); s.box(x-1.95,y+.56,z-.9,.34,.04,1.5,0x5b8f97)
  },
  market(s,t,x,y,z) {
    s.yard(x,y,z,5,4.4,0xf0dcb6)
    for(const [u,v,w,c] of [[-1.35,-.75,2.1,0xc8503c],[1.3,-1.05,1.9,0x2f6f86],[-1.2,1.05,1.8,0xd9a030]]) {
      s.as('wood',()=>{ for(const a of [-w/2+.06,w/2-.06]) { s.box(x+u+a,y+.85,z+v+.55,.08,1.7,.08,OAK); s.box(x+u+a,y+1,z+v-.45,.08,2,.08,OAK) } }); s.awning(x+u,y+2.05,z+v-.5,w+.2,1.2,.36,[SAIL,c],.22)
      s.as('board',()=>{ s.box(x+u,y+.62,z+v+.2,w-.1,.08,.8,0xb98350); s.box(x+u,y+.3,z+v+.55,w-.2,.55,.06,0xa9713f) })
      for(let i=0;i<4;i++) { const g=x+u-w/2+.32+i*(w-.6)/3; if(i%2) basket(s,g,y+.66,z+v+.3,.16,[0xe9b23c,0xc8402e,0x7fa040][(i+Math.round(v*3)&3)%3]); else s.jar(g,y+.66,z+v+.2,.55,[0xb56a42,0x9a5a38][i>>1]) }
    }
    s.bale(x+1.1,y+.05,z+1.35); s.bale(x+1.75,y+.05,z+1.3,.55,.34,.42,0xc9a46a); s.crate(x+1.5,y+.05,z+.75,.46); s.barrel(x+2.15,y+.05,z+.75); basket(s,x+.45,y+.05,z+1.75,.26,0xd9622f)
  },
  glassworks(s,t,x,y,z) {
    const top=shop(s,t,x-.65,y,z-.2,3.4,2.8,2.25,{door:.32,open:1.15,windows:1})
    // A brick cone where the glass is melted, glowing at the mouth.
    s.as('brick',()=>{ s.post(x+1.75,y,z+.1,1.1,.98,0xb8573f,.86,14); s.post(x+1.75,y+1.1,z+.1,3.4,.86,0xb8573f,.36,14); s.post(x+1.75,y+4.5,z+.1,.24,.42,0xa84a36,.42,14) })
    s.wall([x+1.36,y,z+1.12],F,.8,1.05,0xc4664a,{skin:'brick',holes:[{x:.13,y:.2,w:.54,h:.62,arch:1,face:'saffron',lit:true,sill:false,deep:.2,trim:0xeadcc0,stones:7}]}); s.as('brick',()=>s.box(x+1.76,y+.52,z+.98,.8,1.04,.24,0xc4664a))
    for(let i=0;i<5;i++) s.post(x-2+i*.36,y,z+1.65,.32+i%2*.12,.1,[0x4f9a8c,0x7fb8c4,0x9c5f8a][i%3],.05,8); s.crate(x+.35,y,z+1.65,.5); return top
  },
  ropeyard(s,t,x,y,z) {
    // A hull in frame under a hoist.
    s.as('wood',()=>{
      for(let j=0;j<4;j++) s.box(x-1.8+j*1.2,y+.16,z,.3,.32,1.1,0x6a4630)
      s.pole([x-2.3,y+.42,z],[x+2.1,y+.42,z],.13,0x9a6238,.13,6); s.pole([x+2.1,y+.42,z],[x+2.55,y+1.75,z],.12,0x9a6238,.08,6); s.pole([x-2.3,y+.42,z],[x-2.5,y+1.6,z],.12,0x9a6238,.08,6)
      const beam=u=>1.02*Math.sqrt(Math.max(.12,1-(u/2.6)**2))
      for(let j=0;j<9;j++) { const u=-2.05+j*.5,b=beam(u); for(const e of [-1,1]) { let p=[x+u,y+.45,z]; for(let n=1;n<5;n++) { const a=n/4*1.35,q=[x+u,y+.45+1.25*(1-Math.cos(a)),z+e*b*Math.sin(a)]; s.pole(p,q,.055,0xb98350,.055,4); p=q } } }
      // The lower planks are already on, on the side that faces the quay.
      for(let j=0;j<8;j++) { const u=-2.05+j*.5,v=u+.5; for(let n=0;n<2;n++) { const P=(k,m)=>{ const a=m/4*1.35; return [x+k,y+.45+1.25*(1-Math.cos(a)),z+beam(k)*Math.sin(a)+.05] }; s.as('board',()=>s.quad(P(u,n+.3),P(v,n+.3),P(v,n+1.3),P(u,n+1.3),0xb07c4c,[.75,.75,1,1])) } }
      for(const e of [-1,1]) s.pole([x-.4+e*.9,y,z-1.6],[x-.4,y+3.7,z-.9],.09,OAK,.07,6); s.pole([x-.4,y+3.6,z-.9],[x-.2,y+3.3,z+.6],.07,OAK,.06,6)
    })
    s.pole([x-.2,y+3.3,z+.6],[x-.2,y+2.1,z+.6],.022,0xe6d3ac,.022,4); s.as('thatch',()=>{ for(let j=0;j<3;j++) { s.post(x-1.9+j*.72,y,z+1.75,.2,.31,0xdabd80,.31,12); s.post(x-1.9+j*.72,y+.2,z+1.75,.14,.25,0xcdae6c,.25,12) } })
    for(let r=0;r<3;r++) for(let j=0;j<3-r;j++) s.pole([x+.7,y+.12+r*.2,z+1.55+(j+r/2)*.24],[x+2.4,y+.12+r*.2,z+1.55+(j+r/2)*.24],.115,0xa8703f,.105,8)
  },
  beacon(s,t,x,y,z) {
    s.as('block',()=>{ s.post(x,y,z,.7,1.75,0xe6cfa6,1.6,10); s.post(x,y+.7,z,5.2,1.05,STONE,.78,16); s.post(x,y+5.9,z,.22,1.12,STONE,1.18,16) })
    s.wall([x-.32,y+.66,z+1.03],F,.64,1.15,STONE,{skin:'block',holes:[{x:.1,y:.05,w:.44,h:.92,arch:1,face:t.door,sill:false,stones:7}]}); s.as('block',()=>s.box(x,y+1.24,z+.96,.64,1.15,.13,STONE)); s.stairs(x,y,z+1.62,.7,4,.17,.17)
    for(const [i,v] of [2.5,4,5.1].entries()) s.opening([x-.12+i%2*.1,y+v,z+.93-i*.05],F,{x:0,y:0,w:.22,h:.42,deep:.02,face:'slit',lit:i===1},STONE,'block')
    for(let i=0;i<12;i++) { const a=i*Math.PI/6; s.pole([x+Math.cos(a)*1.08,y+6.1,z+Math.sin(a)*1.08],[x+Math.cos(a)*1.08,y+6.5,z+Math.sin(a)*1.08],.03,INK,.03,4); s.pole([x+Math.cos(a)*1.08,y+6.5,z+Math.sin(a)*1.08],[x+Math.cos(a+.524)*1.08,y+6.5,z+Math.sin(a+.524)*1.08],.03,INK,.03,4) }
    for(let i=0;i<8;i++) { const a=i*Math.PI/4,b=a+Math.PI/4,g=[Math.cos(a)*.55,Math.sin(a)*.55],q=[Math.cos(b)*.55,Math.sin(b)*.55]; s.part('saffron',[x+q[0],y+6.12,z+q[1]],[x+g[0],y+6.12,z+g[1]],[x+g[0],y+7.05,z+g[1]],[x+q[0],y+7.05,z+q[1]],{lit:true,tint:0xffe9b0}); s.pole([x+g[0],y+6.1,z+g[1]],[x+g[0],y+7.1,z+g[1]],.04,INK,.04,4) }
    dome(s,x,y+7.05,z,.7,.75,t.flat?0xe9dcc0:0xb5583a,{ribs:0,sides:14,rings:4}); s.post(x,y+7.5,z,.5,.05,0xe6b44c,.02,6)
  },
  battery(s,t,x,y,z) {
    s.as('block',()=>{ s.box(x,y+.45,z-.55,5,.9,2.5,0xe0c597) }); s.as('board',()=>s.box(x,y+.92,z-.35,4.7,.05,1.9,0xb58350))
    s.wall([x-2.5,y,z+1.6],F,5,1.35,0xf0d7a8,{skin:'block'}); s.as('block',()=>{ s.box(x,y+.66,z+1.16,5,1.32,.86,0xf0d7a8); s.box(x,y+.1,z+1.75,5.15,.2,.35,0xdcc094) })
    for(let j=0;j<4;j++) s.as('block',()=>s.box(x-1.98+j*1.32,y+1.62,z+1.18,.78,.56,.84,0xf4deb4))
    for(let j=0;j<3;j++) { const u=x-1.32+j*1.32; s.as('wood',()=>{ s.box(u,y+1.1,z+.15,.5,.24,1.1,0x7a4c2c); for(const a of [-.29,.29]) for(const b of [-.25,.55]) s.pole([u+a-.04,y+1.07,z+b],[u+a+.04,y+1.07,z+b],.14,0x5c3a24,.14,10) }); s.pole([u,y+1.36,z-.5],[u,y+1.46,z+1.75],.17,0x4a4643,.115,10); s.pole([u,y+1.46,z+1.72],[u,y+1.465,z+1.82],.15,0x3a3632,.15,10) }
    for(let j=0;j<3;j++) for(let n=0;n<3-j;n++) s.post(x+1.7+n*.17+j*.085,y+.95+j*.14,z-1.3,.14,.085,0x3a3632,.05,7)
    s.pole([x-2.2,y+.9,z-1.4],[x-2.2,y+4.1,z-1.4],.05,OAK,.035,6); s.quad([x-2.2,y+3.3,z-1.4],[x-1,y+3.2,z-1.25],[x-1,y+3.85,z-1.25],[x-2.2,y+4,z-1.4],0xc8402e,[.8,1.05,1.05,.8])
  }
}
// What makes a row of homes more than cottages. Craftsmen keep a bench and a sign before their door.
export function bench(s,t,x,y,z) {
  const Z=z+1.75
  s.as('wood',()=>{ s.box(x-1.35,y+.5,Z,1.15,.08,.42,0xb07c4c); for(const a of [-.48,.48]) for(const b of [-.14,.14]) s.box(x-1.35+a,y+.24,Z+b,.07,.48,.07,OAK); s.box(x-1.62,y+.6,Z,.24,.12,.16,0x9a6238); s.pole([x-1.3,y+.57,Z],[x-.95,y+.57,Z+.08],.03,0xd9a566,.03,5) })
  s.awning(x-1.35,y+1.72,Z-.42,1.5,.72,.3,[SAIL,0x2f6f86],.2); s.as('wood',()=>{ for(const a of [-.68,.68]) s.pole([x-1.35+a,y,Z+.24],[x-1.35+a,y+1.44,Z+.24],.035,OAK,.035,5) })
  s.pole([x+1.75,y,Z],[x+1.75,y+1.85,Z],.05,OAK,.04,6); s.pole([x+1.75,y+1.75,Z],[x+1.2,y+1.75,Z],.03,INK,.03,5); s.as('board',()=>s.box(x+1.45,y+1.42,Z,.44,.4,.05,0xd9a030)); s.box(x+1.45,y+1.42,Z+.04,.08,.26,.02,0x5b3a22); s.box(x+1.45,y+1.52,Z+.045,.24,.08,.02,0x5b3a22)
  s.barrel(x+2.15,y,Z-.25); s.crate(x+.55,y,Z+.05,.42)
}
// A merchant's house: tall, with an arcade or a colonnade below, a balcony on the main floor and a walled court with trees in pots.
export function mansion(s,t,x,y,z,v=0) {
  const swept=t.cover==='grey',w=3.7,d=2.7,low=1.55,high=t.cover==='thatch'||t.raised?1.65:1.75,Y=y+(t.raised??.12),Z=z-.35+d/2,cz=z-.35,upper=t.flat||t.cover==='tile'||t.cover==='slate'||t.cover==='shingle'?1.35:swept?1.15:0
  s.yard(x,y,z,5,4.4,0xf0dcb6)
  if(t.raised) s.as('wood',()=>{ for(const a of [-.46,-.15,.15,.46]) for(const b of [-.42,.42]) s.post(x+a*w,y,cz+b*d,t.raised,.1,OAK); s.box(x,Y-.05,cz,w+.5,.12,d+.6,OAK) }); else s.as('block',()=>s.box(x,y+.09,cz,w+.24,.18,d+.24,t.plinth??STONE))
  const arch=t.arch||t.cover==='tile'?1:0,bays=[.3,1.12,1.94,2.76]
  s.hall(x,Y,cz,w,low,d,t.wall,{skin:t.skin,corners:t.corners??null,front:bays.map((u,i)=>i===1+v%2?{x:u,y:.04,w:.66,h:1.22,face:t.door,sill:false,trim:t.frame,arch}:{x:u+.05,y:.3,w:.54,h:.86,face:t.window,trim:t.frame,arch,lit:i===0,shutters:null}),side:[{x:.5,y:.45,w:.45,h:.6,face:t.window,trim:t.frame},{x:1.6,y:.45,w:.45,h:.6,face:t.window,trim:t.frame}]})
  s.hall(x,Y+low,cz,w,high,d,t.wall,{skin:t.skin,corners:t.corners??null,front:bays.map((u,i)=>({x:u+.03,y:i===1||i===2?.12:.38,w:.56,h:i===1||i===2?1.16:.9,face:t.window,trim:t.frame,arch,lit:i%2===1,sill:!(i===1||i===2)})),side:[{x:.5,y:.4,w:.45,h:.75,face:t.window,trim:t.frame,lit:true},{x:1.6,y:.4,w:.45,h:.75,face:t.window,trim:t.frame}]})
  let top=Y+low+high
  if(upper) { s.hall(x,top,cz,w,upper,d,t.wall,{skin:t.skin,corners:t.corners??null,front:bays.map((u,i)=>({x:u+.08,y:.32,w:.46,h:.66,face:t.window,trim:t.frame,lit:i===2})),side:[{x:.55,y:.3,w:.4,h:.6,face:t.window,trim:t.frame}]}); top+=upper }
  if(t.beams) { beams(s,x,Y+low,cz,w,high,d,t.beams); if(upper) beams(s,x,Y+low+high,cz,w,upper,d,t.beams) }
  if(t.posts) for(let i=0;i<=4;i++) s.post(x-w/2+i*w/4,Y,Z+.05,low+high,.08,t.posts,.08,8)
  // A course of stone at each floor and a balcony before the two tall windows.
  for(const h of upper?[Y+low,Y+low+high]:[Y+low]) s.slab([x-w/2-.03,h-.06,Z],F,w+.06,.12,.08,t.corners??t.frame??CREAM)
  const by=Y+low+.06,bz=Z+.3,wood=Boolean(t.beams||t.posts||t.raised)
  s.as(wood?'wood':'block',()=>{ s.box(x,by,bz,1.95,.1,.62,wood?OAK:STONE); for(const a of [-.8,.8]) s.box(x+a,by-.16,Z+.14,.14,.26,.24,wood?OAK:STONE); s.box(x,by+.5,bz+.27,1.95,.07,.09,wood?OAK:STONE); for(const e of [-1,1]) s.box(x+e*.94,by+.5,bz,.08,.07,.6,wood?OAK:STONE); for(let i=0;i<=8;i++) s.post(x-.92+i*.23,by+.05,bz+.27,.44,.045,wood?0x9a6238:0xfff4e0,.035,6) })
  if(t.flat) { parapet(s,x,top,cz,w,d,t.wall,t.skin,{h:.4}); s.awning(x+.7,top+1.35,cz-.7,1.7,1.4,.2,[SAIL,0x2f6f86],.25); s.as('wood',()=>{ for(const [a,b] of [[-.1,.6],[1.5,.6],[-.1,-.7],[1.5,-.7]]) s.pole([x+a,top,cz+b],[x+a,top+(b>0?1.15:1.35),cz+b],.04,OAK,.04,5) }) }
  else if(t.cover==='grey'||t.cover==='thatch') s.gabled(x,top,cz,w,d,t.cover==='thatch'?1.6:1,t.roof,{cover:t.cover,wallPaint:t.wall,skin:t.skin,sag:t.sag??0,over:.5,end:.32,cap:t.cover==='grey'?0xb9b4a6:t.roof,lift:swept?.3:0})
  else { s.hipped(x,top,cz,w,d,1.15,t.roof,{cover:t.cover,over:.36,ridge:1.5}); for(const e of [-1,1]) chimney(s,x+e*1.2,top+.3,cz-.4,1.15,.2,t.skin==='brick'?0xa84a36:0xe6cda2) }
  // The ridge of an eastern house sweeps up to its ends.
  if(swept) for(const e of [-1,1]) for(let i=0;i<5;i++) { const at=q=>[x+e*(.5+q*.36),top+1.08+(q/5)**2*.62,cz]; s.pole(at(i),at(i+1),.085,0xf0e8d6,.08,6) }
  // The court: a low wall with a gate, and orange trees in pots.
  s.as('block',()=>{ for(const e of [-1,1]) { s.box(x+e*1.62,y+.3,z+2.02,1.65,.6,.2,t.corners??t.wall); s.box(x+e*1.62,y+.63,z+2.02,1.72,.08,.28,STONE); s.box(x+e*.7,y+.52,z+2.02,.3,1.04,.3,STONE); s.post(x+e*.7,y+1.04,z+2.02,.24,.05,0xe6b44c,.13,8) } })
  for(const e of [-1,1]) { const u=x+e*1.75,q=z+1.45; s.post(u,y,q,.36,.17,0xb56a42,.24,10); s.pole([u,y+.3,q],[u,y+.85,q],.035,0x7a5a3a,.03,5); s.leaves([u,y+1.08,q],[.34,.34,.34],60,[0x4f7a3a,0x6b9444,0x87ab50],.13); s.leaves([u,y+1.06,q+.12],[.3,.26,.26],9,[0xe9902c],.09) }
}
