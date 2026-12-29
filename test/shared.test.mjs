import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,startShared,engage,refight} from '../sim/region/world.mjs'
import {sit,waiting} from '../sim/region/seats.mjs'
import {createAuthority,found,PATIENCE} from '../sim/region/authority.mjs'
import {changes,applyTo,assemble} from '../sim/region/wire.mjs'
import {GOOD_IDS,PORTS} from '../sim/region/data.mjs'
import {flagship,portOf,newShip} from '../sim/region/core.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {idle} from '../sim/region/idle.mjs'
import {createHost} from '../server/host.mjs'
import {join} from '../ui/remote.mjs'
import {Worker} from 'node:worker_threads'
import {mkdtempSync,rmSync,statSync} from 'node:fs'
import {tmpdir} from 'node:os'

const calm=w=>{ w.ships=w.ships.filter(s=>s.owner!=='raider'); w.wars=[]; for(const s of [w,...w.seats.filter(s=>s.own).map(s=>s.own)]) s.omen=1e9; return w }
let serial=0
const message=(a,kind,payload,more={})=>({protocolVersion:1,commandId:'command-'+ ++serial,expectedRevision:a.clock('seat-a').revision,kind,payload,...more})
const two=(seed=3)=>{ const saved=found(seed,['Ana','Bo']); calm(saved.world); const a=createAuthority(saved); a.enter('seat-a'); a.enter('seat-b'); return a }
const seated=(a,id)=>{ sit(a.world,id); return a.world }
const total=(w,g)=>{ let n=0; for(const s of w.seats) { sit(w,s.id); n+=w.ports.reduce((k,p)=>k+p.store[g],0)+w.carts.reduce((k,c)=>k+(c.good===g?c.qty:0),0) } return n+w.ports.reduce((k,p)=>k+p.stock[g],0)+w.ships.reduce((k,s)=>k+s.cargo[g],0)-w.flow.made[g]+w.flow.used[g]-w.flow.land[g]+w.flow.lost[g]-w.flow.found[g] }
// A flagship near raiders that have caught it.
const caught=(w,seat)=>{ sit(w,seat); const s=flagship(w); s.port=null; [s.x,s.y]=[MOUTH.zara[0]-9,MOUTH.zara[1]-9]
  const r=newShip(w,'raider','fusta','barbary',[s.x+1,s.y]); Object.assign(r,{base:'barbary',cove:[s.x,s.y],stores:1e6}); w.pending={kind:'raid',foes:[r.id]}; return s }

