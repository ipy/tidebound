import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,engage,storm} from '../sim/region/world.mjs'
import {GOOD_IDS,PORTS} from '../sim/region/data.mjs'
import {MOUTH,distance,isSea} from '../sim/region/nav.mjs'
import {flagship,portOf,loadOf,mine,newShip,consorts,quote} from '../sim/region/core.mjs'
import {idle} from '../sim/region/idle.mjs'
import {buyAt} from '../sim/region/market.mjs'
import * as C from '../sim/region/coastal.mjs'
import {createAssault,decide,fight,standing,seatOf,lanes,path} from '../sim/region/assault.mjs'
import {OPENING,cell,rowOf} from '../sim/region/ground.mjs'

const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)+' '+n.error); return n }
const calm=w=>{ w.ships=w.ships.filter(s=>s.owner!=='raider'); w.lairs=[]; w.omen=1e9; return w }
const ledger=w=>Object.fromEntries(GOOD_IDS.map(g=>[g,w.ports.reduce((n,p)=>n+p.stock[g]+p.store[g],0)+w.ships.reduce((n,s)=>n+s.cargo[g],0)-w.flow.made[g]+w.flow.used[g]-w.flow.land[g]+w.flow.lost[g]-w.flow.found[g]]))
// A galleon with a second one in company, lying in a port or off it.
function squadron(seed,{off=null,at='zara',men=0,powder=0,war=null}={}) {
  const w=calm(start(seed)),c=w.companies.you
  w.ships=w.ships.filter(s=>s.owner!=='you'); c.cash=60000; w.rank=3
  const lead=newShip(w,'you','galleon','Lead',MOUTH[at],at),second=newShip(w,'you','galleon','Second',MOUTH[at],at)
  w.you={ship:lead.id,port:null}; second.captain={name:'Marin',trait:'steady'}; second.join=true
  for(const s of [lead,second]) { s.stores=3000; s.troops=men/2; s.cargo.powder=powder/2; s.basis.powder=powder*20; w.flow.found.powder+=powder/2; if(off) { s.port=null; [s.x,s.y]=MOUTH[off] } }
  if(war) { w.wars.push({a:war[0],b:war[1],until:1e9}); w.commission={issuer:war[0],against:war[1],since:0} }
  return w
}
const wait=(w,hours,until=()=>false)=>{ for(let i=0;i<hours&&!w.pending&&!until(w);i++) advance(w,1); return w }

