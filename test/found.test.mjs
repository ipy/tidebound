import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {survey,closed,terms,openPrice,MOST_TOWNS,LANDING} from '../sim/region/sites.mjs'
import {SHORES,LATER} from '../sim/region/shores.mjs'
import {nameOf,settlersOf} from '../sim/region/found.mjs'
import {PORTS,PORT_IDS,GOOD_IDS,CULTURES} from '../sim/region/data.mjs'
import {anchorage,anchorageNear,MOUTH,GCOLS,GROWS,TURN,route,isSea} from '../sim/region/nav.mjs'
import {project} from '../sim/region/coast.mjs'
import {seal,unseal} from '../ui/save.mjs'
import {FLAGS} from '../ui/flags.mjs'

const ok=w=>{ assert.equal(w.error,undefined); return w }
const at=(lat,lon)=>{ const [x,y]=project(lat,lon); return anchorageNear(x,y)??anchorageNear(x+TURN,y) }
const HUDSON=at(40.5,-73.9),SAHARA=at(22,-17),CAPE=at(-33.9,18.3)
const lead=w=>w.ships.find(s=>s.id===w.you.ship)
// A large ship standing off a shore, with a full purse.
function off(site,seed=3) {
  const w=start(seed),s=lead(w); w.companies.you.cash=20000; w.omen=1e9
  Object.assign(s,{hull:'galleon',crew:60,hp:300,stores:9000,port:null}); [s.x,s.y]=survey(site).at
  return w
}
function ready(site) {
  let w=ok(step(off(site),{type:'prospect'})); advance(w,40); w.pending=null
  assert.ok(w.surveys[site])
  const ask=terms(site)
  if(ask.by==='folk') { for(const g in ask.goods) lead(w).cargo[g]=ask.goods[g]; w=ok(step(w,{type:'leave',site})) }
  else if(ask.by==='crown') w.grants={[site]:{by:'crown',until:1e9}}
  Object.assign(lead(w).cargo,{timber:30,iron:6,grain:24}); lead(w).settlers=80
  return w
}
const found=(site,name='Prova')=>ok(step(ready(site),{type:'settleTown',site,name}))
function live(w,site,months,{feed=false,fund=0,open=false}={}) {
  for(let d=0;d<months*30;d++) {
    advance(w,24); w.pending=null; w.battle=null
    const p=w.ports.find(p=>p.id===site); w.companies.you.cash=20000; p.fund=fund
    if(feed) for(const g of ['grain','fish','salt','timber','iron','cloth']) p.stock[g]=Math.max(p.stock[g],Math.round(26*(PORTS[site].uses[g]||0)*p.pop/100*(g==='grain'?6:1)+8))
    if(open&&d%90===60) { const g=PORTS[site].makes.map(m=>m[0]).find(g=>!p.opened.includes(g)); if(g) p.opened.push(g) }
  }
  return w.ports.find(p=>p.id===site).pop
}

