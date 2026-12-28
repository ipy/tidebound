// A town at work: docs/town-works.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {PORTS,PORT_IDS,GOOD_IDS,BUILDINGS,HOMES,recipeOf} from '../sim/region/data.mjs'
import {portOf,flagship} from '../sim/region/core.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {target,townDay,buyAt,folk,hands,posts,manned,rooms,housing,prospect,rentAt,rentOf,plight,wageOf,demand} from '../sim/region/market.mjs'
import {cell,yields,CELLS,site} from '../sim/region/ground.mjs'

const ok=(w,c)=>{ const n=step(w,c); assert.equal(n.error,undefined,JSON.stringify(c)+' '+n.error); return n }
const fresh=(at='zara')=>{ const w=start(3); w.companies.you.cash=1e5; w.omen=1e9; portOf(w,'comisa').founder='you'; for(const p of w.ports) p.standing=30; const s=flagship(w); s.port=at; [s.x,s.y]=MOUTH[at]; return w }
const add=(p,type,lot,more={})=>{ p.houses=p.houses.filter(i=>i!==lot); const b={type,lot,done:true,left:0,mats:{},spent:BUILDINGS[type].price,why:null,...more}; p.works.push(b); return b }
const feed=(p,share=1)=>{ for(const g of Object.keys(PORTS[p.id].uses)) p.stock[g]=Math.max(p.stock[g],Math.round(target(p,g)*share)) }
const live=(w,p,days,share=1)=>{ for(let d=0;d<days;d++) { feed(p,share); townDay(w,p); w.hour+=24 } }
const run=(w,days,each=()=>{})=>{ for(let d=0;d<days;d++) { each(d); for(let n=24;n>0;) { n-=advance(w,n)||1; w.pending=null; w.battle=null } } }

