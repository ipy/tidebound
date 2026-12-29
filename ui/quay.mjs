// Solid things of the quay: carts, wagons with their horse, the market stall and the skiff. See docs/quay-life.md.
// k is a sculptor's kit. Things face +x unless they take a turn.
const WOOD=0x9a6a3c,DARK=0x5f4029,IRON=0x4a4039,SACK=0xe2cfa4
export const PALLET=.07,BED=.46
// Where the sacks of a pile lie, away from the hand that takes them: along, up. The last one is the top.
export const SLOTS=[[.44,0],[.22,0],[0,0],[.33,.15],[.11,.15],[.22,.3]]

// Rings from station to station, for bodies and limbs that bend. A station is [x,y,z,half height,half width].
function hose(k,stations,paint,n=9,shade=()=>1) {
  const rings=stations.map(([x,y,z,tall,wide],i)=>{
    const a=stations[Math.max(0,i-1)],b=stations[Math.min(stations.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,up=[-(b[1]-a[1])/l,(b[0]-a[0])/l]
    return Array.from({length:n},(_,j)=>{ const t=j/n*Math.PI*2,c=Math.cos(t)*tall; return [x+up[0]*c,y+up[1]*c,z+Math.sin(t)*wide] })
  })
  k.soft(()=>{
    for(let i=1;i<rings.length;i++) for(let j=0;j<n;j++) { const m=(j+1)%n,at=q=>shade(q[1]); const [a,b,c,d]=[rings[i-1][j],rings[i-1][m],rings[i][m],rings[i][j]]; k.quad(a,b,c,d,paint,[at(a),at(b),at(c),at(d)]) }
    for(const [r,flip] of [[rings[0],1],[rings.at(-1),0]]) { const mid=[0,1,2].map(q=>r.reduce((s,p)=>s+p[q],0)/n); for(let j=0;j<n;j++) { const m=(j+1)%n; flip?k.tri(mid,r[m],r[j],paint):k.tri(mid,r[j],r[m],paint) } }
  },75)
}
// A full sack: round in the middle, tied at one end. It lies along z.
export function sack(k,x,y,z,paint=SACK) {
  const rings=[[-.165,.05,.06],[-.08,.085,.112],[.06,.086,.114],[.165,.028,.03],[.2,.045,.05]],n=8
  const at=rings.map(([d,tall,wide],i)=>Array.from({length:n},(_,j)=>{ const t=j/n*Math.PI*2,w=1+.05*Math.sin(3*t+i); return [x+Math.cos(t)*wide*w,y+.075+Math.sin(t)*tall*(Math.sin(t)<0?.86:1)*w,z+d] }))
  k.as('rag',()=>k.soft(()=>{ for(let i=1;i<at.length;i++) for(let j=0;j<n;j++) { const m=(j+1)%n; k.quad(at[i-1][j],at[i-1][m],at[i][m],at[i][j],paint,i>2?.82:1) }
    const e=at[0]; for(let j=1;j<n-1;j++) k.tri(e[0],e[j+1],e[j],paint) },80))
}
// A spoked wheel standing along x.
function wheel(k,x,y,z,r,spokes=10) {
  const n=16,p=(i,q,d)=>{ const t=i/n*Math.PI*2; return [x+Math.cos(t)*q,y+Math.sin(t)*q,z+d] },w=.035
  k.as('wood',()=>k.soft(()=>{ for(let i=0;i<n;i++) { const a=r-.055
    k.quad(p(i,a,w),p(i,r,w),p(i+1,r,w),p(i+1,a,w),WOOD); k.quad(p(i+1,a,-w),p(i+1,r,-w),p(i,r,-w),p(i,a,-w),WOOD); k.quad(p(i,r,w),p(i,r,-w),p(i+1,r,-w),p(i+1,r,w),IRON); k.quad(p(i,a,-w),p(i,a,w),p(i+1,a,w),p(i+1,a,-w),DARK) } },30))
  for(let i=0;i<spokes;i++) { const t=i/spokes*Math.PI*2; k.pole([x,y,z],[x+Math.cos(t)*(r-.04),y+Math.sin(t)*(r-.04),z],.02,WOOD,.016,4) }
  k.pole([x,y,z-.07],[x,y,z+.09],.06,DARK,.045,8)
}
// Everything below may turn about its own middle.
export function turned(k,[ox,oy,oz],yaw) {
  const c=Math.cos(yaw),s=Math.sin(yaw),at=([x,y,z])=>[ox+x*c+z*s,oy+y,oz-x*s+z*c]
  const own={as:k.as,soft:k.soft,random:k.random,tri:(a,b,d,...r)=>k.tri(at(a),at(b),at(d),...r),quad:(a,b,d,e,...r)=>k.quad(at(a),at(b),at(d),at(e),...r),pole:(a,b,...r)=>k.pole(at(a),at(b),...r),
    post:(x,y,z,h,r,paint,top,n)=>k.pole(at([x,y,z]),at([x,y+h,z]),r,paint,top,n)}
  own.box=(x,y,z,w,h,d,paint)=>{ const q=(a,b,e)=>[x+a*w/2,y+b*h/2,z+e*d/2]
    own.quad(q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1),paint,1.05)
    for(const [a,b] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]]) own.quad(q(a[0],-1,a[1]),q(b[0],-1,b[1]),q(b[0],1,b[1]),q(a[0],1,a[1]),paint,[.86,.86,1,1]) }
  own.cask=(x,y,z,s=1)=>{ own.as('wood',()=>{ own.post(x,y,z,.22*s,.13*s,0xa9713c,.17*s,9); own.post(x,y+.22*s,z,.22*s,.17*s,0xa9713c,.13*s,9) }); for(const a of [.05,.2,.35]) own.post(x,y+a*s,z,.03*s,(a===.2?.176:.152)*s,IRON,(a===.2?.176:.152)*s,9) }
  return own
}
// A handcart, open at its -x end, where a hand stands. bare leaves the bed to the moving sacks.
export function cart(k,x,y,z,yaw=0,{load='bare'}={}) {
  const o=turned(k,[x,y,z],yaw)
  o.as('board',()=>{ o.box(.24,BED-.03,0,1.02,.05,.56,WOOD); for(const s of [-1,1]) { o.box(.3,BED+.1,s*.28,.9,.05,.03,WOOD); o.box(.3,BED+.2,s*.28,.9,.05,.03,WOOD); for(const u of [-.12,.3,.72]) o.box(u,BED+.1,s*.29,.04,.26,.04,DARK) } o.box(.75,BED+.12,0,.04,.24,.56,WOOD) })
  for(const s of [-1,1]) { wheel({...o},.24,.32,s*.36,.32); o.pole([.7,BED-.05,s*.2],[1.35,.16,s*.13],.032,DARK,.024,6) }
  o.pole([.24,.32,-.36],[.24,.32,.36],.035,DARK,.035,6); o.pole([1.12,.24,0],[1.12,0,0],.025,DARK,.025,5)
  if(load==='casks') { for(const [a,b,h] of [[.02,.13,0],[.02,-.14,0],[.4,.13,0],[.4,-.14,0]]) o.cask(a,BED+h,b,.72); o.cask(.21,BED+.3,0,.72) }
  if(load==='sacks') for(const [a,h] of SLOTS) sack(o,a+.02,BED+h,0)
}
export function pallet(k,x,y,z) { k.as('board',()=>{ for(let i=0;i<4;i++) k.box(x-.27+i*.18,y+PALLET-.015,z,.15,.03,.5,WOOD); for(const s of [-1,1]) k.box(x,y+.02,z+s*.18,.7,.04,.07,DARK) }) }

