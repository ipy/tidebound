// Geography, weather and movement. Pure functions over the baked atlas.
import {CELL,COLS,ROWS,LAND,WIDTH,HEIGHT} from './coast.mjs'
import {X0,Y0,CW,CH,GCOLS,GROWS,GLAND} from './globe.mjs'
import {HULLS,PORTS,RAIDER_WATERS} from './data.mjs'

const land=LAND.slice()
const cellAt=(x,y)=>x<0||y<0||x>=COLS*CELL||y>=ROWS*CELL?-1:Math.floor(y/CELL)*COLS+Math.floor(x/CELL)
const centre=i=>[(i%COLS+.5)*CELL,(Math.floor(i/COLS)+.5)*CELL]
const NEAR=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]]
function around(i,visit) {
  const c=i%COLS,r=Math.floor(i/COLS)
  for(const [dx,dy,len] of NEAR) if(c+dx>=0&&c+dx<COLS&&r+dy>=0&&r+dy<ROWS) visit(i+dx+dy*COLS,len,dx,dy)
}
// Steps from the nearest land, capped, by breadth first search.
export const shore=new Uint8Array(COLS*ROWS).fill(255)
{
  let edge=[]
  land.forEach((v,i)=>{ if(v) { shore[i]=0; edge.push(i) } })
  for(let d=1;edge.length&&d<255;d++) {
    const next=[]
    for(const i of edge) around(i,(j,_,dx,dy)=>{ if((!dx||!dy)&&shore[j]===255) { shore[j]=d; next.push(j) } })
    edge=next
  }
}
// The Adriatic is the water connected to its centre. The western corner is another sea.
const sea=new Uint8Array(COLS*ROWS)
{
  const stack=[cellAt(150,150)]
  sea[stack[0]]=1
  while(stack.length) around(stack.pop(),(j,_,dx,dy)=>{ if((!dx||!dy)&&!land[j]&&!sea[j]) { sea[j]=1; stack.push(j) } })
}
// The wide world shares the same mile plane on a coarser grid.
export const inAdriatic=(x,y)=>x>=0&&y>=0&&x<COLS*CELL&&y<ROWS*CELL
const gcellAt=(x,y)=>{ const c=Math.floor((x-X0)/CW),r=Math.floor((y-Y0)/CH); return c<0||r<0||c>=GCOLS||r>=GROWS?-1:r*GCOLS+c }
const gcentre=i=>[X0+(i%GCOLS+.5)*CW,Y0+(Math.floor(i/GCOLS)+.5)*CH]
const GN=GCOLS*GROWS,dry=new Uint8Array(GN),gsea=new Uint8Array(GN),gshore=new Uint8Array(GN).fill(255),HOP=Math.hypot(CW,CH)
const GNEAR=[[1,0,CW],[-1,0,CW],[0,1,CH],[0,-1,CH],[1,1,HOP],[1,-1,HOP],[-1,1,HOP],[-1,-1,HOP]]
function garound(i,visit) {
  const c=i%GCOLS,r=(i/GCOLS)|0
  for(const [dx,dy,len] of GNEAR) if(c+dx>=0&&c+dx<GCOLS&&r+dy>=0&&r+dy<GROWS) visit(i+dx+dy*GCOLS,len,dx,dy)
}
{
  for(let i=0;i<GN;i++) dry[i]=GLAND[i]
  // The fine atlas owns the Adriatic, so the coarse one treats that basin as closed.
  for(let i=0;i<GN;i++) { const j=cellAt(...gcentre(i)); if(j>=0&&(sea[j]||land[j])&&!dry[i]) dry[i]=2 }
  const stack=new Int32Array(GN)
  let top=0
  stack[top++]=gcellAt(-1700,1200); gsea[stack[0]]=1
  while(top) { const i=stack[--top],c=i%GCOLS; for(const j of [c&&i-1,c<GCOLS-1&&i+1,i-GCOLS,i+GCOLS]) if(j>0&&j<GN&&!dry[j]&&!gsea[j]) { gsea[j]=1; stack[top++]=j } }
  let edge=[]
  for(let i=0;i<GN;i++) if(!gsea[i]) { gshore[i]=0; edge.push(i) }
  for(let d=1;d<9&&edge.length;d++) {
    const next=[]
    for(const i of edge) garound(i,(j,_,dx,dy)=>{ if((!dx||!dy)&&gshore[j]===255) { gshore[j]=d; next.push(j) } })
    edge=next
  }
}
export const isSea=(x,y)=>{ const i=cellAt(x,y); if(i>=0&&(sea[i]||land[i])) return sea[i]===1; const j=gcellAt(x,y); return j>=0&&(gsea[j]===1||dry[j]===2) }
// Share of land around a point of the wide world, blended between cell centres. Scenery is drawn from it.
export function landShare(x,y) {
  const u=(x-X0)/CW-.5,v=(y-Y0)/CH-.5,c=Math.floor(u),r=Math.floor(v),f=u-c,g=v-r
  const at=(c,r)=>{ if(c<0||r<0||c>=GCOLS||r>=GROWS) return 1; const i=r*GCOLS+c; return gsea[i]||dry[i]===2?0:1 }
  return (at(c,r)*(1-f)+at(c+1,r)*f)*(1-g)+(at(c,r+1)*(1-f)+at(c+1,r+1)*f)*g
}
// Miles to the nearest land. Offshore of the fine atlas this is only a coarse figure.
export const shelter=(x,y)=>{ const i=cellAt(x,y); if(i>=0) return shore[i]*CELL; const j=gcellAt(x,y); return j<0?0:gshore[j]*12 }
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

