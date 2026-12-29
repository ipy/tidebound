// The far waters contract: a round sheet, ice, rivers and shoals.
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance,headway} from '../sim/region/world.mjs'
import {MOUTH,route,TURN,EAST,WEST,wrap,jump,isSea,passageAt,frozen,distance,current,PASSAGE_IDS} from '../sim/region/nav.mjs'
import {PASSAGES,PORT_IDS,HULLS} from '../sim/region/data.mjs'
import {quote,shallow,draught,loadOf,passable} from '../sim/region/core.mjs'
import {project} from '../sim/region/coast.mjs'

const ok=w=>{ assert.ok(!w.error,w.error); return w }
const lead=w=>w.ships.find(s=>s.id===w.you.ship)
const length=(a,b,open=[])=>route(MOUTH[a],MOUTH[b],'direct',false,open)?.length
// A quiet world: nobody hunts and nothing drifts by.
function quiet(port='zara',hull='brigantine') {
  const w=start(7),s=lead(w)
  for(const r of w.ships) if(r.owner==='raider') r.quiet=1e9
  Object.assign(s,{hull,hp:HULLS[hull].hp,crew:HULLS[hull].crew,port,x:MOUTH[port][0],y:MOUTH[port][1],stores:9000})
  w.omen=1e9; w.companies.you.cash=5000
  return w
}
const run=(w,until,limit=6000)=>{ let n=0; while(!until(w)&&n<limit) { if(w.pending) w.pending=null; n+=Math.max(1,advance(w,1)) } assert.ok(until(w),'not reached in '+n+' hours'); return w }