function horse(k,coat) {
  const mane=0x3a2418,leg=(x,z,back,step)=>{
    hose(k,back?[[x+.02,.78,z,.13,.075],[x-.02+step*.3,.6,z,.075,.055],[x-.07+step*.7,.41,z,.04,.036],[x-.03+step,.22,z,.028,.026],[x-.01+step,.1,z,.032,.03]]:[[x,.76,z,.1,.07],[x+step*.35,.56,z,.058,.048],[x+step*.7,.38,z,.038,.035],[x+step,.2,z,.026,.025],[x+.01+step,.1,z,.031,.03]],coat,7)
    k.pole([x+(back?-.01:.01)+step,.1,z],[x+.02+step,0,z],.034,0x2e211b,.048,8) }
  hose(k,[[-.55,.88,0,.05,.05],[-.5,.87,0,.15,.13],[-.36,.86,0,.2,.175],[-.12,.83,0,.195,.185],[.14,.83,0,.19,.175],[.34,.86,0,.195,.15],[.46,.9,0,.14,.11],[.52,.92,0,.05,.05]],coat,11,y=>.8+.3*Math.min(1,Math.max(0,(y-.62)/.4)))
  hose(k,[[.34,.92,0,.17,.1],[.5,1.1,0,.12,.075],[.61,1.26,0,.09,.06],[.67,1.36,0,.075,.055]],coat,9)
  hose(k,[[.62,1.4,0,.075,.055],[.71,1.37,0,.082,.062],[.82,1.28,0,.058,.047],[.91,1.19,0,.045,.04],[.945,1.16,0,.025,.03]],coat,9)
  for(const s of [-1,1]) { k.pole([.655,1.43,s*.035],[.65,1.53,s*.045],.026,coat,.004,5); k.pole([.76,1.375,s*.057],[.763,1.375,s*.064],.012,0x1c1411,.01,6) }
  k.soft(()=>{ for(let i=0;i<5;i++) { const a=[[.3,1.08],[.41,1.18],[.5,1.27],[.57,1.37],[.62,1.44],[.7,1.46]],[u,v]=a[i],[p,q]=a[i+1]; for(const s of [-1,1]) k.quad([u,v,0],[p,q,0],[p-.05,q-.17,s*.085],[u-.05,v-.17,s*.1],mane,[1.1,1.1,.8,.8]) } })
  hose(k,[[-.53,.98,0,.03,.03],[-.62,.9,0,.045,.04],[-.65,.68,0,.055,.05],[-.63,.45,0,.02,.02]],mane,7)
  leg(-.38,.09,true,.1); leg(-.4,-.09,true,-.08); leg(.33,.085,false,-.07); leg(.35,-.085,false,.11)
}
// A two-wheeled wagon and its horse. The driver stands at the horse's head.
export function wagon(k,x,y,z,yaw=0,{coat=0x8a5230,load='sacks'}={}) {
  const o=turned(k,[x,y,z],yaw)
  o.as('board',()=>{ o.box(-.75,.52,0,1.5,.06,.78,WOOD); for(const s of [-1,1]) { for(const h of [.14,.28]) o.box(-.75,.52+h,s*.39,1.5,.07,.035,WOOD); for(let i=0;i<4;i++) o.box(-1.42+i*.45,.68,s*.41,.05,.4,.05,DARK) } for(const e of [-1.49,-.01]) o.box(e,.68,0,.04,.3,.78,WOOD) })
  for(const s of [-1,1]) { wheel({...o},-.78,.42,s*.5,.42,10); o.pole([-.1,.52,s*.24],[1.45,.8,s*.2],.032,DARK,.026,6) }
  o.pole([-.78,.42,-.5],[-.78,.42,.5],.04,DARK,.04,6)
  if(load==='sacks') for(let i=0;i<11;i++) { const h=i<6?0:i<10?.15:.3,n=i<6?i:i<10?i-6:0; sack(o,-1.25+(i<6?n%3*.46:.23+n%2*.46)+(i>9?.23:0),.55+h,i>9?0:(n<(i<6?3:2)?-.18:.18)) }
  else for(let i=0;i<6;i++) o.cask(-1.25+i%3*.48,.55,i<3?-.18:.18,.95)
  const h=turned(k,[x+1.25*Math.cos(yaw),y,z-1.25*Math.sin(yaw)],yaw); h.as('wash',()=>horse(h,coat))
  // Collar, girth and reins.
  hose(h,[[.32,.95,0,.2,.13],[.36,1.0,0,.215,.142],[.4,1.02,0,.2,.128]],0x4a2f20,10); hose(h,[[.0,.83,0,.202,.188],[.06,.83,0,.202,.186]],0x4a2f20,11)
}
// Goods waiting beside the crane, about 1.8 wide and 1.2 deep around x and z. Each lies as it is shipped.
const SHIPPED={grain:['sack',0xe2cfa4],salt:['sack',0xf4f0e6],sugar:['sack',0xe9dcc4],pepper:['sack',0xa98a66],cloves:['sack',0xb08a5c],
  wine:['cask'],fish:['cask'],pitch:['cask',0x3a2c24],powder:['cask',0x9c5a3c],oil:['jar',0xb56a42],
  wool:['bale',0xefe6d2],cotton:['bale',0xf6f1e4],cloth:['bale',0xb5574a],silk:['bale',0xc9486a],hides:['bale',0xa9744a],furs:['bale',0x86583a],
  timber:['log',0x9a6f45],iron:['bar',0x5c6469],silver:['bar',0xc9d0d2],glass:['crate'],tools:['crate'],porcelain:['crate'],ivory:['crate'],wax:['crate']}
