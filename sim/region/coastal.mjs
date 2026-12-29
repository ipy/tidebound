// War between flags, and what a captain can take from the sea. Contract: docs/sea-power.md
import {anyone,common,others,isSeat} from './seats.mjs'
import {PORTS,HULLS,FEUDS} from './data.mjs'
import {MOUTH,distance,route,gunsOf,inAdriatic,DOCKING,nearestPort,maxHull} from './nav.mjs'
import {need,harbors,portOf,shipOf,flagship,note,chronicle,stand,newShip,setSail,built,consorts,flagPorts,whereabouts,shipValue,roomIn,warships,resident} from './core.mjs'
import {createAssault,fight,standing as afoot} from './assault.mjs'
import {freshName} from './agents.mjs'
import {between,pick,roll} from './random.mjs'
import {earn} from './renown.mjs'

export const LEVY=8,NEAR=id=>Math.max(6,DOCKING(id)*1.6)
export const garrison=p=>Math.max(16,Math.round(p.pop**.55))
export const wallsOf=p=>Math.round(40+p.guard.full*.5+(built(p,'battery')&&p.flag==='you'?30:0))
export const musterOf=p=>Math.round(p.pop**.5)
export const troops=(w,s=flagship(w))=>s?[s,...consorts(w,s)].reduce((n,o)=>n+(o.troops||0),0):0
export const squadGuns=(w,s)=>[s,...consorts(w,s)].reduce((n,o)=>n+gunsOf(o),0)
export const squadPowder=(w,s)=>[s,...consorts(w,s)].reduce((n,o)=>n+o.cargo.powder,0)
export const atWar=(w,a,b)=>w.wars.some(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a))
export const enemies=(w,flag)=>w.wars.flatMap(x=>x.a===flag?[x.b]:x.b===flag?[x.a]:[])
export const lawful=(w,flag)=>w.commission?.against===flag
export const ransomOf=p=>Math.round(p.pop**.62*6)
export const rewardOf=p=>800+p.guard.full*24
export const recognition=p=>Math.round(500+p.pop**.6*8)
export const conquerable=p=>!PORTS[p.id].young&&p.flag!=='you'&&!isSeat(p.flag)

