// What a rival house means to do this month, and who supplies each port. See docs/contenders.md.
import {COMPANIES,RIVALS,HULLS,GOODS,GOOD_IDS,rangeOf,trades} from './data.mjs'
import {sellAt} from './market.mjs'
import {need,portOf,remembered,stand,leads,part} from './core.mjs'

export const LEVELS=['relaxed','standard','hard','expert']
export const REVIEW=30*24,ANSWER=5*24,LEAN=1.4
export const skillOf=(w,id)=>Math.max(1,Math.min(4,COMPANIES[id].skill+w.rivalry-1))
export const berthsOf=(w,id)=>2+skillOf(w,id)
export const planOf=(w,id)=>w.plans[id]
const fleetOf=(w,id)=>w.ships.filter(s=>s.owner===id)
const named=(kind,port)=>port?kind+'.'+port:kind
// Every plan open to a house now, by name. Ports it has no report of are not on the list.
export function plansFor(w,id) {
  return ['steady','save','guard',...fleetOf(w,id).length<berthsOf(w,id)?['grow']:[],...rangeOf(id).filter(port=>port!=='comisa'&&w.reports[id][port]).map(port=>'court.'+port)]
}
// How well a port would pay for a load of what it buys, by this house's own reports.
const promise=(w,id,port)=>{
  const there=remembered(port,w.reports[id][port]),worth=GOOD_IDS.filter(g=>trades(port,g)).map(g=>sellAt(there,g)/GOODS[g].base)
  return worth.sort((a,b)=>b-a).slice(0,4).reduce((n,v)=>n+v,0)
}
export function ownChoice(w,id) {
  const c=w.companies[id],fleet=fleetOf(w,id),open=plansFor(w,id)
  if(c.arrears>0||c.cash<250) return 'save'
  if(c.lost>w.hour-60*24) return 'guard'
  if(open.includes('grow')&&fleet.length&&c.cash>HULLS.brigantine.price*1.3+150) return 'grow'
  const ports=open.filter(o=>o.startsWith('court.')).map(o=>o.slice(6)).filter(port=>!leads(portOf(w,port),id))
  if(skillOf(w,id)<2||!ports.length) return 'steady'
  const sore=(w.regard[id]?.n??0)<=-40&&ports.filter(port=>part(portOf(w,port),'you')>0).sort((a,b)=>part(portOf(w,b),'you')-part(portOf(w,a),'you'))[0]
  return named('court',sore||ports.sort((a,b)=>promise(w,id,b)-promise(w,id,a))[0])
}
const adopt=(w,id,name,by,said)=>{ const [kind,port=null]=name.split('.'); w.plans[id]={name,kind,port,by,since:w.plans[id]&&by==='model'?w.plans[id].since:w.hour,...said?{said}:{}} }
export function plansDay(w) {
  for(const id of RIVALS) if(!w.plans[id]||w.hour-w.plans[id].since>=REVIEW) adopt(w,id,ownChoice(w,id),'house')
}
// A proposal from outside. It may only name one of the plans the house could have chosen itself.
export function counsel(w,{rival,plan,since,said=''}) {
  const now=w.plans[rival]
  need(RIVALS.includes(rival)&&now&&typeof plan==='string'&&typeof said==='string','input')
  need(now.since===since&&now.by==='house'&&w.hour-since<=ANSWER,'late')
  need(plansFor(w,rival).includes(plan),'authority')
  adopt(w,rival,plan,'model',said.replace(/[<>&]/g,'').slice(0,160))
}
export function supplyWeek(w,p) {
  if(leads(p,'you')) stand(w,p.id,.5)
  for(const id in p.brought) { p.brought[id]=Math.round(p.brought[id]*.85*10)/10; if(p.brought[id]<1) delete p.brought[id] }
}
