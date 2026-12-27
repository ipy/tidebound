// Tools for churches, mosques, forts and towers. Monuments are described in plain solids, and these give them
// laid stone, ribbed roofs, round domes, and doors and windows with stone around them.
import {INK,sculptor} from './sculpt.mjs'
import {dome as round} from './adriatic.mjs'

const PALE=0xf4ead4,GOLD=0xe6b44c
// Colors that stand for a dark opening in the descriptions.
const GLASS=new Set([INK,0x3c3430,0x3f5a63,0x3f5560,0x4f6a78]),LEAF=new Set([0x6f4630,0x70432f])
// Stone is warm, whatever the coast.
const tone=c=>{ const [r,g,b]=[c>>16,c>>8&255,c&255],pale=r+g+b>480&&r>=b; return Math.min(255,r*(pale?1.07:1))<<16|Math.min(255,g*(pale?.97:1))<<8|b*(pale?.88:1) }
const bright=c=>(c>>16)+(c>>8&255)+(c&255)>650
// Coasts that plaster their walls white.
const LIMED=new Set(['tiled','machiya','redtile','hanok','kasbah','coral','siam','steep','flat','thatch'])
const FRONT=[1,0,0],SIDE=[0,0,-1]
// Doors and windows of each family of coasts.
const FITTINGS={
  south:['window','portal',1],north:['leaded','oak',1],crow:['leaded','ruddy',1],flat:['mashrabiya','blue',1],tower:['mashrabiya','swahili',1],kasbah:['mashrabiya','blue',1],coral:['mashrabiya','swahili',1],ottoman:['mashrabiya','swahili',1],
  tiled:['fretwork','gate',0],machiya:['koshi','koshi',0],redtile:['koshi','leaf-door',0],hanok:['hanji','leaf-door',0],haveli:['haveli','teakdoor',1],siam:['haveli','teakdoor',0],bangla:['shade','teakdoor',1],
  steep:['shade','palmdoor',0],saddle:['haveli','teakdoor',0],thatch:['niche','palmdoor',0],clay:['niche','swahili',0]
}
const family=style=>FITTINGS[style]??FITTINGS[style==='painted'?'south':'north']

export function mason(plain,style='painted') {
  const k=sculptor(plain),[glass,gate,arched]=family(style),limed=LIMED.has(style)
  // A door or window set on the face of a wall that is already there.
  const fit=(o,right,w,h,door)=>k.opening(o,right,{x:0,y:0,w,h,deep:-.012,face:door?gate:glass,arch:arched&&h>w*1.15?1:0,bare:true,lit:!door&&k.random()<.34,trim:arched?PALE:0x8a5f3c,sill:!door,lintel:!arched,stones:w>1?11:7},PALE,'block')
  const own={
    ...k,
    tri:(a,b,c,paint,...rest)=>k.tri(a,b,c,tone(paint),...rest),quad:(a,b,c,d,paint,...rest)=>k.quad(a,b,c,d,tone(paint),...rest),
    pole:(a,b,r,paint,top,n)=>k.pole(a,b,r,tone(paint),top,n),
    // Round things are round. Six and eight sides stay where a tower means them.
    post(x,y,z,h,r,paint,top=r,n) { const m=n>8?Math.max(n,16):n,make=()=>k.post(x,y,z,h,r,tone(paint),top,m),laid=r>.75&&h>2.4&&top>r*.5||n===4&&r>2; laid?k.as('block',make):r>.7&&r<7&&top>.3?k.as('lime',make):make() },
    box(x,y,z,w,h,d,paint) {
      const front=d<=.15&&w>.2&&h>.35,side=w<=.15&&d>.2&&h>.35
      if((front||side)&&(GLASS.has(paint)||LEAF.has(paint)&&h>=1)) {
        const door=LEAF.has(paint)||h>=1.4&&y-h/2<1.4
        return front?fit([x-w/2,y-h/2,z+d/2],FRONT,w,h,door):fit([x+w/2,y-h/2,z+d/2],SIDE,d,h,door)
      }
      // Large faces are laid in courses. Trim and small pieces stay smooth.
      if(h<1.2||w<1.1||d<1.1) k.box(x,y,z,w,h,d,tone(paint)); else k.as(bright(paint)&&limed?'lime':'stone',()=>k.box(x,y,z,w,h,d,tone(paint)))
    }
  }
  return own
}
// Blue and grey roofs are laid in grey tile, pale ones in stone. Red ones keep their red tile.
const cover=(c,wanted)=>{ const [r,g,b]=[c>>16,c>>8&255,c&255]; return wanted!=='tile'?wanted:b>=r?'grey':r>150&&g>r*.76?'slate':wanted }
// A hipped roof whose ridge runs along x, w by d over all. lift turns the eaves up at the corners.
export function hip(k,x,y,z,w,d,h,color,{ridge=.5,lift=0,edge=null,cover:laid='tile'}={}) {
  const kind=cover(color,laid),over=Math.min(.5,d*.1)
  k.hipped(x,y,z,w-2*over,d-2*over,h,color,{over,ridge:w*ridge,lift:lift*1.3,sag:lift?.16:0,cover:kind,cap:edge??color,r:Math.min(.2,.08+w*.012)})
}
export function gable(k,x,y,z,w,d,h,color,wall) { k.gabled(x,y,z,w-.3,d-.4,h,color,{over:.2,end:.15,cover:cover(color,'tile'),wallPaint:wall??null}) }
// Rows of windows on the front and the right side of a building w by d.
export function windows(k,x,y,z,w,d,n,floors,gap) {
  for(let f=0;f<floors;f++) { for(let i=0;i<n;i++) k.box(x-w/2+(i+.5)*w/n,y+.95+f*gap,z+d/2,.36,.72,.02,INK); for(const e of [-.7,.5]) k.box(x+w/2,y+.95+f*gap,z+e,.02,.72,.36,INK) }
}
export function dome(k,x,y,z,r,color,n=6,sides=20) {
  round(k,x,y,z,r,.95,color,{ribs:0,sides:Math.max(sides,16),rings:Math.max(5,n)})
  k.post(x,y,z,.12,r*1.05,PALE,r*1.05,Math.max(sides,16)); k.post(x,y+r*.93,z,r*.28+.2,.05,GOLD,.02,6); k.post(x,y+r*.98+.12,z,.12,.02,GOLD,.1,8)
}
export function minaret(k,x,y,z,h,c=PALE,cap=0x6f8890) {
  k.post(x,y,z,h*.1,.56,c,.46,12); k.post(x,y,z,h,.4,c,.32,12)
  for(const f of [.45,.72]) { k.post(x,y+h*f-.22,z,.24,.36,c,.62,12); k.post(x,y+h*f,z,.26,.62,PALE,.62,12) }
  for(const f of [.24,.6,.86]) k.box(x,y+h*f,z+.36,.2,.5,.06,INK)
  k.post(x,y+h,z,h*.22,.42,cap,.02,12); k.post(x,y+h*1.2,z,.4,.03,GOLD,.02,5)
}
