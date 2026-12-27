// Local saves. The current and previous snapshots change together or not at all.
import {SCHEMA,FOUNDING,PORT_IDS,RANKS} from '../sim/region/data.mjs'
import {USUAL} from '../sim/region/market.mjs'
import {OPENING,cell} from '../sim/region/ground.mjs'
import {start} from '../sim/region/world.mjs'

export function digest(text) {
  let a=0x811c9dc5,b=0x9e3779b9
  for(let i=0;i<text.length;i++) { const c=text.charCodeAt(i); a=Math.imul(a^c,0x01000193); b=Math.imul(b+c,0x85ebca6b)^(b>>>13) }
  return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
}
// Old schema number to a function that returns the next one.
const OLD_LOTS=[-2,3,-3,4,-4,-5].map(c=>cell(0,c))
export const MIGRATIONS={
  // Schema 4 had six numbered lots. They were stretches of shore, and stay where they stood.
  4(old) {
    if(!Array.isArray(old.ports)||!old.ports.every(p=>OPENING[p.id]&&Array.isArray(p.works))) throw Error('content')
    return {...old,v:5,ports:old.ports.map(p=>{
      const works=p.works.map(b=>({...b,lot:typeof b.lot==='number'?OLD_LOTS[b.lot]:b.lot})),{houses,steps}=OPENING[p.id]
      // One old row of homes at Comisa held as many people as three do now.
      if(p.id===FOUNDING) { const free=[-1,-2,-3,-4,-5,-6,3,4,5,6].map(c=>cell(1,c)); for(const b of works.filter(b=>b.type==='homes'&&b.done)) for(let i=0;i<2&&free.length;i++) works.push({...b,lot:free.shift(),spent:0}) }
      return {...p,works,houses:houses.filter(i=>!works.some(b=>b.lot===i)),steps:[...steps],terms:{}}
    })}
  },
  // Schema 3 ports did not remember comfort or traffic.
  3(old) {
    if(!Array.isArray(old.ports)) throw Error('content')
    return {...old,v:4,ports:old.ports.map(p=>({...p,ease:USUAL[p.id],trade:0,moved:0}))}
  },
  // Schema 2 had no renown and nothing to meet at sea. The journal shows what the captain has already done.
  2(old) {
    if(!old.companies?.you||!Array.isArray(old.journal)||!Array.isArray(old.ports)) throw Error('content')
    const count=kind=>old.journal.filter(e=>e.kind===kind).length,done=Object.values(old.done||{}).reduce((a,b)=>a+b,0)
    const landed=Object.fromEntries(old.ports.filter(p=>p.standing!==0||p.id==='zara').map(p=>[p.id,0]))
    const fame=done*9+count('found')*15+count('story')*12+Object.keys(old.atlas?.sheets||{}).length*30+Object.keys(landed).length*5+Math.max(0,old.companies.you.earned||0)/22
    return {...old,v:3,fame:Math.round(fame),rank:RANKS.findLastIndex(r=>r.at<=fame),landed,omen:20,omens:[],cache:null}
  },
  // Schema 1 held only the Adriatic. The wide world opens around it as it would in a new game.
  1(old) {
    const fresh=start(old.seed),w={...old,v:2}
    if(!old.companies||!Array.isArray(old.ports)||!Array.isArray(old.ships)||!old.flow||!old.reports) throw Error('content')
    for(const p of w.ports) { const q=fresh.ports.find(q=>q.id===p.id); for(const key of ['stock','store','storeCost']) p[key]={...q[key],...p[key]} }
    w.ports=[...w.ports,...fresh.ports.filter(q=>!w.ports.some(p=>p.id===q.id))]
    for(const s of w.ships) for(const key of ['cargo','basis']) s[key]={...fresh.ships[0][key],...s[key]}
    for(const book of [...Object.values(w.reports),...w.ports.map(p=>p.news)]) for(const [id,r] of Object.entries(book)) r.stock={...fresh.ports.find(p=>p.id===id).stock,...r.stock}
    const shift=w.hour-fresh.hour,known=new Set(Object.keys(old.companies))
    for(const [id,c] of Object.entries(fresh.companies)) if(!w.companies[id]) { w.companies[id]=c; w.reports[id]=fresh.reports[id] }
    for(const s of fresh.ships) {
      const base=s.owner==='raider'
      if(base?w.ships.some(o=>o.base===s.base)&&['segna','strait'].includes(s.base):known.has(s.owner)) continue
      w.ships.push({...s,id:'s'+ ++w.serial,free:0,quiet:base?s.quiet+shift:0})
    }
    for(const key of Object.keys(fresh.flow)) w.flow[key]=typeof fresh.flow[key]==='number'?w.flow[key]:Object.fromEntries(Object.keys(fresh.flow[key]).map(g=>[g,w.flow[key][g]||0]))
    w.contracts=[...w.contracts,...fresh.contracts.filter(c=>!old.ports.some(p=>p.id===c.port)).map(c=>({...c,id:'c'+ ++w.serial,offer:c.offer+shift}))]
    for(const key of ['mates','atlas','offices','debt','trek','feasts']) w[key]=fresh[key]
    return w
  }
}
export const seal=(world,at,settings={})=>{ const body=JSON.stringify(world); return {game:'tidebound',schema:world.v,at,settings,sum:digest(body),body} }
export function unseal(record,migrations=MIGRATIONS,schema=SCHEMA) {
  if(record?.game!=='tidebound'||typeof record.body!=='string') throw Error('format')
  if(digest(record.body)!==record.sum) throw Error('checksum')
  let world=JSON.parse(record.body)
  if(!Number.isInteger(world.v)||world.v!==record.schema||world.v>schema) throw Error('version')
  while(world.v<schema) {
    if(!migrations[world.v]) throw Error('version')
    world=migrations[world.v](world)
  }
  if(!Array.isArray(world.ports)||world.ports.length!==PORT_IDS.length||!Array.isArray(world.ships)||!Number.isSafeInteger(world.hour)||!world.companies?.you) throw Error('content')
  return {world,at:Number(record.at)||0,settings:record.settings||{}}
}
export const RATE=60_000, CAP=30*24
// One minute away is one hour at sea. A clock set backwards yields nothing.
export const hoursAway=(at,now)=>Math.max(0,Math.min(CAP,Math.floor((now-at)/RATE)))

