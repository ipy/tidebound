// Open ground and a working network: docs/open-ground.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {PORTS,PORT_IDS,GOOD_IDS,BUILDINGS} from '../sim/region/data.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {target,townDay,pulse,buyAt,sellAt} from '../sim/region/market.mjs'
import {portOf,flagship} from '../sim/region/core.mjs'
import {OPENING,RESERVED,CELLS,cell,rowOf,reach,site,merit,housing,spot,yields} from '../sim/region/ground.mjs'

const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)+' '+n.error); return n }
const fresh=(seed=3)=>{ const w=start(seed); w.companies.you.cash=1e5; w.omen=1e9; portOf(w,'comisa').founder='you'; for(const p of w.ports) p.standing=30; for(const s of w.ships) if(s.owner==='raider') s.quiet=1e9; return w }
const add=(p,type,lot)=>{ p.houses=p.houses.filter(i=>i!==lot); p.works.push({type,lot,done:true,left:0,mats:{},spent:0,why:null}) }
const run=(w,days)=>{ for(let n=24*days;n>0;) { n-=advance(w,n)||1; w.pending=null } return w }

test('every port opens with lanes to all its houses and free ground to build on',()=>{
  for(const id of PORT_IDS) {
    const p=portOf(start(1),id),top=reach(p)
    assert.ok(p.houses.every(i=>rowOf(i)<=top&&!RESERVED.has(i)&&!p.steps.includes(i)),id)
    assert.equal(new Set(p.houses).size,p.houses.length); assert.ok(housing(p)>=p.pop)
    assert.ok([...Array(CELLS).keys()].some(i=>site(p,'warehouse',i).home===0),id)
  }
})
test('ground is refused with its reason before any money moves',()=>{
  const w=fresh(),at=(port,work,lot)=>step(w,{type:'build',port,work,lot}).error,z=portOf(w,'zara')
  assert.equal(at('zara','warehouse',cell(0,0)),'lot'); assert.equal(at('zara','warehouse',z.steps[0]),'lot')
  assert.equal(at('zara','saltpans',z.houses.find(i=>rowOf(i)>1)),'shore'); add(portOf(w,'comisa'),'warehouse',cell(0,4)); assert.equal(at('comisa','homes',cell(3,0)),'road')
  assert.equal(at('comisa','steps',cell(0,3)),'slope'); assert.equal(at('zara','warehouse',CELLS),'lot'); assert.equal(at('zara','berth',3),'lot')
  assert.equal(merit(z,'saltpans',cell(2,2)),null)
})
test('a forecast equals the price paid and the output made',()=>{
  const w=fresh(),p=portOf(w,'zara'),lot=p.houses.find(i=>rowOf(i)===1),told=site(p,'warehouse',lot)
  assert.ok(told.home>0&&told.plot>0)
  const n=ok(w,{type:'build',port:'zara',work:'warehouse',lot}),q=portOf(n,'zara')
  assert.equal(w.companies.you.cash-n.companies.you.cash,told.price); assert.ok(!q.houses.includes(lot)); assert.equal(q.standing,p.standing-1); assert.ok(housing(q)<housing(p))
  const made=lot=>{ const w=fresh(),p=portOf(w,'zara'); add(p,'saltpans',lot); for(let d=0;d<100;d++) { p.stock.salt=0; run(w,1) } return p.works[0].made }
  const [near,far]=[cell(0,-2),cell(0,-5)].map(i=>[made(i),site(portOf(fresh(),'zara'),'saltpans',i).share])
  assert.ok(near[0]>far[0]); assert.ok(Math.abs(near[0]/far[0]-near[1]/far[1])<.02,JSON.stringify([near,far]))
})
test('guilds ask more for each further workshop, and only for workshops',()=>{
  const w=fresh(),p=portOf(w,'zara'),free=()=>[...Array(CELLS).keys()].find(i=>!site(p,'curing',i).why),paid=()=>site(p,'curing',free())
  assert.equal(paid().guild,0); add(p,'press',cell(1,3)); const second=paid(); assert.ok(second.guild>0); assert.equal(second.price,BUILDINGS.curing.price+second.plot+second.home+second.guild)
  add(p,'curing',cell(1,4)); assert.equal(paid().guild,second.guild*2); assert.equal(site(p,'homes',free()).guild,0)
  add(portOf(w,'ancona'),'warehouse',cell(1,3)); assert.equal(site(portOf(w,'ancona'),'curing',[...Array(CELLS).keys()].find(i=>!site(portOf(w,'ancona'),'curing',i).why)).guild,0)
})
test('the same works laid out well and badly make two different towns',()=>{
  const build=plan=>{ const w=fresh(),p=portOf(w,'comisa'); for(const [type,r,c] of plan) add(p,type,cell(r,c)); return p }
  const good=build([['steps',1,3],['curing',0,3],['press',2,2],['well',1,-3],['market',1,-2],['homes',1,-4],['homes',2,-3],['homes',2,-2]])
  const bad=build([['steps',1,3],['curing',1,-4],['press',2,-6],['well',0,6],['market',0,5],['homes',1,-3],['homes',1,-5],['homes',1,-6]])
  const share=(p,type)=>{ const b=p.works.find(b=>b.type===type); return yields(p,type,b.lot) }
  assert.ok(share(good,'curing')>share(bad,'curing')*1.25); assert.ok(share(good,'press')>share(bad,'press')*1.4); assert.ok(housing(good)>housing(bad)*1.25,`${housing(good)} ${housing(bad)}`)
  assert.ok(yields(good,'weaving',cell(1,-1))>yields(build([['steps',1,3]]),'weaving',cell(1,-1)))
})
test('steps open a terrace, residents settle it unasked, and steps in use stay',()=>{
  const w=fresh(),p=portOf(w,'comisa'); w.you.port='comisa'; flagship(w).port='comisa'; add(p,'curing',cell(0,3)); add(p,'press',cell(0,4)); add(p,'saltpans',cell(0,-3)); add(p,'curing',cell(0,-4)); add(p,'warehouse',cell(0,5)); add(p,'curing',cell(0,6))
  const live=days=>{ for(let d=0;d<days;d++) { for(const g of Object.keys(PORTS.comisa.uses)) p.stock[g]=target(p,g); townDay(w,p); w.hour+=24 } }
  live(420); assert.equal(spot(p),null); assert.equal(pulse(p),'land'); assert.ok(p.houses.every(i=>rowOf(i)===1))
  const before=p.pop,lot=p.houses[0]; add(p,'steps',lot); live(200)
  assert.ok(p.houses.some(i=>rowOf(i)===2)); assert.ok(p.pop>before,`${p.pop} ${before}`)
  assert.equal(step(w,{type:'raze',port:'comisa',lot}).error,'road')
})
test('the factor buys and sells only inside the owner’s limits',()=>{
  const w=fresh(),p=portOf(w,'zara'); add(p,'warehouse',cell(0,-2))
  assert.equal(step(w,{type:'terms',port:'ancona',good:'salt',mode:'stock',keep:20,price:9}).error,'present')
  for(const bad of [{keep:401,price:5},{keep:-1,price:5},{keep:1.5,price:5},{keep:5,price:0}]) assert.equal(step(w,{type:'terms',port:'zara',good:'salt',mode:'stock',...bad}).error,'input')
  const cap=buyAt(p,'salt')+1,n=ok(w,{type:'terms',port:'zara',good:'salt',mode:'stock',keep:400,price:cap}),c=n.companies.you.cash; run(n,3)
  const q=portOf(n,'zara'); assert.ok(q.store.salt>0&&q.storeCost.salt<=cap*q.store.salt&&n.companies.you.cash<c)
  const floor=sellAt(q,'salt')-1,m=ok(n,{type:'terms',port:'zara',good:'salt',mode:'sell',keep:3,price:Math.max(1,floor)}); run(m,20)
  assert.ok(portOf(m,'zara').store.salt>=3&&portOf(m,'zara').store.salt<q.store.salt)
  assert.equal(portOf(ok(m,{type:'terms',port:'zara',good:'salt',mode:'leave'}),'zara').terms.salt,undefined)
})
test('a captain feeds a workshop in another port by the book, and it stops when the rule goes',()=>{
  const site=PORT_IDS.find(id=>PORTS[id].yards.includes('weaving')),input=Object.keys(BUILDINGS.weaving.recipe[2])[0]
  const from=PORT_IDS.find(id=>id!==site&&PORTS[id].sea===PORTS[site].sea&&PORTS[id].makes?.[input])??PORT_IDS.find(id=>id!==site&&PORTS[id].sea===PORTS[site].sea&&id in OPENING&&portOf(start(1),id).stock[input]>0)
  const build=rule=>{
    let w=fresh(); const p=portOf(w,site),s=flagship(w); add(p,'weaving',cell(0,-2)); add(p,'warehouse',cell(0,-3)); if(rule) p.terms[input]={mode:'stock',keep:60,price:200}
    w=ok(w,{type:'buyShip',hull:'brigantine'}); const ship=w.ships.at(-1); w=ok(w,{type:'hire',ship:ship.id})
    const d=w.ships.at(-1); d.port=from; [d.x,d.y]=MOUTH[from]
    w=ok(w,{type:'order',ship:d.id,stops:[from,site],reserve:100,margin:5,style:'direct'})
    // Bare shelves at the workshop's port, so only the captain can feed it.
    for(let day=0;day<90;day++) { portOf(w,site).stock[input]=0; portOf(w,from).stock[input]=Math.max(portOf(w,from).stock[input],80); portOf(w,site).stock.cloth=Math.min(portOf(w,site).stock.cloth,20); run(w,1) }
    return portOf(w,site).works[0].made??0
  }
  const fed=build(true),starved=build(false)
  assert.ok(fed>20&&fed>starved*3,`${from}>${site} ${input} ${fed} ${starved}`)
})
test('two years with a network keep goods and money whole numbers and the towns bounded',()=>{
  const w=fresh(5); for(const [id,type] of [['zara','saltpans'],['comisa','curing']]) { const p=portOf(w,id); add(p,type,cell(0,-3)); add(p,'warehouse',cell(0,-2)); p.terms.salt={mode:id==='zara'?'sell':'stock',keep:20,price:id==='zara'?3:30} }
  run(w,730)
  for(const p of w.ports) {
    assert.ok(GOOD_IDS.every(g=>Number.isSafeInteger(p.stock[g])&&p.stock[g]>=0&&Number.isSafeInteger(p.store[g])&&p.store[g]>=0&&Number.isSafeInteger(p.storeCost[g])),p.id)
    assert.ok(p.pop>=PORTS[p.id].pop*.5&&p.pop<PORTS[p.id].pop*(p.id==='comisa'?12:2),`${p.id} ${p.pop}`)
    assert.equal(new Set([...p.houses,...p.steps,...p.works.map(b=>b.lot)]).size,p.houses.length+p.steps.length+p.works.length)
  }
  assert.ok(Number.isSafeInteger(w.companies.you.cash))
})
