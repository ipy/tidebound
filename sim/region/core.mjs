// Shared state helpers. Mutate only a working copy owned by step or advance.
import {OPENING} from './ground.mjs'
import {MAPMAKERS,GOOD_IDS,PORTS,CULTURES,FOUNDING,fairNow,HULLS,FLEETS,BUILDINGS,SHEETS,STORE,PASSAGES,RAIDER_WATERS,worksAt,MATES,MATE_IDS,RIVALS,COMPANIES} from './data.mjs'
import {anyone,isSeat} from './seats.mjs'
import {MOUTH,route,wind,knotsFor,bearing,capacity,maxHull,distance,shelter,current,RAIDER,jump,passageAt,frozen,TURN,PASSAGE_IDS,inAdriatic} from './nav.mjs'
import {buyAt,sellAt,target,growth,folk,USUAL} from './market.mjs'

export class Refusal extends Error { constructor(code) { super(code); this.code=code } }
export const need=(ok,code)=>{ if(!ok) throw new Refusal(code) }
export const zero=()=>Object.fromEntries(GOOD_IDS.map(g=>[g,0]))
// A port as it stands at the opening of its story.
export const freshPort=(id,hour=0)=>({id,stock:zero(),rest:{},unmet:{},pop:PORTS[id].pop,supply:.8,ease:{...USUAL[id]},trade:0,moved:0,standing:0,fair:fairNow(PORTS[id].culture,Math.floor(hour/24)),berths:Array(PORTS[id].berths).fill(0),
  houses:[...OPENING[id].houses],steps:[...OPENING[id].steps],works:[],store:zero(),storeCost:zero(),terms:{},let:{want:0,held:0},brought:{},news:{},flag:PORTS[id].flag,treaty:false,held:null,levied:0,guard:{men:0,full:0}})
