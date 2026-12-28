// Several captains in one world. The rules know one captain, called you. A seat keeps each captain's own
// record, and sitting down puts it where the rules read it. A world without seats is untouched by all of this.
// See docs/shared-waters.md.
import {PORTS,GOOD_IDS,RIVALS} from './data.mjs'

const OWN=['you','notes','journal','ledger','contracts','pacts','found','done','story','fame','rank','rises','letters','landed','omen','omens','asked','cache','pilot','bounty','pending','battle','hails','stance',
  'charts','sounding','rounded','commission','siege','assault','mates','tales','atlas','houses','regard','sold','oath','offices','debt','trek','feasts','kept','carts','crimes','dues','surveys','grants','prospect']
const AT_PORT=['standing','store','storeCost','terms','let','treaty','works','held','claim','pay']
export const isSeat=owner=>typeof owner==='string'&&owner.startsWith('seat-')
const move=(from,to,key)=>{ if(from[key]===undefined) delete to[key]; else to[key]=from[key]; delete from[key] }
const rename=(o,from,to)=>{ if(from in o) { o[to]=o[from]; delete o[from] } }
function relabel(w,from,to) {
  for(const s of w.ships) if(s.owner===from) s.owner=to
  for(const p of w.ports) { if(p.flag===from) p.flag=to; if(p.founder===from) p.founder=to; rename(p.brought,from,to) }
  rename(w.companies,from,to); rename(w.reports,from,to)
}
// A new town enters every other captain's book as it stands.
export const enter=(w,p)=>{ for(const s of others(w)) s.ports[p.id]=Object.fromEntries([...AT_PORT.filter(key=>p[key]!==undefined).map(key=>[key,structuredClone(p[key])]),['works',[]],['held',null],['claim',null],['standing',0],['berths',[]]]) }
export const others=w=>w.seats?w.seats.filter(s=>s.id!==w.seat):[]
// True if any captain's own record answers the question.
export const anyone=(w,ask)=>Boolean(ask(w))||others(w).some(s=>ask(s.own))
export function sit(w,id) {
  if(!w.seats||w.seat===id) return
  const up=w.seats.find(s=>s.id===w.seat),down=w.seats.find(s=>s.id===id)
  up.own={}; up.ports={}
  for(const key of OWN) move(w,up.own,key)
  relabel(w,'you',up.id)
  for(const key of OWN) move(down.own,w,key)
  relabel(w,down.id,'you')
  for(const p of w.ports) {
    const mine=up.ports[p.id]={},next=down.ports[p.id]
    for(const key of AT_PORT) { move(p,mine,key); move(next,p,key) }
    // Private berths are listed after the public ones.
    mine.berths=p.berths.splice(PORTS[p.id].berths); p.berths.push(...next.berths)
  }
  w.seat=id; delete down.own; delete down.ports
  // Whoever looks, the ground is taken and the wells give water.
  for(const p of w.ports) p.others=others(w).flatMap(s=>s.ports[p.id].works)
}
// Run a part of the rules once for every captain, or once for a world with only one.
export function everyone(w,run) {
  if(!w.seats) return run()
  for(const s of w.seats) { sit(w,s.id); run() }
}
// Run a part that belongs to nobody, and let every captain hear of it.
export function common(w,run) {
  const from=w.serial
  run()
  if(!w.seats) return
  const news=w.notes.filter(n=>n.id>from)
  for(const s of others(w)) { s.own.notes.push(...structuredClone(news)); if(s.own.notes.length>90) s.own.notes.splice(0,s.own.notes.length-90) }
}
const attends=(own,s)=>own.you.ship===s.id||own.contracts.some(c=>c.ward===s.id)
// Ships that another captain sails or answers for.
export const foreign=(w,s)=>isSeat(s.owner)||['guild','client'].includes(s.owner)&&others(w).some(o=>attends(o.own,s))
// Whose rules a ship moves under. Houses, raiders and flags take turns between the captains.
export function seatOf(w,s) {
  if(!w.seats) return null
  if(isSeat(s.owner)) return s.owner
  if(s.owner==='you') return w.seat
  if(['guild','client'].includes(s.owner)) return others(w).find(o=>attends(o.own,s))?.id??w.seat
  if(s.owner==='crown') return holder(w,w.ports.find(p=>p.id===s.post))??others(w).find(o=>o.own.siege?.port===s.post)?.id??w.seat
  return w.seats[w.hour%w.seats.length].id
}
export const holder=(w,p)=>!w.seats||!p?null:p.flag==='you'?w.seat:isSeat(p.flag)?p.flag:null
// The clock stands while any captain has something to decide.
export const waiting=w=>w.seats?w.seats.filter(s=>s.id===w.seat?w.pending||w.battle:s.own.pending||s.own.battle).map(s=>s.id):w.pending||w.battle?['you']:[]

