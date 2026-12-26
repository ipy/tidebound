import {kit} from './kit.mjs'

const timber=0x70432f, pale=0xffedc7, shade=0x3c3430
const roofs=[0xab4930,0xc86438,0xcf7145,0xb95734,0x96452e]
const walls=[0xf3dca6,0xecd6b7,0xe6ba89,0xe7a978,0xffe4ba]
const stone=[0xd4b792,0xe3c69f,0xc9ad90,0xdabd97]

function house(k,x,y,z,w,d,h,warehouse=false) {
  const {random,box,quad,tri,pole}=k
  const pick=list=>list[Math.floor(random()*list.length)]
  const wall=warehouse?pale:pick(walls), roof=pick(roofs)
  const top=y+h, ridge=top+d*.26, face=z+d/2
  const shutters=pick([0x336460,0x567265,0x725140,0x7b3826])
  box(x,y+h/2,z,w,h,d,wall)
  box(x,y+.18,z,w+.09,.36,d+.09,0xad9075)
  box(x,top-.09,z,w+.19,.14,d+.18,0xa76e4a)
  for(const side of [-1,1]) {
    const edge=z+side*(d/2+.24)
    const corner=x+side*w/2
    tri([corner,top,z-d/2],[corner,top,z+d/2],[corner,ridge,z],wall)
    // Courses of sun-baked terracotta with narrow raised seams.
    const stripes=Math.ceil(w*5)
    for(let i=0;i<stripes;i++) {
      const a=x-w/2-.19+i*(w+.38)/stripes, b=a+(w+.38)/stripes
      quad([a,ridge,z],[a,top,edge],[b,top,edge],[b,ridge,z],roof,.84+random()*.31)
      if(side===1) pole([a,ridge,z],[a,top,edge],.028,0xde8850,.03,4)
    }
    for(const q of [.25,.5,.75]) box(x,ridge+(top-ridge)*q,z+(edge-z)*q,w+.38,.036,.06,0x9f4d32)
    box(corner,y+h*.58,z,.06,.84,.54,shutters)
    box(corner,y+h*.58-.43,z,.15,.085,.7,pale)
  }
  box(x,ridge,z,w+.49,.13,.16,0xf29859)
  if(random()<.55 && !warehouse) {
    box(x+w*.27,top+d*.22,z-.68,.4,1.38,.42,wall)
    box(x+w*.27,top+d*.22+.69,z-.68,.55,.18,.55,roof)
  }
  // Masonry joints and timber tie beams break up the broad plaster planes.
  for(const side of [-1,1]) {
    for(let j=0;j<h/.39-1;j++) {
      const width=j%2?.41:.26
      box(x+side*(w-width)/2,y+.2+j*.39,face,width,.36,.07,stone[(j+2)%4])
      box(x+side*w/2,y+.2+j*.39,face-width/2,.07,.36,width,stone[j%4])
    }
    for(let j=0;j<5;j++) box(x+side*(w/2+.03),top-.2,z+(j-2)*d/5,.24,.14,.12,timber)
  }
  if(h>3.5 && !warehouse) {
    box(x,y+1.97,z,w+.11,.1,d+.16,pale)
    if(random()>.4) {
      box(x,y+2.19,face+.28,w*.68,.14,.63,timber)
      box(x,y+2.75,face+.59,w*.68,.065,.065,timber)
      for(let j=-5;j<=5;j++) box(x+j*w*.067,y+2.48,face+.59,.04,.55,.04,timber)
    }
  }
  const count=warehouse?2:Math.max(2,Math.round(w/1.24))
  for(let i=0;i<count;i++) {
    const u=x-w/2+w/count*(i+.5)
    if(warehouse) {
      box(u,y+.91,face+.03,1.66,1.82,.12,shade)
      for(let j=0;j<12;j++) {
        const a=Math.PI*j/12,b=a+Math.PI/12
        const pt=(t,r)=>[u+Math.cos(t)*r,y+1.82+Math.sin(t)*r,face+.096]
        tri(pt(a,.84),pt(b,.84),[u,y+1.82,face+.096],shade)
        quad(pt(a,.84),pt(b,.84),pt(b,1),pt(a,1),stone[j%4])
      }
      for(const sign of [-1,1]) box(u+sign*.91,y+.91,face+.08,.18,1.84,.22,0xd7b588)
      for(let j=0;j<4;j++) box(u+.39+j*.11,y+.92,face+.13,.1,1.81,.11,timber)
    } else {
      if(i===0) {
        box(u,y+.79,face,.77,1.58,.14,timber)
        box(u,y+1.6,face+.08,.97,.14,.3,pale)
        box(u,y+.09,face+.2,.93,.18,.5,stone[1])
      }
      for(let level=i===0?1:0;level<Math.floor(h/1.68);level++) {
        const center=y+1.05+level*1.68
        box(u,center,face+.02,.47,.82,.12,0x31413b)
        for(const s of [-1,1]) box(u+s*.34,center,face+.06,.19,.84,.1,shutters)
        box(u,center-.45,face+.1,.75,.1,.27,pale)
        box(u,center+.46,face+.04,.63,.09,.14,pale)
      }
    }
  }
}

