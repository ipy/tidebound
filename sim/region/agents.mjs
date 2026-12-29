// Conventional planners. They use the same quotes, orders and limits as the player.
import {GOOD_IDS,GOODS,HULLS,PORT_IDS,COMPANIES,RIVALS,RAIDER_WATERS,CAPTAIN_NAMES,SHIP_NAMES,PORTS,trades,rangeOf} from './data.mjs'
import {MOUTH,route,wind,distance,bearing,isSea,maxHull,shelter} from './nav.mjs'
import {buyAt,sellAt} from './market.mjs'
import {roll,pick,between} from './random.mjs'
import {cordoned} from './coastal.mjs'
import {skillOf,berthsOf,LEAN} from './plans.mjs'
import {portOf,buy,sell,setSail,repair,repairQuote,roomIn,cargoOf,remembered,note,quote,newShip,cash,closeTrip,built,handle,shipValue,kept,wanted,stow,consorts,flagship,ended,traders} from './core.mjs'

// Best cargo from here to one destination. Mixed holds are filled greedily.
export function bestCargo(w,s,to,{reserve=0,margin=0,ahead=false}={}) {
  const p=portOf(w,s.port),known=w.reports[s.owner][to]
  if(!known||portOf(w,to).ban===s.owner) return null
  const there=remembered(to,known)
  // A careful house counts what its other ships are already taking there.
  if(ahead) { there.stock={...there.stock}; for(const o of w.ships) if(o!==s&&o.owner===s.owner&&(o.voyage?.to??o.next)===to) for(const g of GOOD_IDS) there.stock[g]+=o.cargo[g] }
  const wage=quote(w,s,to,s.order?.style||'direct')
  if(!wage) return null
  const overhead=wage.fee+wage.wages
  let purse=cash(w,s.owner)-reserve-wage.fee,room=roomIn(s),gain=0
  const lots=[]
  const pact=w.pacts.filter(x=>x.rival===s.owner&&x.until>w.hour).map(x=>x.good)
  const offers=GOOD_IDS.filter(g=>!pact.includes(g)&&trades(s.port,g)&&trades(to,g)).map(good=>{
    const own=s.owner==='you'?Math.max(0,p.store[good]-kept(p,good)):0,units=[]
    const worth=own?sellAt(p,good):0
    for(let i=0;i<Math.min(room,own+p.stock[good]);i++) {
      const cost=i<own?worth:buyAt(p,good,p.stock[good]-(i-own))
      const back=sellAt(there,good,there.stock[good]+s.cargo[good]+i)
      if(back<=cost*(1+margin/100)) break
      units.push({cost,back,own:i<own})
    }
    return {good,units,mean:units.length?units.reduce((n,u)=>n+u.back-u.cost,0)/units.length:0}
  }).filter(o=>o.units.length).sort((a,b)=>b.mean-a.mean)
  for(const {good,units} of offers) {
    let own=0,bought=0
    for(const u of units) {
      if(!room||(!u.own&&u.cost>purse)) break
      if(u.own) own++
      else { bought++; purse-=u.cost }
      room--; gain+=u.back-u.cost
    }
    if(own+bought) lots.push({good,own,bought})
  }
  return lots.length?{to,lots,gain:gain-overhead,hours:wage.hours}:null
}
export function takeCargo(w,s,plan) {
  const p=portOf(w,s.port)
  for(const {good,own,bought} of plan.lots) {
    if(own) {
      const basis=Math.round(p.storeCost[good]*own/p.store[good])
      p.store[good]-=own; p.storeCost[good]-=basis
      s.cargo[good]+=own; s.basis[good]+=basis
      handle(w,p,s,own)
    }
    if(bought) buy(w,s,good,bought)
  }
}
// Loads the owner's warehouses elsewhere on this route have asked for, less what other captains are bringing.
const coming=(w,s,id,good)=>w.ships.reduce((n,o)=>n+(o!==s&&o.owner==='you'&&o.captain&&!o.order?.why&&o.order?.stops.includes(id)?o.cargo[good]:0),0)
const ordered=(w,s,good)=>s.order.stops.filter(id=>id!==s.port).reduce((n,id)=>n+Math.max(0,wanted(portOf(w,id),good)-coming(w,s,id,good)),0)
// Supply comes before trade: own stores first, then the market within the rule's own limit.
function supply(w,s,reserve) {
  const p=portOf(w,s.port)
  let loaded=0
  for(const good of GOOD_IDS) {
    const need=Math.min(roomIn(s),ordered(w,s,good)-s.cargo[good])
    if(need<=0) continue
    const own=Math.min(need,Math.max(0,p.store[good]-kept(p,good)))
    const limit=Math.max(...s.order.stops.filter(id=>id!==s.port&&wanted(portOf(w,id),good)).map(id=>portOf(w,id).terms[good].price))
    let bought=0,purse=cash(w,'you')-reserve
    while(trades(p.id,good)&&own+bought<need&&bought<p.stock[good]) { const cost=buyAt(p,good,p.stock[good]-bought); if(cost>limit||cost>purse) break; purse-=cost; bought++ }
    if(own+bought) { takeCargo(w,s,{lots:[{good,own,bought}]}); loaded+=own+bought }
  }
  return loaded
}
const stormy=(w,s,limit)=>wind(w,...MOUTH[s.port]).knots>limit
function mend(w,s,reserve) {
  if(s.hp>maxHull(s)*.72&&s.rig>70&&s.crew>HULLS[s.hull].crew*.7) return true
  if(cash(w,s.owner)-reserve<repairQuote(w,s).price) return false
  repair(w,s)
  return true
}
const suspend=(w,s,why)=>{ s.order.why=why; note(w,'suspended',{ship:s.name,ref:s.id,port:s.port,why}) }
// One decision for a delegated vessel lying in port with its handling finished.
export function captainHour(w,s) {
  const o=s.order
  if(!o||o.why||!s.captain) return
  const p=portOf(w,s.port),limits={reserve:o.reserve,margin:o.margin}
  if(o.phase==='land') {
    if(p.standing<=-40) return suspend(w,s,'refused')
    for(const good of GOOD_IDS) {
      const put=Math.min(s.cargo[good],wanted(p,good))
      if(put) stow(w,p,s,good,put)
      if(!trades(p.id,good)) continue
      const floor=s.basis[good]/Math.max(1,s.cargo[good])*(1+o.margin/100),spare=s.cargo[good]-ordered(w,s,good)
      let n=0
      while(n<spare&&sellAt(p,good,p.stock[good]+n)>=floor) n++
      if(n) sell(w,s,good,n)
    }
    o.i=(o.stops.indexOf(s.port)+1)%o.stops.length
    o.phase='load'
    return
  }
  if(!mend(w,s,0)) return suspend(w,s,'repair')
  if(stormy(w,s,s.captain.trait==='bold'?34:27)) return
  const to=o.stops[o.i]
  if(to===s.port) return suspend(w,s,'stops')
  if(cordoned(w,to)) return
  const sent=supply(w,s,o.reserve),plan=bestCargo(w,s,to,limits)
  if(plan&&plan.gain>0) { takeCargo(w,s,plan); o.idle=0 }
  else if(sent) o.idle=0
  else o.idle=(o.idle||0)+1
  if(o.idle>o.stops.length*2) return suspend(w,s,cargoOf(s)?'floor':'margin')
  const q=quote(w,s,to,o.style)
  if(q?.iced) return
  if(!q||cash(w,'you')<q.fee) return suspend(w,s,q?'funds':'noRoute')
  o.phase='sail'
}
// What the next cargo from there might bring in an hour, by the house's own reports. Only the most careful look this far.
function onward(w,s,from) {
  const book=w.reports[s.owner],here=remembered(from,book[from])
  let best=0
  for(const to of rangeOf(s.owner)) if(to!==from&&book[to]) {
    const there=remembered(to,book[to]),hours=distance(MOUTH[from],MOUTH[to])/4+30
    for(const g of GOOD_IDS) if(trades(from,g)&&trades(to,g)) best=Math.max(best,(sellAt(there,g,there.stock[g]+15)-buyAt(here,g,Math.max(0,here.stock[g]-15)))*HULLS[s.hull].cap*.5/hours)
  }
  return best*.3
}
export function rivalHour(w,s) {
  const c=w.companies[s.owner],skill=skillOf(w,s.owner),plan=w.plans[s.owner]
  if(s.quiet>w.hour) return
  if(cargoOf(s)&&!s.landed) {
    for(const good of GOOD_IDS) if(trades(s.port,good)) {
      const floor=s.basis[good]/Math.max(1,s.cargo[good])*(s.waits>2?0:.82)
      const p=portOf(w,s.port)
      let n=0
      while(n<s.cargo[good]&&sellAt(p,good,p.stock[good]+n)>=floor) n++
      if(n) sell(w,s,good,n)
    }
    s.landed=true
    return
  }
  mend(w,s,0)
  if(s.free>w.hour||stormy(w,s,30)||cordoned(w,s.port)) return
  let options=rangeOf(s.owner).filter(id=>id!==s.port&&!cordoned(w,id)).map(id=>bestCargo(w,s,id,{reserve:Math.max(60,plan?.kind==='save'?Math.round(c.cash/3):0)+(c.arrears||0),ahead:skill>2})).filter(Boolean)
  // Skilled houses compare by the day.
  const spite=id=>(w.regard[s.owner]?.n??0)<=-40&&built(portOf(w,id),'warehouse')?1.3:1
  const lean=id=>plan?.kind==='court'&&plan.port===id?LEAN:1
  const score=o=>spite(o.to)*lean(o.to)*(skill>1?o.gain/(o.hours+30)+(skill>3?onward(w,s,o.to):0):o.gain)*(1+(roll(w)-.5)*(4-skill)*.12)
  options=options.filter(o=>o.gain>8).map(o=>({...o,score:score(o)})).sort((a,b)=>b.score-a.score)
  if(options[0]&&!cargoOf(s)) {
    takeCargo(w,s,options[0])
    s.next=options[0].to; s.waits=0
    return
  }
  if(s.next&&s.next!==s.port) return
  s.waits=(s.waits||0)+1
  s.quiet=w.hour+20
  if(s.waits>2) s.next=pick(w,rangeOf(s.owner).filter(id=>id!==s.port&&!PORTS[id].young))
}
export function departures(w,s) {
  if(s.owner==='you'&&s.order?.phase==='sail'&&!s.order.why&&s.captain) {
    try { setSail(w,s,s.order.stops[s.order.i],s.order.style); s.order.phase='land' }
    catch(e) { if(!e.code) throw e; if(e.code!=='iced') suspend(w,s,e.code==='cash'?'funds':'noRoute') }
  } else if(RIVALS.includes(s.owner)&&s.next&&s.next!==s.port&&!cordoned(w,s.port)) {
    if(cordoned(w,s.next)) { s.next=null; return }
    const plain=quote(w,s,s.next,'direct'),style=w.plans[s.owner]?.kind==='guard'||skillOf(w,s.owner)>2&&plain?.wary>.1?'wide':'direct',q=style==='wide'?quote(w,s,s.next,style):plain
    if(q&&cash(w,s.owner)>=q.fee) { setSail(w,s,s.next,style); s.next=null; s.landed=false }
    else s.quiet=w.hour+48
  }
}
export function rivalWeek(w) {
  for(const id of RIVALS) {
    const c=w.companies[id],fleet=w.ships.filter(s=>s.owner===id),{home}=COMPANIES[id],plan=w.plans[id]?.kind
    // Partners draw profits, so no house hoards without limit.
    if(c.cash>5000) { const draw=Math.floor((c.cash-5000)*.06+Math.max(0,c.cash-12000)*.3); c.cash-=draw; w.flow.loans-=draw }
    const broke=c.cash<(fleet.length?60:HULLS[traders(w,home)[0]].price+150)&&fleet.length<2
    c.idle=broke?(c.idle||0)+7:0
    if(c.idle>=42) {
      // Recorded outside financing, never a hidden subsidy.
      const loan=(fleet.length?500:900)-c.cash+c.arrears
      w.flow.loans+=loan
      c.cash+=loan; c.idle=0
      note(w,'refinanced',{rival:id})
    }
    // A house in arrears sells a hull before it stops trading.
    const spare=c.arrears>60&&fleet.length>1&&fleet.find(s=>s.port&&!cargoOf(s))
    if(spare) {
      c.cash+=shipValue(spare)
      w.ships=w.ships.filter(s=>s!==spare)
      note(w,'rivalSold',{rival:id})
      continue
    }
    const at=fleet.find(s=>s.port&&PORTS[s.port].sells.length)?.port??(fleet.length?null:home)
    if(!at||fleet.length>=berthsOf(w,id)||plan==='save'&&fleet.length) continue
    const options=traders(w,at).filter(h=>c.cash>HULLS[h].price*(fleet.length?plan==='grow'?1.3:1.9:1)+150)
    const hull=options.at(-1)
    if(!hull) continue
    c.cash-=HULLS[hull].price
    newShip(w,id,hull,freshName(w),MOUTH[at],at)
    if(fleet.length) note(w,'rivalShip',{rival:id,hull,port:at})
  }
}
export function freshName(w) {
  const free=SHIP_NAMES.filter(n=>!w.ships.some(s=>s.name===n))
  return free.length?pick(w,free):pick(w,SHIP_NAMES)+' '+between(w,2,99)
}
export const freshCaptain=w=>({name:pick(w,CAPTAIN_NAMES.filter(n=>!w.ships.some(s=>s.captain?.name===n))),trait:pick(w,['cautious','steady','bold'])})