// Turns a fresh world into a shared one. join adds what the rules give a captain at the start.
export function together(w,names,join) {
  const blank=structuredClone(Object.fromEntries(OWN.filter(key=>w[key]!==undefined).map(key=>[key,w[key]]))),company=structuredClone(w.companies.you),reports=structuredClone(w.reports.you)
  const ports=Object.fromEntries(w.ports.map(p=>[p.id,structuredClone(Object.fromEntries(AT_PORT.map(key=>[key,p[key]])))]))
  w.seats=names.map((name,i)=>({id:'seat-'+'abcd'[i],name}))
  w.seat='seat-a'
  for(const p of w.ports) p.others=[]
  for(const s of w.seats.slice(1)) {
    s.own=structuredClone({...blank,contracts:[],notes:[]})
    s.ports=Object.fromEntries(Object.entries(ports).map(([id,p])=>[id,{...structuredClone(p),berths:[]}]))
    w.companies[s.id]=structuredClone(company); w.reports[s.id]=structuredClone(reports)
  }
  for(const s of w.seats.slice(1)) { sit(w,s.id); join(w) }
  sit(w,'seat-a')
  return w
}

// What one captain may know, in the shape the game reads. The world itself is not changed.
export function view(world,id,{seen,visible,offing,told,remembered}) {
  const w=structuredClone(world)
  sit(w,id)
  const captains=w.seats.map(s=>({id:s.id===id?'you':s.id,name:s.name})),empty=()=>Object.fromEntries(GOOD_IDS.map(g=>[g,0])),near=offing(w)
  const open=Object.fromEntries(w.ports.map(p=>[p.id,visible(w,p.id)])),sight=w.ships.filter(s=>s.port?open[s.port]:seen(w,s))
  const plans=Object.fromEntries(RIVALS.filter(r=>w.plans[r]&&told(w,r)).map(r=>[r,w.plans[r]]))
  delete w.seats; delete w.seat; delete w.lairs
  Object.assign(w,{captains,ships:sight,plans,seed:0,omen:0,omens:{},flow:Object.fromEntries(Object.keys(w.flow).map(key=>[key,typeof w.flow[key]==='number'?0:empty()]))})
  for(const c in w.companies) if(c!=='you') w.companies[c]={cash:0,arrears:0,earned:0}
  for(const c in w.reports) if(c!=='you') w.reports[c]={}
  for(const c in w.companies) if(isSeat(c)) { delete w.companies[c]; delete w.reports[c] }
  w.contracts=w.contracts.filter(c=>c.taken||open[c.port])
  // Only that the water has changed is known, not how.
  for(const key in w.depths) { const chart=w.charts[key]; w.depths[key]=!chart?-1:chart.feet===w.depths[key]?chart.feet:-1 }
  for(const p of w.ports) {
    p.news={}; p.rest={}
    if(open[p.id]) continue
    const report=w.reports.you[p.id],then=report&&remembered(p.id,report)
    Object.assign(p,{stock:then?{...then.stock}:empty(),pop:then?then.pop:PORTS[p.id].pop,middle:then?.middle,rich:then?.rich,week:null,brought:{},others:[],unmet:{},trade:0,moved:0,levied:0})
    p.berths=p.berths.map(()=>0)
    if(near!==p.id&&w.siege?.port!==p.id&&p.flag!=='you') p.guard={men:p.guard.full,full:p.guard.full}
  }
  for(const s of w.ships) if(s.owner!=='you'&&s.id!==w.you.ship&&!w.contracts.some(c=>c.ward===s.id)) {
    for(const key of ['order','trip','next','prey','cove','helm','bond','wake']) if(key in s) s[key]=null
    s.basis=empty(); s.freight=[]
    if(s.voyage) s.voyage={to:null,points:[[s.x,s.y]],i:1,style:'direct'}
    if(s.port||isSeat(s.owner)) s.cargo=empty()
  }
  return w
}
