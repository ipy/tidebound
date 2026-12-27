// Marginal quotes, physical stock and town life.
import {resident} from './core.mjs'
import {withFounded} from './founded.mjs'
import {GOODS,GOOD_IDS,PORTS,PORT_IDS,CULTURES,STAPLES,fairNow,BUILDINGS,RIVALS,rangeOf,trades,worksAt} from './data.mjs'
import {anyone} from './seats.mjs'
import {housing,spot,leave} from './ground.mjs'

const RESERVE_DAYS=26
export const HOLD_BACK=.94
export const normal=(id,good)=>{
  const {uses,makes}=PORTS[id]
  return Math.max(12,Math.round(reserve(uses,makes,good)))
}
const reserve=(uses,makes,good)=>RESERVE_DAYS*Math.max(uses[good]||0,makes.find(m=>m[0]===good)?.[1]||0)
const NORMAL=withFounded(Object.fromEntries(PORT_IDS.map(id=>[id,Object.fromEntries(GOOD_IDS.map(g=>[g,normal(id,g)]))])),
  // For a hundred settlers most of these are less than a load. target() rounds once the town has grown.
  id=>Object.fromEntries(GOOD_IDS.map(g=>[g,reserve(PORTS[id].uses,PORTS[id].makes,g)])))
export const target=(p,good)=>Math.max(12,Math.round(NORMAL[p.id][good]*growth(p)))
export const growth=p=>Math.max(.4,Math.min(PORTS[p.id].young?.cap??1.8,p.pop/PORTS[p.id].pop))
// Settlers live on what ships bring until their own fields bear, over some twenty months. Good soil then feeds them.
export const hunger=(p,hour)=>p.born===undefined?1:PORTS[p.id].young.fields+7*Math.max(0,1-(hour-p.born)/(24*600))
// Goods a founded town has begun to work. Every other port works all of its own.
export const worked=p=>p.opened?PORTS[p.id].makes.filter(m=>p.opened.includes(m[0])):PORTS[p.id].makes
export const unit=(good,stock,normalStock)=>{
  const r=stock/normalStock
  return GOODS[good].base*(.5+2/(1+1.6*r+.9*r*r))
}
const worth=(p,good)=>(PORTS[p.id].worth[good]??1)*(p.fair&&CULTURES[PORTS[p.id].culture].fair.goods.includes(good)?1.3:1)
export const buyAt=(p,good,stock=p.stock[good])=>Math.ceil(worth(p,good)*unit(good,stock,target(p,good)))
export const sellAt=(p,good,stock=p.stock[good])=>Math.floor(HOLD_BACK*worth(p,good)*unit(good,stock+1,target(p,good)))
// Positive quantity is a purchase cost, negative quantity is sale proceeds.
export function total(p,good,quantity,stock=p.stock[good]) {
  let sum=0
  for(let i=0;i<quantity;i++) sum+=buyAt(p,good,stock-i)
  for(let i=0;i<-quantity;i++) sum+=sellAt(p,good,stock+i)
  return sum
}
export const cover=(p,good,hour)=>{
  const use=(PORTS[p.id].uses[good]||0)*growth(p)*(good==='grain'&&hour!==undefined?hunger(p,hour):1)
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
// What the captain chose about the channel off Zara still shapes its trade.
const lantern=(w,p)=>p.id==='zara'&&anyone(w,o=>o.story.light)?1.25:1
const coasters=(w,p)=>(p.id==='zara'||p.id==='spalato')&&anyone(w,o=>o.story.sold)?2:1
// A market this full takes no more of a good.
export const glut=(p,good)=>p.stock[good]>=2.2*target(p,good)
export function townDay(w,p) {
  const day=Math.floor(w.hour/24),g=growth(p),flow=w.flow
  p.fair=fairNow(PORTS[p.id].culture,day)
  for(const recipe of worked(p)) {
    const [good,rate,inputs]=recipe
    if(p.stock[good]>=2.6*target(p,good)) continue
    const {made,used}=make(p.stock,p.rest,[good,rate*season(good,day)*(good==='fish'||good==='salt'?lantern(w,p):good==='grain'&&p.id==='bari'&&anyone(w,o=>['move','licence'].includes(o.houses.esposito?.way))?1.25:1),inputs],g)
    flow.made[good]+=made
    for(const k in used) flow.used[k]+=used[k]
  }
  let need=0,met=0
  const war=w.wars.some(x=>x.a===p.flag||x.b===p.flag),shut=anyone(w,o=>o.siege?.port===p.id)||w.cordons.some(c=>c.port===p.id)
  for(const [good,rate] of Object.entries(PORTS[p.id].uses)) {
    const want=whole(p,'use:'+good,rate*g*(war&&GOODS[good].family==='yard'?1.33:1)*(good==='grain'?hunger(p,w.hour):1))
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
    const n=whole(p,'land:'+good,.05*(shut?.25:1)*(p.born===undefined?1:Math.min(.6,.12+p.pop/2500))*coasters(w,p)*(target(p,good)-p.stock[good]))
    const moved=Math.max(-p.stock[good],n)
    p.stock[good]+=moved
    flow.land[good]+=moved
  }
  // Nothing else on the quay makes up for bread in a settlement without a hinterland.
  const supply=Math.min(need?met/need:1,p.born===undefined?1:.1+Math.min(1,p.stock.grain/(target(p,'grain')*.3)))
  p.supply=Math.round((p.supply*.93+supply*.07)*1e4)/1e4
  const mood=classes(p)
  p.ease=Math.round((p.ease*.985+(mood.poor+mood.middle+mood.rich)/3*.015)*1e4)/1e4
  if(day%7===0) settleWeek(w,p)
}
// Residents follow goods and work, and stay only where there is a roof. See docs/living-harbor.md.
const HOUSEHOLD=12,SHARE=.25
const done=(p,type)=>worksAt(p).filter(b=>b.done&&(!type||b.type===type))
export const posts=p=>done(p).reduce((n,b)=>n+(BUILDINGS[b.type].hands||0),0)
export const staffing=p=>Math.min(1,Math.floor(p.pop*SHARE)/Math.max(1,posts(p)))
// Works the townspeople hold a share in are manned first.
export const manned=(p,b)=>{
  const hands=Math.floor(p.pop*SHARE),first=done(p).reduce((n,o)=>n+(o.share?BUILDINGS[o.type].hands||0:0),0)
  return b.share?Math.min(1,hands/Math.max(1,first)):Math.min(1,Math.max(0,hands-first)/Math.max(1,posts(p)-first))
}
const appeal=p=>{ const d=p.ease-USUAL[p.id]; return d>0?.45*d/(1-USUAL[p.id]):d }
// A young town draws people by its place, and by how much of what the place gives is worked.
const pull=p=>{ const y=PORTS[p.id].young; return y?y.draw*p.ease*(p.opened?.22+.15*p.opened.length:1):PORTS[p.id].pop*(1+appeal(p)) }
export const draw=p=>pull(p)+(posts(p)+p.trade/3)*HOUSEHOLD*p.ease
// The townspeople raise a house where they would like to live, or leave the worst one.
function settle(w,p) {
  const roofs=housing(p),week=Math.floor(w.hour/168)
  if(draw(p)>roofs&&p.pop>roofs*.85) { if(PORTS[p.id].young||week%4===0) { const i=spot(p); if(i!==null) p.houses.push(i) } }
  else if(p.pop<roofs*.55&&p.houses.length>2) leave(p)
}
function settleWeek(w,p) {
  p.trade=Math.round((p.trade*.8+p.moved*.2)*100)/100; p.moved=0
  for(const b of worksAt(p)) if(b.done) { b.net=Math.round(b.run||0); b.run=0 }
  const goal=Math.min(draw(p),housing(p)),pace=(PORTS[p.id].young?.pace??.006)*(anyone(w,o=>o.offices[p.id]==='low')?1.4:1)*(anyone(w,o=>resident(o,'surgeon',p.id))?1.5:1)
  const change=p.supply<.4?-p.pop*(p.born===undefined?.01:.04):goal>p.pop?Math.min(goal-p.pop,Math.max(1,p.pop*pace)):Math.max(goal-p.pop,-p.pop*.006)
  p.pop=Math.max(Math.round(PORTS[p.id].pop*.5),Math.round(p.pop+change))
  settle(w,p)
}
const short=p=>spot(p)===null?'land':'homes'
// The one thing that moves this port now, or holds it back.
export function pulse(p) {
  const goal=Math.min(draw(p),housing(p))
  if(p.supply<.4||goal<p.pop*.99) return p.supply>=.4&&housing(p)<draw(p)?short(p):'fall'
  if(goal>p.pop*1.01) return 'grow'
  return housing(p)<draw(p)?short(p):p.ease<.9?'goods':'work'
}
export {housing}
// How well each class of household finds what it buys, from 0 to 1.
const CLASS={poor:['staple'],middle:['yard','craft'],rich:['fine','exotic']}
export const wants=(p,rank)=>Object.keys(PORTS[p.id].uses).filter(g=>CLASS[rank].includes(GOODS[g].family))
export const classes=p=>Object.fromEntries(Object.keys(CLASS).map(rank=>{
  const list=wants(p,rank)
  return [rank,list.length?list.reduce((n,g)=>n+Math.min(1,p.stock[g]/(target(p,g)*.6)),0)/list.length:1]
}))
// What each port is used to: its own produce, the overland trade and the houses that call there.
const usual=id=>{
  const {uses,makes}=PORTS[id],part=families=>{
    const list=Object.keys(uses).filter(g=>families.includes(GOODS[g].family)),made=g=>makes.find(m=>m[0]===g)?.[1]||0
    return list.length?list.reduce((n,g)=>n+Math.min(1,Math.max(0,NORMAL[id][g]-20*Math.max(0,uses[g]-made(g)))/(NORMAL[id][g]*.6)),0)/list.length:1
  }
  const base=Object.values(CLASS).reduce((n,f)=>n+part(f),0)/3
  return Math.round(Math.min(.9,base+.1+.07*RIVALS.filter(r=>rangeOf(r).includes(id)).length)*1e4)/1e4
}
export const USUAL=withFounded(Object.fromEntries(PORT_IDS.map(id=>[id,usual(id)])),usual)
