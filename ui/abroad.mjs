// Houses and monuments beyond the Adriatic. Built from the same kit as the quays, so they share its light.
// These are period-inspired inventions, not surveys of real buildings.
const DARK=0x3a2a22,PALE=0xf4ead4,WOOD=0x6f4630
// Port: [house style, 'church' where the painted church fits, planting].
export const STYLES={
  constantinople:['ottoman','mosque','med'],alexandria:['flat','mosque','palm'],genoa:['painted','church','med'],seville:['painted','church','med'],lisbon:['painted','church','med'],
  antwerp:['gable','spire','north'],london:['timbered','spire','north'],danzig:['gable','spire','north'],capeverde:['painted','church','palm'],elmina:['thatch','none','palm'],luanda:['thatch','none','palm'],
  mozambique:['flat','none','palm'],santodomingo:['painted','church','palm'],havana:['painted','church','palm'],cartagena:['painted','church','palm'],veracruz:['painted','church','palm'],salvador:['painted','church','palm'],
  aden:['tower','mosque','palm'],hormuz:['flat','mosque','palm'],goa:['painted','church','palm'],calicut:['steep','temple','palm'],malacca:['steep','none','palm'],bantam:['steep','tiered','palm'],ternate:['steep','none','palm'],
  quanzhou:['tiled','pagoda','north'],hirado:['tiled','none','north']
}
export function palm({pole,tri},x,y,z,h,random) {
  const lean=(random()-.5)*.9,mid=[x+lean*.35,y+h*.55,z],top=[x+lean,y+h,z],turn=random()*2
  pole([x,y,z],mid,.13,0x8a6a46,.1,6); pole(mid,top,.1,0x9a7850,.075,6)
  for(let i=0;i<8;i++) {
    const a=turn+i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a),l=1.25+random()*.35,c=[0x5f8f42,0x74a350,0x4b7a38][i%3]
    const p=[top[0]+dx*l*.5,top[1]+.32,top[2]+dz*l*.5],q=[top[0]+dx*l,top[1]-.28,top[2]+dz*l],w=.2
    tri(top,[p[0]-dz*w,p[1]-.08,p[2]+dx*w],p,c); tri(top,p,[p[0]+dz*w,p[1]-.08,p[2]-dx*w],c,.8)
    tri(p,[p[0]-dz*w,p[1]-.08,p[2]+dx*w],q,c); tri(p,q,[p[0]+dz*w,p[1]-.08,p[2]-dx*w],c,.8)
  }
}
// A hipped roof whose ridge runs along x. lift turns the eaves up at the corners.
function hip({quad,tri,box,as},x,y,z,w,d,h,color,{ridge=.5,lift=0,edge=DARK,cover='tile'}={}) {
  const r=w*ridge/2,a=[x-w/2,y+lift,z+d/2],b=[x+w/2,y+lift,z+d/2],c=[x+w/2,y+lift,z-d/2],e=[x-w/2,y+lift,z-d/2],p=[x-r,y+h,z],q=[x+r,y+h,z]
  as(cover,()=>{
  if(lift) {
    const m=[x,y,z+d/2],n=[x+w/2,y,z]
    tri(a,m,p,color); tri(m,q,p,color); tri(m,b,q,color); tri(b,n,q,color,.86); tri(n,c,q,color,.86)
  } else { quad(a,b,q,p,color); tri(b,c,q,color,.86) }
  quad(c,e,p,q,color,.7); tri(e,a,p,color,.8)
  })
  if(ridge) box(x,y+h,z,2*r+.12,.12,.14,edge)
}
// A framed opening on the front or right face of a wall, with a sill that catches the light.
const opening=({quad,box},x,y,z,w,h,color,side)=>{
  const pane=(m,out,c)=>side?quad([x+out,y-h/2-m,z+w/2+m],[x+out,y-h/2-m,z-w/2-m],[x+out,y+h/2+m,z-w/2-m],[x+out,y+h/2+m,z+w/2+m],c,.92)
    :quad([x-w/2-m,y-h/2-m,z+out],[x+w/2+m,y-h/2-m,z+out],[x+w/2+m,y+h/2+m,z+out],[x-w/2-m,y+h/2+m,z+out],c)
  pane(.07,.02,0xe6d3ac); pane(0,.035,color)
  side?box(x+.05,y-h/2-.08,z,.12,.07,w+.22,0xd9c49b):box(x,y-h/2-.08,z+.05,w+.22,.07,.12,0xd9c49b)
}
const windows=(k,x,y,z,w,d,n,floors,gap,color=DARK)=>{
  for(let f=0;f<floors;f++) for(let i=0;i<n;i++) opening(k,x-w/2+(i+.5)*w/n,y+.95+f*gap,z+d/2,.3,.52,color)
  for(let f=0;f<floors;f++) for(const e of [-.7,.5]) opening(k,x+w/2,y+.95+f*gap,z+e,.3,.52,color,true)
}
const HOUSES={
  gable(k,x,y,z,r,v) {
    // Narrow brick fronts with stepped gables.
    for(let i=0;i<2;i++) {
      const w=2.05,h=3+r()*1.1,u=x-1.1+i*2.15,c=[0xb56a4c,0xa85a42,0xc98a62,0x9c5440,0xd2b088][(v+i)%5]
      k.as('stone',()=>k.box(u,y+h/2,z,w,h,3,c)); windows(k,u,y,z,w,3,2,Math.floor(h/1.15),1.1,0x33403f)
      for(let s=0;s<4;s++) { const m=w-.1-s*.5; k.box(u,y+h+.22+s*.42,z+1.42,m,.44,.18,c); for(const e of [-1,1]) k.box(u+e*(m/2-.1),y+h+.47+s*.42,z+1.44,.26,.08,.24,PALE) }
      k.as('tile',()=>{ k.quad([u-w/2,y+h,z+1.35],[u,y+h+1.75,z+1.35],[u,y+h+1.75,z-1.5],[u-w/2,y+h,z-1.5],0x6e4438); k.quad([u,y+h+1.75,z+1.35],[u+w/2,y+h,z+1.35],[u+w/2,y+h,z-1.5],[u,y+h+1.75,z-1.5],0x7d4d3d,.86) })
      k.box(u,y+.55,z+1.53,.5,1.1,.05,0x2d4a45)
    }
  },
  timbered(k,x,y,z,r,v) {
    const h=2.7+r()*.5,w=3.9
    k.box(x,y+.65,z,w-.3,1.3,2.8,0xb7a78c); k.box(x,y+1.3+h/2-.55,z,w,h-1.1,3.1,0xefe2c4)
    for(let i=0;i<=6;i++) k.box(x-w/2+i*w/6,y+1.3+h/2-.55,z+1.58,.13,h-1.1,.06,DARK)
    for(const e of [1.34,1.3+(h-1.1)/2,.2+h]) k.box(x,y+e,z+1.58,w,.13,.07,DARK)
    windows(k,x,y+.95,z,w,3.15,3,1,1,0x5d6b66)
    k.box(x-.6,y+.55,z+1.42,.6,1.1,.06,DARK)
    // The ridge runs toward the street, with a gable facing it.
    k.as('tile',()=>{ k.quad([x-w/2-.15,y+h+.15,z+1.75],[x,y+h+2,z+1.75],[x,y+h+2,z-1.7],[x-w/2-.15,y+h+.15,z-1.7],0x7a5a40); k.quad([x,y+h+2,z+1.75],[x+w/2+.15,y+h+.15,z+1.75],[x+w/2+.15,y+h+.15,z-1.7],[x,y+h+2,z-1.7],0x8a6748,.86) })
    k.tri([x-w/2,y+h+.15,z+1.6],[x+w/2,y+h+.15,z+1.6],[x,y+h+1.9,z+1.6],0xefe2c4); k.pole([x,y+h+.15,z+1.64],[x,y+h+1.8,z+1.64],.06,DARK); k.box(x+1.1,y+h+1.2,z-.4,.5,1.7,.5,0xa85a42)
  },
  flat(k,x,y,z,r,v) {
    const h=1.9+r()*1.5,w=3.7,c=[0xf3e7cc,0xe8d5b0,0xfaf2de,0xdcc396][v%4]
    k.box(x,y+h/2,z,w,h,3.1,c); k.box(x,y+h+.12,z+1.5,w,.35,.14,c); k.box(x+w/2-.07,y+h+.12,z,.14,.35,3.1,c); k.box(x-w/2+.07,y+h+.12,z,.14,.35,3.1,c)
    // A carved door under its lintel, a latticed bay, and an awning, jars or a rug to say who lives here.
    const door=x-.75,bay=x+.95,sill=y+h-1.25
    if(h>2.6) for(const e of [-1.35,-.45]) opening(k,x+e,y+2.25,z+1.55,.28,.5,0x3a4a4c)
    for(const e of [-.8,.35]) opening(k,x+w/2,y+h-.85,z+e,.28,.5,0x3a4a4c,true)
    opening(k,door,y+.6,z+1.55,.66,1.1,[0x2f6a70,0x7a4a2c,0x3f6f58][v%3]); k.box(door,y+1.3,z+1.6,1,.12,.16,PALE)
    k.box(bay,sill+.45,z+1.75,1.05,.95,.42,0x7d5133); for(let i=0;i<5;i++) k.box(bay-.42+i*.21,sill+.45,z+1.98,.05,.8,.04,0xb98a56); k.box(bay,sill+.98,z+1.78,1.2,.1,.55,0x5c3a24); k.box(bay,sill-.06,z+1.75,1.12,.09,.48,0x5c3a24)
    if(v%2) for(let i=0;i<6;i++) k.quad([door-.75+i*.25,y+1.62,z+1.56],[door-.75+i*.25,y+1.3,z+2.35],[door-.5+i*.25,y+1.3,z+2.35],[door-.5+i*.25,y+1.62,z+1.56],i%2?0xf2e2bf:[0xb5482f,0x2f6f86][v>>1&1])
    else for(let i=0;i<3;i++) { k.post(x+.35+i*.42,y,z+1.95,.34,.13,0xb56a42,.19,8); k.post(x+.35+i*.42,y+.34,z+1.95,.12,.19,0xc47a4e,.09,8) }
    if(v%4===2) for(let i=0;i<5;i++) k.box(x-.9+i*.24,y+h+.02,z-.5,.24,.05,1.5,[0xa83f30,0xe0b45c,0x2f6078,0xe0b45c,0xa83f30][i])
    if(v%3===0) { k.box(x+1,y+h+.75,z-.6,1.1,1.5,1.1,c); for(let i=0;i<3;i++) k.box(x+.7+i*.3,y+h+1.05,z-.03,.12,.6,.04,DARK) }
    if(v%3===1) for(let i=0;i<4;i++) k.post(x-1.5,y+h+.3,z+1.2-i*.7,.3,.09,WOOD)
  },
  tower(k,x,y,z,r,v) {
    for(let i=0;i<2;i++) {
      const h=3.4+r()*2,u=x-1+i*2.1,c=[0xe6cfa2,0xd3b584,0xf0dfbb][(v+i)%3]
      k.box(u,y+h/2,z-i*.4,1.8,h,2.3,c)
      for(let f=0;f<Math.floor(h/1.05);f++) { k.box(u,y+1.02+f*1.05,z-i*.4+1.17,1.8,.09,.05,PALE); k.box(u+.92,y+1.02+f*1.05,z-i*.4,.05,.09,2.3,PALE); for(const e of [-.42,.42]) k.box(u+e,y+.6+f*1.05,z-i*.4+1.17,.24,.46,.05,DARK) }
      k.box(u,y+h+.1,z-i*.4,1.95,.2,2.45,PALE)
    }
  },
  ottoman(k,x,y,z,r,v) {
    const h=2.6+r()*.5,w=3.8,c=[0xd99a72,0xe9d9b8,0xb9674e,0xcdb489][v%4]
    k.box(x,y+.6,z,w-.5,1.2,2.7,0xd9cbb0); k.box(x,y+1.2+(h-1.2)/2,z+.1,w,h-1.2,3.2,c); k.box(x-.1,y+1.2+(h-1.2)/2,z+1.85,1.6,h-1.3,.5,c)
    windows(k,x,y+.95,z+.12,w,3.2,4,1,1); for(const e of [-.5,.1,.7]) k.box(x-.2+e*.7,y+1.85,z+2.13,.28,.6,.05,DARK)
    k.box(x+.6,y+.5,z+1.37,.55,1,.05,WOOD); hip(k,x,y+h,z+.15,w+.8,4.2,1.05,0xc4754c,{ridge:.45})
  },
  thatch(k,x,y,z,r,v) {
    for(let i=0;i<2;i++) {
      const u=x-1.2+i*2.5,q=z+(i?.5:-.3),s=1+r()*.2
      k.post(u,y,q,1.15,.98*s,[0xc48a5a,0xb57a4e,0xd3a070][(v+i)%3],.98*s,12)
      k.as('thatch',()=>{ k.post(u,y+1.05,q,1.75,1.5*s,0xc9a45c,.05,16); k.post(u,y+1.02,q,.14,1.54*s,0xa8823f,1.48*s,16) })
      k.box(u+.1,y+.5,q+.97*s,.5,1,.08,DARK)
    }
    if(v%2) for(let i=0;i<5;i++) k.post(x+2.4,y,z-1+i*.5,.8,.05,WOOD)
  },
  steep(k,x,y,z,r,v) {
    // Raised timber houses under steep palm-leaf or tile roofs.
    const w=3.8,c=[0xb98a5a,0xe8dcc0,0xa5744a][v%3],roof=v%2?0x8c6a40:0xbd704a
    for(const a of [-1.6,0,1.6]) for(const b of [-1.2,1.2]) k.post(x+a,y,z+b,.6,.1,WOOD)
    k.box(x,y+.62,z,w+.3,.14,3.1,WOOD); k.as('plank',()=>k.box(x,y+1.45,z-.15,w-.3,1.6,2.4,c))
    for(let i=0;i<5;i++) k.box(x-1.5+i*.75,y+1.45,z+1.07,.09,1.6,.05,WOOD)
    k.box(x-.35,y+1.25,z+1.08,.5,1.15,.05,DARK); k.box(x+1.1,y+1.5,z+1.08,.55,.5,.05,DARK)
    hip(k,x,y+2.15,z,w+1,4,2.1,roof,{ridge:.55,cover:v%2?'thatch':'tile'}); for(let i=0;i<3;i++) k.box(x-.35,y+.12+i*.18,z+2.05-i*.2,.8,.14,.3,WOOD)
  },
  tiled(k,x,y,z,r,v) {
    // White walls, dark posts and grey tile roofs with lifted corners.
    const w=4.1,two=v%3===0,c=v%2?0xefe6d2:0xd9b48c
    k.box(x,y+.12,z,w+.3,.24,3.2,0xb9ad98); k.box(x,y+1,z,w,1.6,2.8,c)
    for(let i=0;i<5;i++) k.post(x-w/2+.1+i*(w-.2)/4,y+.2,z+1.45,1.65,.09,0x8c3426)
    for(let i=0;i<4;i++) k.box(x-w/2+.62+i*(w-.2)/4,y+.95,z+1.42,.6,.9,.04,i===1?DARK:0xe9dcb8)
    hip(k,x,y+1.8,z,w+1.2,4.3,1.05,0x5d6a6c,{ridge:.6,lift:.28,edge:0x3e4a4c})
    if(two) { k.box(x,y+2.75,z-.1,w*.62,1.1,1.8,c); for(let i=0;i<4;i++) k.box(x-1+i*.66,y+2.75,z+.82,.1,1.1,.05,0x8c3426); hip(k,x,y+3.3,z-.1,w*.62+1,3.1,.95,0x5d6a6c,{ridge:.5,lift:.26,edge:0x3e4a4c}) }
  }
}
export const dwelling=(k,style,x,y,z,random,variant)=>HOUSES[style](warm(k),x,y,z,random,Math.abs(variant))
const warm=k=>({...k,box:(x,y,z,w,h,d,c)=>k.box(x,y,z,w,h,d,tone(c)),post:(x,y,z,h,r,c,...rest)=>k.post(x,y,z,h,r,tone(c),...rest)})