function tree(k,x,y,z,h) {
  k.post(x,y,z,h*.53,.095,timber)
  for(let i=0;i<4;i++) {
    const r=h*(.105-i*.018)
    k.post(x,y+h*(.19+i*.165),z,h*.31,r,[0x354d31,0x415c2f,0x526f38,0x698043][i],r*.24,7)
  }
}

function tower(k,x,y,z) {
  const {box,post}=k
  box(x,y+3.72,z,2.12,7.44,2.12,0xf3d9a8)
  for(const level of [.2,3.7,5.12,7.36]) box(x,y+level,z,2.38,.22,2.38,pale)
  for(const offset of [-.4,.4]) {
    box(x+offset,y+6.23,z+1.07,.52,1.49,.06,shade)
    box(x+1.07,y+6.23,z+offset,.06,1.49,.52,shade)
    post(x+offset,y+5.76,z+1.12,.58,.18,0xca9046,.08)
  }
  post(x,y+7.45,z,1.45,1.58,0xbf5533,.15,8)
  post(x,y+8.86,z,.75,.045,timber)
  box(x,y+9.37,z,.42,.061,.061,timber)
}

function crane(k,x,z) {
  const {box,pole,post}=k
  const beam=(a,b,r)=>pole([a[0]+x,a[1]+.76,a[2]+z],[b[0]+x,b[1]+.76,b[2]+z],r,timber,r,5)
  for(const side of [-.57,.57]) {
    box(x+side,.89,z,.28,.27,2.3,timber)
    for(const end of [-1,1]) beam([side,.12,end],[side,2.97,0],.16)
    for(let i=0;i<14;i++) {
      const point=t=>[side,1.51+1.26*Math.cos(t),1.26*Math.sin(t)]
      beam(point(i*Math.PI/7),point((i+1)*Math.PI/7),.11)
      if(i%2===0) beam([side,1.51,0],point(i*Math.PI/7),.07)
      beam(point(i*Math.PI/7),[-side,...point(i*Math.PI/7).slice(1)],.053)
    }
  }
  beam([-.85,1.5,0],[.85,1.5,0],.19)
  beam([0,2.85,-.86],[-1.66,4.47,3.1],.19)
  beam([0,1.5,.32],[-1.36,4.32,2.48],.1)
  post(x-1.66,3,z+3.1,2.15,.032,shade)
  box(x-1.66,2.68,z+3.1,.72,.68,.75,0xb68347)
  for(const dx of [-.25,.25]) box(x-1.66+dx,2.68,z+3.1,.06,.7,.77,timber)
}

function marketStall(k,x,z,color) {
  k.box(x,1.13,z,2.62,.76,1.24,timber)
  for(let i=0;i<8;i++) {
    const a=x-1.44+i*.36
    k.quad([a,2.98,z-.75],[a+.36,2.98,z-.75],[a+.36,2.62,z+.86],[a,2.62,z+.86],i%2?pale:color)
    k.box(a+.18,2.52,z+.86,.36,.23,.06,i%2?pale:color)
    k.post(a+.18,1.51,z+.35,.2,.14,i%2?0xd8ac40:0x919545,.17)
  }
  for(const s of [-1,1]) k.post(x+s*1.21,.76,z+.53,1.92,.054,timber)
}

function industry(k,port) {
  const {box,post,pole}=k
  const x=8.7,z=-12.53,y=1.24
  if(port==='saltbay') {
    for(let i=0;i<4;i++) for(let j=0;j<2;j++) {
      const u=x-4.2+2.8*i,v=z-1.35+2.7*j
      box(u,y,v,2.79,.28,2.69,0xdfb885)
      box(u,y+.15,v,2.55,.04,2.42,[0x91c7bd,0xf4c0af,0xb2d9cc,0xe7af9c][(i+j)%4])
    }
    for(let j=0;j<4;j++) {
      const u=x-4+j*1.5
      post(u,1.22,z-2.63,1.55-(j%2)*.32,.89,0xfff5da,.09,9)
      post(u,1.21,z+2.54,.78,.51,0xfff8ec,.02,8)
    }
  } else if(port==='reed') {
    post(x,y,z,5.3,1.68,pale,1.16,14)
    post(x,y+5.3,z,1.75,1.49,0x834b35,.15,14)
    box(x,y+1,z+1.51,.81,2,.26,timber)
    for(let i=0;i<4;i++) {
      const a=.59+i*Math.PI/2
      const point=(r,w)=>[x+Math.cos(a)*r-Math.sin(a)*w,y+4.86+Math.sin(a)*r+Math.cos(a)*w,z+1.76]
      pole(point(0,0),point(3.84,0),.077,timber)
      k.quad(point(1,0),point(3.8,0),point(3.8,.84),point(1,.57),0xf5dea6)
      for(let j=1;j<=5;j++) pole(point(.8+j*.56,0),point(.8+j*.56,.8),.035,timber)
    }
    for(const dir of [-1,1]) for(let j=0;j<12;j++)
      box(x+dir*(2.2+j*.28),1.54,z,.22,.65,4.7,j%2?0xd69a33:0xe1b344)
  } else {
    house(k,x+2.67,y,z,5,3.8,2.81,true)
    for(let i=0;i<3;i++) {
      const v=z-2+i*1.75
      for(const u of [x-5.1,x-.7]) post(u,y,v,2.15,.083,timber)
      box(x-2.9,y+2,v,4.8,.13,.13,timber)
      for(let j=0;j<13;j++) {
        const u=x-4.84+j*.32
        post(u,y+1,v,1,.035,0x839f9c,.155)
        post(u,y+.84,v,.18,.14,0x57817d,.025)
      }
    }
  }
}

