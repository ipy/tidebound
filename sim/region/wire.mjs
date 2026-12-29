// A captain's view as messages: everything once, then only the parts that changed. Ports and ships are sent one by one.
const parts=function*(view) {
  for(const [key,value] of Object.entries(view)) {
    if(key==='ports') for(const p of value) yield ['port/'+p.id,p]
    else if(key==='ships') { yield ['order',value.map(s=>s.id)]; for(const s of value) yield ['ship/'+s.id,s] }
    else if(value!==undefined) yield ['is/'+key,value]
  }
}
// sent remembers the text of every part the receiver holds.
export function changes(view,sent) {
  const set={},alive=new Set()
  for(const [key,value] of parts(view)) {
    const text=JSON.stringify(value)
    alive.add(key)
    if(sent.get(key)!==text) { sent.set(key,text); set[key]=value }
  }
  const drop=[...sent.keys()].filter(key=>!alive.has(key))
  for(const key of drop) sent.delete(key)
  return {set,drop}
}
export function applyTo(held,{set,drop}) {
  const next=new Map(held)
  for(const key of drop) next.delete(key)
  for(const [key,value] of Object.entries(set)) next.set(key,value)
  return next
}
export function assemble(held) {
  const view={ports:[],ships:[]}
  for(const [key,value] of held) { const at=key.indexOf('/'),kind=key.slice(0,at); if(kind==='is') view[key.slice(at+1)]=value; else if(kind==='port') view.ports.push(value) }
  view.ships=held.get('order').map(id=>held.get('ship/'+id))
  // The page plays on its own copy between messages.
  return structuredClone(view)
}
