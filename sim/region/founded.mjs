// Towns that captains found. A town's id names its cell of water, and everything the rules know about the place
// follows from that id, so nothing but the id has to be stored or sent. See docs/peoples-and-shores.md.
export const isFounded=id=>typeof id==='string'&&/^(cove|coast)[0-9]{1,6}$/.test(id)
// sites.mjs, which reads the shape of the coast, provides the definition once it is loaded.
export const founding={define:null}
// A table of the ports of 1550 that also answers for founded towns. Its keys stay the built-in ports.
export function withFounded(table,make) {
  const known=new Map(),of=id=>{ if(!known.has(id)) known.set(id,make(id)); return known.get(id) }
  return Object.setPrototypeOf(table,new Proxy({},{get:(rest,id)=>isFounded(id)?of(id):rest[id],has:(rest,id)=>isFounded(id)?of(id)!==undefined:id in rest}))
}