// Who may raise works here: a founder, a friend of the town, or whoever holds it.
export const mayBuild=p=>p.founder==='you'||p.id!==FOUNDING&&(p.treaty||p.flag==='you'||p.standing>=3)
export const portOf=(w,id)=>w.ports.find(p=>p.id===id)
export const shipOf=(w,id)=>w.ships.find(s=>s.id===id)
export const mine=w=>w.ships.filter(s=>s.owner==='you')
export const flagship=w=>w.you.ship?shipOf(w,w.you.ship):null
export const whereabouts=w=>flagship(w)?.port??w.you.port
export const cargoOf=s=>GOOD_IDS.reduce((n,g)=>n+s.cargo[g],0)
export const harbors=w=>w.ports.map(p=>p.id)
// Four soldiers or settlers take the room of one load.
export const loadOf=s=>cargoOf(s)+s.freight.reduce((n,f)=>n+f.qty,0)+Math.ceil(((s.troops||0)+(s.settlers||0))/4)
export const flagOf=(w,id)=>portOf(w,id).flag
export const flagPorts=(w,flag)=>w.ports.filter(p=>p.flag===flag).map(p=>p.id)
// Own ships that keep company with the flagship.
// Miles between two ships, also across the edge where the sheet meets itself.
export const gap=(a,b)=>{ const d=Math.abs(a.x-b.x); return Math.hypot(Math.min(d,Math.abs(TURN-d)),a.y-b.y) }
export const consorts=(w,s)=>s.id===w.you.ship&&s.owner==='you'?w.ships.filter(o=>o.join&&o!==s&&(s.port?o.port===s.port:!o.port&&gap(s,o)<9)):[]
export const roomIn=s=>capacity(s)-loadOf(s)
export const storeOf=p=>GOOD_IDS.reduce((n,g)=>n+p.store[g],0)
// Stores are private. Everything else that stands serves whoever is there.
export const built=(p,type)=>(type==='warehouse'?p.works:worksAt(p)).some(b=>b.type===type&&b.done)
// Rows of homes carry the name of their rank.
export const nameOfWork=b=>b.type+(b.rank||'')
export const storeCap=p=>STORE*p.works.filter(b=>b.done&&b.type==='warehouse').length
export const storeRoom=p=>storeCap(p)-storeOf(p)-p.let.held
// What a warehouse rule keeps back from captains and the market.
export const kept=(p,good)=>p.terms[good]?.keep??0
// Loads still wanted by a stocking rule.
export const wanted=(p,good)=>{ const r=p.terms[good]; return r?.mode==='stock'&&built(p,'warehouse')?Math.max(0,Math.min(r.keep-p.store[good],storeRoom(p))):0 }
export const cash=(w,owner)=>w.companies[owner]?.cash??0
export const day=w=>Math.floor(w.hour/24)
export function note(w,kind,data={}) {
  w.notes.push({id:++w.serial,hour:w.hour,kind,...data})
  if(w.notes.length>90) w.notes.splice(0,w.notes.length-90)
}
export function chronicle(w,kind,data={}) {
  w.journal.push({hour:w.hour,kind,...data})
  if(w.journal.length>160) w.journal.splice(1,1)
}
export const stand=(w,id,amount)=>{
  const p=portOf(w,id)
  p.standing=Math.max(-100,Math.min(100,Math.round((p.standing+amount)*100)/100))
}
// A house remembers what was done to it, with the latest cause.
export function esteem(w,rival,amount,why,data={}) {
  const n=Math.max(-100,Math.min(100,(w.regard[rival]?.n??0)+amount))
  w.regard[rival]={...w.regard[rival],n,why,hour:w.hour,data}
}
// Who landed goods on this market lately, and who does so most.
export const part=(p,id)=>{ const all=Object.values(p.brought).reduce((n,v)=>n+v,0); return all?(p.brought[id]||0)/all:0 }
export const leader=p=>Object.keys(p.brought).find(id=>p.brought[id]>=20&&part(p,id)>=.4&&Object.values(p.brought).every(v=>v<=p.brought[id]))??null
export const leads=(p,id)=>leader(p)===id
export const landed=(p,id,n)=>{ p.brought[id]=(p.brought[id]||0)+n }
// Whether a house's matter ended in one of these ways.
export const ended=(w,house,...ways)=>w.houses[house]?.stage>=2&&ways.includes(w.houses[house].way)
export function newShip(w,owner,hull,name,at,portId=null) {
  const s={id:'s'+ ++w.serial,name,owner,hull,x:at[0],y:at[1],heading:Math.PI,port:portId,cargo:zero(),basis:zero(),freight:[],
    hp:HULLS[hull].hp,rig:100,crew:HULLS[hull].crew,stores:72,refit:[],free:w.hour,voyage:null,helm:null,captain:null,order:null,trip:null,quiet:0,berth:null}
  w.ships.push(s)
  return s
}
// A row per company of what it has actually been told, with the hour observed.
export function hear(w,company,id,report) {
  const book=w.reports[company]
  if(book&&(!book[id]||book[id].hour<report.hour)) book[id]=report
}
export function observe(w,company,p) {
  const report={hour:w.hour,stock:{...p.stock},...p.fair?{fair:true}:{},growth:growth(p),middle:folk(p).middle,rich:folk(p).rich,...p.opened?{opened:[...p.opened]}:{}}
  hear(w,company,p.id,report)
  p.news[p.id]=report
  // Quayside talk goes both ways, but only about the same sea.
  for(const [id,r] of Object.entries(p.news)) hear(w,company,id,r)
  for(const [id,r] of Object.entries(w.reports[company]||{})) if(PORTS[id].sea===PORTS[p.id].sea) if(!p.news[id]||p.news[id].hour<r.hour) p.news[id]=r
}
// The market as that report described it, usable by the ordinary quote functions.
export const remembered=(id,report)=>({id,stock:report.stock,fair:!!report.fair,pop:Math.round(PORTS[id].pop*report.growth),middle:report.middle,rich:report.rich})
export const visible=(w,id)=>whereabouts(w)===id||built(portOf(w,id),'warehouse')||w.ships.some(s=>s.owner==='you'&&s.port===id)

// Sight from a deck, shorter in the dark. An informer tells of raiders wherever they are.
const told=(w,s)=>s.owner==='raider'&&w.houses.bellaver?.way==='inform'&&!RAIDER_WATERS.find(r=>r.id===s.base)?.wide
export const sight=(w,s)=>(w.hour%24<5||w.hour%24>20?12:24)*(s&&!inAdriatic(s.x,s.y)?4:1)
export const seen=(w,s)=>s.owner==='you'||s.id===w.you.ship||told(w,s)||(!s.port&&w.ships.some(o=>(o.owner==='you'||o.id===w.you.ship)&&!o.port&&distance([o.x,o.y],[s.x,s.y])<sight(w,o)))

