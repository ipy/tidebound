// The ground of a port: which cells can be built on, how far goods are carried, and what a place is good for.
// Contract: docs/open-ground.md
import {PORTS,BUILDINGS,HOMES,worksAt} from './data.mjs'
import {withFounded} from './founded.mjs'

export const COLS=13,ROWS=6,CELLS=COLS*ROWS
export const cell=(row,col)=>row*COLS+col+6
export const rowOf=i=>Math.floor(i/COLS)
export const colOf=i=>i%COLS-6
// The quay with its stores, the church and the old yard.
export const RESERVED=new Set([[0,-1],[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]].map(([r,c])=>cell(r,c)))
// Terraces the townspeople had settled by 1550. A town not named here has as many as its people need.
const SETTLED={venice:6,fiume:4,zara:5,spalato:4,ragusa:6,valona:3,bari:5,ancona:6,comisa:0,constantinople:6,alexandria:5,genoa:6,seville:6,lisbon:6,antwerp:6,london:5,danzig:5,
  capeverde:1,elmina:2,luanda:2,mozambique:2,santodomingo:3,havana:2,cartagena:3,veracruz:2,salvador:2,aden:3,hormuz:4,goa:4,calicut:4,malacca:4,bantam:4,ternate:2,quanzhou:6,hirado:3,
  kholmogory:2,cairo:5,masulipatam:3,nanjing:5,manila:2,acapulco:1,callao:2}
export const TERRACES=Object.fromEntries(Object.entries(PORTS).map(([id,{pop}])=>[id,SETTLED[id]??(pop<1500?1:pop<4500?2:pop<9500?3:pop<20000?4:pop<60000?5:6)]))
export function hash(id,i) {
  let n=i*374761393
  for(const c of id) n=Math.imul(n^c.charCodeAt(0),668265263)
  n=Math.imul(n^(n>>>13),1274126177)
  return ((n^(n>>>16))>>>0)/4294967296
}
const WAYS=[-4,-3,-2,3,4]
function first(id) {
  if(PORTS[id].young) return {houses:[cell(1,-1),cell(1,3)],steps:[]}
  const top=Math.min(ROWS-1,TERRACES[id]),steps=[],houses=[cell(0,-6),cell(0,5),cell(0,6)]
  for(let r=1;r<top;r++) steps.push(cell(r,WAYS[(Math.floor(hash(id,900)*5)+r*2)%5]))
  for(let r=1;r<=top;r++) for(let c=-6;c<=6;c++) { const i=cell(r,c); if(!RESERVED.has(i)&&!steps.includes(i)&&hash(id,i)>.14) houses.push(i) }
  return {houses,steps}
}
export const OPENING=Object.fromEntries(Object.keys(PORTS).map(id=>[id,first(id)]))
withFounded(OPENING,first); withFounded(TERRACES,()=>0)

