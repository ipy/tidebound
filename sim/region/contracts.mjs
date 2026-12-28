import {GOOD_IDS,GOODS,PORTS,PORT_IDS,trades} from './data.mjs'
import {MOUTH,route,distance} from './nav.mjs'
import {target} from './market.mjs'
import {between,pick,roll} from './random.mjs'
import {portOf,note,chronicle,stand,newShip,need,flagship,roomIn,shipOf,removeShip,day,traders} from './core.mjs'
import {freshName} from './agents.mjs'
import {earn} from './renown.mjs'

export function weekly(w,p) {
  w.contracts=w.contracts.filter(c=>c.taken||c.port!==p.id||c.offer>w.hour)
  if(w.contracts.filter(c=>c.port===p.id&&!c.taken).length>=3||p.born!==undefined&&p.pop<250) return
  const others=w.ports.map(o=>o.id).filter(id=>id!==p.id&&!PORTS[id].young&&PORTS[id].sea===PORTS[p.id].sea)
  const kind=pick(w,['supply','supply','freight','escort'])
  const base={id:'c'+ ++w.serial,kind,port:p.id,offer:w.hour+24*between(w,9,16),taken:false}
  if(kind==='supply') {
    const short=GOOD_IDS.filter(g=>trades(p.id,g)&&p.stock[g]<target(p,g)*.55&&target(p,g)>=14)
    if(!short.length) return
    const good=pick(w,short),qty=Math.max(6,Math.min(48,Math.round(target(p,good)*(.2+.3*roll(w)))))
    w.contracts.push({...base,to:p.id,good,qty,pay:Math.round(qty*GOODS[good].base*(1.65+.35*roll(w))),days:between(w,18,34)})
    return
  }
  if(!others.length) return
  const to=pick(w,others),path=route(MOUTH[p.id],MOUTH[to],'direct')
  if(!path) return
  if(kind==='freight') {
    const qty=between(w,2,9)*4
    w.contracts.push({...base,to,qty,pay:Math.round(qty*path.length*.05+60),days:Math.round(path.length/70)+between(w,8,16)})
  } else if(path.length>110) {
    w.contracts.push({...base,to,qty:0,pay:Math.round(190+path.length*1.15),days:Math.round(path.length/60)+between(w,8,14)})
  }
}
export function accept(w,id) {
  const c=w.contracts.find(c=>c.id===id)
  need(c&&!c.taken,'gone')
  const p=portOf(w,c.port),ship=flagship(w)
  need(ship?.port===c.port,'present')
  need(p.standing>-40,'refused')
  need(w.contracts.filter(c=>c.taken).length<8,'busy')
  if(c.kind==='freight') {
    need(roomIn(ship)>=c.qty,'room')
    ship.freight.push({contract:c.id,qty:c.qty,to:c.to})
    c.ship=ship.id
  }
  if(c.kind==='escort') {
    need(!w.contracts.some(o=>o.taken&&o.kind==='escort'),'busy')
    const ward=newShip(w,'guild',traders(w,c.port)[1],freshName(w),MOUTH[c.port],c.port)
    ward.crew=Math.min(16,ward.crew); ward.stores=900
    c.ward=ward.id; c.ship=ship.id
  }
  c.taken=true
  c.due=w.hour+c.days*24
  note(w,'accepted',{contract:c.kind,port:c.port,to:c.to,pay:c.pay})
}
function finish(w,c,good) {
  w.contracts=w.contracts.filter(o=>o!==c)
  if(good) {
    w.companies.you.cash+=c.pay
    earn(w,6+c.pay/60)
    stand(w,c.to,5); if(c.port!==c.to) stand(w,c.port,5)
    w.done[c.kind]=(w.done[c.kind]||0)+1
    note(w,'paid',{contract:c.kind,port:c.to,pay:c.pay})
  } else {
    stand(w,c.port,-8)
    note(w,c.kind==='freight'?'forfeit':'failed',{contract:c.kind,port:c.port}); chronicle(w,'failed',{contract:c.kind,port:c.port})
  }
  for(const s of w.ships) s.freight=s.freight.filter(f=>f.contract!==c.id)
  if(c.ward&&shipOf(w,c.ward)) removeShip(w,shipOf(w,c.ward))
}
export function arrivals(w,s) {
  for(const c of w.contracts.filter(c=>c.taken&&!c.broken&&c.to===s.port&&c.ship===s.id)) {
    if(c.kind==='freight') { s.free=Math.max(s.free,w.hour)+c.qty/6; finish(w,c,true) }
    if(c.kind==='escort'&&shipOf(w,c.ward)) finish(w,c,true)
  }
}
export function deliver(w,id,shipId) {
  const c=w.contracts.find(c=>c.id===id&&c.taken&&c.kind==='supply')
  const s=shipOf(w,shipId)
  need(c&&s?.owner==='you'&&s.port===c.to,'present')
  need(s.cargo[c.good]>=c.qty,'goods')
  const share=Math.round(s.basis[c.good]*c.qty/s.cargo[c.good]),p=portOf(w,c.to)
  s.cargo[c.good]-=c.qty; s.basis[c.good]-=share
  p.stock[c.good]+=c.qty
  s.free=Math.max(s.free,w.hour)+c.qty/6
  if(s.trip) { s.trip.sales+=c.pay; s.trip.cost+=share }
  finish(w,c,true)
  stand(w,c.to,3)
}
export function overdue(w) {
  for(const c of [...w.contracts]) if(c.taken&&(c.broken||c.due<w.hour)) finish(w,c,false)
}
export const wardsOf=(w,s)=>w.contracts.filter(c=>c.taken&&c.kind==='escort'&&c.ship===s.id).map(c=>shipOf(w,c.ward)).filter(Boolean)
export {distance,day}
