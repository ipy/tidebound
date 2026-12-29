// Marginal quotes, physical stock and town life.
import {resident} from './core.mjs'
import {withFounded} from './founded.mjs'
import {GOODS,GOOD_IDS,PORTS,PORT_IDS,CULTURES,STAPLES,fairNow,BUILDINGS,HOMES,PAY,recipeOf,RIVALS,rangeOf,trades,worksAt} from './data.mjs'
import {anyone} from './seats.mjs'
import {housing,rowRooms,comfort,yields,spot,leave} from './ground.mjs'
import {CALLINGS,folk,shareOf} from './people.mjs'

const RESERVE_DAYS=26
export const HOLD_BACK=.94
export const normal=(id,good)=>{
  const {uses,makes}=PORTS[id]
  return Math.max(12,Math.round(reserve(uses,makes,good)))
}
const reserve=(uses,makes,good)=>RESERVE_DAYS*Math.max(uses[good]||0,makes.find(m=>m[0]===good)?.[1]||0)
const NORMAL=withFounded(Object.fromEntries(PORT_IDS.map(id=>[id,Object.fromEntries(GOOD_IDS.map(g=>[g,normal(id,g)]))])),
  id=>Object.fromEntries(GOOD_IDS.map(g=>[g,reserve(PORTS[id].uses,PORTS[id].makes,g)])))