// Loading and landing share one queue per berth. Private berths are listed last.
export function handle(w,p,s,qty) {
  if(!qty) return
  p.moved+=qty
  const usable=p.berths.map((_,i)=>i).filter(i=>i<PORTS[p.id].berths||s.owner==='you'||s.owner==='client')
  const slot=s.free>w.hour&&s.berth!=null?s.berth:usable.reduce((a,b)=>p.berths[b]<=p.berths[a]?b:a)
  s.free=Math.max(w.hour,s.free,p.berths[slot])+qty/6
  s.berth=slot
  p.berths[slot]=s.free
}
// Between hold and warehouse, at cost. Positive puts ashore.
export function stow(w,p,s,good,qty) {
  const [from,fromCost,to,toCost]=qty>0?[s.cargo,s.basis,p.store,p.storeCost]:[p.store,p.storeCost,s.cargo,s.basis]
  const n=Math.abs(qty),share=Math.round(fromCost[good]*n/from[good])
  from[good]-=n; fromCost[good]-=share; to[good]+=n; toCost[good]+=share
  s.free=Math.max(s.free,w.hour)+n/12
}
export function buy(w,s,good,qty) {
  const p=portOf(w,s.port),c=w.companies[s.owner]
  let cost=0
  for(let i=0;i<qty;i++) cost+=buyAt(p,good,p.stock[good]-i)
  p.stock[good]-=qty; c.cash-=cost
  s.cargo[good]+=qty; s.basis[good]+=cost
  handle(w,p,s,qty)
  return cost
}
export function sell(w,s,good,qty) {
  const p=portOf(w,s.port),c=w.companies[s.owner]
  let gain=0
  for(let i=0;i<qty;i++) gain+=sellAt(p,good,p.stock[good]+i)
  if(s.owner==='you') gain+=favor(w,p.id,gain)
  const share=qty===s.cargo[good]?s.basis[good]:Math.round(s.basis[good]*qty/s.cargo[good])
  p.stock[good]+=qty; c.cash+=gain
  s.cargo[good]-=qty; s.basis[good]-=share
  handle(w,p,s,qty); landed(p,s.owner,qty)
  if(s.trip) { s.trip.sales+=gain; s.trip.cost+=share }
  c.earned=(c.earned||0)+gain-share
  const key=p.id+'.'+good
  if(s.owner==='you') w.sold[key]=w.hour
  else if(w.regard[s.owner]&&gain<share&&w.sold[key]>w.hour-240&&!(w.regard[s.owner].sore>w.hour-168)) { esteem(w,s.owner,-2,'undersold',{port:p.id,good}); w.regard[s.owner].sore=w.hour }
  return gain
}
export function closeTrip(w,s) {
  const t=s.trip
  if(!t||t.closed===undefined) return
  if(s.owner==='you') {
    const days=Math.max(1,(w.hour-t.hour)/24)
    w.ledger.push({hour:w.hour,ship:s.name,from:t.from,to:t.to,days:Math.round(days*10)/10,sales:t.sales,cost:t.cost,fees:t.fees,
      wages:Math.round(HULLS[s.hull].wage*days),net:t.sales-t.cost-t.fees-Math.round(HULLS[s.hull].wage*days),captain:s.captain?.name??null})
    if(w.ledger.length>60) w.ledger.shift()
  }
  s.trip=null
}

