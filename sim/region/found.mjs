// Founding a town: survey, leave, settlers, landing and the first years. Contract: docs/peoples-and-shores.md
import {PORTS} from './data.mjs'
import {anchorageNear,distance,MOUTH} from './nav.mjs'
import {isFounded} from './founded.mjs'
import {survey,closed,terms,openPrice,OPENING_WORK,LANDING} from './sites.mjs'
import {need,portOf,flagship,whereabouts,consorts,roomIn,freshPort,note,chronicle,flagPorts,observe,zero,skilled,havenOf} from './core.mjs'
import {musterOf} from './coastal.mjs'
import {housing,hunger,growth} from './market.mjs'
import {enter} from './seats.mjs'
import {between} from './random.mjs'
import {earn} from './renown.mjs'

export const PASSAGE=6,LEAVE_DAYS=730,CARE=8
export const surveyHours=w=>skilled(w,'surveyor')?18:36
export const interpreter=w=>skilled(w,'interpreter')
// What leave costs this captain here. A friend who speaks for them nearby lowers it.
export function asking(w,id) {
  const ask=terms(id,interpreter(w)),at=survey(id).at
  if(!havenOf(w,'interpreter').some(p=>distance(MOUTH[p],at)<600)) return ask
  return {...ask,...ask.cash?{cash:Math.round(ask.cash*.06)*10}:{},...ask.goods?{goods:Object.fromEntries(Object.entries(ask.goods).map(([g,n])=>[g,Math.max(1,Math.ceil(n*.6))]))}:{}}
}
const squad=w=>{ const s=flagship(w); return s?[s,...consorts(w,s)]:[] }
export const settlersOf=w=>squad(w).reduce((n,s)=>n+(s.settlers||0),0)
export const aboardOf=(w,good)=>squad(w).reduce((n,s)=>n+s.cargo[good],0)
// The shore the flagship lies by, whether or not a town could stand there.
export function shoreBy(w) {
  const s=flagship(w)
  return s&&!s.port&&s.owner==='you'?anchorageNear(s.x,s.y):null
}
// Near enough to a known anchorage for its boats.
const lies=(w,id)=>{ const s=flagship(w); return Boolean(s&&!s.port&&s.owner==='you'&&survey(id)&&distance([s.x,s.y],survey(id).at)<(id.startsWith('cove')?4:24)) }
function spend(w,good,n) {
  for(const s of squad(w)) {
    const k=Math.min(n,s.cargo[good])
    if(!k) continue
    s.basis[good]-=Math.round(s.basis[good]*k/s.cargo[good]); s.cargo[good]-=k; n-=k
  }
  need(!n,'goods')
}
export function prospect(w) {
  const s=flagship(w),id=shoreBy(w)
  need(s&&!s.port,'atSea'); need(id,'noShore'); need(!w.prospect,'busy'); need(!w.surveys?.[id],'gone')
  const why=closed(w,id); need(!why||why==='frozen',why)
  s.voyage=null; s.helm=null; s.hove=w.hour+surveyHours(w)
  w.prospect={site:id,until:w.hour+surveyHours(w)}
}
export function prospectHour(w) {
  if(!w.prospect||w.prospect.until>w.hour) return
  const {site}=w.prospect,{shore}=survey(site)
  w.prospect=null; (w.surveys??={})[site]={hour:w.hour}
  note(w,'surveyed',{shore:shore.id,site}); earn(w,6)
}
export const granted=(w,id)=>survey(id).shore.crown||survey(id).shore.people?w.grants?.[id]?.until>w.hour:true
export function leave(w,id) {
  need(w.surveys?.[id],'survey'); need(!granted(w,id),'gone')
  const why=closed(w,id); need(!why,why)
  const ask=asking(w,id),c=w.companies.you
  if(ask.by==='crown') {
    const at=whereabouts(w); need(at&&portOf(w,at).flag===ask.flag,'crown')
    need(portOf(w,at).standing>=ask.standing,'standing'); need(c.cash>=ask.cash,'cash')
    c.cash-=ask.cash; w.flow.loans-=ask.cash
  } else {
    need(lies(w,id),'far')
    for(const [g,n] of Object.entries(ask.goods)) need(aboardOf(w,g)>=n,'goods')
    for(const [g,n] of Object.entries(ask.goods)) { spend(w,g,n); w.flow.used[g]+=n }
  }
  (w.grants??={})[id]={by:ask.by,until:w.hour+LEAVE_DAYS*24}
  const {shore}=survey(id)
  const [kind,facts]=ask.by==='crown'?['grantedCrown',{shore:shore.id,flag:ask.flag}]:['grantedFolk',{shore:shore.id,who:shore.id}]
  note(w,kind,facts); chronicle(w,kind,facts)
}
// Positive takes people aboard, negative puts them ashore again. They leave the town they came from.
export function settlers(w,n) {
  const at=whereabouts(w),p=at&&portOf(w,at)
  need(p&&flagship(w)?.port&&flagship(w).owner==='you','present'); need(Number.isSafeInteger(n)&&n&&Math.abs(n)<=600,'input')
  if(n>0) {
    need(p.standing>=0,'standing'); need((p.levied||0)+n<=musterOf(p),'men'); need(w.companies.you.cash>=n*PASSAGE,'cash')
    w.companies.you.cash-=n*PASSAGE; w.flow.loans-=n*PASSAGE; p.levied=(p.levied||0)+n
  }
  let left=Math.abs(n)
  for(const s of squad(w)) { const k=Math.min(left,n>0?Math.max(0,roomIn(s)*4):s.settlers||0); s.settlers=(s.settlers||0)+Math.sign(n)*k; left-=k }
  need(!left,n>0?'room':'men')
  p.pop-=n
}
// A name is kept as typed, without the characters that mean something to a page.
export const nameOf=text=>typeof text==='string'?text.normalize('NFC').replace(/[\p{Cc}\p{Cf}<>&"'`\\]/gu,m=>m==="'"?'’':'').replace(/\s+/g,' ').trim():''
export function settle(w,{site,name,good}) {
  const r=survey(site)
  need(r,'noShore'); need(w.surveys?.[site],'survey'); need(lies(w,site),'far'); need(granted(w,site),'leave')
  const why=closed(w,site); need(!why,why)
  const title=nameOf(name),n=settlersOf(w)
  need(title.length>1&&title.length<=24,'name'); need(!w.ports.some(p=>p.name===title),'name')
  need(n>=LANDING.settlers,'settlers'); need(r.goods.includes(good??r.goods[0]),'input')
  for(const g of ['timber','iron','grain']) need(aboardOf(w,g)>=LANDING[g],'goods')
  for(const g of ['timber','iron','grain']) spend(w,g,LANDING[g])
  w.flow.used.timber+=LANDING.timber; w.flow.used.iron+=LANDING.iron
  for(const s of squad(w)) s.settlers=0
  const {shore}=r,p=freshPort(site,w.hour)
  Object.assign(p,{name:title,pop:n,supply:.9,born:w.hour,founder:'you',standing:30,flag:shore.crown??'you',opened:[good??r.goods[0]],works:[],fund:0,claim:null})
  p.stock=zero(); p.stock.grain=LANDING.grain; p.guard.full=16
  if(shore.claim&&flagPorts(w,shore.claim).length) p.claim={by:shore.claim,at:w.hour+24*between(w,240,480)}
  w.ports.push(p); enter(w,p)
  if(w.grants) delete w.grants[site]
  note(w,'founded',{port:site,shore:shore.id}); chronicle(w,'founded',{port:site,shore:shore.id}); earn(w,80)
  if(r.later) { p.later=r.later; note(w,'laterName',{port:site,place:r.later}); chronicle(w,'laterName',{port:site,place:r.later}); earn(w,60) }
  observe(w,'you',p)
  return p
}
const yours=(w,id)=>{ const p=portOf(w,id); need(p&&isFounded(id)&&p.founder==='you','present'); return p }
export function fund(w,id,n) { need(Number.isSafeInteger(n)&&n>=0&&n<=400,'input'); yours(w,id).fund=n }
export function open(w,id,good) {
  const p=yours(w,id)
  need(whereabouts(w)===id,'present'); need(PORTS[id].makes.some(m=>m[0]===good)&&!p.opened.includes(good),'input'); need(!p.opening,'busy')
  need(w.companies.you.cash>=openPrice(good),'cash'); need(aboardOf(w,'timber')+p.store.timber>=OPENING_WORK.timber,'timber')
  const own=Math.min(OPENING_WORK.timber,aboardOf(w,'timber'))
  spend(w,'timber',own)
  const rest=OPENING_WORK.timber-own
  if(rest) { p.storeCost.timber-=Math.round(p.storeCost.timber*rest/p.store.timber); p.store.timber-=rest }
  w.flow.used.timber+=OPENING_WORK.timber
  w.companies.you.cash-=openPrice(good); w.flow.loans-=openPrice(good)
  p.opening={good,until:w.hour+OPENING_WORK.days*24}
}
export function openingDay(w,p) {
  if(!p.opening||p.opening.until>w.hour) return
  p.opened.push(p.opening.good); note(w,'openedGood',{port:p.id,good:p.opening.good}); chronicle(w,'openedGood',{port:p.id,good:p.opening.good}); p.opening=null
}
// Passages paid from the founder's purse, while there is bread and a roof to come to.
export function fundWeek(w) {
  for(const p of w.ports) if(p.founder==='you'&&p.fund) {
    p.came=0
    const n=Math.min(p.fund,Math.floor(w.companies.you.cash/CARE)*CARE),room=Math.max(0,Math.floor(housing(p)*1.1-p.pop)),people=Math.min(room,Math.floor(n/CARE*(.7+.1*survey(p.id).health)))
    if(p.supply<.5||people<1) continue
    w.companies.you.cash-=n; w.flow.loans-=n; p.pop+=people; p.came=people
  }
}
// The founder is told once when bread runs short, and again only after it was mended.
export const breadDays=(w,p)=>p.stock.grain/Math.max(.01,PORTS[p.id].uses.grain*growth(p)*hunger(p,w.hour))
export function breadDay(w,p) {
  if(p.born===undefined||p.founder!=='you') return
  const days=breadDays(w,p)
  if(days<20&&!p.warned) { p.warned=true; note(w,'bread',{port:p.id,n:Math.floor(days)}) }
  if(days>40) p.warned=false
}