const bounded=(id,n)=>Math.max(.4,Math.min(PORTS[id].young?.cap??1.8,n))
export const growth=p=>bounded(p.id,p.pop/PORTS[p.id].pop)
// Who buys a good, by family. Everybody eats. The upper callings buy the rest.
const BUYER={yard:'middle',craft:'middle',fine:'rich',exotic:'rich'}
export const demand=(p,good)=>{ const who=BUYER[GOODS[good].family]; return who?bounded(p.id,folk(p)[who]/(PORTS[p.id].pop*shareOf(p.id)[who])):growth(p) }
// What a town keeps on its shelves: enough days of what it uses or makes, at its present size.
export const target=(p,good)=>{
  const {uses,makes}=PORTS[p.id],use=uses[good]||0,made=makes.find(m=>m[0]===good)?.[1]||0
  return Math.max(12,Math.round(RESERVE_DAYS*Math.max(use*(use?demand(p,good):0),made*growth(p))))
}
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
  const use=(PORTS[p.id].uses[good]||0)*demand(p,good)*(good==='grain'&&hour!==undefined?hunger(p,hour):1)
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
    const want=whole(p,'use:'+good,rate*demand(p,good)*(war&&GOODS[good].family==='yard'?1.33:1)*(good==='grain'?hunger(p,w.hour):1))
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
  for(const who of CALLINGS) p.ease[who]=Math.round((p.ease[who]*.985+mood[who]*.015)*1e4)/1e4
  if(day%7===0) settleWeek(w,p)
}
// Residents follow goods and work, and stay only where there is a roof for their calling. See docs/town-works.md.
const HANDS=.25
const finished=p=>worksAt(p).filter(b=>b.done)
export const callingOf=type=>BUILDINGS[type].craft?'middle':'poor'
const crew=b=>BUILDINGS[b.type].hands||0
export const posts=(p,who)=>finished(p).reduce((n,b)=>n+(!who||callingOf(b.type)===who?crew(b):0),0)
// Hands of a calling who look for work. An old town's own masters keep most of theirs.
export function hands(p,who) {
  const all=Math.floor(folk(p)[who]*HANDS)
  if(PORTS[p.id].young) return all
  const old=Math.min(all,PORTS[p.id].pop*shareOf(p.id)[who]*HANDS)
  return Math.max(0,Math.floor(all-old*(p.pay?PAY.bound:PAY.usual)-(all-old)*PAY.comers))
}
export const staffing=(p,who)=>Math.min(1,hands(p,who)/Math.max(1,posts(p,who)))
// Works the townspeople hold a share in are manned first.
export const manned=(p,b)=>{
  const who=callingOf(b.type),all=hands(p,who),first=finished(p).reduce((n,o)=>n+(o.share&&callingOf(o.type)===who?crew(o):0),0)
  return b.share?Math.min(1,all/Math.max(1,first)):Math.min(1,Math.max(0,all-first)/Math.max(1,posts(p,who)-first))
}
export const wageOf=(p,type)=>Math.round(BUILDINGS[type].wage*(p.pay?PAY.more:1))
const appeal=(p,who)=>{ const usual=USUAL[p.id][who],d=p.ease[who]-usual; return d>0?.45*d/Math.max(.05,1-usual):d }
// A young town draws people by its place, and by how much of what the place gives is worked.
const pull=(p,who)=>{ const y=PORTS[p.id].young,share=shareOf(p.id)[who]; return y?share*y.draw*p.ease[who]*(p.opened?.22+.15*p.opened.length:1):share*PORTS[p.id].pop*(1+appeal(p,who)) }
// Every place of work brings a household and those who serve it: laborers, craftsmen, merchants.
const HOUSEHOLD={poor:{poor:9,middle:4,rich:7},middle:{poor:2,middle:7,rich:3},rich:{poor:1,middle:1,rich:2}}
export const drawn=(p,who)=>pull(p,who)+(posts(p,'poor')*HOUSEHOLD[who].poor+posts(p,'middle')*HOUSEHOLD[who].middle+p.trade/3*HOUSEHOLD[who].rich)*p.ease[who]
export const draw=p=>CALLINGS.reduce((n,who)=>n+drawn(p,who),0)
// How many of each calling the roofs can hold. A town's own houses take few of the upper two.
const OWN_ROOMS={middle:.32,rich:.09}
export function rooms(p) {
  const rows=rowRooms(p),old=housing(p)-rows.middle-rows.rich,now=folk(p)
  const middle=Math.round(old*OWN_ROOMS.middle+rows.middle),rich=Math.round(old*OWN_ROOMS.rich+rows.rich)
  return {poor:Math.max(0,Math.round(old-Math.max(0,now.middle-rows.middle)-Math.max(0,now.rich-rows.rich))),middle,rich}
}
const goals=p=>{ const room=rooms(p); return Object.fromEntries(CALLINGS.map(who=>[who,Math.min(drawn(p,who),room[who])])) }
// The townspeople raise a house where they would like to live, or leave the worst one.
function settle(w,p) {
  const roofs=housing(p),week=Math.floor(w.hour/168)
  if(draw(p)>roofs&&p.pop>roofs*.85) { if(PORTS[p.id].young||week%4===0) { const i=spot(p); if(i!==null) p.houses.push(i) } }
  else if(p.pop<roofs*.55&&p.houses.length>2) leave(p)
}
function settleWeek(w,p) {
  p.trade=Math.round((p.trade*.8+p.moved*.2)*100)/100; p.moved=0
  for(const b of worksAt(p)) if(b.done) { b.net=Math.round(b.run||0); b.run=0 }
  const pace=(PORTS[p.id].young?.pace??.006)*(anyone(w,o=>o.offices[p.id]==='low')?1.4:1)*(anyone(w,o=>resident(o,'surgeon',p.id))?1.5:1)
  const goal=goals(p),now=folk(p),next={...now},share=shareOf(p.id),before=p.pop
  let rose=0
  if(p.supply<.4) for(const who of CALLINGS) next[who]=now[who]*(p.born===undefined?.99:.96)
  // From the top down, so that a trade learned leaves a place below for a newcomer.
  else for(const [i,who] of ['rich','middle','poor'].entries()) {
    const under=['middle','poor',null][i],gap=goal[who]-next[who],step=Math.max(1,pace*(next[who]+share[who]*p.pop)/2)
    if(gap>0) { const n=Math.min(gap,step),up=under?Math.min(n/2,next[under]*.05):0; next[who]+=n; if(under) { next[under]-=up; rose+=up } }
    else { const n=Math.min(-gap,now[who]*.012); next[who]-=n; if(under&&next[under]<goal[under]) next[under]+=n/2 }
  }
  p.pop=Math.max(Math.round(PORTS[p.id].pop*.5),Math.round(next.poor+next.middle+next.rich))
  p.middle=Math.round(next.middle); p.rich=Math.round(next.rich)
  p.week={came:p.pop-before,rose:Math.round(rose)}
  settle(w,p)
}
// How full the rooms for a calling are, and what a row of homes earns in a week.
export const letting=(p,who)=>Math.min(1,folk(p)[who]/Math.max(1,rooms(p)[who]))
export const rentAt=(p,rank,i)=>Math.round(HOMES[rank].rent*comfort(p,i)*letting(p,HOMES[rank].suits))
// A row being raised pays the rent it paid before.
export const rentOf=(p,b)=>rentAt(p,(b.rank??0)-(b.done?0:1),b.lot)
// How much of an input a new work could find here: what the town makes and a month of what lies on the shelves and in store,
// against what the works that stand here already use of it.
function found(p,g,need) {
  let comes=(PORTS[p.id].makes.find(m=>m[0]===g)?.[1]??0)+(p.stock[g]+p.store[g])/28,used=need
  for(const b of worksAt(p)) if(BUILDINGS[b.type].recipe) { const [made,rate,inputs]=recipeOf(p.id,b.type); if(made===g) comes+=rate; used+=rate*(inputs[g]??0) }
  return Math.min(1,comes/used)
}
// What a work would earn in a week at today's prices, with the hands it would find, on this plot or on ordinary ground.
export function prospect(p,type,i=null) {
  const [good,rate,inputs]=recipeOf(p.id,type),need=BUILDINGS[type].hands,crew=Math.min(1,hands(p,callingOf(type))/(posts(p,callingOf(type))+need)),full=rate*(i===null?1:yields(p,type,i))*crew
  const [lack,fed]=Object.entries(inputs).map(([g,per])=>[g,found(p,g,full*per)]).sort((a,b)=>a[1]-b[1])[0]??[null,1],made=full*fed
  return {good,made:Math.round(made*10)/10,crew,lack,fed,net:glut(p,good)?-7*wageOf(p,type):Math.round(7*(made*sellAt(p,good)-Object.entries(inputs).reduce((n,[g,per])=>n+made*per*buyAt(p,g),0)-wageOf(p,type)))}
}
const short=p=>spot(p)===null?'land':'homes'
// The one thing that moves a calling now, or holds it back.
export function plight(p,who) {
  const now=folk(p)[who],want=drawn(p,who),room=rooms(p)[who],goal=Math.min(want,room)
  if(p.supply<.4) return 'fall'
  if(goal<now*.985-1) return room<want?'homes':'fall'
  if(goal>now*1.015+1) return 'grow'
  return room<want?'homes':p.ease[who]<.9?'goods':'work'
}
// The same for the town as a whole.
export function pulse(p) {
  const goal=CALLINGS.reduce((n,who)=>n+goals(p)[who],0),want=draw(p),roofs=housing(p)
  if(p.supply<.4||goal<p.pop*.99) return p.supply>=.4&&roofs<want?short(p):'fall'
  if(goal>p.pop*1.01) return 'grow'
  return roofs<want?short(p):CALLINGS.some(who=>p.ease[who]<.85)?'goods':'work'
}
export {housing,folk}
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
  const calls=.1+.07*RIVALS.filter(r=>rangeOf(r).includes(id)).length
  return Object.fromEntries(CALLINGS.map(who=>[who,Math.round(Math.min(.9,part(CLASS[who])*.5+.4*(CALLINGS.reduce((n,o)=>n+part(CLASS[o]),0)/3)+calls)*1e4)/1e4]))
}
export const USUAL=withFounded(Object.fromEntries(PORT_IDS.map(id=>[id,usual(id)])),usual)
