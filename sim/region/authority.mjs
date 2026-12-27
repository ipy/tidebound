// One shared world and everyone allowed to change it. Transport, files and secrets are the host's business.
// See docs/shared-waters.md.
import {step,advance,refight,startShared,dealFloor,known} from './world.mjs'
import {decide} from './idle.mjs'
import {sit,view,waiting} from './seats.mjs'
import {seen,visible,whereabouts,remembered} from './core.mjs'
import {offing} from './coastal.mjs'
import {mood,houseReply} from './houses.mjs'
import {COMPANIES,RIVALS,SCHEMA} from './data.mjs'

export const PROTOCOL=1,PACE=[0,1,4,16],PATIENCE={decision:90_000,fight:240_000}
const LOCAL=['rivalry','counsel','deal','orders','signal','strike','settle','march','officer','recall','landed'],KEEP=200,OLD=48,RATE=20

export function createAuthority(saved) {
  let {world,revision,speed,answers,hours}=saved
  if(world.v!==SCHEMA||!world.seats) throw Error('version')
  const present=new Map(),spent=new Map(),clocks=new Map()
  let beat=0
  const seats=world.seats.map(s=>s.id)
  const keeper=()=>seats.find(id=>present.get(id))??null
  const turn=()=>{ revision++; hours.push([revision,world.hour]); if(hours.length>600) hours.splice(0,hours.length-600) }
  const told=(w,rival)=>mood(w,rival)!=='feud'&&(['warm','friend'].includes(mood(w,rival))||whereabouts(w)===COMPANIES[rival].home)
  // A fight and a decision are different things to wait for.
  const matter=id=>{ sit(world,id); return world.battle||world.assault?'fight':'decision' }
  const run=(seat,kind,payload)=>{
    if(kind==='pace') { if(seat!==keeper()) return {error:'authority'}; if(!Number.isInteger(payload.speed)||!(payload.speed in PACE)) return {error:'input'}; speed=payload.speed; return {} }
    sit(world,seat)
    if(kind==='fought') { const next=refight(world,payload); if(next.error) return next; world=next; return {} }
    if(kind==='parley') {
      const {rival,kind:ask,good,price}=payload
      if(!RIVALS.includes(rival)||whereabouts(world)!==COMPANIES[rival].home) return {error:'present'}
      if(!Number.isSafeInteger(price)||price<1||!['intel','pact'].includes(ask)) return {error:'input'}
      if(mood(world,rival)==='feud') return {error:'feud'}
      const said=houseReply(dealFloor(world,rival,ask,good),price)
      if(said.answer!=='yes') return {said}
      const next=step(world,{type:'deal',rival,kind:ask,good,price})
      if(next.error) return next
      world=next; return {said}
    }
    if(LOCAL.includes(kind)||!known(kind)) return {error:'input'}
    const next=step(world,{...payload,type:kind})
    if(next.error) return next
    world=next; return {}
  }
  return {
    seats:()=>world.seats.map(({id,name})=>({id,name})),
    enter(seat) { present.set(seat,(present.get(seat)||0)+1) },
    leave(seat) { present.set(seat,Math.max(0,(present.get(seat)||0)-1)) },
    // Answers one message. Everything the sender says about itself is ignored.
    handle(seat,message,now=Date.now()) {
      const {protocolVersion,commandId,expectedRevision,kind,payload={}}=message&&typeof message==='object'?message:{}
      const refuse=reason=>({commandId:typeof commandId==='string'?commandId.slice(0,64):null,accepted:false,revision,reason})
      if(protocolVersion!==PROTOCOL) return refuse('version')
      if(typeof commandId!=='string'||!/^[\w-]{8,64}$/.test(commandId)||typeof kind!=='string'||!payload||typeof payload!=='object'||Array.isArray(payload)) return refuse('input')
      const past=answers[seat]??=[],before=past.find(a=>a.commandId===commandId)
      if(before) return before
      const lately=(spent.get(seat)??[]).filter(t=>now-t<1000)
      if(lately.length>=RATE) return refuse('busy')
      spent.set(seat,[...lately,now])
      const at=hours.find(h=>h[0]===expectedRevision)
      if(!at||world.hour-at[1]>OLD) return refuse('stale')
      const result=run(seat,kind,payload)
      if(!result.error) turn()
      const answer=result.error?refuse(result.error):{commandId,accepted:true,revision,...result}
      past.push(answer); if(past.length>KEEP) past.shift()
      return answer
    },
    // Lets real time pass. Returns whether anything changed.
    pass(ms) {
      if(!keeper()) { beat=0; return false }
      let changed=false
      for(let guard=0;guard<40;guard++) {
        const list=waiting(world)
        for(const id of [...clocks.keys()]) if(!list.includes(id)) clocks.delete(id)
        if(!list.length) break
        let answered=false
        for(const id of list) {
          const kind=matter(id),c=clocks.get(id)?.kind===kind?clocks.get(id):{kind,left:PATIENCE[kind]}
          clocks.set(id,c); c.left-=guard?0:ms
          if(present.get(id)&&c.left>0) continue
          sit(world,id); world=decide(world); clocks.delete(id); turn(); answered=changed=true
        }
        if(!answered) return changed
      }
      beat+=Math.min(1000,ms)/1000*PACE[speed]
      while(beat>=1) { beat--; if(!advance(world,1)) { beat=0; break } turn(); changed=true }
      return changed
    },
    view:seat=>view(world,seat,{seen,visible,offing,told,remembered}),
    clock:seat=>({revision,speed,keeper:keeper()===seat?'you':keeper(),present:seats.filter(id=>present.get(id)).map(id=>id===seat?'you':id),
      waiting:[...clocks].map(([id,c])=>({who:id===seat?'you':id,kind:c.kind,left:Math.ceil(c.left/1000)}))}),
    save:()=>({world,revision,speed,answers,hours}),
    get world() { return world }
  }
}
export const found=(seed,names,rivalry=1)=>{ const world=startShared(seed,names); world.rivalry=rivalry; return {world,revision:1,speed:1,answers:{},hours:[[1,world.hour]]} }
