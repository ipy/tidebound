// A harbor that answers: docs/living-harbor.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,scene} from '../sim/region/world.mjs'
import {PORTS,SHEETS,SHEET_IDS,MATES,MATE_IDS} from '../sim/region/data.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {target,pulse,posts,staffing,housing,draw,townDay} from '../sim/region/market.mjs'
import {portOf,quote,flagship} from '../sim/region/core.mjs'
import {speaker,catalog} from '../ui/text.mjs'
import {OPENING,cell,reach} from '../sim/region/ground.mjs'
import {bustle} from '../ui/town.mjs'

const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)); return n }
const fresh=(seed=3)=>{ const w=start(seed); w.companies.you.cash=1e5; w.omen=1e9; return w }
const put=(w,id)=>{ const s=flagship(w); s.port=id; s.voyage=null; [s.x,s.y]=MOUTH[id]; s.free=w.hour; return w }
const works=(w,id,list)=>list.forEach((type,n)=>portOf(w,id).works.push({type,lot:cell(type==='homes'?1:0,type==='homes'?n-6:[3,4,-3,-4,5][n]),done:true,left:0,mats:{},spent:0,why:null}))
// Town days alone, so the shelves are exactly as the case sets them.
function live(id,days,{shelves=1,list=[]}={}) {
  const w=fresh(),p=portOf(w,id); works(w,id,list)
  for(let d=0;d<days;d++) { for(const g of Object.keys(PORTS[id].uses)) p.stock[g]=Math.round(target(p,g)*shelves); townDay(w,p); w.hour+=24 }
  return p
}
test('a supplied port grows, a neglected one shrinks, and each says why',()=>{
  for(const id of ['zara','bari','lisbon']) {
    const open=PORTS[id].pop,full=live(id,360),bare=live(id,360,{shelves:.15})
    assert.ok(full.pop>open*1.2,`${id} ${full.pop}`); assert.ok(bare.pop<open*.9,`${id} ${bare.pop}`)
    assert.ok(bare.pop>=open*.5); assert.ok(full.houses.length>=bare.houses.length)
    assert.equal(pulse(bare),'fall')
  }
  assert.equal(pulse(live('zara',30)),'grow')
  // Residents build as long as a lane leads to free ground. Then the town says what is missing.
  const town=live('zara',500); assert.ok(town.houses.length>OPENING.zara.houses.length&&town.pop<=housing(town))
})
test('Comisa needs goods, work and ground together, and names the missing one',()=>{
  const homes=live('comisa',360,{list:['homes','homes']}),jobs=live('comisa',360,{list:['curing','press']}),bare=live('comisa',360,{shelves:.15,list:['curing','press']})
  assert.ok(jobs.pop>homes.pop*1.5,`${jobs.pop} ${homes.pop}`); assert.ok(bare.pop<jobs.pop*.6)
  assert.equal(pulse(homes),'work'); assert.ok(jobs.houses.length>homes.houses.length)
  assert.ok(jobs.pop<=housing(jobs)&&jobs.pop<=draw(jobs)+1&&reach(jobs)===1)
})
test('works without enough hands make less and report it',()=>{
  const run=pop=>{ const w=fresh(),p=portOf(w,'comisa'); works(w,'comisa',['curing','press','saltpans','warehouse']); p.pop=pop; p.store.salt=60; const c=w.hour; while(w.hour<c+24*6) { p.pop=pop; advance(w,1); w.pending=null } return p }
  const few=run(120),many=run(900),made=p=>p.works.reduce((n,b)=>n+(b.made||0),0)
  assert.ok(staffing(few,'poor')<.5&&staffing(many,'poor')===1&&posts(few)===70)
  assert.ok(made(few)<made(many)*.6,`${made(few)} ${made(many)}`); assert.equal(few.works[1].why,'hands'); assert.equal(many.works[1].why,null)
})
test('traffic over the quay is counted and works report a weekly result',()=>{
  const w=fresh(5),p=portOf(w,'zara'); works(w,'zara',['saltpans'])
  const next=ok(w,{type:'trade',good:'salt',qty:10}); assert.equal(portOf(next,'zara').moved,p.moved+10)
  for(let n=24*21;n>0;) { n-=advance(next,n)||1; next.pending=null }
  const q=portOf(next,'zara'); assert.ok(q.trade>0); assert.ok(Number.isSafeInteger(q.works[0].net)&&q.works[0].net>0)
  assert.deepEqual([0,20,60,200].map(bustle),[0,1,2,3])
})
test('every choice in every scene says what came of it in five languages',()=>{
  const seen=new Set(),check=(w,choice)=>{
    const before=scene(w),n=ok(w,{type:'story',choice}),note=n.notes.findLast(o=>o.kind==='story')
    assert.equal(note.scene,before.id)
    for(const lang of Object.keys(catalog)) assert.ok(speaker(lang)(note.ending?'ending.'+note.ending:'after.'+note.choice).length>12)
    seen.add(note.choice); return n
  }
  const at=(id,stage)=>{ const w=put(fresh(),id); w.story.stage=stage; return w }
  check(at('zara',0),'promise'); check(at('zara',2),'follow'); for(const c of ['ledger','threaten']) check(at('spalato',3),c)
  for(const c of ['rescue','salvage']) { const w=fresh(); w.story.stage=1; flagship(w).port=null; w.pending={kind:'wreck'}; check(w,c) }
  const ready=at('zara',4); flagship(ready).cargo.timber=16; flagship(ready).cargo.iron=4; check(ready,'light'); check(at('ragusa',4),'chart')
  check(at('venice',5),'atlas.take')
  for(const id of SHEET_IDS) for(const [way,ask] of Object.entries(SHEETS[id].ways)) {
    const w=at(SHEETS[id].port,5); w.atlas.stage=1
    if(ask.good) flagship(w).cargo[ask.good]=ask.qty; if(ask.site) w.found[ask.site]={hour:1}; if(ask.mate) w.mates[ask.mate]={since:1}
    check(w,`atlas.${id}.${way}`)
  }
  for(const end of ['publish','senate','burn']) { const w=at('venice',5); w.atlas={stage:1,sheets:Object.fromEntries(SHEET_IDS.map(s=>[s,'coin']))}; check(w,'atlas.'+end) }
  for(const id of MATE_IDS) for(const n of [1,2,3]) for(const way of ['a','b']) {
    const {at:port,[way]:deal}=MATES[id].parts[n-1],w=at(port,5); w.mates={[id]:{since:1}}; w.tales={[id]:'ab'.slice(0,n-1)}
    for(const [g,q] of Object.entries(deal.goods??{})) flagship(w).cargo[g]=q
    check(w,`tale.${id}.${n}${way}`)
  }
  assert.equal(seen.size,8+1+12+3+MATE_IDS.length*6)
})
test('what the captain chose keeps changing the world',()=>{
  const made=light=>{ const w=fresh(),p=portOf(w,'zara'); w.story.light=light; let n=0; for(let d=0;d<120;d++) { p.stock.salt=40; const a=w.flow.made.salt; townDay(w,p); n+=w.flow.made.salt-a; w.hour+=24 } return n }
  assert.ok(made(true)>made(false)*1.15)
  const gap=sold=>{ const w=fresh(),p=portOf(w,'spalato'); w.story.sold=sold; const T=target(p,'glass'); p.stock.glass=T*5; for(let d=0;d<5;d++) townDay(w,p); return p.stock.glass }
  assert.ok(gap(true)<gap(false))
  const dues=(end,from,to)=>{ const w=put(fresh(),from); w.atlas.end=end; return quote(w,flagship(w),to).dues }
  assert.equal(dues('senate','venice','zara'),0); assert.ok(dues('senate','ancona','zara')>0); assert.equal(dues('burn','alexandria','constantinople'),0); assert.ok(dues('publish','venice','zara')>0)
  const w=fresh(); w.atlas={stage:2,end:'publish',sheets:{}}; w.landed.lisbon=1; for(let n=24*8;n>0;) { n-=advance(w,n)||1; w.pending=null } assert.ok(w.reports.you.lisbon)
  const pay=told=>{ const w=fresh(); w.mates={ines:{since:1}}; w.tales=told?{ines:'aba'}:{ines:'ab'}; const c=w.companies.you.cash; advance(w,24); return c-w.companies.you.cash }
  assert.equal(pay(false)-pay(true),2)
})
