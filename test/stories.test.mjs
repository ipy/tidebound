// The stage contract: two main stories told in beats, and a middle for the unfinished map. See docs/stories.md.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {start,step,advance} from '../sim/region/world.mjs'
import {scenes,awaiting,TOLD,COPIES} from '../sim/region/story.mjs'
import {SHEET_IDS,PORTS} from '../sim/region/data.mjs'
import {flagship,portOf} from '../sim/region/core.mjs'
import {catalog} from '../ui/text.mjs'
import {STAGES,backdrop} from '../ui/faces.mjs'

const ok=(w,c)=>{ const r=step(w,c); assert.equal(r.error??null,null,JSON.stringify(c)); return r.world??r }
const at=(w,port)=>{ const s=flagship(w); s.port=port; s.voyage=null; s.helm=null; w.landed[port]=1; return w }
const holding=n=>{ const w=start(4); w.omen=1e9; w.rank=3; w.story.stage=5; w.companies.you.cash=1000; w.atlas={stage:1,sheets:Object.fromEntries(SHEET_IDS.slice(0,n).map(id=>[id,'x'])),end:null}; return at(w,'zara') }
const atlas=w=>scenes(w).find(s=>s.book==='atlas')

test('the letter is found after three sheets and the man with clean shoes comes after five',()=>{
  assert.equal(atlas(holding(2)),undefined)
  let w=holding(3); assert.equal(atlas(w).id,'atlas.letter')
  const cash=w.companies.you.cash; w=ok(w,{type:'story',choice:'atlas.tell'}); assert.equal(w.companies.you.cash,cash+TOLD); assert.equal(atlas(w),undefined,'heard once')
  assert.equal(ok(holding(3),{type:'story',choice:'atlas.keep'}).companies.you.cash,1000)
  let p=holding(5); assert.equal(atlas(p).id,'atlas.letter'); p=ok(p,{type:'story',choice:'atlas.keep'}); assert.equal(atlas(p).id,'atlas.priuli')
  p=ok(p,{type:'story',choice:'atlas.sell'}); assert.equal(p.companies.you.cash,1000+COPIES); assert.equal(atlas(p),undefined)
})
test('the last scene remembers both answers, and copies already sold are worth less',()=>{
  const last=(letter,priuli)=>{ const w=at(holding(6),'venice'); Object.assign(w.atlas,{letter,priuli}); return w }
  assert.deepEqual(atlas(last('tell','sell')).recall,['atlas.end.told','atlas.end.sold','atlas.end.last'])
  assert.deepEqual(atlas(last('keep','refuse')).recall,['atlas.end.kept','atlas.end.refused','atlas.end.last'])
  const paid=p=>ok(last('keep',p),{type:'story',choice:'atlas.senate'}).companies.you.cash-1000
  assert.equal(paid('refuse'),9000); assert.equal(paid('sell'),5000)
  assert.ok(COPIES+paid('sell')<paid('refuse'),'selling twice never pays more than selling once')
  const venice=p=>portOf(ok(last('keep',p),{type:'story',choice:'atlas.publish'}),'venice').standing
  assert.ok(venice('sell')<venice('refuse'),'the Senate does not forgive a map it has paid for')
})
test('every scene of both stories has its painting and as many beats in each language',()=>{
  const told=['pilot','wreck','witness','manifest','chandler','lantern','chart','atlas.open','atlas.letter','atlas.priuli','atlas.end','atlas.end.told','atlas.end.kept','atlas.end.sold','atlas.end.refused','atlas.end.last',...SHEET_IDS.map(id=>'atlas.'+id)]
  for(const id of told) { const n=Object.values(catalog).map(c=>{ assert.ok(c['story.'+id],id); return c['story.'+id].split('¶').length }); assert.equal(new Set(n).size,1,id); if(!id.startsWith('atlas.end.')) assert.ok(n[0]>=3&&n[0]<=5&&backdrop(id),id) }
  for(const id of ['savedLight','lostLight','savedChart','lostChart','atlas.publish','atlas.senate','atlas.burn']) assert.ok(backdrop(id),id)
  for(const id of STAGES) assert.ok(existsSync(`ui/scenes/${id}.webp`),id)
})
test('a hired ship that lands where somebody waits says so, once a season',()=>{
  let w=holding(0); w.companies.you.cash=9000; at(w,'venice'); w=ok(w,{type:'buyShip',hull:PORTS.venice.sells[0]}); const ship=w.ships.at(-1).id; w=ok(w,{type:'hire',ship})
  const told=w=>w.notes.filter(n=>n.kind==='asked').length,go=to=>{ w=ok(w,{type:'sail',ship,to}); for(let h=0;h<900&&w.ships.find(s=>s.id===ship).port!==to;h++) { advance(w,1); w.pending=null } assert.equal(w.ships.find(s=>s.id===ship).port,to) }
  w.atlas.sheets=Object.fromEntries(SHEET_IDS.map(id=>[id,'x'])); assert.deepEqual(awaiting(w).includes('venice'),true)
  go('zara'); assert.equal(told(w),0); go('venice'); assert.equal(told(w),1); go('zara'); go('venice'); assert.equal(told(w),1,'not twice in one season')
})