export function town(port) {
  const seed={saltbay:7,haven:504,reed:948}[port]
  const k=kit(seed), market=kit(seed+1), civic=kit(seed+2)
  const {box,random,post}=k
  box(0,.04,-36,140,1.32,72,0xc3a179)
  for(let j=0;j<24;j++) for(let i=-33;i<33;i++) {
    const x=i*1.08+j%2*.54
    const c=stone[Math.floor(random()*4)]
    box(x,.70,-.29-j*.59,1.064,.093,.576,c)
    if(j<2) box(x,.19+j*.29,-.03,1.064,.275,.17,c)
  }
  for(let x=-32;x<33;x+=2.4) {
    post(x,.74,-.33,.41,.1,0x574234)
    post(x,1.07,-.33,.09,.15,timber)
  }
  for(let row=0;row<6;row++) {
    const y=.75+row*.46,z=-12.5-row*6
    box(0,y-.23,z,108,.45,6,0xb89969)
    for(let col=-7;col<=7;col++) {
      const x=col*5.8+row%2*1.15
      if(row===0 && (col===1 || col===2)) continue
      if(row===0 && col===0) {
        tower(civic,x,y,z)
        continue
      }
      const h=2.25+Math.floor(random()*3)*1.45
      house(k,x,y,z,3.7+random()*1.18,3.6,h)
      if(random()>.24) tree(k,x+2.52,y,z+1,2.4+random()*3.4)
    }
  }
  industry(k,port)
  for(let i=-6;i<=6;i++) {
    const x=i*5.54
    if(i===0) continue
    if(i===1 || i===2) house(market,x,.75,-6.9,5.32,4,3.23,true)
    else house(k,x,.75,-6.7,4.34,3.74,3.85+random()*1.4)
    if(i!==1 && i!==2 && i!==3) tree(k,x-2.55,.75,-5.37,3.55+random()*1.98)
    if(i!==1 && i!==2) marketStall(market,x,-3.74,i%2?0xc44f32:0x348680)
  }
  for(const x of [-14.1,-2.55,13.93]) {
    post(x,.75,-3.41,2.4,.14,timber,.09)
    for(let j=0;j<20;j++) {
      const a=j*2.4,r=.26+random()*.79
      const dx=x+r*Math.cos(a), dz=-3.41+r*Math.sin(a)
      const y=3.35-r*.63+random()*.69
      const c=[0x7a9236,0x9ca641,0x516e31,0x668443][j%4]
      post(dx,y-.48,dz,.52,.17,c,.56,7)
      post(dx,y,dz,.53,.56,c,.18,7)
    }
  }
  for(const x of [-8.5,-7.88,7.4,8.02,8.64,9.26]) {
    for(let i=0;i<2;i++) {
      const y=1.04+i*.59
      box(x,y,-3.43,.56,.56,.6,0xb0753e)
      for(const side of [-1,1]) {
        box(x,y+side*.23,-3.11,.57,.064,.062,timber)
        box(x+side*.24,y,-3.11,.062,.5,.06,timber)
      }
    }
  }
  crane(market,2.76,-1.77)
  for(let i=0;i<12;i++) {
    const x=4.32+i%4*.57,z=-1.54-Math.floor(i/4)*.62
    post(x,.75,z,.64,.23,0xaa6e3b,.25,9)
    for(const y of [.87,1.26]) post(x,y,z,.048,.255,shade,.255,9)
  }
  for(let i=0;i<42;i++) {
    const x=random()*38-19,z=-.85-random()*2.04
    if(x>1 && x<7) continue
    for(const dx of [-.058,.058]) post(x+dx,.75,z,.25,.045,shade)
    post(x,1,z,.32,.12,[0x427580,0x923d24,0xf2dfac,0x746854][i%4],.084)
    post(x,1.3,z,.17,.084,0xb5784c)
    post(x,1.45,z,.06,.15,0xdeb059)
  }
  return [k.finish('town'),market.finish('market'),civic.finish('log')]
}
