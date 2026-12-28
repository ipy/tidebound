import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {GOOD_IDS,BUILDINGS} from '../sim/region/data.mjs'
import {portOf,flagship,newShip,storeRoom,removeShip,shipValue,creditLimit} from '../sim/region/core.mjs'
import {manned,posts,hands} from '../sim/region/market.mjs'
import {createBattle,tick} from '../sim/region/battle.mjs'
import {carriage,missing,sharePrice,buyBack,bondMost,RENT} from '../sim/region/partners.mjs'

const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)+n.error); return n }
const refused=(w,c,code)=>{ const before=JSON.stringify(w); assert.equal(step(w,c).error,code); assert.equal(JSON.stringify(w),before) }
const calm=w=>{ w.ships=w.ships.filter(s=>s.owner!=='raider'); w.omen=1e9; w.companies.you.cash=9000; return w }
const total=w=>Object.fromEntries(GOOD_IDS.map(g=>[g,w.ports.reduce((n,p)=>n+p.stock[g]+p.store[g],0)+w.ships.reduce((n,s)=>n+s.cargo[g],0)+w.carts.reduce((n,c)=>n+(c.good===g?c.qty:0),0)
  -w.flow.made[g]+w.flow.used[g]-w.flow.land[g]+w.flow.lost[g]-w.flow.found[g]]))
const place=(w,port,type,lot,more={})=>{ const b={type,lot,done:true,left:0,mats:{},spent:BUILDINGS[type].price,why:null,...more}; portOf(w,port).works.push(b); return b }
// A site at Zara with nothing to build from.
const site=()=>{ const w=calm(start(5)),p=portOf(w,'zara'); for(const g of Object.keys(BUILDINGS.homes.mats)) p.stock[g]=0; place(w,'zara','homes',30,{done:false,left:BUILDINGS.homes.days,mats:{...BUILDINGS.homes.mats}}); return w }

