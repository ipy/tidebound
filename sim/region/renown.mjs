// A captain's name. Renown accumulates in points and lifts a rank that is never lost.
import {RANKS} from './data.mjs'
import {note,chronicle,stand} from './core.mjs'

export function earn(w,points) {
  w.fame=Math.max(0,Math.round((w.fame+points)*100)/100)
  while(w.rank<RANKS.length-1&&w.fame>=RANKS[w.rank+1].at) {
    w.rank++
    const {gift}=RANKS[w.rank]
    w.companies.you.cash+=gift
    for(const id of Object.keys(w.landed)) stand(w,id,3)
    note(w,'rank',{rank:w.rank,gift}); chronicle(w,'rank',{rank:w.rank})
  }
}
// The first time a captain stands on a quay. Home waters count for less.
export function landfall(w,id,far) {
  if(w.landed[id]!==undefined) return
  w.landed[id]=w.hour
  note(w,'landfall',{port:id})
  earn(w,far?12:5)
}
export const progress=w=>{ const from=RANKS[w.rank].at,to=RANKS[w.rank+1]?.at; return to===undefined?1:Math.max(0,Math.min(1,(w.fame-from)/(to-from))) }
