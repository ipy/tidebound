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
