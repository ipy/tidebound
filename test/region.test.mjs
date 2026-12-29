import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,engage,dealFloor,scene} from '../sim/region/world.mjs'
import {scenes} from '../sim/region/story.mjs'
import {GOOD_IDS,PORT_IDS,ADRIATIC,PORTS,HULLS,WRECK,RIVALS,SITES,SHEETS,TREKS,MATES,trades,rangeOf} from '../sim/region/data.mjs'
import {MOUTH,route,isSea,distance,capacity,knotsFor,climate,TURN,jump} from '../sim/region/nav.mjs'
import {buyAt,sellAt,total} from '../sim/region/market.mjs'
import {flagship,portOf,loadOf,quote,mine,newShip,creditLimit} from '../sim/region/core.mjs'
import {project} from '../sim/region/coast.mjs'
import {bestCargo} from '../sim/region/agents.mjs'
import {createBattle,resolve,tick} from '../sim/region/battle.mjs'

const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)); return n }
const settled=w=>{ while(flagship(w).free>w.hour) advance(w,1); return w }
const calm=w=>{ w.ships=w.ships.filter(s=>s.owner!=='raider'); w.lairs=[]; w.omen=1e9; return w }
const arrive=(w,limit=900)=>{ for(let i=0;i<limit&&!flagship(w)?.port&&w.you.ship&&!w.pending;i++) advance(w,1); return w }
function ledger(w) {
  return Object.fromEntries(GOOD_IDS.map(g=>[g,
    w.ports.reduce((n,p)=>n+p.stock[g]+p.store[g],0)+w.ships.reduce((n,s)=>n+s.cargo[g],0)+w.carts.reduce((n,c)=>n+(c.good===g?c.qty:0),0)
    -w.flow.made[g]+w.flow.used[g]-w.flow.land[g]+w.flow.lost[g]-w.flow.found[g]]))
}
function sound(w) {
  for(const p of w.ports) for(const g of GOOD_IDS) assert.ok(Number.isSafeInteger(p.stock[g])&&p.stock[g]>=0&&p.store[g]>=0,p.id+g)
  for(const s of w.ships) {
    for(const g of GOOD_IDS) assert.ok(Number.isSafeInteger(s.cargo[g])&&s.cargo[g]>=0)
    assert.ok(loadOf(s)<=capacity(s),'overloaded '+s.name)
    assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.y)&&s.hp>0)
    if(!s.port) assert.ok(isSea(s.x,s.y),s.name+' ashore')
  }
  for(const c of Object.values(w.companies)) assert.ok(Number.isSafeInteger(c.cash)&&c.cash>=0)
}

