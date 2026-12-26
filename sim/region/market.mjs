// Marginal quotes, physical stock and town life.
import {GOODS,GOOD_IDS,PORTS,PORT_IDS,STAPLES,BUILDINGS,trades} from './data.mjs'

const RESERVE_DAYS=26
export const HOLD_BACK=.94
export const normal=(id,good)=>{
  const {uses,makes}=PORTS[id]
  return Math.max(12,Math.round(RESERVE_DAYS*Math.max(uses[good]||0,makes.find(m=>m[0]===good)?.[1]||0)))
}
const NORMAL=Object.fromEntries(PORT_IDS.map(id=>[id,Object.fromEntries(GOOD_IDS.map(g=>[g,normal(id,g)]))]))
export const target=(p,good)=>Math.max(12,Math.round(NORMAL[p.id][good]*growth(p)))
export const growth=p=>Math.max(.4,Math.min(p.id==='comisa'?9:1.8,p.pop/PORTS[p.id].pop))
export const unit=(good,stock,normalStock)=>{
  const r=stock/normalStock
  return GOODS[good].base*(.5+2/(1+1.6*r+.9*r*r))
}
const worth=(p,good)=>PORTS[p.id].worth[good]??1
export const buyAt=(p,good,stock=p.stock[good])=>Math.ceil(worth(p,good)*unit(good,stock,target(p,good)))
export const sellAt=(p,good,stock=p.stock[good])=>Math.floor(HOLD_BACK*worth(p,good)*unit(good,stock+1,target(p,good)))
// Positive quantity is a purchase cost, negative quantity is sale proceeds.
export function total(p,good,quantity,stock=p.stock[good]) {
  let sum=0
  for(let i=0;i<quantity;i++) sum+=buyAt(p,good,stock-i)
  for(let i=0;i<-quantity;i++) sum+=sellAt(p,good,stock+i)
  return sum
}
export const cover=(p,good)=>{
  const use=(PORTS[p.id].uses[good]||0)*growth(p)
  return use?p.stock[good]/use:null
}

const month=day=>Math.floor((day+59)%365/30.42)
export function season(good,day) {
  const m=month(day)
  if(good==='grain') return m>=5&&m<=7?2:.67
  if(good==='salt') return m>=5&&m<=8?1.6:.7
  if(good==='wine') return m>=8&&m<=10?1.8:.73
  if(good==='oil') return m>=9||m===0?1.5:.75
  return 1
}
// Whole loads move. Fractions wait in a per-good remainder.
function whole(p,key,amount) {
  const sum=(p.rest[key]||0)+amount
  const n=Math.trunc(sum+(sum<0?-1e-9:1e-9))
  p.rest[key]=Math.round((sum-n)*1e6)/1e6||0
  return n
}
export function make(store,rest,[good,rate,inputs],scale) {
  // Inputs are drawn as whole loads against an open batch, so nothing is made from nothing.
  let share=1,missing=null
  for(const [input,per] of Object.entries(inputs)) {
    const need=rate*scale*per
    const have=(rest['in:'+good+input]||0)+store[input]
    if(have<need) { share=Math.min(share,need?have/need:1); missing=input }
  }
  const used={}
  for(const [input,per] of Object.entries(inputs)) {
    const key='in:'+good+input
    let open=(rest[key]||0)-rate*scale*per*share
    const draw=open<-1e-9?Math.min(store[input],Math.ceil(-open-1e-9)):0
    store[input]-=draw
    used[input]=draw
    rest[key]=Math.max(0,Math.round((open+draw)*1e6)/1e6)
  }
  const made=whole({rest},'out:'+good,rate*scale*share)
  store[good]+=made
  return {made,used,missing}
}
export function townDay(w,p) {
  const day=Math.floor(w.hour/24),g=growth(p),flow=w.flow
  for(const recipe of PORTS[p.id].makes) {
    const [good,rate,inputs]=recipe
    if(p.stock[good]>=2.6*target(p,good)) continue
    const {made,used}=make(p.stock,p.rest,[good,rate*season(good,day),inputs],g)
    flow.made[good]+=made
    for(const k in used) flow.used[k]+=used[k]
  }
  let need=0,met=0
  for(const [good,rate] of Object.entries(PORTS[p.id].uses)) {
    const want=whole(p,'use:'+good,rate*g)
    const got=Math.min(want,p.stock[good])
    p.stock[good]-=got
    p.unmet[good]=(p.unmet[good]||0)*.95+(want-got)
    flow.used[good]+=got
  }
  for(const good of STAPLES) {
    if(!PORTS[p.id].uses[good]) continue
    need++
    met+=Math.min(1,p.stock[good]/(target(p,good)*.3))
  }
  // Explicit external counterparty: caravans and small boats close five percent of a gap.
  for(const good of GOOD_IDS) if(trades(p.id,good)) {
    const n=whole(p,'land:'+good,.05*(target(p,good)-p.stock[good]))
    const moved=Math.max(-p.stock[good],n)
    p.stock[good]+=moved
    flow.land[good]+=moved
  }
  const supply=need?met/need:1
  p.supply=Math.round((p.supply*.93+supply*.07)*1e4)/1e4
  if(day%7===0) {
    const homes=p.works.filter(b=>b.type==='homes'&&b.done).length
    const open=PORTS[p.id].pop
    const room=p.id==='comisa'?320+homes*900+p.works.filter(b=>b.done&&BUILDINGS[b.type].wage).length*140:open*(1.05+homes*.12)
    const work=p.id==='comisa'?.09:.004
    const mood=classes(p),cheer=.7+.3*(mood.poor+mood.middle+mood.rich)/3+(w.offices?.[p.id]==='low'?.4:0)
    const change=p.supply>.62?Math.min(room-p.pop,p.pop*work*(p.supply-.55)*2*cheer):-p.pop*.006*(1-p.supply)
    p.pop=Math.max(Math.round(open*.5),Math.round(p.pop+change))
  }
}
// How well each class of household finds what it buys, from 0 to 1.
const CLASS={poor:['staple'],middle:['yard','craft'],rich:['fine','exotic']}
export const wants=(p,rank)=>Object.keys(PORTS[p.id].uses).filter(g=>CLASS[rank].includes(GOODS[g].family))
export const classes=p=>Object.fromEntries(Object.keys(CLASS).map(rank=>{
  const list=wants(p,rank)
  return [rank,list.length?list.reduce((n,g)=>n+Math.min(1,p.stock[g]/(target(p,g)*.6)),0)/list.length:1]
}))