function snap(x,y) {
  const start=cellAt(Math.min(COLS*CELL-.1,Math.max(0,x)),Math.min(ROWS*CELL-.1,Math.max(0,y)))
  const seen=new Set([start])
  for(let edge=[start];edge.length;) {
    const next=[]
    for(const i of edge) {
      if(sea[i]) return i
      around(i,j=>{ if(!seen.has(j)) { seen.add(j); next.push(j) } })
    }
    edge=next
  }
  return -1
}
function gsnap(x,y) {
  const start=gcellAt(Math.min(X0+GCOLS*CW-.1,Math.max(X0,x)),Math.min(Y0+GROWS*CH-.1,Math.max(Y0,y))),seen=new Set([start])
  for(let edge=[start];edge.length;) {
    const best=edge.filter(i=>gsea[i]).sort((a,b)=>distance(gcentre(a),[x,y])-distance(gcentre(b),[x,y]))[0]
    if(best!==undefined) return best
    edge=edge.flatMap(i=>{ const next=[]; garound(i,j=>{ if(!seen.has(j)) { seen.add(j); next.push(j) } }); return next })
  }
  return -1
}
// True for places that lie in the fine Adriatic grid rather than the wide world.
const local=(x,y)=>{ const i=cellAt(x,y); return i>=0&&(sea[i]===1||land[i]===1) }
// Harbor mouths: the sea cell nearest each town.
export const MOUTH=Object.fromEntries(Object.entries(PORTS).map(([id,{at}])=>[id,local(...at)?centre(snap(...at)):gcentre(gsnap(...at))]))
export const DOCKING=id=>local(...MOUTH[id])?4:18
// Where the fine and wide grids hand a ship over, in the strait of Otranto.
const GATE=[centre(snap(304,374)),gcentre(gsnap(304,392))]
export const nearestPort=(x,y,ids=Object.keys(PORTS))=>
  ids.reduce((best,id)=>distance([x,y],MOUTH[id])<distance([x,y],MOUTH[best])?id:best)

const cache=new Map()
// Returns {points,length} or null. Styles: direct, coastal, wide.
export function route(from,to,style='direct',deep=false) {
  const [here,there]=[local(...from),local(...to)]
  if(here!==there) {
    const near=route(from,GATE[here?0:1],style,deep),far=route(GATE[here?1:0],to,style,deep)
    return near&&far&&{points:[...near.points,...far.points],length:near.length+distance(...GATE)+far.length}
  }
  const grid=here?FINE:WIDE,a=(here?snap:gsnap)(...from),b=(here?snap:gsnap)(...to)
  if(a<0||b<0) return null
  const key=[here,a,b,style,deep].join()
  let found=cache.get(key)
  if(found===undefined) {
    if(cache.size>4000) cache.clear()
    found=search(grid,a,b,style,deep)
    cache.set(key,found)
  }
  if(!found) return null
  const points=found.map(p=>[...p])
  // The exact ends replace the centres of their cells, unless a corner of land lies between.
  const open=(p,q)=>{ const n=Math.ceil(distance(p,q)/(here?.3:3)); for(let k=1;k<n;k++) if(!isSea(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n)) return false; return true }
  if(isSea(...from)) { if(points.length<2||open(from,points[1])) points[0]=[...from]; else points.unshift([...from]) }
  if(isSea(...to)) { if(points.length<2||open(points.at(-2),to)) points[points.length-1]=[...to]; else points.push([...to]) }
  if(points.length===1) points.push([...points[0]])
  return {points,length:points.reduce((sum,p,i)=>i?sum+distance(p,points[i-1]):0,0)}
}
const lattice=(cells,sea,shore,centre,around,cellAt,cols,unit,shoal,coast,most)=>({sea,shore,centre,around,cellAt,cols,unit,shoal,coast,most,
  cost:new Float64Array(cells),parent:new Int32Array(cells),stamp:new Uint32Array(cells),done:new Uint32Array(cells),run:0})
