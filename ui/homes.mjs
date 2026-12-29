// Dwellings and storehouses beyond the Adriatic. Each manner is told by its shape: how it stands on the ground, opens to the street and sheds rain.
// Inventions in the manner of the period, not surveys. x and z are the middle of the ground, 4.9 by 4.2 at most. v picks one of a manner's designs.
import {OAK,INK} from './sculpt.mjs'
import {beams,parapet,trimOf,KIN as KINS} from './works.mjs'
import {dome} from './adriatic.mjs'

const F=[1,0,0],R=[0,0,-1],GOLD=0xe6b44c,PALE=0xf6ecd6,DARK=0x4a3223,LIME=0xfff4e0,STONE=0xffeac8
const hole=(x,y,w,h,face,more={})=>({x,y,w,h,face,trim:null,sill:false,lintel:false,...more})
const framed=(x,y,w,h,face,more={})=>({x,y,w,h,face,trim:PALE,...more})
const door=(x,face,more={})=>({x,y:.08,w:.62,h:1.35,face,trim:PALE,sill:false,...more})
const KIND=style=>KINS[style]
const lamps=(s,at)=>{ for(const [x,y,z] of at) { s.pole([x,y+.42,z],[x,y+.62,z],.012,INK,.012,4); s.as('wash',()=>{ s.post(x,y,z,.05,.07,0xd9a441,.09,8); s.post(x,y+.05,z,.16,.1,0xe23c2c,.15,8); s.post(x,y+.21,z,.16,.15,0xe23c2c,.1,8); s.post(x,y+.37,z,.06,.09,0xd9a441,.07,8) }) } }
// A line of tiles raised along a ridge, its ends swept up like a swallow's tail.
const swallow=(s,x,y,z,w,paint=0xf2ead8,{rise=.55,r=.1}={})=>{ const at=t=>[x+t*w/2,y+rise*Math.abs(t)**4,z]; s.as('wash',()=>{ for(let i=0;i<12;i++) s.pole(at(i/6-1),at((i+1)/6-1),r,paint,r,5); for(const e of [-1,1]) s.pole(at(e),[x+e*(w/2+.22),y+rise+.26,z],r*.9,paint,.02,5) }) }
const ladder=(s,x,y,z,h,w=.7)=>{ const n=Math.ceil(h/.2); s.as('wood',()=>{ for(let i=0;i<n;i++) s.box(x,y+h*(i+.5)/n,z+.95-.8*i/n,w,.05,.2,0x9a6b42); for(const e of [-1,1]) s.pole([x+e*w/2,y,z+1.05],[x+e*w/2,y+h,z+.1],.045,OAK,.045,4) }) }
const stilts=(s,x,y,z,w,d,h,nx=3)=>s.as('wood',()=>{ for(let i=0;i<nx;i++) for(const e of [-1,1]) s.post(x+(i/(nx-1)-.5)*w,y,z+e*d/2,h,.095,OAK,.095,7); s.box(x,y+h-.04,z,w+.3,.11,d+.3,0x8a5f3c) })
const rail=(s,x,y,z,w,paint=0x9a6b42,h=.5)=>s.as('wood',()=>{ s.box(x,y+h,z,w,.06,.07,paint); s.box(x,y+.12,z,w,.05,.05,paint); for(let i=0;i<=Math.round(w/.16);i++) s.box(x-w/2+i*w/Math.round(w/.16),y+h/2,z,.03,h,.03,paint) })

