// Unattended time. The same hourly rules, with one of two ways to meet a decision.
import {PLAIN} from './chance.mjs'
import {advance,engage,step,storm} from './world.mjs'

// What the mate does about whatever the captain has not decided.
export function decide(w) {
  if(w.assault) { storm(w,2000,true); return step(w,{type:'landed'}) }
  if(w.battle) { if(!w.battle.over) engage(w,2000,true); return step(w,{type:'settle'}) }
  return step(w,w.pending.kind==='raid'?{type:'encounter',choice:'officer'}:w.pending.kind==='chance'?{type:'chance',choice:PLAIN[w.pending.id]}:w.pending.kind==='cordon'?{type:'cordon',choice:'turn'}:w.pending.kind==='relief'?{type:'relief',choice:'officer'}:w.pending.kind==='spoils'?{type:'spoils',choice:'ransom'}:{type:'later'})
}
// Mutates and returns a world. delegated lets the mate answer and guarded stops at the first decision.
export function idle(world,hours,mode) {
  const from={hour:world.hour,cash:world.companies.you.cash,serial:world.serial}
  let w=world,done=0
  if(mode!=='paused') while(done<hours) {
    if(w.pending) { if(mode!=='delegated') break; w=decide(w); continue }
    done+=advance(w,hours-done)
  }
  return {world:w,done,left:mode==='paused'?0:hours-done,cash:w.companies.you.cash-from.cash,notes:w.notes.filter(n=>n.id>from.serial)}
}