test('a squadron sails, keeps company, docks together and pays each ship its own way',()=>{
  let w=squadron(3)
  const [a,b]=mine(w),fee=quote(w,a,'ancona').fee+quote(w,b,'ancona').fee,cash=w.companies.you.cash
  assert.equal(step(w,{type:'order',ship:b.id,stops:['zara','ancona']}).error,'joined')
  w=ok(w,{type:'sail',to:'ancona'})
  assert.equal(cash-w.companies.you.cash,fee)
  advance(w,8)
  const [p,q]=mine(w)
  assert.ok(!q.port&&distance([p.x,p.y],[q.x,q.y])<2)
  wait(w,400,w=>flagship(w).port)
  assert.deepEqual(mine(w).map(s=>s.port),['ancona','ancona'])
  // Released, it can take its own orders again.
  w=ok(w,{type:'join',ship:b.id,on:false}); w=ok(w,{type:'order',ship:b.id,stops:['zara','ancona']})
  assert.equal(consorts(w,flagship(w)).length,0)
})
test('two ships do better than one against the same raider, and obey separate orders',()=>{
  const run=(two,seed)=>{
    const w=squadron(seed,{off:'fiume'}),[a,b]=mine(w)
    for(const s of [a,b]) { s.hull='marciliana'; s.hp=105; s.crew=22 }
    ;[a.x,a.y]=[b.x,b.y]=[150,150]
    if(!two) w.ships=w.ships.filter(s=>s!==b)
    const foes=[0].map(()=>{ const r=newShip(w,'raider','fusta','r',[150,151]); r.base='segna'; r.cove=[150,150]; r.crew=34; return r.id })
    w.pending={kind:'raid',foes}; w.stance='fight'
    const n=ok(w,{type:'encounter',choice:'officer'})
    return n.journal.at(-1).result==='won'?1:0
  }
  let one=0,both=0
  for(let seed=1;seed<25;seed++) { one+=run(false,seed); both+=run(true,seed) }
  assert.ok(both>one+8,`${both} against ${one}`)
  let w=squadron(5,{off:'fiume'})
  const r=newShip(w,'raider','fusta','r',[150,151]); r.base='segna'; r.cove=[150,150]
  w.pending={kind:'raid',foes:[r.id]}
  w=ok(w,{type:'encounter',choice:'fight'})
  const second=mine(w)[1].id
  w=ok(w,{type:'orders',ship:second,course:1,sail:1})
  engage(w,8)
  assert.equal(w.battle.ships.find(s=>s.id===second).course,1,'a hand order holds')
  w=ok(w,{type:'signal',goal:'evade'})
  assert.equal(w.battle.ships.find(s=>s.id===second).goal,'evade')
  assert.equal(step(w,{type:'orders',ship:r.id,sail:0}).error,'input')
})
test('the captain climbs aboard a consort when the flagship goes down',()=>{
  const w=squadron(9,{off:'fiume'}),[a,b]=mine(w)
  a.hp=0; advance(w,1)
  assert.equal(w.you.ship,b.id); assert.equal(flagship(w).join,false); assert.equal(w.you.port,null)
})
test('raiders leave twenty guns alone',()=>{
  const w=squadron(9,{off:'fiume'}),[a]=mine(w); [a.x,a.y]=[150,150]; mine(w)[1].x=150; mine(w)[1].y=150
  const r=newShip(w,'raider','fusta','segna',[150,151]); Object.assign(r,{base:'segna',cove:[150,150],stores:1e6})
  advance(w,1); assert.equal(r.prey,null)
})

