import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LETTERS,keyName,nearest} from '../ui/keys.mjs'
import {catalog} from '../ui/text.mjs'

test('one key has one name on every keyboard',()=>{
  const cases=[
    [{key:'m',code:'KeyM'},'M'],[{key:'M',code:'KeyM',shiftKey:true},'M'],
    // French: the letters move, the digits need Shift, and the minus sign lies on the 6.
    [{key:'a',code:'KeyQ'},'A'],[{key:'&',code:'Digit1'},'1'],[{key:'1',code:'Digit1',shiftKey:true},'1'],[{key:'-',code:'Digit6'},'-'],[{key:'?',code:'KeyM',shiftKey:true},'?'],[{key:'_',code:'Digit8'},'8'],
    // Russian and Greek letters, and an input method that holds the key back.
    [{key:'ь',code:'KeyM'},'M'],[{key:'μ',code:'KeyM'},'M'],[{key:'Process',code:'KeyT'},'T'],[{key:'Process',code:'Digit2'},'2'],[{key:'Process',code:'ArrowUp'},'ArrowUp'],[{key:'Process',code:'Slash',shiftKey:true},'?'],
    [{key:'!',code:'Digit1',shiftKey:true},''],[{key:'=',code:'Equal'},'+'],[{key:'+',code:'NumpadAdd'},'+'],[{key:'3',code:'Numpad3'},'3'],[{key:' ',code:'Space'},'Space'],[{key:'/',code:'Slash'},''],[{key:'F5',code:'F5'},'F5'],[{key:'Tab',code:'Tab'},'Tab']
  ]
  for(const [event,name] of cases) assert.equal(keyName(event),name,JSON.stringify(event))
})
test('arrows go to the button a player would expect',()=>{
  const box=(left,top,width=40,height=20)=>({left,top,right:left+width,bottom:top+height})
  const grid=[box(0,0),box(50,0),box(0,30),box(50,30),box(0,200,90)]
  assert.equal(nearest(grid[0],grid,[1,0]),1); assert.equal(nearest(grid[0],grid,[0,1]),2); assert.equal(nearest(grid[3],grid,[0,-1]),1)
  assert.equal(nearest(grid[3],grid,[0,1]),4); assert.equal(nearest(grid[1],grid,[1,0]),-1); assert.equal(nearest(grid[4],grid,[0,1]),-1)
})
test('letters press buttons that exist and have a line of help',()=>{
  const markup=['panels','settle'].map(f=>readFileSync(`ui/${f}.mjs`,'utf8')).join('\n')
  // Buttons whose names are put together from parts.
  const made={'#tab-':/id="tab-\$\{id\}"/,'#goal1':/id="goal\$\{i/,'#goal':/id="goal\$\{i/,'#b-aim-':/'b-aim-'\+id/,'#signal-':/id="signal-\$\{goal\}"/,'#do-mark':/key:'mark'/,'#do-sail':/key:'sail'/,'#do-stay':/key:'stay'/,'#do-dock':/type:'dock'/,'#do-prospect':/type:'prospect'/,'#do-invest':/type:'invest'/,'[id^=do-hail-]':/type:'hail',ship/,'[id^=do-attack-]':/type:'attack',ship/}
  for(const set of Object.values(LETTERS)) for(const [key,[pick,line]] of Object.entries(set)) {
    for(const lang of Object.keys(catalog)) assert.ok(catalog[lang][line],`${lang} ${line}`)
    for(const one of pick.split(',')) {
      const part=Object.keys(made).find(p=>one===p||p.endsWith('-')&&one.startsWith(p)),id=one.slice(1)
      assert.ok(part?made[part].test(markup):markup.includes(`'${id}'`)||markup.includes(`id="${id}"`),`${key} looks for ${one}`)
    }
  }
  for(const group of ['desk','fight','field']) for(const key of Object.keys(LETTERS.view)) assert.ok(!(key in LETTERS[group]),`${key} has two meanings in ${group}`)
  for(const set of Object.values(LETTERS)) assert.ok(!('N' in set))
})
