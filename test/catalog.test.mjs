import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../ui/catalog.mjs'
test('five complete player catalogs',()=>{
  assert.deepEqual(Object.keys(catalog).sort(),['en','es','ja','zh-Hans','zh-Hant'])
  for (const entries of Object.values(catalog)) {
    assert.deepEqual(Object.keys(entries),Object.keys(catalog.en))
    for (const text of Object.values(entries)) assert.ok(text?.trim())
  }
})

import {catalog as region,malformed} from '../ui/text.mjs'
import {PORTS,SEAS,RAIDER_WATERS,TREKS,MATE_IDS,SHEETS,GOOD_IDS,PORT_IDS,BUILDINGS,HULLS,SITES,RIVALS} from '../sim/region/data.mjs'
test('regional catalogs are complete with matching parameters',()=>{
  assert.deepEqual(malformed,[])
  const keys=Object.keys(region.en)
  assert.equal(new Set(keys).size,keys.length)
  for(const [lang,entries] of Object.entries(region)) for(const key of keys) {
    assert.ok(entries[key]?.trim(),lang+' '+key)
    const slots=text=>[...text.matchAll(/\{\w+\}/g)].map(m=>m[0]).sort()
    assert.deepEqual(slots(entries[key]),slots(region.en[key]),lang+' '+key)
  }
  for(const key of [...GOOD_IDS.map(g=>'good.'+g),...PORT_IDS.map(p=>'port.'+p),...Object.keys(BUILDINGS).flatMap(b=>['work.'+b,'workNote.'+b]),
    ...Object.keys(HULLS).map(h=>'hull.'+h),...Object.keys(SITES).map(s=>'site.'+s),...SEAS.map(s=>'sea.'+s),...PORT_IDS.map(p=>'flag.'+PORTS[p].flag),...RAIDER_WATERS.map(r=>'raider.'+r.id),...Object.keys(TREKS).flatMap(s=>['site.'+s,'trek.'+s]),
    ...MATE_IDS.flatMap(m=>['mate.'+m,'pitch.'+m,'skill.'+m,'story.tale.'+m]),...Object.entries(SHEETS).flatMap(([s,{ways}])=>['story.atlas.'+s,...Object.keys(ways).map(v=>`do.atlas.${s}.${v}`)]),
    ...RIVALS.flatMap(r=>['company.'+r,'head.'+r,'greet.'+r])]) assert.ok(region.en[key],key)
})
