// The houses contract: what a rival remembers, and matters that can be settled more than one way.
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,strain,dealFloor} from '../sim/region/world.mjs'
import {scenes} from '../sim/region/story.mjs'
import {HOUSES,COMPANIES,RIVALS,GOOD_IDS,MATES,MATE_IDS,rangeOf} from '../sim/region/data.mjs'
import {MOUTH,anchorageNear} from '../sim/region/nav.mjs'
import {mood,regardOf} from '../sim/region/houses.mjs'
import {resident,quote,portOf,welcome,esteem,sell,repairQuote} from '../sim/region/core.mjs'
import {raiderHour,lull} from '../sim/region/agents.mjs'
import {townDay} from '../sim/region/market.mjs'
import {garrisonWeek} from '../sim/region/coastal.mjs'
import {asking} from '../sim/region/found.mjs'
import {seal,unseal} from '../ui/save.mjs'

const lead=w=>w.ships.find(s=>s.id===w.you.ship)
const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)+n.error); return n }
const at=(w,id)=>{ const s=lead(w); s.port=id; [s.x,s.y]=MOUTH[id]; s.voyage=null; s.free=w.hour; w.pending=null; return w }
function ready() {
  const w=start(9),s=lead(w); w.rank=3; w.story.stage=5; w.atlas.stage=2; w.companies.you.cash=5000; w.omen=1e9
  Object.assign(s,{hull:'galleon',hp:230,crew:92,stores:9e5})
  for(const r of w.ships) if(r.owner==='raider') r.quiet=1e9
  return w
}
const load=(w,goods)=>{ for(const [g,n] of Object.entries(goods)) { lead(w).cargo[g]=n; lead(w).basis[g]=n*5; w.flow.found[g]+=n } }
// Everything there is of a good, less what came in and plus what went out.
const books=w=>GOOD_IDS.map(g=>w.ports.reduce((n,p)=>n+p.stock[g]+p.store[g],0)+w.ships.reduce((n,s)=>n+s.cargo[g],0)-w.flow.found[g]-w.flow.made[g]-w.flow.land[g]+w.flow.used[g]+w.flow.lost[g])
function finish(house,way,prepare=()=>{}) {
  let w=at(ready(),COMPANIES[house].home); w=ok(w,{type:'story',choice:`house.${house}.take`})
  const deal=HOUSES[house].ways[way]
  at(w,HOUSES[house].at); if(deal.goods) load(w,deal.goods); if(deal.mate) w.mates[deal.mate]={since:0}; if(deal.role) w.mates[MATE_IDS.find(id=>MATES[id].role===deal.role)]={since:0}
  prepare(w)
  return [w,ok(w,{type:'story',choice:`house.${house}.${way}`})]
}
test('every matter can be settled in every way, once, with goods and coin accounted for',()=>{
  for(const house of RIVALS) for(const [way,deal] of Object.entries(HOUSES[house].ways)) {
    const [before,after]=finish(house,way)
    assert.deepEqual(books(after),books(before),house+way)
    assert.equal(after.companies.you.cash-before.companies.you.cash,(deal.pay??0)-(deal.cost??0))
    assert.equal(regardOf(after,house),deal.regard[house]); assert.equal(after.regard[house].why,'matter')
    for(const [port,n] of Object.entries(deal.stand??{})) assert.equal(portOf(after,port).standing,portOf(before,port).standing+n)
    assert.equal(after.journal.at(-1).choice,`house.${house}.${way}`)
    assert.equal(step(after,{type:'story',choice:`house.${house}.${way}`}).error,'story','settled once')
    at(after,COMPANIES[house].home); assert.ok(!scenes(after).some(s=>s.who===house))
  }
})
test('a way without its goods, coin or companion is refused and changes nothing',()=>{
  for(const house of RIVALS) for(const [way,deal] of Object.entries(HOUSES[house].ways)) if(deal.goods||deal.cost||deal.mate||deal.role) {
    const w=at(ok(at(ready(),COMPANIES[house].home),{type:'story',choice:`house.${house}.take`}),HOUSES[house].at); w.companies.you.cash=0
    const text=JSON.stringify(w)
    assert.equal(step(w,{type:'story',choice:`house.${house}.${way}`}).error,deal.mate?'alone':deal.role?'calling':deal.goods?'gift':'cash'); assert.equal(JSON.stringify(w),text)
  }
})
test('a matter opens at the second rank, not in a feud, and survives a change of flag and a save',()=>{
  const w=at(ready(),'venice'); w.rank=1; assert.equal(scenes(w).length,0)
  w.rank=2; esteem(w,'bellaver',-40,'attack'); assert.equal(scenes(w).length,0)
  w.regard.bellaver.n=0; const taken=ok(w,{type:'story',choice:'house.bellaver.take'})
  portOf(taken,'venice').flag='ottoman'; portOf(taken,'valona').flag='you'
  const back=unseal(JSON.parse(JSON.stringify(seal(at(taken,'valona'),1,{})))).world
  assert.equal(ok(back,{type:'story',choice:'house.bellaver.tell'}).houses.bellaver.way,'tell')
})
test('raiders of the home sea see less far once nobody sells sailing dates',()=>{
  const chased=(way,gap)=>{ const w=ready(),s=lead(w),r=w.ships.find(o=>o.base==='strait'); if(way) w.houses.bellaver={stage:2,way}
    Object.assign(s,{port:null,hull:'brigantine',x:r.x+gap,y:r.y}); s.voyage={to:'bari',points:[[s.x,s.y],MOUTH.bari],i:1}; r.quiet=0; w.hour=12; for(const o of w.ships) if(o!==s&&o!==r) o.port??='bari'; raiderHour(w,r); return r.prey===s.id }
  const gaps=[...Array(40)].map((_,i)=>4+i*.25),far=way=>gaps.filter(g=>chased(way,g)).length
  assert.ok(far(null)>0&&far('tell')<far(null)&&far('haas')===far('tell')&&far('sell')===far(null))
})
test('ports waive dues, Bari grows more, wokou keep a truce or stay beaten longer',()=>{
  const w=ready(); assert.equal(Boolean(welcome(w,'ragusa')||welcome(w,'elmina')),false)
  w.houses={marojevic:{stage:2,way:'feed'},almeida:{stage:2,way:'ines'}}; assert.ok(welcome(w,'ragusa')&&welcome(w,'elmina')&&!welcome(w,'lisbon'))
  const grown=way=>{ const v=ready(); if(way) v.houses.esposito={stage:2,way}; const p=portOf(v,'bari'),b=v.flow.made.grain; for(let i=0;i<60;i++) { p.stock.grain=10; v.hour+=24; townDay(v,p) } return v.flow.made.grain-b }
  const ratio=grown('move')/grown(null); assert.ok(ratio>1.2&&ratio<1.3,'ratio '+ratio); assert.equal(grown('corner'),grown(null))
  const v=ready(),s=lead(v),r=v.ships.find(o=>o.base==='wokou'),hunt=()=>{ r.quiet=0; raiderHour(v,r); return r.prey===s.id }
  Object.assign(s,{port:null,hull:'brigantine',x:r.x+3,y:r.y}); v.hour=12; assert.equal(hunt(),true)
  v.houses.lin={stage:2,way:'seal'}; assert.equal(hunt(),false)
  assert.equal(lull(v,'wokou'),1); v.houses.lin.way='sell'; assert.equal(lull(v,'wokou'),3); assert.equal(lull(v,'malabar'),1)
})
test('regard moves only for its causes, drifts home, and decides who will deal',()=>{
  const w=at(ready(),'venice'),floor=dealFloor(w,'bellaver','intel')
  w.regard.bellaver.n=80; assert.ok(dealFloor(w,'bellaver','intel')<floor*.65); w.regard.bellaver.n=0
  const once=ok(w,{type:'deal',rival:'bellaver',kind:'intel',price:200}); assert.equal(regardOf(once,'bellaver'),2)
  assert.equal(regardOf(ok(once,{type:'deal',rival:'bellaver',kind:'intel',price:200}),'bellaver'),2,'talk is not a ladder')
  once.regard.bellaver.n=-50; assert.equal(mood(once,'bellaver'),'feud'); assert.equal(step(once,{type:'deal',rival:'bellaver',kind:'intel',price:900}).error,'feud')
  // A loss where the captain sold first is held against them, once a week.
  const v=ready(),r=v.ships.find(s=>s.owner==='esposito'); r.port='ancona'; r.cargo.fish=9; r.basis.fish=900; v.sold['ancona.fish']=v.hour-20
  sell(v,r,'fish',2); sell(v,r,'fish',2); assert.equal(regardOf(v,'esposito'),-2); assert.deepEqual(v.regard.esposito.data,{port:'ancona',good:'fish'})
  for(const n of [500,-500]) { esteem(v,'lin',n,'matter'); assert.equal(Math.abs(regardOf(v,'lin')),100) }
})
test('a trusted house writes once a month, and a false oath comes out',()=>{
  const w=ready(); w.regard.lin.n=60; w.oath=w.hour+24*20; w.regard.karim.n=5; at(w,'zara')
  let letters=0,heard=0; for(let d=0;d<65;d++) { const seen=w.notes.at(-1)?.id??0; for(let h=0;h<24;) { w.pending=null; h+=Math.max(1,advance(w,24-h)) } letters+=w.notes.filter(n=>n.id>seen&&n.kind==='letter'&&n.rival==='lin').length; heard+=w.notes.filter(n=>n.id>seen&&n.kind==='oath').length }
  assert.equal(letters,2); assert.ok(w.reports.you.quanzhou); assert.equal(heard,1); assert.ok(regardOf(w,'karim')<-35); assert.equal(w.oath,0)
  assert.ok(regardOf(w,'lin')<60)
})
test('companions named in a matter exist',()=>{ for(const h of Object.values(HOUSES)) for(const {mate} of Object.values(h.ways)) assert.ok(!mate||MATES[mate]) })
test('the last part waits a month, remembers the way, and each ending lasts',()=>{
  for(const house of RIVALS) for(const [way,deal] of Object.entries(HOUSES[house].ways)) for(const end of ['harbor','letters']) {
    const w=finish(house,way)[1],home=COMPANIES[house].home; at(w,home)
    const back=()=>scenes(w).find(s=>s.id===`house.${house}.back`)
    w.hour+=24*29; assert.equal(back(),undefined); w.hour+=24*(deal.oath?92:2); assert.deepEqual(back().recall,[`house.${house}.back.${way}`])
    portOf(w,home).treaty=false; const settled=ok(w,{type:'story',choice:`house.${house}.${end}`})
    assert.equal(settled.houses[house].way,way); assert.equal(scenes(settled).some(s=>s.who===house),false)
    if(end==='harbor') assert.ok(welcome(settled,home))
  }
})
test('letters bring the prices of every port the house trades in',()=>{
  const w=at(ready(),'zara'); w.houses.chetty={stage:3,way:'bell',end:'letters',hour:0}; for(const id of rangeOf('chetty')) delete w.reports.you[id]
  for(let h=0;h<24*31;) { w.pending=null; h+=Math.max(1,advance(w,24)) }
  for(const id of rangeOf('chetty')) assert.ok(w.reports.you[id],id)
})
test('callings do what they say',()=>{
  const having=id=>{ const w=ready(),s=lead(w); if(id) w.mates[id]={since:0}; return [w,s] }
  const mend=id=>{ const [w,s]=having(id); at(w,'venice'); s.hp=100; s.rig=50; return repairQuote(w,s).price }
  assert.ok(mend('maialen')<mend(null)*.8)
  const eaten=id=>{ const [w,s]=having(id); at(w,'venice'); const n=ok(w,{type:'sail',to:'ragusa'}),t=n.ships.find(o=>o.id===s.id),b=t.stores; for(const o of n.ships) if(o!==t) o.port??='bari'; advance(n,12); return b-t.stores }
  assert.ok(eaten('brida')<eaten(null)*.8)
  const paid=id=>{ const [w]=having(id); at(w,'venice'); w.found.giza={hour:1,sold:false}; const c=w.companies.you.cash; return ok(w,{type:'sellFinding',site:'giza'}).companies.you.cash-c }
  assert.equal(paid('yun'),Math.round(paid(null)*1.3))
})
test('a companion who settles leaves the ship and lives in the port, one who stays asks no wages',()=>{
  for(const id of MATE_IDS) for(const end of ['a','b']) {
    const w=ready(),port=MATES[id].parts[2].at; at(w,port); w.mates[id]={since:0}; w.tales[id]='ab'; portOf(w,port).treaty=false
    const n=ok(w,{type:'story',choice:`tale.${id}.3${end}`})
    assert.equal(Boolean(n.mates[id]),end==='a'); if(end==='b') { assert.ok(resident(n,MATES[id].role,port)); assert.equal(welcome(n,port),false); at(n,MATES[id].home); assert.equal(step(n,{type:'recruit',mate:id}).error,'gone') }
  }
})
test('what a settled companion does for their town follows from their calling',()=>{
  // The same world with and without them, once for each of the 24.
  const pair=id=>[null,id].map(who=>{ const w=ready(),port=MATES[id].parts[2].at; w.companies.you.cash=50000; if(who) w.tales[who]='abb'; at(w,port); return w })
  const there={
    navigator:(w,s,p)=>quote(w,s,p.id==='lisbon'?'seville':'hormuz').hours,
    shipwright:(w,s)=>{ s.hp=20; s.rig=40; return repairQuote(w,s).price },
    quartermaster:(w,s,p)=>{ s.stores=0; return quote(w,s,p.id==='bergen'?'leith':'arguin').stores },
    broker:(w,s,p)=>{ s.cargo.salt=12; const c=w.companies.you.cash; return -(ok(w,{type:'trade',ship:s.id,good:'salt',qty:-12}).companies.you.cash-c) },
    surveyor:(w,s,p)=>{ p.standing=50; const c=w.companies.you.cash; for(let lot=0;lot<71;lot++) { const n=step(w,{type:'build',port:p.id,work:'warehouse',lot}); if(!n.error) return c-n.companies.you.cash } throw Error('no ground') },
    scholar:(w,s)=>{ w.found.giza={hour:1,sold:false}; const n=step(w,{type:'sellFinding',site:'giza'}); return n.error?0:-(n.companies.you.cash-w.companies.you.cash) },
    surgeon:(w,s,p)=>{ const a=p.pop; for(let d=0;d<140;d++) { p.stock=Object.fromEntries(GOOD_IDS.map(g=>[g,999])); p.ease={poor:1,middle:1,rich:1}; p.trade=900; townDay(w,p); w.hour+=24 } return -(p.pop-a) },
    gunner:(w,s,p)=>{ garrisonWeek(w,p); return -p.guard.full },
    pilot:(w,s)=>{ s.hp=1000; s.port=null; strain(w,s,{knots:50},1); return 1000-s.hp },
    interpreter:(w,s,p)=>{ const near=anchorageNear(...MOUTH[p.id]); const a=asking(w,near); return a.cash??Object.values(a.goods??{zero:0}).reduce((x,y)=>x+y,0) }
  }
  for(const id of MATE_IDS) { const [without,having]=pair(id).map(w=>there[MATES[id].role](w,lead(w),portOf(w,MATES[id].parts[2].at))); assert.ok(having<without,`${id}: ${having} against ${without}`) }
})

test('the way into Las Palmas shows Teide, which the keeper at Lisbon asks about',()=>{
  let w=at(ready(),'funchal'); w=ok(w,{type:'sail',ship:lead(w).id,to:'laspalmas'})
  for(let h=0;h<900&&lead(w).port!=='laspalmas';h++) { w.pending=null; advance(w,1) }
  assert.equal(lead(w).port,'laspalmas'); assert.ok(w.found.teide,'Teide was not seen')
})
