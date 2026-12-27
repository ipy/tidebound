// Ships of the wider coasts, each family built the way its own yards built. Bow towards +x, water a little above y 0.
// Period-inspired inventions drawn from contemporary descriptions, not surveys of real vessels.
import {kit,unit} from './kit.mjs'
import {LAYER} from './skins.mjs'

const WOOD=0x653323,DARK=0x33211a,ROPE=0x3e2a21,GOLD=0xe6a744,PALE=0xefe1c0
// stations: [x, half beam, keel, rail]. sides: strake colors from the keel up. mast: [x, height, sail, width, foot rake].
export const SHAPES={
  tartane:{size:.6,form:'round',stations:[[-4,.5,.25,1.45],[-2.6,1,.05,1.2],[0,1.2,0,1.12],[2.4,.95,.05,1.25],[4.2,.05,.4,1.6]],sides:[0x4b281d,0xe8dcc0,0x3f6f8f,0x8a4a2a],masts:[[.5,5.6,'lateen',7.4]],jib:[6.1,1.9]},
  galley:{size:1.02,form:'round',stations:[[-5.6,.42,.5,1.6],[-4.2,.8,.12,1.12],[-1,.95,0,.98],[2.6,.86,.04,1],[5,.42,.25,1.12],[6.1,.04,.6,1.2]],sides:[0x4b281d,0x7a2c22,0xa93a2c,GOLD],masts:[[.8,6.2,'lateen',8.4],[3.9,4.4,'lateen',5]],oars:[20,-3.6,.36,2.9],poop:[-4.7,1.7,0xa8332b],ram:1.9,guns:1},
  greatgalley:{size:1.12,form:'round',stations:[[-5.2,.6,.5,2.1],[-3.8,1.12,.1,1.62],[-.6,1.28,0,1.42],[2.6,1.14,.04,1.46],[4.8,.6,.25,1.7],[5.9,.04,.6,1.95]],sides:[0x4b281d,0x8a5a33,0xd8b070,0x8f2f26,GOLD],masts:[[-2.7,5.3,'lateen',5.4],[.3,7.6,'lateen',9],[3.5,5.8,'lateen',6]],oars:[15,-2.9,.42,2.7],poop:[-4.4,2.1,0x2f5f86],ram:1.2,guns:1},
  karamursel:{size:.7,form:'round',stations:[[-4.2,.62,.35,2],[-2.8,1.08,.08,1.36],[0,1.24,0,1.14],[2.6,.98,.05,1.3],[4.3,.05,.45,2]],sides:[0x3c2a20,0x6a4a30,0x2f6a5a,0xd8a64a],masts:[[-1.6,4.6,'lateen',4.8],[1.2,6,'lateen',6.6]],jib:[5.9,2.4],cabin:[-3.2,1.5,.9]},
  caravel:{size:.84,form:'round',stations:[[-4.4,.7,.45,2.5],[-3,1.12,.1,1.9],[-.4,1.24,0,1.36],[2,1.12,.04,1.42],[3.6,.7,.2,1.75],[4.6,.04,.55,2.1]],sides:[0x2f211a,0x6f4326,0xb9803f,0x6f4326,GOLD],masts:[[-2.9,5.6,'lateen',4.6],[-.4,7.4,'lateen',7],[2.5,5.9,'lateen',5]],ports:4,cross:true},
  patache:{size:.72,form:'round',stations:[[-4.3,.6,.4,2.05],[-2.9,1,.1,1.5],[0,1.12,0,1.3],[2.6,.86,.06,1.45],[4.5,.04,.5,1.9]],sides:[0x2f211a,0xa8332b,0xd9a441,0x6f4326],masts:[[-2.8,5,'lateen',4],[-.4,7,'square',3.6],[2.3,5.8,'square',2.8]],jib:[6.2,2.5],ports:4},
  hulk:{size:1.16,form:'full',stations:[[-4,.9,.9,2.6],[-3,1.42,.15,2],[-.6,1.62,0,1.66],[1.8,1.5,.05,1.8],[3.3,.95,.35,2.3],[4.2,.2,1.1,2.9]],sides:[0x33241b,0x4f3826,0x6b4c30,0x86623c,0x5b3f2a],masts:[[-2.7,5,'lateen',3.6],[-.3,8,'square',5.4],[2.5,5.8,'square',3.2]],jib:[5.9,3.6],ports:3,cabin:[-3.1,2.3,1.5],clinker:true},
  hoy:{size:.58,form:'full',stations:[[-3.6,.7,.4,1.7],[-2.4,1.22,.06,1.36],[0,1.42,0,1.2],[2.2,1.2,.05,1.36],[3.7,.3,.4,1.9]],sides:[0x3a2a20,0x7c5a36,0x4f7a5a,0xe0c890],masts:[[1.2,6.2,'sprit',4.6]],jib:[5.2,2.1],leeboards:true,clinker:true},
  koch:{size:.62,form:'full',stations:[[-3.7,.4,.6,1.9],[-2.4,1.28,.06,1.4],[0,1.5,0,1.26],[2.2,1.26,.06,1.42],[3.8,.2,.7,2.1]],sides:[0x4a3626,0x7a5a3c,0x99744a,0xb08a5a],masts:[[.2,5.8,'square',3.8]],cabin:[-2.6,1.4,1],clinker:true},
  sambuk:{size:.7,form:'dhow',stations:[[-4,.56,.4,1.9],[-2.6,1.08,.06,1.42],[0,1.22,0,1.16],[2,.86,.12,1.3],[3.6,.36,.6,1.6],[4.9,.03,1.2,1.95]],sides:[0xe6dcc4,0x6b4a2e,0x84603a,0x2f7f86],masts:[[-2.2,4.2,'settee',4.4],[.7,5.9,'settee',7]]},
  mtepe:{size:.62,form:'dhow',stations:[[-4.4,.05,.9,2.2],[-3,.78,.1,1.36],[0,1.12,0,1.14],[2.6,.8,.1,1.36],[4.4,.05,1,2.5]],sides:[0x7a5a3a,0x927048,0xa8845a,0x6b4a2e],masts:[[.3,5.4,'mat',3.5]],prow:true,hut:[-1.9,1.2,1.5],sewn:true},
  kotia:{size:1.12,form:'dhow',stations:[[-4.5,.9,.6,3],[-3.2,1.4,.12,2.3],[-.6,1.5,0,1.62],[1.8,1.2,.1,1.72],[3.6,.55,.6,2.1],[5.1,.03,1.3,2.6]],sides:[0xe6dcc4,0x5a3b26,0x7a5432,0x96683a,0x7a2c22],masts:[[-2.6,5.6,'settee',5],[.6,8,'settee',8.4]],ports:3,cabin:[-3.5,2.6,1.7],jib:[6.6,3.2],carved:true},
  jong:{size:1.36,form:'full',stations:[[-4.7,.5,1,3.1],[-3.4,1.4,.2,2.5],[-.6,1.66,0,2.05],[2,1.52,.06,2.15],[3.8,.95,.5,2.7],[4.9,.3,1.2,3.2]],sides:[0x3a2a1e,0x5a4028,0x745434,0x8a663e,0x5a4028],masts:[[-3.4,5.6,'tanja',2.8],[-1.2,7.6,'tanja',4],[1.2,8,'tanja',4.2],[3.3,6,'tanja',3]],spar:[6.8,4.4],cabin:[-3.3,2.7,1.9],rudders:true,rail:0xa9824c},
  lancaran:{size:.86,form:'dhow',stations:[[-5,.24,.8,2.2],[-3.4,.84,.12,1.28],[0,1,0,1.04],[3.2,.8,.12,1.26],[5.2,.1,.9,2.4]],sides:[0x3a2a1e,0x7a2c22,0xb8413a,GOLD],masts:[[-1.6,5,'tanja',3],[1.4,6,'tanja',3.6]],oars:[14,-2.9,.42,2.4],rudders:true,hut:[-3.4,1.4,1.1],prow:true},
  korakora:{size:.76,form:'dhow',stations:[[-4.6,.05,1.2,3.4],[-3.2,.5,.2,1.4],[0,.68,0,.96],[3.2,.5,.2,1.4],[4.6,.05,1.2,3.4]],sides:[0x3a2a1e,0x6b4a2e,0xb8413a,PALE],masts:[[.2,5,'tanja',3.4]],outriggers:true,oars:[14,-2.7,.4,3],plumes:true},
  fuchuan:{size:1.2,form:'junk',stations:[[-4.7,1.1,1.2,3.7],[-3.3,1.42,.3,2.7],[-.6,1.56,0,1.86],[2,1.4,.12,2],[3.7,1,.6,2.7],[4.5,.74,1.2,3.2]],sides:[0xe8e0cc,0x5a3524,0x744630,0x8e5636,0x4a6f5c],masts:[[-3.6,5,'lug',2.4],[-.2,8.4,'lug',4.4],[2.9,6.4,'lug',3.2]],cabin:[-3.5,2.9,2.2],eyes:true,ports:4},
  shachuan:{size:.94,form:'junk',stations:[[-4.6,1.1,.5,2],[-3.2,1.36,.12,1.5],[0,1.46,0,1.2],[2.8,1.3,.12,1.44],[4.3,1,.5,1.9]],sides:[0x4a3626,0x7a5a3c,0x96724a,0xb08a5a],masts:[[-3.7,3.8,'lug',1.7],[-1.7,5.6,'lug',2.5],[.6,7.2,'lug',3.4],[2.7,5.4,'lug',2.4],[3.9,4,'lug',1.7]],hut:[-2.9,1.8,2],eyes:true,leeboards:true},
  sekibune:{size:.84,form:'junk',stations:[[-4,.8,.4,1.3],[-2.6,1.02,.06,1.05],[0,1.08,0,.98],[2.8,.72,.1,1.05],[4.9,.06,.9,1.7]],sides:[0x4a3626,0x8a663e,0xa8804e],masts:[[.6,5.4,'hanten',3.2]],oars:[16,-3,.36,2.2],house:[-.6,6,.95,1],crest:true},
  atakebune:{size:1.14,form:'junk',stations:[[-4.4,1.3,.4,1.4],[-3,1.5,.05,1.2],[0,1.56,0,1.1],[2.8,1.4,.08,1.2],[4.2,1.1,.4,1.5]],sides:[0x3a2a1e,0x5a4028,0x745434],masts:[],oars:[18,-3.5,.38,2.5],house:[-.1,8,1.9,1.55],keep:true},
  panokseon:{size:1.08,form:'junk',stations:[[-4.3,1.3,.5,1.7],[-3,1.44,.06,1.3],[0,1.5,0,1.2],[2.8,1.36,.08,1.3],[4.1,1.2,.5,1.7]],sides:[0x5a4028,0x8a663e,0xa8804e],masts:[[-1.5,6.8,'lug',3],[2.3,6.2,'lug',2.7]],oars:[9,-3,.7,2.3],house:[0,7.4,1.25,1.5],pavilion:true,ports:5},
  balsa:{size:.62,form:'raft',masts:[[.6,5.4,'mat',3.8]],hut:[-1.6,.62,2.1]}
}
// How a cross section swells between keel and rail, by family: shares of height and of beam.
const SECTIONS={
  round:[[0,.45],[.25,.78],[.5,.95],[.75,1.02],[1,.97]],full:[[0,.62],[.2,.9],[.45,1.03],[.75,1.04],[1,.94]],
  dhow:[[0,.14],[.3,.62],[.6,.92],[.85,1],[1,1.02]],junk:[[0,.8],[.2,.92],[.5,.99],[.8,1.03],[1,1.06]]
}
const lerp=(a,b,t)=>a+(b-a)*t,less=(a,b)=>a.map((v,i)=>v-b[i])
// Rail height and half beam at any point of the length.
function rail(plan,x) {
  if(!plan.stations) return [.62,1.2]
  const s=plan.stations,i=Math.max(1,s.findIndex(p=>p[0]>=x)),a=s[i-1],b=s[i]??a,t=Math.max(0,Math.min(1,(x-a[0])/((b[0]-a[0])||1)))
  return [lerp(a[3],b[3],t),lerp(a[1],b[1],t)]
}
// Finer steps between the stations keep every line of a hull a curve.
export function fair(stations,steps=4) {
  const fine=[]
  stations.forEach((b,i)=>{ if(!i) return fine.push(b); const a=stations[i-1],p=stations[i-2]??a,n=stations[i+1]??b
    for(let k=1;k<=steps;k++) { const t=k/steps; fine.push(a.map((v,m)=>{ if(!m) return lerp(v,b[0],t); const da=(b[m]-p[m])/2,db=(n[m]-v)/2; return (2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*da*.6+(-2*t**3+3*t*t)*b[m]+(t**3-t*t)*db*.6 })) } })
  return fine
}
// Canvas rolled on its yard and tied down every so often.
export function furl(k,a,b,r,color,ties=5) {
  const at=t=>a.map((v,i)=>lerp(v,b[i],t)-(i===1?r*.55:0))
  k.soft(()=>{ for(let i=0;i<ties;i++) { const p=at(i/ties),m=at((i+.5)/ties),q=at((i+1)/ties),big=r*(1+.18*Math.sin(i*2.3)); k.pole(p,m,r*.5,color,big,8); k.pole(m,q,big,color,r*.5,8) } },70)
  for(let i=1;i<ties;i++) { const p=at(i/ties-.012),q=at(i/ties+.012); k.pole(p,q,r*.62,ROPE,r*.62,7) }
}
// Sewn canvas over any curved sheet. at(u,v) runs across the cloths and down from the yard, both from 0 to 1.
// Each cloth fills a little by itself, so the seams lie in shade. reefs are rows of short lines, from the yard down.
export function canvas(k,at,colors,{cloths=8,rows=6,reefs=[],hem=true}={}) {
  const pi=Math.PI,puff=(u,v)=>{ const x=u*cloths,seam=Math.abs(x-Math.round(x))*2; return 1.2*(.84+.16*Math.sin(pi*Math.min(1,v*.9+.08)))*(.86+.16*seam) }
  k.soft(()=>{ for(let i=0;i<cloths*2;i++) for(let j=0;j<rows;j++) {
    const [u,w,v,z]=[i/cloths/2,(i+1)/cloths/2,j/rows,(j+1)/rows],on=(a,b)=>[a*.22+.07,b*.2+.1]
    k.quad(at(u,v),at(w,v),at(w,z),at(u,z),colors[(i>>1)%colors.length],[puff(u,v),puff(w,v),puff(w,z),puff(u,z)],[on(u,v),on(w,v),on(w,z),on(u,z),LAYER.wash])
  } },75)
  for(const v of reefs) for(let i=1;i<cloths;i++) { const p=at(i/cloths,v),q=at(i/cloths,v+.055); k.pole(p,q,.013,0x7a5a3c,.01,3) }
  if(hem) for(const [a,b] of [[[0,0],[0,1]],[[1,0],[1,1]],[[0,1],[1,1]]]) for(let i=0;i<rows;i++) { const f=t=>at(lerp(a[0],b[0],t),lerp(a[1],b[1],t)); k.pole(f(i/rows),f((i+1)/rows),.017,0xa98552,.017,3) }
}
// A three-cornered sail with a belly. Its cloths run from luff to leech.
export function jib(k,a,b,c,color,belly,cloths=6) {
  canvas(k,(v,u)=>[0,1,2].map(m=>lerp(lerp(b[m],a[m],v),lerp(b[m],c[m],v),u)+(m===2?belly*Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,v*.85+.05)):0)),color,{cloths,rows:5})
}
// How far the deck lies under the rail. Rowed and boarded hulls are nearly flush.
const sunk=plan=>plan.oars||plan.house||plan.form==='raft'?.2:.42
function hull(k,plan) {
  const {quad,tri,pole,box,as}=k,section=SECTIONS[plan.form],{stations,sides}=plan,last=section.length-1
  // The stem rakes forward and the sternpost aft, by family.
  const [head,tail]={round:[1,.35],full:[.55,.25],dhow:[1.3,.8],junk:[.7,.5]}[plan.form],bow=stations.at(-1)[0],heel=stations[0][0]
  const rake=(x,up)=>x-(1-up)**1.3*(head*Math.max(0,1-(bow-x)/2)**2-tail*Math.max(0,1-(x-heel)/1.6)**2)
  const at=(s,j,side)=>[rake(s[0],section[j][0]),s[2]+(s[3]-s[2])*section[j][0],s[1]*section[j][1]*side]
  const paint=j=>sides[Math.min(sides.length-1,Math.floor(j*sides.length/last))]
  const fine=fair(stations),tone=j=>.68+.34*Math.min(1,j/last*1.25)
  for(let i=1;i<fine.length;i++) {
    const a=fine[i-1],b=fine[i]
    for(const side of [-1,1]) {
      as('plank',()=>{ for(let j=0;j<last;j++) quad(at(a,j,side),at(b,j,side),at(b,j+1,side),at(a,j+1,side),paint(j),[tone(j),tone(j),tone(j+1),tone(j+1)]) })
      // The bulwark seen from inside, and the wales that take the blows of a quay.
      const inner=(s,y)=>[s[0],y,s[1]*.9*side],[p,q]=[a[3]-sunk(plan),b[3]-sunk(plan)]
      if(sunk(plan)>.3) as('plank',()=>quad(inner(b,q),inner(a,p),inner(a,a[3]),inner(b,b[3]),0x8a5a38,[.62,.62,.95,.95]))
      if(!plan.clinker&&!plan.sewn) for(const j of [last-1,last-2]) if(j>0) pole(at(a,j,side),at(b,j,side),.032,0x3f261b,.032,5)
      if(i%3===1&&sunk(plan)>.3) pole([a[0],p,a[1]*.88*side],[a[0],a[3],a[1]*.88*side],.03,0x6b3d26,.03,5)
      pole(at(a,last,side),at(b,last,side),.06,plan.rail??sides.at(-1),.06,5)
      if(plan.clinker) for(let j=1;j<last;j++) pole(at(a,j,side),at(b,j,side),.03,DARK,.03,4)
      if(plan.sewn) for(let j=1;j<last;j++) { const p=at(a,j,side); pole([p[0],p[1]-.09,p[2]*1.02],[p[0]+.12,p[1]+.09,p[2]*1.02],.022,PALE,.022,4) }
    }
    const deck=s=>[-1,1].map(side=>[s[0],s[3]-sunk(plan),s[1]*.93*side])
    const [p,q]=deck(a),[r,s]=deck(b)
    as('plank',()=>quad(p,q,s,r,0xc08a50,1,[p,q,s,r].map(v=>[v[0]/1.6,v[2]/1.6])))
  }
  // The stem, and for a junk's bow the painted eye, laid flat on the planks.
  if(plan.form!=='junk'&&!plan.sewn) for(let j=0;j<last;j++) pole(at(fine.at(-1),j,0),at(fine.at(-1),j+1,0),.06,0x43241b,.06,6)
  if(plan.eyes) for(const side of [-1,1]) {
    const x=stations.at(-2)[0]+.3,n=Math.max(1,fine.findIndex(f=>f[0]>=x)),o=at(fine[n],2,side),u=unit(less(at(fine[n],3,side),o)),v=unit(less(at(fine[n-1],2,side),o)),c=o.map((q,m)=>q+u[m]*.12)
    const out=unit([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]),d=Math.sign(out[2])===side?1:-1
    for(const [size,paint,lift] of [[.27,0x2a1c16,.012],[.23,0xf2ead6,.018],[.12,0x1d1a18,.026],[.04,0xf2ead6,.034]]) { const disc=i=>c.map((q,m)=>q+out[m]*d*lift+(u[m]*Math.sin(i*Math.PI/8)*.8+v[m]*Math.cos(i*Math.PI/8))*size); for(let i=0;i<16;i++) k.tri(...(d*side>0?[disc(i),disc(i+1)]:[disc(i+1),disc(i)]),c.map((q,m)=>q+out[m]*d*lift),paint) }
  }
  // Flat ends for transoms. Sharp ends have no width to close.
  for(const s of [fine[0],fine.at(-1)]) if(s[1]>.15) as('plank',()=>{ for(let j=0;j<last;j++) quad(at(s,j,-1),at(s,j,1),at(s,j+1,1),at(s,j+1,-1),paint(j)) })
  if(plan.clinker||plan.form==='round') { const s=stations[0]; box(s[0]-.12,(s[2]+s[3])/2-.2,0,.12,(s[3]-s[2])*.9,.14,DARK) }
}
function raft({pole,box,as,post}) {
  // Nine balsa trunks, the longest in the middle, lashed under a cane deck.
  for(let i=-4;i<=4;i++) { const l=4.6-Math.abs(i)*.42; pole([-3.6+Math.abs(i)*.08,.3,i*.46],[l,.3,i*.46],.25,[0xc8a878,0xb8956a,0xd4b688][Math.abs(i)%3],.22,8) }
  for(const x of [-2.8,-1.2,.6,2.4]) pole([x,.56,-2],[x,.56,2],.08,ROPE,.08,5)
  as('thatch',()=>box(-.5,.66,0,5,.08,3.4,0xc9a45c))
  // Centreboards let down between the logs steer and hold her to windward.
  for(const [x,z] of [[-3.1,.5],[-3.1,-.6],[3,.45],[3,-.5]]) box(x,.75,z,.5,1.5,.06,0x8a5a34)
  for(const x of [1.5,2]) for(const z of [-1.1,1]) { post(x,.7,z,.55,.26,0xb0673f,.2,8); post(x,1.25,z,.08,.14,DARK,.16,8) }
}
function oars({pole,box},plan) {
  const [n,from,step,long]=plan.oars
  for(const side of [-1,1]) for(let i=0;i<n;i++) {
    const x=from+i*step,[y,b]=rail(plan,x),z=(b+(plan.house?.12:.05))*side,top=y-(plan.house?.12:.02)
    pole([x,top,z],[x-.45,.08,z+side*long*.72],.024,0xa7763f,.02,4); box(x-.48,.07,z+side*long*.77,.17,.03,.36,0xb98a50)
  }
  // The outrigger frame that carries the thole pins.
  if(!plan.house&&!plan.outriggers) for(const side of [-1,1]) { const e=from+(n-1)*step,[a,b]=rail(plan,from),[c,d]=rail(plan,e); pole([from-.2,a,(b+.24)*side],[e+.2,c,(d+.24)*side],.05,0xa8332b,.05,5) }
}
function roof(k,x,y,w,d,h,color,cover='tile') {
  const a=[x-w/2,y,d/2],b=[x+w/2,y,d/2],c=[x+w/2,y,-d/2],e=[x-w/2,y,-d/2],p=[x-w/2+.1,y+h,0],q=[x+w/2-.1,y+h,0]
  k.as(cover,()=>{ k.quad(a,b,q,p,color); k.quad(c,e,p,q,color) }); k.tri(b,c,q,color,.8); k.tri(e,a,p,color,.8)
}
export function shape(id,pennant) {
  const plan=SHAPES[id],k=kit(),{box,pole,post,quad,tri,as}=k
  if(plan.form==='raft') raft(k)
  else k.soft(()=>hull(k,plan),42)
  const ends=plan.stations&&[plan.stations[0],plan.stations.at(-1)]
  if(plan.oars) oars(k,plan)
  if(plan.ports) for(const side of [-1,1]) for(let i=0;i<plan.ports;i++) {
    const x=-2.3+i*4.4/Math.max(1,plan.ports-1),[y,b]=rail(plan,x); box(x,plan.house?y+.35:y-.42,side*(b+(plan.house?.1:.01)),.26,.2,.12,0x1f1917)
    if(!plan.house) box(x,y-.27,side*(b+.05),.3,.05,.14,GOLD)
  }
  if(plan.cabin) {
    const [x,y,h]=plan.cabin,[,b]=rail(plan,x),w=1.9
    const base=y-sunk(plan),top=y+h*.64
    as('plank',()=>box(x,(base+top)/2,0,w,top-base,b*1.7,0x8a5636))
    for(const s of [-1,1]) for(const u of [-1,1]) box(x+u*w/2,(base+top)/2,s*b*.85,.09,top-base,.09,0x4a2c1c)
    const f=x+w/2+.012,door=(z,wide,lo,hi,n)=>k.part(n,[f,lo,z+wide/2],[f,lo,z-wide/2],[f,hi,z-wide/2],[f,hi,z+wide/2])
    door(-b*.3,.34,base+.02,Math.min(top-.1,base+.85),'oak'); if(top-base>.8) door(b*.32,.3,top-.5,top-.16,'leaded')
    for(const u of [-.45,.35]) k.part('leaded',[x+u-.14,top-.62,b*.862],[x+u+.14,top-.62,b*.862],[x+u+.14,top-.3,b*.862],[x+u-.14,top-.3,b*.862])
    for(let i=0;i<3;i++) box(x-w/2-.03,y+h*.32,(i-1)*b*.5,.06,.26,.24,0x21373d)
    if(plan.form==='junk') roof(k,x,y+h*.62,w+.6,b*2.1,.55,0x4d5a5c)
    else if(plan.rail) roof(k,x,y+h*.62,w+.4,b*2,.6,0xb08a4c,'thatch')
    else { box(x,y+h*.66,0,w+.2,.08,b*1.85,GOLD); for(const s of [-1,1]) for(let i=0;i<5;i++) post(x-w/2+i*w/4,y+h*.68,s*b*.86,.26,.03,GOLD,.03,4) }
  }
  if(plan.carved) for(let i=0;i<5;i++) box(ends[0][0]-.06,2.4+(i%2)*.18,(i-2)*.32,.08,.3,.2,i%2?GOLD:0x2f7f86)
  if(plan.poop) {
    // The striped awning over a galley's officers.
    const [x,y,c]=plan.poop,[,b]=rail(plan,x),n=7
    for(let i=0;i<n;i++) for(const s of [-1,1]) { const u=x-.95+i*.28; quad([u,y+.5,s*b*1.25],[u+.28,y+.5,s*b*1.25],[u+.28,y+1.15,0],[u,y+1.15,0],i%2?c:PALE) }
    for(const s of [-1,1]) for(const u of [-.9,.95]) post(x+u,y-.35,s*b*1.2,.9,.045,GOLD,.045,5)
    post(x-1.05,y+1.1,0,.55,.05,GOLD); post(x-1.05,y+1.6,0,.3,.13,0xffd881,.1,8)
  }
  if(plan.ram) { const e=ends[1]; pole([e[0]-.3,e[3]-.15,0],[e[0]+plan.ram,e[3]-.05,0],.13,WOOD,.05,6); box(e[0]-.9,e[3]+.2,0,1.3,.14,1.1,WOOD); if(plan.guns) for(const z of [-.3,0,.3]) pole([e[0]-1.3,e[3]+.42,z],[e[0]+.1,e[3]+.44,z],.085,0x4a4640,.06,7) }
  if(plan.prow) for(const e of ends) { const d=Math.sign(e[0]); pole([e[0]-d*.1,e[3]-.3,0],[e[0]+d*.55,e[3]+.95,0],.1,plan.sides.at(-1),.05,6); if(plan.sewn) { for(let i=0;i<3;i++) box(e[0]+d*(.05+i*.12),e[3]+.05+i*.24,0,.16,.09,.24,0xb8413a) } }
  if(plan.hut) { const [x,y,l]=plan.hut,b=plan.stations?rail(plan,x)[1]:1.2; for(const s of [-1,1]) for(const u of [-l/2,l/2]) post(x+u,y-.3,s*b*.7,1.1,.05,WOOD,.05,5); as('thatch',()=>box(x,y+.3,0,l,.7,b*1.35,0xb8935a)); roof(k,x,y+.72,l+.4,b*1.9,.6,0xc9a45c,'thatch') }
  // What lies on a working deck: a hatch with its grating, casks, coils of rope and a windlass at the bow.
  if(plan.stations&&!plan.oars&&!plan.house) {
    const xs=plan.masts.map(m=>m[0]).sort((a,b)=>a-b),back=plan.cabin?plan.cabin[0]+1:plan.hut?plan.hut[0]+plan.hut[2]/2:-2.4,stops=[back,...xs.filter(x=>x>back+.3),plan.stations.at(-2)[0]]
    const gaps=stops.slice(1).map((b,i)=>[b-stops[i],(b+stops[i])/2]).sort((a,b)=>b[0]-a[0]),floor=x=>rail(plan,x)[0]-sunk(plan)
    const [wide,x]=gaps[0],y=floor(x),l=Math.min(1.3,wide*.55),b=rail(plan,x)[1]
    as('plank',()=>box(x,y+.09,0,l,.18,b*.8,0x6b3d26))
    for(let i=0;i<6;i++) box(x-l/2+(i+.5)*l/6,y+.2,0,.055,.04,b*.72,0xb0895a); for(let i=0;i<4;i++) box(x,y+.205,(i-1.5)*b*.18,l*.94,.04,.05,0x94703f)
    const coil=(x,z,r)=>k.soft(()=>{ for(let i=0;i<3;i++) post(x,floor(x)+i*.045,z,.045,r-i*.012,[0xc9a870,0xb08c58,0xc2a067][i],r-i*.012,12) })
    if(gaps[1]) { const [,u]=gaps[1],w=rail(plan,u)[1]; coil(u,w*.5,.16); for(const [v,z] of [[0,-.5],[.3,-.62],[-.28,-.6]]) { const g=floor(u+v),t=[u+v,z*w]; as('wood',()=>k.soft(()=>{ post(t[0],g,t[1],.2,.12,0xa9713c,.155,10); post(t[0],g+.2,t[1],.2,.155,0xa9713c,.12,10) })); for(const h of [.06,.3]) post(t[0],g+h,t[1],.035,.147,0x4a3a2e,.147,10) } }
    coil(x-l/2-.3,-b*.55,.15)
    const e=plan.stations.at(-2),u=e[0]-.15,g=floor(u),z=e[1]*.55
    if(z>.3) { for(const s of [-1,1]) box(u,g+.17,s*z,.16,.34,.1,0x5a3524); k.pole([u,g+.24,-z],[u,g+.24,z],.085,0x8a5a34,.085,10) }
  }
  if(plan.leeboards) for(const s of [-1,1]) { const [y,b]=rail(plan,.4); quad([-.4,y-.1,s*(b+.09)],[.9,y-.1,s*(b+.09)],[.6,y-1.15,s*(b+.16)],[-.9,y-1.05,s*(b+.16)],0x7a5432) }
  if(plan.rudders) for(const s of [-1,1]) { const x=ends[0][0]+1.3,[y,b]=rail(plan,x); pole([x,y+.5,s*(b+.12)],[x-.5,.1,s*(b+.22)],.06,WOOD,.05,5); box(x-.5,.35,s*(b+.24),.5,.9,.06,WOOD) }
  if(plan.outriggers) for(const s of [-1,1]) {
    for(const x of [-1.9,0,1.9]) pole([x,1.12,0],[x,.5,s*2.9],.05,0xa7763f,.045,5)
    for(const z of [2.2,2.9]) pole([-3,.42-(z>2.5?.08:-.1),s*z],[3,.42-(z>2.5?.08:-.1),s*z],.085,0xc9a45c,.07,6)
  }
  if(plan.plumes) for(const e of ends) for(let i=0;i<3;i++) { const d=Math.sign(e[0]); tri([e[0]+d*.1,e[3]-.1,0],[e[0]+d*(.5+i*.2),e[3]+.5-i*.2,.06],[e[0]+d*(.2+i*.25),e[3]+.6-i*.25,-.06],[0xb8413a,PALE,0x2f6a5a][i]) }
  if(plan.house) {
    // The boarded gallery of an eastern warship: loopholes all round, a fighting deck above.
    const [x,l,h,b]=plan.house,y=rail(plan,x)[0]-.05,c=plan.pavilion?0x8a5a34:0x6b4a2e
    as('plank',()=>box(x,y+h/2,0,l,h,b*2,c)); as('plank',()=>box(x,y+h+.04,0,l+.2,.08,b*2+.24,0xb08a5a))
    for(const s of [-1,1]) { for(let i=0;i<Math.floor(l/.62);i++) { const u=x-l/2+.4+i*.62; box(u,y+h*.6,s*(b+.02),.18,.22,.04,0x1f1917); box(u+.3,y+h/2,s*(b+.02),.05,h,.05,DARK) }
      as('plank',()=>box(x,y+h+.28,s*(b+.04),l,.44,.07,plan.pavilion?0xa8332b:0x8a663e)); if(plan.pavilion) for(let i=0;i<8;i++) box(x-l/2+.5+i*l/8,y+h+.3,s*(b+.1),.42,.36,.03,[0xe6a744,0x2f6a5a,0xefe1c0][i%3]) }
    const top=y+h+.08
    if(plan.keep) { for(const [w,d,e,u] of [[3.2,2,1.1,0],[2.1,1.4,.9,1.45]]) { box(x-.4,top+u+e/2,0,w,e,d,PALE); for(const s of [-1,1]) for(let i=0;i<4;i++) box(x-.4-w/2+(i+.5)*w/4,top+u+e*.55,s*(d/2+.02),.2,.3,.04,DARK); roof(k,x-.4,top+u+e,w+.8,d+.8,.5,0x4d5a5c) } }
    if(plan.pavilion) { for(const s of [-1,1]) for(const u of [-.8,.8]) post(x-.2+u,top,s*.7,1.5,.07,0xa8332b,.07,6); box(x-.2,top+.5,0,1.7,.1,1.5,0xb08a5a); roof(k,x-.2,top+1.5,2.7,2.5,.75,0x4d5a5c) }
    if(plan.crest) for(let i=0;i<5;i++) quad([x-l/2+.5+i*1.1,top+1.05,b+.12],[x-l/2+1.4+i*1.1,top+1.05,b+.12],[x-l/2+1.4+i*1.1,top-.1,b+.14],[x-l/2+.5+i*1.1,top-.1,b+.14],i%2?0x33435f:PALE)
  }
  if(plan.spar||plan.jib) { const [x,y]=plan.spar??plan.jib,e=ends[1]; pole([e[0]-1,e[3]-.1,0],[x,y,0],.08,WOOD,.04,6) }
  for(const [x,h] of plan.masts) {
    const foot=rail(plan,x)[0]-sunk(plan)
    k.soft(()=>post(x,foot,0,h-foot,plan.form==='junk'?.14:.11,0x74492c,.055,10)); post(x,foot,0,.12,.19,0x4a2c1c,.16,10); for(let i=1;i<4;i++) post(x,foot+(h-foot)*i/4,0,.07,.105,ROPE,.1,10)
    const b=rail(plan,x)[1]
    for(const s of [-1,1]) for(const u of [-.5,-.08,.35]) { pole([x+u,rail(plan,x)[0],s*b],[x,h-.5,0],.013,ROPE,.013,4); k.post(x+u,rail(plan,x)[0]-.02,s*b,.1,.035,0x3f261b,.035,6) }
  }
  const [mx,mh]=plan.masts.length?plan.masts.reduce((a,b)=>b[1]>a[1]?b:a):[-2.9,5.9]
  if(!plan.masts.length) post(-2.9,2.9,0,3,.06,WOOD,.05,6)
  quad([mx,mh+.05,0],[mx-1.04,mh+.22,.2],[mx-1.04,mh-.22,.2],[mx,mh-.4,0],pennant); tri([mx-1.04,mh+.22,.2],[mx-2.2,mh-.05,.05],[mx-1.04,mh-.22,.2],pennant)
  return k.finish('ship')
}

