// Every panel and card, drawn from many states of the world in every language.
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,engage,storm} from '../sim/region/world.mjs'
import {reply} from '../ui/parley.mjs'
import {speaker,languages} from '../ui/text.mjs'
import {named} from '../ui/languages.mjs'
import {survey} from '../sim/region/sites.mjs'
import * as P from '../ui/panels.mjs'
import {MATES,SHEETS} from '../sim/region/data.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {accept,overdue} from '../sim/region/contracts.mjs'

const face=(extra={})=>({lang:'en',panel:'',speed:1,lot:5,to:'ancona',at:null,style:'direct',ship:null,plot:null,plans:{},feed:[],rival:'bellaver',keys:{},mate:true,
  settings:{volume:1,music:1,effects:1,away:'guarded',models:{}},...extra})
const ok=w=>{ assert.equal(w.error,undefined); return w }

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
  states.push(ok(step(place('goa',v=>{ v.debt=300; v.offices={goa:'high'}; v.mates={ines:{since:1},wei:{since:1}}; v.tales={ines:'aba',wei:'a',haas:'bbb'}; v.found.fuji={hour:2,sold:false}; v.found.giza={hour:2,sold:true} }),{type:'sail',to:'lisbon'})))
  for(const [id,told] of [['ines',''],['kofi','b'],['yun','ba']]) states.push(place(MATES[id].parts[told.length].at,v=>{ v.mates={[id]:{since:1}}; v.tales={[id]:told} }))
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
      face({parley:{rival:'bellaver',kind:'pact',good:'salt',price:5,reply:{answer:'counter',price:9,why:'x'}}}),face({ask:{text:'x',yes:'y'}}),face({find:'fuji'}),face({echo:{moved:[['zara',-6]],scene:'tale.wei.2',choice:'tale.wei.2a'}}),face({echo:{moved:[['zara',-6]],scene:'atlas.end',choice:'atlas.burn',ending:'atlas.burn'}}),face({back:{done:30,left:4,cash:-3,notes:w.notes.slice(-7)}}),face({feed:w.notes})]) {
      const k=P.kit(w,{...ui,lang},t,P.dater(lang))
      const html=[P.header(k),P.strip(k),P.nav(k),P.tools(k),P.helm(k),P.battle(k),P.assault(k),P.card(k),...P.PANELS.map(id=>P.panel(id,k))].join('\n')
      assert.doesNotMatch(html,/undefined|NaN|\[object|Infinity/)
      const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
      for(const m of html.matchAll(/data-(?:cmd|order)='([^']*)'/g)) JSON.parse(m[1].replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)))
      assert.ok(ids.length>5)
    }
  }
})

test('a failed delivery says that the shipper took the loads back',()=>{
  const w=start(5)
  w.contracts=[{id:'f',kind:'freight',port:'zara',to:'ancona',qty:8,pay:90,days:20,offer:9999,taken:false}]
  accept(w,'f'); const s=w.ships.find(s=>s.id===w.you.ship)
  assert.equal(s.freight.length,1)
  w.hour=w.contracts[0].due+1; overdue(w)
  assert.equal(s.freight.length,0)
  const n=w.notes.at(-1); assert.equal(n.kind,'forfeit')
  for(const id of Object.keys(languages)) assert.ok(P.newsline(speaker(id),n).length>10)
})
