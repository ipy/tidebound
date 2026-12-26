import {kit} from './kit.mjs'

const timber=0x70432f,pale=0xffedc7,shade=0x3c3430
const stone=[0xd4b792,0xe3c69f,0xc9ad90,0xdabd97]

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

function industry(k,port,place) {
  const {box,post,pole}=k
  const x=8.7,z=-12.53,y=1.24
  if(port==='saltbay') {
    for(let i=0;i<4;i++) for(let j=0;j<2;j++) {
      const u=x-4.2+2.8*i,v=z-1.35+2.7*j
      box(u,y,v,2.79,.28,2.69,0xdfb885)
      box(u,y+.15,v,2.55,.04,2.42,[0x91c7bd,0xf4c0af,0xb2d9cc,0xe7af9c][(i+j)%4])
    }
    for(const [u,v,w] of [[5.4,-14.1,2.35],[7.1,-14.26,1.41],[11.25,-10.13,1.8]]) {
      place('heaps',u,v,w,'market',1.4)
    }
    place('porter',8.84,-12.73,.53,'town',1.43)
    place('porter',12.01,-13.33,.52,'town',1.43)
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
    place('stores',x+2.67,z+1.8,5,'market',y)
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
  const k=kit(seed), market=kit(seed+1)
  const anchors=[]
  const place=(kind,x,z,width,action='town',y=.78,tint=0xffffff)=>{
    anchors.push({kind,x,y,z,width,action,tint})
  }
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
  const types=['stairs','home','court','shop']
  const tones=[0xffefdc,0xf0e9d9,0xffffff,0xedd9c6]
  for(let row=0;row<6;row++) {
    const y=.75+row*.46,z=-12.5-row*6
    box(0,y-.23,z,108,.45,6,0xe2c89d)
    for(let col=-7;col<=7;col++) {
      const x=col*5.85+(row%2)*2.4
      if(row===0 && (col===1 || col===2)) continue
      if(row===0 && col===0) {
        place('church',x-.5,z+2.3,7.95,'log',y+.02)
        continue
      }
      const spot=z+1.52+random()*1.23
      const kind=types[(row*3+col+8+Math.floor(random()*2))%4]
      place(kind,x,spot,4.85+random()*1.35,kind==='shop'?'market':'town',y+.02,tones[(row+col+8)%4])
      place(random()>.48?'cypress':'olive',x-2.9,spot+.31,1.8+random()*1.65,'town',y+.05)
    }
  }
  industry(k,port,place)
  for(let i=-6;i<=6;i++) {
    const x=i*5.7
    if(i===0 || i===1 || i===2) continue
    place(types[(i+7)%4],x,-4.5+random()*.8,5.5+random()*.65,'market')
    place(i%2?'olive':'cypress',x-2.7,-4.14,2.7+random()*.45)
  }
  place('stores',5.96,-4.42,6.81,'market')
  place('stores',11.96,-4.45,6.45,'market',.78,0xeee4d6)
  place('cypress',2.54,-4.71,2.44)
  place('olive',15.04,-3.65,3.64)
  place('stand',-8.55,-2.03,3.21,'market')
  place('merchants',-5.68,-2.12,.97,'market')
  place('flowers',-3.3,-3.85,1.76)
  place('flowers',14.43,-3.22,1.38)
  place('flowers',1.77,-8.55,2.05)
  place('horse',.14,-5.51,3.19,'market')
  place('porter',.23,-1.83,.58,'market')
  place('porter',6.51,-.57,.57,'market')
  place('porter',9.92,-1.94,.55,'market')
  place('merchants',9.65,-.67,1.02,'market')
  place('cart',-11.46,-2.41,1.76,'market')
  place('cart',-1.62,-2.18,1.63,'market')
  place('team',7.52,-1.3,2.65,'market')
  place('cart',12.46,-3.04,1.8,'market')
  place('team',-13.34,-.75,2.51,'market')
  for(const [x,z,w] of [[-14,3.4,2.73],[5.76,6.54,2.65]])
    place('skiff',x,z,w,'market',.12)
  for(const side of [-1,1]) {
    for(let i=0;i<10;i++) {
      const x=side*(18.3+i*3.8)
      const z=i===0?1.45:2+Math.sin(i*1.43)*1.46+random()*1.8
      place('rock',x,z,i===0?3.73:3.54+random()*3.13,'town',.08,tones[i%4])
      if(i%3===1) place('rock',x-2*side,z+1.54,1.74,'town',.08,0xd4d8cd)
      if(i%2===0) place('olive',x,-.44,3.07)
    }
  }
  for(const x of [8.02,8.64,9.26]) {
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
  return {terrain:[k.finish('town'),market.finish('market')],anchors}
}