test('one seat runs exactly as the single game does',()=>{
  const alone=start(8),shared=startShared(8,['Ana'])
  for(const w of [alone,shared]) for(let left=24*60;left>0;) { if(w.pending||w.battle) { w.pending=w.battle=null } left-=advance(w,left)||1 }
  const {seats,seat,...rest}=shared; for(const p of rest.ports) delete p.others
  assert.deepEqual(rest,alone); assert.equal(seats.length,1); assert.equal(seat,'seat-a')
})
test('changing seats loses nothing and keeps records apart',()=>{
  const w=startShared(4,['Ana','Bo','Cy']); sit(w,'seat-b'); w.companies.you.cash=5; portOf(w,'bari').standing=30; portOf(w,'bari').flag='you'; w.debt=9
  const before=JSON.stringify([w.companies.you,w.you,portOf(w,'bari').standing,w.debt,portOf(w,'bari').flag])
  sit(w,'seat-c'); assert.equal(w.companies.you.cash,720); assert.equal(portOf(w,'bari').standing,0); assert.equal(w.debt,0); assert.equal(portOf(w,'bari').flag,'seat-b'); assert.equal(w.companies['seat-b'].cash,5)
  sit(w,'seat-a'); sit(w,'seat-b'); assert.equal(JSON.stringify([w.companies.you,w.you,portOf(w,'bari').standing,w.debt,portOf(w,'bari').flag]),before)
  assert.equal(new Set(w.ships.map(s=>s.id)).size,w.ships.length)
})
test('two captains and the last loads: one gets them, the other a reason, and the books balance',()=>{
  const a=two(),p=portOf(a.world,'zara'); p.stock.salt=6; const sum=total(a.world,'salt')
  const first=a.handle('seat-b',message(a,'trade',{good:'salt',qty:6})),second=a.handle('seat-a',message(a,'trade',{good:'salt',qty:6}))
  assert.ok(first.accepted); assert.deepEqual([second.accepted,second.reason],[false,'stock'])
  assert.equal(flagship(seated(a,'seat-a')).cargo.salt,0); assert.equal(a.world.companies.you.cash,720)
  assert.equal(flagship(seated(a,'seat-b')).cargo.salt,6); assert.ok(a.world.companies.you.cash<720); assert.equal(total(a.world,'salt'),sum)
})
test('a repeated payment is answered but not made again, also after a restart',()=>{
  const a=two(),pay=message(a,'trade',{good:'salt',qty:4}),said=a.handle('seat-a',pay),cash=seated(a,'seat-a').companies.you.cash
  assert.deepEqual(a.handle('seat-a',pay),said); assert.equal(seated(a,'seat-a').companies.you.cash,cash)
  const b=createAuthority(JSON.parse(JSON.stringify(a.save()))); assert.deepEqual(b.handle('seat-a',pay),said); assert.equal(seated(b,'seat-a').companies.you.cash,cash)
  // The same name from another captain is another command.
  assert.ok(b.handle('seat-b',pay).accepted)
})
test('messages that lie, repeat themselves or come from nowhere change nothing',()=>{
  const a=two(),before=()=>JSON.stringify(a.save().world); seated(a,'seat-a'); const was=before()
  const reason=(...m)=>a.handle('seat-a',message(a,...m),serial*1000).reason
  assert.equal(reason('rivalry',{level:3}),'input'); assert.equal(reason('settle',{}),'input'); assert.equal(reason('constructor',{}),'input'); assert.equal(reason('trade',[]),'input')
  assert.equal(reason('trade',{good:'salt',qty:2},{protocolVersion:2}),'version'); assert.equal(reason('trade',{good:'salt',qty:2},{commandId:'x'}),'input')
  assert.equal(reason('trade',{good:'salt',qty:2},{expectedRevision:999}),'stale'); assert.equal(reason('fought',{log:[],ticks:5}),'input')
  for(const m of [null,5,'x',{}]) assert.equal(a.handle('seat-a',m).accepted,false)
  // A claimed identity inside the message is ignored, and so is another captain's ship.
  const theirs=a.world.ships.find(s=>s.owner==='seat-b').id; assert.equal(reason('trade',{ship:theirs,good:'salt',qty:2,seat:'seat-b'}),'ship')
  assert.equal(a.handle('seat-b',message(a,'pace',{speed:3})).reason,'authority')
  assert.equal((seated(a,'seat-a'),before()),was)
  const now=5e9; for(let i=0;i<20;i++) a.handle('seat-a',message(a,'stance',{stance:'evade'}),now); assert.equal(a.handle('seat-a',message(a,'stance',{stance:'evade'}),now).reason,'busy')
})
test('a view tells a captain only what that captain may know',()=>{
  const a=two(11),w=seated(a,'seat-b'); w.companies.you.cash=81234567; w.debt=7654321; w.journal.push({hour:1,kind:'begin',secret:'PRIVATE'}); w.notes.push({id:1,hour:1,kind:'begin',secret:'PRIVATE'})
  w.companies.lin.cash=7777777; portOf(w,'zara').store.silk=4343; w.reports.lin.goa={hour:3,stock:{silk:565656},growth:1}
  const far=portOf(w,'hirado'); far.stock.silver=919191; w.plans.lin={name:'court.goa',kind:'court',port:'goa',by:'house',since:0}; flagship(w).port='bari'; flagship(w).cargo.silver=7373
  const view=a.view('seat-a'),text=JSON.stringify(view)
  for(const secret of ['81234567','7654321','PRIVATE','7777777','4343','565656','919191','court.goa','7373']) assert.ok(!text.includes(secret),secret)
  assert.equal(view.seed,0); assert.ok(!('seats' in view)); assert.deepEqual(view.captains.map(c=>c.name),['Ana','Bo'])
  assert.ok(!view.ships.some(s=>s.owner==='seat-b')); assert.equal(portOf(view,'zara').stock.salt,portOf(a.world,'zara').stock.salt)
  assert.ok(JSON.stringify(a.view('seat-b')).includes('81234567'))
  // Costs worked out from the view are the ones the host charges.
  const local=step(view,{type:'trade',good:'salt',qty:5}); a.handle('seat-a',message(a,'trade',{good:'salt',qty:5})); assert.equal(seated(a,'seat-a').companies.you.cash,local.companies.you.cash)
})
test('changes sent one after another rebuild the same view',()=>{
  const a=two(5),sent=new Map(); let held=new Map()
  for(let i=0;i<30;i++) { if(i===3) a.handle('seat-b',message(a,'sail',{to:'ancona'})); held=applyTo(held,JSON.parse(JSON.stringify(changes(a.view('seat-b'),sent)))); assert.deepEqual(assemble(held),JSON.parse(JSON.stringify(a.view('seat-b')))); a.pass(4000) }
  assert.ok(sent.size>40)
})
test('nobody waits for a captain who has left, and only a while for one who thinks',()=>{
  const a=two(6); caught(a.world,'seat-b'); assert.deepEqual(waiting(a.world),['seat-b'])
  const hour=a.world.hour; a.pass(1000); assert.equal(a.world.hour,hour); assert.equal(a.clock('seat-a').waiting[0].who,'seat-b')
  a.pass(PATIENCE.decision); assert.deepEqual(waiting(a.world),[]); for(let i=0;i<5;i++) a.pass(1000); assert.ok(a.world.hour>hour)
  caught(a.world,'seat-b'); a.leave('seat-b'); a.pass(1); assert.deepEqual(waiting(a.world),[])
  // The pace passes to whoever is left, and stops with the last.
  assert.equal(a.clock('seat-a').keeper,'you'); a.leave('seat-a'); assert.equal(a.pass(1000),false); a.enter('seat-b'); assert.ok(a.handle('seat-b',message(a,'pace',{speed:3})).accepted)
})
test('a fight fought on the page is fought again by the host, and lies win nothing',()=>{
  const a=two(7); caught(a.world,'seat-b'); assert.ok(a.handle('seat-b',message(a,'encounter',{choice:'fight'})).accepted)
  // The page plays its own copy and writes down the orders.
  let page=a.view('seat-b'),tick=0; const log=[[0,{type:'mate',on:false}],[4,{type:'orders',course:1.2,sail:2,aim:'crew'}],[90,{type:'mate',on:true}]]
  for(;!page.battle.over&&tick<9000;tick++) { const now=log.filter(l=>l[0]===tick&&l[1].type!=='mate'); for(const [,o] of now) page=step(page,o); engage(page,1,tick>=90) }
  assert.equal(step(page,{type:'settle'}).error,undefined)
  const mine=page.battle.ships.find(s=>s.id===page.battle.mine)
  for(const bad of [{log:[[2,{type:'trade'}]],ticks:5},{log:[[4,{type:'orders',sail:9}]],ticks:9},{log:[],ticks:1e9},{log:'x',ticks:1},{log:[[-3,{type:'mate'}]],ticks:4}]) { const r=a.handle('seat-b',message(a,'fought',bad)); assert.deepEqual([r.accepted,r.reason],[false,'input']) }
  const check=refight(seated(a,'seat-b'),{log,ticks:tick}),said=a.handle('seat-b',message(a,'fought',{log,ticks:tick,result:'won',cash:1e9})); assert.ok(said.accepted)
  const w=seated(a,'seat-b'); assert.equal(w.battle,null); assert.deepEqual(w,check); assert.ok(w.companies.you.cash<5000)
  const ship=w.ships.find(s=>s.id===mine.id); if(ship) assert.equal(ship.hp,Math.max(1,Math.round(mine.hp)))
})
test('ground, charter and wells are common, stores are not',()=>{
  const a=two(9),w=seated(a,'seat-a'); w.companies.you.cash=9000; portOf(w,'zara').standing=20
  let lot=null; for(let i=0;i<60&&lot===null;i++) if(a.handle('seat-a',message(a,'build',{port:'zara',work:'warehouse',lot:i}),i*2000).accepted) lot=i
  assert.notEqual(lot,null); const b=seated(a,'seat-b'),p=portOf(b,'zara'); b.companies.you.cash=9000; p.standing=20
  assert.equal(p.works.length,0); assert.equal(p.others.length,1); assert.equal(a.handle('seat-b',message(a,'build',{port:'zara',work:'warehouse',lot})).reason,'lot')
  p.others[0].done=true; assert.equal(a.handle('seat-b',message(a,'terms',{port:'zara',good:'salt',mode:'sell',keep:0,price:5})).reason,'present')
  portOf(seated(a,'seat-a'),'comisa').founder='you'; const c=seated(a,'seat-b'); flagship(c).port='comisa'; c.companies.you.cash=99999; portOf(c,'zara').standing=99; assert.equal(a.handle('seat-b',message(a,'charter',{}),1e9).reason,'gone')
})
test('two years with three captains stay balanced',()=>{
  const saved=found(12,['Ana','Bo','Cy']),a=createAuthority(saved),opening=Object.fromEntries(GOOD_IDS.map(g=>[g,total(a.world,g)])); a.enter('seat-a')
  for(const [seat,to] of [['seat-a','ancona'],['seat-b','venice'],['seat-c','ragusa']]) { a.handle(seat,message(a,'trade',{good:'salt',qty:20})); assert.ok(a.handle(seat,message(a,'sail',{to})).accepted) }
  a.handle('seat-a',message(a,'pace',{speed:3})); a.leave('seat-a'); a.enter('seat-c')
  let thin=0,seen=0
  while(a.world.hour<24*(process.env.YEARS?730:120)) a.pass(1000)
  for(const g of GOOD_IDS) assert.equal(total(a.world,g),opening[g],g)
  for(const p of a.world.ports) { assert.ok(p.berths.length>=PORTS[p.id].berths); if(p.supply<.4) thin++; seen++ }
  assert.ok(thin/seen<.15,`${thin} of ${seen} towns are short`)
  for(const s of a.world.seats) { sit(a.world,s.id); assert.ok(a.world.companies.you.cash>=0); assert.ok(a.world.notes.length<=90) }
})
test('time away in a worker ends in the same world as on the page',async()=>{
  const code=`const {parentPort}=require('node:worker_threads'); globalThis.onmessage=null; globalThis.postMessage=m=>parentPort.postMessage(m); import('${new URL('../ui/away.mjs',import.meta.url)}').then(()=>{ parentPort.on('message',data=>globalThis.onmessage({data})); parentPort.postMessage('ready') })`
  const worker=new Worker(code,{eval:true}),next=()=>new Promise((ok,no)=>{ worker.once('message',ok); worker.once('error',no) })
  assert.equal(await next(),'ready')
  for(const mode of ['delegated','guarded','paused']) {
    const w=step(start(21),{type:'sail',to:'valona'}),said=next(); worker.postMessage({world:w,hours:720,mode})
    assert.deepEqual(await said,idle(structuredClone(w),720,mode))
  }
  // Stopped by a decision, with time left over.
  const w=start(22); w.pending={kind:'wreck'}; const said=next(); worker.postMessage({world:w,hours:50,mode:'guarded'}); assert.equal((await said).left,50)
  await worker.terminate()
})
test('the host over the wire: keys, one payment, a dropped line and a restart',async()=>{
  const dir=mkdtempSync(tmpdir()+'/sea-'),file=dir+'/world.json',open=async()=>{ const h=createHost({file,names:['Ana','Bo'],seed:5}); await new Promise(go=>h.server.listen(0,'127.0.0.1',go)); return h }
  let host=await open()
  const lines=[]
  try {
  let base='http://127.0.0.1:'+host.server.address().port
  assert.equal(statSync(file).mode&0o777,0o600)
  for(const path of ['/sea/stream','/sea/command']) for(const key of ['','Bearer wrong-wrong-wrong-wrong']) assert.equal((await fetch(base+path,{headers:{authorization:key}})).status,401)
  assert.equal((await fetch(base+'/world.json')).status,404); assert.equal((await fetch(base+'/..%2fpackage.json')).status,404)
  const views={},line={},connect=seat=>{ const j=join({secret:host.secrets[seat],base,onView(w,clock) { views[seat]={w,clock} },onLine(up) { line[seat]=up },fetcher:(...a)=>flaky(...a)}); lines.push(j); return j }
  // The first answer to every command is lost on the way back.
  const lost=new Set(),flaky=async(url,o)=>{ const r=await fetch(url,o); if(o.body) { const id=JSON.parse(o.body).commandId; if(!lost.has(id)) { lost.add(id); await r.text(); throw Error('lost') } } return r }
  const until=async ask=>{ for(let i=0;i<200&&!ask();i++) await new Promise(go=>setTimeout(go,50)); assert.ok(ask(),String(ask)) }
  const a=connect('seat-a'),b=connect('seat-b'); await until(()=>views['seat-a']&&views['seat-b'])
  host.authority.world.ports.find(p=>p.id==='zara').stock.salt=10
  for(const [seat,c] of [['seat-a',a],['seat-b',b]]) assert.ok((await c.send('stance',{stance:'fight'})).accepted,seat)
  const [x,y]=await Promise.all([a.send('trade',{good:'salt',qty:8}),b.send('trade',{good:'salt',qty:8})])
  assert.equal([x,y].filter(r=>r.accepted).length,1); assert.equal([x,y].find(r=>!r.accepted).reason,'stock')
  const winner=x.accepted?'seat-a':'seat-b',cash=views[winner].w.companies.you.cash
  assert.ok(cash<720); assert.equal(views[winner].w.ports.find(p=>p.id==='zara').stock.salt<10,true)
  assert.equal((await fetch(base+'/sea/command',{method:'POST',headers:{authorization:'Bearer '+host.secrets['seat-a']},body:'x'.repeat(70000)})).status,413)
  await a.close(); await until(()=>views['seat-b'].clock.present.length===1)
  await b.close(); await host.close()
  host=await open(); base='http://127.0.0.1:'+host.server.address().port; delete views[winner]
  const again=connect(winner); await until(()=>views[winner]); assert.ok(views[winner].w.companies.you.cash<=cash&&views[winner].w.companies.you.cash>cash-60)
  await again.close()
  } finally { await Promise.all(lines.map(l=>l.close())); await host.close(); rmSync(dir,{recursive:true}) }
})