export const HOMES={
  // Narrow brick fronts of the Low Countries and the Hanse, each with its own gable.
  gable(s,x,y,z,v) {
    s.yard(x,y,z+.3,4.8,3.9,0xe0d6c4)
    for(let i=0;i<2;i++) {
      const w=2.05,d=3,h=3.2+((v+i*2)%3)*.5,u=x-1.08+i*2.16,Z=z+d/2,form=(v+i)%3,c=[0xc4694c,0xa8543c,0xd68a62,0xb05a44,0xe0c49a][(v*2+i)%5],teal=['teal','green','ruddy'][(v+i)%3]
      const floors=Math.floor((h-1.6)/1)
      const row=f=>[.3,1.22].map((a,j)=>framed(a,1.72+f*1,.5,.68,'sash',{lit:(f+j+i+v)%3===0}))
      s.hall(u,y,z,w,h,d,c,{skin:'brick',front:[door(i?1.2:.24,teal,{arch:.5}),framed(i?.3:1.18,.55,.56,.72,'shop',{lit:true,shutters:i===v%2?['dutch',.2]:null}),...Array.from({length:floors},(_,f)=>row(f)).flat()],side:[framed(.6,1.8,.4,.6,'sash'),framed(1.9,1.8,.4,.6,'sash')]})
      const g=1.75
      s.gabled(u,y+h,z-.12,w,d-.2,g,0xa8573e,{along:'z',over:.02,end:-.02})
      // The gable stands up in front of the roof.
      const steps=form===1?9:5,cream=form===1?PALE:0xf2e8d0
      for(let k=0;k<steps;k++) { const t=(k+.5)/steps,width=form===2?w*(1-t)+.18:form===1?w*(t<.35?1-.9*t:.7-.72*(t-.35)**.8):w-.1-k*(w-.45)/steps,sh=(g+.25)/steps
        s.as('brick',()=>s.box(u,y+h+sh*(k+.5),Z-.06,width,sh+.005,.24,c)); if(form!==2) for(const e of [-1,1]) s.box(u+e*(width/2-.05),y+h+sh*(k+1)+(form?-.02:.03),Z-.05,form?.12:.24,form?sh:.07,.3,cream) }
      if(form===2) for(const e of [-1,1]) s.pole([u+e*(w/2+.02),y+h,Z],[u,y+h+g+.25,Z],.07,cream,.07,4)
      s.box(u,y+h+g+.34,Z-.05,.3,.16,.32,cream); s.post(u,y+h+g+.4,Z-.05,.3,.1,cream,.02,8)
      s.slab([u-w/2,y+h-.05,Z],F,w,.1,.08,cream); s.opening([u-.26,y+h+.35,Z+.07],F,framed(0,0,.52,.62,'hatch',{deep:.01}),c,'brick')
      s.as('wood',()=>s.pole([u,y+h+1.2,Z],[u,y+h+1.2,Z+.6],.06,DARK,.06,5)); s.pole([u,y+h+1.18,Z+.52],[u,y+h+.75,Z+.52],.018,0xe6d3ac,.018,4)
      s.stairs(i?u+.5:u-.47,y,Z+.24,.8,2,.1,.18)
    }
    if(v%2) s.barrel(x+.1,y,z+1.95); else s.pot(x+.12,y,z+1.9,.8)
  },
  // Oak frames and pale plaster, the upper floor leaning over the street.
  timbered(s,x,y,z,v) {
    const w=3.7,d=2.8,Z=z+d/2,c=[0xfff1d4,0xffe4b8,0xf6d6b0][v%3],roof=[0xa06a48,0x8d6a50,0xb0744e][v%3],cross=v%2
    s.yard(x,y,z+.35,4.7,3.9,0xd9cfbc)
    s.hall(x,y,z-.1,w-.35,1.45,d-.3,0xc9bda8,{skin:'rag',front:[door(.35,'oak',{h:1.2}),framed(1.35,.5,.7,.62,'leaded',{lit:true}),framed(2.4,.5,.6,.62,'leaded')],side:[framed(1,.5,.5,.6,'leaded')]})
    s.as('wood',()=>{ for(let i=0;i<9;i++) s.box(x-w/2+.1+i*(w-.2)/8,y+1.45,Z-.05,.12,.14,.5,DARK) })
    s.hall(x,y+1.52,z,w,1.55,d,c,{front:[hole(.5,.45,.6,.72,'leaded',{lit:true,deep:.06}),hole(1.55,.45,.6,.72,'leaded',{deep:.06}),hole(2.6,.45,.6,.72,'leaded',{lit:v%2===1,deep:.06})],side:[hole(.8,.45,.5,.7,'leaded',{deep:.06})]})
    beams(s,x,y+1.52,z,w,1.55,d,DARK)
    if(cross) {
      s.gabled(x,y+3.07,z,w,d,1.75,roof,{along:'z',cover:'shingle',wallPaint:c,barge:DARK,over:.3,end:.26,cap:0x7a5a40})
      s.as('wood',()=>{ s.pole([x,y+3.05,Z+.03],[x,y+4.7,Z+.03],.06,DARK,.06,4); for(const e of [-1,1]) { s.pole([x+e*.85,y+3.05,Z+.03],[x+e*.85,y+3.95,Z+.03],.05,DARK,.05,4); s.pole([x+e*.85,y+3.9,Z+.03],[x,y+3.35,Z+.03],.05,DARK,.05,4) } })
    } else {
      s.gabled(x,y+3.07,z,w,d,1.55,roof,{cover:'shingle',wallPaint:c,over:.32,end:.24,cap:0x7a5a40})
      // A dormer looks out of the roof.
      s.hall(x+.5,y+3.1,Z-.5,.95,.85,.7,c,{front:[hole(.22,.2,.5,.5,'leaded',{deep:.05,lit:true})]}); s.gabled(x+.5,y+3.95,Z-.55,.95,.9,.5,roof,{along:'z',cover:'shingle',wallPaint:c,barge:DARK,over:.14,end:.16,cap:0x7a5a40})
    }
    s.as('brick',()=>s.box(x-1.25,y+4,z-.35,.5,2.1,.5,0xb8604a)); for(const e of [-.12,.12]) s.post(x-1.25+e,y+5.05,z-.35,.3,.09,0xc47a4e,.08,8)
    s.pot(x-1.7,y,z+1.75,.75,[0xe9d24a,0xf2ead8]); if(v===2) s.barrel(x+1.7,y,z+1.6)
  },
  // Mud brick and lime around a court: a carved door, a latticed bay, and life on the roof.
  flat(s,x,y,z,v) {
    const w=3.8,d=3,h=[2.1,3.3,2.7,3.5][v%4],Z=z+d/2,c=[0xf0cc90,0xffe6b8,0xe6b878,0xf9d8a0][v%4],tall=h>2.6
    s.yard(x,y,z+.3,4.7,3.8,0xe9d3a4)
    s.hall(x,y,z,w,h,d,c,{skin:'mud',front:[{x:.55,y:.06,w:.7,h:1.5,face:['blue','swahili','palmdoor'][v%3],arch:1,point:true,trim:LIME,sill:false,stones:7},...tall?[framed(.4,2.05,.36,.62,'mashrabiya',{trim:LIME,lit:true,arch:1}),framed(1,2.05,.36,.62,'mashrabiya',{trim:LIME,arch:1})]:[],hole(2.6,.55,.4,.42,'mashrabiya')],side:[hole(.5,h-.95,.36,.5,'mashrabiya',{trim:LIME}),hole(1.4,h-.95,.36,.5,'mashrabiya',{trim:LIME,lit:true}),hole(2.2,.7,.3,.4,'shade')]})
    parapet(s,x,y+h,z,w,d,c,'mud',{h:.34,merlon:v===1})
    // The bay where one can see out and not be seen.
    const b=y+h-1.35,u=x+.95
    s.as('wood',()=>{ s.box(u,b-.04,Z+.24,1.15,.09,.56,0x7d5133); s.box(u,b+1.06,Z+.26,1.3,.09,.66,0x7d5133) }); s.part('mashrabiya',[u-.5,b,Z+.48],[u+.5,b,Z+.48],[u+.5,b+1.02,Z+.48],[u-.5,b+1.02,Z+.48],{lit:v%2===0}); s.part('mashrabiya',[u+.5,b,Z+.48],[u+.5,b,Z],[u+.5,b+1.02,Z],[u+.5,b+1.02,Z+.48],{shade:.8}); s.quad([u-.5,b,Z],[u-.5,b,Z+.48],[u-.5,b+1.02,Z+.48],[u-.5,b+1.02,Z],0x7d5133)
    for(const e of [-.45,.45]) s.pole([u+e,b-.4,Z],[u+e,b-.06,Z+.42],.045,0x7d5133,.045,4)
    if(v%2===0) { s.awning(x-.98,y+1.98,Z,1.5,.95,.3,[0xf4ead4,[0xb5482f,0x2f6f86][v>>1]],.2); for(const e of [-.7,.7]) s.post(x-.98+e,y,Z+.9,1.68,.04,OAK,.04,5) }
    if(v===1||v===3) { // A tower that catches the sea wind.
      const T=x-1.1,q=z-.7; s.as('mud',()=>s.box(T,y+h+.75,q,.95,1.5,.95,c)); for(let i=0;i<3;i++) s.box(T-.27+i*.27,y+h+1,q+.48,.13,.8,.04,0x33241b); for(let i=0;i<3;i++) s.box(T+.48,y+h+1,q-.27+i*.27,.04,.8,.13,0x33241b); s.box(T,y+h+1.54,q,1.08,.1,1.08,LIME) }
    else { s.as('mud',()=>s.box(x+1,y+h+.55,z-.7,1.3,1.1,1.2,c)); s.box(x+1,y+h+.5,z-.08,.42,.85,.04,0x33241b); for(let i=0;i<4;i++) s.quad([x-1.5+i*.3,y+h+.08,z+.9],[x-1.24+i*.3,y+h+.08,z+.9],[x-1.24+i*.3,y+h+.08,z-.2],[x-1.5+i*.3,y+h+.08,z-.2],[0xb5402f,0xe0b45c,0x2f6078,0xb5402f][i]) }
    for(let i=0;i<3;i++) s.jar(x+.25+i*.4,y,Z+.45,.85-i*.12,[0xb56a42,0xc78a5a,0xa85a38][i])
  },
  // Tall houses of the Red Sea, white bands between the floors and carved bays climbing the front.
  tower(s,x,y,z,v) {
    s.yard(x,y,z+.3,4.7,3.8,0xe0c594)
    for(let i=0;i<2;i++) {
      const w=2,d=2.6,h=[4.6,5.6,3.8,5][(v+i*2)%4],u=x-1.06+i*2.14,q=z-i*.35,Z=q+d/2,c=[0xe9c48c,0xd9a870,0xf6e2b8,0xc99a68][(v+i)%4],n=Math.floor((h-1.4)/1.05)
      const wins=Array.from({length:n},(_,f)=>[.28,1.3].map((a,j)=>({x:a,y:1.62+f*1.05,w:.42,h:.62,face:'mashrabiya',arch:1,trim:LIME,lit:(f*2+j+v)%4===0,stones:5}))).flat()
      s.hall(u,y,q,w,h,d,c,{skin:i?'coral':'mud',front:[{x:.68,y:.06,w:.62,h:1.2,face:i?'blue':'swahili',arch:1,trim:LIME,sill:false,stones:7},...wins],side:Array.from({length:n},(_,f)=>[.5,1.6].map(a=>hole(a,1.65+f*1.05,.34,.55,'mashrabiya',{trim:LIME}))).flat()})
      for(let f=0;f<=n;f++) { const at=1.5+f*1.05; if(at>h-.1) break; s.slab([u-w/2,y+at-.1,Z],F,w+.03,.08,.03,LIME); s.slab([u+w/2,y+at-.1,Z],R,d,.08,.03,LIME) }
      parapet(s,u,y+h,q,w+.06,d+.06,LIME,'lime',{h:.3}); for(const e of [-.95,.95]) s.post(u+e,y+h+.3,Z-.05,.32,.12,LIME,.02,4)
      if(i===v%2) { const b=y+1.62+1.05*(n-1); s.as('wood',()=>{ s.box(u,b-.14,Z+.2,1.5,.1,.5,0x8a5a34); s.box(u,b+.9,Z+.22,1.62,.1,.6,0x8a5a34) }); s.part('haveli',[u-.7,b-.1,Z+.42],[u+.7,b-.1,Z+.42],[u+.7,b+.86,Z+.42],[u-.7,b+.86,Z+.42],{lit:true}); s.part('haveli',[u+.7,b-.1,Z+.42],[u+.7,b-.1,Z],[u+.7,b+.86,Z],[u+.7,b+.86,Z+.42],{shade:.8}) }
    }
    s.jar(x-.05,y,z+1.75,.9); s.bale(x+1.9,y,z+1.45,.5,.34,.4,0xb5482f)
  },
  // The upper floor stands out over the street on brackets, all windows, under a wide low roof.
  ottoman(s,x,y,z,v) {
    const w=3.8,d=2.8,Z=z+d/2,c=[0xe0986a,0xffeecb,0xc9705a,0xe9cf9a][v%4],out=.42
    s.yard(x,y,z+.35,4.7,3.9)
    s.hall(x,y,z,w-.3,1.45,d,0xe9dcc4,{skin:'block',front:[door(.4,'swahili',{w:.75,h:1.28,arch:.6}),hole(1.7,.55,.44,.5,'grille',{trim:PALE}),hole(2.65,.55,.44,.5,'grille',{trim:PALE})],side:[hole(1,.55,.44,.5,'grille',{trim:PALE})]})
    s.as('wood',()=>{ for(let i=0;i<7;i++) s.pole([x-w/2+.2+i*(w-.4)/6,y+1.05,Z],[x-w/2+.2+i*(w-.4)/6,y+1.5,Z+out-.05],.05,DARK,.05,4); s.box(x,y+1.52,z+out/2,w+.1,.12,d+out+.08,DARK) })
    const W=Array.from({length:5},(_,i)=>hole(.24+i*.7,.42,.46,.86,'sash',{trim:0x7a4a30,lintel:true,sill:true,deep:.08,lit:(i+v)%2===0}))
    s.hall(x,y+1.58,z+out/2,w,1.6,d+out,c,{front:W,side:[0,1,2].map(i=>hole(.35+i*.95,.42,.46,.86,'sash',{trim:0x7a4a30,lintel:true,sill:true,deep:.08}))})
    if(v%2) { // A middle bay with its own cushions and view.
      s.hall(x,y+1.62,Z+out+.18,1.55,1.5,.4,c,{front:[hole(.16,.4,.52,.86,'sash',{deep:.06,lit:true,trim:0x7a4a30}),hole(.87,.4,.52,.86,'sash',{deep:.06,lit:true,trim:0x7a4a30})]}); s.gabled(x,y+3.15,Z+.1,1.55,1.1,.5,0xc9704a,{along:'z',wallPaint:c,over:.16,end:.18}) }
    s.hipped(x,y+3.18,z+out/2,w,d+out,.95,0xc9704a,{over:.55,ridge:1.4}); s.chimney(x+1.05,y+3.55,z-.2,.75,PALE,0x8a9296)
    s.pot(x-1.6,y,z+1.95,.85); if(v>1) s.leaves([x+1.7,y+1.3,z+1.75],[.25,.9,.18],50,[0x8aa03a,0x66812c])
  },
  // Round walls of earth under grass cones, a granary on legs, a fence of reeds.
  thatch(s,x,y,z,v) {
    s.as('mud',()=>s.box(x,y+.02,z+.2,4.7,.06,3.9,0xd9b483))
    for(let i=0;i<2;i++) {
      const u=x-1.15+i*2.35,q=z+(i?.45:-.45),r=[1.12,.95,1.2][(v+i)%3],c=[0xcf9462,0xb8764a,0xe0ac78][(v+i)%3],h=1.25
      s.as('mud',()=>s.post(u,y,q,h,r,c,r*.97,18)); if((v+i)%2) for(let j=0;j<2;j++) s.as('wash',()=>s.post(u,y+.42+j*.32,q,.12,r*1.005,[0xf4e8d0,0x8a3f2a][j],r*1.003,18))
      s.as('wash',()=>s.box(u+.05,y+.55,q+r*.93,.62,1.08,.14,PALE)); s.part('palmdoor',[u-.17,y+.03,q+r+.02],[u+.27,y+.03,q+r+.02],[u+.27,y+1,q+r+.02],[u-.17,y+1,q+r+.02])
      s.as('thatch',()=>{ s.post(u,y+h-.22,q,.16,r*1.42,0xb58f4c,r*1.42,18); s.post(u,y+h-.06,q,.95,r*1.42,0xd9b064,r*.72,18); s.post(u,y+h+.89,q,.8,r*.74,0xcfa558,.09,18) }); s.as('wood',()=>s.post(u,y+h+1.6,q,.3,.1,DARK,.04,6))
    }
    if(v%2) { for(const a of [-.32,.32]) for(const b of [-.32,.32]) s.post(x+1.5+a,y,z-1.05+b,.6,.05,OAK,.05,5); s.as('mat',()=>s.post(x+1.5,y+.58,z-1.05,.75,.45,0xd0a868,.55,12)); s.as('thatch',()=>s.post(x+1.5,y+1.3,z-1.05,.75,.8,0xd9b064,.04,12)) }
    s.as('wood',()=>{ for(let i=0;i<9;i++) s.post(x-2.25+i*.21,y,z+1.75,.75+i%2*.1,.045,0xa87c4c,.035,5); s.box(x-1.4,y+.5,z+1.75,1.75,.05,.05,OAK) })
    for(let i=0;i<3;i++) s.jar(x+.1+i*.36,y,z+1.7,.7-i*.1,[0xa85a38,0xc47a4e,0x8a4a30][i]); if(v===0) { s.as('wood',()=>s.post(x-.1,y,z+1.1,.4,.17,OAK,.22,9)); s.pole([x-.1,y+.3,z+1.1],[x+.05,y+1.1,z+1.15],.035,0xb98a5a,.045,5) }
  },
  // Polished red walls ribbed by hand, a deep roof on posts, and an open court that takes the rain.
  clay(s,x,y,z,v) {
    const w=4,d=3,h=1.75,Z=z+d/2,c=[0xc4663f,0xb5583a,0xd07a4e][v%3]
    s.as('mud',()=>s.box(x,y+.08,z+.2,4.7,.16,3.9,0xb5714a))
    s.hall(x,y+.14,z-.1,w,h,d-.1,c,{skin:'mud',front:[hole(1.2,.06,.7,1.35,'swahili',{deep:.25}),hole(2.7,.75,.32,.4,'niche'),hole(3.25,.75,.32,.4,'niche')],side:[hole(1.2,.8,.32,.4,'niche')]})
    const G=y+.14; for(let i=0;i<8;i++) for(const [a,l] of [[x-w/2+.55,1],[x+1.35,1.3]]) if(i<7) s.as('mud',()=>s.slab([a-l/2,G+.16+i*.19,Z-.15],F,l*(a<x?.98:0),.09,.05,[0xd98a5c,0x9c4a30][i%2]))
    s.part('frieze',[x+.6,G+.12,Z-.13],[x+1.9,G+.12,Z-.13],[x+1.9,G+.62,Z-.13],[x+.6,G+.62,Z-.13])
    s.as('wood',()=>{ for(let i=0;i<5;i++) { s.post(x-2+i,y+.1,z+1.75,1.55,.1,0x6b4029,.1,8); s.box(x-2+i,y+1.6,z+1.75,.3,.1,.24,0x6b4029) } s.box(x,y+1.7,z+1.75,4.3,.1,.14,0x6b4029) })
    s.hipped(x,G+h,z+.15,w,d,1.25,0xc9a052,{cover:'thatch',over:.62,ridge:1.7,r:.14})
    if(v%2) { s.as('mud',()=>s.post(x+.2,G+h+.6,z+.15,1.35,.32,c,.16,8)); s.pole([x+.2,G+h+1.9,z+.15],[x+.2,G+h+2.4,z+.15],.05,GOLD,.02,6) }
    s.jar(x-1.6,y+.14,z+1.9,.7,0x8a4a30); s.jar(x+1.6,y+.14,z+1.95,.85,0xa85a38)
  },
  // Timber and mats raised off the wet ground under a steep roof.
  steep(s,x,y,z,v) {
    const w=3.5,d=2.3,up=.75,Y=y+up,c=[0xe0bd80,0xb07a4c,0xd0a566,0xc08a58][v%4],leaf=v%2===0,Z=z-.25+d/2
    s.as('mud',()=>s.box(x,y+.02,z+.2,4.6,.05,3.8,0xc9a878))
    stilts(s,x,y,z+.1,w+.1,d+.9,up)
    s.hall(x,Y,z-.25,w,1.5,d,c,{skin:leaf?'mat':'board',front:[hole(.95,.05,.6,1.2,'palmdoor'),hole(2.2,.5,.65,.55,'shade',{lit:false})],side:[hole(.8,.5,.6,.5,'shade')]})
    s.as('wood',()=>{ for(let i=0;i<=5;i++) s.slab([x-w/2+i*(w-.09)/5,Y,Z],F,.09,1.5,.05,0x6f4630); s.slab([x-w/2,Y+1.4,Z],F,w,.1,.07,0x6f4630); s.pole([x+1.1,Y+1.05,Z+.02],[x+.95,Y+.78,Z+.5],.025,OAK,.025,4) })
    s.as('mat',()=>s.quad([x+.42,Y+.72,Z+.55],[x+1.15,Y+.72,Z+.55],[x+1.15,Y+1.08,Z+.03],[x+.42,Y+1.08,Z+.03],0xc9a05c))
    rail(s,x+.78,Y,z+1.25,1.85); rail(s,x-1.55,Y,z+1.25,.55); s.as('wood',()=>{ for(const e of [-1,0,1]) s.post(x+e*(w/2+.02),Y,z+1.25,1.35,.06,0x7a4c2c,.06,6) }); ladder(s,x-.75,y,z+1.1,up+.05)
    if(leaf) s.hipped(x,Y+1.5,z-.05,w,d+.5,2.25,[0xc9a45a,0xb5904c][v>>1],{cover:'thatch',over:.5,ridge:v?2.1:1.5,r:.15})
    else { s.gabled(x,Y+1.5,z-.05,w,d+.5,2,[0xc9683e,0xa8603e][v>>1],{over:.42,end:.35,cover:v>2?'shingle':'tile',wallPaint:0xb07a4c,skin:'board',barge:0x6f4630,sag:.16}); for(const e of [-1,1]) s.pole([x+e*(w/2+.35),Y+3.45,z-.05],[x+e*(w/2+.6),Y+3.95,z-.05],.06,0x6f4630,.02,5) }
    s.jar(x+1.7,y,z+1.85,.75); s.leaves([x-2,y+.35,z+1.7],[.25,.35,.2],34,[0x5f8f42,0x74a350,0x4b7a38],.16)
  },
  // Three houses of the China coast: a merchant's hall with a gallery, red brick with a swallow-tailed ridge, and white walls with stepped gables.
  tiled(s,x,y,z,v) {
    const w=4.1,d=2.7,Z=z+d/2
    s.yard(x,y,z+.3,4.8,3.9,0xe6dcc6); s.as('block',()=>s.box(x,y+.12,z,w+.3,.24,d+.3,0xd9ccb2))
    const Y=y+.24
    if(v%3===0) {
      s.hall(x,Y,z,w,1.55,d,0xfff6e4,{front:[hole(.3,.55,.52,.62,'fretwork',{trim:0x7a5236,lintel:true,deep:.08}),hole(1.35,.04,.42,1.4,'hall',{deep:.1}),hole(1.77,.04,.62,1.4,'void2',{deep:.45,shade:1}),hole(2.39,.04,.42,1.4,'hall',{deep:.1}),hole(3.3,.55,.52,.62,'fretwork',{trim:0x7a5236,lintel:true,deep:.08,lit:true})],side:[hole(1.1,.6,.42,.55,'fretwork',{trim:0x7a5236,lintel:true})],plinth:0xcfc2a6})
      s.hall(x,Y+1.62,z-.25,w,1.35,d-.5,0xfff6e4,{front:[hole(.35,.05,.44,1.15,'hall'),hole(1.1,.2,.6,.75,'paper',{lit:true}),hole(2.35,.2,.6,.75,'paper',{lit:true}),hole(3.3,.05,.44,1.15,'hall')],side:[hole(.9,.4,.42,.55,'fretwork',{trim:0x7a5236,lintel:true})]})
      s.as('wood',()=>{ s.box(x,Y+1.58,z+.1,w+.12,.12,d+.3,0x6f4028); for(const e of [-1,-.33,.33,1]) s.post(x+e*(w/2-.06),Y,Z+.12,2.95,.075,0x7a3a28,.075,8); s.box(x,Y+2.85,Z+.12,w+.1,.13,.13,0x6f4028) })
      for(let i=0;i<3;i++) { const a=x-w/2+.08+i*(w-.16)/3,b=a+(w-.16)/3; s.part('rail',[a,Y+1.64,Z+.17],[b,Y+1.64,Z+.17],[b,Y+2.1,Z+.17],[a,Y+2.1,Z+.17]); s.part('rail',[a,Y+1.36,Z+.21],[b,Y+1.36,Z+.21],[b,Y+1.62,Z+.21],[a,Y+1.62,Z+.21],{shade:.8}) }
      for(const e of [-1,1]) s.as('brick',()=>s.box(x+e*(w/2+.02),Y+1.5,Z+.02,.16,3,.24,0xc4553c))
      s.gabled(x,Y+2.97,z,w,d,1.25,0x838b8c,{cover:'grey',over:.45,end:.22,sag:.16,lift:.2,wallPaint:0xfff6e4,cap:null}); swallow(s,x,Y+4.5,z,w+.5,0xe6dcc4,{rise:.32})
      for(const e of [-1,1]) for(const q of [-1,1]) s.pole([x+e*(w/2+.22),Y+2.9,z+q*(d/2+.45)],[x+e*(w/2+.22),Y+4.48,z],.09,0xe6dcc4,.09,5)
      lamps(s,[[x-1.35,Y+.8,Z+.36],[x+1.35,Y+.8,Z+.36]])
    } else if(v%3===1) {
      s.hall(x,Y,z,w,1.85,d,0xe0603f,{skin:'brick',front:[hole(.32,.7,.62,.74,'bars',{trim:PALE,lintel:true}),hole(1.3,.04,.4,1.5,'leaf-door',{deep:.12}),hole(1.7,.04,.7,1.5,'void2',{deep:.5}),hole(2.4,.04,.4,1.5,'leaf-door',{deep:.12}),hole(3.15,.7,.62,.74,'bars',{trim:PALE,lintel:true,lit:true})],side:[hole(1.1,.85,.36,.46,'bars',{trim:PALE,lintel:true})]})
      s.as('block',()=>{ for(const [a,l] of [[x-w/2,1.25],[x+.8,1.25]]) s.slab([a,Y,Z],F,l,.55,.04,0xe9e0cc); s.slab([x+w/2,Y,Z],R,d,.55,.04,0xe0d6c0) }); s.as('wood',()=>{ for(const e of [-1,1]) s.post(x+e*.78,Y,Z+.1,1.8,.075,0x5c3024,.075,8); s.box(x,Y+1.78,Z+.14,w,.12,.12,0x5c3024) })
      s.gabled(x,Y+1.85,z,w,d,1.35,0xd9694a,{over:.45,end:.12,sag:.22,wallPaint:0xc94f36,skin:'brick',cap:null}); swallow(s,x,Y+3.52,z,w+.35,0xf6eedb,{rise:.62,r:.12}); for(const e of [-1,1]) for(const q of [-1,1]) for(let i=0;i<4;i++) { const p=t=>[x+e*(w/2+.12),Y+1.85-.06+(1.35+.33)*t-.24*Math.sin(Math.PI*t),z+q*(d/2+.45)*(1-t)]; s.pole(p(i/4),p((i+1)/4),.1,0xf6eedb,.1,5) }
      s.stairs(x,y,Z+.42,1.5,2,.12,.2,0xeadfc8); lamps(s,[[x-.95,Y+1.05,Z+.4],[x+.95,Y+1.05,Z+.4]])
    } else {
      s.hall(x,Y,z,w,2.5,d,0xfffaf0,{front:[hole(.55,1.5,.42,.5,'fretwork',{trim:0x68737a,lintel:true}),{x:1.6,y:.04,w:.85,h:1.35,face:'gate',trim:0xb9b4a6,sill:false,jambs:true},hole(3.05,1.5,.42,.5,'fretwork',{trim:0x68737a,lintel:true,lit:true})],side:[hole(1.1,1.6,.36,.4,'fretwork')]})
      s.slab([x-.65,Y+1.52,Z],F,1.3,.1,.3,0x5c676e); s.slope([x-.8,Y+1.58,Z+.5],[x+.8,Y+1.58,Z+.5],[x-.7,Y+1.95,Z],[x+.7,Y+1.95,Z],0x68737a,{cover:'grey'})
      s.gabled(x,Y+2.5,z,w-.3,d,.95,0x6d777b,{cover:'grey',over:.2,end:0,cap:0x4d585e,sag:.06})
      // The fire walls rise in steps above the roof, capped with dark tiles.
      for(const e of [-1,1]) for(const [q,l,t] of [[0,1.05,1.25],[.85,.75,.85],[-.85,.75,.85],[1.4,.5,.45],[-1.4,.5,.45]]) { s.as('lime',()=>s.box(x+e*w/2,Y+2.4+t/2,z+q,.22,t+.2,l,0xfffaf0)); s.as('grey',()=>s.box(x+e*w/2,Y+2.52+t,z+q,.44,.1,l+.16,0x5c676e)) }
      lamps(s,[[x-.75,Y+.85,Z+.3],[x+.75,Y+.85,Z+.3]]); s.leaves([x+1.75,y+1.1,Z+.35],[.16,1,.16],46,[0x6f9a4a,0x8ab05a],.13); for(let i=0;i<4;i++) s.pole([x+1.62+i*.09,y,Z+.32+i%2*.1],[x+1.68+i*.07,y+2,Z+.35],.022,0x7fa050,.018,4)
    }
  },
  // White cubes, one above another, with blue doors and a roof for the evening.
  kasbah(s,x,y,z,v) {
    s.yard(x,y,z+.3,4.7,3.8,0xf0e2c4)
    for(let i=0;i<2;i++) {
      const w=2.1,d=2.8,h=[2.2,3.1,2.6,3.6][(v+i*2)%4],u=x-1.05+i*2.1,q=z-i*.3,Z=q+d/2,c=[0xfffaf0,0xfff6e4,0xf4f6f2][(v+i)%3]
      s.hall(u,y,q,w,h,d,c,{front:[{x:.35,y:.06,w:.66,h:1.35,face:'blue',arch:1,point:true,trim:i?0x3f86a8:0xf0dcae,sill:false,stones:9},hole(1.35,h-.85,.36,.48,'mashrabiya',{trim:0x3f86a8,lintel:false,lit:i===0}),...h>2.8?[hole(.45,h-.85,.36,.48,'mashrabiya',{trim:0x3f86a8})]:[]],side:[hole(.8,h-.85,.3,.42,'grille'),hole(1.7,h-.85,.3,.42,'grille')]})
      parapet(s,u,y+h,q,w,d,c,'lime',{h:.32,merlon:(v+i)%2===0})
      s.part('zellij',[u-w/2+.12,y+.08,Z+.012],[u-w/2+.33,y+.08,Z+.012],[u-w/2+.33,y+.65,Z+.012],[u-w/2+.12,y+.65,Z+.012])
      if(i===v%2) { s.as('lime',()=>s.box(u+.35,y+h+.6,q-.6,1.2,1.2,1.2,c)); dome(s,u+.35,y+h+1.2,q-.6,.56,.85,0xfffaf0,{ribs:0,sides:16,rings:5}) }
      else { for(let j=0;j<3;j++) s.pole([u-.75,y+h+.95,q-1+j*.7],[u+.75,y+h+.95,q-1+j*.7],.035,OAK,.035,4); for(const a of [-.75,.75]) for(const b of [-1,.4]) s.post(u+a,y+h,q+b,.98,.04,OAK,.04,5); s.leaves([u,y+h+1.02,q-.3],[.8,.1,.7],40,[0x7f9a38,0x5f7a2c]) }
    }
    s.pot(x-2.05,y,z+1.7,.8); s.jar(x+1.85,y,z+1.45,.8); s.jar(x+1.5,y,z+1.6,.6,0x3f86a8)
  },
  // Rubble, slate and gables stepped like a stair.
  crow(s,x,y,z,v) {
    const w=3.7,d=2.7,h=[2.6,3.3,2.9][v%3],Z=z+d/2,c=[0xb5ada0,0xc9bda8,0xa89f94][v%3],red=['ruddy','teal','green'][v%3],up=h-1.05
    s.yard(x,y,z+.3,4.6,3.8,0xc9c2b2)
    s.hall(x,y,z,w,h,d,c,{skin:'rag',corners:0xd9d0be,front:[door(1.5,red),framed(.4,.55,.46,.68,'sash',{lit:true}),framed(2.75,.55,.46,.68,'sash'),framed(.4,up,.46,.68,'sash'),framed(1.6,up,.46,.68,'sash',{lit:v===1}),framed(2.75,up,.46,.68,'sash')],side:[framed(1,up,.42,.62,'sash')]})
    s.gabled(x,y+h,z,w-.4,d,1.6,0x74808a,{cover:'slate',over:.16,end:0,cap:0x8f9a9e})
    for(const e of [-1,1]) { for(let k=0;k<5;k++) s.as('rag',()=>s.box(x+e*(w/2-.1),y+h+.18+k*.36,z,.32,.38,d+.1-k*.56,c)); for(let k=0;k<5;k++) for(const q of [-1,1]) s.box(x+e*(w/2-.1),y+h+.39+k*.36,z+q*((d+.1-k*.56)/2-.13),.38,.06,.3,0xd9d0be)
      s.as('rag',()=>s.box(x+e*(w/2-.1),y+h+2.1,z,.42,.75,.7,c)); for(const q of [-.16,.16]) s.post(x+e*(w/2-.1),y+h+2.47,z+q,.26,.08,0xc47a4e,.07,7) }
    if(v===1) { // A round stair tower with a pointed cap.
      s.as('rag',()=>s.post(x-1.35,y,Z+.1,h+.5,.62,c,.6,14)); s.as('slate',()=>s.post(x-1.35,y+h+.48,Z+.1,1.35,.78,0x74808a,.03,14)); s.opening([x-1.5,y+1.6,Z+.68],F,framed(0,0,.3,.5,'slit',{deep:.02,lit:true}),c,'rag') }
    s.barrel(x+1.6,y,Z+.45); if(v!==1) s.leaves([x-1.5,y+.4,Z+.35],[.4,.35,.2],34,[0x5f7a44,0x4f6a3a])
  },
  // Painted boards side by side with their gables to the water, and a hoist in each.
  bryggen(s,x,y,z,v) {
    s.as('board',()=>s.box(x,y+.05,z+.3,4.7,.12,3.9,0xa08a6c))
    for(let i=0;i<2;i++) {
      const w=2.05,d=3.1,h=[2.9,3.4,2.6][(v+i)%3],u=x-1.07+i*2.14,Z=z+d/2,c=[0xc4452f,0xe0a840,0xd9803f,0xf4e6c8,0x9c3a2a,0x4f6f7a][(v*2+i)%6],Y=y+.1
      s.as('rag',()=>s.box(u,Y+.12,z,w,.24,d,0xa89f94))
      s.hall(u,Y+.24,z,w,h,d,c,{skin:'board',front:[hole(.25,.04,.6,1.25,['hatch','teal'][i],{trim:PALE,lintel:true,jambs:true}),framed(1.2,.45,.5,.7,'sash',{jambs:true,lit:true}),...[.3,1.25].map((a,j)=>framed(a,h-1.02,.48,.66,'sash',{jambs:true,lit:(v+i+j)%3===0}))],side:[framed(.7,h-1.1,.42,.6,'sash',{jambs:true}),framed(1.9,h-1.1,.42,.6,'sash',{jambs:true})]})
      s.gabled(u,Y+h+.24,z,w,d,1.45,i?0x8a6a50:0xb5633f,{along:'z',cover:i?'shingle':'tile',wallPaint:c,skin:'board',over:.16,end:.3,barge:PALE,cap:0x7a5a40})
      s.part('hatch',[u-.3,Y+h+.35,Z+.02],[u+.3,Y+h+.35,Z+.02],[u+.3,Y+h+1,Z+.02],[u-.3,Y+h+1,Z+.02]); s.as('wood',()=>s.pole([u,Y+h+1.35,Z],[u,Y+h+1.35,Z+.7],.06,DARK,.06,5)); s.pole([u,Y+h+1.33,Z+.6],[u,Y+h+.55,Z+.6],.018,0xe6d3ac,.018,4)
      s.as('wood',()=>{ for(const e of [-1,1]) s.slab([u+e*(w/2-.05)-.05,Y+.24,Z],F,.1,h,.05,PALE) })
    }
    s.barrel(x-1.95,y+.1,z+1.95); s.barrel(x-1.45,y+.1,z+2); s.crate(x+1.9,y+.1,z+1.95,.45)
  },
  // Lime-washed coral stone, a carved door between two benches, palm leaf or a flat roof above.
  coral(s,x,y,z,v) {
    const w=3.9,d=2.9,h=[2.3,3.4,2.5][v%3],Z=z+d/2,c=[0xfffaf0,0xfff2da,0xf6ead2][v%3]
    s.yard(x,y,z+.35,4.7,3.9,0xf0e2c4)
    const up=h>3?[.5,1.75,3].map((a,i)=>hole(a,2.2,.4,.66,'mashrabiya',{trim:0xf4e6c8,arch:1,point:true,lit:i===1})):[]
    s.hall(x,y,z,w,h,d,c,{skin:v===2?'coral':'lime',front:[{x:1.5,y:.1,w:.85,h:1.42,face:'swahili',trim:0xe6d2ac,jambs:true,sill:false},hole(.45,.95,.36,.46,'mashrabiya',{trim:0xf4e6c8}),hole(3.05,.95,.36,.46,'mashrabiya',{trim:0xf4e6c8,lit:true}),...up],side:[hole(.7,.95,.32,.46,'mashrabiya',{trim:0xf4e6c8}),hole(1.8,.95,.32,.46,'mashrabiya',{trim:0xf4e6c8})]})
    s.as('lime',()=>{ for(const e of [-1.2,1.18]) s.box(x+e,y+.2,Z+.22,1.25,.4,.46,c) }); s.as('wood',()=>{ s.slab([x-.62,y+1.6,Z],F,1.22,.2,.12,0x6a3f26); for(const e of [-.56,.5]) s.slab([x+e,y+.1,Z],F,.1,1.5,.09,0x6a3f26) })
    if(v%3===1) { s.as('wood',()=>{ s.box(x,y+2.02,Z+.3,w-.4,.09,.62,0x8a5a34); for(let i=0;i<5;i++) s.pole([x-1.6+i*.8,y+1.7,Z],[x-1.6+i*.8,y+1.98,Z+.5],.04,0x8a5a34,.04,4) }); rail(s,x,y+2.05,Z+.58,w-.4,0x9a6b42,.42) }
    if(v%3===2) parapet(s,x,y+h,z,w,d,c,'coral',{h:.32,merlon:true})
    else s.hipped(x,y+h,z,w,d,1.65,0xc09a54,{cover:'thatch',over:.46,ridge:1.7,r:.14})
    s.jar(x-2,y,Z+.65,.75); s.jar(x+2,y,Z+.6,.65,0x8a4a30)
  },
  // Carved timber fronts over a plinth where the merchant sits, floors stepping out as they rise.
  haveli(s,x,y,z,v) {
    const w=3.7,d=2.6,Z=z+d/2,c=[0xffe6b8,0xf0c890,0xfff4dc][v%3],teak=[0x9a6236,0x8a5230,0xa87040][v%3]
    s.yard(x,y,z+.35,4.7,3.9,0xe6cfa0); s.as('block',()=>s.box(x,y+.24,z+.25,w+.2,.48,d+.6,0xe0c592)); s.stairs(x-.1,y,z+1.98,1,3,.15,.18,0xe6cfa0)
    const Y=y+.48
    s.hall(x,Y,z,w,1.55,d,c,{front:[hole(1.4,.04,.8,1.3,'teakdoor',{deep:.14}),hole(.4,.35,.6,.75,'haveli'),hole(2.65,.35,.6,.75,'haveli',{lit:true})],side:[hole(1,.5,.5,.65,'haveli')]})
    s.as('wood',()=>{ for(let i=0;i<4;i++) { const u=x-w/2+.12+i*(w-.24)/3; s.post(u,Y,Z+.42,.2,.13,teak,.09,8); s.post(u,Y+.2,Z+.42,1.05,.075,teak,.075,8); s.box(u,Y+1.32,Z+.42,.42,.13,.24,teak) } s.box(x,Y+1.48,Z+.22,w+.1,.14,.66,teak) })
    s.hall(x,Y+1.55,z+.15,w+.1,1.4,d+.3,c,{front:[0,1,2].map(i=>hole(.22+i*1.18,.2,.95,.95,'haveli',{deep:.04,lit:i===v%3})),side:[0,1].map(i=>hole(.35+i*1.2,.2,.85,.95,'haveli',{deep:.04}))})
    s.as('wood',()=>{ for(let i=0;i<4;i++) s.slab([x-w/2-.02+i*1.18,Y+1.6,Z+.3],F,.12,1.3,.1,teak); s.slab([x-w/2-.1,Y+2.85,Z+.3],F,w+.2,.12,.26,teak) })
    if(v%2) { s.gabled(x,Y+2.95,z+.15,w+.1,d+.3,1,0xc9704a,{over:.4,end:.2,wallPaint:c}) }
    else { parapet(s,x,Y+2.95,z+.15,w+.1,d+.3,c,'lime',{h:.3}); for(const a of [.6,1.5]) for(const b of [-.8,0]) s.post(x+a,Y+3,z+b,.95,.06,LIME,.06,8); s.box(x+1.05,Y+4,z-.4,1.25,.1,1.15,LIME); dome(s,x+1.05,Y+4.05,z-.4,.52,.85,0xf6e2b8,{ribs:0,sides:14,rings:4}); s.post(x+1.05,Y+4.45,z-.4,.3,.05,GOLD,.02,6) }
    s.jar(x+1.95,y,z+1.75,.8,0xc78a4a)
  },
  // The bent roof of the delta, its eaves drooping like a bow.
  bangla(s,x,y,z,v) {
    const w=3.6,d=2.3,Y=y+.36,c=[0xe0bd80,0xd0a566,0xcf9462][v%3],straw=[0xd0a95a,0xbf974e,0xd9b66c][v%3]
    s.as('mud',()=>s.box(x,y+.18,z+.15,w+.8,.36,d+1.1,0xc48f60))
    s.hall(x,Y,z-.1,w,1.45,d,c,{skin:v===2?'mud':'mat',front:[hole(1.4,.04,.65,1.15,'palmdoor'),hole(.45,.45,.5,.5,'shade'),hole(2.6,.45,.5,.5,'shade',{lit:true})],side:[hole(.9,.45,.45,.5,'shade')]})
    s.as('wood',()=>{ for(let i=0;i<=4;i++) { s.slab([x-w/2+i*(w-.08)/4,Y,z-.1+d/2],F,.08,1.45,.05,OAK); s.post(x-w/2+i*w/4,Y-.02,z+1.45,1.28,.05,0xb98a4e,.05,6) } })
    const n=10,L=w/2+.55,at=(t,k,q)=>{ const g=1-k; return [x+t*(L-k*.25),Y+1.28+k*1.75-t*t*(.42*g+.62*k)-.18*Math.sin(Math.PI*k),z+q*(d/2+.72)*g*(1-.1*t*t)] }
    s.as('thatch',()=>{ for(const q of [1,-1]) for(let i=0;i<n;i++) for(let j=0;j<4;j++) { const a=i/n*2-1,b=(i+1)/n*2-1,m=j/4,k=(j+1)/4,P=[at(a,m,q),at(b,m,q),at(b,k,q),at(a,k,q)],U=[[a*L/1.7,-m*2.1/1.7],[b*L/1.7,-m*2.1/1.7],[b*L/1.7,-k*2.1/1.7],[a*L/1.7,-k*2.1/1.7]]; s.quad(...(q>0?P:[P[1],P[0],P[3],P[2]]),straw,q>0?.9+m*.12:.72,q>0?U:[U[1],U[0],U[3],U[2]]); if(!j&&q>0) s.quad(at(a,0,q).map((p,e)=>e===1?p-.16:p),at(b,0,q).map((p,e)=>e===1?p-.16:p),at(b,0,q),at(a,0,q),straw,[.5,.5,.8,.8]) }
      for(const e of [-1,1]) for(let j=0;j<4;j++) s.quad(at(e,j/4,e),at(e,j/4,-e),at(e,(j+1)/4,-e),at(e,(j+1)/4,e),straw,.8)
      for(let i=0;i<n;i++) s.pole(at(i/n*2-1,1,1),at((i+1)/n*2-1,1,1),.12,straw,.12,6) })
    s.jar(x+1.9,y+.3,z+1.35,.7); if(v%2) s.leaves([x-2.15,y+1.4,z+.9],[.35,.7,.35],40,[0x5f8f42,0x7fae52],.2),s.pole([x-2.15,y,z+.9],[x-2.15,y+1.2,z+.9],.08,0x8f9a5a,.07,7)
  },
  // Teak on tall posts, walls leaning in, roofs in two tiers with flame-edged boards.
  siam(s,x,y,z,v) {
    const w=3.4,d=2.1,up=1.15,Y=y+up,c=[0xb5703f,0x9c5c34,0xc4824e][v%3],Z=z-.2+d/2
    s.as('mud',()=>s.box(x,y+.02,z+.2,4.6,.05,3.8,0xc9a878)); stilts(s,x,y,z+.1,w+.1,d+1,up)
    s.as('board',()=>{ const P=(a,b,k)=>[x+a*(w/2-k*.14),Y+k*1.6,z-.2+b*(d/2-k*.12)]; for(const [p,q,sh] of [[[-1,1],[1,1],1],[[1,1],[1,-1],.85],[[1,-1],[-1,-1],.7],[[-1,-1],[-1,1],.9]]) s.quad(P(...p,0),P(...q,0),P(...q,1),P(...p,1),c,[sh*.8,sh*.8,sh,sh]) })
    for(const [u,e,h,f] of [[-.65,.62,1.25,'teakdoor'],[.85,.5,.62,'haveli'],[-1.4,.42,.62,'haveli']]) s.opening([x+u,Y+(h>1?.04:.55),Z+(h>1?.0:-.02)],F,{x:0,y:0,w:e,h,deep:.02,face:f,trim:0x7a4326,lit:u>0},c,'board')
    rail(s,x+.75,Y,z+1.35,2,0x9a5c34); s.as('wood',()=>{ for(const e of [-1,1]) s.post(x+e*(w/2-.05),Y,z+1.35,.9,.07,0x7a4326,.07,6) }); ladder(s,x-.95,y,z+1.25,up)
    for(let i=0;i<2;i++) { const l=w+.7-i*1.05,b=Y+1.5+i*.42,q=d+.5-i*.3; s.gabled(x,b,z-.15,l,q,1.95,i?0xd9743f:0xc4583a,{over:.32,end:0,sag:.3,wallPaint:0x9c5c34,skin:'board',cap:0xb5503a})
      for(const e of [-1,1]) for(const o of [-1,1]) for(let k=0;k<4;k++) { const p=t=>[x+e*l/2,b-.55+2.5*t-.38*Math.sin(Math.PI*t)*1.0,z-.15+o*(q/2+.32)*(1-t)]; s.pole(p(k/4),p((k+1)/4),.055,GOLD,.055,5) }
      for(const e of [-1,1]) { s.pole([x+e*l/2,b+1.95,z-.15],[x+e*(l/2+.12),b+2.35,z-.15],.055,GOLD,.035,5); s.pole([x+e*(l/2+.12),b+2.35,z-.15],[x+e*(l/2+.38),b+2.62,z-.15],.035,GOLD,.01,5) } }
    s.jar(x+1.75,y,z+1.85,.85,0x8a4a30); s.jar(x+1.35,y,z+1.95,.7)
  },
  // A roof bent like a boat, its prows reaching past the house.
  saddle(s,x,y,z,v) {
    const w=3.2,d=2.1,up=1.05,Y=y+up,c=[0xb5804e,0x9a6a40,0xc99460][v%3],Z=z-.1+d/2,dark=0x7a5a34
    s.as('mud',()=>s.box(x,y+.02,z+.2,4.6,.05,3.8,0xc9a878)); stilts(s,x,y,z-.05,w+.1,d+.2,up)
    s.hall(x,Y,z-.1,w,1.35,d,c,{skin:'board',front:[hole(.8,.04,.55,1.1,'teakdoor'),hole(1.95,.45,.55,.5,'haveli',{lit:true})],side:[hole(.75,.45,.5,.5,'haveli')]}); s.part('frieze',[x-w/2,Y-.12,Z+.17],[x+w/2,Y-.12,Z+.17],[x+w/2,Y+.1,Z+.17],[x-w/2,Y+.1,Z+.17],{tint:0xe9c9a0})
    const n=12,at=(t,k,q)=>[x+t*(w/2+.35+k*.75),Y+1.18+k*(1.75+1.1*t*t)+.18*t*t*(1-k)-.15*Math.sin(Math.PI*k),z-.1+q*(d/2+.5)*(1-k)]
    s.as('thatch',()=>{ for(const q of [1,-1]) for(let i=0;i<n;i++) for(let j=0;j<4;j++) { const a=i/n*2-1,b=(i+1)/n*2-1,m=j/4,k=(j+1)/4,P=[at(a,m,q),at(b,m,q),at(b,k,q),at(a,k,q)],U=[[a*1.3,-m*1.5],[b*1.3,-m*1.5],[b*1.3,-k*1.5],[a*1.3,-k*1.5]]; s.quad(...(q>0?P:[P[1],P[0],P[3],P[2]]),[0xa8844e,0xc09a5a,0x9a7644][v%3],q>0?.9+m*.12:.72,q>0?U:[U[1],U[0],U[3],U[2]]); if(!j&&q>0) s.quad(at(a,0,q).map((p,e)=>e===1?p-.14:p),at(b,0,q).map((p,e)=>e===1?p-.14:p),at(b,0,q),at(a,0,q),dark,[.6,.6,.9,.9]) }
      for(let i=0;i<n;i++) s.pole(at(i/n*2-1,1,1),at((i+1)/n*2-1,1,1),.1,0xa8844e,.1,6) })
    s.as('board',()=>{ for(const e of [-1,1]) s.tri(at(e*.92,.04,e),at(e*.92,.04,-e),at(e*.92,.98,1),c,[.8,.8,1]) })
    for(const e of [-1,1]) { const p=at(e,1,1); s.pole(p,[p[0]+e*.25,p[1]+.5,p[2]],.06,GOLD,.02,6); for(let i=0;i<3;i++) { const g=[x+e*(w/2+.32),Y+1.9+i*.36,z-.1]; s.pole([g[0],g[1],g[2]-.18+i*.04],[g[0]+e*.05,g[1]+.16,g[2]-.42+i*.08],.04,0xf0e2c0,.01,5); s.pole([g[0],g[1],g[2]+.18-i*.04],[g[0]+e*.05,g[1]+.16,g[2]+.42-i*.08],.04,0xf0e2c0,.01,5) } }
    s.as('wood',()=>s.box(x-.67,y+.95,z+1.2,1.1,.09,.5,0x8a5f3c)); ladder(s,x-.67,y,z+1.3,.95); s.as('mat',()=>s.post(x+1.5,y,z+1.6,.4,.3,0xc9a05c,.36,10)); s.as('wash',()=>s.leaves([x+1.5,y+.42,z+1.6],[.26,.05,.26],12,[0x8a5030,0xb5703f],.06))
  },
  // Dark lattice fronts under low tiled eaves, a dyed curtain in the doorway.
  machiya(s,x,y,z,v) {
    const w=4,d=2.8,Z=z+d/2,c=[0xe9d3a8,0xfff2da,0xd9b684,0xf4e2bc][v%4],wood=[0x5c3a28,0x4a3024,0x6b4630][v%3],white=v%2
    s.yard(x,y,z+.35,4.7,3.8,0xd9cfba); s.as('block',()=>s.box(x,y+.08,z,w+.15,.16,d+.2,0xb9b0a0)); const Y=y+.16
    s.hall(x,Y,z,w,1.6,d,c,{front:[hole(.15,.12,1.05,1.25,'koshi',{deep:.05,lit:true}),hole(1.3,.12,1.05,1.25,'koshi',{deep:.05}),hole(2.6,.04,1.1,1.4,'void2',{deep:.4})],side:[hole(1,.5,.6,.6,'koshi',{deep:.05})]})
    beams(s,x,Y,z,w,1.6,d,wood,{every:1.25,brace:false,lines:[.01,.94]})
    for(let i=0;i<3;i++) s.part('noren',[x+.63+i*.36,Y+.82,Z+.05],[x+.97+i*.36,Y+.82,Z+.05+(i%2)*.03],[x+.97+i*.36,Y+1.42,Z+.03],[x+.63+i*.36,Y+1.42,Z+.03],{tint:[0xffffff,0xff9a8a,0xc8f0b0,0xffd890][v%4]})
    // The low eave over the street, then the half floor with its white grilles.
    s.slope([x-w/2-.25,Y+1.55,Z+.75],[x+w/2+.25,Y+1.55,Z+.75],[x-w/2-.15,Y+2,Z],[x+w/2+.15,Y+2,Z],0x6d777b,{cover:'grey'}); s.as('grey',()=>s.pole([x-w/2-.18,Y+2,Z+.04],[x+w/2+.18,Y+2,Z+.04],.08,0x59646a,.08,6))
    s.hall(x,Y+1.6,z-.1,w,1.3,d-.2,white?0xfff8ea:c,{front:[hole(.35,.6,.95,.42,'koshi',{deep:.05,lit:v===2}),hole(1.55,.6,.95,.42,'koshi',{deep:.05}),hole(2.75,.6,.95,.42,'koshi',{deep:.05,lit:v===1})],side:[hole(.9,.55,.6,.45,'koshi')]}); if(!white) beams(s,x,Y+1.6,z-.1,w,1.3,d-.2,wood,{every:2,brace:false,lines:[.92]})
    if(v===3) s.hipped(x,Y+2.9,z-.1,w,d-.2,1.1,0x68737a,{cover:'grey',over:.42,ridge:2.4,sag:.1,cap:0x59646a}); else s.gabled(x,Y+2.9,z-.1,w,d-.2,1.1,0x68737a,{cover:'grey',over:.42,end:.26,sag:.1,wallPaint:white?0xfff8ea:c,cap:0x59646a,r:.12,barge:wood})
    if(v%2) for(const e of [-1,1]) s.as('lime',()=>{ s.box(x+e*(w/2+.02),Y+2.1,Z-.02,.16,.9,.3,0xfff8ea) })
    s.as('wood',()=>{ s.box(x-1.1,y+.28,Z+.35,1.5,.07,.36,0x9a6b42); for(const e of [-.6,.6]) s.box(x-1.1+e,y+.14,Z+.35,.07,.26,.3,0x7a5030) }); s.barrel(x+1.8,y,Z+.5,.85); lamps(s,[[x+.5,Y+.95,Z+.4]])
  },
  // Red tiles set in white mortar, a deep veranda, and a coral wall against the storm.
  redtile(s,x,y,z,v) {
    const w=3.7,d=2.4,c=[0xe9c795,0xfff0d4,0xd9ac74][v%3],Z=z-.1+d/2
    s.yard(x,y,z+.25,4.8,4,0xf0e4cc); s.as('coral',()=>s.box(x,y+.12,z,w+.6,.24,d+.9,0xe6dabf)); const Y=y+.24
    s.hall(x,Y,z-.1,w,1.45,d,c,{skin:'board',front:[hole(.2,.06,.75,1.2,'paper',{deep:.06,lit:true}),hole(1.05,.06,.75,1.2,'void2',{deep:.3}),hole(1.9,.06,.75,1.2,'paper',{deep:.06}),hole(2.75,.06,.75,1.2,'koshi',{deep:.06})],side:[hole(.8,.4,.6,.7,'paper')]})
    s.as('wood',()=>{ for(let i=0;i<5;i++) s.post(x-w/2+i*w/4,Y,z+1.42,1.3,.07,0x7a4c2c,.07,7); s.box(x,Y+1.32,z+1.42,w+.2,.1,.12,0x7a4c2c); s.box(x,Y+.05,z+1.2,w,.08,.5,0xb58a5a) })
    s.hipped(x,Y+1.45,z+.05,w,d+.55,1.35,0xd9694a,{over:.6,ridge:1.5,lift:.1,sag:.12,cap:0xf6eedb,r:.15})
    // The lion that watches from the roof.
    s.as('wash',()=>{ s.box(x-.35,Y+2.62,z+.72,.22,.4,.34,0xb5603c); s.post(x-.35,Y+2.72,z+.86,.3,.17,0xc9704a,.14,8); s.box(x-.35,Y+3.02,z+.9,.34,.09,.22,0xb5603c) })
    s.as('coral',()=>{ if(v%2) { s.box(x-1.3,y+.42,z+2,1.9,.84,.34,0xe9dec4); s.box(x+1.65,y+.42,z+2,1.2,.84,.34,0xe9dec4) } else s.box(x+.1,y+.5,z+2.02,1.7,1,.3,0xe9dec4) }); s.leaves([x-1.9,y+1.2,z+1.6],[.4,.5,.3],44,[0x4f8a42,0x74a350],.18); s.blooms([x-1.8,y+1.3,z+1.75],.3,F,[0xe23a4c],16)
  },
  // White walls and paper doors on a stone terrace, the eaves lifted at the corners, jars of sauce beside.
  hanok(s,x,y,z,v) {
    const w=3.8,d=2.3,straw=v%3===2,Y=y+.42,Z=z-.05+d/2,post=0x6b4029
    s.yard(x,y,z+.25,4.8,4,0xe6d9bd); s.as('rag',()=>s.box(x,y+.21,z,w+.6,.42,d+.75,0xc4bba8))
    s.hall(x,Y,z-.05,w,1.5,d,0xfff6e2,{front:[hole(.22,.08,.7,1.15,'hanji',{lit:true,deep:.05}),hole(1.12,.08,.72,1.15,v===1?'void2':'hanji',{deep:v===1?.35:.05}),hole(2,.08,.72,1.15,'hanji',{deep:.05}),hole(2.92,.35,.62,.75,'hanji',{deep:.05,lit:v===1})],side:[hole(.8,.35,.62,.75,'hanji',{deep:.05})]})
    beams(s,x,Y,z-.05,w,1.5,d,post,{every:.92,brace:false,lines:[0,.92]}); s.as('wood',()=>{ s.box(x-.45,Y+.06,z+1.32,2.8,.09,.5,0xa8754a); for(const e of [-1.75,-.45,.85]) s.box(x+e,Y-.14,z+1.45,.1,.3,.1,post) })
    if(straw) s.hipped(x,Y+1.5,z,w,d+.1,1.25,0xd0ad66,{cover:'thatch',over:.62,ridge:2,r:.16})
    else { s.hipped(x,Y+1.5,z,w,d+.1,1.25,0x6d787c,{cover:'grey',over:.7,ridge:2.1,lift:.42,sag:.2,cap:0xd9d2c0,r:.12}) }
    for(const [a,b,g] of [[1.95,1.55,.95],[2.1,1.05,.8],[1.6,1.8,.65]]) { s.jar(x+a,y,z+b,g,0x6a4434); s.post(x+a,y+.5*g,z+b,.05*g,.16*g,0x4f3328,.1*g,9) }
    s.as('rag',()=>s.box(x-2.2,y+.35,z+1.9,.7,.7,.26,0xb9ad98)); s.as(straw?'thatch':'grey',()=>s.box(x-2.2,y+.74,z+1.9,.82,.1,.42,straw?0xc9a45a:0x6d787c))
  }
}
// How many designs each manner has.
export const DESIGNS={gable:5,timbered:3,flat:4,tower:4,ottoman:4,thatch:3,clay:3,steep:4,tiled:3,kasbah:4,crow:3,bryggen:3,coral:3,haveli:3,bangla:3,siam:3,saddle:3,machiya:4,redtile:3,hanok:3}
// Storehouses: wide doors, few windows, and the goods of the coast before them.
export function barn(s,style,x,y,z) {
  const t=trimOf(style),low=t.raised?.6:0,Y=y+low,w=4.5,d=2.8,h=t.flat?2.3:1.95,Z=z+d/2
  s.yard(x,y,z+.25,5.1,4.1,0xe6d6b8)
  if(low) stilts(s,x,y,z,w+.1,d+.3,low)
  if(t.plinth) s.as('block',()=>s.box(x,Y+.1,z,w+.24,.2,d+.24,t.plinth))
  const arch=['south','brick','sand'].includes(KIND(style))?1:0,trim=t.frame,mouth=u=>({x:u,y:low?.04:.05,w:1.25,h:1.6,arch,deep:.9,dark:0x34261d,trim,sill:false,stones:9})
  s.hall(x,Y,z,w,h,d,t.wall,{skin:t.skin,corners:t.corners??null,front:[mouth(.45),mouth(2.8),{x:2.02,y:.95,w:.42,h:.5,face:t.window,trim,sill:false,lit:true}],side:[{x:.6,y:1.05,w:.4,h:.45,face:t.window,trim},{x:1.7,y:1.05,w:.4,h:.45,face:t.window,trim}]})
  if(t.beams) beams(s,x,Y,z,w,h,d,t.beams,{every:1.12,brace:false})
  if(t.flat) { parapet(s,x,Y+h,z,w,d,t.wall,t.skin,{merlon:true}); for(let i=0;i<8;i++) s.as('wood',()=>s.pole([x-2+i*.57,Y+h-.18,Z-.05],[x-2+i*.57,Y+h-.18,Z+.2],.05,OAK,.05,5)) }
  else {
    s.gabled(x,Y+h,z,w,d,h*(t.cover==='thatch'?.9:.66),t.roof,{cover:t.cover,wallPaint:t.wall,skin:t.skin,sag:t.sag??0,over:t.cover==='thatch'?.45:.28,end:t.cover==='grey'?.26:.16,cap:t.cover==='grey'?0xb9b4a6:t.roof})
    // A loading door under its own small roof, with a hoist.
    if(['brick','frame','rag','board'].includes(KIND(style))) { s.hall(x,Y+h,Z-.42,1.05,.95,.9,t.wall,{skin:t.skin,front:[{x:.24,y:.14,w:.58,h:.72,face:'hatch',trim,sill:false}]}); s.gabled(x,Y+h+.95,Z-.5,1.05,1.1,.55,t.roof,{along:'z',cover:t.cover,wallPaint:t.wall,skin:t.skin,over:.14,end:.2}); s.as('wood',()=>s.pole([x,Y+h+1.12,Z],[x,Y+h+1.12,Z+.62],.055,OAK,.055,5)); s.pole([x,Y+h+1.1,Z+.54],[x,Y+1.5,Z+.54],.018,0xe6d3ac,.018,4) }
  }
  const G=low?Y+.05:y+.05,east=['grey','dark','palm'].includes(KIND(style)),q=low?Z-.35:Z+.1
  for(const [u,flip] of [[-1.2,0],[1.15,1]]) { s.bale(x+u+.2,G,q-.35,.6,.36,.42,[0xe0c090,0xc99a62][flip]); s.bale(x+u+.2,G+.36,q-.36,.5,.3,.36,[0xc99a62,0xe0c090][flip]); if(east) for(let i=0;i<3;i++) s.jar(x+u-.42+i*.2,G,q-.5+i*.24,.8,[0x7a4a34,0xa86a44][i%2]); else for(let i=0;i<2;i++) s.barrel(x+u-.4+i*.1,G,q-.55+i*.52,.95) }
  s.crate(x+2.15,y+.05,z+1.85,.48); s.crate(x+2.2,y+.05,z+1.3,.4); s.jar(x-2.25,y+.05,z+1.75,.8); if(low) ladder(s,x,y,z+1.35,low+.02)
}