test('the Pacific is crossed without passing Africa, and the sheet has one seam',()=>{
  const {points,length:miles}=route(MOUTH.manila,MOUTH.acapulco)
  assert.ok(points.every(p=>p[0]>=MOUTH.manila[0]-400)&&miles<7000)
  const west=route(MOUTH.lisbon,MOUTH.callao),seams=west.points.filter((p,i)=>i&&jump(p,west.points[i-1]))
  assert.equal(seams.length,1); assert.ok(west.length<10500)
  const [x,y,turn]=wrap(WEST-3,project(-56,0)[1]); assert.deepEqual([Math.round(x),turn],[Math.round(EAST-3),-1]); assert.deepEqual(wrap(x+3,y).slice(2),[1])
  for(const p of [...points,...west.points]) assert.ok(isSea(...p),p.join())
})
test('sailing on around the world is recorded once, and changes nothing else at the seam',()=>{
  const w=quiet('salvador','galleon'),s=lead(w); s.wake={lisbon:0,salvador:0}
  let at=ok(step(w,{type:'sail',to:'callao'})),before=null
  while(!lead(at).port) {
    const old=lead(at),mark=[old.x,old.hp,old.stores,old.heading,at.hour]
    if(at.pending) at.pending=null
    old.hp=HULLS.galleon.hp; old.rig=100
    advance(at,1)
    if(Math.abs(lead(at).x-mark[0])>TURN/2) before={mark,after:lead(at),hour:at.hour}
    assert.ok(at.hour<9000)
  }
  assert.ok(before); assert.equal(before.hour,before.mark[4]+1); assert.equal(lead(at).lap,-1); assert.equal(before.mark[2]-1>=0,true)
  assert.equal(at.rounded,false)
  // The rest of the way home goes on westward.
  const home=lead(at); home.port=null; [home.x,home.y]=[MOUTH.lisbon[0]-30,MOUTH.lisbon[1]]; home.voyage={to:'lisbon',points:[[home.x,home.y],MOUTH.lisbon],i:1,style:'direct'}
  const fame=at.fame; run(at,w=>lead(w).port)
  assert.equal(at.rounded,true); assert.ok(at.fame>=fame+250); assert.equal(at.journal.filter(j=>j.kind==='rounded').length,1)
})
test('rivers and shoals stay shut until their depth is known, then judge each keel',()=>{
  for(const [id,{up}] of [['cairo',{up:'nile'}],['nanjing',{up:'yangtze'}]]) { assert.equal(length('lisbon',id),undefined); assert.ok(length('lisbon',id,[up])>0) }
  const gains={pasman:['zara','spalato'],palk:['calicut','masulipatam'],magellan:['lisbon','callao']}
  for(const [id,[a,b]] of Object.entries(gains)) assert.ok(length(a,b,[id])<length(a,b)*.97,id)
  const w=quiet(),s=lead(w)
  assert.equal(shallow(w,s,'spalato'),null,'nobody warns of a passage nobody has heard of')
  const known=ok(step(w,{type:'buyChart',passage:'pasman'}))
  assert.deepEqual(quote(known,lead(known),'spalato').uses,['pasman'])
  assert.equal(known.companies.you.cash,5000-PASSAGES.pasman.price)
  assert.equal(step(known,{type:'buyChart',passage:'pasman'}).error,'busy')
  assert.equal(step(w,{type:'buyChart',passage:'palk'}).error,'present')
})
test('a deeper load draws a warning with the loads to land, and landing them clears it',()=>{
  const w=ok(step(quiet('zara','marciliana'),{type:'buyChart',passage:'pasman'})),s=lead(w)
  assert.equal(shallow(w,s,'spalato'),null)
  s.cargo.salt=44; w.flow.found.salt+=44
  const warn=shallow(w,s,'spalato')
  assert.equal(warn.id,'pasman'); assert.ok(warn.draught>warn.feet&&warn.land>0&&warn.saves>10)
  s.cargo.salt-=warn.land; assert.equal(shallow(w,s,'spalato'),null); assert.ok(quote(w,s,'spalato').uses.includes('pasman'))
  s.cargo.salt+=1; assert.ok(shallow(w,s,'spalato'),'one load more is too many')
  s.hull='galleon'; w.pilot=true; assert.equal(shallow(w,s,'spalato').land,null,'no unloading helps a keel that deep')
})
test('sounding takes time and fair wind, and the chart can be sold once',()=>{
  const w=quiet(); w.weather={...w.weather,knots:8,until:1e9}
  const busy=ok(step(w,{type:'sound',passage:'pasman'}))
  assert.equal(step(busy,{type:'sound',passage:'pasman'}).error,'input'); assert.equal(step(w,{type:'sound',passage:'palk'}).error,'input')
  run(busy,w=>!w.sounding); assert.deepEqual([busy.charts.pasman.feet,busy.charts.pasman.from],[PASSAGES.pasman.feet,'own'])
  const rough=quiet(); rough.weather={kind:'bora',from:1,knots:40,until:1e9,next:'bora'}; assert.equal(step(rough,{type:'sound',passage:'pasman'}).error,'rough')
  assert.equal(step(busy,{type:'sellChart',passage:'pasman'}).error,'mapmaker')
  const rival=busy.ships.find(s=>s.owner==='marojevic'); Object.assign(rival,{port:'zara',x:MOUTH.zara[0],y:MOUTH.zara[1],hull:'brigantine'})
  const slow=quote(busy,rival,'spalato').length
  Object.assign(lead(busy),{port:'venice'}); const cash=busy.companies.you.cash
  const sold=ok(step(busy,{type:'sellChart',passage:'pasman'}))
  assert.equal(sold.companies.you.cash,cash+PASSAGES.pasman.value); assert.equal(step(sold,{type:'sellChart',passage:'pasman'}).error,'input')
  assert.ok(quote(sold,sold.ships.find(s=>s.id===rival.id),'spalato').length<slow*.85,'the coin pays for a lost lead')
  const bought=ok(step(quiet(),{type:'buyChart',passage:'pasman'})); lead(bought).port='venice'; assert.equal(step(bought,{type:'sellChart',passage:'pasman'}).error,'input')
})
test('sand moves, an old chart puts a ship aground, and the chart then tells the truth',()=>{
  const w=quiet('calicut','marciliana'); w.charts.palk={feet:9.5,hour:0,from:'own',sold:false}; w.depths.palk=6
  const s=lead(w); s.cargo.salt=20; w.flow.found.salt+=20
  assert.ok(passable(w,s).includes('palk'))
  const out=ok(step(w,{type:'sail',to:'masulipatam'})),hp=lead(out).hp
  run(out,w=>w.notes.some(n=>n.kind==='touched'),900)
  assert.ok(lead(out).hp<hp); assert.equal(out.charts.palk.feet,6)
  run(out,w=>lead(w).port==='masulipatam',3000)
  const year=quiet(); year.charts.palk={feet:8.5,hour:0,from:'own'}; const was={...year.depths}
  let moved=0; for(let k=0;k<3;k++) { run(year,w=>w.hour%(365*24)===16*24+1); moved+=was.palk!==year.depths.palk; assert.ok(Math.abs(year.depths.palk-PASSAGES.palk.feet)<=2); assert.equal(year.depths.magellan,was.magellan); if(k<2) advance(year,48),year.hour+=24*360 }
  assert.ok(moved>0); assert.equal(year.charts.palk.feet,8.5)
})
test('the White Sea opens in summer and refuses in January',()=>{
  const at=MOUTH.kholmogory,day=d=>((d-59+365)%365)*24
  assert.equal(frozen(day(15),...at),true); assert.equal(frozen(day(200),...at),false); assert.equal(frozen(day(15),...project(70.5,20)),false)
  const w=quiet('london'); w.hour=day(120); assert.ok(!step(w,{type:'sail',to:'kholmogory'}).error)
  const late=quiet('london'); late.hour=day(312); assert.equal(step(late,{type:'sail',to:'kholmogory'}).error,'iced')
  const shut=quiet('kholmogory'); shut.hour=day(15); assert.equal(step(shut,{type:'sail',to:'london'}).error,'iced')
  // Caught out on the way: the ship turns for open water and arrives somewhere.
  const caught=quiet('london'),s=lead(caught); caught.hour=day(316); const out=project(69.8,38); Object.assign(s,{port:null,x:out[0],y:out[1]}); s.voyage={to:'kholmogory',points:[[s.x,s.y],...route([s.x,s.y],at).points],i:1,style:'direct'}
  run(caught,w=>w.notes.some(n=>n.kind==='ice'),400); assert.notEqual(s.voyage?.to,'kholmogory'); run(caught,w=>lead(w).port,4000); assert.notEqual(lead(caught).port,'kholmogory')
})
test('a river helps a ship down and hinders it up',()=>{
  const [x,y]=PASSAGES.yangtze.line[2],[a,b]=current(x,y),sea=PASSAGES.yangtze.line[0]
  assert.equal(passageAt(x,y),'yangtze'); assert.ok(a*(sea[0]-x)+b*(sea[1]-y)>0)
  const w=ok(step(quiet('quanzhou'),{type:'buyChart',passage:'yangtze'})); const out=ok(step(w,{type:'sail',to:'nanjing'})); run(out,w=>lead(w).port==='nanjing',3000)
  assert.ok(quote(out,lead(out),'quanzhou'))
})
test('a captain without a ship is never set down where no ship can reach',()=>{
  const w=quiet('alexandria'); const s=lead(w); Object.assign(s,{port:null,x:MOUTH.cairo[0],y:MOUTH.cairo[1],hp:0}); s.helm={heading:0,sail:0}; w.ships=w.ships.filter(o=>o.owner!=='you'||o===s)
  advance(w,1); assert.ok(w.you.port&&w.you.port!=='cairo'); assert.ok(!step(w,{type:'passage',to:null}).stack)
})
test('the speed on the deck is the distance made in the hour',()=>{
  let w=ok(step(quiet('lisbon'),{type:'sail',to:'funchal'})); let checked=0
  for(let i=0;i<60&&!lead(w).port;i++) {
    if(i===20) { const s=lead(w); w=ok(step(w,{type:'helm',ship:s.id,heading:s.heading,sail:2})) }
    const {x,y,heading}=lead(w); advance(w,1); w.pending=null
    const s=lead(w); if(s.port||s.helm?.sail===0||Math.abs(s.heading-heading)>.02) continue
    checked++; assert.ok(Math.abs(distance([x,y],[s.x,s.y])-headway(w,s))<.6,`hour ${i}: ${distance([x,y],[s.x,s.y])} against ${headway(w,s)}`)
  }
  assert.ok(checked>20,'hours checked: '+checked)
})
