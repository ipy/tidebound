// Manners and monuments beyond the Adriatic.
// These are period-inspired inventions, not surveys of real buildings.
export {CORNERS,standOf,spotFor,isWoman} from './corners.mjs'
import {withFounded} from '../sim/region/founded.mjs'
import {SHORES,raise,afloat,piece,called} from './shores.mjs'
import {CORNER,HEAD} from './center.mjs'
import {mason,mount,smoke,hip,gable,windows,dome,minaret} from './mason.mjs'
const DARK=0x3a2a22,PALE=0xf4ead4,WOOD=0x6f4630
// Port: [house style, 'church' where the parish church fits, planting].
export const STYLES=withFounded({
  constantinople:['ottoman','mosque','med'],alexandria:['flat','mosque','palm'],genoa:['painted','church','med'],seville:['painted','church','med'],lisbon:['painted','church','med'],
  antwerp:['gable','spire','north'],london:['timbered','spire','north'],danzig:['gable','spire','north'],capeverde:['painted','church','palm'],elmina:['thatch','none','palm'],luanda:['thatch','none','palm'],
  mozambique:['flat','none','palm'],santodomingo:['painted','church','palm'],havana:['painted','church','palm'],cartagena:['painted','church','palm'],veracruz:['painted','church','palm'],salvador:['painted','church','palm'],
  aden:['tower','mosque','palm'],hormuz:['flat','mosque','palm'],goa:['painted','church','palm'],calicut:['steep','temple','palm'],malacca:['steep','none','palm'],bantam:['steep','tiered','palm'],ternate:['steep','none','palm'],
  quanzhou:['tiled','pagoda','north'],hirado:['tiled','none','north'],
  kholmogory:['timbered','tower','north'],cairo:['flat','mosque','palm'],masulipatam:['flat','mosque','palm'],nanjing:['tiled','pagoda','north'],manila:['steep','none','palm'],acapulco:['painted','church','palm'],callao:['painted','church','palm'],
  ...Object.fromEntries(Object.entries(SHORES).map(([port,row])=>[port,row.slice(0,3)]))
},id=>SHORES[id].slice(0,3))
STYLES.hirado[0]='machiya'; STYLES.elmina[0]='clay'; STYLES.mozambique[0]='coral'
export {HOMES,DESIGNS,barn} from './homes.mjs'
export {CRAFTS} from './works-far.mjs'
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
  k.box(x+3.1,3,z,5.6,4.6,3.6,wall); k.gabled(x+3.1,5.3,z,5.6,3.6,2.3,roof,{cover:'slate',wallPaint:wall})
  for(let i=0;i<5;i++) { k.box(x+1+i*1.05,3.2,z+1.84,.36,2.1,.06,0x3f5560); k.box(x+.5+i*1.05,2.6,z+2,.2,3.6,.4,wall) }
  k.box(x,h/2+.75,z,2.3,h,2.3,wall)
  for(let i=0;i<Math.floor(h/2);i++) { k.box(x,1.9+i*2,z+1.17,.42,1,.05,DARK); k.box(x+1.17,1.9+i*2,z,.05,1,.42,DARK); k.box(x,2.75+i*2,z,2.45,.12,2.45,PALE) }
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) k.post(x+a,h+.75,z+b,1.5,.22,wall,.02,6)
  k.as('slate',()=>k.post(x,h+.75,z,h*.62,1.25,roof,.03,8))
}
const SIGHTS={
  // Log walls, tent roof and shingled domes.
  kholmogory(k) { const [x,z]=HEAD; k.box(x,2.6,z,6.4,3.6,4.8,0xa9794c); for(let i=0;i<7;i++) k.box(x,1+i*.52,z,6.56,.08,4.96,0x6f4630); hip(k,x,4.4,z,7.4,5.8,1.5,0x6d5a48,{ridge:.6,cover:'slate'}); k.post(x-1.4,4.6,z,2.6,1.5,0xa9794c,1.5,8); k.post(x-1.4,7.2,z,5.4,1.8,0x6d5a48,.16,8); dome(k,x-1.4,12.3,z,.62,0x9db0b4); for(const a of [1.2,2.6]) { k.post(x+a,5.2,z,1.5,.4,0xa9794c,.4,8); dome(k,x+a,6.7,z,.72,0x9db0b4) } },
  cairo(k) { for(const [x,z,r,h] of [[-16,-50,10,12],[4,-55,8,9]]) k.post(x,2.4,z,h,r,0xd8b878,.1,4); const [x,z]=HEAD; k.box(x,2.8,z,7.6,4,5.6,0xe9d2a4); for(let i=0;i<5;i++) { k.box(x-3+i*1.5,3,z+2.83,.62,2.5,.06,DARK); k.box(x-3+i*1.5,4.95,z+2.8,1.3,.24,.12,0xb5623f) } dome(k,x-1.6,4.8,z,2,0xe0c890); minaret(k,x+3,4.6,z+1.6,8.6,0xe9d2a4,0xd8c090); minaret(k,x-4.8,.8,z+2.4,10.5,0xe9d2a4,0xd8c090) },
  masulipatam(k) { const [x,z]=HEAD; k.box(x,2.4,z,7,3.2,4.8,PALE); for(const a of [-2.2,0,2.2]) { k.box(x+a,2.5,z+2.43,1.2,2.2,.06,DARK); dome(k,x+a,4,z,1.15,0xf6f0e0) } for(const a of [-4,4]) minaret(k,x+a,.8,z+2,7.4,PALE,0xd9a441); fort(k,0xb98a62,{w:8}) },
  // The porcelain tower stood outside the southern wall, which closes the view behind the roofs.
  nanjing(k,site) { SIGHTS.quanzhou(k,site); for(let i=0;i<19;i++) if(i!==9) { k.box(-22.5+i*2.5,5,-42,2.5,5.4,2.4,0x9b9488); for(const a of [-.8,0,.8]) k.box(-22.5+i*2.5+a,8,-40.9,.5,.6,.3,0x9b9488) } k.box(0,5.7,-42,5,6.8,3.4,0x8d867a); hip(k,0,9.1,-42,7,5,1.7,0x5d6a6c,{ridge:.6,lift:.32}) },
  manila(k) { const x=22,z=2; for(let i=0;i<13;i++) k.post(x-4.8+i*.8,-.4,z+1.6,3.4+(i%2)*.3,.36,0x7a5534,.3,7); k.box(x,.9,z-.4,9.6,1.8,3.4,0xa5744a); k.box(x,3.6,z-.4,4,2.2,2.6,0x8a5f3c); hip(k,x,4.7,z-.4,6,4.4,2.6,0xc9a45c,{ridge:.4,cover:'thatch'}); const [u,v]=HEAD; k.box(u,2.6,v,7.4,1.8,4.4,0xa5744a); for(let i=0;i<6;i++) k.post(u-3.2+i*1.28,.6,v+2.1,1.4,.16,WOOD); hip(k,u,3.5,v,10,7,3.4,0xb8934e,{ridge:.55,cover:'thatch'}) },
  acapulco:k=>fort(k,0xd8c3a0,{w:8,round:true}),callao:k=>fort(k,0xd9c08e,{w:13,h:3.8,keep:2.2}),
  constantinople(k) { const [x,z]=HEAD; k.box(x,2.6,z,8,3.6,6,0xeadcc0); dome(k,x,4.4,z,2.9,0x7d949b); for(const a of [-2.9,2.9]) dome(k,x+a,4.2,z+1.4,1.25,0x7d949b); for(let i=0;i<7;i++) k.box(x-3.1+i*1.03,2.4,z+3.03,.5,1.5,.06,0x3f5a63); for(const [a,b] of [[-4.8,2.6],[4.8,2.6],[-4.8,-2.6],[4.8,-2.6]]) minaret(k,x+a,.8,z+b,9.4) },
  alexandria(k) { fort(k,0xe3cda0,{keep:3.4}); const [x,z]=HEAD; k.box(x,2.4,z,6,3.2,5,0xf2e6cb); k.box(x,4.05,z,6.3,.2,5.3,PALE); k.box(x,2,z+2.53,1.2,2.4,.06,DARK); for(const a of [-2.1,2.1]) k.box(x+a,2.3,z+2.53,.7,1.5,.06,DARK); dome(k,x,4,z,1.9,0xd8c090); minaret(k,x+3.8,.8,z+1.6,8) },
  genoa(k) { const x=22,z=2; k.post(x,-.2,z,2.6,3.6,0xb7a78c,3,9); k.box(x,5,z,2.5,5.4,2.5,0xe9d9b8); k.box(x,7.8,z,3.1,.3,3.1,PALE); k.box(x,10,z,1.8,4.2,1.8,0xf2e6cb); k.box(x,12.2,z,2.3,.25,2.3,PALE); k.post(x,12.3,z,1.1,.7,0xffd27a,.7,8); k.post(x,13.4,z,.7,.85,0x8a4a34,.05,8) },
  seville(k) { const x=22,z=2; k.post(x,-.2,z,6.2,2.4,0xe6cf9e,2.4,12); for(let i=0;i<12;i++) { const a=i*Math.PI/6; k.box(x+Math.cos(a)*2.2,6.4,z+Math.sin(a)*2.2,.6,.8,.6,0xe6cf9e) } k.post(x,6,z,2.4,1.3,0xf0dfb8,1.3,12); dome(k,x,8.4,z,1.1,0xd9a441); const [u,v]=CORNER; k.box(u,5,v,2.4,8.4,2.4,0xd99a6a); for(let i=0;i<3;i++) k.box(u,2.6+i*2.4,v+1.22,.8,1.5,.06,PALE); k.box(u,9.4,v,2.8,.3,2.8,PALE); k.box(u,10.4,v,1.6,1.8,1.6,0xe3b184); k.post(u,11.3,v,1.6,.9,0xc4754c,.05,8) },
  lisbon(k) { const x=22,z=2.4; k.box(x+1,.9,z+.6,8,2.4,5,0xf0e3c8); for(let i=0;i<8;i++) k.box(x-2.6+i*1,2.4,z+3,.6,.6,.35,0xf0e3c8); k.box(x-.6,4.6,z-.6,3.4,7.4,3.2,0xf6ecd5); k.box(x-.6,5.4,z+1.1,2.6,.2,.6,PALE); windows(k,x-.6,3,z-.6,3.4,3.2,3,3,1.6); for(const [a,b] of [[-1.7,1.6],[1.7,1.6],[-1.7,-1.6],[1.7,-1.6]]) { k.post(x-.6+a,7.2,z-.6+b,1.4,.42,0xf6ecd5,.42,10); dome(k,x-.6+a,8.6,z-.6+b,.44,0xe3d2ae,4,10) } k.box(x-.6,8.5,z-.6,3.8,.3,3.6,PALE) },
  antwerp:k=>spire(k,2,HEAD[1]+.2,9,0xd9ccb4,0x5f6f74),
  london(k) { spire(k,2,HEAD[1]+.2,7.6,0xcfc6b2,0x6a7478); const x=22,z=1.8; k.box(x,3,z,6,6.4,4.6,0xe3dac6); windows(k,x,1.2,z,6,4.6,4,3,1.6); for(const [a,b] of [[-3,-2.3],[3,-2.3],[-3,2.3],[3,2.3]]) { k.box(x+a,3.6,z+b,1.5,7.8,1.5,0xe3dac6); dome(k,x+a,7.5,z+b,.8,0x5f7078,4,10) } },
  danzig(k) { spire(k,2,HEAD[1]+.2,8,0xb0624a,0x5f7f74); const x=22,z=1.6; for(const a of [-2,2]) { k.post(x+a,-.2,z,5,1.5,0xa5573f,1.4,12) } k.box(x,4.6,z,4.6,3.2,3,WOOD); k.box(x,6.9,z+.7,3.6,1.8,4.2,0x5a3a28); hip(k,x,7.8,z+.5,4.4,4.8,2.2,0x8a4a34,{ridge:.1}); k.pole([x,6,z+2.8],[x,1.6,z+2.8],.05,DARK) },
  capeverde:k=>fort(k,0xc9b18a,{w:7}),elmina(k) { fort(k,0xf6f0e0,{w:12,keep:3.2,h:4}); piece(k,TOOLS,'council') },mozambique(k) { fort(k,0xe6d6b4,{w:11}); piece(k,TOOLS,'chapel',{c:0xfaf4e4}) },
  luanda(k) { const [x,z]=HEAD; k.box(x,1.2,z,9,.8,6,0xb57a4e); for(let i=0;i<9;i++) k.post(x-4+i,1.5,z+2.8,2.4,.13,WOOD); k.box(x,2.9,z-.4,7.4,2.6,4,0xc98a58); for(let i=0;i<6;i++) k.box(x-3+i*1.2,2.9,z+1.63,.6,1.5,.05,i%2?0x7a2c22:0xefdcae); hip(k,x,4,z,10,7,3.2,0xc9a45c,{ridge:.6,cover:'thatch'}) },
  santodomingo:k=>fort(k,0xd3b98e,{w:7,keep:5.4}),havana:k=>fort(k,0xe3d0a8,{w:12,round:true}),cartagena:k=>fort(k,0xd9b984,{w:14,h:4.2}),veracruz:k=>fort(k,0xe0c8a2,{w:12,keep:2.6}),
  salvador(k) { const x=22,z=2; k.post(x,-.2,z,3.2,3.2,0xf2ead8,3.1,8); k.post(x,3,z,.4,3.4,PALE,3.4,8); k.post(x,3.2,z,5,1,PALE,.8,10); for(let i=0;i<3;i++) k.post(x,3.8+i*1.5,z,.6,.98-i*.05,0x3f5a63,.96-i*.05,10); k.post(x,8.2,z,1,.6,0xffd27a,.6,8); k.post(x,9.2,z,.7,.75,0x8a4a34,.05,8) },
  aden(k) { for(const [x,z,r,h] of [[-23,-41,9,8],[-8,-42,11,12],[10,-41,10,10],[26,-42,9,8]]) mount(k,{x,z,r,h,low:0xa8815c,high:0x7a5540,steep:.95,rough:.3,seed:x}); const [x,z]=HEAD; k.box(x,2.4,z,5.6,3.2,4.8,PALE); k.box(x,2,z+2.43,1.1,2.4,.06,DARK); for(const a of [-2,2]) k.box(x+a,2.3,z+2.43,.7,1.5,.06,DARK); dome(k,x,4,z,1.8,0xf6f0e0); minaret(k,x-3.8,.8,z+1.2,7,PALE,0xe0d2b0) },
  hormuz(k) { const [x,z]=HEAD; k.box(x,2.6,z,6.4,3.6,5,0xe9d3a0); dome(k,x,4.4,z,2.2,0x3f8f9c); k.box(x,3.4,z+2.6,2.8,5,.4,0x3f8f9c); k.box(x,2.6,z+2.83,1.5,3.2,.06,DARK); for(const a of [-4,4]) minaret(k,x+a,.8,z+1.8,7.6,0xe9d3a0,0x3f8f9c); fort(k,0xd9a878,{w:9}) },
  goa(k) { fort(k,0xf2e9d6,{w:8}); const [x,z]=CORNER; k.box(x,4.4,z,2.6,7.2,2.6,0xfaf4e4); for(let i=0;i<3;i++) { k.box(x,2.4+i*2.2,z+1.32,.8,1.2,.06,0x4f6a78); k.box(x,3.5+i*2.2,z,2.9,.18,2.9,0xe3d2ae) } dome(k,x,8.1,z,1.15,0xe9dcc0) },
  calicut(k) { const [x,z]=HEAD; k.box(x,1.2,z,9,.8,7,0xb9a184); k.box(x,2.5,z,6.8,1.9,4.6,0xf0e6d0); for(let i=0;i<8;i++) k.post(x-3.6+i*1.03,1.6,z+2.9,1.9,.13,WOOD); hip(k,x,3.4,z,9.4,7.4,2,0xbb6c43,{ridge:.5}); k.box(x,5.3,z,3.6,1.2,2.4,0xf0e6d0); hip(k,x,5.9,z,5.2,4,1.9,0xbb6c43,{ridge:.4}); for(const a of [-.8,0,.8]) k.post(x+a,7.7,z,.55,.1,0xe6b44c,.03,8); k.post(x-5.5,.8,z+3,4.6,.14,0xd9a441,.1,8); for(let i=0;i<4;i++) k.post(x-5.5,1.6+i*1,z+3,.1,.45-i*.07,0xd9a441,.45-i*.07,10) },
  malacca(k) { fort(k,0xb0705a,{w:10}); const [x,z]=HEAD; k.box(x,1.1,z,10,.7,6,WOOD); k.box(x,2.5,z,8,2.2,3.8,0xa5744a); for(const a of [-2.7,0,2.7]) hip(k,x+a,3.6,z,3.6,6,2.8,0x6a4a30,{ridge:.1}); for(let i=0;i<6;i++) k.box(x-3.3+i*1.3,2.4,z+1.93,.6,1.3,.05,0xe0b44c) },
  bantam(k) { const [x,z]=HEAD; k.box(x,1.1,z,8.6,.7,7,0xd9cbb0); k.box(x,2.3,z,6.6,1.8,5,PALE); for(let i=0;i<4;i++) hip(k,x,3.2+i*1.5,z,9.4-i*2.1,7.8-i*1.8,1.5,0xb36a48,{ridge:.15}); const [u,v]=CORNER; k.post(u,.8,v,8.4,.95,PALE,.7,8); k.post(u,9.2,v,1,.8,0xd9cbb0,.05,8) },
  ternate(k) { smoke(k,mount(k,{x:6,r:15,h:13,high:0x6e6252,steep:1.7,flat:.13,rough:.12,seed:6})); const [x,z]=HEAD; k.box(x,2.2,z,6,2,4.6,PALE); k.box(x,1.9,z+2.33,1,1.9,.06,DARK); for(const a of [-2,2]) k.box(x+a,2.2,z+2.33,.7,1.1,.06,DARK); for(let i=0;i<3;i++) hip(k,x,3.2+i*1.6,z,8.4-i*2.3,6.8-i*2,1.6,0x6a4a30,{ridge:.12}) },
  quanzhou(k,{x,y,z}) {
    k.box(x,y-.09,z,15,.18,3.62,0xb79c7b)
    k.box(x,y+.08,z,4.1,.16,2.6,0xcfb99c)
    k.box(x,y+.04,z+1.49,2.5,.08,.38,0xd9c6a8)
    k.box(x,y-.06,z+1.92,2.8,.12,.22,0xd9c6a8)
  },
  hirado(k) { const [x,z]=HEAD; for(let i=0;i<4;i++) k.box(x,1+i*.6,z,9-i*.5,.62,7-i*.5,i%2?0x9a9284:0xaaa294); for(let i=0;i<3;i++) { const w=6-i*1.5; k.box(x,4+i*2.1,z,w,1.7,w*.75,PALE); for(let j=0;j<4-i;j++) k.box(x-w/2+(j+.5)*w/(4-i),4.1+i*2.1,z+w*.375+.03,.4,.55,.05,DARK); hip(k,x,4.8+i*2.1,z,w+1.6,w*.75+1.6,1.15,0x4d5a60,{ridge:.5,lift:.25,edge:0x2f3a3e}) } }
}
// Ports whose landmark stands in the water east of the quay.
export const seaward=port=>port in SHORES?afloat(port):port in SIGHTS&&!['constantinople','antwerp','luanda','aden','calicut','bantam','ternate','quanzhou','hirado','kholmogory','cairo','nanjing'].includes(port)
const TOOLS={hip,gable,windows,dome,minaret,fort,spire}
export const monument=(k,port,site)=>{ const s=mason(k,STYLES[port][0]); port in SHORES?raise(s,port,TOOLS):SIGHTS[port](s,site) }
// Quayside trade and wall tints, as in town.mjs.
export const LOOK=withFounded({
  constantinople:['cloth',[0xf6e3cf,0xe9cdb4,0xffffff,0xe2bfa6]],alexandria:['grain',[0xffffff,0xf6ead0,0xefe0c2,0xfff6e2]],
  genoa:['cloth',[0xf6c9a0,0xf2b48c,0xffe0bd,0xe9a98a]],seville:['grain',[0xffffff,0xfff3dc,0xffe2b0,0xf9efe0]],
  lisbon:['fish',[0xffffff,0xffe6c4,0xf6d7d0,0xdfe9ee]],antwerp:['cloth',[0xffffff]],london:['cloth',[0xffffff]],danzig:['timber',[0xffffff]],
  capeverde:['salt',[0xffffff,0xfff1d5,0xf3e6d2,0xfaf6ea]],elmina:['fish',[0xffffff]],luanda:['fish',[0xffffff]],mozambique:['fish',[0xffffff]],
  santodomingo:['grain',[0xffe9c4,0xffffff,0xffd9b8,0xf6efdc]],havana:['timber',[0xffffff,0xffedc9,0xe6eef0,0xffdcc2]],
  cartagena:['cloth',[0xffdf9e,0xffffff,0xf6c1a4,0xffeccf]],veracruz:['cloth',[0xffffff,0xf4e6cc,0xffe1c4,0xf2efe2]],salvador:['timber',[0xffffff,0xffe3cc,0xe3eef0,0xfff0c4]],
  aden:['salt',[0xffffff]],hormuz:['salt',[0xffffff]],goa:['timber',[0xffffff,0xfff4dd,0xffe2cf,0xf4efe0]],calicut:['cloth',[0xffffff]],
  malacca:['timber',[0xffffff]],bantam:['grain',[0xffffff]],ternate:['fish',[0xffffff]],quanzhou:['cloth',[0xffffff]],hirado:['timber',[0xffffff]],
  kholmogory:['timber',[0xffffff]],cairo:['grain',[0xffffff,0xf6e6c4,0xefdcb8,0xfff2d8]],masulipatam:['cloth',[0xffffff]],nanjing:['cloth',[0xffffff]],
  manila:['timber',[0xffffff]],acapulco:['cloth',[0xffffff,0xffe6c0,0xf4ead8,0xffd8b8]],callao:['fish',[0xffffff,0xf6e2c0,0xffeccf,0xe9e4d6]],
  ...Object.fromEntries(Object.entries(SHORES).map(([port,row])=>[port,row.slice(3,5)]))
},id=>SHORES[id].slice(3,5))

const F={bay:'fort'},C={head:'church'}
// What the landmarks of these ports are. Those with a name of their own have it in the catalog.
const KNOWN={constantinople:{},alexandria:{head:'mosque'},genoa:C,seville:C,lisbon:C,antwerp:C,london:C,danzig:C,capeverde:{...C,...F},elmina:{head:'council'},luanda:{head:'palace'},mozambique:{head:'chapel',...F},
  santodomingo:C,havana:{...C,...F},cartagena:{...C,...F},veracruz:{...C,...F},salvador:{...C,bay:'lighthouse'},aden:{head:'mosque',hill:'mountains'},hormuz:{head:'mosque',...F},goa:{...C,...F,corner:'belltower'},calicut:{head:'temple'},
  malacca:{head:'palace',...F},bantam:{head:'mosque',corner:'lighthouse'},ternate:{head:'mosque'},quanzhou:{},hirado:{},kholmogory:{head:'church'},cairo:{head:'mosque'},masulipatam:{head:'mosque',...F},nanjing:{hill:'walls'},manila:{head:'hall',bay:'stockade'},acapulco:{...C,...F},callao:{...C,...F}}
export const names=port=>port in SHORES?called(port):KNOWN[port]
