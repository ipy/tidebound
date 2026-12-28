// The stone and tile houses of the Adriatic, after the six paintings in art/paint/houses.png.
// x and z are the middle of the ground a house covers, y the ground. Each design stays within 4.9 by 4.2.
import {CREAM,OAK} from './sculpt.mjs'

const TILE=0xec9e72,WARM=0xffe6bf,STONE=0xffeac8
const glazed=(x,y,w=.5,h=.8,more={})=>({x,y,w,h,face:'window',shutters:['shutter',w*.5],...more})
const barred=(x,y,w=.44,h=.5)=>({x,y,w,h,face:'grille',jambs:true})
const slit=(x,y)=>({x,y,w:.26,h:.5,face:'slit',jambs:true})
const arched=(x,w=.76,h=1.5,face='door')=>({x,y:.12,w,h,face,arch:1,sill:false,deep:.2})
export const SOUTHERN={
  // Two floors under a hipped roof, vine on one side and flowers on the other.
  home(s,x,y,z,wall=WARM) {
    const w=3.8,d=2.9,h=3.25
    s.yard(x+.1,y,z+.35,4.7,4)
    s.hall(x,y,z,w,h,d,wall,{corners:STONE,plinth:STONE,front:[glazed(.62,1.95,.52,.82,{box:true,lit:true}),glazed(2.5,1.95,.52,.82,{box:true}),arched(.72),barred(2.55,.55)],side:[slit(.45,1.95),glazed(1.75,1.95,.44,.76),{...slit(1.8,.6)}]})
    s.slab([x-w/2,y+1.72,z+d/2],[1,0,0],w,.09,.05,STONE); s.slab([x+w/2,y+1.72,z+d/2],[0,0,-1],d,.09,.05,STONE)
    s.hipped(x,y+h,z,w,d,1.15,TILE,{ridge:1.1}); s.chimney(x+.5,y+h+.75,z-.1,.75)
    s.stairs(x-.8,y,z+d/2+.18,1.1,1,.12,.2)
    s.pot(x-1.55,y,z+d/2+.32,.95); s.pot(x-.12,y,z+d/2+.32,.85)
    s.leaves([x+1.55,y+1.55,z+d/2+.1],[.32,.55,.12],44); s.blooms([x+1.5,y+1.95,z+d/2+.14],.42,[1,0,0],[0xe23a5c,0xf0587a,0xc92c52],40); s.pole([x+1.68,y,z+d/2+.06],[x+1.55,y+1.3,z+d/2+.06],.035,0x6b4a30)
    s.leaves([x-1.9,y+1.5,z+d/2+.05],[.24,.6,.2],46,[0x8aa03a,0xa8b84a,0x66812c])
  },
  // A tall house with a shop under a striped awning and a wooden balcony above.
  shop(s,x,y,z,wall=WARM) {
    const w=3.5,d=2.8,h=4.35
    s.yard(x,y,z+.45,4.7,4.1)
    s.hall(x,y,z,w,h,d,wall,{corners:STONE,plinth:STONE,front:[glazed(.45,3.2,.36,.5,{lit:true}),{...glazed(1.45,2.95,.54,.98),sill:false},glazed(2.72,3.2,.36,.5),glazed(.6,1.95,.34,.4,{lintel:false}),glazed(1.75,1.95,.34,.4,{lintel:false}),arched(2.5,.66,1.42),
      {x:.35,y:.35,w:1.6,h:1.1,face:'dark',deep:.5,sill:false,lintel:false}],side:[slit(.5,.7),slit(.5,1.95),slit(.5,3.2),slit(1.9,3.2),glazed(1.75,1.95,.38,.6)]})
    s.hipped(x,y+h,z,w,d,1.1,TILE,{ridge:.9}); s.chimney(x+.75,y+h+.45,z+.1,.8)
    s.balcony(x-.05,y+2.78,z+d/2,2.3,.6)
    s.awning(x-.62,y+1.72,z+d/2,2.05,.95,.32,[0xf6ead6,0xd9604e])
    for(const u of [-1.6,.36]) s.post(x+u,y,z+d/2+.9,1.42,.05,OAK)
    // The counter, with what is for sale.
    s.as('board',()=>s.box(x-.62,y+.5,z+d/2+.42,1.85,.09,.5,0xa9713f)); for(const u of [-1.45,.2]) s.box(x+u,y+.25,z+d/2+.42,.08,.5,.4,OAK)
    for(let i=0;i<4;i++) s.jar(x-1.35+i*.32,y+.54,z+d/2+.36,.42,[0xb56a42,0x9a5a38][i%2])
    for(let i=0;i<7;i++) s.post(x-.05+i%4*.09,y+.55,z+d/2+.3+(i>>2)*.12,.08,.05,[0xe9b23c,0xd8622f][i%2],.03,6)
    s.bale(x-.7,y,z+d/2+.75,.5,.26,.34); s.barrel(x+.55,y,z+d/2+.62,1); s.lamp(x+.62,y+1.72,z+d/2)
    s.leaves([x+1.25,y+2.4,z+d/2+.12],[.24,.95,.14],46); s.blooms([x+1.2,y+2.75,z+d/2+.18],.32,[1,0,0],[0xe23a8c,0xf05aa2,0xc92c72],44); s.blooms([x+1.35,y+1.85,z+d/2+.14],.22,[1,0,0],[0xe23a8c,0xf05aa2],22)
    s.stairs(x+1.08,y,z+d/2+.16,.95,1,.12,.2)
  },
  // A low house around a court, entered by an arch.
  court(s,x,y,z,wall=WARM) {
    const w=4.7,d=3.9,h=1.65,t=1.15,F=z+d/2
    s.yard(x,y,z+.15,4.9,4.3)
    // The open court, seen over the front range.
    s.as('block',()=>s.box(x,y+.04,z,w-.4,.08,d-.4,0xe9d6b2))
    s.wall([x-w/2,y,F],[1,0,0],w,h,wall,{holes:[{x:.45,y:.12,w:.5,h:1.05,face:'plank',jambs:true,sill:false},{x:1.62,y:.1,w:1.05,h:1.42,face:null,dark:0xe2caa0,arch:1,deep:.5,sill:false,stones:11},glazed(3.45,.62,.36,.5,{lit:true})]})
    s.wall([x+w/2,y,F],[0,0,-1],d,h,wall,{holes:[slit(.5,.7),slit(1.6,.7),slit(2.8,.7)]})
    s.quoins(x,y,z,w,h,d,STONE)
    // Three ranges with their roofs falling outward, and the inner walls of the far two.
    const T=(a,b,c,e)=>s.slope(a,b,c,e,TILE,{}),E=y+h-.08,R=y+h+.5,o=.24
    T([x+w/2+o,E,F+o],[x+w/2+o,E,z-d/2-o],[x+w/2-t,R,F-t+.55],[x+w/2-t,R,z-d/2+t])
    T([x-w/2-o,E,F+o],[x-w/2+t+.55,E,F+o],[x-w/2+.55,R,F-t+.4],[x-w/2+t+.55,R,F-t+.4]); T([x+w/2-t-.5,E,F+o],[x+w/2+o,E,F+o],[x+w/2-t-.5,R,F-t+.55],[x+w/2-t,R,F-t+.55])
    s.slope([x+w/2+o,E,z-d/2-o],[x-w/2-o,E,z-d/2-o],[x+w/2-t,R,z-d/2+t],[x-w/2+t,R,z-d/2+t],TILE,{shade:.75}); T([x-w/2-o,E,z-d/2-o],[x-w/2-o,E,F+o],[x-w/2+t,R,z-d/2+t],[x-w/2+t,R,F-t+.4])
    s.slope([x-w/2+t-.1,y+h-.15,z-d/2+t+.35],[x+w/2-t+.1,y+h-.15,z-d/2+t+.35],[x-w/2+t-.1,R,z-d/2+t],[x+w/2-t+.1,R,z-d/2+t],TILE); s.caps([x-w/2+t,R,z-d/2+t],[x+w/2-t,R,z-d/2+t],TILE)
    s.caps([x+w/2+o,E,F+o],[x+w/2-t,R,F-t+.55],TILE); s.caps([x+w/2-t-.5,R,F-t+.55],[x+w/2-t,R,F-t+.55],TILE); s.caps([x-w/2-o,E,F+o],[x-w/2+.55,R,F-t+.4],TILE); s.caps([x-w/2+.55,R,F-t+.4],[x-w/2+t+.55,R,F-t+.4],TILE)
    s.caps([x+w/2-t,R,F-t+.55],[x+w/2-t,R,z-d/2+t],TILE); s.caps([x-w/2+t,R,z-d/2+t],[x-w/2+t,R,F-t+.4],TILE)
    s.wall([x-w/2+t,y,z-d/2+t+.3],[1,0,0],w-2*t,h,wall,{holes:[{x:.3,y:.1,w:.5,h:1,face:'plank',sill:false},glazed(1.35,.6,.36,.5,{shutters:null})]})
    s.wall([x-w/2+t,y,F-t+.4],[0,0,-1],d-2*t+.1,h,wall)
    // An oven, a table and a lemon tree in the shade.
    s.post(x-.85,y,z-.35,.7,.42,STONE,.4,10); s.post(x-.85,y+.7,z-.35,.3,.4,STONE,.12,10); s.box(x-.85,y+.42,z+.06,.3,.3,.05,0x2a1f19)
    s.as('board',()=>s.box(x+.05,y+.45,z+.35,.8,.07,.45,OAK)); s.box(x+.05,y+.2,z+.35,.5,.4,.3,OAK)
    s.pole([x+.85,y,z],[x+.8,y+1.6,z],.07,0x6b4a30); s.leaves([x+.8,y+2.15,z],[.62,.55,.6],90,[0x5f8a35,0x7fa040,0x47702a]); s.leaves([x+.8,y+2.15,z+.1],[.62,.5,.6],14,[0xf0c23a],.1)
    s.chimney(x-.5,y+h+.2,z-d/2+.6,.7)
    s.leaves([x-.1,y+1.62,F+.1],[.75,.2,.14],56,[0x8aa03a,0xa8b84a,0x66812c]); for(const [u,v] of [[-2.1,.9],[-1.15,.7],[.85,.75],[1.9,.85]]) s.pot(x+u,y,F+.2,v)
  },
  // A tower house and a low wing joined by an open stair, with an olive in a walled bed.
  stairs(s,x,y,z,wall=WARM) {
    const w=2,d=3,h=3.35,X=x-1.35,F=z+d/2
    s.yard(x,y,z+.4,4.9,4.2)
    s.hall(X,y,z,w,h,d,wall,{corners:STONE,plinth:STONE,front:[glazed(.72,2.1,.5,.8,{lit:true}),arched(.6,.76,1.45)],side:[slit(.6,2.35),{...slit(1.7,2.5)}]})
    s.gabled(X,y+h,z,w,d,.75,TILE,{along:'z',wallPaint:wall}); s.chimney(X+.1,y+h+.45,z-.3,.7)
    const W=2.2,D=2.1,H=2.35,U=x+1.15,Z=z-.35
    s.hall(U,y,Z,W,H,D,wall,{corners:STONE,front:[{x:.16,y:1.16,w:.5,h:1,face:'plank',jambs:true,sill:false},glazed(1.35,1.3,.34,.52)],side:[slit(.8,1.3)]})
    s.gabled(U,y+H,Z,W,D,.62,TILE,{wallPaint:wall,end:.12}); s.chimney(U+.55,y+H+.3,Z-.2,.6)
    // The stair climbs from the front to the door of the wing.
    for(let i=0;i<8;i++) s.as('block',()=>s.box(U-.72,y+(8-i)*.145/2,Z+D/2+.12+i*.2,.62,(8-i)*.145,.2,0xecdcbc))
    for(let i=0;i<4;i++) s.as('block',()=>s.box(U-.34,y+(1.55-i*.32)/2,Z+D/2+.2+i*.4,.16,1.55-i*.32,.4,STONE))
    s.as('block',()=>{ s.box(U+.45,y+.24,F+.12,1.35,.48,.18,STONE); s.box(U+1.08,y+.24,F-.35,.18,.48,1,STONE) }); s.box(U+.4,y+.3,F-.4,1.25,.2,.95,0x6b5a35)
    s.leaves([U+.1,y+.55,F-.1],[.4,.18,.2],30,[0x6f8f3a,0xe9b93c,0xd9a02c],.09)
    s.pole([U+.75,y+.3,F-.45],[U+.62,y+1.05,F-.45],.11,0x6b563f,.07,7); s.pole([U+.62,y+1,F-.45],[U+.95,y+1.45,F-.45],.055,0x6b563f,.03,5); s.pole([U+.62,y+1,F-.45],[U+.3,y+1.4,F-.4],.055,0x6b563f,.03,5)
    s.leaves([U+.62,y+1.65,F-.45],[.72,.42,.5],110,[0x8a9a72,0x74875e,0xa3b088],.11)
    s.leaves([X-.2,y+1.75,F+.1],[.85,.2,.14],54,[0x8aa03a,0xa8b84a,0x66812c]); s.leaves([X-.95,y+1,F+.08],[.1,.75,.1],24,[0x8aa03a,0x66812c]); s.pot(X-.62,y,F+.3,.9); s.pot(X+.75,y,F+.26,.7)
  }
}
// Three sheds side by side behind two great arches.
export function stores(s,x,y,z,wall=WARM) {
  const w=5.2,d=3.3,h=2,F=z+d/2
  s.yard(x,y,z+.2,5.5,4)
  s.wall([x-w/2,y,F],[1,0,0],w,h,wall,{holes:[{x:.55,y:.05,w:1.55,h:1.75,arch:1,deep:1,sill:false,stones:11,dark:0x3a2c22},{x:3.05,y:.05,w:1.55,h:1.75,arch:1,deep:1,sill:false,stones:11,dark:0x3a2c22}]})
  s.wall([x+w/2,y,F],[0,0,-1],d,h,wall,{holes:[slit(.4,1.1),{x:1.2,y:.1,w:.5,h:1.05,face:'plank',jambs:true,sill:false},{x:2.3,y:1,w:.42,h:.6,face:'shutter',jambs:true}]})
  s.as('lime',()=>{ s.quad([x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[x-w/2,y+h,z-d/2],[x+w/2,y+h,z-d/2],wall,.7); s.quad([x-w/2,y,z-d/2],[x-w/2,y,F],[x-w/2,y+h,F],[x-w/2,y+h,z-d/2],wall,.85) })
  s.quoins(x,y,z,w,h,d,STONE)
  for(let i=0;i<3;i++) { const u=x-w/2+(i+.5)*w/3; s.gabled(u,y+h,z,w/3,d,.78,TILE,{along:'z',over:.05,wallPaint:wall}); s.slab([u-.11,y+h+.16,F],[1,0,0],.22,.26,.03,CREAM); s.slab([u-.06,y+h+.21,F],[1,0,0],.12,.16,.04,0x2a1f19) }
  for(const u of [-1.27,1.23]) {
    s.as('block',()=>s.box(x+u,y+.05,F+.05,1.5,.08,.6,0xe9d6b2))
    s.bale(x+u+.28,y+.08,F-.32); s.bale(x+u+.3,y+.44,F-.36,.5); s.bale(x+u+.22,y+.08,F+.12,.55,.32,.36,0xcfa872); s.barrel(x+u-.45,y+.08,F-.05,1.05); s.barrel(x+u-.42,y+.08,F-.6,1.05); if(u>0) s.barrel(x+u-.02,y+.08,F+.22,.95)
  }
  for(const u of [-2.38,2.34]) s.lamp(x+u,y+1.35,F)
}
// A parish church with a rose window, a porch and a bell tower.
export function church(s,x,y,z,wall=0xf2e0c0) {
  const w=4.3,d=4.6,h=3.5,F=z+d/2,X=x-.9
  s.yard(x,y,z+.7,7,6.2,0xead7b2)
  s.as('block',()=>{ for(let i=0;i<3;i++) s.box(X,y+.08+i*.15,F+.85-i*.28,3-i*.35,.16,1.1,0xeedfc0) })
  s.hall(X,y,z,w,h,d,wall,{corners:STONE,plinth:STONE,front:[{x:w/2-.5,y:.46,w:1,h:1.65,face:'portal',lit:true,deep:.3,sill:false,trim:null},slit(.55,1.05),slit(w-.8,1.05)],side:[{...slit(1,1.7),h:.8},{...slit(2.2,1.7),h:.8},{...slit(3.4,1.7),h:.8}]})
  s.gabled(X,y+h,z,w,d,1.45,TILE,{along:'z',wallPaint:wall,end:.02})
  s.round('rose',[X,y+3.75,F],[1,0,0],.48,{lit:true,ring:STONE})
  // A raised gable with its cornice and cross.
  for(const e of [-1,1]) { s.pole([X+e*(w/2+.32),y+h-.12,F+.06],[X,y+h+1.6,F+.06],.13,STONE,.13,6); s.slab([X+e*(w/2-.02)-.2,y+.3,F],[1,0,0],.4,h-.35,.12,STONE,{skin:'block'}); s.slab([X+e*(w/2-.02)-.27,y+h-.12,F],[1,0,0],.54,.2,.18,STONE) }
  s.box(X,y+h+1.75,F,.42,.36,.42,STONE); s.box(X,y+h+2.35,F,.09,.85,.09,STONE); s.box(X,y+h+2.45,F,.5,.09,.09,STONE)
  // The porch.
  for(const e of [-1,1]) { s.box(X+e*.82,y+.62,F+.24,.34,.36,.34,STONE); s.post(X+e*.82,y+.8,F+.24,1.35,.115,0xf6ead2,.1,12); s.box(X+e*.82,y+2.2,F+.24,.32,.12,.32,STONE) }
  s.box(X,y+2.33,F+.22,2.05,.16,.46,STONE); s.box(X,y+2.46,F+.24,2.32,.1,.58,STONE)
  // The gable over it: a field set back between two raking cornices, and a small roof that falls to both sides.
  s.as('lime',()=>s.tri([X-1.06,y+2.51,F+.36],[X+1.06,y+2.51,F+.36],[X,y+2.96,F+.36],0xe6cfa6,.86))
  const rake=(e,a,b,drop,paint)=>{ const A=[X+e*1.2,y+2.51,0],B=[X,y+3.06,0],at=([p,q],z,d)=>[p,q-d,z]; const f=[at(A,F+b,drop),at(B,F+b,drop),at(B,F+b,0),at(A,F+b,0)]; s.quad(...(e<0?f:[f[1],f[0],f[3],f[2]]),paint,1); const r=[at(A,F+b,0),at(B,F+b,0),at(B,F+a,0),at(A,F+a,0)]; s.quad(...(e<0?r:[r[1],r[0],r[3],r[2]]),paint,1.08) }
  for(const e of [-1,1]) rake(e,0,.54,-.11,STONE)
  // The tower stands at the right, a storey of bells under a tiled dome.
  const T=x+2.15,Z=z+.75,b=1.75,H=5.4
  s.hall(T,y,Z,b,H,b,wall,{skin:'block',plinth:STONE,front:[slit(.74,4.4),slit(.74,2.4)],side:[slit(.74,4.4)]})
  s.box(T,y+H+.06,Z,b+.24,.14,b+.24,STONE)
  const bell={x:.42,y:.2,w:.85,h:1.25,arch:1,face:'bell',deep:.3,sill:false,stones:7}
  s.hall(T,y+H+.13,Z,b-.06,1.75,b-.06,wall,{skin:'block',front:[bell],side:[bell]})
  s.box(T,y+H+1.94,Z,b+.3,.16,b+.3,STONE); s.box(T,y+H+2.08,Z,b,.14,b,STONE)
  dome(s,T,y+H+2.14,Z,.78,1,0xc9582f); for(const [p,q] of [[-.72,.72],[.72,.72],[.72,-.72],[-.72,-.72]]) s.post(T+p,y+H+2.15,Z+q,.34,.12,STONE,.03,6)
  s.box(T,y+H+3.55,Z,.08,.7,.08,STONE); s.box(T,y+H+3.65,Z,.4,.08,.08,STONE)
  for(const u of [-1.75,1.6]) { s.as('block',()=>s.box(X+u,y+.25,F+.75,.55,.5,.55,STONE)); s.pot(X+u,y+.5,F+.75,.95) }
}
// A dome of smooth rings, with ribs when they are asked for.
export function dome(s,x,y,z,r,tall=1,paint,{ribs=8,skin='wash',sides=20,rib=0xf4ead4,point=0,rings=7}={}) {
  const at=i=>{ const a=i/rings*Math.PI/2; return [Math.cos(a)*r,Math.sin(a)*r*tall+point*r*(i/rings)**4] }
  const spoke=(j,n=sides)=>[Math.cos(j/n*2*Math.PI),Math.sin(j/n*2*Math.PI)],P=(i,j,g=1)=>{ const [a,b]=at(i),[c,d]=spoke(j); return [x+c*a*g,y+b,z+d*a*g] }
  const N=(i,j)=>{ const a=i/rings*Math.PI/2,[c,d]=spoke(j); return [c*Math.cos(a),Math.max(.1,Math.sin(a)/tall),d*Math.cos(a)] }
  s.as(skin,()=>{ for(let i=0;i<rings;i++) for(let j=0;j<sides;j++) s.quad(P(i,j+1),P(i,j),P(i+1,j),P(i+1,j+1),paint,[.86+i*.03,.86+i*.03,.89+i*.03,.89+i*.03],undefined,[N(i,j+1),N(i,j),N(i+1,j),N(i+1,j+1)]) })
  for(let j=0;j<ribs;j++) for(let i=0;i<rings;i++) { const f=j*sides/ribs; s.pole(P(i,f,1.01),P(i+1,f,1.01),r*.05,rib,r*.05,4) }
}
