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
const basket=(s,x,y,z,r=.22,fill=0xd9a441)=>{ s.as('mat',()=>s.post(x,y,z,r*1.1,r*.72,0xc49a5c,r,9)); s.leaves([x,y+r*1.15,z],[r*.75,.05,r*.75],12,[fill],.07) }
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
export const WORKS={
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