// ---- wars between flags ----
export function warWeek(w) {
  w.wars=w.wars.filter(x=>{
    if(x.until>w.hour) return true
    note(w,'peace',{a:x.a,b:x.b})
    for(const o of [w,...others(w).map(s=>s.own)]) if(o.commission&&[x.a,x.b].includes(o.commission.issuer)&&[x.a,x.b].includes(o.commission.against)) o.commission=null
    return false
  })
  for(const c of w.cordons.filter(c=>c.until<=w.hour||!atWar(w,c.by,portOf(w,c.port).flag))) lift(w,c)
  if(w.wars.length<2&&roll(w)<.055) {
    const open=FEUDS.filter(([a,b])=>!atWar(w,a,b)&&flagPorts(w,a).length&&flagPorts(w,b).length)
    if(open.length) {
      const [a,b]=pick(w,open)
      w.wars.push({a,b,until:w.hour+24*between(w,120,270)})
      note(w,'war',{a,b})
      cordon(w,a,b)
    }
  }
}
// One side lies off a port of the other, near enough to its own harbors to keep the sea.
function cordon(w,a,b) {
  const options=[[a,b],[b,a]].flatMap(([by,of])=>flagPorts(w,of).filter(id=>{
    const p=portOf(w,id)
    return PORTS[id].pop<70000&&!PORTS[id].young&&(id!=='zara'||w.rank>2)&&!anyone(w,o=>o.siege?.port===p.id)&&flagPorts(w,by).some(o=>PORTS[o].sea===PORTS[id].sea)
  }).map(port=>({port,by})))
  if(!options.length) return
  const {port,by}=pick(w,options),[x,y]=MOUTH[port],c={port,by,until:w.hour+24*between(w,42,77),ships:[]}
  for(const hull of warships(w,by,2)) {
    const s=newShip(w,'crown',hull,freshName(w),[x,y])
    Object.assign(s,{colors:by,stores:1e7,post:port}); c.ships.push(s.id)
  }
  w.cordons.push(c)
  note(w,'cordon',{port,flag:by})
}
function lift(w,c) {
  w.cordons=w.cordons.filter(o=>o!==c)
  w.ships=w.ships.filter(s=>!c.ships.includes(s.id))
  note(w,'cordonOver',{port:c.port})
}
export const cordoned=(w,id)=>anyone(w,o=>o.siege?.port===id)||w.cordons.some(c=>c.port===id)
// Ships that watch a port may sight a stranger near it. By night they mostly do not.
export function watchHour(w) {
  for(const c of [...w.cordons]) {
    c.ships=c.ships.filter(id=>shipOf(w,id))
    if(!c.ships.length) { common(w,()=>lift(w,c)); continue }
    if(w.pending||w.battle) return
    const dark=w.hour%24<6||w.hour%24>19,reach=inAdriatic(...MOUTH[c.port])?8:26
    for(const s of w.ships.filter(o=>o.owner==='you'&&!o.port&&(o.spared||0)<w.hour&&distance([o.x,o.y],MOUTH[c.port])<reach)) {
      if(w.commission?.issuer===c.by||s.join) continue
      if(roll(w)>(dark?.13:.42)*(HULLS[s.hull].cap>50?1.25:.85)) continue
      if(s.id===w.you.ship) { w.pending={kind:'cordon',port:c.port,by:c.by,foes:c.ships.filter(id=>shipOf(w,id)?.crew>12)}; if(!w.pending.foes.length) w.pending=null; else note(w,'challenged',{port:c.port,flag:c.by}); return }
      // A captain alone answers the challenge, is searched, and loses a day.
      s.hove=w.hour+22; s.spared=w.hour+72
    }
  }
}