const CLOTH=[0xfdf2dc,0xf9ead0],TAN=[0xb0623a,0xba6c42,0xa85c36],MAT=[0xd2ab66,0xc49c58]
// set: 0 furled on the yard, 1 reefed, 2 full.
export function suit(id,set) {
  const plan=SHAPES[id],k=kit(),{pole,quad,tri}=k,part=[.12,.58,1][set],belly=[.05,.4,.62][set]
  // A sheet of cloth between four corners, filled by the wind towards +z.
  const sheet=(a,b,c,d,colors,{n=6,m=4,bulge=belly}={})=>{
    const point=(u,v)=>[0,1,2].map(i=>lerp(lerp(a[i],b[i],u),lerp(d[i],c[i],u),v)+(i===2?bulge*Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,v*.8+.15)):0))
    canvas(k,point,colors,{cloths:n,rows:m,hem:bulge>0})
    return point
  }
  k.soft(()=>{ for(const [x,h,kind,w] of plan.masts) {
    const foot=rail(plan,x)[0]+.35
    if(kind==='lateen'||kind==='settee') {
      // The yard hangs from the masthead, low forward and high aft.
      const lo=[x+w*.42,foot+.25,.12],hi=[x-w*.5,h+w*.13,.12],clew=[x-w*.42,foot+.2,.3],tack=kind==='settee'?[lo[0]-.15,foot-.02,.12]:lo
      pole(lo,hi,.07,WOOD,.04,6)
      if(!set) { furl(k,lo,hi,.15,0xe9d6a8,8); continue }
      const cut=1-part,top=[0,1,2].map(i=>lerp(hi[i],lo[i],cut*.55))
      canvas(k,(t,v)=>[0,1,2].map(m=>lerp(lerp(lo[m],top[m],t),lerp(tack[m],clew[m],t),v)+(m===2?belly*(v*Math.sin(Math.PI*t)+.8*Math.sin(Math.PI*v)*Math.sin(Math.PI*Math.min(1,t+.12))):0)),CLOTH,{cloths:Math.round(5+w*.6),rows:6,reefs:[.16]})
    } else if(kind==='square'||kind==='mat'||kind==='hanten') {
      const colors=kind==='mat'?MAT:kind==='hanten'?[0xf4ecd8,0xf4ecd8,0x33435f]:CLOTH,top=h-.7,low=top-(top-foot)*part
      pole([x+.12,top,-w/2],[x+.12,top,w/2],.06,WOOD,.06,6)
      if(!set) { furl(k,[x+.12,top,-w*.46],[x+.12,top,w*.46],.17,colors[0],6); continue }
      const p=(u,v)=>[x+.14+belly*Math.sin(Math.PI*(v*.8+.1))*(1.1),lerp(top,low,v),(u-.5)*w*(1+.08*v)]
      canvas(k,p,colors,{cloths:9,reefs:kind==='square'?[.18,.36]:[]})
      if(kind==='mat') pole(p(0,1),p(1,1),.045,WOOD,.045,5)
    } else if(kind==='lug') {
      // Battened matting: the leading edge stands a fifth before the mast, and the leech rises aft.
      const rows=Math.max(1,Math.round(7*part)),step=(h-.4-foot)/7
      const at=(t,v)=>{ const j=v*rows,fore=x+w*.22,aft=x-w*(.62+.2*Math.min(1,j/4)); return [lerp(fore,aft,t),h-.4-j*step+(1-j/8)*w*.2*t,.14+belly*(.45*Math.sin(Math.PI*t)+.2*Math.abs(Math.sin(Math.PI*j)))] }
      if(set) canvas(k,at,[0xb9835a,0xb17a50],{cloths:Math.round(3+w),rows:rows*2})
      for(let j=0;j<=rows;j++) for(let i=0;i<4;i++) { const f=t=>{ const p=at(t,j/rows); return [p[0],p[1]-(set?0:j*(.13-step)),p[2]+.035] }; pole(f(i/4),f((i+1)/4),.038,0xc9a062,.034,6) }
      if(!set) furl(k,[x+w*.22,h-.85,.12],[x-w*.62,h-.85+w*.2,.12],.17,0xa8714a,6)
    } else if(kind==='tanja') {
      // A long rectangle canted forward between two booms.
      const tilt=.32,c=[x+.1,(h+foot)/2+.2],ht=(h-foot)*.88*part,p=(u,v)=>{ const a=u*w,b=(.5-v)*ht+(1-part)*(h-foot)*.42; return [c[0]-a*Math.cos(tilt)+b*Math.sin(tilt)*.5,c[1]+a*Math.sin(tilt)+b,.16] }
      const a=p(-.42,0),b=p(.58,0),d=p(-.42,1),e=p(.58,1)
      pole(a,b,.05,0xa7763f,.045,6); pole(d,e,.05,0xa7763f,.045,6); sheet(a,b,e,d,MAT,{n:8,m:4})
    } else if(kind==='sprit') {
      const top=h-.6,peak=[x-w*.95,h+.7,.12]
      pole([x-.05,foot,.1],peak,.05,WOOD,.04,5)
      if(set) sheet([x-.08,lerp(foot,top,1),.12],[lerp(x,peak[0],part),lerp(top,peak[1],part),.12],[x-w*.85*part,foot+.1,.2],[x-.08,foot,.12],[0xb5653a,0xa85a34],{n:6,m:4})
    }
  } },40)
  if(plan.jib&&set) { const [x,y]=plan.jib,m=plan.masts.reduce((a,b)=>b[0]>a[0]?b:a),low=[lerp(x,m[0],.72),rail(plan,3.2)[0]+.5,.35]; const top=[m[0]+.15,m[1]*.86,0],c=plan.masts[0][2]==='sprit'?0xa85a34:CLOTH[0]; jib(k,[x-.1,y+.05,0],top,low,[c],.4) }
  if(plan.spar&&set) { const [x,y]=plan.spar; sheet([x-.5,y-.2,-1],[x-.5,y-.2,1],[x-.7,y-1.5,1.1],[x-.7,y-1.5,-1.1],MAT,{n:5,m:2,bulge:0}) }
  if(plan.cross&&set) { const [x,h,,w]=plan.masts[1],p=[x-w*.2,h*.62,.95]; for(const [a,b] of [[.18,1],[.7,.2]]) quad([p[0]-a,p[1]+b,p[2]],[p[0]+a,p[1]+b,p[2]],[p[0]+a,p[1]-b,p[2]],[p[0]-a,p[1]-b,p[2]],0xb8322a) }
  // Nothing to furl still needs a mesh, so every vessel answers the same way.
  if(!plan.masts.length||!set&&plan.masts.every(m=>m[2]==='sprit')) tri([0,0,0],[.001,0,0],[0,.001,0],WOOD)
  return k.finish('canvas')
}