test('a blockade works only through real stock, and lifts when the captain sails',()=>{
  let w=squadron(4,{off:'valona',war:['venice','ottoman']})
  const before=ledger(w)
  w=ok(w,{type:'invest'})
  assert.ok(w.ports.filter(p=>p.flag==='ottoman').every(p=>p.standing<=-55))
  assert.equal(portOf(w,'ancona').standing,0,'a lawful war offends only the enemy')
  w.siege.relief=null
  const p=portOf(w,'valona'),full=p.guard.men,stock=['fish','cloth','iron'].reduce((n,g)=>n+p.stock[g],0),price=buyAt(p,'iron')
  wait(w,24*40)
  assert.ok(['fish','cloth','iron'].reduce((n,g)=>n+p.stock[g],0)<stock*.6)
  assert.ok(buyAt(p,'iron')>price)
  assert.deepEqual(ledger(w),before)
  const all=p=>Object.keys(PORTS.valona.uses).reduce((n,g)=>n+p.stock[g],0),low=all(p)
  w=ok(w,{type:'sail',at:[150,150]})
  assert.equal(w.siege,null)
  advance(w,24*60)
  assert.ok(all(portOf(w,'valona'))>low+8); assert.ok(full>0)
  assert.equal(step(squadron(4,{off:'comisa'}),{type:'invest'}).error,'gone')
})
test('piracy without a commission is heard of everywhere',()=>{
  const w=ok(squadron(4,{off:'valona'}),{type:'invest'})
  assert.ok(portOf(w,'ancona').standing<0); assert.equal(w.crimes,1)
})
test('guns need powder, break walls and are shot at, then terms get easier',()=>{
  let w=squadron(4,{off:'valona',men:200,powder:40,war:['venice','ottoman']})
  const before=ledger(w)
  w=ok(w,{type:'invest'}); w.siege.relief=null
  const first=C.resolve(w)
  assert.equal(step(w,{type:'summon',ask:'yield'}).error,'defiant')
  w=ok(w,{type:'bombard',on:true})
  wait(w,24*8,w=>!w.siege.fire)
  assert.equal(w.siege.walls,0); assert.ok(mine(w).reduce((n,s)=>n+s.cargo.powder,0)<40); assert.ok(mine(w).some(s=>s.hp<230))
  assert.ok(C.resolve(w)<first-.3)
  assert.deepEqual(ledger(w),before)
  const cash=w.companies.you.cash
  const paid=ok(w,{type:'summon',ask:'ransom'})
  assert.equal(paid.companies.you.cash-cash,C.ransomOf(portOf(w,'valona'))); assert.equal(paid.siege,null)
  const treaty=ok(w,{type:'summon',ask:'treaty'})
  assert.equal(portOf(treaty,'valona').flag,'ottoman'); assert.equal(quote(treaty,{...flagship(treaty),port:'valona'},'bari').dues,0)
  assert.equal(step(squadron(4,{off:'valona',war:['venice','ottoman']}),{type:'bombard',on:true}).error,'input')
})
test('relief must be met, and beating it weighs on the town',()=>{
  let w=squadron(6,{off:'spalato',war:['ottoman','venice']})
  w=ok(w,{type:'invest'}); w.siege.relief=w.hour+1
  wait(w,24*30)
  assert.equal(w.pending?.kind,'relief')
  const will=C.resolve(w),away=ok(w,{type:'relief',choice:'withdraw'})
  assert.equal(away.siege,null)
  for(const id of w.pending.foes) Object.assign(w.ships.find(s=>s.id===id),{crew:6,hp:20})
  w=ok(w,{type:'relief',choice:'officer'})
  assert.ok(w.siege.beaten); assert.ok(C.resolve(w)<will)
  assert.equal(w.ships.filter(s=>s.owner==='crown').length,0)
  // Left alone, the same ships come in and end the siege.
  let late=ok(squadron(6,{off:'spalato',war:['ottoman','venice']}),{type:'invest'})
  late.siege.relief=late.hour+1; advance(late,2)
  const men=portOf(late,'spalato').guard.men; for(const s of late.ships.filter(s=>s.owner==='crown')) s.spared=1e9
  wait(late,24*30,w=>!w.siege)
  assert.equal(late.siege,null); assert.ok(portOf(late,'spalato').guard.men>men)
})

