import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,engage,storm} from '../sim/region/world.mjs'
import {idle} from '../sim/region/idle.mjs'
import {seal,unseal,hoursAway} from '../ui/save.mjs'
import {houseReply,readReply,reply,advise} from '../ui/parley.mjs'
import {bestLoads} from '../ui/panels.mjs'
import {total} from '../sim/region/market.mjs'
import {speaker,languages} from '../ui/text.mjs'
import {named} from '../ui/languages.mjs'
import {survey} from '../sim/region/sites.mjs'
import * as P from '../ui/panels.mjs'
import {COMPANIES,PORT_IDS,RIVALS,SITES,TREKS,MATE_IDS,MATES,SHEETS} from '../sim/region/data.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {HOUSES} from '../sim/region/data.mjs'
import {scenes} from '../sim/region/story.mjs'
import {painted,portrait,portraitIds,plate} from '../ui/faces.mjs'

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
test('damaged and foreign saves and those of another version are refused',()=>{
  const good=seal(start(4),0)
  assert.throws(()=>unseal({...good,body:good.body.replace('zara','bari')}),/checksum/)
  assert.throws(()=>unseal({hello:1}),/format/)
  assert.throws(()=>unseal(null),/format/)
  assert.throws(()=>unseal(seal({...start(4),v:9},0)),/version/)
  assert.throws(()=>unseal(seal({...start(4),v:1},0)),/version/); assert.throws(()=>unseal(seal({v:good.schema,ports:[]},0)),/content/)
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
  // War: a commission offered, a cordon, a siege, a landing on both sides and what follows.
  const strong=place('valona',(v,s)=>{ Object.assign(s,{hull:'galleon',hp:230,crew:92,troops:160}); s.cargo.powder=9; v.wars=[{a:'venice',b:'ottoman',until:1e9}]; v.cordons=[{port:'spalato',by:'ottoman',until:1e9,ships:[]}]; v.rank=4; for(const p of v.ports) if(p.flag==='ottoman') p.standing=-60
    const guard=structuredClone(s); Object.assign(guard,{id:'crown1',owner:'crown',colors:'ottoman',port:null,post:'valona',troops:90,stores:1e7}); v.ships.push(guard) })
  states.push(strong)
  const outside=structuredClone(strong); for(const s of outside.ships) if(s.id===outside.you.ship) s.port=null; outside.commission={issuer:'venice',against:'ottoman',since:0}; states.push(outside)
  for(const pending of [{kind:'cordon',port:'valona',by:'ottoman',foes:['crown1']},{kind:'relief',port:'valona',foes:['crown1']}]) states.push({...structuredClone(outside),pending})
  const siege=ok(step(outside,{type:'invest'})); states.push(siege)
  const ashore=ok(step(siege,{type:'land',place:'quay'})); states.push(ashore)
  const taken=structuredClone(ashore); storm(taken,4000,true); states.push(taken)
  const spoils=ok(step(taken,{type:'landed'})); states.push(spoils)
  const mineNow=structuredClone(siege); mineNow.pending={kind:'spoils',port:'valona'}; states.push(ok(step(mineNow,{type:'spoils',choice:'hold'})))
  // A shore under survey, one that asks for coin, one that asks for goods, and a town upon it.
  const off=site=>{ const v=place('venice',(v,s)=>{ s.port=null; [s.x,s.y]=survey(site).at }); return v }
  const wild='coast199814',held='coast676969',young=off(wild)
  states.push(young,ok(step(young,{type:'prospect'})))
  const seen=structuredClone(young); seen.surveys={[wild]:{hour:1},[held]:{hour:1}}; states.push(seen)
  const ready=structuredClone(seen),mate=ready.ships.find(s=>s.id===ready.you.ship); ready.grants={[wild]:{by:'folk',until:1e6}}; Object.assign(mate,{hull:'galleon',settlers:70}); Object.assign(mate.cargo,{timber:30,iron:6,grain:24}); states.push(ready)
  const settled=ok(step(ready,{type:'settleTown',site:wild,name:"Rio d'Oro"})); states.push(settled)
  const later=structuredClone(settled); Object.assign(later.ports.at(-1),{claim:{by:'spain',at:1e6},opening:{good:'fish',until:1e4}}); states.push(later)
  for(const lang of Object.keys(languages)) for(const w of states) {
    const t=named(speaker(lang),()=>w),mine=w.ships.filter(s=>s.owner==='you').map(s=>s.id)
    for(const ui of [face(),face({ship:mine[0],plot:'0',refit:true,models:true,lot:'max'}),face({ship:mine[1],plot:'west',to:null,at:[150,150],target:raider.id,story:true,outcome:true}),face({plot:'3',intro:true}),
      ...(w.surveys&&!w.pending?Object.keys(w.surveys).map(id=>face({shore:{id,name:null,good:null}})):[]),
      face({parley:{rival:'bellaver',kind:'pact',good:'salt',price:5,reply:{answer:'counter',price:9,why:'x'}}}),face({ask:{text:'x'}}),face({find:'fuji'}),face({echo:{scene:'tale.wei',choice:'stand.wei'}}),face({echo:{scene:'atlas.end',choice:'atlas.burn',ending:'atlas.burn'}}),face({back:{done:30,left:4,cash:-3,notes:w.notes.slice(-7)}}),face({feed:w.notes})]) {
      const k=P.kit(w,{...ui,lang},t,P.dater(lang))
      const html=[P.header(k),P.strip(k),P.nav(k),P.tools(k),P.helm(k),P.battle(k),P.assault(k),P.card(k),...P.PANELS.map(id=>P.panel(id,k))].join('\n')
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
  for(const id of portraitIds) assert.equal(portrait(id).includes(`src="./portraits/${id}.webp"`),painted.includes(id),id)
  assert.equal(portrait('../other'),'')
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

test('the chart panel speaks of shoals, ice and soundings in every language',()=>{
  const w=start(4),s=w.ships.find(s=>s.id===w.you.ship),view=(lang,panel,ui={})=>P.panel(panel,P.kit(w,face({lang,panel,...ui}),speaker(lang),P.dater(lang)))
  w.companies.you.cash=9000; Object.assign(s,{hull:'marciliana',hp:140,crew:24}); s.cargo.salt=50
  w.charts.pasman={feet:7,hour:0,from:'own',sold:false}; w.depths.pasman=7
  for(const lang of Object.keys(languages)) {
    const chart=view(lang,'chart',{to:'spalato'}); assert.match(chart,/7/); assert.match(chart,/hint bad/); assert.doesNotMatch(chart,/undefined|\{\w+\}/)
    assert.match(view(lang,'jobs'),/do-sellChart-pasman/)
  }
  s.cargo.salt=0; w.depths.pasman=w.charts.pasman.feet=12
  assert.match(view('en','chart',{to:'spalato'}),/By way of Pašman Channel/)
  Object.assign(s,{port:'london',x:MOUTH.london[0],y:MOUTH.london[1]}); w.hour=0
  assert.match(view('en','chart',{to:'kholmogory'}),/Shut by ice/)
  w.sounding={id:'nile',until:w.hour+9}; assert.match(view('en','chart'),/Boats are sounding: The Nile/)
})

test('every house matter can be read, answered and looked back on in every language',()=>{
  for(const lang of Object.keys(languages)) for(const rival of RIVALS) {
    const w=start(3),s=w.ships.find(s=>s.id===w.you.ship),kit=ui=>P.kit(w,face({lang,...ui}),speaker(lang),P.dater(lang)),clean=(html,faced=true)=>{ assert.doesNotMatch(html,/undefined|\{\w+\}/); assert.equal(/class="face"/.test(html),faced); return html }
    w.rank=3; w.story.stage=5; w.atlas.stage=2; s.port=COMPANIES[rival].home
    const open=scenes(w)[0]; clean(P.card(kit({story:open.id})))
    clean(P.card(kit({echo:{scene:open.id,choice:open.choices[0]}})))
    w.houses[rival]={stage:1,hour:0}; s.port=HOUSES[rival].at
    clean(P.panel('guild',kit())); assert.match(P.panel('log',kit({panel:'log'})),/goal/)
    const there=scenes(w).find(s=>s.who===rival),met=painted.includes({bellaver:'marco',marojevic:'stijepo',esposito:'ibrahim',almeida:'amina',karim:'daud',lin:'shen'}[rival]); assert.equal((clean(P.card(kit({story:there.id})),met).match(/id="do-story-house/g)??[]).length,Object.keys(HOUSES[rival].ways).length)
    for(const choice of there.choices) { clean(P.card(kit({echo:{scene:there.id,choice}})),met); assert.doesNotMatch(P.journal(speaker(lang),{kind:'story',scene:there.id,choice}),/undefined/) }
    for(const n of [60,20,0,-20,-60]) for(const why of ['deal','raider','undersold','matter','oath','attack']) { w.regard[rival]={n,why,data:{port:'bari',good:'fish'}}; clean(P.card(kit({parley:{rival,kind:'intel',good:'salt',price:9,reply:null}}))) }
  }
})

test('carriers, shares, rooms to let, sea loans and pumps read well in every language',()=>{
  for(const lang of Object.keys(languages)) {
    const w=start(3),p=w.ports.find(p=>p.id==='zara'),s=w.ships.find(s=>s.id===w.you.ship),kit=ui=>P.kit(w,face({lang,panel:'works',...ui}),speaker(lang),P.dater(lang)),clean=html=>{ assert.doesNotMatch(html,/undefined|NaN|\{\w+\}/); return html }
    w.companies.you.cash=5000; p.standing=20; p.pop=6000
    const work=(type,lot,more)=>{ const b={type,lot,done:true,left:0,mats:{},spent:500,why:null,made:12,net:30,...more}; p.works.push(b); return b }
    const site=work('homes',30,{done:false,left:12,mats:{timber:22,iron:3}}); p.stock.timber=0
    assert.match(clean(P.panel('works',kit({plot:30}))),/id="do-supply"/)
    const sent=ok(step(w,{type:'supply',port:'zara',lot:30})); w.carts=sent.carts
    assert.doesNotMatch(clean(P.panel('works',kit({plot:30}))),/id="do-supply"/); site.mats={}
    const pans=work('saltpans',31); assert.match(clean(P.panel('works',kit({plot:31}))),/id="do-share"[^>]*disabled/)
    pans.book=[30,30,30,30]; assert.doesNotMatch(clean(P.panel('works',kit({plot:31}))),/id="do-share"[^>]*disabled/)
    pans.share=400; clean(P.panel('works',kit({plot:31})))
    work('warehouse',32); p.let={want:100,held:60}; assert.match(clean(P.panel('works',kit({plot:32}))),/id="let-more"/)
    assert.match(clean(P.panel('chart',kit({panel:'chart',to:'ancona'}))),/id="do-loan-/)
    s.bond={amount:200,owed:220,to:'ancona',by:999}; assert.doesNotMatch(clean(P.panel('chart',kit({panel:'chart',to:'bari'}))),/id="do-loan-/)
    for(const kind of ['carried','bondPaid','bondLost','bondLate']) clean(P.newsline(speaker(lang),{kind,ship:'Santa Fosca',n:20,port:'zara',good:'timber'}))
  }
})

test('a model may choose a house plan only from the list, and every failure leaves the house its own',async()=>{
  const calls=[],text=content=>async(url,o)=>{ calls.push([url,o]); return {ok:true,json:async()=>({choices:[{message:{content}}]})} }
  const ask=(fetcher,more={},speaker='s'+Math.random())=>advise({profile:{url:'http://a/v1',model:'m',limit:9,steer:true,...more},key:'secret',facts:{speaker},plans:['steady','court.bari'],language:'en',fetcher})
  assert.deepEqual(await ask(text('Well: {"plan":"court.bari","say":"Bread sells."}')),{plan:'court.bari',said:'Bread sells.'})
  assert.equal(calls[0][0],'http://a/v1/chat/completions'); assert.doesNotMatch(calls[0][1].body,/secret/)
  for(const bad of [text('{"plan":"court.venice"}'),text('hm'),async()=>({ok:false,status:500}),async()=>{ throw Error('offline') }]) assert.equal(await ask(bad),null)
  calls.length=0; assert.equal(await ask(text('{}'),{steer:false}),null); assert.equal(await ask(text('{}'),{url:''}),null); assert.equal(calls.length,0)
  await ask(text('{"plan":"steady"}'),{limit:1},'one'); assert.equal(await ask(text('{"plan":"steady"}'),{limit:1},'one'),null); assert.equal(calls.length,1)
})
test('plans, first suppliers and difficulty read well in every language',()=>{
  for(const lang of Object.keys(languages)) {
    const w=start(3),p=w.ports.find(p=>p.id==='venice'),kit=ui=>P.kit(w,face({lang,...ui}),speaker(lang),P.dater(lang)),clean=html=>{ assert.doesNotMatch(html,/undefined|NaN|\{\w+\}/); return html }
    w.ships.find(s=>s.id===w.you.ship).port='venice'; w.regard.bellaver={n:20}
    for(const [name,kind,port] of [['steady','steady'],['save','save'],['guard','guard'],['grow','grow'],['court.bari','court','bari']]) {
      w.plans.bellaver={name,kind,port:port??null,by:'model',since:0,said:'“<i>'}
      const card=clean(P.card(kit({parley:{rival:'bellaver',kind:'intel',good:'salt',price:9,reply:null}}))); assert.ok(card.includes(speaker(lang)('plan.'+kind,{port:speaker(lang)('port.bari')}))); assert.doesNotMatch(card,/<i>[^<]*”/)
      clean(P.panel('guild',kit())); clean(P.panel('menu',kit({panel:'menu',models:true})))
    }
    for(const brought of [{},{you:50},{bellaver:50,you:30},{you:9,karim:9,lin:9}]) { p.brought=brought; clean(P.panel('works',kit({panel:'works'}))) }
    assert.equal((clean(P.card(kit({intro:true}))).match(/id="rivalry-/g)??[]).length,4)
  }
})
