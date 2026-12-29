// Other people's coin, holds and hands: carriers to a site, shares, rooms to let and loans on a ship. See docs/company.md.
import {PORTS,PORT_IDS,GOOD_IDS,trades,BUILDINGS} from './data.mjs'
import {MOUTH,route} from './nav.mjs'
import {buyAt,sellAt,rentOf} from './market.mjs'
import {cordoned} from './coastal.mjs'
import {need,note,portOf,shipOf,shipValue,stand,quote,built,storeCap,storeOf,visible} from './core.mjs'

// ---- carriage to a site ----
const lanes=new Map()
const lane=(a,b)=>{
  const key=a+b
  if(!lanes.has(key)) lanes.set(key,route(MOUTH[a],MOUTH[b],'direct',false,[a,b].map(id=>PORTS[id].up).filter(Boolean))?.length??Infinity)
  return lanes.get(key)
}
const batch=(q,g,n)=>{ let sum=0; for(let i=0;i<n;i++) sum+=buyAt(q,g,q.stock[g]-i); return sum }
export const missing=(p,b)=>Object.fromEntries(Object.entries(b.mats).map(([g,n])=>[g,Math.max(0,n-p.store[g]-p.stock[g])]).filter(([,n])=>n))
// What carriers of this sea would ask to bring everything the site cannot find at home.
export function carriage(w,p,b) {
  const loads=[]
  for(const [good,n] of Object.entries(missing(p,b))) {
    let best=null
    for(const {id:from} of w.ports) if(from!==p.id&&PORTS[from].sea===PORTS[p.id].sea&&trades(from,good)&&!cordoned(w,from)) {
      const q=portOf(w,from),qty=Math.min(n,q.stock[good]),miles=lane(from,p.id)
      if(!qty||miles===Infinity) continue
      const cost=batch(q,good,qty)+qty*Math.max(1,Math.ceil(miles/60)),offer={good,qty,from,cost,hours:24+Math.ceil(miles/4)}
      if(!best||qty>best.qty||qty===best.qty&&cost<best.cost) best=offer
    }
    if(best) loads.push(best)
  }
  return {loads,cost:loads.reduce((n,l)=>n+l.cost,0),hours:Math.max(0,...loads.map(l=>l.hours))}
}
export const coming=(w,p,b)=>w.carts.filter(c=>c.port===p.id&&c.lot===b.lot)
export function supply(w,port,lot) {
  const p=portOf(w,port),b=p?.works.find(b=>b.lot===lot)
  need(b&&!b.done&&visible(w,port),'input'); need(!cordoned(w,port),'cordon'); need(!coming(w,p,b).length,'busy')
  need(Object.keys(missing(p,b)).length,'supplied')
  const {loads,cost}=carriage(w,p,b)
  need(loads.length,'carrier'); need(w.companies.you.cash>=cost,'cash')
  w.companies.you.cash-=cost; b.spent+=cost
  for(const {good,qty,from,hours} of loads) {
    portOf(w,from).stock[good]-=qty
    w.carts.push({port,lot,good,qty,from,until:w.hour+hours})
  }
}
export function cartsHour(w) {
  for(const c of w.carts) if(c.until<=w.hour&&!cordoned(w,c.port)) {
    const p=portOf(w,c.port),b=p.works.find(b=>b.lot===c.lot&&!b.done),used=Math.min(c.qty,b?.mats[c.good]??0)
    if(used) { b.mats[c.good]-=used; w.flow.used[c.good]+=used }
    for(let i=used;i<c.qty;i++) { w.companies.you.cash+=sellAt(p,c.good); p.stock[c.good]++ }
    c.landed=true
    note(w,'carried',{port:c.port,good:c.good,n:c.qty})
  }
  w.carts=w.carts.filter(c=>!c.landed)
}

