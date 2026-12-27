// What the six rival houses think of the captain, and the one matter each cannot settle alone.
import {HOUSES,COMPANIES,RIVALS,RAIDER_WATERS,rangeOf} from './data.mjs'
import {MOUTH,distance} from './nav.mjs'
import {need,note,flagship,stand,portOf,hear,observe,esteem,day} from './core.mjs'

export const FRIEND=40,FEUD=-40
const DAYS_TO_TELL=120
export const regardOf=(w,id)=>w.regard[id]?.n??0
export const mood=(w,id)=>{ const n=regardOf(w,id); return n<=FEUD?'feud':n<-8?'cool':n<9?'even':n<FRIEND?'warm':'friend' }
// Scenes open here now, home matters first.
export function houseScenes(w,here) {
  if(!flagship(w)||flagship(w).owner!=='you'||flagship(w).port!==here) return []
  const out=[]
  for(const id of RIVALS) {
    const stage=w.houses[id]?.stage??0
    if(stage===0&&COMPANIES[id].home===here&&w.rank>=2&&regardOf(w,id)>FEUD) out.push({id:`house.${id}.open`,who:id,book:'house',choices:[`house.${id}.take`]})
    if(stage===1&&HOUSES[id].at===here) out.push({id:`house.${id}.there`,who:id,book:'house',choices:Object.keys(HOUSES[id].ways).map(way=>`house.${id}.${way}`)})
  }
  return out
}
export function settleHouse(w,choice) {
  const [,id,way]=choice.split('.')
  if(way==='take') { w.houses[id]={stage:1,hour:w.hour}; return }
  const deal=HOUSES[id].ways[way],ship=flagship(w),c=w.companies.you,goods=Object.entries(deal.goods??{})
  // Everything is checked before anything changes hands.
  need(!deal.mate||w.mates[deal.mate],'alone')
  need(goods.every(([g,n])=>ship.cargo[g]>=n),'gift')
  need(c.cash>=(deal.cost??0),'cash')
  const grain=deal.moves?Math.min(deal.moves,portOf(w,HOUSES[id].at).stock.grain):0
  need(!deal.moves||grain>=deal.moves/3,'stock')
  for(const [g,n] of goods) { ship.basis[g]-=Math.round(ship.basis[g]*n/ship.cargo[g]); ship.cargo[g]-=n; w.flow.used[g]+=n }
  const coin=(deal.pay??0)-(deal.cost??0)
  c.cash+=coin; w.flow.loans+=coin
  if(grain) { portOf(w,HOUSES[id].at).stock.grain-=grain; portOf(w,COMPANIES[id].home).stock.grain+=grain }
  for(const [port,n] of Object.entries(deal.stand??{})) stand(w,port,n)
  for(const [rival,n] of Object.entries(deal.regard)) esteem(w,rival,n,'matter')
  if(deal.oath) w.oath=w.hour+24*DAYS_TO_TELL
  w.houses[id]={stage:2,way,hour:w.hour}
}
// Taking a raider is noticed by every house that trades nearby.
export function cleared(w,base) {
  const water=RAIDER_WATERS.find(r=>r.id===base)
  for(const id of RIVALS) if(rangeOf(id).some(p=>distance(MOUTH[p],water.at)<water.r+260)) esteem(w,id,4,'raider')
}
export function housesDay(w) {
  if(w.oath&&w.oath<=w.hour) { w.oath=0; esteem(w,'karim',-45,'oath'); note(w,'oath',{rival:'karim'}) }
  if(day(w)%30===0) {
    for(const id of RIVALS) {
      const r=w.regard[id]
      if(r?.n) r.n-=Math.sign(r.n)*Math.min(1,Math.abs(r.n))
      if(regardOf(w,id)>=FRIEND) { for(const [port,report] of Object.entries(w.reports[id])) hear(w,'you',port,report); note(w,'letter',{rival:id}) }
    }
    if(w.houses.karim?.stage===2&&w.houses.karim.way!=='oath') for(const port of ['malacca','bantam','ternate']) observe(w,'you',portOf(w,port))
    for(const key in w.sold) if(w.sold[key]<w.hour-240) delete w.sold[key]
  }
}
// How a house answers an offer by its own rules, given the least it would take.
export function houseReply(floor,price) {
  if(price>=floor) return {answer:'yes',price}
  return price>=floor*.5?{answer:'counter',price:floor}:{answer:'no'}
}