const FINE=lattice(COLS*ROWS,sea,shore,centre,(i,visit)=>around(i,(j,len,dx,dy)=>visit(j,len*CELL,dx,dy)),cellAt,COLS,CELL,true,8,60)
const WIDE=lattice(GN,gsea,gshore,gcentre,garound,gcellAt,GCOLS,CW,false,2,90)
function search({sea,shore,centre,around,cellAt,cols,unit,shoal,coast,most,...grid},a,b,style,deep) {
  const {cost,parent,stamp,done}=grid,run=++(shoal?FINE:WIDE).run
  const goal=centre(b),begin=centre(a)
  // Deep keels need a cell of clearance, except where pilots bring them in.
  const open=i=>sea[i]&&(!deep||!shoal||shore[i]>1||distance(centre(i),goal)<11||distance(centre(i),begin)<11)
  const weight=i=>{
    if(style==='coastal') return shore[i]<=coast?1:1+Math.min(1.3,(shore[i]-coast)*(shoal?.14:.4))
    if(style==='wide') {
      const p=centre(i)
      return 1+RAIDER_WATERS.reduce((sum,{at,r})=>sum+3*Math.max(0,1-distance(p,at)/(r+12)),0)
    }
    return shore[i]>1?1:1.08
  }
  const heap=[[0,a]]
  cost[a]=0; stamp[a]=run; parent[a]=-1
  const push=item=>{
    let i=heap.push(item)-1
    while(i) {
      const p=(i-1)>>1
      if(heap[p][0]<=item[0]) break
      heap[i]=heap[p]; i=p
    }
    heap[i]=item
  }
  const pop=()=>{
    const top=heap[0],last=heap.pop()
    if(heap.length) {
      let i=0
      for(;;) {
        let k=2*i+1
        if(k>=heap.length) break
        if(k+1<heap.length&&heap[k+1][0]<heap[k][0]) k++
        if(heap[k][0]>=last[0]) break
        heap[i]=heap[k]; i=k
      }
      heap[i]=last
    }
    return top
  }
  while(heap.length) {
    const [,i]=pop()
    if(done[i]===run) continue
    done[i]=run
    if(i===b) break
    around(i,(j,len,dx,dy)=>{
      if(!open(j)||(dx&&dy&&(!sea[i+dx]||!sea[i+dy*cols]))) return
      const next=cost[i]+len*weight(j)
      if(stamp[j]!==run||next<cost[j]) { cost[j]=next; stamp[j]=run; parent[j]=i; push([next+distance(centre(j),goal),j]) }
    })
  }
  if(done[b]!==run) return null
  const cells=[b]
  while(cells[0]!==a) cells.unshift(parent[cells[0]])
  // Pull the string only where it neither touches land nor changes the chosen weighting.
  const clear=(p,q)=>{
    const [px,py]=centre(p),[qx,qy]=centre(q),n=Math.ceil(Math.hypot(qx-px,qy-py)/(unit*(shoal?.4:.08)))
    const limit=Math.max(weight(p),weight(q))+.05,m=shoal?.33:1
    for(let k=1;k<n;k++) {
      const x=px+(qx-px)*k/n,y=py+(qy-py)*k/n,i=cellAt(x,y)
      if(!open(i)||weight(i)>limit) return false
      // Keep clear of cell corners that could hide between two samples: a third of a mile inshore, a mile on the wide grid.
      if(!open(cellAt(x-m,y))||!open(cellAt(x+m,y))||!open(cellAt(x,y-m))||!open(cellAt(x,y+m))) return false
    }
    return true
  }
  const kept=[cells[0]]
  for(let i=0;i<cells.length-1;) {
    let j=Math.min(cells.length-1,i+most)
    while(j>i+1&&!clear(cells[i],cells[j])) j--
    kept.push(cells[j]); i=j
  }
  return kept.map(centre)
}

export const TAU=2*Math.PI
export const bearing=(a,b)=>(Math.atan2(b[0]-a[0],a[1]-b[1])+TAU)%TAU
export const turnBetween=(a,b)=>((b-a+3*Math.PI)%TAU+TAU)%TAU-Math.PI
const rad=d=>d*Math.PI/180