// ---- the captain's own siege ----
export const offing=w=>{ const s=flagship(w); if(!s||s.port||s.owner!=='you') return null; const id=nearestPort(s.x,s.y,harbors(w)); return distance([s.x,s.y],MOUTH[id])<NEAR(id)?id:null }
export function outrage(w,flag,hard) {
  const just=lawful(w,flag)
  for(const p of w.ports) if(p.flag===flag) p.standing=Math.min(p.standing,-hard)
    else if(!just&&p.flag!=='you') stand(w,p.id,-6)
  if(!just) w.crimes=(w.crimes||0)+1
}
export function invest(w) {
  const id=offing(w),s=flagship(w)
  need(id,'far'); need(!anyone(w,o=>o.siege?.port===id)&&!w.siege,'busy')
  const p=portOf(w,id)
  need(conquerable(p),'gone'); need(squadGuns(w,s)>=12,'weak')
  outrage(w,p.flag,55)
  const sister=flagPorts(w,p.flag).filter(o=>o!==id&&PORTS[o].sea===PORTS[id].sea)
  w.siege={port:id,since:w.hour,fire:false,walls:wallsOf(p),relief:sister.length?w.hour+24*between(w,7,14):null,beaten:false}
  s.voyage=null; s.helm=null
  w.ships.filter(o=>o.owner==='crown'&&o.post===id).forEach(o=>{ o.quiet=0 })
  note(w,'siege',{port:id}); chronicle(w,'siege',{port:id})
}
export function liftSiege(w,why='lifted') { if(!w.siege) return; note(w,'siegeOver',{port:w.siege.port,why}); w.siege=null }
// How ready the town is to hold out, from 0 to 1. Every part is something the captain can change.
export function resolve(w,id=w.siege?.port) {
  const p=portOf(w,id),g=w.siege,force=Math.min(1.2,troops(w)/Math.max(1,p.guard.men))
  return Math.max(0,Math.min(1,.2+.4*(g?g.walls/wallsOf(p):1)+.3*Math.min(1,p.guard.men/p.guard.full)+.3*Math.min(1,p.supply)-.3*force-(g?.beaten?.2:0)))
}
export const ASKS={ransom:.8,treaty:.6,yield:.35}
export function siegeHour(w) {
  const g=w.siege,s=flagship(w)
  if(!g) return
  if(!s||s.port||distance([s.x,s.y],MOUTH[g.port])>NEAR(g.port)) return liftSiege(w)
  const p=portOf(w,g.port),light=w.hour%24>5&&w.hour%24<20
  if(g.fire&&light&&g.walls>0) {
    const line=[s,...consorts(w,s)],guns=squadGuns(w,s)
    p.rest.powder_out=(p.rest.powder_out||0)+guns/46
    while(p.rest.powder_out>=1) {
      p.rest.powder_out--
      const from=line.find(o=>o.cargo.powder>0)
      if(!from) { g.fire=false; note(w,'dry',{port:g.port}); break }
      from.basis.powder-=Math.round(from.basis.powder/from.cargo.powder); from.cargo.powder--; w.flow.used.powder++
    }
    if(g.fire) {
      const part=g.walls/wallsOf(p),hit=line[Math.floor(roll(w)*line.length)]
      g.walls=Math.max(0,g.walls-guns*.11*(.7+.6*roll(w)))
      hit.hp=Math.max(maxHull(hit)*.12,hit.hp-p.guard.men*.032*part*2*roll(w)); hit.rig=Math.max(12,hit.rig-p.guard.men*.02*part*roll(w))
      if(g.walls<=0) { g.fire=false; note(w,'breach',{port:g.port}) }
    }
  }
  if(g.relief&&g.relief<=w.hour) { g.relief=null; send(w,p,p.flag,'relief') }
}
// A flag's own ships, carrying soldiers from its nearest other harbor.
function send(w,p,flag,why) {
  const from=flagPorts(w,flag).filter(id=>id!==p.id&&!cordoned(w,id)&&route(MOUTH[id],MOUTH[p.id])).sort((a,b)=>distance(MOUTH[a],MOUTH[p.id])-distance(MOUTH[b],MOUTH[p.id]))[0]
  if(!from) return false
  const size=Math.max(p.guard.full,PORTS[p.id].young?60:0),[line,escort]=warships(w,flag,2),hulls=size<100?[escort]:size<300?[line,escort]:[line,line,escort]
  hulls.forEach((hull,i)=>{
    const s=newShip(w,'crown',hull,freshName(w),MOUTH[from])
    Object.assign(s,{colors:flag,stores:1e7,troops:Math.min(200,Math.round(size*(why==='relief'?.4:.85)/hulls.length)),post:p.id,errand:why})
    setSail(w,s,p.id,'direct')
    s.lag=i
  })
  note(w,why==='relief'?'reliefSails':'returning',{port:p.id,flag})
  return true
}
// Relief and counterattack both have to pass a squadron that lies off the port.
export function crownHour(w) {
  const s=flagship(w)
  if(!s||s.port||w.pending||w.battle) return
  const near=w.ships.filter(o=>o.owner==='crown'&&o.errand&&!o.port&&(o.spared||0)<w.hour&&distance([o.x,o.y],[s.x,s.y])<(inAdriatic(s.x,s.y)?6:20))
  const foes=near.filter(o=>w.siege?.port===o.post||portOf(w,o.post).flag==='you'&&distance([s.x,s.y],MOUTH[o.post])<NEAR(o.post))
  if(foes.length) { w.pending={kind:'relief',port:foes[0].post,foes:foes.map(o=>o.id)}; note(w,'reliefSeen',{port:foes[0].post}) }
}
export function crownDocks(w,s) {
  const p=portOf(w,s.port)
  w.ships=w.ships.filter(o=>o!==s)
  if(s.errand==='relief') { if(p.flag===s.colors) p.guard.men=Math.min(p.guard.full*1.3,p.guard.men+(s.troops||0)); if(w.siege?.port===p.id) liftSiege(w,'relieved'); return }
  if(s.errand!=='retake'||p.flag!=='you') return
  // The whole force lands together, on the last ship.
  p.held.ashore=(p.held.ashore||0)+(s.troops||0)
  if(w.ships.some(o=>o.owner==='crown'&&o.errand==='retake'&&o.post===p.id&&!o.port)) return
  const force=p.held.ashore; p.held.ashore=0
  if(!force) return
  if(p.guard.men<4) return lose(w,p)
  const b=createAssault({port:p,men:force,defenders:p.guard.men,walls:1,place:'quay',night:w.hour%24<6,battery:built(p,'battery'),mine:1,seed:Math.floor(roll(w)*2**32)})
  if(whereabouts(w)===p.id&&!w.pending&&!w.battle) { w.assault=b; b.port=p.id; w.pending={kind:'assault'}; note(w,'defend',{port:p.id}); return }
  b.port=p.id
  while(!b.over) fight(b)
  endAssault(w,b)
}

