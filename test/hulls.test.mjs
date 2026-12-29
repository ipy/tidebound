// The ships of every coast. Contract: docs/peoples-and-shores.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,advance} from '../sim/region/world.mjs'
import {HULLS,HULL_IDS,RIGS,PORTS,PORT_IDS,COMPANIES,FLEETS,CULTURES} from '../sim/region/data.mjs'
import {MOUTH,polar,capacity} from '../sim/region/nav.mjs'
import {quote,flagship,loadOf} from '../sim/region/core.mjs'
import {createBattle,resolve} from '../sim/region/battle.mjs'

const deg=d=>d*Math.PI/180,sellers=hull=>PORT_IDS.filter(id=>PORTS[id].sells.includes(hull))

test('every hull is sold on its own coast, loads, sails and arrives',()=>{
  for(const hull of HULL_IDS) {
    const at=sellers(hull).find(id=>!PORTS[id].up); assert.ok(at,hull+' is sold nowhere')
    let w=start(4); const old=flagship(w); old.port=at; [old.x,old.y]=MOUTH[at]; w.companies.you.cash=20000; w.story.stage=5; w.atlas.stage=2; w.omen=1e9; for(const s of w.ships) if(s.owner==='raider') s.quiet=1e9
    w.hour=24*110
    if(HULLS[hull].from) { assert.equal(step(w,{type:'buyShip',hull}).error,'later'); w.hour+=24*366*(HULLS[hull].from-1550) }
    w=step(w,{type:'buyShip',hull}); assert.equal(w.error,undefined,hull)
    const id=w.ships.findLast(s=>s.owner==='you').id; w=step(w,{type:'board',ship:id}); assert.equal(w.error,undefined)
    const s=flagship(w); assert.equal(s.hull,hull); s.crew=HULLS[hull].crew; s.stores=9000; s.cargo.salt=capacity(s); s.basis.salt=9; assert.equal(loadOf(s),HULLS[hull].cap)
    const to=PORT_IDS.filter(p=>p!==at&&PORTS[p].sea===PORTS[at].sea).map(p=>[p,quote(w,s,p)]).filter(([,q])=>q&&!q.iced).sort((a,b)=>a[1].hours-b[1].hours)[0]
    assert.ok(to,hull+' has nowhere to go'); w=step(w,{type:'sail',to:to[0]}); assert.equal(w.error,undefined,hull)
    for(let h=0;h<to[1].high*1.5+48&&flagship(w).port!==to[0];h+=6) { w.pending=null; advance(w,6) }
    assert.equal(flagship(w).port,to[0],`${hull} from ${at} to ${to[0]}`)
  }
})
test('every hull can be fought with and against, to an end',()=>{
  const ship=(id,hull)=>({id,name:id,hull,refit:[],hp:HULLS[hull].hp,rig:100,crew:HULLS[hull].crew})
  for(const hull of HULL_IDS) for(const goal of ['fight','evade']) for(let seed=1;seed<4;seed++) {
    const b=resolve(createBattle([{ship:ship('a',hull),side:0,goal},{ship:ship('b','fusta'),side:1,goal:'seize'}],{from:seed,knots:12},seed))
    assert.ok(['won','lost','parted','dusk'].includes(b.over),hull)
  }
})
test('rigs rank one way close to the wind and the other way before it',()=>{
  for(const [rig,curve] of Object.entries(RIGS)) { assert.equal(curve[0][0],0); assert.equal(curve.at(-1)[0],180); assert.equal(Math.max(...curve.map(p=>p[1])),1,rig) }
  const order=angle=>Object.keys(RIGS).sort((a,b)=>polar(deg(angle),b)-polar(deg(angle),a))
  const close=order(50),run=order(180)
  assert.equal(close[0],'lateen'); assert.equal(run.at(-1),'lateen'); assert.ok(['mat','square'].includes(run[0])); assert.ok(['mat','square'].includes(close.at(-1)))
})
test('no hull is simply worse than another of its coast',()=>{
  const good=h=>[h.cap,h.speed,h.hp,h.guns,h.days,h.turn,h.ice??0,h.oars?1:0,-h.price,-h.wage,-h.draught[0],-(h.ground??1),-(h.storm??1)]
  for(const a of HULL_IDS) for(const b of HULL_IDS) if(a!==b) assert.ok(good(HULLS[a]).some((v,i)=>v>good(HULLS[b])[i]),`${a} is never better than ${b}`)
})
test('houses and rulers sail hulls that exist, from ports that sell some of their kind',()=>{
  for(const c of Object.values(COMPANIES)) for(const h of c.ships??[]) assert.ok(HULLS[h],h)
  for(const id of Object.keys(CULTURES)) for(const list of Object.values(FLEETS[id])) for(const h of list) assert.ok(HULLS[h],id+' '+h)
  for(const id of PORT_IDS) for(const h of PORTS[id].sells) assert.ok(HULLS[h],id+' '+h)
})
test('soldiers hold the rail beside a thin crew, and fall beside it',()=>{
  const ship=(id,hull)=>({id,name:id,hull,refit:[],hp:HULLS[hull].hp,rig:100,crew:HULLS[hull].crew})
  const fight=troops=>{ let won=0,lost=0; for(let seed=1;seed<=20;seed++) {
    const b=resolve(createBattle([{ship:{...ship('a','brigantine'),crew:8,troops},side:0,goal:'fight'},{ship:{...ship('b','fusta'),crew:24},side:1,goal:'seize'}],{from:seed,knots:12},seed)),me=b.ships[0]
    won+=me.state!=='struck'&&me.state!=='sunk'; lost+=troops-me.troops; assert.ok(me.troops>=0&&me.troops<=troops&&me.crew>=0)
  } return {won,lost} }
  const bare=fight(0),held=fight(40); assert.ok(held.won>=bare.won+5); assert.ok(held.lost>0)
})