// ---- a share for the townspeople ----
export const SHARE={weeks:30,books:4,standing:10,back:1.25}
export const average=b=>b.book?.length?b.book.reduce((n,v)=>n+v,0)/b.book.length:0
export const sharePrice=b=>Math.max(0,Math.min(b.spent,Math.round(average(b)*SHARE.weeks/2)))
export const buyBack=b=>Math.ceil(b.share*SHARE.back)
export function share(w,port,lot,on) {
  const p=portOf(w,port),b=p?.works.find(b=>b.lot===lot),c=w.companies.you
  need(b?.done&&BUILDINGS[b.type].recipe&&visible(w,port),'input')
  if(on) {
    need(!b.share,'shared'); need(p.standing>=SHARE.standing,'standing'); need((b.book?.length??0)>=SHARE.books,'books')
    const price=sharePrice(b)
    need(price>=50,'profit')
    b.share=price; c.cash+=price
  } else {
    need(b.share,'input'); need(c.cash>=buyBack(b),'cash')
    c.cash-=buyBack(b); delete b.share
  }
}

// ---- rooms to let ----
export const RENT=.2
export function letRooms(w,port,n) {
  const p=portOf(w,port)
  need(p&&visible(w,port)&&built(p,'warehouse'),'present')
  need(Number.isSafeInteger(n)&&n>=0&&n%50===0&&n<=storeCap(p),'input')
  p.let.want=n
}
export function partnersWeek(w,p) {
  const c=w.companies.you
  for(const b of p.works) if(b.done&&BUILDINGS[b.type].recipe) {
    b.book=[...(b.book??[]),b.net??0].slice(-SHARE.books)
    if(!b.share) continue
    const part=Math.max(0,Math.floor((b.net??0)/2)),paid=Math.min(part,c.cash)
    c.cash-=paid; c.arrears+=part-paid
    stand(w,p.id,.25)
  }
  for(const b of p.works) if(b.type==='homes'&&(b.done||b.rank)) { const rent=rentOf(p,b); c.cash+=rent; b.net=rent }
  if(!p.let.want&&!p.let.held) return
  const rent=Math.round(p.let.held*RENT),store=p.works.find(b=>b.done&&b.type==='warehouse')
  c.cash+=rent; if(store) store.run=(store.run||0)+rent
  p.let.held=Math.max(0,Math.min(p.let.want,Math.round(p.trade),storeCap(p)-storeOf(p)))
}

// ---- a loan on one ship and one passage ----
export const bondMost=s=>Math.floor((shipValue(s)+GOOD_IDS.reduce((n,g)=>n+s.basis[g],0))/100)*50
export const premium=q=>Math.ceil(6+q.length/400+q.wary*50)
export function pledge(w,id,to,amount) {
  const s=shipOf(w,id??w.you.ship)
  need(s?.owner==='you'&&s.port,'atSea'); need(!s.bond,'bonded'); need(MOUTH[to]&&to!==s.port,'input')
  need(portOf(w,s.port).standing>=0,'standing')
  need(Number.isSafeInteger(amount)&&amount>0,'input'); need(amount<=bondMost(s),'credit')
  const q=quote(w,s,to)
  need(q,'noRoute')
  s.bond={amount,owed:Math.ceil(amount*(1+premium(q)/100)),to,by:w.hour+Math.round(q.high*3)+240}
  w.companies.you.cash+=amount
}
// The loan stops hanging on the ship and becomes the captain's own debt.
export function callBond(w,s) { w.debt+=s.bond.owed; note(w,'bondLate',{ship:s.name,n:s.bond.owed}); delete s.bond }
export function bondDue(w,s) {
  if(s.bond?.to!==s.port) return
  const {owed}=s.bond,c=w.companies.you,paid=Math.min(owed,c.cash)
  c.cash-=paid; w.debt+=owed-paid
  if(s.trip) s.trip.fees+=owed-s.bond.amount
  note(w,'bondPaid',{ship:s.name,n:owed}); delete s.bond
}
export function bondsDay(w) { for(const s of w.ships) if(s.bond&&s.bond.by<=w.hour) callBond(w,s) }
