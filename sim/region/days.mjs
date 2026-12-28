// Days worth sailing for: one custom of its own for each of the ports a captain visits most. Contract: docs/stories.md
import {need,portOf,flagship,whereabouts,stand,roomIn} from './core.mjs'
import {earn} from './renown.mjs'
import {HULLS} from './data.mjs'

// Month and day, and two ways to take part: what each asks and what it brings.
export const DAYS={
  hormuz:{on:[3,11],ways:{a:{fame:8},b:{goods:{cloth:1},stand:14}}},
  lisbon:{on:[3,20],ways:{a:{stand:9},b:{goods:{grain:4},pay:260}}},
  constantinople:{on:[5,5],ways:{a:{goods:{powder:1},stand:14},b:{pay:220,stand:-8}}},
  bari:{on:[5,8],ways:{a:{stand:9},b:{pay:130}}},
  venice:{on:[5,15],ways:{a:{stand:9},b:{cost:30,fame:10}}},
  bergen:{on:[6,10],ways:{a:{stand:9},b:{cost:110,gives:{fish:10}}}},
  guangzhou:{on:[6,12],ways:{a:{fame:9},b:{goods:{grain:1},stand:13}}},
  hakata:{on:[7,10],ways:{a:{stand:10},b:{fame:8}}},
  antwerp:{on:[8,17],ways:{a:{fame:8},b:{stand:10}}},
  goa:{on:[8,20],ways:{a:{stand:9},b:{fame:8}}},
  alexandria:{on:[9,5],ways:{a:{stand:9},b:{stores:true}}},
  ragusa:{on:[2,3],ways:{a:{goods:{grain:1},stand:10},b:{cost:60,stand:15}}}
}
export const DAY_PORTS=Object.keys(DAYS)
const LONG=864e5,AROUND=5
// Whole days from today to the nearest end of that day's feast: 0 while it lasts, else how long until it begins.
export function untilDay(port,hour) {
  const now=new Date(Date.UTC(1550,2,1+Math.floor(hour/24))),[month,day]=DAYS[port].on
  for(const year of [0,1]) { const off=Math.round((Date.UTC(now.getUTCFullYear()+year,month-1,day)-now)/LONG); if(off>=-AROUND) return Math.max(0,off-AROUND) }
}
// The hour of the day itself, this year or next.
export const dayHour=(port,hour)=>{ const d=untilDay(port,hour); let h=hour+d*24; const [month,day]=DAYS[port].on; for(let i=-AROUND;i<=AROUND;i++) { const at=new Date(Date.UTC(1550,2,1+Math.floor(h/24)+i)); if(at.getUTCMonth()===month-1&&at.getUTCDate()===day) return h+i*24 } }
export const isDay=(port,hour)=>Boolean(DAYS[port])&&untilDay(port,hour)===0
export const dayScene=(w,here)=>isDay(here,w.hour)&&!w.kept[here]&&flagship(w)?.owner==='you'?{id:'day.'+here,book:'day',choices:['a','b'].map(way=>`day.${here}.${way}`)}:null
// The next day a captain could be in time for, among ports already heard of. A day's sail is taken as a hundred miles.
export function nextDay(w,far) {
  const open=DAY_PORTS.filter(id=>!w.kept[id]&&w.reports.you[id]).map(id=>[id,untilDay(id,w.hour)]).filter(([id,d])=>d<=120&&far(id)/100<=d+2*AROUND)
  return open.sort((a,b)=>a[1]-b[1])[0]?.[0]??null
}
export function keepDay(w,choice) {
  const [,port,way]=choice.split('.'),{cost=0,goods={},stand:regard,fame,pay=0,gives={},stores}=DAYS[port].ways[way],c=w.companies.you,ship=flagship(w)
  need(whereabouts(w)===port&&ship,'story'); need(c.cash>=cost,'cash')
  for(const [g,n] of Object.entries(goods)) need(ship.cargo[g]>=n,'gift')
  need(Object.values(gives).reduce((a,n)=>a+n,0)<=roomIn(ship),'room')
  c.cash+=pay-cost
  for(const [g,n] of Object.entries(goods)) { ship.basis[g]-=Math.round(ship.basis[g]*n/ship.cargo[g]); ship.cargo[g]-=n; w.flow.used[g]+=n }
  for(const [g,n] of Object.entries(gives)) { ship.cargo[g]+=n; ship.basis[g]+=cost; w.flow.found[g]+=n }
  if(stores) ship.stores=HULLS[ship.hull].days*24
  w.kept[port]=way
  if(regard) stand(w,port,regard)
  if(fame) earn(w,fame)
}
