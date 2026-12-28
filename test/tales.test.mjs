// Every scene of every companion and house, read as a player reads it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {start} from '../sim/region/world.mjs'
import {reply} from '../ui/parley.mjs'
import {speaker,languages} from '../ui/text.mjs'
import * as P from '../ui/panels.mjs'
import {COMPANIES,RIVALS,MATE_IDS,MATES} from '../sim/region/data.mjs'
import {HOUSES} from '../sim/region/data.mjs'
import {scenes} from '../sim/region/story.mjs'

const face=(extra={})=>({lang:'en',panel:'',speed:1,lot:5,to:'ancona',at:null,style:'direct',ship:null,plot:null,plans:{},feed:[],rival:'bellaver',keys:{},mate:true,
  settings:{volume:1,music:1,effects:1,away:'guarded',models:{}},...extra})

test('every companion can be met, heard, answered and looked back on in every language',()=>{
  for(const lang of Object.keys(languages)) for(const id of MATE_IDS) for(const told of ['','b','ab','ba']) {
    const w=start(3),s=w.ships.find(s=>s.id===w.you.ship),t=speaker(lang),kit=ui=>P.kit(w,face({lang,...ui}),t,P.dater(lang)),clean=html=>{ assert.doesNotMatch(html,/undefined|\{\w+\}/); return html }
    w.companies.you.cash=9000; w.story.stage=5; w.atlas.stage=2; s.port=MATES[id].home
    if(!told) assert.match(clean(P.panel('guild',kit({panel:'guild'}))),new RegExp('id="do-recruit-'+id))
    w.mates[id]={since:0}; w.tales[id]=told; s.port=MATES[id].parts[told.length].at
    assert.match(clean(P.panel('guild',kit({panel:'guild'}))),/class="face/); clean(P.panel('log',kit({panel:'log'})))
    const now=scenes(w).find(s=>s.who===id),card=clean(P.card(kit({story:now.id,beat:{id:now.id,n:9}})))
    assert.ok(card.includes(`portraits/${id}.webp`)); assert.equal(card.match(/id="do-story-tale/g).length,2); if(told.length===2) assert.ok(card.includes(`scenes/last-${id}.webp`)&&!/do-story-tale/.test(P.card(kit({story:now.id}))))
    for(const choice of now.choices) { const html=clean(P.card(kit({echo:{moved:[],scene:now.id,choice}}))); assert.ok(html.includes(`portraits/${id}.webp`)); assert.equal(/class="effect"/.test(html),told.length===2); assert.doesNotMatch(P.journal(t,{kind:'story',scene:now.id,choice}),/undefined/) }
  }
})
test('every house matter can be read, answered and looked back on in every language',()=>{
  for(const lang of Object.keys(languages)) for(const rival of RIVALS) {
    const w=start(3),s=w.ships.find(s=>s.id===w.you.ship),kit=ui=>P.kit(w,face({lang,...ui}),speaker(lang),P.dater(lang)),clean=(html,who=rival)=>{ assert.doesNotMatch(html,/undefined|\{\w+\}/); assert.ok(html.includes(`portraits/${who}.webp`),who); return html }
    w.rank=3; w.story.stage=5; w.atlas.stage=2; s.port=COMPANIES[rival].home
    const open=scenes(w)[0]; clean(P.card(kit({story:open.id})))
    clean(P.card(kit({echo:{moved:[],scene:open.id,choice:open.choices[0]}})))
    w.houses[rival]={stage:1,hour:0}; s.port=HOUSES[rival].at
    assert.match(P.panel('guild',kit()),/class="face/); assert.match(P.panel('log',kit({panel:'log'})),/goal/)
    const there=scenes(w).find(s=>s.who===rival),met={
      bellaver:'marco',marojevic:'stijepo',esposito:'ibrahim',almeida:'amina',karim:'daud',lin:'shen',
      straelen:'margery',salazar:'benito',murad:'netmender',wulff:'jost',zuhra:'nyasha',chetty:'abbot',sekar:'governor',naya:'zhou'
    }[rival]
    assert.ok(met,rival)
    assert.equal((clean(P.card(kit({story:there.id})),met).match(/id="do-story-house/g)??[]).length,Object.keys(HOUSES[rival].ways).length)
    for(const choice of there.choices) { clean(P.card(kit({echo:{moved:[],scene:there.id,choice}})),met); assert.doesNotMatch(P.journal(speaker(lang),{kind:'story',scene:there.id,choice}),/undefined/) }
    for(const n of [60,20,0,-20,-60]) for(const why of ['deal','raider','undersold','matter','oath','attack']) { w.regard[rival]={n,why,data:{port:'bari',good:'fish'}}; clean(P.card(kit({parley:{rival,kind:'intel',good:'salt',price:9,reply:null}}))) }
    for(const way of Object.keys(HOUSES[rival].ways)) {
      w.houses[rival]={stage:2,way,hour:-9999}; s.port=COMPANIES[rival].home
      const back=scenes(w).find(s=>s.id===`house.${rival}.back`); clean(P.card(kit({story:back.id})))
      for(const choice of back.choices) assert.match(clean(P.card(kit({echo:{moved:[],scene:back.id,choice}}))),/class="effect"/)
    }
  }
})