const wait=request=>new Promise((ok,no)=>{ request.onsuccess=()=>ok(request.result); request.onerror=()=>no(request.error) })
async function open() {
  const request=indexedDB.open('tidebound',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('saves')
  return wait(request)
}
export async function createVault() {
  const db=await open()
  // The first tab holds the lock for its lifetime. Others play without writing.
  const writable=await new Promise(done=>{
    if(!navigator.locks) return done(true)
    navigator.locks.request('tidebound-save',{ifAvailable:true},lock=>{ done(Boolean(lock)); return lock?new Promise(()=>{}):null })
  })
  return {writable,
    async load() {
      const store=db.transaction('saves').objectStore('saves')
      const [now,before]=await Promise.all([wait(store.get('current')),wait(store.get('previous'))])
      if(!now&&!before) return null
      try { return {...unseal(now),recovered:false} }
      catch(e) { if(!before) throw e; return {...unseal(before),recovered:true} }
    },
    // rotate moves the last snapshot aside. Ordinary autosaves refresh only the current one.
    async store(record,rotate) {
      if(!writable) return
      const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves')
      if(rotate) { const last=await wait(store.get('current')); if(last) store.put(last,'previous') }
      store.put(record,'current')
      await new Promise((ok,no)=>{ tx.oncomplete=ok; tx.onerror=tx.onabort=()=>no(tx.error) })
    }}
}