const field=(o={})=>decide(createAssault({port:{...OPENING.zara,works:[]},men:170,defenders:130,seed:1,...o}))
const mean=(o,f)=>{ let n=0; for(let s=1;s<=40;s++) n+=f(field({...o,seed:s*7919})); return n/40 }
test('a landing replays, ends for every port and follows its lanes',()=>{
  assert.deepEqual(field(),field())
  for(const id of Object.keys(PORTS)) for(const men of [24,150,600]) {
    const port={...OPENING[id],works:[]},ways=lanes(port),b=createAssault({port,men,defenders:90,seed:men})
    assert.ok(path(ways,cell(0,0),b.seat)!==null,id)
    for(let i=0;i<1300&&!b.over;i++) { const at=b.units.map(u=>[u.at,u.to]); fight(b); b.units.forEach((u,k)=>assert.ok(u.at===at[k][0]||ways[at[k][0]].some(x=>x[0]===u.at))) }
    assert.ok(b.over,id); assert.ok(standing(b,0)<=men&&standing(b,1)<=90)
  }
  assert.equal(rowOf(seatOf({...OPENING.comisa,works:[]})),1)
})
test('night, broken walls, the beach and a battery each change the losses as told',()=>{
  const lost=o=>mean(o,b=>b.lost[0])
  const plain=lost({})
  assert.ok(lost({night:true})<plain); assert.ok(lost({walls:0})<plain*.85); assert.ok(lost({place:'beach'})<plain); assert.ok(lost({battery:true})>plain)
  assert.ok(lost({walls:0,place:'beach'})>=lost({walls:0})*.95,'without walls the quay is no worse')
  assert.ok(mean({men:110},b=>b.over==='taken')<.5&&mean({men:260},b=>b.over==='taken')>.9)
})
test('a captain can lead every company or none',()=>{
  let w=squadron(8,{off:'valona',men:200,war:['venice','ottoman']})
  assert.equal(step(w,{type:'land',place:'quay'}).error,'far')
  w=ok(w,{type:'invest'}); w=ok(w,{type:'land',place:'beach'})
  assert.equal(advance(w,5),0); assert.equal(step(w,{type:'repair'}).error,'battle')
  const id=w.assault.units.find(u=>u.side===0).id
  w=ok(w,{type:'march',units:[id,'d0'],to:cell(0,3)})
  assert.equal(w.assault.units.find(u=>u.id==='d0').hand,undefined,'the enemy takes no orders')
  storm(w,60); assert.ok(w.assault.units[0].at>cell(0,-6))
  const back=ok(w,{type:'recall'}); const home=ok(back,{type:'landed'})
  assert.equal(home.assault,null); assert.ok(C.troops(home)>150&&home.siege)
  storm(w,3000,true); assert.ok(w.assault.over)
  w=ok(w,{type:'landed'}); assert.ok(['input','pending'].includes(step(w,{type:'landed'}).error))
})
test('a taken port can be handed over or held, pays, is fought for and keeps every deed',()=>{
  const taken=()=>{ let w=squadron(8,{off:'valona',men:300,war:['venice','ottoman']}); portOf(w,'valona').works.push({type:'warehouse',lot:3,done:true,left:0,mats:{},spent:320,why:null}); portOf(w,'valona').store.salt=9; w.flow.found.salt+=9; w=ok(w,{type:'invest'}); w.siege.walls=0; w=ok(w,{type:'land',place:'quay'}); storm(w,3000,true); assert.equal(w.assault.over,'taken'); return ok(w,{type:'landed'}) }
  const w=taken()
  assert.equal(w.pending.kind,'spoils')
  const ceded=ok(w,{type:'spoils',choice:'cede'})
  assert.equal(portOf(ceded,'valona').flag,'venice'); assert.ok(portOf(ceded,'venice').standing>=18)
  let held=ok(w,{type:'spoils',choice:'hold'})
  const p=()=>portOf(held,'valona')
  assert.equal(p().flag,'you'); assert.ok(p().guard.men>=10); assert.equal(p().works.length,1); assert.equal(p().store.salt,9)
  const cash=held.companies.you.cash; for(const s of mine(held)) s.troops=0
  p().held.next=1e9; p().guard.men=60; advance(held,24*7*6); assert.ok(p().flag==='you')
  assert.ok(held.companies.you.cash>cash-24*7*6*3); assert.ok(p().guard.men>0)
  // The old owner comes back. An empty wall loses the port, a strong one keeps it.
  const siege=men=>{ const v=structuredClone(held),q=portOf(v,'valona'); q.guard.men=men; q.held.next=v.hour; for(const s of mine(v)) { s.port='zara'; [s.x,s.y]=MOUTH.zara }; for(let i=0;i<24*60&&q.flag==='you'&&!q.held.beaten;i++) advance(v,1); return q }
  assert.equal(siege(12).flag,'ottoman'); const kept=siege(500); assert.equal(kept.flag,'you'); assert.equal(kept.held.beaten,1)
  assert.equal(siege(12).works.length,1)
  held.companies.you.cash=20000; const known=ok(held,{type:'recognize',port:'valona'}); assert.ok(portOf(known,'valona').held.known)
})
test('soldiers are levied within limits, take room and draw wages',()=>{
  let w=squadron(2)
  const [a]=mine(w),load=loadOf(a)
  w=ok(w,{type:'levy',n:80}); assert.equal(C.troops(w),80); assert.equal(loadOf(flagship(w)),load+20)
  assert.equal(step(w,{type:'levy',n:80}).error,'men')
  assert.equal(step(w,{type:'sellShip',ship:a.id}).error,'goods')
  w=ok(w,{type:'levy',n:-80}); assert.equal(C.troops(w),0); assert.equal(step(w,{type:'levy',n:-1}).error,'troops')
})
test('wars come and go, a cordon starves a port, and a ship can turn back, run or fight',()=>{
  let w=calm(start(11)),seen=0
  for(let i=0;i<200&&!w.cordons.length;i++) advance(w,168)
  assert.ok(w.cordons.length); const c=w.cordons[0]
  assert.ok(w.wars.some(x=>[x.a,x.b].includes(c.by)))
  w=squadron(11); w.wars=[{a:'ottoman',b:'venice',until:1e9}]
  const watch=['galleon','marciliana'].map(h=>{ const s=newShip(w,'crown',h,'x',MOUTH.spalato); Object.assign(s,{colors:'ottoman',post:'spalato',stores:1e7}); return s.id })
  w.cordons=[{port:'spalato',by:'ottoman',until:1e9,ships:watch}]
  const iron=portOf(w,'spalato').stock.iron
  advance(w,24*30); assert.ok(portOf(w,'spalato').stock.iron<iron*.6)
  for(let s=0;s<20&&!seen;s++) { const v=structuredClone(w); v.seed+=s; const n=ok(v,{type:'sail',to:'spalato'}); wait(n,200,x=>flagship(x).port); if(n.pending?.kind==='cordon') { seen=1; w=n } }
  assert.ok(seen)
  const turned=ok(w,{type:'cordon',choice:'turn'}); assert.equal(flagship(turned).voyage,null)
  let run=ok(w,{type:'cordon',choice:'run'}); engage(run,4000,true); run=ok(run,{type:'settle'})
  if(flagship(run)?.voyage) { wait(run,60,x=>flagship(x).port); assert.equal(flagship(run).port,'spalato') }
  const fought=ok(w,{type:'cordon',choice:'fight'}); assert.ok(portOf(fought,'valona').standing<=-28)
  const alone=idle(structuredClone(w),30,'delegated').world; assert.notEqual(alone.pending?.kind,'cordon')
  assert.equal(idle(structuredClone(w),30,'guarded').done,0)
})
test('a commission needs a war, a name and a welcome, and amends cost coin',()=>{
  let w=squadron(12); w.commission=null
  assert.equal(step(w,{type:'enlist',against:'ottoman'}).error,'gone')
  w.wars=[{a:'venice',b:'ottoman',until:1e9}]
  assert.equal(step(w,{type:'enlist',against:'ottoman'}).error,'standing')
  portOf(w,'zara').standing=20; w=ok(w,{type:'enlist',against:'ottoman'}); assert.equal(w.commission.issuer,'venice')
  for(const p of w.ports) if(p.flag==='ottoman') p.standing=-60
  assert.equal(step(w,{type:'amends',flag:'ottoman'}).error,'war')
  w=ok(w,{type:'resign'}); const price=C.amendsOf(w,'ottoman'),cash=w.companies.you.cash
  w=ok(w,{type:'amends',flag:'ottoman'}); assert.equal(cash-w.companies.you.cash,price); assert.equal(portOf(w,'valona').standing,-10)
})
test('unattended years with wars stay supplied, whole and bounded',()=>{
  const w=start(+(process.env.SEED||31)),opening=ledger(w)
  let thin=0,days=0,wars=0
  for(let q=0;q<+(process.env.YEARS||2)*4;q++) {
    advance(w,91*24); wars+=w.wars.length
    for(const p of w.ports) { days++; if(p.supply<.35) thin++; assert.ok(p.guard.men>=0) }
    for(const s of w.ships) assert.ok(s.port||isSea(s.x,s.y))
    assert.ok(w.ships.filter(s=>s.owner==='crown').length<9&&w.cordons.length<4)
  }
  assert.deepEqual(ledger(w),opening); assert.ok(wars>0); assert.ok(thin/days<.08,`${thin}/${days}`)
  assert.ok(JSON.stringify(w).length<470000)
})
