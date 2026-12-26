// Geography, weather and movement. Pure functions over the baked atlas.
import {CELL,COLS,ROWS,LAND,WIDTH,HEIGHT} from './coast.mjs'
import {HULLS,PORTS,RAIDER_WATERS} from './data.mjs'

const land=new Uint8Array(COLS*ROWS)
for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) land[r*COLS+c]=parseInt(LAND[r][c>>2],16)>>(3-c%4)&1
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
export const isSea=(x,y)=>{ const i=cellAt(x,y); return i>=0&&sea[i]===1 }
export const shelter=(x,y)=>{ const i=cellAt(x,y); return i<0?0:shore[i]*CELL }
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
// Harbor mouths: the sea cell nearest each town.
export const MOUTH=Object.fromEntries(Object.entries(PORTS).map(([id,{at}])=>[id,centre(snap(...at))]))
export const nearestPort=(x,y,ids=Object.keys(PORTS))=>
  ids.reduce((best,id)=>distance([x,y],MOUTH[id])<distance([x,y],MOUTH[best])?id:best)

const cache=new Map()
// Returns {points,length} or null. Styles: direct, coastal, wide.
export function route(from,to,style='direct',deep=false) {
  const a=snap(...from),b=snap(...to)
  if(a<0||b<0) return null
  const key=[a,b,style,deep].join()
  let found=cache.get(key)
  if(found===undefined) {
    if(cache.size>4000) cache.clear()
    found=search(a,b,style,deep)
    cache.set(key,found)
  }
  if(!found) return null
  const points=found.map(p=>[...p])
  if(isSea(...from)) points[0]=[...from]
  if(isSea(...to)) points[points.length-1]=[...to]
  if(points.length===1) points.push([...points[0]])
  return {points,length:points.reduce((sum,p,i)=>i?sum+distance(p,points[i-1]):0,0)}
}
function search(a,b,style,deep) {
  const goal=centre(b),begin=centre(a)
  // Deep keels need a cell of clearance, except where pilots bring them in.
  const open=i=>sea[i]&&(!deep||shore[i]>1||distance(centre(i),goal)<11||distance(centre(i),begin)<11)
  const weight=i=>{
    if(style==='coastal') return shore[i]<=8?1:1+Math.min(1.3,(shore[i]-8)*.14)
    if(style==='wide') {
      const p=centre(i)
      return 1+RAIDER_WATERS.reduce((sum,{at,r})=>sum+3*Math.max(0,1-distance(p,at)/(r+12)),0)
    }
    return shore[i]>1?1:1.08
  }
  const cost=new Float64Array(COLS*ROWS).fill(Infinity),parent=new Int32Array(COLS*ROWS).fill(-1)
  const heap=[[0,a]]
  cost[a]=0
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
  const done=new Uint8Array(COLS*ROWS)
  while(heap.length) {
    const [,i]=pop()
    if(done[i]) continue
    done[i]=1
    if(i===b) break
    around(i,(j,len,dx,dy)=>{
      if(!open(j)||(dx&&dy&&(!sea[i+dx]||!sea[i+dy*COLS]))) return
      const next=cost[i]+len*CELL*weight(j)
      if(next<cost[j]) { cost[j]=next; parent[j]=i; push([next+distance(centre(j),goal),j]) }
    })
  }
  if(!done[b]) return null
  const cells=[b]
  while(cells[0]!==a) cells.unshift(parent[cells[0]])
  // Pull the string only where it neither touches land nor changes the chosen weighting.
  const clear=(p,q)=>{
    const [px,py]=centre(p),[qx,qy]=centre(q),n=Math.ceil(Math.hypot(qx-px,qy-py)/(CELL*.4))
    const limit=Math.max(weight(p),weight(q))+.05
    for(let k=1;k<n;k++) {
      const i=cellAt(px+(qx-px)*k/n,py+(qy-py)*k/n)
      if(!open(i)||weight(i)>limit) return false
    }
    return true
  }
  const kept=[cells[0]]
  for(let i=0;i<cells.length-1;) {
    let j=Math.min(cells.length-1,i+60)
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
export function wind(w,x,y) {
  const {kind,from,knots}=w.weather
  let local=knots
  const offshore=Math.max(0,.797*(108-x)+.603*(y-34))
  if(kind==='bora') local*=Math.max(.6,1.25-offshore/170)
  if(kind==='sirocco') local*=.85+.35*y/HEIGHT
  const drift=Math.sin(x/47+w.hour/19)+Math.cos(y/39-w.hour/23)
  return {from:(from+.12*drift+TAU)%TAU,knots:Math.max(1,local*(1+.09*drift))}
}
export function current(x,y) {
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