const finished=(p,type)=>worksAt(p).filter(b=>b.done&&b.type===type).map(b=>b.lot)
export const stepsOf=p=>[...p.steps,...finished(p,'steps')]
// Highest row a lane leads to.
export function reach(p,steps=stepsOf(p)) {
  let top=1
  while(top<ROWS-1&&steps.some(i=>rowOf(i)===top)) top++
  return top
}
// Lane distance from a set of doors to every cell. Steps cost two, a cell along a lane one.
const seen=new Map()
function distances(steps,doors) {
  const key=steps.join()+'|'+doors.join()
  if(seen.has(key)) return seen.get(key)
  const far=Array(CELLS).fill(Infinity)
  for(const [i,d] of doors) far[i]=Math.min(far[i],d)
  const ways=[...steps.filter(i=>rowOf(i)>0&&rowOf(i)<ROWS-1).map(i=>[i,i+COLS,2]),...[-1,0,1,2].map(c=>[cell(0,c),cell(1,c),1])]
  for(let changed=true;changed;) {
    changed=false
    const step=(a,b,d)=>{ if(far[a]+d<far[b]) { far[b]=far[a]+d; changed=true } if(far[b]+d<far[a]) { far[a]=far[b]+d; changed=true } }
    for(let r=0;r<ROWS;r++) for(let c=1;c<COLS;c++) step(r*COLS+c-1,r*COLS+c,1)
    for(const [a,b,d] of ways) step(a,b,d)
  }
  if(seen.size>400) seen.clear()
  seen.set(key,far)
  return far
}
const QUAY=[[cell(0,0),0],[cell(0,1),0]]
export function haul(p,i) {
  const steps=stepsOf(p),quay=distances(steps,QUAY),stores=finished(p,'warehouse')
  return stores.length?Math.min(quay[i],distances(steps,stores.map(j=>[j,quay[j]/2]))[i]):quay[i]
}
const near=(a,b,cols,rows)=>a!==b&&Math.abs(colOf(a)-colOf(b))<=cols&&Math.abs(rowOf(a)-rowOf(b))<=rows
export const FOUL=Object.keys(BUILDINGS).filter(type=>BUILDINGS[type].smoke)
const SQUARE=cell(0,0)
export const watered=(p,i)=>finished(p,'well').some(j=>near(i,j,3,2))||rowOf(i)<3&&Math.abs(colOf(i))<4
export const served=(p,i)=>finished(p,'market').some(j=>near(i,j,4,2))||near(i,SQUARE,4,2)
export const fouled=(p,i)=>worksAt(p).filter(b=>FOUL.includes(b.type)&&near(i,b.lot,2,1)).length
// How many people one roof here suits, against an ordinary one.
export const comfort=(p,i)=>Math.max(.4,.7+(watered(p,i)?.2:0)+(served(p,i)?.2:0)-.25*fouled(p,i))
// What the ground itself gives a work, by name.
const GIFTS={shore:1.15,slope:1.15,woods:1.15,water:1.1,next:1.1}
const WET=['weaving','silkhouse']
// An own work close by that makes what this one uses.
const supplied=(p,type,i)=>worksAt(p).some(b=>b.done&&near(i,b.lot,3,1)&&BUILDINGS[b.type].recipe?.[0] in (BUILDINGS[type].recipe?.[2]??{}))
const gift=(p,type,i)=>type==='curing'&&!rowOf(i)?'shore':['press','oilmill'].includes(type)&&rowOf(i)>2?'slope':['sawmill','tarworks'].includes(type)&&rowOf(i)>2?'woods':WET.includes(type)&&finished(p,'well').some(j=>near(i,j,3,2))?'water':supplied(p,type,i)?'next':null
// Output of a work here, against its recipe.
export const yields=(p,type,i)=>Math.round(Math.max(.6,Math.min(1.1,1.16-.04*haul(p,i)))*(GIFTS[gift(p,type,i)]??1)*100)/100
const START=Object.fromEntries(Object.entries(OPENING).map(([id,o])=>[id,o.houses.reduce((n,i)=>n+comfort({works:[]},i),0)]))
// People under one ordinary roof. Opening houses always hold three tenths more than the opening population.
export const roof=id=>PORTS[id].young?.roof??PORTS[id].pop*1.3/START[id]
const rowsOf=p=>worksAt(p).filter(b=>b.type==='homes'&&(b.done||b.rank))
// Room in rows of homes, by the calling they suit. A row being raised keeps the room it had.
export function rowRooms(p) {
  const sum={poor:0,middle:0,rich:0},each=roof(p.id)
  for(const b of rowsOf(p)) { const h=HOMES[(b.rank??0)-(b.done?0:1)]; sum[h.suits]+=each*h.roofs*comfort(p,b.lot) }
  return {poor:Math.round(sum.poor),middle:Math.round(sum.middle),rich:Math.round(sum.rich)}
}
export const housing=p=>{ const rows=rowRooms(p); return Math.round((PORTS[p.id].young?.camp??0)+roof(p.id)*p.houses.reduce((n,i)=>n+comfort(p,i),0))+rows.poor+rows.middle+rows.rich }
// Why a row cannot be raised now, or null.
export const raising=(p,b)=>b.type!=='homes'||!b.done?'input':(b.rank??0)>=HOMES.length-1?'highest':!watered(p,b.lot)?'dry':b.rank&&!served(p,b.lot)?'shopless':b.rank&&fouled(p,b.lot)?'smoke':null
export function land(p,i) {
  const size=Math.max(.5,Math.min(2.2,(PORTS[p.id].pop/7000)**.25)),home=p.houses.includes(i)
  const plot=PORTS[p.id].young?0:Math.round((30+170/(1+haul(p,i)/3))*size/5)*5
  return {plot,home:home?Math.round(240*size/10)*10:0}
}
// What the guilds ask for another workshop of the same owner in one town. The first is welcome, and a town of the captain's own has no guilds.
export const GUILDS=.4
export const guilds=(p,type)=>BUILDINGS[type].recipe&&!PORTS[p.id].young?Math.round(BUILDINGS[type].price*GUILDS*p.works.filter(b=>BUILDINGS[b.type].recipe).length/10)*10:0
export const taken=(p,i)=>RESERVED.has(i)||p.steps.includes(i)||worksAt(p).some(b=>b.lot===i)
// Everything a builder should know about one cell before paying. why is a refusal code or null.
export function site(p,type,i) {
  const row=rowOf(i),def=BUILDINGS[type],top=reach(p)
  const why=taken(p,i)?'lot':row>top?'road':def.shore&&row?'shore':type==='steps'&&(row<1||row>ROWS-2)?'slope':null
  if(why) return {why}
  const {plot,home}=land(p,i),guild=guilds(p,type),roofs=[...p.houses,...worksAt(p).filter(b=>b.type==='homes').map(b=>b.lot)]
  return {why,plot,home,guild,price:def.price+plot+home+guild,haul:haul(p,i),share:def.recipe?yields(p,type,i):null,gift:gift(p,type,i),rooms:type==='homes'?Math.round(3*roof(p.id)*comfort(p,i)):0,
    water:watered(p,i),market:served(p,i),foul:fouled(p,i),opens:type==='steps'&&row===top,
    helps:type==='well'?roofs.filter(j=>near(i,j,3,2)&&!watered(p,j)).length:type==='market'?roofs.filter(j=>near(i,j,4,2)&&!served(p,j)).length:0,
    harms:FOUL.includes(type)?roofs.filter(j=>j!==i&&near(i,j,2,1)).length:0}
}
// How good a cell is for a building, from 0 to 1, for shading the plan.
export function merit(p,type,i) {
  const s=site(p,type,i)
  if(s.why) return null
  const v=type==='homes'?(comfort(p,i)-.4)/.7:s.share!==null?(s.share-.6)/.65-.06*s.harms:type==='well'||type==='market'?s.helps/8:type==='steps'?(s.opens?1:.3):type==='warehouse'?1-s.haul/14:.7-.06*s.harms
  return Math.max(0,Math.min(1,v-(s.home?.25:0)))
}
// Where the townspeople would build next, or null when no lane leads to free ground.
export function spot(p) {
  const top=reach(p)
  let best=null,most=-Infinity
  for(let i=COLS;i<(top+1)*COLS;i++) if(!taken(p,i)&&!p.houses.includes(i)) {
    const v=comfort(p,i)-.02*haul(p,i)+hash(p.id,i)*.05
    if(v>most) { most=v; best=i }
  }
  return best
}
export function leave(p) {
  const worst=p.houses.reduce((a,b)=>comfort(p,b)-.02*haul(p,b)<comfort(p,a)-.02*haul(p,a)?b:a)
  p.houses=p.houses.filter(i=>i!==worst)
}
// Would anything lose its lane if these steps went?
export const holds=(p,i)=>{ const top=reach(p,stepsOf(p).filter(j=>j!==i)); return p.houses.some(j=>rowOf(j)>top)||worksAt(p).some(b=>Number.isInteger(b.lot)&&rowOf(b.lot)>top) }