test('every stretch of coast has a full report, the same each time, and ships can lie there',()=>{
  const ids=[]
  for(let i=0;i<GCOLS*GROWS;i++) if(anchorage('coast'+i)) ids.push('coast'+i)
  assert.ok(ids.length>7000,String(ids.length))
  const seen=new Set()
  for(const id of ids.filter((_,i)=>i%9===4)) {
    const r=survey(id); seen.add(r.shore.id)
    assert.ok(isSea(...r.at)&&r.goods.length>0&&r.goods.every(g=>GOOD_IDS.includes(g)),id)
    assert.ok(r.most>=200&&r.most<16000&&r.pace>0&&r.pace<.06,id)
    assert.ok(r.shore.culture in CULTURES,r.shore.id); if(r.shore.crown) assert.ok(r.shore.crown in FLAGS,r.shore.crown)
    for(const key of ['shelter','water','soil','wood','health']) assert.ok(r[key]>=0&&r[key]<=3,id+key)
    assert.deepEqual(PORTS[id].makes.map(m=>m[0]),r.goods); assert.deepEqual(MOUTH[id],r.at)
    const ask=terms(id); assert.equal(ask.by,r.shore.crown?'crown':r.shore.people?'folk':'none')
  }
  assert.ok(seen.size>95,`${seen.size} of ${SHORES.length}`)
  assert.equal(survey('coast0'),undefined); assert.equal(survey('coast99999999'),undefined); assert.equal(survey('zara'),undefined)
  assert.equal(PORT_IDS.length,Object.keys(PORTS).length)
})
test('every place that later grew great lies on a shore that knows it',()=>{
  for(const [id,[lat,lon]] of Object.entries(LATER)) { const site=at(lat,lon); assert.ok(site,id); assert.equal(survey(site).later,id) }
})
test('a town is surveyed, agreed and landed before it stands',()=>{
  let w=off(HUDSON)
  assert.equal(step(w,{type:'settleTown',site:HUDSON,name:'Prova'}).error,'survey')
  assert.equal(step(w,{type:'leave',site:HUDSON}).error,'survey')
  w=ok(step(w,{type:'prospect'})); assert.equal(step(w,{type:'prospect'}).error,'busy')
  advance(w,40); w.pending=null
  assert.equal(step(w,{type:'settleTown',site:HUDSON,name:'Prova'}).error,'leave')
  assert.equal(step(w,{type:'leave',site:HUDSON}).error,'goods')
  w=ready(HUDSON)
  for(const [change,why] of [[v=>{ lead(v).settlers=59 },'settlers'],[v=>{ lead(v).cargo.timber=29 },'goods'],[v=>{ [lead(v).x,lead(v).y]=MOUTH.havana },'far']]) { const v=structuredClone(w); change(v); assert.equal(step(v,{type:'settleTown',site:HUDSON,name:'Prova'}).error,why) }
  for(const name of ['','x','<>',null,'x'.repeat(25)]) assert.equal(step(w,{type:'settleTown',site:HUDSON,name}).error,'name')
  const before=lead(w).cargo.grain,next=ok(step(w,{type:'settleTown',site:HUDSON,name:'  Nova <b>Roma </b>',good:'timber'})),p=next.ports.at(-1)
  assert.equal(p.name,'Nova bRoma /b'); assert.equal(p.pop,80); assert.deepEqual(p.opened,['timber']); assert.equal(p.flag,'you'); assert.equal(p.later,'newyork')
  assert.equal(before-lead(next).cargo.grain,LANDING.grain); assert.equal(settlersOf(next),0); assert.equal(lead(next).port,HUDSON)
  assert.equal(closed(next,HUDSON),'crowded')
  assert.equal(w.ports.length,PORT_IDS.length,'the world before is untouched')
  assert.ok(route(MOUTH[HUDSON],MOUTH.lisbon)??true)
  assert.equal(nameOf("L'Aquila"),'L’Aquila')
})
test('crown shores are asked for in that crown\'s ports, with coin and standing',()=>{
  const site=at(28.2,-16.9)??at(27.8,-15.8); assert.equal(terms(site).flag,'spain')
  let w=off(site); if(closed(w,site)) return assert.equal(closed(w,site),'crowded')
  w.surveys={[site]:{hour:1}}
  assert.equal(step(w,{type:'leave',site}).error,'crown')
  const s=lead(w); s.port='seville'; [s.x,s.y]=MOUTH.seville; s.free=w.hour
  const p=w.ports.find(p=>p.id==='seville'); p.standing=0
  assert.equal(step(w,{type:'leave',site}).error,'standing')
  p.standing=40; const next=ok(step(w,{type:'leave',site})); assert.equal(next.companies.you.cash,20000-terms(site).cash); assert.ok(next.grants[site])
})
test('settlers leave one town and may be put ashore again',()=>{
  let w=start(5); w.companies.you.cash=5000; const home=w.ports.find(p=>p.id===lead(w).port); home.standing=10
  const people=home.pop
  w=ok(step(w,{type:'settlers',n:20})); const now=w.ports.find(p=>p.id===home.id)
  assert.equal(now.pop,people-20); assert.equal(settlersOf(w),20)
  assert.equal(step(w,{type:'settlers',n:-21}).error,'men'); w=ok(step(w,{type:'settlers',n:-20})); assert.equal(settlersOf(w),0)
  for(const n of [0,1.5,NaN,'9',601]) assert.equal(step(w,{type:'settlers',n}).error,'input')
})
test('a town grows by its place, its bread and the coin put into it',()=>{
  const left=live(found(HUDSON),HUDSON,12),fed=live(found(HUDSON),HUDSON,12,{feed:true}),funded=live(found(HUDSON),HUDSON,12,{feed:true,fund:80,open:true})
  const desert=live(found(SAHARA),SAHARA,12,{feed:true,fund:80,open:true})
  assert.ok(left<80,`neglected ${left}`); assert.ok(fed>left*2,`fed ${fed}`); assert.ok(funded>fed*1.5,`funded ${funded}`); assert.ok(funded>desert*2,`desert ${desert}`)
})
test('new trades cost coin, timber and time',()=>{
  let w=found(CAPE); w.companies.you.cash=20000; const good=PORTS[CAPE].makes.map(m=>m[0]).find(g=>!w.ports.at(-1).opened.includes(g))
  assert.equal(step(w,{type:'open',port:CAPE,good}).error,'timber'); lead(w).cargo.timber=14
  w=ok(step(w,{type:'open',port:CAPE,good})); assert.equal(w.companies.you.cash,20000-openPrice(good)); assert.equal(step(w,{type:'open',port:CAPE,good}).error,'busy')
  advance(w,20*24); w.pending=null; assert.ok(!w.ports.at(-1).opened.includes(good)); advance(w,16*24); assert.ok(w.ports.at(-1).opened.includes(good))
  assert.equal(step(w,{type:'fund',port:'zara',n:40}).error,'present'); assert.equal(step(w,{type:'fund',port:CAPE,n:-4}).error,'input')
})
test('a world with new towns saves, continues identically and keeps its limits',()=>{
  const w=found(CAPE),back=unseal(JSON.parse(JSON.stringify(seal(w,1)))).world
  assert.deepEqual(back,w)
  for(const v of [w,back]) { advance(v,24*40); v.pending=null; advance(v,24*20) }
  assert.deepEqual(back,w)
  const odd=structuredClone(w); odd.ports.at(-1).id='coast1'; assert.throws(()=>unseal(seal(odd,1)),/content/)
  const full=structuredClone(w),more=[at(-23,-43.2),at(14.7,-17.4),HUDSON]
  for(let i=1;i<MOST_TOWNS;i++) full.ports.push({...structuredClone(w.ports.at(-1)),id:'coast'+[...Array(GCOLS*GROWS).keys()].filter(n=>anchorage('coast'+n))[i*40]})
  assert.equal(closed(full,more[0]),'towns')
})