test('carriers finish a site that its own port cannot supply',()=>{
  let w=site(); const b=portOf(w,'zara').works[0],offer=carriage(w,portOf(w,'zara'),b)
  assert.ok(offer.loads.length&&offer.cost>0&&offer.hours>24)
  const before=total(w),cash=w.companies.you.cash
  w=ok(w,{type:'supply',port:'zara',lot:30})
  assert.equal(w.companies.you.cash,cash-offer.cost); assert.deepEqual(total(w),before)
  refused(w,{type:'supply',port:'zara',lot:30},'busy')
  advance(w,offer.hours+24*40)
  assert.ok(portOf(w,'zara').works[0].done); assert.equal(w.carts.length,0); assert.deepEqual(total(w),before)
  const given=site(),q=portOf(given,'zara'); for(const g in q.works[0].mats) q.stock[g]=60
  assert.deepEqual(missing(q,q.works[0]),{}); refused(given,{type:'supply',port:'zara',lot:30},'supplied')
})
test('a carrier waits outside a cordon, and sells what the site no longer needs',()=>{
  let w=ok(site(),{type:'supply',port:'zara',lot:30}); const goods=total(w)
  w.wars.push({a:'ottoman',b:'venice',since:0,until:1e9}); w.cordons.push({port:'zara',by:'ottoman',until:1e9,ships:[newShip(w,'crown','galleon','Guard',[flagship(w).x,flagship(w).y]).id]}); Object.assign(w.ships.at(-1),{colors:'ottoman',stores:1e7,post:'zara'})
  const late=structuredClone(w)
  late.hour=Math.max(...late.carts.map(c=>c.until)); const n=late.carts.length
  refused(site(),{type:'supply',port:'zara',lot:31},'input')
  const held=structuredClone(late); advance(held,1); assert.equal(held.carts.length,n)
  late.cordons=[]; portOf(late,'zara').works=[]; const cash=late.companies.you.cash
  advance(late,1); assert.equal(late.carts.length,0); assert.ok(late.companies.you.cash>cash); assert.deepEqual(total(late),goods)
})
test('townspeople buy half of what earns, are paid half, and man it first',()=>{
  let w=calm(start(6)); const p=portOf(w,'comisa'); Object.assign(p,{standing:20,pop:120}); p.founder='you'
  flagship(w).port='comisa'; p.store.salt=0
  place(w,'comisa','saltpans',40); const b=place(w,'comisa','saltpans',41)
  refused(w,{type:'share',port:'comisa',lot:41,on:true},'books')
  b.book=[20,24,28,24]
  const price=sharePrice(b),cash=w.companies.you.cash; assert.equal(price,360)
  w=ok(w,{type:'share',port:'comisa',lot:41,on:true}); assert.equal(w.companies.you.cash,cash+price)
  const q=portOf(w,'comisa'),[a,s]=q.works
  assert.ok(posts(q)>hands(q,'poor')); assert.ok(manned(q,s)>manned(q,a)); assert.ok(Math.abs(manned(q,s)*18+manned(q,a)*18-Math.min(36,hands(q,'poor')))<1e-9)
  refused(w,{type:'share',port:'comisa',lot:41,on:true},'shared'); refused(w,{type:'raze',port:'comisa',lot:41},'shared')
  assert.ok(buyBack(s)>price)
  const alone=structuredClone(w); portOf(alone,'comisa').works.shift()
  const twin=structuredClone(alone); delete portOf(twin,'comisa').works[0].share
  const week=x=>{ const y=portOf(x,'comisa').works[0]; y.run=100; x.hour=24*7-1; return advance(x,1),x }
  const one=week(alone)
  assert.ok(Math.abs(week(twin).companies.you.cash-one.companies.you.cash-50)<=6)
  w=ok(w,{type:'share',port:'comisa',lot:41,on:false}); assert.equal(portOf(w,'comisa').works[1].share,undefined)
})
test('rooms are let by the week, and earn more by a busy quay',()=>{
  const let1=trade=>{
    let w=calm(start(7)); const p=portOf(w,'zara'); place(w,'zara','warehouse',30); p.trade=trade
    w=ok(w,{type:'letRooms',port:'zara',n:200}); assert.equal(storeRoom(portOf(w,'zara')),200)
    w.hour=24*7-1; advance(w,1); return w
  }
  const busy=let1(160),quiet=let1(20),held=w=>portOf(w,'zara').let.held
  assert.ok(held(busy)>held(quiet)*3); assert.equal(storeRoom(portOf(busy,'zara')),200-held(busy)); assert.ok(held(busy)*RENT>14)
  const w=ok(busy,{type:'letRooms',port:'zara',n:0}); assert.ok(storeRoom(portOf(w,'zara'))<200)
  refused(w,{type:'raze',port:'zara',lot:30},'goods')
  advance(w,24*7); assert.equal(storeRoom(portOf(w,'zara')),200)
  refused(w,{type:'letRooms',port:'zara',n:250},'input'); refused(calm(start(7)),{type:'letRooms',port:'zara',n:50},'present')
})
test('a sea loan is repaid on arrival, lost with the ship, and otherwise becomes debt',()=>{
  const w=calm(start(8)),most=bondMost(flagship(w)); assert.ok(most>0&&most<=shipValue(flagship(w))/2)
  refused(w,{type:'pledge',to:'spalato',amount:most+50},'credit'); refused(w,{type:'pledge',to:'zara',amount:50},'input')
  const lent=ok(w,{type:'pledge',to:'spalato',amount:most}),{owed}=flagship(lent).bond
  assert.equal(lent.companies.you.cash,9000+most); assert.ok(owed>most*1.05&&owed<most*1.4)
  refused(lent,{type:'pledge',to:'ancona',amount:50},'bonded'); assert.ok(creditLimit(lent)<creditLimit(w))
  const go=ok(lent,{type:'sail',to:'spalato'}); for(let i=0;i<300&&!(flagship(go).port==='spalato');i++) advance(go,1)
  assert.equal(flagship(go).bond,undefined); assert.equal(go.debt,0); assert.ok(go.companies.you.cash<9000)
  const lost=structuredClone(lent); removeShip(lost,flagship(lost)); assert.equal(lost.debt,0); assert.equal(lost.companies.you.cash,9000+most)
  assert.ok(most<shipValue(flagship(w))*.51)
  const late=structuredClone(lent); flagship(late).bond.by=late.hour+1; advance(late,24); assert.equal(late.debt,owed)
  const sold=ok(lent,{type:'sellShip',ship:lent.you.ship}); assert.equal(sold.debt,owed)
  const poor=structuredClone(lent); poor.companies.you.cash=10; Object.assign(flagship(poor),{port:null}); flagship(poor).bond.to='zara'
  const back=ok(poor,{type:'dock'}); assert.ok(back.debt>=owed-10)
})
test('hands at the pumps save a hull and cost broadsides',()=>{
  const ship=(id,hp)=>({id,name:id,hull:'marciliana',refit:[],hp,rig:100,crew:24})
  const run=(hp,pump,far)=>{
    const b=createBattle([{ship:ship('a',hp),side:0,goal:'fight'},{ship:ship('b',140),side:1,goal:'fight'}],{from:0,knots:12},4)
    b.ships[0].pump=pump; if(far) { b.ships[1].x=120; b.ships[1].z=0; b.ships.forEach(s=>{ s.sail=0; s.v=0 }) }
    for(let i=0;i<240&&!b.over;i++) { if(!far) Object.assign(b.ships[0],{x:0,z:0,heading:0,v:0,sail:0}); if(!far) Object.assign(b.ships[1],{x:25,z:0,heading:0,v:0,sail:0}); tick(b,()=>false) }
    return b.ships
  }
  assert.ok(run(20,true,true)[0].hp>run(20,false,true)[0].hp+3)
  assert.ok(run(140,true)[0].shots<run(140,false)[0].shots)
  const w=calm(start(9)); refused(w,{type:'orders',pump:true},'input')
})
