// The page's side of a shared world. Views arrive on one long answer, commands go out one by one.
import {applyTo,assemble} from '../sim/region/wire.mjs'
const nap=ms=>new Promise(done=>setTimeout(done,ms))

// onView(world,clock) follows every change. onLine(connected) tells when the host cannot be reached.
export function join({secret,onView,onLine,base='.',fetcher=fetch}) {
  const headers={authorization:'Bearer '+secret}
  let held=new Map(),revision=0,world=null,closed=false,late=[],queue=Promise.resolve(),cut=null
  const read=async()=>{
    cut=new AbortController()
    const response=await fetcher(base+'/sea/stream',{headers,cache:'no-store',signal:cut.signal})
    if(response.status===401) throw Object.assign(Error('authority'),{final:true})
    if(!response.ok||!response.body) throw Error('HTTP '+response.status)
    held=new Map(); let text='',quiet
    const decoder=new TextDecoder(),listen=()=>{ clearTimeout(quiet); quiet=setTimeout(()=>cut.abort(),40_000) }
    listen()
    try { for(const reader=response.body.getReader();;) {
      const {done,value}=await reader.read()
      if(done) return
      listen(); text+=decoder.decode(value,{stream:true})
      const lines=text.split('\n'); text=lines.pop()
      for(const line of lines) if(line) {
        const {clock,set,drop}=JSON.parse(line)
        if(Object.keys(set).length||drop.length||!world) { held=applyTo(held,{set,drop}); world=assemble(held) }
        revision=clock.revision
        onLine(true); onView(world,clock)
        late=late.filter(([at,go])=>at>revision||go())
      }
    } } finally { clearTimeout(quiet) }
  }
  const run=(async()=>{
    for(let wait=500;!closed;wait=Math.min(8000,wait*2)) {
      const from=Date.now()
      try { await read() } catch(e) { if(e.final) { onLine(false,e.message); return } }
      if(closed) return
      onLine(false)
      if(Date.now()-from>10_000) wait=500
      await nap(wait)
    }
  })()
  // Keeps its name through every attempt, so the host can tell a repetition from a new command.
  const deliver=async(kind,payload)=>{
    const commandId=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('')
    for(let tries=0;;tries++) {
      try {
        const response=await fetcher(base+'/sea/command',{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({protocolVersion:1,commandId,expectedRevision:revision,kind,payload}),signal:AbortSignal.timeout(10_000)})
        const answer=await response.json()
        // Told apart from a refusal by the rules: the page was behind, and has caught up by now.
        if(answer.reason==='stale'&&tries<4) { await nap(400); continue }
        if(answer.accepted&&answer.revision>revision) await new Promise(go=>{ late.push([answer.revision,go]); setTimeout(go,4000) })
        return answer
      } catch(e) { if(tries>=4||closed) return {accepted:false,reason:'offline'}; await nap(500*2**tries) }
    }
  }
  return {
    send:(kind,payload={})=>{ const next=queue.then(()=>deliver(kind,payload)); queue=next.catch(()=>{}); return next },
    close() { closed=true; cut?.abort(); return run }
  }
}