// ---- ashore ----
export function land(w,place) {
  const g=w.siege
  need(g,'far'); need(['quay','beach'].includes(place),'input')
  const men=troops(w),p=portOf(w,g.port)
  need(men>=20,'troops')
  const b=createAssault({port:p,men,defenders:Math.max(1,Math.round(p.guard.men)),walls:g.walls/wallsOf(p),place,night:w.hour%24<6||w.hour%24>20,battery:built(p,'battery'),seed:Math.floor(roll(w)*2**32)})
  b.port=p.id
  w.assault=b; w.pending={kind:'assault'}
}
// Apply one finished fight ashore exactly once.
export function endAssault(w,b) {
  const p=portOf(w,b.port),s=flagship(w),left=[0,1].map(side=>afoot(b,side))
  if(w.assault===b) { w.assault=null; w.pending=null }
  const data={port:p.id,lost:Math.round(b.lost[b.mine]),killed:Math.round(b.lost[1-b.mine])}
  if(b.mine===0) {
    share(w,s,left[0])
    p.guard.men=left[1]
    if(b.over==='taken') { p.guard.men=0; note(w,'stormed',data); chronicle(w,'stormed',data); earn(w,30); w.pending={kind:'spoils',port:p.id}; return }
    note(w,'repelled',data); chronicle(w,'repelled',data)
    return
  }
  p.guard.men=left[1]
  if(b.over==='taken') return lose(w,p)
  p.held.beaten++; earn(w,25)
  note(w,'heldOff',data); chronicle(w,'heldOff',data)
  if(p.held.beaten>1) { p.held.known=true; note(w,'recognized',{port:p.id}) } else p.held.next=w.hour+24*between(w,60,120)
}
// Survivors go back to the ships they came from, in proportion.
function share(w,lead,left) {
  const line=[lead,...consorts(w,lead)].filter(o=>o.troops),all=line.reduce((n,o)=>n+o.troops,0)
  let rest=Math.min(left,all)
  line.forEach((o,i)=>{ const n=i===line.length-1?rest:Math.min(rest,Math.round(o.troops*left/all)); o.troops=n; rest-=n })
}
export function summon(w,ask) {
  const g=w.siege
  need(g&&Object.hasOwn(ASKS,ask),'input')
  need(resolve(w)<ASKS[ask],'defiant')
  if(ask==='yield') { note(w,'yielded',{port:g.port}); chronicle(w,'yielded',{port:g.port}); w.pending={kind:'spoils',port:g.port}; portOf(w,g.port).guard.men=0; earn(w,20); return }
  settleTown(w,portOf(w,g.port),ask)
}
export const choices=(w,p)=>['ransom','treaty',...(w.commission?.against===p.flag?['cede']:[]),...(troops(w)>=10?['hold']:[])]
export function spoils(w,choice) {
  need(w.pending?.kind==='spoils','input')
  const p=portOf(w,w.pending.port)
  need(choices(w,p).includes(choice),'troops')
  w.pending=null
  settleTown(w,p,choice)
}
function settleTown(w,p,how) {
  const old=p.flag,c=w.companies.you
  let n=0
  if(how==='ransom') { n=ransomOf(p); c.cash+=n; w.flow.loans+=n }
  if(how==='treaty') { p.treaty=true; p.standing=Math.max(p.standing,5) }
  if(how==='cede') {
    n=rewardOf(p); c.cash+=n; w.flow.loans+=n
    p.flag=w.commission.issuer; p.standing=20
    for(const id of flagPorts(w,p.flag)) if(id!==p.id) stand(w,id,18)
    earn(w,40)
  }
  if(how==='hold') {
    p.flag='you'; p.standing=0; p.treaty=false; w.offices[p.id]='even'
    p.held={foe:old,since:w.hour,next:w.hour+24*between(w,45,90),beaten:0,known:false}
    const s=flagship(w),men=Math.max(10,Math.floor(troops(w)/2))
    move(w,s,-men); p.guard.men=men
    earn(w,60)
  }
  if(how!=='hold') p.guard.men=Math.max(p.guard.men,Math.round(p.guard.full*.3))
  note(w,'settled',{port:p.id,how,n}); chronicle(w,'settled',{port:p.id,how,n})
  w.siege=null
}
// Positive takes soldiers aboard the squadron, negative puts them ashore.
function move(w,s,n) {
  const line=[s,...consorts(w,s)]
  let left=Math.abs(n)
  for(const o of line) {
    const k=Math.min(left,n>0?Math.max(0,roomIn(o)*4):o.troops||0)
    o.troops=(o.troops||0)+Math.sign(n)*k; left-=k
  }
  need(!left,n>0?'room':'troops')
}
export function levy(w,n) {
  const at=whereabouts(w),s=flagship(w),p=at&&portOf(w,at)
  need(s?.port&&s.owner==='you','present'); need(Number.isSafeInteger(n)&&n&&Math.abs(n)<=400,'input')
  if(n>0) {
    need(p.standing>=0,'standing'); need((p.levied||0)+n<=musterOf(p),'men'); need(w.companies.you.cash>=n*LEVY,'cash')
    w.companies.you.cash-=n*LEVY; p.levied=(p.levied||0)+n
  }
  move(w,s,n)
}
// Between the squadron and the walls of a port the captain holds.
export function garrisonTo(w,n) {
  const at=whereabouts(w),p=at&&portOf(w,at),s=flagship(w)
  need(p?.flag==='you'&&s?.port,'present'); need(Number.isSafeInteger(n)&&n&&(n>0||p.guard.men+n>=0),'input')
  move(w,s,-n); p.guard.men+=n
}
function lose(w,p) {
  p.flag=p.held.foe; p.held=null; if(p.founder==='you') { p.founder=null; p.fund=0 } p.guard.men=Math.round(p.guard.full*.5); p.standing=-45
  delete w.offices[p.id]
  note(w,'lostPort',{port:p.id}); chronicle(w,'lostPort',{port:p.id})
}
export function recognize(w,id) {
  const p=portOf(w,id)
  need(p?.held&&!p.held.known,'gone'); need(w.companies.you.cash>=recognition(p),'cash')
  need(!w.ships.some(s=>s.owner==='crown'&&s.errand==='retake'&&s.post===id),'late')
  w.companies.you.cash-=recognition(p); w.flow.loans-=recognition(p)
  p.held.known=true
  note(w,'recognized',{port:id}); chronicle(w,'recognized',{port:id})
}
// Coin and an apology, once the guns are quiet.
export const amendsOf=(w,flag)=>{ const sore=flagPorts(w,flag).map(id=>portOf(w,id)).filter(p=>p.standing<-10); return sore.length?200+Math.round(sore.reduce((n,p)=>n-10-p.standing,0)*7):0 }
export function amends(w,flag) {
  const price=amendsOf(w,flag)
  need(whereabouts(w),'atSea'); need(price,'gone'); need(!w.siege&&w.commission?.against!==flag&&!w.ports.some(p=>p.held?.foe===flag&&!p.held.known),'war')
  need(w.companies.you.cash>=price,'cash')
  w.companies.you.cash-=price; w.flow.loans-=price
  for(const id of flagPorts(w,flag)) { const p=portOf(w,id); p.standing=Math.max(p.standing,-10) }
  note(w,'amended',{flag})
}
export const offers=w=>{ const at=whereabouts(w); return at&&!w.commission?enemies(w,portOf(w,at).flag):[] }
export function enlist(w,against) {
  need(offers(w).includes(against),'gone'); const p=portOf(w,whereabouts(w))
  need(w.rank>=2,'rank'); need(p.standing>=10,'standing')
  w.commission={issuer:p.flag,against,since:w.hour}
  note(w,'enlisted',{flag:p.flag,foe:against}); chronicle(w,'enlisted',{flag:p.flag,foe:against})
}
export function garrisonDay(w,p) {
  const g=p.guard
  if(cordoned(w,p.id)&&p.supply<.45) g.men=Math.max(0,g.men*.955)
  else if(p.flag!=='you'&&!isSeat(p.flag)&&g.men<g.full) g.men=Math.min(g.full,g.men+g.full*.012)
}
export function garrisonWeek(w,p) {
  p.guard.full=Math.round(garrison(p)*(anyone(w,o=>resident(o,'gunner',p.id))?1.5:1)); p.levied=Math.max(0,(p.levied||0)-Math.ceil(musterOf(p)/4))
  // A crown that claims this shore hears of the town in time, and counts it as taken from it.
  if(p.claim&&p.claim.at<=w.hour&&p.flag==='you') {
    p.held={foe:p.claim.by,since:w.hour,next:w.hour+24*between(w,60,110),beaten:0,known:false}
    p.claim=null; note(w,'claimed',{port:p.id,flag:p.held.foe}); chronicle(w,'claimed',{port:p.id,flag:p.held.foe})
  }
  const h=p.held
  if(!h) return
  stand(w,p.id,(p.supply-.6)*4+(p.standing<0?1:0))
  if(p.standing<-20||p.supply<.35) { p.guard.men=Math.floor(p.guard.men*.88); note(w,'unrest',{port:p.id}) }
  if(p.guard.men<4&&!PORTS[p.id].young) return lose(w,p)
  if(!h.known&&h.next<=w.hour&&!w.ships.some(s=>s.owner==='crown'&&s.post===p.id)) { h.next=w.hour+24*150; if(!send(w,p,h.foe,'retake')) h.known=true }
}
// After a fight at sea that decided whether help gets through.
export function afterBattle(w,foes,won) {
  const met=foes.filter(s=>s.owner==='crown')
  if(!met.length) return
  const alive=met.map(s=>shipOf(w,s.id)).filter(Boolean),aid=met.some(s=>s.errand)
  if(!aid) return
  if(won||!alive.length) {
    // Beaten ships turn for home and are not seen again.
    w.ships=w.ships.filter(s=>!alive.includes(s))
    const id=met[0].post,p=portOf(w,id)
    if(w.siege?.port===id) w.siege.beaten=true
    if(met[0].errand==='retake'&&p.held&&!w.ships.some(s=>s.errand==='retake'&&s.post===id)) { p.held.beaten++; if(p.held.beaten>1) { p.held.known=true; note(w,'recognized',{port:id}) } else p.held.next=w.hour+24*between(w,60,120) }
  } else if(w.siege) liftSiege(w,'relieved')
}
export const prizeOf=s=>Math.round(shipValue(s)*.45)
