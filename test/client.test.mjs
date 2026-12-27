import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,engage} from '../sim/region/world.mjs'
import {housing,RESERVED} from '../sim/region/ground.mjs'
import {idle} from '../sim/region/idle.mjs'
import {seal,unseal,hoursAway,MIGRATIONS} from '../ui/save.mjs'
import {houseReply,readReply,reply} from '../ui/parley.mjs'
import {bestLoads} from '../ui/panels.mjs'
import {total} from '../sim/region/market.mjs'
import {speaker,languages} from '../ui/text.mjs'
import * as P from '../ui/panels.mjs'
import {readFileSync} from 'node:fs'
import {PORT_IDS,RIVALS,SITES,TREKS,MATE_IDS,MATES,SHEETS} from '../sim/region/data.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {portrait,plate} from '../ui/faces.mjs'

const face=(extra={})=>({lang:'en',panel:'',speed:1,lot:5,to:'ancona',at:null,style:'direct',ship:null,plot:null,plans:{},feed:[],rival:'bellaver',keys:{},mate:true,
  settings:{volume:1,music:1,effects:1,away:'guarded',models:{}},...extra})
const ok=w=>{ assert.equal(w.error,undefined); return w }

test('a save round trips and continues identically',()=>{
  const w=start(4); advance(w,500)
  const back=unseal(JSON.parse(JSON.stringify(seal(w,99,{lang:'ja'}))))
  assert.deepEqual(back.world,w); assert.equal(back.settings.lang,'ja')
  while(w.pending) w.pending=back.world.pending=null
  advance(w,200); advance(back.world,200)
  assert.deepEqual(back.world,w)
})
test('damaged, foreign and future saves are refused, and old ones need a known migration',()=>{
  const good=seal(start(4),0)
  assert.throws(()=>unseal({...good,body:good.body.replace('zara','bari')}),/checksum/)
  assert.throws(()=>unseal({hello:1}),/format/)
  assert.throws(()=>unseal(null),/format/)
  assert.throws(()=>unseal(seal({...start(4),v:9},0)),/version/)
  assert.throws(()=>unseal(good,MIGRATIONS,6),/version/)
  assert.equal(unseal(good,{5:w=>({...w,v:6})},6).world.v,6)
  assert.throws(()=>unseal(seal({v:1,ports:[]},0)),/content/); assert.throws(()=>unseal(seal({v:2,ports:[]},0)),/content/)
})
test('a save from the Adriatic-only release opens into the wide world and keeps playing',()=>{
  const record=JSON.parse(readFileSync(new URL('./fixtures/save-v1.json',import.meta.url))),old=JSON.parse(record.body)
  const {world:w}=unseal(record)
  assert.equal(w.v,5); assert.ok(w.ports.every(p=>p.ease>0&&p.trade===0&&p.houses.length>1)); assert.ok(w.fame>=0&&w.rank>=0&&w.landed.zara===0); assert.equal(w.ports.length,PORT_IDS.length)
  assert.equal(w.companies.you.cash,old.companies.you.cash); assert.deepEqual(w.journal,old.journal)
  for(const p of old.ports) { const q=w.ports.find(q=>q.id===p.id); for(const g of Object.keys(p.stock)) assert.equal(q.stock[g],p.stock[g]) }
  assert.equal(new Set(w.ships.map(s=>s.id)).size,w.ships.length)
  for(const id of RIVALS) assert.ok(w.ships.some(s=>s.owner===id),id)
  const kept=JSON.stringify(w); for(let n=24*90;n>0;) { n-=advance(w,n)||1; w.pending=null }
  assert.notEqual(JSON.stringify(w),kept); assert.ok(w.ports.every(p=>Object.values(p.stock).every(Number.isSafeInteger)))
})
test('elapsed time is bounded and a clock set back gives nothing',()=>{
  assert.equal(hoursAway(1000,0),0)
  assert.equal(hoursAway(0,60_000*5.5),5)
  assert.equal(hoursAway(0,1e13),720)
})
test('guarded time stops at a decision, delegated time answers it, paused time does not move',()=>{
  const build=()=>{ let w=start(4); w.story.stage=1; w=ok(step(w,{type:'sail',at:[...[w.ships[0].x-8],w.ships[0].y+10],style:'direct'})); return w }
  let w=start(4)
  assert.equal(idle(w,100,'paused').done,0)
  w=build(); w.pending={kind:'wreck'}
  const held=idle(structuredClone(w),50,'guarded')
  assert.equal(held.done,0); assert.equal(held.left,50)
  const free=idle(structuredClone(w),50,'delegated')
  assert.equal(free.done,50); assert.equal(free.world.pending,null)
})
test('a model can only choose inside the house rules, and every failure falls back',async()=>{
  assert.equal(houseReply(50,50).answer,'yes'); assert.equal(houseReply(50,30).price,50); assert.equal(houseReply(50,5).answer,'no')
  assert.throws(()=>readReply('{"answer":"yes"}',50,20),/authority/)
  assert.equal(readReply('sure {"answer":"counter","price":1,"say":"<b>no"}',50,20).price,50)
  assert.equal(readReply('{"answer":"counter","price":9999}',50,20).price,100)
  const ask=(fetcher,limit=99)=>reply({profile:{url:'http://x/v1/',model:'m',limit},key:'k',facts:{speaker:'n'+limit},floor:50,price:20,language:'en',fetcher})
  const text=content=>async()=>({ok:true,json:async()=>({choices:[{message:{content}}]})})
  assert.equal((await ask(text('{"answer":"counter","price":60}'))).by,'model')
  for(const bad of [text('hello'),text('{"answer":"yes"}'),async()=>({ok:false,status:500}),async()=>{ throw Error('offline') }]) {
    const r=await ask(bad)
    assert.equal(r.by,'house'); assert.ok(r.why); assert.equal(r.answer,'no')
  }
  await ask(text('{"answer":"no"}'),1)
  assert.equal((await ask(text('{"answer":"no"}'),1)).why,'limit')
})
test('every panel and card renders in every language from many states',()=>{
  const states=[]
  let w=start(6); states.push(w)
  w=structuredClone(w); w.companies.you.cash=60000; for(const p of w.ports) p.standing=20
  w=ok(step(w,{type:'buyShip',hull:'brigantine'}))
  const second=w.ships.at(-1).id
  w=ok(step(w,{type:'hire',ship:second}))
  w=ok(step(w,{type:'order',ship:second,stops:['zara','ancona']}))
  w=ok(step(w,{type:'build',port:'zara',work:'warehouse',lot:0})); w=ok(step(w,{type:'build',port:'zara',work:'berth',lot:'west'}))
  for(const c of w.contracts.filter(c=>c.port==='zara')) { const n=step(w,{type:'accept',contract:c.id}); if(!n.error) w=n }
  w.found={pola:{hour:1,sold:false}}
  states.push(w)
  const far=structuredClone(w)
  advance(far,24*200)
  if(far.pending) far.pending=null
  states.push(far)
  let sea=ok(step(w,{type:'sail',to:'ancona'})); advance(sea,3); states.push(sea)
  const raider=sea.ships.find(s=>s.owner==='raider'),me=sea.ships.find(s=>s.id===sea.you.ship)
  Object.assign(raider,{x:me.x,y:me.y,quiet:0,prey:me.id})
  const raid=structuredClone(sea); raid.pending={kind:'raid',foes:[raider.id]}; states.push(raid)
  const fight=ok(step(raid,{type:'encounter',choice:'fight'})); states.push(fight)
  const done=structuredClone(fight); engage(done,2000,true); states.push(done)
  const poor=structuredClone(start(6)); poor.ships=poor.ships.filter(s=>s.owner!=='you'); poor.you={ship:null,port:'zara'}; states.push(poor)
  const wreck=structuredClone(sea); wreck.story.stage=1; wreck.pending={kind:'wreck'}; states.push(wreck)
  // Away from home: every port, a crossing, companions, credit, office and each scene of the wider story.
  const place=(id,f=()=>{})=>{ const v=structuredClone(w),s=v.ships.find(s=>s.id===v.you.ship); s.port=id; s.voyage=null; [s.x,s.y]=MOUTH[id]; s.free=v.hour; v.story.stage=5; v.pending=null; f(v,s); return v }
  states.push(place('venice'),place('lisbon'),place('alexandria',v=>{ v.trek={site:'giza',until:v.hour+90} }))
  states.push(ok(step(place('goa',v=>{ v.debt=300; v.offices={goa:'high'}; v.mates={ines:{since:1,told:true},wei:{since:1,told:false}}; v.found.fuji={hour:2,sold:false}; v.found.giza={hour:2,sold:true} }),{type:'sail',to:'lisbon'})))
  for(const id of MATE_IDS) states.push(place(MATES[id].tale,v=>{ v.mates={[id]:{since:1,told:false}} }))
  const sheets=v=>{ v.atlas={stage:1,sheets:{}} }
  for(const {port} of Object.values(SHEETS)) states.push(place(port,sheets))
  let ended=place('venice',v=>{ v.atlas={stage:1,sheets:Object.fromEntries(Object.keys(SHEETS).map(s=>[s,'coin']))} }); states.push(ended)
  ended=ok(step(ended,{type:'story',choice:'atlas.publish'})); states.push(ended)
  for(const lang of Object.keys(languages)) for(const w of states) {
    const t=speaker(lang),mine=w.ships.filter(s=>s.owner==='you').map(s=>s.id)
    for(const ui of [face(),face({ship:mine[0],plot:'0',refit:true,models:true,lot:'max'}),face({ship:mine[1],plot:'west',to:null,at:[150,150],target:raider.id,story:true,outcome:true}),face({plot:'3',intro:true}),
      face({parley:{rival:'bellaver',kind:'pact',good:'salt',price:5,reply:{answer:'counter',price:9,why:'x'}}}),face({ask:{text:'x'}}),face({find:'fuji'}),face({echo:{scene:'tale.wei',choice:'stand.wei'}}),face({echo:{scene:'atlas.end',choice:'atlas.burn',ending:'atlas.burn'}}),face({back:{done:30,left:4,cash:-3,notes:w.notes.slice(-7)}}),face({feed:w.notes})]) {
      const k=P.kit(w,{...ui,lang},t,P.dater(lang))
      const html=[P.header(k),P.strip(k),P.nav(k),P.tools(k),P.helm(k),P.battle(k),P.card(k),...P.PANELS.map(id=>P.panel(id,k))].join('\n')
      assert.doesNotMatch(html,/undefined|NaN|\[object|Infinity/)
      const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
      for(const m of html.matchAll(/data-(?:cmd|order)='([^']*)'/g)) JSON.parse(m[1].replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)))
      assert.ok(ids.length>5)
    }
  }
})

test('every port market and chart page renders, and every speaker and discovery has a picture',()=>{
  const base=start(5),t=speaker('en')
  for(const id of PORT_IDS) {
    const w=structuredClone(base),s=w.ships.find(s=>s.id===w.you.ship); s.port=id; [s.x,s.y]=MOUTH[id]
    const k=P.kit(w,face({to:id==='zara'?'ancona':'zara'}),t,P.dater('en'))
    for(const panel of ['market','chart','works','guild','jobs']) assert.doesNotMatch(P.panel(panel,k),/undefined|NaN|Infinity/,id+panel)
  }
  for(const id of [...MATE_IDS,...RIVALS,...Object.keys(SHEETS),'ante','zorzi']) assert.match(portrait(id),/<svg/,id)
  for(const id of [...Object.keys(SITES).slice(8),...Object.keys(TREKS)]) assert.match(plate(id),/<svg/,id)
})

test('the load the chart recommends earns what it promises at unchanged prices',()=>{
  const w=start(12),from=w.ports.find(p=>p.id==='zara'),to=w.ports.find(p=>p.id==='ancona'),loads=bestLoads(from,to,22,720)
  assert.ok(loads.length&&loads[0].gain>=loads.at(-1).gain)
  for(const {good,n,gain} of loads) {
    const cost=total(from,good,n),sale=total(to,good,-n)
    assert.equal(sale-cost,gain,good); assert.ok(n<=22&&cost<=720)
  }
})
test('a save with six numbered lots keeps its buildings, roofs and rules on open ground',()=>{
  const w=start(4),old=structuredClone(w); old.v=4
  for(const p of old.ports) { delete p.houses; delete p.steps; delete p.terms }
  const b=(type,lot,done=true)=>({type,lot,done,left:done?0:3,mats:{},spent:0,why:null}),c=old.ports.find(p=>p.id==='comisa')
  c.works=[b('homes',0),b('curing',1),b('warehouse',2),b('berth','west')]; c.pop=600; c.store.salt=30
  const next=unseal(seal(old)).world,p=next.ports.find(p=>p.id==='comisa')
  assert.equal(next.v,w.v); assert.equal(p.store.salt,30); assert.equal(p.pop,600); assert.ok(housing(p)>=600,`${housing(p)}`)
  for(const type of ['homes','curing','warehouse','berth']) assert.ok(p.works.some(o=>o.type===type),type)
  assert.ok(p.works.every(o=>typeof o.lot==='string'||!RESERVED.has(o.lot))); assert.equal(new Set(p.works.map(o=>o.lot)).size,p.works.length)
  for(let n=24*60;n>0;) { n-=advance(next,n)||1; next.pending=null }
})