// Callings do not add up: one good navigator is enough for a ship.
export const skilled=(w,role)=>MATE_IDS.some(id=>w.mates[id]&&MATES[id].role===role)
// A companion who settled ashore keeps helping where they live. Contract: docs/peoples-and-shores.md#people
const HAVENS=Object.fromEntries(MATE_IDS.map(id=>[id,MATES[id].parts[2].at]))
export const havenOf=(w,role)=>MATE_IDS.filter(id=>MATES[id].role===role&&w.tales[id]?.[2]==='b').map(id=>HAVENS[id])
export const resident=(w,role,id)=>havenOf(w,role).includes(id)
// The companion who has settled in a port, if any.
export const guestOf=(w,port)=>MATE_IDS.find(id=>HAVENS[id]===port&&w.tales[id]?.[2]==='b')??null
// Coin a sale brings above the quote.
export const favor=(w,id,gain)=>resident(w,'broker',id)?Math.round(gain*.05):0
export const mapmaker=(w,id)=>MAPMAKERS.includes(id)||resident(w,'scholar',id)
// What a builder pays, from the price of the ground and the work.
export const buildCost=(w,id,price)=>resident(w,'surveyor',id)?Math.round(price*.75):price
export const aboard=(w,s,role)=>s.id===w.you.ship&&s.owner==='you'&&skilled(w,role)
// A navigator reads the water better than the log does.
export const pace=(w,s)=>(aboard(w,s,'navigator')?1.08:1)*(s.owner==='you'&&resident(w,'navigator',s.port??s.trip?.from)?1.08:1)
// Feet of water a ship needs now, or would need with this many loads aboard.
export const draught=(s,load=loadOf(s))=>Math.round((HULLS[s.hull].draught[0]+HULLS[s.hull].draught[1]*Math.min(1.2,load/HULLS[s.hull].cap))*10)/10
// A client's ship carries a pilot of its own.
const known=(w,s)=>s.owner==='you'?Object.keys(w.charts):s.owner==='client'?PASSAGE_IDS:w.published
const feetOf=(w,s,id)=>s.owner==='you'?w.charts[id].feet:w.depths[id]
// Ports a ship in need can make for: open water, no river to feel its way up, no ice, no old quarrel.
export const yearOf=w=>new Date(Date.UTC(1550,2,1,w.hour)).getUTCFullYear()
// The hulls of a people that this year's yards can already build.
const buildable=(w,list)=>list.filter(id=>!(HULLS[id].from>yearOf(w)))
export const traders=(w,port)=>buildable(w,FLEETS[PORTS[port].culture].trade)
export const warships=(w,flag,n)=>{ const list=buildable(w,FLEETS[PORTS[w.ports.find(p=>PORTS[p.id].flag===flag)?.id]?.culture??'latin'].war); return Array.from({length:n},(_,i)=>list[Math.min(i,list.length-1)]) }
export const havens=(w,s)=>w.ports.map(p=>p.id).filter(id=>!PORTS[id].up&&!frozen(w.hour,...MOUTH[id],HULLS[s.hull].ice)&&(s.owner!=='you'||portOf(w,id).standing>-40))
// Passages this ship may plan to use. A whole squadron needs the water of its deepest keel.
const keel=(w,s)=>Math.max(draught(s),...consorts(w,s).map(o=>draught(o)))
// One already inside a passage can always go on.
export const passable=(w,s)=>{ const inside=s.port?null:passageAt(s.x,s.y); return PASSAGE_IDS.filter(id=>id===inside||known(w,s).includes(id)&&feetOf(w,s,id)>=keel(w,s)) }
export function estimate(w,s,points) {
  let hours=0,wary=0,length=0
  const load=loadOf(s)
  for(let i=1;i<points.length;i++) {
    if(jump(points[i-1],points[i])) continue
    const a=points[i-1],b=points[i],d=distance(a,b),steps=Math.max(1,Math.ceil(d/(d>600?60:d>200?30:12)))
    const h=bearing(a,b)
    for(let k=0;k<steps;k++) {
      const x=a[0]+(b[0]-a[0])*(k+.5)/steps,y=a[1]+(b[1]-a[1])*(k+.5)/steps
      const air=wind(w,x,y),cur=current(x,y)
      const v=Math.max(.6,knotsFor(s,h,air.knots>25?1:2,air,load)*pace(w,s)+cur[0]*Math.sin(h)-cur[1]*Math.cos(h))
      hours+=d/steps/v
      if(RAIDER(x,y)) wary+=d/steps
    }
    length+=d
  }
  return {hours,length,wary:length?wary/length:0}
}
// A harbor asks more of a captain it does not know.
export const strangers=p=>p.standing<10&&p.flag!=='you'?CULTURES[PORTS[p.id].culture].strangers:1
// Ports that ask no dues, after what was done with the finished map.
const KEEPERS=Object.values(SHEETS).map(s=>s.port)
export const welcome=(w,id)=>portOf(w,id).treaty||flagOf(w,id)==='you'||(w.atlas.end==='senate'?flagOf(w,id)==='venice':w.atlas.end==='burn'&&KEEPERS.includes(id))||RIVALS.some(r=>w.houses[r]?.end==='harbor'&&COMPANIES[r].home===id)||id==='ragusa'&&ended(w,'marojevic','feed','rahel')||['mozambique','luanda','elmina'].includes(id)&&ended(w,'almeida','truth','ines')
export function quote(w,s,to,style='direct') {
  const goal=typeof to==='string'?MOUTH[to]:to
  const from=s.port?MOUTH[s.port]:[s.x,s.y],keelDeep=HULLS[s.hull].deep&&!w.pilot,open=passable(w,s)
  const path=route(from,goal,style,keelDeep,open)
  if(!path) return null
  const {hours,length,wary}=estimate(w,s,path.points)
  const won=HULLS[s.hull].ice,iced=s.port&&frozen(w.hour,...MOUTH[s.port],won)||frozen(w.hour+hours,...goal,won)
  const most=HULLS[s.hull].days*24
  // Provision half as long again as the forecast plus two days.
  const want=Math.min(most,Math.ceil(hours*1.5+48))
  const add=s.port?Math.max(0,want-s.stores):0
  const stores=Math.ceil(add/24*HULLS[s.hull].crew/11*(s.owner==='you'&&resident(w,'quartermaster',s.port)?.5:1))
  const dues=!s.port||leads(portOf(w,s.port),s.owner)||s.owner==='you'&&welcome(w,s.port)?0:Math.ceil(HULLS[s.hull].cap/(s.owner==='you'&&w.offices[s.port]?28:14)*(s.owner==='you'?strangers(portOf(w,s.port)):1))
  const typical=length/(HULLS[s.hull].speed*.66)
  return {points:path.points,length,hours,low:Math.round(Math.min(hours,typical)*.9),high:Math.round(Math.max(hours,typical)*1.2),wary,add,
    stores,dues,fee:stores+dues,wages:Math.round(HULLS[s.hull].wage*hours/24),iced,uses:open.filter(id=>path.points.some((p,i)=>i&&!jump(p,path.points[i-1])&&crosses(path.points[i-1],p,id))),short:!s.port&&s.stores<hours}
}
// A charted passage that would save the way or is the only one, but not with this load. land is the loads to put ashore first,
// or null when the bare hull is already too deep.
export function shallow(w,s,to) {
  const goal=typeof to==='string'?MOUTH[to]:to,from=s.port?MOUTH[s.port]:[s.x,s.y],deep=HULLS[s.hull].deep&&!w.pilot,open=passable(w,s),path=route(from,goal,'direct',deep,open)
  for(const id of known(w,s)) if(!open.includes(id)) {
    const short=route(from,goal,'direct',deep,[...open,id])
    if(!short||path&&short.length>path.length*.96) continue
    const feet=feetOf(w,s,id),load=loadOf(s),[light,sink]=HULLS[s.hull].draught,most=Math.floor((feet-light)/sink*HULLS[s.hull].cap+1e-6)
    return {id,feet,draught:keel(w,s),land:most>=0&&keel(w,s)===draught(s)?Math.max(1,Math.ceil(load-most)):null,saves:path?Math.round((1-short.length/path.length)*100):null}
  }
  return null
}
const crosses=(a,b,id)=>{ const n=Math.ceil(distance(a,b)/(PASSAGES[id].fine?.7:5)); for(let k=0;k<=n;k++) if(passageAt(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n)===id) return true; return false }
export const canClear=(w,owner,fee)=>cash(w,owner)>=fee||owner==='you'&&w.debt+fee-cash(w,owner)<=creditLimit(w)
export function setSail(w,s,to,style) {
  const q=quote(w,s,to,style)
  need(q,s.owner==='you'&&shallow(w,s,to)?'shoal':'noRoute'); need(!q.iced,'iced')
  const c=w.companies[s.owner]
  if(s.port) {
    if(s.owner!=='client') {
      need(canClear(w,s.owner,q.fee),'cash')
      // A captain who has put every coin into cargo leaves with the harbor dues on account.
      const owed=Math.max(0,q.fee-c.cash)
      c.cash-=q.fee-owed; if(owed) w.debt+=owed
    }
    closeTrip(w,s)
    s.stores+=q.add
    s.trip={from:s.port,to:typeof to==='string'?to:null,hour:w.hour,sales:0,cost:0,fees:s.owner==='client'?0:q.fee}
    ;[s.x,s.y]=MOUTH[s.port]
    s.port=null
    s.berth=null
  }
  s.helm=null
  s.voyage={to:typeof to==='string'?to:null,points:q.points,i:1,style}
  return q
}
export const repairQuote=(w,s)=>{
  const p=portOf(w,s.port),yard=(built(p,'ropeyard')?.7:1)*(aboard(w,s,'shipwright')?.75:1)*(s.owner==='you'&&resident(w,'shipwright',s.port)?.5:1)
  const hull=maxHull(s)-s.hp,rig=100-s.rig,hands=HULLS[s.hull].crew-s.crew
  return {hull,rig,hands,price:Math.ceil(yard*(hull*1.5+rig*.7*HULLS[s.hull].cap/40)+hands*(s.owner==='you'&&resident(w,'quartermaster',s.port)?2:4)),hours:Math.ceil(yard*(hull*.35+rig*.25))}
}
export function repair(w,s) {
  const q=repairQuote(w,s)
  w.companies[s.owner].cash-=q.price
  s.hp=maxHull(s); s.rig=100; s.crew=HULLS[s.hull].crew
  s.free=Math.max(s.free,w.hour)+q.hours
  if(s.trip) s.trip.fees+=q.price
  return q
}
export const shipValue=s=>Math.round(HULLS[s.hull].price*.62*(.35+.65*s.hp/maxHull(s))*(.7+.3*s.rig/100))+s.refit.length*70
export function removeShip(w,s) {
  const near=consorts(w,s)[0],house=s.owner!=='you'&&!isSeat(s.owner)&&w.companies[s.owner]
  if(house) house.lost=w.hour
  if(s.bond) note(w,'bondLost',{ship:s.name,n:s.bond.owed})
  w.ships=w.ships.filter(o=>o!==s)
  for(const c of w.contracts) if(c.taken&&(c.ship===s.id||c.ward===s.id)) c.broken=true
  if(w.you.ship===s.id) {
    if(near) { w.you.ship=near.id; near.join=false; near.order=null; note(w,'transferred',{ship:near.name}); return }
    // The captain reaches a friendly deck in port, otherwise the nearest harbor that will have them.
    const deck=mine(w).find(o=>o.port&&!o.captain)
    w.you.ship=deck?.id??null
    const open=havens(w,s)
    const list=open.length?open:w.ports.map(p=>p.id)
    w.you.port=deck?null:list.reduce((a,b)=>distance([s.x,s.y],MOUTH[b])<distance([s.x,s.y],MOUTH[a])?b:a)
    note(w,'rescued',{ship:s.name,port:deck?.port??w.you.port})
    chronicle(w,'rescued',{ship:s.name,port:deck?.port??w.you.port})
  }
}
export const beaconNear=(w,x,y)=>w.ports.some(p=>(built(p,'beacon')||(p.id==='zara'&&anyone(w,o=>o.story.light)))&&distance([x,y],MOUTH[p.id])<34)
export const inLee=(x,y)=>shelter(x,y)<9
// Lenders look at hulls and finished works, never at promises.
export const creditLimit=w=>{
  const hulls=mine(w).reduce((n,s)=>n+Math.max(0,shipValue(s)-(s.bond?.amount??0)),0),works=w.ports.reduce((n,p)=>n+p.works.reduce((k,b)=>k+(b.done?b.spent:0),0),0)
  return Math.floor((200+w.rank*150+hulls*.6+works*.4)/50)*50
}
export const officeIncome=(w,id)=>Math.round(portOf(w,id).pop**.45*({low:0,even:1,high:2})[w.offices[id]])
export const worksOf=type=>BUILDINGS[type]
