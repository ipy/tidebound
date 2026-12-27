// Local saves. The current and previous snapshots change together or not at all.
import {SCHEMA,PORT_IDS} from '../sim/region/data.mjs'
import {survey} from '../sim/region/sites.mjs'

export function digest(text) {
  let a=0x811c9dc5,b=0x9e3779b9
  for(let i=0;i<text.length;i++) { const c=text.charCodeAt(i); a=Math.imul(a^c,0x01000193); b=Math.imul(b+c,0x85ebca6b)^(b>>>13) }
  return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
}
export const seal=(world,at,settings={})=>{ const body=JSON.stringify(world); return {game:'tidebound',schema:world.v,at,settings,sum:digest(body),body} }
export function unseal(record) {
  if(record?.game!=='tidebound'||typeof record.body!=='string') throw Error('format')
  if(digest(record.body)!==record.sum) throw Error('checksum')
  const world=JSON.parse(record.body)
  // Nothing has shipped, so a save opens only in the version that wrote it.
  if(world.v!==SCHEMA||world.v!==record.schema) throw Error('version')
  if(!Array.isArray(world.ports)||!PORT_IDS.every((id,i)=>world.ports[i]?.id===id)||!world.ports.slice(PORT_IDS.length).every(p=>survey(p?.id))||!Array.isArray(world.ships)||!Number.isSafeInteger(world.hour)||!world.companies?.you) throw Error('content')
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