test('every pair of ports is joined by water and routes never cross land',()=>{
  for(const a of PORT_IDS) for(const b of PORT_IDS) if(a<b&&(PORTS[a].sea===PORTS[b].sea||a==='alexandria'||b==='venice')) {
    const {points,length}=route(MOUTH[a],MOUTH[b],'direct',false,[a,b].map(id=>PORTS[id].up).filter(Boolean))
    const [x,y]=MOUTH[b]; assert.ok(length>=Math.min(...[0,TURN,-TURN].map(turn=>distance(MOUTH[a],[x+turn,y])))-1e-6)
    for(let i=1;i<points.length;i++) if(!jump(points[i-1],points[i])) for(let t=0;t<=1;t+=.1)
      assert.ok(isSea(points[i-1][0]+(points[i][0]-points[i-1][0])*t,points[i-1][1]+(points[i][1]-points[i-1][1])*t),a+b)
  }
  for(const at of Object.values(SITES)) assert.ok(isSea(...at))
  assert.equal(route(MOUTH.zara,MOUTH.fiume,'direct',true),null,'deep keels need the pilot chart')
})
test('no immediate round trip profits and totals are marginal sums',()=>{
  for(const p of start().ports) for(const g of GOOD_IDS) for(const stock of [1,5,40,400]) {
    assert.ok(sellAt(p,g,stock-1)<buyAt(p,g,stock))
    assert.equal(total(p,g,2,stock+1),buyAt(p,g,stock+1)+buyAt(p,g,stock))
  }
})
test('commands reject atomically with a reason',()=>{
  const w=start(),before=JSON.stringify(w)
  for(const [c,code] of [[{type:'trade',good:'salt',qty:23},'room'],[{type:'trade',good:'silver',qty:9},'stock'],[{type:'trade',good:'fish',qty:-1},'goods'],
    [{type:'trade',good:'salt',qty:.5},'input'],[{type:'sail',to:'zara'},'here'],[{type:'sail',to:'atlantis'},'input'],[{type:'build',port:'zara',work:'warehouse',lot:0},'standing'],
    [{type:'charter'},'present'],[{type:'buyShip',hull:'galleon'},'yard'],[{type:'constructor'},'input'],[{},'input'],[{type:'passage',to:'bari'},'ship'],
    [{type:'helm',heading:1,sail:2},'atSea'],[{type:'settle'},'input'],[{type:'errand',to:'bari'},'solvent']])
    assert.equal(step(w,c).error,code,JSON.stringify(c))
  assert.equal(JSON.stringify(w),before)
})
test('time splits freely, replays exactly and conserves every load',()=>{
  const a=start(21),b=start(21),opening=ledger(a)
  advance(a,24*90)
  for(let left=24*90;left>0;) { const n=Math.min(left,1+left%37); advance(b,n); left-=n }
  assert.deepEqual(a,b)
  assert.deepEqual(ledger(a),opening)
  sound(a)
})
test('a personal voyage earns money and is recorded',()=>{
  let w=calm(start())
  const opening=w.companies.you.cash
  const plan=ADRIATIC.filter(p=>p!=='zara').map(p=>bestCargo(w,flagship(w),p)).filter(Boolean).sort((a,b)=>b.gain-a.gain)[0]
  for(const l of plan.lots) w=ok(w,{type:'trade',good:l.good,qty:l.bought})
  // The order is taken while the hold is being filled and can be withdrawn.
  w=ok(w,{type:'sail',to:plan.to})
  assert.equal(flagship(w).port,'zara'); assert.equal(flagship(w).cast.goal,plan.to)
  assert.equal(flagship(ok(w,{type:'sail'})).cast,null)
  advance(w,Math.ceil(flagship(w).free-w.hour)+1)
  assert.equal(flagship(w).port,null)
  for(let i=0;i<400&&!flagship(w).port;i++) advance(w,1)
  assert.equal(flagship(w).port,plan.to)
  for(const l of plan.lots) w=ok(w,{type:'trade',good:l.good,qty:-l.bought})
  assert.ok(w.companies.you.cash>opening,`${opening} to ${w.companies.you.cash}`)
  w=ok(settled(w),{type:'sail',to:'zara'})
  assert.ok(w.ledger[0].net>0)
  assert.equal(w.ledger[0].to,plan.to)
})
test('a hired captain runs a profitable route and reports why it stops',()=>{
  let w=calm(start(4))
  w.companies.you.cash=3000
  w=ok(w,{type:'buyShip',hull:'brigantine'})
  const id=mine(w)[1].id
  assert.equal(step(w,{type:'order',ship:id,stops:['zara','ancona']}).error,'captain')
  w=ok(w,{type:'hire',ship:id})
  w=ok(w,{type:'order',ship:id,stops:['zara','ancona','bari'],reserve:200,margin:8})
  advance(w,24*60)
  const runs=w.ledger.filter(l=>l.captain)
  assert.ok(runs.length>8)
  assert.ok(runs.reduce((n,l)=>n+l.net,0)>0)
  assert.ok(w.companies.you.cash>=0)
  w=ok(w,{type:'order',ship:id,stops:['zara','ancona'],reserve:999999,margin:8})
  advance(w,24*60)
  assert.ok(['margin','floor'].includes(w.ships.find(s=>s.id===id).order.why))
})
test('a private berth shortens the queue',()=>{
  const run=berth=>{
    let w=calm(start())
    w.companies.you.cash=9000
    const other=newShip(w,'you','marciliana','Prova',MOUTH.zara,'zara')
    if(berth) portOf(w,'zara').berths.push(0)
    w=ok(w,{type:'trade',good:'salt',qty:40,ship:other.id})
    w=ok(w,{type:'trade',good:'salt',qty:12})
    return flagship(w).free-w.hour
  }
  assert.ok(run(true)<run(false))
  assert.equal(run(true),2)
})
test('works consume materials, finish, produce and explain a stoppage',()=>{
  let w=calm(start())
  w.companies.you.cash=20000
  portOf(w,'zara').standing=20
  const opening=ledger(w)
  w=ok(w,{type:'build',port:'zara',work:'warehouse',lot:0})
  assert.equal(step(w,{type:'build',port:'zara',work:'curing',lot:0}).error,'lot')
  w=ok(w,{type:'build',port:'zara',work:'saltpans',lot:1})
  w=ok(w,{type:'build',port:'zara',work:'berth',lot:'west'})
  advance(w,24*70)
  const p=portOf(w,'zara')
  assert.ok(p.works.every(b=>b.done),JSON.stringify(p.works))
  assert.equal(p.berths.length,2)
  assert.ok(p.store.salt>100)
  assert.deepEqual(ledger(w),opening)
  w=ok(w,{type:'store',good:'salt',qty:-10})
  assert.equal(flagship(w).cargo.salt,10)
  const blocked=calm(start())
  blocked.companies.you.cash=900; portOf(blocked,'zara').standing=20
  const b=ok(blocked,{type:'build',port:'zara',work:'warehouse',lot:2})
  b.companies.you.cash=0
  advance(b,24*10)
  assert.equal(portOf(b,'zara').works[0].done,false)
  assert.ok(portOf(b,'zara').works[0].why)
})
test('Comisa can be chartered and grows with supply',()=>{
  let w=calm(start())
  w.companies.you.cash=60000
  portOf(w,'zara').standing=20
  w=arrive(ok(w,{type:'sail',to:'comisa'}))
  w=ok(w,{type:'charter'})
  for(const [work,lot] of [['warehouse',0],['homes',1],['homes',2],['curing',3]]) w=ok(w,{type:'build',port:'comisa',work,lot})
  const c=portOf(w,'comisa')
  const opening=c.pop
  for(let i=0;i<60;i++) {
    // Contracted carriers stand in for the player's own supply runs here.
    for(const g of ['grain','salt','wine','timber','iron','pitch']) c.store[g]=Math.max(c.store[g],20)
    for(const g of ['grain','salt','wine','fish']) c.stock[g]=Math.max(c.stock[g],40)
    advance(w,72)
  }
  assert.ok(c.works.every(b=>b.done))
  assert.ok(c.pop>opening*3,`${opening} to ${c.pop}`)
  assert.ok(w.dues>0)
})
test('losing everything leads back to a paid command, repeatedly',()=>{
  let w=calm(start())
  w.companies.you.cash=0
  w.companies.you.arrears=50
  w.ships=w.ships.filter(s=>s.owner!=='you')
  w.you={ship:null,port:'zara'}
  for(const to of ['bari','ancona']) {
    w=ok(w,{type:'passage',to})
    assert.equal(step(w,{type:'sellShip'}).error,'ship')
    assert.equal(step(w,{type:'trade',good:'salt',qty:1}).error,'ship')
    arrive(w)
    assert.equal(w.you.port,to)
    assert.equal(w.you.ship,null)
  }
  assert.ok(w.companies.you.cash>200)
  assert.equal(w.companies.you.arrears,0)
  w.companies.you.cash+=300
  w=ok(w,{type:'buyShip',hull:'brigantine'})
  assert.ok(flagship(w))
})
test('an owner without coin can still leave port on client work',()=>{
  let w=calm(start())
  w.companies.you.cash=0
  w=arrive(ok(w,{type:'errand',to:'ancona'}))
  assert.equal(flagship(w).port,'ancona')
  assert.ok(w.companies.you.cash>60)
  assert.equal(loadOf(flagship(w)),0)
})
test('the helm obeys the wind and stops at the shore',()=>{
  let w=calm(start())
  w=ok(w,{type:'sail',to:'ancona'})
  advance(w,12)
  const from=[flagship(w).x,flagship(w).y]
  w=ok(w,{type:'helm',heading:Math.PI,sail:2})
  advance(w,2)
  assert.ok(distance(from,[flagship(w).x,flagship(w).y])>1)
  w=ok(w,{type:'helm',heading:Math.PI/2,sail:2})
  advance(w,60)
  assert.equal(flagship(w).helm.sail,0)
  assert.ok(isSea(flagship(w).x,flagship(w).y))
  arrive(ok(w,{type:'sail',to:'zara'}))
  const s=flagship(start()),air={from:0,knots:14}
  assert.ok(knotsFor(s,0,2,air)<knotsFor(s,Math.PI*.6,2,air)/2)
  assert.ok(knotsFor(s,2,2,air,20)<knotsFor(s,2,2,air,0))
})
test('gales damage canvas, and shortened sail spares it',()=>{
  const run=sail=>{
    const w=calm(start())
    const s=flagship(w)
    s.port=null; [s.x,s.y]=[150,170]
    w.weather={kind:'bora',from:.87,knots:44,until:1e6,next:'bora'}
    s.helm={heading:Math.PI,sail}
    advance(w,5)
    return s.rig
  }
  assert.ok(run(2)<run(1))
  assert.ok(run(1)<100)
})
function raid(hull='galleon',seed=5) {
  const w=start(seed)
  const s=flagship(w)
  Object.assign(s,{hull,hp:HULLS[hull].hp,crew:HULLS[hull].crew,port:null,x:110,y:60})
  s.cargo.salt=10; s.basis.salt=60
  const foes=w.ships.filter(o=>o.owner==='raider').slice(0,2)
  for(const f of foes) { f.x=110; f.y=61; f.quiet=0 }
  w.pending={kind:'raid',foes:foes.map(f=>f.id)}
  return w
}
test('an engagement blocks other orders, ends and settles once',()=>{
  let w=raid()
  assert.equal(step(w,{type:'sail',to:'zara'}).error,'pending')
  assert.equal(advance(w,5),0)
  w=ok(w,{type:'encounter',choice:'fight'})
  assert.equal(step(w,{type:'repair'}).error,'battle')
  w=ok(w,{type:'orders',course:1,sail:1,aim:'crew'})
  engage(w,4000,true)
  assert.ok(w.battle.over)
  assert.equal(w.battle.over,'won')
  w=ok(w,{type:'settle'})
  assert.equal(w.battle,null)
  assert.equal(step(w,{type:'settle'}).error,'input')
  assert.ok(w.bounty>0)
  sound(w)
  assert.equal(w.ships.filter(s=>s.id===flagship(w).id).length,1)
})
test('delegated engagements replay, conserve goods and hurt the weak',()=>{
  const once=()=>ok(raid('brigantine'),{type:'encounter',choice:'officer'})
  const w=once()
  assert.deepEqual(w,once())
  sound(w)
  const before=ledger(raid('brigantine'))
  assert.deepEqual(ledger(w),before)
  const paid=ok(raid('brigantine'),{type:'encounter',choice:'pay'})
  assert.equal(paid.pending,null)
  assert.equal(paid.companies.you.cash<720,true)
})
test('battle respects arcs, reload and terminates for all goals',()=>{
  const ship=(id,hull)=>({id,name:id,hull,refit:[],hp:HULLS[hull].hp,rig:100,crew:HULLS[hull].crew})
  for(const goal of ['fight','evade']) for(let seed=1;seed<12;seed++) {
    const b=resolve(createBattle([{ship:ship('a','marciliana'),side:0,goal},{ship:ship('b','fusta'),side:1,goal:'seize'}],{from:seed,knots:12},seed))
    assert.ok(['won','lost','parted','dusk'].includes(b.over))
    assert.ok(b.t<=420)
  }
  const b=createBattle([{ship:ship('a','galleon'),side:0,goal:'fight'},{ship:ship('b','fusta'),side:1,goal:'evade'}],{from:0,knots:10},3)
  Object.assign(b.ships[1],{x:0,z:-20})
  Object.assign(b.ships[0],{heading:0,course:0,sail:0,v:0})
  tick(b,()=>false)
  assert.equal(b.events.filter(e=>e.from==='a').length,0,'dead ahead is outside both arcs')
  b.ships[0].heading=b.ships[0].course=Math.PI/2
  tick(b,()=>false)
  assert.equal(b.events.filter(e=>e.from==='a').length,1)
  tick(b,()=>false)
  assert.equal(b.events.filter(e=>e.from==='a').length,1)
})
test('escort, freight and supply contracts pay on delivery only',()=>{
  let w=calm(start())
  w.contracts=[
    {id:'f',kind:'freight',port:'zara',to:'ancona',qty:8,pay:90,days:20,offer:9999,taken:false},
    {id:'e',kind:'escort',port:'zara',to:'ancona',qty:0,pay:300,days:20,offer:9999,taken:false},
    {id:'s',kind:'supply',port:'zara',to:'zara',good:'timber',qty:5,pay:99,days:1,offer:9999,taken:false}]
  for(const contract of ['f','e','s']) w=ok(w,{type:'accept',contract})
  assert.equal(step(w,{type:'deliver',contract:'s'}).error,'goods')
  w=ok(w,{type:'sail',to:'ancona'})
  const cash=w.companies.you.cash
  arrive(w)
  assert.ok(w.companies.you.cash>=cash+390-30)
  assert.equal(w.ships.filter(s=>s.owner==='guild').length,0)
  advance(w,48)
  assert.ok(portOf(w,'zara').standing<5)
  assert.equal(w.contracts.filter(c=>c.taken).length,0)
})
test('a story choice says which ports it moved',()=>{
  for(const [choice,n] of [['rescue',12],['salvage',-6]]) {
    const w=start(5); w.story.stage=1; w.pending={kind:'wreck'}
    const s=w.ships.find(s=>s.id===w.you.ship); s.port=null
    const after=step(w,{type:'story',choice}); assert.ok(!after.error,after.error)
    assert.deepEqual(after.notes.findLast(n=>n.kind==='story').moved,[['zara',n]])
  }
})
for(const [rescue,end] of [['rescue','light'],['salvage','chart']]) test('the convoy story ends by '+rescue+' and '+end,()=>{
  let w=calm(start())
  w=ok(w,{type:'story',choice:'promise'})
  w=ok(w,{type:'sail',at:WRECK})
  arrive(w)
  assert.equal(w.pending.kind,'wreck')
  w=ok(w,{type:'story',choice:rescue})
  w=arrive(ok(w,{type:'sail',to:'zara'}))
  w=ok(w,{type:'story',choice:'follow'})
  w=arrive(ok(w,{type:'sail',to:'spalato'}))
  w=ok(w,{type:'story',choice:end==='light'?'ledger':'threaten'})
  if(end==='light') {
    w=arrive(ok(w,{type:'sail',to:'zara'}))
    assert.equal(step(w,{type:'story',choice:'light'}).error,'lantern')
    for(const [g,n] of [['timber',16],['iron',4]]) { flagship(w).cargo.salt=0; flagship(w).cargo[g]=n }
  } else w=arrive(ok(w,{type:'sail',to:'ragusa'}))
  w=ok(w,{type:'story',choice:end})
  assert.equal(w.story.stage,5)
  assert.equal(scene(w),null)
  assert.ok(w.journal.some(j=>j.kind==='ending'))
  assert.ok(w.pilot)
})
test('a rival deal cannot go under its floor and only moves dated reports',()=>{
  let w=calm(start())
  advance(w,24*20)
  w=arrive(ok(w,{type:'sail',to:'ragusa'}))
  const floor=dealFloor(w,'marojevic','intel')
  assert.equal(step(w,{type:'deal',rival:'marojevic',kind:'intel',price:floor-1}).error,'price')
  const before=Object.values(w.reports.you).reduce((n,r)=>n+r.hour,0)
  w=ok(w,{type:'deal',rival:'marojevic',kind:'intel',price:floor})
  assert.ok(Object.values(w.reports.you).reduce((n,r)=>n+r.hour,0)>=before)
  w.companies.you.cash=5000
  w=ok(w,{type:'deal',rival:'marojevic',kind:'pact',good:'silver',price:2500})
  assert.equal(w.pacts.length,1)
})
test('attacking a neutral costs standing under its flag',()=>{
  let w=calm(start())
  const s=flagship(w),o=w.ships.find(s=>s.owner==='bellaver')
  s.port=o.port=null; s.voyage=o.voyage=null
  ;[s.x,s.y]=[150,150]; [o.x,o.y]=[152,150]
  w=ok(w,{type:'attack',ship:o.id})
  assert.ok(portOf(w,'venice').standing<-20)
  engage(w,2000,true)
  w=ok(w,{type:'settle'})
  sound(w)
  assert.equal(quote(w,flagship(w),'zara')!==null,true)
})
test('unattended years keep towns fed, rivals trading and state bounded',()=>{
  const w=start(+(process.env.SEED||77)),opening=ledger(w)
  w.rivalry=+(process.env.RIVALRY||1)
  let thin=0,days=0
  const size=[]
  for(let q=0;q<+(process.env.YEARS||2)*4;q++) {
    advance(w,91*24)
    sound(w)
    size.push(JSON.stringify(w).length)
    for(const p of w.ports) { days++; if(p.supply<.35&&p.id!=='comisa') thin++ }
  }
  assert.deepEqual(ledger(w),opening)
  assert.ok(thin/days<.08,`thin ${thin}/${days}`)
  assert.ok(Math.max(...size)<600000,'size '+Math.max(...size))
  for(const id of RIVALS) assert.ok(w.companies[id].cash>0||w.ships.some(s=>s.owner===id))
})