test('every resident has a calling, and a port that loses people loses them from all three',()=>{
  const w=fresh(); for(const p of w.ports) { const f=folk(p); assert.equal(f.poor+f.middle+f.rich,p.pop); assert.ok(f.poor>f.middle&&f.middle>f.rich,p.id) }
  const p=portOf(w,'zara'); live(w,p,60); p.pop=900; const f=folk(p); assert.equal(f.poor+f.middle+f.rich,900); assert.ok(f.poor>0&&f.middle>0)
})
test('an old port soon runs out of hands, and good pay frees more at a price',()=>{
  const p=portOf(fresh(),'zara'); for(const [i,type] of ['saltpans','curing','press'].entries()) add(p,type,cell(0,[3,4,-3][i]))
  assert.equal(manned(p,p.works[0]),1); add(p,'curing',cell(0,-4)); add(p,'press',cell(1,3)); assert.ok(manned(p,p.works[0])<.8)
  const [before,wage]=[hands(p,'poor'),wageOf(p,'press')]; p.pay=true; assert.ok(hands(p,'poor')>before*1.9&&wageOf(p,'press')>wage); assert.equal(manned(p,p.works[0]),1)
})
test('craftsmen come for homes, goods and skilled work, and laborers learn the trade',()=>{
  const grow=(list,share=1)=>{ const w=fresh(),p=portOf(w,'comisa'); add(p,'steps',cell(1,3)); add(p,'well',cell(1,-3)); for(const [type,r,c,rank] of list) add(p,type,cell(r,c),rank?{rank}:{}); let rose=0; for(let k=0;k<50;k++) { live(w,p,7,share); rose+=p.week?.rose??0 } return {p,f:folk(p),rose} }
  const skilled=grow([['curing',0,3],['weaving',1,-2],['homes',1,-4,1],['homes',2,-3,1]]),plain=grow([['curing',0,3],['curing',0,4],['homes',1,-4],['homes',2,-3]]),bare=grow([['curing',0,3],['weaving',1,-2],['homes',1,-4,1],['homes',2,-3,1]],.15)
  assert.ok(skilled.f.middle>plain.f.middle*1.8,JSON.stringify([skilled.f,plain.f])); assert.ok(bare.f.middle<skilled.f.middle*.7,JSON.stringify([bare.f,skilled.f])); assert.ok(skilled.rose>5)
  for(const {p} of [skilled,plain]) assert.ok(p.pop<=housing(p)*1.01)
})
test('a row of homes is raised in place, keeps its tenants, and pays more on better ground',()=>{
  let w=fresh(); const p=portOf(w,'zara'),b=add(p,'homes',cell(3,6))
  assert.equal(step(w,{type:'improve',port:'zara',lot:b.lot}).error,'dry'); add(p,'well',cell(3,5))
  const before=rooms(p),roofs=housing(p),n=ok(w,{type:'improve',port:'zara',lot:b.lot}),q=portOf(n,'zara'),c=q.works[0]
  assert.equal(w.companies.you.cash-n.companies.you.cash,HOMES[1].price); assert.equal(housing(q),roofs); assert.equal(rentOf(q,c),rentAt(q,0,b.lot))
  assert.equal(step(n,{type:'improve',port:'zara',lot:b.lot}).error,'input')
  run(n,30,()=>{ for(const g of Object.keys(HOMES[1].mats)) q.stock[g]=Math.max(q.stock[g],30) }); assert.ok(c.done&&c.rank===1); assert.ok(rooms(q).middle>before.middle)
  assert.equal(step(n,{type:'improve',port:'zara',lot:b.lot}).error,'shopless'); add(q,'market',cell(3,4)); add(q,'curing',cell(2,6)); assert.equal(step(n,{type:'improve',port:'zara',lot:b.lot}).error,'smoke')
  const foul=rentOf(q,c); q.works=q.works.filter(o=>o.type!=='curing'); assert.ok(rentOf(q,c)>foul*1.2)
  const m=ok(n,{type:'improve',port:'zara',lot:b.lot}),z=portOf(m,'zara'); Object.assign(z.works.find(o=>o.lot===b.lot),{done:true,left:0,mats:{}}); assert.equal(step(m,{type:'improve',port:'zara',lot:b.lot}).error,'highest')
  const full=rentOf(z,z.works.find(o=>o.lot===b.lot)); z.rich=10; assert.ok(rentOf(z,z.works.find(o=>o.lot===b.lot))<full*.2)
})
test('sawmill, foundry and smithy run as one chain, best side by side',()=>{
  const made=lots=>{ const w=fresh('danzig'),p=portOf(w,'danzig'); add(p,'warehouse',cell(0,-2)); for(const [i,type] of ['sawmill','foundry','smithy'].entries()) add(p,type,cell(...lots[i])); run(w,40); return p }
  const near=made([[0,-5],[0,-4],[0,-3]]),far=made([[0,-5],[0,6],[1,-5]]),tools=p=>p.works.find(b=>b.type==='smithy').made
  assert.ok(tools(near)>45,String(tools(near))); assert.ok(tools(near)>tools(far)); assert.equal(site(near,'smithy',cell(1,-3)).gift,'next')
  assert.ok(near.store.iron>=0&&near.works[1].made>0)
})
test('what a work would earn is close to what it earns',()=>{
  for(const [id,type] of [['danzig','smithy'],['zara','press'],['fiume','foundry'],['venice','weaving']]) {
    const w=fresh(id),p=portOf(w,id),lot=[...Array(CELLS).keys()].find(i=>!site(p,type,i).why),hold={...p.stock}
    const told=prospect(p,type,lot),b=add(p,type,lot); let sum=0
    // Whole loads leave the shop, so single weeks jump. Four full ones are compared.
    let weeks=0; run(w,42,d=>{ for(const g of GOOD_IDS) p.stock[g]=hold[g]; if(d>=14&&d%7===0) { sum+=b.net; weeks++ } })
    assert.ok(Math.abs(sum/weeks-told.net)<=Math.max(30,Math.abs(told.net)*.2),`${id} ${type} told ${told.net} made ${sum/weeks}`)
  }
})
test('a forecast counts the materials that can be found',()=>{
  const p=portOf(fresh('venice'),'venice'); p.stock.salt=p.stock.timber=400; const rich=prospect(p,'glassworks'); assert.ok(rich.fed>.9,String(rich.fed))
  for(const lot of [cell(1,3),cell(1,4),cell(1,5)]) add(p,'glassworks',lot); p.stock.salt=2; const poor=prospect(p,'glassworks'); assert.equal(poor.lack,'salt'); assert.ok(poor.fed<.3&&poor.net<rich.net/2)
})
test('merchants set the price of luxuries',()=>{
  const p=portOf(fresh(),'zara'),price=buyAt(p,'cloth'),bread=buyAt(p,'grain'); p.rich=folk(p).rich*2; assert.ok(demand(p,'cloth')>1.7); assert.ok(buyAt(p,'cloth')>price); assert.equal(buyAt(p,'grain'),bread)
})
test('every port permits something to make, weavers use the fibre of their country, and each calling says what it lacks',()=>{
  for(const id of PORT_IDS) assert.ok(PORTS[id].yards.length,id)
  assert.deepEqual(recipeOf('calicut','weaving')[2],{cotton:.8}); assert.deepEqual(recipeOf('venice','weaving')[2],{wool:.8})
  const w=fresh(),p=portOf(w,'comisa'); add(p,'curing',cell(0,3)); add(p,'press',cell(0,4)); add(p,'curing',cell(0,-3)); p.houses=p.houses.slice(0,1); p.steps=[]; live(w,p,200)
  assert.ok(['homes','grow'].includes(plight(p,'poor'))); p.supply=.1; assert.equal(plight(p,'poor'),'fall')
})
test('good pay is asked only where there are works',()=>{
  const w=fresh(); assert.equal(step(w,{type:'pay',port:'zara',good:true}).error,'present'); add(portOf(w,'zara'),'saltpans',cell(0,3)); assert.equal(portOf(ok(w,{type:'pay',port:'zara',good:true}),'zara').pay,true); assert.equal(step(w,{type:'pay',port:'zara',good:1}).error,'input')
  assert.equal(yields(portOf(w,'zara'),'saltpans',cell(0,-2))>0,true); assert.equal(posts(portOf(w,'zara'),'middle'),0)
})
