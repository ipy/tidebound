import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog as region,malformed} from '../ui/text.mjs'
import {PORTS,SEAS,RAIDER_WATERS,TREKS,MATE_IDS,SHEETS,GOOD_IDS,PORT_IDS,BUILDINGS,HULLS,SITES,RIVALS,MATES,HOUSES,HOUSE_ENDS} from '../sim/region/data.mjs'
test('regional catalogs are complete with matching parameters',()=>{
  assert.deepEqual(malformed,[])
  const keys=Object.keys(region.en)
  assert.equal(new Set(keys).size,keys.length)
  for(const [lang,entries] of Object.entries(region)) for(const key of keys) {
    assert.ok(entries[key]?.trim(),lang+' '+key)
    const slots=text=>[...text.matchAll(/\{\w+\}/g)].map(m=>m[0]).sort()
    assert.deepEqual(slots(entries[key]),slots(region.en[key]),lang+' '+key)
  }
  for(const key of [...GOOD_IDS.map(g=>'good.'+g),...PORT_IDS.map(p=>'about.'+p),...PORT_IDS.map(p=>'port.'+p),...Object.keys(BUILDINGS).flatMap(b=>['work.'+b,'workNote.'+b]),
    ...Object.keys(HULLS).map(h=>'hull.'+h),...Object.keys(SITES).map(s=>'site.'+s),...SEAS.map(s=>'sea.'+s),...PORT_IDS.flatMap(p=>['flag.'+PORTS[p].flag,'realm.'+PORTS[p].flag]),...RAIDER_WATERS.map(r=>'raider.'+r.id),...Object.keys(TREKS).flatMap(s=>['site.'+s,'trek.'+s]),
    ...MATE_IDS.flatMap(m=>['mate.'+m,'pitch.'+m,'skill.'+MATES[m].role,...[1,2,3].flatMap(n=>[`story.tale.${m}.${n}`,...['a','b'].flatMap(x=>[`do.tale.${m}.${n}${x}`,`after.tale.${m}.${n}${x}`])]),`story.tale.${m}.ra`,`story.tale.${m}.rb`]),...Object.entries(SHEETS).flatMap(([s,{ways}])=>['story.atlas.'+s,...Object.keys(ways).map(v=>`do.atlas.${s}.${v}`)]),
    ...RIVALS.flatMap(r=>[...['company.','head.','greet.','warm.','cold.','goal.house.'].map(x=>x+r),...['open','there','back',...Object.keys(HOUSES[r].ways).map(x=>'back.'+x)].map(x=>`story.house.${r}.${x}`),...['take',...Object.keys(HOUSES[r].ways),...HOUSE_ENDS].flatMap(x=>[`do.house.${r}.${x}`,`after.house.${r}.${x}`])])]) assert.ok(region.en[key],key)
})
// Whatever the rules can say, a player can read in every language.
import {readFileSync,readdirSync} from 'node:fs'
import {NEWS} from '../ui/panels.mjs'
test('every refusal and every piece of news has words',()=>{
  const said=readdirSync('sim/region').map(f=>readFileSync('sim/region/'+f,'utf8')).join('\n')
  const quiet=new Set(['input','pending','landfall','met','fate','story','raid','rank','found','legend','ending','begin','bought','charter','sunk'])
  const missing=[]
  for(const [,kind] of said.matchAll(/\bnote\(w,'(\w+)'/g)) if(!quiet.has(kind)&&!region.en['note.'+kind]) missing.push('note.'+kind)
  for(const [,kind] of said.matchAll(/chronicle\(w,'(\w+)'/g)) if(!quiet.has(kind)&&!region.en['note.'+kind]&&!region.en['j.'+kind]) missing.push('j.'+kind)
  assert.deepEqual([...new Set(missing)],[])
  for(const kind of ['war','cordon','siege','breach','stormed','settled','lostPort','transferred']) assert.ok(NEWS[kind],kind)
})