function dome({post},x,y,z,r,color,n=6,sides=20) {
  for(let i=0;i<n;i++) post(x,y+r*.95*i/n,z,r*.95/n+.01,r*Math.sqrt(1-(i/n)**2),color,r*Math.sqrt(1-Math.min(.999,(i+1)/n)**2)+.02,sides)
  post(x,y+r*.95,z,r*.28+.2,.05,0xe6b44c)
}
function minaret({post},x,y,z,h,c=0xf4ead4,cap=0x6f8890) {
  post(x,y,z,h,.4,c,.32,12); post(x,y+h*.62,z,.22,.62,c,.62,12); post(x,y+h,z,h*.22,.42,cap,.02,12)
}
// Wall, corner towers and battlements, on the water beside the harbor.
function fort(k,c,{x=22,z=2.2,w=9,h=3.4,round=false,keep=0}={}) {
  k.box(x,h/2-.2,z,w,h,4.6,c); k.as('stone',()=>k.box(x,h-.12,z,w+.3,.22,4.9,0xe3d3b0))
  for(let i=0;i<Math.floor(w/1.1);i++) k.box(x-w/2+.55+i*1.1,h+.3,z+2.3,.62,.62,.4,c)
  for(const a of [-1,1]) {
    const u=x+a*w/2
    if(round) { k.post(u,-.2,z+2,h+1,1.45,c,1.25,14); k.post(u,h+.8,z+2,.35,1.45,PALE,1.45,14) }
    else { k.box(u,h/2+.2,z+2,2.2,h+1.2,2.2,c); for(const [b,d] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]) k.box(u+b,h+1.1,z+2+d,.55,.6,.55,c) }
  }
  for(let i=0;i<4;i++) k.box(x-w/4+i*w/6,1.5,z+2.33,.45,.45,.1,DARK)
  if(keep) { k.box(x,h+keep/2,z-.6,3.2,keep,2.6,c); windows(k,x,h-.2,z-.6,3.2,2.6,3,Math.floor(keep/1.3),1.2); k.box(x,h+keep+.1,z-.6,3.5,.22,2.9,PALE) }
}
function spire(k,x,z,h,wall,roof) {
  k.box(x+3.1,3,z,5.6,4.6,3.6,wall); k.as('slate',()=>{ k.quad([x+.2,5.3,z+1.95],[x+6,5.3,z+1.95],[x+6,7.6,z],[x+.2,7.6,z],roof); k.quad([x+6,5.3,z-1.95],[x+.2,5.3,z-1.95],[x+.2,7.6,z],[x+6,7.6,z],roof,.7) }); k.tri([x+5.9,5.3,z+1.9],[x+5.9,5.3,z-1.9],[x+5.9,7.6,z],wall)
  for(let i=0;i<5;i++) { k.box(x+1+i*1.05,3.2,z+1.84,.36,2.1,.06,0x3f5560); k.box(x+.5+i*1.05,2.6,z+2,.2,3.6,.4,wall) }
  k.box(x,h/2+.75,z,2.3,h,2.3,wall)
  for(let i=0;i<Math.floor(h/2);i++) { k.box(x,1.9+i*2,z+1.17,.42,1,.05,DARK); k.box(x+1.17,1.9+i*2,z,.05,1,.42,DARK); k.box(x,2.75+i*2,z,2.45,.12,2.45,PALE) }
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) k.post(x+a,h+.75,z+b,1.5,.22,wall,.02,6)
  k.post(x,h+.75,z,h*.62,1.25,roof,.03,8)
}
// Octagonal stone storeys. Relief and pigment stay local, while the harbor lights
// determine which faces catch the sun. All tiers share the civic draw call.
function pagoda(k,x,z,scale) {
  const ring=(y,r,h,c,top=r)=>k.post(x,.75+y*scale,z,h*scale,r*scale,c,top*scale,8)
  const point=(angle,r,h)=>[x+scale*r*Math.cos(angle),.75+scale*h,z+scale*r*Math.sin(angle)]
  const stone=0xfff2da,lip=0xffedc7,ink=0x48322a
  ring(0,1.77,.25,stone,1.6)
  ring(.25,1.65,.13,lip)
  for(let i=0;i<5;i++) {
    const y=i?2.72+(i-1)*1.58:.38,r=1.45-i*.097,e=y+(i?1.22:2.01)
    ring(y,r+.13,.11,lip)
    ring(e-.14,r+.08,.12,0x9e7856)
    ring(e-.02,r+.22,.12,ink)
    for(let j=0;j<8;j++) {
      const a=(j+.5)*Math.PI/4,b=a+Math.PI/8
      const edge=(t,d,h)=>point(a+t*Math.PI/4,d/Math.cos((t-.5)*Math.PI/4),h)
      const wall=(t,h)=>edge(t,r*.924,h)
      // Pale mineral wash lifts the shadowed stone without baking in a light direction.
      k.as('stone',()=>k.quad(wall(0,y),wall(0,e),wall(1,e),wall(1,y),stone,1.74))
      const [u,v,w]=point(a,r,y)
      k.post(u,v,w,scale*(e-y),.085*scale,lip,.07*scale,5)
      if(i||j%2===1) {
        const face=(dx,h)=>point(b+Math.atan2(dx,r*.93),Math.hypot(dx,r*.93),y+h)
        const half=i?.128:.19,base=i?.32:.13,head=i?.63:1.04
        k.quad(face(-half,base),face(half,base),face(half,head),face(-half,head),ink)
        const arch=t=>face(Math.cos(t)*half,head+Math.sin(t)*half*1.45)
        for(let n=0;n<4;n++) k.tri(face(0,head),arch(n*Math.PI/4),arch((n+1)*Math.PI/4),ink)
      }
      // Bracket blocks sit in the shadow under the roof.
      for(const t of [.1,.5,.9]) {
        const toe=edge(t,r*.93,e-.23),tip=edge(t,r+.18,e+.06)
        for(const side of [-.065,.065]) k.tri(toe,tip,edge(t+side,r,e+.04),0xb6936e)
      }
      // Gallery parapet and its capped stone posts.
      const rail=(t,h)=>edge(t,r+.12,y+h)
      k.quad(rail(0,.26),rail(1,.26),rail(1,.08),rail(0,.08),0xb09b81)
      k.pole(rail(0,.3),rail(1,.3),.052*scale,lip,.052*scale,4)
      for(const t of [0,.5]) {
        const post=(offset,h)=>edge(t+offset,r+.14,y+h)
        k.quad(post(-.04,0),post(.04,0),post(.04,.41),post(-.04,.41),lip,1.4)
      }
      const outer=(t,h=0)=>edge(t,r+.38,e+.16+.42*(2*t-1)**4+h)
      const inner=t=>edge(t,i===4?.11:r-.06,e+(i===4?1.04:.36))
      for(let n=0;n<8;n++) {
        const t=n/8,s=t+.125
        k.quad(outer(t),inner(t),inner(s),outer(s),n%2?0x787974:0x969181)
        k.quad(outer(t),outer(s),edge(s,r,e),edge(t,r,e),ink)
        k.quad(outer(t),outer(s),outer(s,-.065),outer(t,-.065),0x574943)
      }
      k.pole(outer(0),inner(0),.06*scale,0x54483c,.05*scale,5)
      k.pole(outer(0),edge(0,r+.47,e+.71),.057*scale,0x716048,.015*scale,4)
    }
  }
  ring(9.61,.18,1.2,0x634832,.025)
  for(let i=0;i<5;i++) ring(9.77+i*.18,.24-i*.025,.1,0xb59459,.11)
}
function quanzhouGate(k) { k.box(.6,1.9,-9.2,3.6,2.2,2,0xb0402e); hip(k,.6,3,-9.2,5.4,3.8,1.3,0x5d6a6c,{ridge:.6,lift:.32}) }
const SIGHTS={
  constantinople(k) { const x=.4,z=-10.4; k.box(x,2.6,z,8,3.6,6,0xeadcc0); dome(k,x,4.4,z,2.9,0x7d949b); for(const a of [-2.9,2.9]) dome(k,x+a,4.2,z+1.4,1.25,0x7d949b); for(let i=0;i<7;i++) k.box(x-3.1+i*1.03,2.4,z+3.03,.5,1.5,.06,0x3f5a63); for(const [a,b] of [[-4.8,2.6],[4.8,2.6],[-4.8,-2.6],[4.8,-2.6]]) minaret(k,x+a,.8,z+b,9.4) },
  alexandria(k) { fort(k,0xe3cda0,{keep:3.4}); const x=.4,z=-10.4; k.box(x,2.4,z,6,3.2,5,0xf2e6cb); dome(k,x,4,z,1.9,0xd8c090); minaret(k,x+3.8,.8,z+1.6,8) },
  genoa(k) { const x=22,z=2; k.post(x,-.2,z,2.6,3.6,0xb7a78c,3,9); k.box(x,5,z,2.5,5.4,2.5,0xe9d9b8); k.box(x,7.8,z,3.1,.3,3.1,PALE); k.box(x,10,z,1.8,4.2,1.8,0xf2e6cb); k.box(x,12.2,z,2.3,.25,2.3,PALE); k.post(x,12.3,z,1.1,.7,0xffd27a,.7,8); k.post(x,13.4,z,.7,.85,0x8a4a34,.05,8) },
  seville(k) { const x=22,z=2; k.post(x,-.2,z,6.2,2.4,0xe6cf9e,2.4,12); for(let i=0;i<12;i++) { const a=i*Math.PI/6; k.box(x+Math.cos(a)*2.2,6.4,z+Math.sin(a)*2.2,.6,.8,.6,0xe6cf9e) } k.post(x,6,z,2.4,1.3,0xf0dfb8,1.3,12); dome(k,x,8.4,z,1.1,0xd9a441); const u=-9.6,v=-8; k.box(u,5,v,2.4,8.4,2.4,0xd99a6a); for(let i=0;i<3;i++) k.box(u,2.6+i*2.4,v+1.22,.8,1.5,.06,PALE); k.box(u,9.4,v,2.8,.3,2.8,PALE); k.box(u,10.4,v,1.6,1.8,1.6,0xe3b184); k.post(u,11.3,v,1.6,.9,0xc4754c,.05,8) },
  lisbon(k) { const x=22,z=2.4; k.box(x+1,.9,z+.6,8,2.4,5,0xf0e3c8); for(let i=0;i<8;i++) k.box(x-2.6+i*1,2.4,z+3,.6,.6,.35,0xf0e3c8); k.box(x-.6,4.6,z-.6,3.4,7.4,3.2,0xf6ecd5); k.box(x-.6,5.4,z+1.1,2.6,.2,.6,PALE); windows(k,x-.6,3,z-.6,3.4,3.2,3,3,1.6); for(const [a,b] of [[-1.7,1.6],[1.7,1.6],[-1.7,-1.6],[1.7,-1.6]]) { k.post(x-.6+a,7.2,z-.6+b,1.4,.42,0xf6ecd5,.42,10); dome(k,x-.6+a,8.6,z-.6+b,.44,0xe3d2ae,4,10) } k.box(x-.6,8.5,z-.6,3.8,.3,3.6,PALE) },
  antwerp:k=>spire(k,-1.6,-10.6,9,0xd9ccb4,0x5f6f74),
  london(k) { spire(k,-1.6,-10.6,7.6,0xcfc6b2,0x6a7478); const x=22,z=1.8; k.box(x,3,z,6,6.4,4.6,0xe3dac6); windows(k,x,1.2,z,6,4.6,4,3,1.6); for(const [a,b] of [[-3,-2.3],[3,-2.3],[-3,2.3],[3,2.3]]) { k.box(x+a,3.6,z+b,1.5,7.8,1.5,0xe3dac6); dome(k,x+a,7.5,z+b,.8,0x5f7078,4,10) } },
  danzig(k) { spire(k,-1.6,-10.6,8,0xb0624a,0x5f7f74); const x=22,z=1.6; for(const a of [-2,2]) { k.post(x+a,-.2,z,5,1.5,0xa5573f,1.4,12) } k.box(x,4.6,z,4.6,3.2,3,WOOD); k.box(x,6.9,z+.7,3.6,1.8,4.2,0x5a3a28); hip(k,x,7.8,z+.5,4.4,4.8,2.2,0x8a4a34,{ridge:.1}); k.pole([x,6,z+2.8],[x,1.6,z+2.8],.05,DARK) },
  capeverde:k=>fort(k,0xc9b18a,{w:7}),elmina:k=>fort(k,0xf6f0e0,{w:12,keep:3.2,h:4}),mozambique:k=>fort(k,0xe6d6b4,{w:11}),
  luanda(k) { const x=.4,z=-10.4; k.box(x,1.2,z,9,.8,6,0xb57a4e); for(let i=0;i<9;i++) k.post(x-4+i,1.5,z+2.8,2.4,.13,WOOD); k.box(x,2.9,z-.4,7.4,2.6,4,0xc98a58); for(let i=0;i<6;i++) k.box(x-3+i*1.2,2.9,z+1.63,.6,1.5,.05,i%2?0x7a2c22:0xefdcae); hip(k,x,4,z,10,7,3.2,0xc9a45c,{ridge:.6}) },
  santodomingo:k=>fort(k,0xd3b98e,{w:7,keep:5.4}),havana:k=>fort(k,0xe3d0a8,{w:12,round:true}),cartagena:k=>fort(k,0xd9b984,{w:14,h:4.2}),veracruz:k=>fort(k,0xe0c8a2,{w:12,keep:2.6}),
  salvador(k) { const x=22,z=2; k.post(x,-.2,z,3.2,3.2,0xf2ead8,3.1,8); k.post(x,3,z,.4,3.4,PALE,3.4,8); k.post(x,3.2,z,5,1,PALE,.8,10); for(let i=0;i<3;i++) k.post(x,3.8+i*1.5,z,.6,.98-i*.05,0x3f5a63,.96-i*.05,10); k.post(x,8.2,z,1,.6,0xffd27a,.6,8); k.post(x,9.2,z,.7,.75,0x8a4a34,.05,8) },
  aden(k) { for(const [x,z,r,h] of [[-24,-34,9,15],[-10,-39,11,20],[8,-40,10,17],[24,-35,9,14]]) k.post(x,2,z,h,r,0x8a6248,.8,7); const x=.4,z=-10.4; k.box(x,2.4,z,5.6,3.2,4.8,PALE); dome(k,x,4,z,1.8,0xf6f0e0); minaret(k,x-3.8,.8,z+1.2,7,PALE,0xe0d2b0) },
  hormuz(k) { const x=.4,z=-10.4; k.box(x,2.6,z,6.4,3.6,5,0xe9d3a0); dome(k,x,4.4,z,2.2,0x3f8f9c); k.box(x,3.4,z+2.6,2.8,5,.4,0x3f8f9c); k.box(x,2.6,z+2.83,1.5,3.2,.06,DARK); for(const a of [-4,4]) minaret(k,x+a,.8,z+1.8,7.6,0xe9d3a0,0x3f8f9c); fort(k,0xd9a878,{w:9}) },
  goa(k) { fort(k,0xf2e9d6,{w:8}); const x=-9.6,z=-8; k.box(x,4.4,z,2.6,7.2,2.6,0xfaf4e4); for(let i=0;i<3;i++) { k.box(x,2.4+i*2.2,z+1.32,.8,1.2,.06,0x4f6a78); k.box(x,3.5+i*2.2,z,2.9,.18,2.9,0xe3d2ae) } dome(k,x,8.1,z,1.15,0xe9dcc0) },
  calicut(k) { const x=.4,z=-10.4; k.box(x,1.2,z,9,.8,7,0xb9a184); k.box(x,2.5,z,6.8,1.9,4.6,0xf0e6d0); for(let i=0;i<8;i++) k.post(x-3.6+i*1.03,1.6,z+2.9,1.9,.13,WOOD); hip(k,x,3.4,z,9.4,7.4,2,0xbb6c43,{ridge:.5}); k.box(x,5.3,z,3.6,1.2,2.4,0xf0e6d0); hip(k,x,5.9,z,5.2,4,1.9,0xbb6c43,{ridge:.4}); for(const a of [-.8,0,.8]) k.post(x+a,7.7,z,.55,.1,0xe6b44c,.03,8); k.post(x-6.2,.8,z+3,4.6,.14,0xd9a441,.1,8); for(let i=0;i<4;i++) k.post(x-6.2,1.6+i*1,z+3,.1,.45-i*.07,0xd9a441,.45-i*.07,10) },
  malacca(k) { fort(k,0xb0705a,{w:10}); const x=.4,z=-10.4; k.box(x,1.1,z,10,.7,6,WOOD); k.box(x,2.5,z,8,2.2,3.8,0xa5744a); for(const a of [-2.7,0,2.7]) hip(k,x+a,3.6,z,3.6,6,2.8,0x6a4a30,{ridge:.1}); for(let i=0;i<6;i++) k.box(x-3.3+i*1.3,2.4,z+1.93,.6,1.3,.05,0xe0b44c) },
  bantam(k) { const x=.4,z=-10.4; k.box(x,1.1,z,8.6,.7,7,0xd9cbb0); k.box(x,2.3,z,6.6,1.8,5,PALE); for(let i=0;i<4;i++) hip(k,x,3.2+i*1.5,z,9.4-i*2.1,7.8-i*1.8,1.5,0xb36a48,{ridge:.15}); k.post(x+6,.8,z+2,8.4,.95,PALE,.7,8); k.post(x+6,9.2,z+2,1,.8,0xd9cbb0,.05,8) },
  ternate(k) { k.post(6,2,-50,30,26,0x5a6e4a,2.6,18); k.post(6,20,-50,12.3,12,0x6e6252,2.4,18); for(let i=0;i<5;i++) k.post(6+i*.9,32+i*1.4,-50,2,1.5+i*.5,0xd8d0c4,1.8+i*.5,9); const x=.4,z=-10.4; k.box(x,2.2,z,6,2,4.6,PALE); for(let i=0;i<3;i++) hip(k,x,3.2+i*1.6,z,8.4-i*2.3,6.8-i*2,1.6,0x6a4a30,{ridge:.12}) },
  quanzhou(k) { pagoda(k,-3.4,-10.6,.83); pagoda(k,4.6,-11.4,.77); quanzhouGate(k) },
  hirado(k) { const x=.4,z=-10.4; for(let i=0;i<4;i++) k.box(x,1+i*.6,z,9-i*.5,.62,7-i*.5,i%2?0x9a9284:0xaaa294); for(let i=0;i<3;i++) { const w=6-i*1.5; k.box(x,4+i*2.1,z,w,1.7,w*.75,PALE); for(let j=0;j<4-i;j++) k.box(x-w/2+(j+.5)*w/(4-i),4.1+i*2.1,z+w*.375+.03,.4,.55,.05,DARK); hip(k,x,4.8+i*2.1,z,w+1.6,w*.75+1.6,1.15,0x4d5a60,{ridge:.5,lift:.25,edge:0x2f3a3e}) } }
}
// Stone abroad is warm, and tall walls show their courses.
const tone=(c,k=1)=>{ const [r,g,b]=[c>>16,c>>8&255,c&255]; const pale=r+g+b>480&&r>=b; return Math.min(255,r*(pale?1.07:1)*k)<<16|Math.min(255,g*(pale?.95:1)*k)<<8|b*(pale?.86:1)*k }
const mason=k=>({...k,hewn:true,tri:(a,b,c,color,s)=>k.tri(a,b,c,tone(color),s),quad:(a,b,c,d,color,s)=>k.quad(a,b,c,d,tone(color),s),
  pole:(a,b,r,color,...rest)=>k.pole(a,b,r,tone(color),...rest),post:(x,y,z,h,r,color,...rest)=>k.post(x,y,z,h,r,tone(color),...rest),
  box(x,y,z,w,h,d,color) {
    // Large faces are laid in courses. Trim and small pieces stay smooth.
    if(h<1.2||w<1.1||d<1.1) k.box(x,y,z,w,h,d,tone(color))
    else k.as('stone',()=>k.box(x,y,z,w,h,d,tone(color)))
  }})
// Ports whose landmark stands in the water east of the quay.
export const SEAWARD=new Set(['ragusa','ancona',...Object.keys(SIGHTS).filter(p=>!['constantinople','antwerp','luanda','aden','calicut','bantam','ternate','quanzhou','hirado'].includes(p))])
export const monument=(k,port)=>SIGHTS[port](mason(k))