export function freight(s,good,x,y,z) {
  const [kind,paint]=SHIPPED[good]
  if(kind==='sack') for(let j=0,n=5;j<3;j++,n--) for(let i=0;i<n;i++) sack(s,x+(i-(n-1)/2)*.27,y+j*.15,z+.1+(i%2)*.05,paint)
  if(kind==='sack') for(let i=0;i<4;i++) sack(s,x-.42+i*.28,y,z-.38,paint)
  if(kind==='cask') for(let j=0;j<2;j++) for(let i=0;i<4;i++) { const a=x-.72+i*.48,b=z+.24-j*.52; if(paint) { s.as('wood',()=>s.post(a,y,b,.62,.2,paint,.2,9)); for(const u of [.08,.46]) s.post(a,y+u,b,.05,.215,0x2a221e,.215,9) } else s.barrel(a,y,b,1.08) }
  if(kind==='jar') for(let j=0;j<2;j++) for(let i=0;i<4;i++) s.jar(x-.7+i*.46+j*.16,y,z+.26-j*.48,1.02,i%3===1?0xc98a5c:paint)
  if(kind==='bale') { for(const [a,b,c] of [[-.45,0,.12],[.32,0,.16],[-.1,.38,.1],[.3,0,-.42],[-.5,0,-.42]]) s.bale(x+a,y+b,z+c,.72,.38,.48,paint) }
  if(kind==='log') for(let j=0,n=4;j<3;j++,n--) for(let i=0;i<n;i++) s.as('wood',()=>s.pole([x-.92,y+.14+j*.24,z+.36-i*.28-j*.14],[x+.92,y+.14+j*.24,z+.36-i*.28-j*.14],.145,i%2?paint:0xab7d50,.135,9))
  if(kind==='bar') { s.as('board',()=>{ for(const a of [-.5,0,.5]) s.box(x+a,y+.05,z,.12,.1,.9,DARK) }); for(let j=0,n=4;j<3;j++,n--) for(let i=0;i<n;i++) s.box(x,y+.16+j*.14,z+.33-i*.22-j*.11,1.25-j*.08,.12,.18,paint) }
  if(kind==='crate') for(const [a,b,c] of [[-.56,0,.1],[.06,0,.14],[.66,0,.08],[-.28,.56,.1],[.36,0,-.46]]) s.crate(x+a,y+b,z+c,.55)
}
// The stall stands open toward the quay. Fruit is heaped in sloping trays under a striped cloth.
export function stall(s,x,y,z,colors) {
  const w=2.1,d=.95,front=z+d/2,back=z-d/2
  for(const [a,b,h] of [[-w/2,front,1.66],[w/2,front,1.66],[-w/2,back,2.02],[w/2,back,2.02]]) s.post(x+a,y,b,h,.045,DARK,.04,7)
  s.awning(x,y+2.06,back-.06,w+.3,d+.36,.46,colors); s.pole([x-w/2,y+1.66,front],[x+w/2,y+1.66,front],.035,DARK,.035,6)
  s.as('board',()=>{ for(let i=0;i<4;i++) s.box(x-w/2+.27+i*.52,y+.3,front-.2,.5,.6,.06,i%2?0xa87443:0xb58350); s.box(x,y+.62,front-.34,w,.05,.5,WOOD) })
  const fruit=[[0xe3a92f,0xf0c04a],[0x7d3f63,0x935078],[0xc23b2c,0xd9543c],[0x7f9f3f,0x98b552]]
  fruit.forEach((tones,i)=>{ const u=x-w/2+.27+i*.52
    s.as('board',()=>{ s.box(u,y+.67,front-.12,.46,.09,.03,DARK); s.box(u,y+.72,front-.56,.46,.18,.03,DARK) })
    s.soft(()=>{ for(let r=0;r<3;r++) for(let c=0;c<4;c++) { const q=[u-.165+c*.11,y+.7+r*.045,front-.2-r*.13]; s.pole([q[0],q[1]-.05,q[2]],[q[0],q[1]+.035,q[2]],.062,tones[(r+c)%2],.035,5) } },80) })
  // Strings of onions and gourds along the back, baskets at the foot.
  for(let i=0;i<5;i++) for(let j=0;j<3;j++) s.pole([x-.8+i*.4,y+1.72-j*.13,back+.04],[x-.8+i*.4,y+1.6-j*.13,back+.04],.05,i%2?0xe9dcc0:0xd98a3a,.025,5)
  for(const [a,b,c] of [[-1.28,.3,0xc8503c],[1.3,.12,0xe3a92f]]) { s.as('mat',()=>s.post(x+a,y,front-b,.24,.15,0xc49a5c,.2,10)); s.as('leaf',()=>s.post(x+a,y+.22,front-b,.07,.18,c,.08,9)) }
}
// A rowing boat with nets, a jar and a catch. Its bottom is at y 0 and the water stands at .1.
export function skiff(k,x,y,z,yaw=0) {
  const o=turned(k,[x,y,z],yaw),st=[[-1.18,.17,.5,.12],[-1.02,.27,.46,.06],[-.75,.36,.42,.02],[-.4,.42,.385,0],[0,.44,.37,0],[.36,.41,.38,0],[.68,.34,.41,.02],[.93,.23,.46,.07],[1.11,.11,.52,.15],[1.2,.03,.57,.24]],n=6
  const rib=([a,half,top,keel],grow=0)=>Array.from({length:n*2+1},(_,j)=>{ const t=(j/n-1)*Math.PI/2,e=Math.abs(Math.sin(t)); return [a,keel+grow*1.6+(top-keel-grow*1.6)*e**2.6,Math.sign(t)*(half-grow)*e**.62] })
  const hull=st.map(r=>rib(r)),inner=st.map(r=>rib(r,Math.min(.03,r[1]*.4)))
  o.as('board',()=>o.soft(()=>{ for(let i=1;i<st.length;i++) for(let j=0;j<n*2;j++) { const outer=j<2||j>=n*2-2?0xb0493a:0xe6d6b0; o.quad(hull[i-1][j],hull[i][j],hull[i][j+1],hull[i-1][j+1],outer); o.quad(inner[i-1][j],inner[i-1][j+1],inner[i][j+1],inner[i][j],WOOD,.8) } 
    for(let j=0;j<n;j++) o.quad(hull[0][j],hull[0][j+1],hull[0][n*2-j-1],hull[0][n*2-j],0xe6d6b0) },60))
  for(let i=1;i<st.length;i++) for(const j of [0,n*2]) o.pole(hull[i-1][j],hull[i][j],.028,DARK,.028,5)
  o.pole(hull[0][0],hull[0][n*2],.03,DARK,.03,5)
  o.as('board',()=>{ o.box(-.35,.3,0,.2,.04,.78,WOOD); o.box(.45,.3,0,.18,.04,.76,WOOD) })
  o.pole([-.2,.42,.38],[.75,.12,1.05],.022,0xb58350,.022,6); o.pole([.75,.12,1.05],[1.05,.03,1.26],.02,0xb58350,.07,6)
  o.as('mat',()=>{ o.post(.72,.14,.1,.2,.15,0xc49a5c,.17,9); o.post(-.82,.12,0,.22,.2,0xb58f55,.23,10) })
  o.as('wash',()=>{ o.post(.72,.33,.1,.03,.15,0x9fb0b4,.12,9); for(const [a,b,h,g] of [[0,.08,.12,.15],[.12,.15,.12,.1],[.24,.07,.05,.09]]) o.post(.1,.12+a,-.2,h,b,0xc0673f,g,9) })
}