export const WINDS={bora:{from:rad(50)},sirocco:{from:rad(142)},maestral:{from:rad(314)},breeze:{from:0}}
// Local wind {from, knots}. The bora falls off the eastern mountains.
// Prevailing winds by latitude: [latitude, degrees it blows from, knots]. The belts follow the sun.
const BELTS=[[-62,275,24],[-42,280,23],[-31,200,9],[-20,130,15],[-8,125,14],[0,105,6],[6,65,6],[14,55,15],[24,60,13],[32,290,9],[42,250,15],[56,245,19],[72,260,16]]
export const atlas=(x,y)=>({lat:45.9-y/60,lon:12+x/44.1658})
export function climate(w,x,y) {
  const {lat,lon}=atlas(x,y),date=(w.hour/24+59)/365*TAU,summer=Math.cos(date-3.36)
  const l=lat-5*summer,k=Math.max(1,BELTS.findIndex(b=>b[0]>=l)),[p,q]=[BELTS[k-1],BELTS[k]],t=Math.max(0,Math.min(1,(l-p[0])/(q[0]-p[0])))
  let east=Math.sin(rad(p[1]))*p[2]*(1-t)+Math.sin(rad(q[1]))*q[2]*t,north=Math.cos(rad(p[1]))*p[2]*(1-t)+Math.cos(rad(q[1]))*q[2]*t,kind=Math.abs(lat)>30?'westerly':'trade'
  // The monsoon reverses with the seasons from Mozambique to Japan.
  const share=lon>38&&lon<142?Math.max(0,Math.min(1,(lat+12)/8))*Math.max(0,Math.min(1,(36-lat)/6)):0
  if(share>0) {
    const from=rad(summer>0?(lon>105?195:228):42),force=5+12*Math.abs(summer)
    east=east*(1-share)+Math.sin(from)*force*share; north=north*(1-share)+Math.cos(from)*force*share
    if(share>.5) kind='monsoon'
  }
  const knots=Math.hypot(east,north)*(1+.22*Math.sin(x/310+w.hour/31)+.16*Math.cos(y/270-w.hour/43))
  // Slow travelling storms outside the doldrums.
  const storm=Math.sin(x/520+w.hour/57+w.seed%7)*Math.sin(y/430-w.hour/71)
  const gale=Math.abs(lat)>9&&storm>.88?1+(storm-.88)*11:1
  return {kind:knots*gale<6?'calm':kind,from:(Math.atan2(east,north)+.3*Math.sin(x/190-w.hour/37)+TAU)%TAU,knots:Math.max(2,knots*gale)}
}
export const airName=(w,x,y)=>inAdriatic(x,y)?w.weather.kind:climate(w,x,y).kind
export function wind(w,x,y) {
  if(!inAdriatic(x,y)) return climate(w,x,y)
  const {kind,from,knots}=w.weather
  let local=knots
  const offshore=Math.max(0,.797*(108-x)+.603*(y-34))
  if(kind==='bora') local*=Math.max(.6,1.25-offshore/170)
  if(kind==='sirocco') local*=.85+.35*y/HEIGHT
  const drift=Math.sin(x/47+w.hour/19)+Math.cos(y/39-w.hour/23)
  return {from:(from+.12*drift+TAU)%TAU,knots:Math.max(1,local*(1+.09*drift))}
}
export function current(x,y) {
  if(!inAdriatic(x,y)) return [0,0]
  const side=Math.max(-1,Math.min(1,(.797*(x-108)-.603*(y-34)+45)/45))
  return [-.32*side,-.4*side]
}
const POLAR=[[0,.24],[40,.3],[60,.62],[80,.88],[110,1],[150,.96],[180,.82]]
export function polar(angle) {
  const deg=Math.abs(angle)*180/Math.PI
  const i=Math.max(1,POLAR.findIndex(p=>p[0]>=deg-1e-9))
  const [a,p]=POLAR[i-1],[b,q]=POLAR[i]
  return p+(q-p)*(deg-a)/(b-a)
}
export const capacity=s=>HULLS[s.hull].cap-(s.refit.includes('guns')?6:0)
export const maxHull=s=>Math.round(HULLS[s.hull].hp*(s.refit.includes('frames')?1.4:1))
export const gunsOf=s=>HULLS[s.hull].guns+(s.refit.includes('guns')?6:0)
// Knots through the water. sail: 0 furled, 1 shortened, 2 full.
export function knotsFor(s,heading,sail,air,loaded=0) {
  const hull=HULLS[s.hull]
  const push=Math.min(1.15,.2+air.knots/14)
  const canvas=[0,.68,1][sail]*(.35+.65*s.rig/100)*(s.refit.includes('rig')?1.1:1)*(s.refit.includes('frames')?.95:1)
  // A low galley loses way in a seaway. That is when a small trader can outrun one.
  const swamped=hull.oars&&air.knots>15?.84:1
  const crew=Math.min(1,.45+.55*s.crew/hull.crew)
  const sailing=hull.speed*push*canvas*polar(turnBetween(air.from,heading))
  return Math.max(sailing,hull.oars&&sail?4.6:sail?.7:0)*crew*swamped*(1-.22*loaded/hull.cap)
}
export const bounds=[WIDTH,HEIGHT]
export const RAIDER=(x,y)=>RAIDER_WATERS.some(({at,r})=>distance(at,[x,y])<r)
