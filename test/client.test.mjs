import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {idle} from '../sim/region/idle.mjs'
import {seal,unseal,hoursAway} from '../ui/save.mjs'
import {houseReply,readReply,reply,advise} from '../ui/parley.mjs'
import {bestLoads} from '../ui/panels.mjs'
import {total} from '../sim/region/market.mjs'
import {speaker,languages} from '../ui/text.mjs'
import * as P from '../ui/panels.mjs'
import {PORT_IDS,SITES,TREKS} from '../sim/region/data.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {portrait,portraitIds,plate} from '../ui/faces.mjs'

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
  assert.throws(()=>unseal(seal({...start(4),v:good.schema+1},0)),/version/)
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
test('every port market and chart page renders, and every speaker and discovery has a picture',()=>{
  const base=start(5),t=speaker('en')
  for(const id of PORT_IDS) {
    const w=structuredClone(base),s=w.ships.find(s=>s.id===w.you.ship); s.port=id; [s.x,s.y]=MOUTH[id]
    const k=P.kit(w,face({to:id==='zara'?'ancona':'zara'}),t,P.dater('en'))
    for(const panel of ['market','chart','works','guild','jobs']) assert.doesNotMatch(P.panel(panel,k),/undefined|NaN|Infinity/,id+panel)
  }
  for(const id of portraitIds) assert.ok(portrait(id).includes(`src="./portraits/${id}.webp"`),id)
  assert.equal(portrait('../other'),'')
  for(const id of [...Object.keys(SITES),...Object.keys(TREKS)]) assert.ok(plate(id).includes(`src="./scenes/${id}.webp"`),id)
  assert.throws(()=>plate('nowhere'))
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
