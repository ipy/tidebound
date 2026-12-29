// Geography, weather and movement. Pure functions over the baked atlas.
import {CELL,COLS,ROWS,LAND,WIDTH,HEIGHT,project} from './coast.mjs'
import {X0,Y0,CW,CH,GCOLS as TURNS,GROWS,GLAND} from './globe.mjs'
import {HULLS,RIGS,PORTS,RAIDER_WATERS,PASSAGES,ICE} from './data.mjs'
import {withFounded} from './founded.mjs'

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
// One turn of the world, and the meridian by Cape Horn where the sheet's two edges meet. Past the eastern
// edge the first columns repeat, so the Americas show their Atlantic side in the west and their Pacific side in the east.
export const TURN=TURNS*CW,WEST=project(0,-68)[0],EAST=WEST+TURN,GCOLS=Math.ceil((EAST-X0)/CW)+16
export {X0,Y0,CW,CH,GROWS}
// Where a position lies on the sheet after sailing off one of its edges.
export const wrap=(x,y)=>x>=EAST?[x-TURN,y,1]:x<WEST&&y>project(-50,0)[1]?[x+TURN,y,-1]:[x,y,0]
const gcellAt=(x,y)=>{ const c=Math.floor((x-X0)/CW),r=Math.floor((y-Y0)/CH); return c<0||r<0||c>=GCOLS||r>=GROWS?-1:r*GCOLS+c }
const gcentre=i=>[X0+(i%GCOLS+.5)*CW,Y0+(Math.floor(i/GCOLS)+.5)*CH]
const GN=GCOLS*GROWS,dry=new Uint8Array(GN),gsea=new Uint8Array(GN),gshore=new Uint8Array(GN).fill(255),HOP=Math.hypot(CW,CH)
const GNEAR=[[1,0,CW],[-1,0,CW],[0,1,CH],[0,-1,CH],[1,1,HOP],[1,-1,HOP],[-1,1,HOP],[-1,-1,HOP]]
function garound(i,visit) {
  const c=i%GCOLS,r=(i/GCOLS)|0
  for(const [dx,dy,len] of GNEAR) if(c+dx>=0&&c+dx<GCOLS&&r+dy>=0&&r+dy<GROWS) visit(i+dx+dy*GCOLS,len,dx,dy)
}
{
  for(let i=0;i<GN;i++) dry[i]=GLAND[((i/GCOLS)|0)*TURNS+i%GCOLS%TURNS]
  // 3 is water nobody sails on this copy of the sheet: the Pacific side in the west, all of it past the eastern edge.
  const south=Math.floor((project(-52,0)[1]-Y0)/CH),warm=Math.floor((project(22,0)[1]-Y0)/CH),west=Math.round((WEST-X0)/CW),east=Math.round((EAST-X0)/CW)
  for(let r=0;r<GROWS;r++) { for(let c=east;c<GCOLS;c++) dry[r*GCOLS+c]||=3; if(r>=south) dry[r*GCOLS+west-1]||=3 }
  // The fine atlas owns the Adriatic, so the coarse one treats that basin as closed.
  for(let i=0;i<GN;i++) { const j=cellAt(...gcentre(i)); if(j>=0&&(sea[j]||land[j])&&!dry[i]) dry[i]=2
    // Off Naples the two atlases show the same water. An island on the fine one closes the wide cell it stands in.
    else if(j>=0&&!dry[i]) { const [x,y]=gcentre(i); for(let v=-CH/2;v<CH/2;v+=CELL) for(let u=-CW/2;u<CW/2;u+=CELL) { const k=cellAt(x+u,y+v); if(k>=0&&land[k]) dry[i]=1 } } }
  const stack=new Int32Array(GN)
  let top=0
  stack[top++]=gcellAt(-1700,1200); gsea[stack[0]]=1
  while(top) { const i=stack[--top],c=i%GCOLS; for(const j of [c&&i-1,c<GCOLS-1&&i+1,i-GCOLS,i+GCOLS]) if(j>0&&j<GN&&!dry[j]&&!gsea[j]) { gsea[j]=1; stack[top++]=j } }
  for(let r=warm;r<GROWS;r++) for(const [a,b] of [[0,west],[TURNS,GCOLS]]) for(let c=a;c<b;c++) if(!gsea[r*GCOLS+c]) dry[r*GCOLS+c]||=3
  let edge=[]
  for(let i=0;i<GN;i++) if(!gsea[i]) { gshore[i]=0; edge.push(i) }
  for(let d=1;d<9&&edge.length;d++) {
    const next=[]
    for(const i of edge) garound(i,(j,_,dx,dy)=>{ if((!dx||!dy)&&gshore[j]===255) { gshore[j]=d; next.push(j) } })
    edge=next
  }
}
// Shoal passages and rivers: a cell on either grid belongs to at most one. Marked after the open sea is known.
export const PASSAGE_IDS=Object.keys(PASSAGES)
const shoal=new Uint8Array(COLS*ROWS),gshoal=new Uint8Array(GN)
PASSAGE_IDS.forEach((id,n)=>{
  // A line is water the grid shows as land. A bar is water too shallow for a ship that does not know the way.
  const {line,bar,fine}=PASSAGES[id],water=fine?sea:gsea,marks=fine?shoal:gshoal,at=(x,y)=>fine?cellAt(x,y):gcellAt(x,y),mark=i=>{ if(i>=0&&Boolean(water[i])===Boolean(bar)) marks[i]=n+1 }
  const points=line??bar
  for(let k=1;k<points.length;k++) for(let t=0;t<=80;t++) {
    const [x,y]=[0,1].map(a=>points[k-1][a]+(points[k][a]-points[k-1][a])*t/80)
    mark(at(x,y))
    // A diagonal step along a line needs a corner to turn in.
    if(line) mark(at(x+(fine?CELL:CW)*.5,y))
  }
  if(bar) marks.forEach((m,i)=>{ if(m===n+1) water[i]=0 })
})
// Name of the passage a ship is in, if any.
export function passageAt(x,y) {
  const i=cellAt(x,y)
  if(i>=0&&(sea[i]||land[i]||shoal[i])) return PASSAGE_IDS[shoal[i]-1]
  const j=gcellAt(x,y); return j<0?undefined:PASSAGE_IDS[gshoal[j]-1]
}
export const isSea=(x,y)=>{ const i=cellAt(x,y); if(i>=0&&(sea[i]||land[i]||shoal[i])) return sea[i]===1||shoal[i]>0; const j=gcellAt(x,y); return j>=0&&(gsea[j]===1||dry[j]===2||gshoal[j]>0) }
// Share of land around a point of the wide world, blended between cell centres. Scenery is drawn from it.
export function landShare(x,y) {
  const u=(x-X0)/CW-.5,v=(y-Y0)/CH-.5,c=Math.floor(u),r=Math.floor(v),f=u-c,g=v-r
  const at=(c,r)=>{ if(c<0||r<0||c>=GCOLS||r>=GROWS) return 1; const i=r*GCOLS+c; return gsea[i]||dry[i]>1||gshoal[i]?0:1 }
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
const local=(x,y)=>{ const i=cellAt(x,y); return i>=0&&(sea[i]===1||land[i]===1||shoal[i]>0) }
// Harbor mouths: the sea cell nearest each town.
// A river town lies at the head of its passage.
export const MOUTH=Object.fromEntries(Object.entries(PORTS).map(([id,{at,up}])=>[id,up?gcentre(gcellAt(...PASSAGES[up].line.at(-1))):local(...at)?centre(snap(...at)):gcentre(gsnap(...at))]))
// Anchorages: cells of open water that touch land, on either grid. A founded town is named after its cell.
const parse=id=>{ const fine=id.startsWith('cove'); return {fine,i:Number(id.slice(fine?4:5))} }
const beside=(fine,i)=>{
  if(!(fine?sea[i]&&!shoal[i]:gsea[i]&&!gshoal[i])) return false
  let edge=false
  ;(fine?around:garound)(i,(j,_,dx,dy)=>{ if((!dx||!dy)&&(fine?land[j]:dry[j]===1)) edge=true })
  return edge
}
export function anchorage(id) {
  const {fine,i}=parse(id)
  return i<(fine?COLS*ROWS:GN)&&beside(fine,i)?{at:fine?centre(i):gcentre(i),cell:i}:null
}
// The anchorage a ship lies in or next to, or null on an open sea.
export function anchorageNear(x,y) {
  const fine=local(x,y),start=(fine?cellAt:gcellAt)(x,y),of=fine?centre:gcentre
  if(start<0) return null
  const near=[start]; (fine?around:garound)(start,j=>near.push(j))
  const best=near.filter(i=>beside(fine,i)).sort((a,b)=>distance(of(a),[x,y])-distance(of(b),[x,y]))[0]
  return best===undefined?null:(fine?'cove':'coast')+best
}
// How many of the eight winds the land keeps off, as 0 to 3.
export function lee(id) {
  const {fine,i}=parse(id),cols=fine?COLS:GCOLS,rows=fine?ROWS:GROWS,c=i%cols,r=Math.floor(i/cols)
  let kept=0
  for(const [dx,dy] of NEAR) for(let k=1;k<=(dx&&dy?3:4);k++) {
    const x=c+dx*k,y=r+dy*k
    if(x<0||y<0||x>=cols||y>=rows) break
    if(fine?land[y*cols+x]:dry[y*cols+x]===1) { kept++; break }
  }
  return kept>6?3:kept>4?2:kept>3?1:0
}
withFounded(MOUTH,id=>anchorage(id)?.at)
export const DOCKING=id=>local(...MOUTH[id])?4:18
// Where the fine and wide grids hand a ship over, in the strait of Otranto.
const GATE=[centre(snap(304,374)),gcentre(gsnap(304,392))]
export const nearestPort=(x,y,ids)=>
  ids.reduce((best,id)=>distance([x,y],MOUTH[id])<distance([x,y],MOUTH[best])?id:best)

const cache=new Map()
// The two ways past the south of America. The strait is a passage and must be charted.
const DOORS=[[-57.25,null],[-52.4,'magellan']].map(([lat,id])=>{ const y=project(lat,0)[1]; return {id,west:[WEST+.01,y],east:[EAST-.01,y]} })
export const jump=(a,b)=>Math.abs(a[0]-b[0])>TURN/2
// Returns {points,length} or null. Styles: direct, coastal, wide. open lists the passages this keel may use.
export function route(from,to,style='direct',deep=false,open=[]) {
  let best=leg(from,to,style,deep,open)
  for(const {id,west,east} of DOORS) if(!id||open.includes(id)) for(const [a,b] of [[west,east],[east,west]]) {
    if(distance(from,a)+distance(b,to)>=(best?.length??Infinity)) continue
    const near=leg(from,a,style,deep,open),far=near&&leg(b,to,style,deep,open)
    if(far&&near.length+far.length<(best?.length??Infinity)) best={points:[...near.points,...far.points],length:near.length+far.length}
  }
  return best
}
function leg(from,to,style,deep,open) {
  const [here,there]=[local(...from),local(...to)]
  if(here!==there) {
    const near=leg(from,GATE[here?0:1],style,deep,open),far=leg(GATE[here?1:0],to,style,deep,open)
    return near&&far&&{points:[...near.points,...far.points],length:near.length+distance(...GATE)+far.length}
  }
  const grid=here?FINE:WIDE,end=p=>{ const i=(here?cellAt:gcellAt)(...p); return grid.shoals[i]?i:(here?snap:gsnap)(...p) },a=end(from),b=end(to)
  if(a<0||b<0||[a,b].some(i=>grid.shoals[i]&&!open.includes(PASSAGE_IDS[grid.shoals[i]-1]))) return null
  const key=[here,a,b,style,here&&deep,...open].join()
  let found=cache.get(key)
  if(found===undefined) {
    if(cache.size>4000) cache.clear()
    found=search(grid,a,b,style,deep,open)
    cache.set(key,found)
  }
  if(!found) return null
  const points=found.map(p=>[...p])
  // The exact ends replace the centres of their cells, unless a corner of land lies between.
  const free=(p,q)=>{ const n=Math.ceil(distance(p,q)/(here?.3:3)); for(let k=1;k<n;k++) if(!isSea(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n)) return false; return true }
  if(isSea(...from)) { if(points.length<2||free(from,points[1])) points[0]=[...from]; else points.unshift([...from]) }
  if(isSea(...to)) { if(points.length<2||free(points.at(-2),to)) points[points.length-1]=[...to]; else points.push([...to]) }
  if(points.length===1) points.push([...points[0]])
  return {points,length:points.reduce((sum,p,i)=>i?sum+distance(p,points[i-1]):0,0)}
}
const lattice=(cells,sea,shoals,shore,centre,near,cellAt,cols,rows,unit,shoal,coast,most)=>({sea,shoals,shore,centre,near,cellAt,cols,rows,unit,shoal,coast,most,weights:{},
  cost:new Float64Array(cells),parent:new Int32Array(cells),stamp:new Uint32Array(cells),done:new Uint32Array(cells),run:0})
const FINE=lattice(COLS*ROWS,sea,shoal,shore,centre,NEAR.map(([dx,dy,len])=>[dx,dy,len*CELL]),cellAt,COLS,ROWS,CELL,true,8,60)
const WIDE=lattice(GN,gsea,gshoal,gshore,gcentre,GNEAR,gcellAt,GCOLS,GROWS,CW,false,2,90)
// What a mile costs in each cell for a manner of sailing. Worked out once, on first use.
function weighed(grid,style) {
  const {shore,centre,shoal,coast}=grid
  return grid.weights[style]??=Float64Array.from(shore,(d,i)=>{
    if(style==='coastal') return d<=coast?1:1+Math.min(1.3,(d-coast)*(shoal?.14:.4))
    if(style==='wide') {
      const p=centre(i)
      return 1+RAIDER_WATERS.reduce((sum,{at,r})=>sum+3*Math.max(0,1-distance(p,at)/(r+12)),0)
    }
    return d>1?1:1.08
  })
}
// The open edge of a search: a binary heap of cells by estimated length.
let heads=new Float64Array(1<<16),bodies=new Int32Array(1<<16)
function search(grid,a,b,style,deep,passages) {
  const {sea,shoals,shore,centre,near,cellAt,cols,rows,unit,shoal,most,cost,parent,stamp,done}=grid,run=++grid.run,weight=weighed(grid,style)
  const goal=centre(b),begin=centre(a),[gx,gy]=goal
  // Deep keels need a cell of clearance, except where pilots bring them in.
  const may=new Uint8Array(PASSAGE_IDS.length+1); for(const id of passages) may[PASSAGE_IDS.indexOf(id)+1]=1
  const wet=i=>sea[i]||may[shoals[i]]
  const open=i=>shoals[i]&&!sea[i]?may[shoals[i]]:sea[i]&&(!deep||!shoal||shore[i]>1||distance(centre(i),goal)<11||distance(centre(i),begin)<11)
  const [x0,y0]=centre(0),wide=centre(1)[0]-x0,high=centre(cols)[1]-y0
  let size=0
  const push=(head,body)=>{
    if(size===heads.length) { const h=new Float64Array(size*2),o=new Int32Array(size*2); h.set(heads); o.set(bodies); heads=h; bodies=o }
    let i=size++
    while(i) {
      const p=(i-1)>>1
      if(heads[p]<=head) break
      heads[i]=heads[p]; bodies[i]=bodies[p]; i=p
    }
    heads[i]=head; bodies[i]=body
  }
  const pop=()=>{
    const top=bodies[0],head=heads[--size],body=bodies[size]
    let i=0
    for(;;) {
      let k=2*i+1
      if(k>=size) break
      if(k+1<size&&heads[k+1]<heads[k]) k++
      if(heads[k]>=head) break
      heads[i]=heads[k]; bodies[i]=bodies[k]; i=k
    }
    heads[i]=head; bodies[i]=body
    return top
  }
  cost[a]=0; stamp[a]=run; parent[a]=-1; push(0,a)
  while(size) {
    const i=pop()
    if(done[i]===run) continue
    done[i]=run
    if(i===b) break
    const c=i%cols,r=(i/cols)|0
    for(let n=0;n<8;n++) {
      const step=near[n],dx=step[0],dy=step[1],u=c+dx,v=r+dy
      if(u<0||u>=cols||v<0||v>=rows) continue
      const j=v*cols+u
      if(done[j]===run||!open(j)||(dx&&dy&&(!wet(i+dx)||!wet(i+dy*cols)))) continue
      const next=cost[i]+step[2]*weight[j]
      if(stamp[j]!==run||next<cost[j]) { const ex=x0+u*wide-gx,ey=y0+v*high-gy; cost[j]=next; stamp[j]=run; parent[j]=i; push(next+Math.sqrt(ex*ex+ey*ey),j) }
    }
  }
  if(done[b]!==run) return null
  const cells=[b]
  while(cells.at(-1)!==a) cells.push(parent[cells.at(-1)])
  cells.reverse()
  // Pull the string only where it neither touches land nor changes the chosen weighting.
  const clear=(p,q)=>{
    const [px,py]=centre(p),[qx,qy]=centre(q),n=Math.ceil(Math.hypot(qx-px,qy-py)/(unit*(shoal?.4:.08)))
    const limit=Math.max(weight[p],weight[q])+.05,m=shoal?.33:1
    for(let k=1;k<n;k++) {
      const x=px+(qx-px)*k/n,y=py+(qy-py)*k/n,i=cellAt(x,y)
      if(!open(i)||weight[i]>limit) return false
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
// Ice shuts northern water by the day of the year.
const dayOf=hour=>(Math.floor(hour/24)+59)%365
// won is how many days a hull built for ice gains at each end of the season.
const icy=({west,east,south,from,until},hour,x,y,won)=>{ const {lat,lon}=atlas(x,y),day=dayOf(hour); return lat>south&&lon>west&&lon<east&&(day>=from+won||day<until-won) }
export const frozen=(hour,x,y,won=0)=>y<project(56,0)[1]&&ICE.some(z=>icy(z,hour,x,y,won))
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
// Rivers run to the sea at a knot and a quarter.
export function current(x,y) {
  if(!inAdriatic(x,y)) {
    const j=gcellAt(x,y),id=j<0?0:gshoal[j]
    if(!id||!PASSAGES[PASSAGE_IDS[id-1]].river) return [0,0]
    const line=PASSAGES[PASSAGE_IDS[id-1]].line,k=line.slice(1).reduce((b,p,i)=>distance(p,[x,y])<distance(line[b+1],[x,y])?i:b,0),[a,c]=[line[k],line[k+1]],d=distance(a,c)||1
    return [(a[0]-c[0])/d*1.25,(a[1]-c[1])/d*1.25]
  }
  const side=Math.max(-1,Math.min(1,(.797*(x-108)-.603*(y-34)+45)/45))
  return [-.32*side,-.4*side]
}
export function polar(angle,rig='square') {
  const curve=RIGS[rig],deg=Math.abs(angle)*180/Math.PI
  const i=Math.max(1,curve.findIndex(p=>p[0]>=deg-1e-9))
  const [a,p]=curve[i-1],[b,q]=curve[i]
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
  const sailing=hull.speed*push*canvas*polar(turnBetween(air.from,heading),hull.rig)
  return Math.max(sailing,hull.oars&&sail?4.6:sail?.7:0)*crew*swamped*(1-.22*loaded/hull.cap)
}
export const bounds=[WIDTH,HEIGHT]
export const RAIDER=(x,y)=>RAIDER_WATERS.some(({at,r})=>distance(at,[x,y])<r)