const at=(w,id)=>{ const s=flagship(w); s.port=id; [s.x,s.y]=MOUTH[id]; s.voyage=null; s.free=w.hour; w.pending=null; return w }
test('the wide world joins the Adriatic, with no way through Suez or Panama',()=>{
  const miles=(a,b)=>route(MOUTH[a],MOUTH[b]).length
  assert.ok(miles('venice','calicut')>9000,'India lies round the Cape')
  assert.ok(miles('alexandria','aden')>9000)
  assert.ok(miles('venice','lisbon')>1500&&miles('venice','lisbon')<2400)
  assert.ok(miles('havana','lisbon')<4800)
  const near=(id,...p)=>assert.ok(distance(MOUTH[id],project(...p))<70,id)
  near('hirado',33.35,129.5); near('constantinople',41,28.97); near('danzig',54.4,18.8)
})
test('trade winds hold, and the monsoon turns with the year',()=>{
  const from=(day,lat,lon)=>climate({hour:day*24,seed:3},...project(lat,lon)).from*180/Math.PI
  const near=(a,b)=>Math.abs((a-b+540)%360-180)<50
  assert.ok(near(from(122,15,65),228),'July blows from the southwest')
  assert.ok(near(from(306,15,65),42),'January blows from the northeast')
  assert.ok(near(from(122,20,-40),55)); assert.ok(near(from(306,20,-40),55))
})
test('a ship sails out of the Adriatic, trades spices and brings them home at a profit',()=>{
  let w=calm(start(8))
  const s=flagship(w)
  Object.assign(s,{hull:'carrack',hp:HULLS.carrack.hp,crew:HULLS.carrack.crew}); w.companies.you.cash=4000; w.story.stage=5; w.atlas.stage=2
  assert.equal(w.reports.you.alexandria,undefined)
  w=arrive(ok(w,{type:'sail',to:'alexandria'}),2000)
  assert.equal(flagship(w).port,'alexandria')
  assert.ok(w.reports.you.alexandria&&w.reports.you.alexandria.hour<=w.hour)
  const cash=w.companies.you.cash
  w=ok(w,{type:'trade',good:'pepper',qty:30})
  assert.equal(step(w,{type:'trade',good:'porcelain',qty:1}).error,'noMarket')
  w=arrive(ok(settled(w),{type:'sail',to:'venice'}),2000)
  w=ok(w,{type:'trade',good:'pepper',qty:-30})
  assert.ok(w.companies.you.cash>cash,`${cash} to ${w.companies.you.cash}`)
})
test('a passage to India is survivable in a carrack and pays for the year',()=>{
  let w=calm(start(8))
  Object.assign(flagship(w),{hull:'carrack',hp:HULLS.carrack.hp,crew:HULLS.carrack.crew}); w.companies.you.cash=6000; w.atlas.stage=2
  at(w,'lisbon')
  w=arrive(ok(w,{type:'sail',to:'calicut',style:'wide'}),5000)
  assert.equal(flagship(w).port,'calicut')
  assert.ok(flagship(w).crew>HULLS.carrack.crew*.8,'crew '+flagship(w).crew)
  assert.ok(w.found.goodhope||w.hour>1500)
  w=ok(w,{type:'trade',good:'pepper',qty:90})
  w=arrive(ok(settled(w),{type:'sail',to:'lisbon',style:'wide'}),5000)
  w=ok(w,{type:'trade',good:'pepper',qty:-90})
  assert.ok(w.companies.you.cash>7000,'ended with '+w.companies.you.cash)
})
test('companions fill six cabins, help by their calling, and can go home and return',()=>{
  let w=calm(start(2)); w.companies.you.cash=9000
  assert.equal(step(w,{type:'recruit',mate:'ines'}).error,'present')
  for(const id of ['ines','rahel','haas','nasrin','wei','brida']) { at(w,MATES[id].home); w=ok(w,{type:'recruit',mate:id}); assert.equal(step(w,{type:'recruit',mate:id}).error,'gone') }
  at(w,MATES.salim.home); assert.equal(step(w,{type:'recruit',mate:'salim'}).error,'cabins')
  const slow=structuredClone(w); delete slow.mates.ines
  assert.ok(quote(w,flagship(w),'lisbon').hours<quote(slow,flagship(slow),'lisbon').hours)
  const two=structuredClone(w); two.mates.salim={since:0}; assert.equal(quote(two,flagship(two),'lisbon').hours,quote(w,flagship(w),'lisbon').hours,'one navigator is enough')
  w.tales.ines='a'; w=ok(w,{type:'part',mate:'ines'}); assert.equal(w.mates.ines,undefined); assert.equal(w.tales.ines,'a')
  w=ok(w,{type:'recruit',mate:'salim'}); w=ok(w,{type:'part',mate:'salim'}); at(w,'lisbon'); w=ok(w,{type:'recruit',mate:'ines'})
  at(w,'salvador'); assert.equal(scene(w).id,'tale.ines.2')
})
test('the unfinished map can be gathered in any order and ends three ways',()=>{
  let w=calm(start(2)); w.companies.you.cash=9000; w.story.stage=5
  at(w,'venice'); w=ok(w,{type:'story',choice:'atlas.take'})
  assert.equal(scene(w),null,'nothing to settle until the sheets are found')
  for(const [id,{port,ways}] of Object.entries(SHEETS).reverse()) {
    at(w,port)
    // After three sheets comes the letter, after five the offer.
    const n=Object.keys(w.atlas.sheets).length,between={3:'atlas.keep',5:'atlas.refuse'}[n]; if(between) w=ok(w,{type:'story',choice:between})
    assert.ok(scenes(w).some(s=>s.id==='atlas.'+id))
    const [way,ask]=Object.entries(ways)[0]
    if(ask.good) { assert.equal(step(w,{type:'story',choice:`atlas.${id}.${way}`}).error,'gift'); flagship(w).cargo[ask.good]=ask.qty }
    if(ask.site) { assert.equal(step(w,{type:'story',choice:`atlas.${id}.${way}`}).error,'unseen'); w.found[ask.site]={hour:1,sold:false} }
    w=ok(w,{type:'story',choice:`atlas.${id}.${way}`}); assert.equal(flagship(w).cargo.glass,0)
  }
  at(w,'venice')
  for(const end of ['publish','senate','burn']) assert.equal(ok(w,{type:'story',choice:'atlas.'+end}).atlas.end,end)
})
test('an expedition holds the ship, returns once and its account sells to a mapmaker',()=>{
  let w=calm(start(2)); w.companies.you.cash=5000
  at(w,'alexandria'); w=ok(w,{type:'trek',site:'giza'})
  assert.equal(step(w,{type:'sail',to:'venice'}).error,'trek'); assert.equal(step(w,{type:'trek',site:'petra'}).error,'busy')
  advance(w,TREKS.giza.days*24+24)
  assert.ok(w.found.giza); assert.equal(w.trek,null)
  assert.equal(step(w,{type:'sellFinding',site:'giza'}).error,'mapmaker')
  at(w,'venice'); const cash=w.companies.you.cash
  w=ok(w,{type:'sellFinding',site:'giza'}); assert.equal(w.companies.you.cash,cash+900)
})
test('credit has a limit, bears interest and is called in when overdrawn',()=>{
  let w=calm(start(2)); w.atlas.stage=2
  const limit=creditLimit(w)
  assert.equal(step(w,{type:'borrow',amount:limit+1}).error,'credit')
  w=ok(w,{type:'borrow',amount:limit}); assert.equal(w.companies.you.cash,720+limit)
  w=ok(w,{type:'repay',amount:100}); assert.equal(w.debt,limit-100)
  const before=w.companies.you.cash
  advance(w,24*14); assert.ok(w.companies.you.cash<before)
  w.debt=limit*3; const owed=w.debt
  advance(w,24*8); assert.ok(w.debt<owed); assert.ok(w.companies.you.cash>=0)
})
test('public office needs standing and roots, pays by policy and can be lost',()=>{
  let w=calm(start(2)); w.companies.you.cash=9000
  const p=portOf(w,'zara')
  assert.equal(step(w,{type:'office'}).error,'standing'); p.standing=60
  assert.equal(step(w,{type:'office'}).error,'rooted')
  p.works.push({type:'homes',lot:0,done:true,left:0,mats:{},spent:420,why:null})
  const dues=quote(w,flagship(w),'ancona').dues
  w=ok(w,{type:'office'}); assert.ok(quote(w,flagship(w),'ancona').dues<=dues)
  const run=policy=>{ const v=ok(w,{type:'policy',port:'zara',policy}); advance(v,24*28); return v }
  const [low,high]=[run('low'),run('high')]
  assert.ok(high.companies.you.cash>low.companies.you.cash); assert.ok(portOf(high,'zara').standing<portOf(low,'zara').standing)
  portOf(high,'zara').standing=11; advance(high,24*8); assert.equal(high.offices.zara,undefined)
  const f=ok(w,{type:'feast'}); assert.ok(portOf(f,'zara').standing>portOf(w,'zara').standing); assert.equal(step(f,{type:'feast'}).error,'recent')
})
test('every port deals in its own goods and every house stays in its waters',()=>{
  for(const id of PORT_IDS) for(const g of [...Object.keys(PORTS[id].uses),...PORTS[id].makes.map(m=>m[0])]) assert.ok(trades(id,g),id+g)
  const w=start(9); advance(w,24*60)
  for(const s of w.ships) if(RIVALS.includes(s.owner)&&s.port) assert.ok(rangeOf(s.owner).includes(s.port),s.owner+' at '+s.port)
})