// Raiders sail crowded, whatever the hull.
export const PACK=46
// Raiders keep to their waters, need stores, and chase only what they can see.
export function raiderHour(w,s) {
  const water=RAIDER_WATERS.find(r=>r.id===s.base)
  const air=wind(w,s.x,s.y),dark=w.hour%24<6||w.hour%24>19
  if(s.quiet>w.hour) { s.prey=null; s.voyage=null; return }
  if(s.crew<20||s.hp<20) {
    // Refit in a home cove, out of play for ten days.
    s.quiet=w.hour+240*lull(w,s.base); s.crew=PACK; s.hp=HULLS[s.hull].hp; s.rig=100
    ;[s.x,s.y]=s.cove
    return
  }
  // Out on the wide sea a pack stirs only when some ship could possibly cross its path.
  if(water.wide&&!w.ships.some(o=>!o.port&&!['raider','crown'].includes(o.owner)&&distance([o.x,o.y],water.at)<water.r+260)) { s.prey=null; s.voyage=null; return }
  const sight=(dark?6:13)*(air.knots>26?.6:1)*(water.wide?2:ended(w,'bellaver','tell','haas')?.75:1)
  const truce=s.base==='wokou'&&ended(w,'lin','seal','wei')
  const safe=o=>w.ports.some(p=>distance([o.x,o.y],MOUTH[p.id])<(built(p,'battery')?20:PORTS[p.id].young?2:6))
  const prey=w.ships.filter(o=>!o.port&&!(truce&&o.owner==='you')&&!['raider','client','crown'].includes(o.owner)&&(o.spared||0)<w.hour&&distance([s.x,s.y],[o.x,o.y])<sight&&!safe(o))
    .filter(o=>distance([o.x,o.y],water.at)<water.r+16&&strength(w,o)<20)
    .sort((a,b)=>distance([s.x,s.y],[a.x,a.y])-distance([s.x,s.y],[b.x,b.y]))[0]
  s.prey=prey?.id??null
  if(prey) {
    const path=route([s.x,s.y],[prey.x,prey.y])
    if(path) s.voyage={to:null,points:path.points,i:1}
  } else if(!s.voyage) {
    if(air.knots>30) return
    for(let i=0;i<8;i++) {
      const a=roll(w)*2*Math.PI,r=Math.sqrt(roll(w))*water.r
      const goal=[water.at[0]+Math.cos(a)*r,water.at[1]+Math.sin(a)*r]
      const path=isSea(...goal)&&shelter(...goal)>2?route([s.x,s.y],goal):null
      if(path) { s.voyage={to:null,points:path.points,i:1}; break }
    }
  }
}
// How much longer a beaten pack stays away once its anchorage is known.
export const lull=(w,base)=>base==='wokou'&&ended(w,'lin','sell')?3:1
// A squadron counts as one target.
const strength=(w,o)=>{ const lead=o.join?flagship(w):o; return lead?[lead,...consorts(w,lead)].reduce((n,s)=>n+HULLS[s.hull].guns,0):HULLS[o.hull].guns }
export const facing=(s)=>s.voyage?bearing([s.x,s.y],s.voyage.points[s.voyage.i]):s.heading
export const valueOf=s=>GOOD_IDS.reduce((n,g)=>n+s.cargo[g]*GOODS[g].base,0)
export {closeTrip}
