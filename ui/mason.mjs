// Tools for churches, mosques, forts and towers. Monuments are described in plain solids, and these give them
// laid stone, ribbed roofs, round domes, and doors and windows with stone around them.
import {INK,sculptor} from './sculpt.mjs'
import {fired} from './kit.mjs'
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
    post(x,y,z,h,r,paint,top=r,n) { const m=n>8?Math.max(n,16):n,make=()=>k.post(x,y,z,h,r,tone(paint),top,m),laid=r>.75&&h>2.4&&top>r*.5||n===4&&r>2; laid?k.as(fired(paint)?'brick':'block',make):r>.7&&r<7&&top>.3?k.as('lime',make):make() },
    box(x,y,z,w,h,d,paint) {
      const front=d<=.15&&w>.2&&h>.35,side=w<=.15&&d>.2&&h>.35
      if((front||side)&&(GLASS.has(paint)||LEAF.has(paint)&&h>=1)) {
        const door=LEAF.has(paint)||h>=1.4&&y-h/2<1.4
        return front?fit([x-w/2,y-h/2,z+d/2],FRONT,w,h,door):fit([x+w/2,y-h/2,z+d/2],SIDE,d,h,door)
      }
      // Large faces are laid in courses. Trim and small pieces stay smooth.
      if(h<1.2||w<1.1||d<1.1) k.box(x,y,z,w,h,d,tone(paint)); else k.as(fired(paint)?'brick':bright(paint)&&limed?'lime':'stone',()=>k.box(x,y,z,w,h,d,tone(paint)))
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
// The same tools, set down dz further from the water.
export function moved(k,dz) {
  const at=p=>[p[0],p[1],p[2]+dz],near=name=>(x,y,z,...rest)=>k[name](x,y,z+dz,...rest)
  return {...k,...Object.fromEntries(['box','post','gabled','hipped'].map(n=>[n,near(n)])),
    tri:(a,b,c,...rest)=>k.tri(at(a),at(b),at(c),...rest),quad:(a,b,c,d,...rest)=>k.quad(at(a),at(b),at(c),at(d),...rest),pole:(a,b,...rest)=>k.pole(at(a),at(b),...rest)}
}
// A hill behind the last terrace, r wide and h high, from grass at the foot to bare rock at the top. steep above 1 makes a
// hollow volcano's flank, below 1 a round hill. flat is the share of the radius left level on top.
export function mount(k,{x,z=-41,r,h,low=0x7f9150,high=0x8a8070,steep=1.5,flat=.04,rough=.16,seed=1,y=2.6}) {
  const sides=26,rings=8,noise=(i,j)=>{ const v=Math.sin((i%sides)*12.99+j*78.23+seed*37.7)*43758.5; return v-Math.floor(v)-.5 }
  const mid=z-r,blend=t=>{ const c=n=>Math.round((low>>n&255)+((high>>n&255)-(low>>n&255))*Math.min(1,Math.max(0,t*1.5-.35))); return c(16)<<16|c(8)<<8|c(0) }
  const at=(i,j)=>{ const t=j/rings,a=i/sides*2*Math.PI,ridge=1+rough*(Math.sin(a*5+seed)*.6+noise(i,0)*.7)*(1-t*.6),out=r*(flat+(1-flat)*(1-t))*(j===rings?1:ridge); return [x+Math.cos(a)*out,y+h*t**steep+(j&&j<rings?noise(i,j)*h*.05:0),mid+Math.sin(a)*Math.min(out,r)] }
  k.soft(()=>k.as('wash',()=>{ for(let j=0;j<rings;j++) for(let i=0;i<sides;i++) {
    const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),paint=blend((j+.5)/rings+noise(i,j+9)*.22),light=.94+noise(i,j+20)*.16
    k.tri(a,d,c,paint,light); k.tri(a,c,b,paint,light*.97)
  }
  for(let i=0;i<sides;i++) k.tri(at(i,rings),[x,y+h,mid],at(i+1,rings),high,1.04) }),75)
  // Scrub at the foot.
  for(let i=0;i<26;i++) { const a=.15+(noise(i,31)+.5)*2.8,o=r*(.62+(noise(i,33)+.5)*.34),t=1-o/r; k.post(x+Math.cos(a)*o,y+h*t**steep-.1,mid+Math.sin(a)*o,.5+noise(i,35)*.3,.6,[0x5f7a3c,0x6f8a48,0x54703a][i%3],.12,6) }
  return [x,y+h,mid]
}
export const smoke=(k,[x,y,z])=>{ for(let i=0;i<6;i++) k.leaves([x+i*.5+i*i*.06,y+.3+i*.75,z],[.35+i*.2,.35+i*.1,.35+i*.2],16+i*5,[0xe4ddd2,0xd2cabf,0xf0eae0],.4+i*.07) }
