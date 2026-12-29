import test from 'node:test'
import assert from 'node:assert/strict'
import {read} from '../ui/audio.mjs'
import {HARBORS,SCORES,players,tuneOf} from '../ui/scores.mjs'
import {CULTURES} from '../sim/region/data.mjs'

const CORE=['lute','bow','drum'],UNPITCHED=['drum','frame','shake','snare']
test('every bar of every part is exactly full and in its mode',()=>{
  for(const [id,s] of Object.entries(SCORES)) for(const [voice,level,ring,line,passes] of s.parts) {
    const bars=line.split('|')
    assert.equal(s.bars%bars.length,0,`${id} ${voice} has ${bars.length} bars`)
    assert.ok(level>0&&level<.5&&ring>0,`${id} ${voice}`); assert.match(passes??'1',/^[01]*1[01]*$/)
    bars.forEach((bar,i)=>{
      const words=bar.trim().split(/\s+/),sum=words.reduce((n,w)=>n+Number(w.split(':')[1]??1),0)
      assert.ok(Math.abs(sum-s.beats)<1e-9,`${id} ${voice} bar ${i+1} holds ${sum} of ${s.beats} beats: ${bar}`)
    })
    for(const [i,bar] of read(line,s.bars).entries()) for(const [,notes] of bar) for(const n of notes) {
      assert.ok(Number.isFinite(n),`${id} ${voice} bar ${i+1}`)
      if(!UNPITCHED.includes(voice)) assert.ok(s.mode.some(m=>Math.abs(((n-m)%12+12)%12)<1e-6||Math.abs(((n-m)%12+12)%12-12)<1e-6),`${id} ${voice} bar ${i+1}: ${n} is outside the mode`)
    }
  }
})
test('every part has a player and every country a harbor tune and a feast',()=>{
  const known=[...CORE,...Object.keys(players({},null))]
  for(const [id,s] of Object.entries(SCORES)) for(const [voice] of s.parts) assert.ok(known.includes(voice),`${id} asks for ${voice}`)
  for(const c of Object.keys(CULTURES)) { assert.ok(HARBORS[c],c); assert.ok(tuneOf(c)==='latin'||SCORES[tuneOf(c)],c); assert.ok(SCORES[tuneOf('feast:'+c)],c) }
  for(const id of ['passage','storm','danger','battle','landing','night','tale']) assert.ok(SCORES[tuneOf(id)],id)
})
test('no tune is silent in any of its passes',()=>{
  for(const [id,s] of Object.entries(SCORES)) for(let pass=0;pass<4;pass++) assert.ok(s.parts.some(p=>!p[4]||p[4][pass%p[4].length]==='1'),`${id} ${pass}`)
})
