// Plays the built game in Chromium. Needs Playwright on the machine and dist served at BASE.
// Run one part by name (node scripts/playtest.mjs voyage) or all of them in parallel.
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {createHost} from '../server/host.mjs'
import {sit} from '../sim/region/seats.mjs'
import {newShip} from '../sim/region/core.mjs'
import {DAY_PORTS,dayHour} from '../sim/region/days.mjs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
const require=createRequire(import.meta.url)
const load=()=>{ try { return require('playwright') } catch { return require(execSync('npm root -g').toString().trim()+'/playwright') } }
const {chromium}=load()
const BASE=process.env.BASE||'http://127.0.0.1:4173/'
const LANGS=['zh-Hans','zh-Hant','en','ja','es']

const edit=(page,body)=>page.evaluate(`(()=>{ const w=structuredClone(tidebound.world); (${body})(w); tidebound.world=w })()`)
const world=(page,expression)=>page.evaluate(`(w=>${expression})(tidebound.world)`)
const until=(page,expression,ms=25000)=>page.waitForFunction(`(w=>${expression})(tidebound.world)`,null,{timeout:ms,polling:100})
// Hears a story scene to its last line, answers it and reads what came of it.
async function hear(page) { while(await page.locator('#story-next').count()) await page.click('#story-next') }
async function choose(page,choice) {
  await page.waitForSelector(`#story-next,#do-story-${choice}`); await hear(page)
  await page.click('#do-story-'+choice)
  await page.waitForSelector('#story-next,#card-close'); await hear(page); await page.click('#card-close')
}
async function begin(page,first) {
  await page.goto(BASE+'?debug')
  if(first) await page.click(first)
  // Software rendering prepares the whole scene here, which takes longest with two parts at once.
  await page.click('#begin',{timeout:90000})
  await choose(page,'promise')
}
// What a captain without a mouse has: keys, and the arrows or Tab until a button has the focus.
function hands(page) {
  const key=k=>page.keyboard.press(k),ui=name=>page.evaluate(n=>tidebound.ui[n],name),focused=()=>page.evaluate(()=>document.activeElement?.id??'')
  const reach=async (id,ways=['ArrowDown','ArrowRight'],most=60)=>{ for(let n=0;n<most;n++) { if(await focused()===id) return; await key(ways[n%ways.length]) } assert.fail(`cannot reach ${id}, stopped at ${await focused()}`) }
  return {key,ui,focused,reach}
}
const calm=page=>edit(page,`w=>{ for(const s of w.ships) if(s.owner==='raider') s.quiet=1e9; w.omen=1e9; w.rank=7; w.kept=${JSON.stringify(Object.fromEntries(DAY_PORTS.map(id=>[id,'a'])))} }`)

const parts={
  async voyage(page) {
    await begin(page); await calm(page)
    const cash=await world(page,'w.companies.you.cash')
    await page.click('#tab-market'); await page.click('#set-lot-20'); await page.click('#speed-0'); await page.click('#buy-fish')
    assert.equal(await world(page,'w.ships.find(s=>s.id===w.you.ship).cargo.fish'),20)
    await edit(page,'w=>{ w.ships.find(s=>s.id===w.you.ship).free=w.hour+90 }')
    await page.click('#tab-chart'); await page.click('#do-sail')
    // Cargo is still being worked, so the order waits and can be read above the rail.
    await page.waitForSelector('#do-stay'); await page.click('#speed-3')
    // A squall or a stranger may stop the ship on the way, and waits for an answer.
    for(let n=0;n<6;n++) {
      await until(page,"w.pending||w.ships.find(s=>s.id===w.you.ship).port==='ancona'",60000)
      if(await world(page,"w.ships.find(s=>s.id===w.you.ship).port==='ancona'")) break
      while(await page.locator('#card button:enabled').count()) await page.locator('#card button:enabled').first().click()
      await page.click('#speed-3')
    }
    assert.equal(await world(page,'w.ships.find(s=>s.id===w.you.ship).port'),'ancona')
    await page.click('#tab-market'); await page.click('#sell-fish')
    const after=await world(page,'w.companies.you.cash')
    assert.ok(after>cash,`profit expected, had ${cash}, now ${after}`)
    return `fish to Ancona, ${cash} to ${after} ducats`
  },
  async helm(page) {
    await begin(page); await calm(page)
    await page.click('#tab-chart'); await page.click('#do-sail')
    await until(page,'!w.ships.find(s=>s.id===w.you.ship).port')
    await page.click('#speed-0')
    await page.click('#turn-starboard')
    const h=await world(page,'w.ships.find(s=>s.id===w.you.ship).helm.heading')
    await page.click('#turn-starboard')
    assert.ok(Math.cos(await world(page,'w.ships.find(s=>s.id===w.you.ship).helm.heading')-h-Math.PI/12)>1-1e-9)
    await page.click('#canvas-1')
    assert.equal(await world(page,'w.ships.find(s=>s.id===w.you.ship).helm.sail'),1)
    // Open water west of the islands accepts a waypoint from the scene itself.
    await edit(page,'w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.x-=22; s.helm=null; s.voyage=null }')
    await page.mouse.click(250,300)
    await page.click('#do-mark')
    assert.ok(await world(page,'w.ships.find(s=>s.id===w.you.ship).voyage.points.length>1'))
    // Setting the course starts time by itself. Touching the pace here could restart it after a quick arrival.
    await until(page,"w.notes.some(n=>n.kind==='waypoint')")
    assert.equal(await page.evaluate(()=>tidebound.ui.speed),0,'time pauses at a waypoint')
    return 'steered, reefed, followed a clicked waypoint'
  },
  async battle(page) {
    await begin(page); await page.click('#tab-chart'); await page.click('#do-sail')
    await until(page,'!w.ships.find(s=>s.id===w.you.ship).port')
    await edit(page,"w=>{ const me=w.ships.find(s=>s.id===w.you.ship); Object.assign(me,{hull:'galleon',hp:230,crew:92}); const r=w.ships.find(s=>s.owner==='raider'); Object.assign(r,{x:me.x+.4,y:me.y+.4,port:null,quiet:0,prey:me.id}); w.pending={kind:'raid',foes:[r.id]} }")
    await page.click('#raid-fight')
    await page.click('#speed-0'); await page.click('#b-aim-crew'); await page.click('#b-sail1')
    assert.equal(await page.getAttribute('#mate','aria-pressed'),'false')
    await page.mouse.click(500,300)
    await page.click('#mate'); await page.click('#speed-3')
    await page.click('#settle',{timeout:40000})
    assert.equal(await world(page,'w.battle===null&&w.pending===null'),true)
    assert.equal(await world(page,"w.journal.filter(e=>e.kind==='battle').length"),1)
    return 'took the helm in action, handed over, settled once'
  },
  async works(page) {
    await begin(page); await calm(page)
    await edit(page,'w=>{ w.companies.you.cash=9000; for(const p of w.ports) p.standing=20 }')
    await page.click('#tab-works'); await page.click('#set-desk-build'); await page.click('#set-work-berth'); await page.keyboard.press('ArrowRight'); await page.click('#do-build-zara-berth')
    await page.click('#tab-fleet'); await page.click('#do-buyShip-brigantine')
    const id=await world(page,'w.ships.at(-1).id')
    await page.click('#set-ship-'+id); await page.click('#do-hire-'+id); await page.click(`#stop-${id}-zara`); await page.click(`#stop-${id}-ancona`)
    await page.fill('#reserve-'+id,'500'); await page.keyboard.press('Tab')
    await page.click('#do-order-'+id)
    assert.deepEqual(await world(page,`w.ships.find(s=>s.id==='${id}').order.stops`),['zara','ancona'])
    assert.equal(await world(page,`w.ships.find(s=>s.id==='${id}').order.reserve`),500)
    await page.click('#speed-3')
    await until(page,"w.ports.find(p=>p.id==='zara').berths.length===2&&w.ledger.length>=1",45000)
    return `berth built and ${await world(page,'w.ledger.length')} delegated voyage(s) booked`
  },
  async town(page) {
    // Zara on bare shelves and Zara well supplied, a year each, read from the panel and the painted harbor.
    await begin(page); await calm(page); await page.click('#speed-0')
    const year=async(shelves)=>{
      await page.evaluate(share=>{ const w=structuredClone(tidebound.world),p=w.ports.find(p=>p.id==='zara'); p.pop=7200*share; p.houses=share>1?p.houses:p.houses.filter((_,i)=>i%5); p.ease={poor:share>1?1:.4,middle:share>1?1:.4,rich:share>1?1:.4}; p.trade=share>1?150:4; tidebound.world=w },shelves)
      await page.waitForTimeout(900)
      if(process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/town-${shelves}.png`})
      await page.click('#tab-works'); const said=await page.textContent('.pulse'); await page.click('#tab-works')
      return said
    }
    const bare=await year(.75),full=await year(1.29)
    assert.match(bare,/leaving/); assert.match(full,/roof|Growing|ground/); assert.notEqual(bare,full)
    return `"${bare}" then "${full}"`
  },
  async ground(page) {
    // Lays out a harbor on the harbor itself by pointer and by arrow keys, then by the plan on a phone.
    await begin(page); await calm(page); await page.click('#speed-0'); await page.setViewportSize({width:1100,height:680})
    await edit(page,"w=>{ w.companies.you.cash=40000; for(const p of w.ports) p.standing=25; for(const g of ['timber','iron','pitch']) w.ports.find(p=>p.id==='zara').stock[g]=300 }")
    const works="w.ports.find(p=>p.id==='zara').works",ui=key=>page.evaluate(k=>tidebound.ui[k],key),shot=async n=>{ if(process.env.SHOTS) { await page.waitForTimeout(600); await page.screenshot({path:`${process.env.SHOTS}/ground-${n}.png`}) } }
    await page.click('#tab-works'); await page.click('#set-desk-build'); await page.click('#set-work-warehouse')
    assert.equal(await page.locator('.plots').count(),0,'the harbor is the only plan on a wide window')
    // Move over the scene until some ground answers, then set the building down there.
    let over=null,at
    for(at of [[300,300],[260,280],[220,300],[340,320],[160,250],[400,200]]) { await page.mouse.move(...at); await page.waitForTimeout(300); over=await ui('hover'); if(over!==null) break }
    assert.ok(Number.isInteger(over),'ground answers the pointer'); assert.ok(await page.locator('.about .facts li').count()>0,'with a forecast'); assert.equal(await ui('plot'),null)
    await page.mouse.click(...at); await page.waitForTimeout(300); assert.equal(await ui('plot'),String(over)); await shot('forecast')
    const told=Number((await page.textContent('#do-build-zara-warehouse')).match(/\d+/)[0]),cash=await world(page,'w.companies.you.cash')
    await page.click('#do-build-zara-warehouse')
    assert.equal(cash-await world(page,'w.companies.you.cash'),told); assert.equal(await world(page,works+'[0].lot'),over)
    // Arrow keys and Enter alone.
    await page.click('#set-work-warehouse'); await page.click('#set-work-saltpans'); await page.mouse.move(550,20)
    await page.keyboard.press('ArrowLeft'); const best=await ui('plot'); await page.keyboard.press('ArrowLeft'); assert.notEqual(await ui('plot'),best)
    await page.keyboard.press('Enter'); assert.equal(await world(page,works+'.length'),2)
    await page.keyboard.press('Escape'); assert.deepEqual([await ui('panel'),await ui('work')],['works',null])
    // The same choice on a phone, from the plan under the harbor.
    await page.setViewportSize({width:390,height:800}); await page.click('#set-desk-build'); await page.click('#set-work-well'); await page.click('.plots .m4 >> nth=0'); await shot('phone')
    const box=await page.evaluate(()=>{ const p=document.querySelector('.plots').getBoundingClientRect(),c=[...document.querySelectorAll('.plots>:is(button,i)')].map(e=>e.getBoundingClientRect()); return [c[0].left-p.left,p.right-c[12].right,new Set(c.map(r=>Math.round(r.width))).size] })
    assert.ok(Math.abs(box[0]-box[1])<1&&box[2]<=2,`plots sit evenly in their frame ${box}`)
    await page.click('#do-build-zara-well'); assert.equal(await world(page,works+'.length'),3)
    await page.keyboard.press('Escape'); await page.click('#close'); await page.setViewportSize({width:760,height:600})
    await edit(page,"w=>{ for(const b of w.ports.find(p=>p.id==='zara').works) b.left=1 }"); await page.click('#speed-3'); await until(page,works+'.every(b=>b.done)',40000); await page.click('#speed-0')
    await page.click('#tab-works'); await page.click('#set-desk-works'); await page.click('#set-plot-'+over); await page.click('#rule-salt-sell'); await page.click('#keep-more-salt')
    assert.equal(await world(page,"w.ports.find(p=>p.id==='zara').terms.salt.keep"),10)
    return `warehouse on ground ${over} for ${told}, salt pans by arrow keys, a well from the phone plan`
  },
  async saves(page,context) {
    await begin(page); await calm(page)
    await page.click('#tab-market'); await page.click('#buy-salt'); await page.click('#speed-0')
    await page.evaluate(()=>tidebound.save())
    const before=await world(page,'JSON.stringify([w.hour,w.companies.you.cash,w.serial])')
    const other=await context.newPage()
    await other.goto(BASE+'?debug')
    // Software drawing serves both tabs in turn, so the second can wait half a minute for its first picture.
    await other.waitForFunction(()=>window.tidebound,null,{timeout:120000})
    assert.equal(await other.evaluate(()=>tidebound.ui.readonly),true,'second tab must not write')
    await other.close()
    await page.reload(); await page.waitForFunction(()=>window.tidebound)
    assert.equal(await world(page,'JSON.stringify([w.hour,w.companies.you.cash,w.serial])'),before)
    // Damage the current record. The previous one must come back.
    await page.evaluate(()=>new Promise((ok,no)=>{ const r=indexedDB.open('tidebound',1); r.onsuccess=()=>{ const tx=r.result.transaction('saves','readwrite'),s=tx.objectStore('saves'); const g=s.get('current'); g.onsuccess=()=>{ s.put(g.result,'previous'); s.put({...g.result,sum:'bad'},'current') }; tx.oncomplete=ok; tx.onerror=no } }))
    await page.reload(); await page.waitForFunction(()=>window.tidebound)
    assert.equal(await world(page,'w.hour'),JSON.parse(before)[0])
    await page.click('#resume')
    // Twelve hours away under the guarded default.
    await page.click('#speed-1'); await page.evaluate(()=>tidebound.save())
    // The game saves as it closes, so the record is dated back from another page once it has gone.
    const page2=await context.newPage(); await page.close(); await page2.goto(BASE+'harbor.svg')
    await page2.evaluate(()=>new Promise(ok=>{ const r=indexedDB.open('tidebound',1); r.onsuccess=()=>{ const tx=r.result.transaction('saves','readwrite'),s=tx.objectStore('saves'); const g=s.get('current'); g.onsuccess=()=>s.put({...g.result,at:Date.now()-12*60000},'current'); tx.oncomplete=ok } }))
    await page2.goto(BASE+'?debug'); await page2.click('#resume'); await page2.waitForSelector('#card-close')
    const hour=await page2.evaluate(()=>tidebound.world.hour)
    assert.ok(hour>=JSON.parse(before)[0]+12,'twelve minutes away should pass twelve hours')
    return 'reload, second tab, damaged save and twelve minutes away'
  },
  async story(page) {
    await begin(page); await calm(page)
    await edit(page,"w=>{ w.companies.you.cash=3000; const s=w.ships.find(s=>s.id===w.you.ship); s.port=null; s.x-=8; s.y+=14; w.pending={kind:'wreck'} }")
    await choose(page,'rescue')
    const land=async port=>{ await edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port=null; s.voyage=null }`); await edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port='${port}'; s.voyage=null; s.helm=null }`) }
    await land('zara'); await choose(page,'follow')
    await land('spalato'); await choose(page,'ledger')
    await edit(page,"w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.cargo.timber=16; s.cargo.iron=4 }")
    await land('zara'); await choose(page,'light')
    await page.click('#tab-log')
    assert.match(await page.textContent('#panel'),/lantern burns/)
    // The middle of the map comes to the captain, and the last scene remembers it.
    const map=(n,more='')=>edit(page,`w=>{ w.story.stage=5; w.rank=3; w.atlas={stage:1,end:null,sheets:Object.fromEntries(['levant','atlantic','africa','indies','india','cathay'].slice(0,${n}).map(id=>[id,'x'])),${more}} }`)
    await map(3); await land('ancona'); await choose(page,'atlas_keep')
    await map(5,"letter:'keep'"); await land('zara'); await choose(page,'atlas_refuse')
    await map(6,"letter:'keep',priuli:'refuse'"); await land('venice'); await page.waitForSelector('#story-next'); await hear(page); assert.match(await page.textContent('[role=dialog]'),/wiped his shoes[^]*You say who it belongs to/)
    await choose(page,'atlas_burn'); assert.equal(await world(page,'w.atlas.end'),'burn')
    return 'rescued the crew, raised the light, and kept a letter until the map was whole'
  },
  async world(page) {
    await begin(page); await calm(page)
    const land=(port,more='')=>edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port='${port}'; s.voyage=null; s.helm=null; w.pending=null; w.story.stage=5; w.companies.you.cash=5000; ${more} }`)
    await land('lisbon','w.atlas.stage=1; for(const p of w.ports) p.standing=30')
    await page.waitForSelector('.stage .picture img'); assert.equal(await page.locator('[id^="do-story"]').count(),0,'answers wait for the last line')
    for(let n=0;n<8&&await page.locator('#story-next').count();n++) await page.keyboard.press(n%2?'Space':'Enter')
    await page.click('[role=dialog] [id*="forge"]')
    assert.equal(await world(page,'w.atlas.sheets.atlantic'),'forge')
    assert.match(await page.textContent('[role=dialog]'),/wrong drawer/); await hear(page); await page.click('#card-close')
    await page.click('#tab-guild'); await page.click('#panel [id^="do-recruit"]'); await page.click('#panel [id^="do-borrow"]')
    assert.equal(await world(page,'Object.keys(w.mates).length===1&&w.debt>0'),true)
    await page.click('#tab-chart'); await page.click('#view-world'); await page.selectOption('#sel-to','seville'); await page.click('#do-sail')
    await page.click('#speed-3')
    await until(page,"w.ships.find(s=>s.id===w.you.ship).port==='seville'",150000)
    await land('alexandria'); await page.click('[role=dialog] [id*="later"], #card-close'); await page.click('#tab-jobs'); await page.click('#panel [id^="do-trek"]'); await page.click('#speed-3')
    await until(page,'Object.keys(w.found).length>0',150000)
    await page.click('#card-close')
    // Inês comes to her last part, stays, and is found again on the square.
    await land('lisbon',"w.atlas.stage=2; for(const id in w.houses) w.houses[id].stage=3; w.mates={ines:{since:w.hour}}; w.tales.ines='aa'")
    await choose(page,'tale_ines_3b')
    assert.equal(await world(page,'w.tales.ines'),'aab')
    await page.click('#tab-guild'); await page.click('#panel [data-ui=visit]'); assert.match(await page.textContent('[role=dialog]'),/Inês[^]*8% faster/); await page.click('#card-close')
    // The day Venice weds the sea speaks up by itself, once. A letter is worth more than its coin, in the yard.
    const cash=()=>world(page,'w.companies.you.cash')
    await land('venice',`w.hour=${dayHour('venice',0)}; delete w.kept.venice`); const purse=await cash(); await choose(page,'day_venice_b')
    assert.equal(await cash(),purse-30); assert.equal(await world(page,'w.kept.venice'),'b')
    await edit(page,'w=>{ w.rises=[1] }'); await page.click('#rise-letter'); assert.equal(await cash(),purse-30); assert.equal(await world(page,'w.letters.ship'),180)
    return 'companion, loan, map sheet, ocean passage, inland expedition, a companion who stays, a day of the port and a letter'
  },
  // From an empty shore to a town with a name of the captain's own, by what is on screen.
  async founding(page) {
    await begin(page); await calm(page)
    const shot=async n=>{ if(process.env.SHOTS) { await page.waitForTimeout(900); await page.screenshot({path:`${process.env.SHOTS}/founding-${n}.png`}) } }
    const {anchorageNear}=await import('../sim/region/nav.mjs'),{project}=await import('../sim/region/coast.mjs'),{survey,terms}=await import('../sim/region/sites.mjs')
    const site=anchorageNear(...project(-33.9,18.3)),[x,y]=survey(site).at,{goods}=terms(site)
    await edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); w.companies.you.cash=20000; w.story.stage=5; Object.assign(s,{hull:'galleon',crew:60,hp:300,stores:9000,port:null,voyage:null,helm:null,x:${x},y:${y}}) }`)
    await page.click('#do-prospect'); await page.click('#speed-3'); await until(page,`w.surveys?.['${site}']`)
    // The report opens by itself.
    await page.waitForSelector('#do-leave')
    await shot('report')
    await edit(page,`w=>{ Object.assign(w.ships.find(s=>s.id===w.you.ship).cargo,${JSON.stringify(goods)}) }`)
    await page.click('#do-leave'); await until(page,`w.grants?.['${site}']`)
    await edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.settlers=80; Object.assign(s.cargo,{timber:30,iron:6,grain:24}) }`)
    await page.fill('#town-name','Baia Fosca'); await shot('landing')
    await page.setViewportSize({width:390,height:844}); await shot('landing-phone'); await page.setViewportSize({width:1100,height:680})
    await page.click('#do-settle-town'); await until(page,`w.ports.some(p=>p.id==='${site}'&&p.name==='Baia Fosca'&&p.founder==='you')`)
    const mine=`w.ports.find(p=>p.id==='${site}')`,born=await world(page,mine+'.pop')
    assert.equal(born,80)
    await until(page,`w.ships.find(s=>s.id===w.you.ship).port==='${site}'`)
    while(await page.isVisible('#card-close')) await page.click('#card-close')
    await shot('harbor')
    await page.click('#tab-works'); await page.click('#fund-80'); assert.equal(await world(page,mine+'.fund'),80); await shot('works')
    await page.setViewportSize({width:390,height:844}); await shot('works-phone')
    await page.click('#speed-3'); await until(page,`${mine}.pop>80`,60000)
    return `leave from the people of the shore, 80 settlers landed, ${await world(page,mine+'.pop')} living there soon after`
  },
  // A newcomer who only uses what is on screen: buys, sails, answers whatever comes and sells.
  async career(page) {
    await begin(page)
    const purse=[720],told=[],seen={met:0,raid:0,rank:0,trips:0},lead='w.ships.find(s=>s.id===w.you.ship)'
    const open=async id=>{ if(await page.evaluate(()=>tidebound.ui.panel)!==id) await press('#tab-'+id) }
    const answer=async()=>{
      const kind=await page.evaluate(()=>{ const b=document.querySelector('#card button'),w=tidebound.world; if(!b) return ''; const kind=document.querySelector('#rise-coin')?'rank':w.pending?.kind==='chance'?'met':w.pending?.kind==='raid'?'raid':'other'; const all=[...document.querySelectorAll('#card .stack button:not(:disabled)')]; (kind==='raid'?document.querySelector('#raid-officer'):kind==='met'?all[0]:all.at(-1))?.click(); return kind })
      if(seen[kind]!==undefined) seen[kind]++
      if(kind) told.push(kind+' '+await page.evaluate(()=>`${tidebound.world.companies.you.cash} ${document.querySelector('#card h2')?.textContent??''}`))
      return kind
    }
    // The interface draws four times a second, so a card may follow a moment after the act that caused it.
    const clear=async()=>{ for(let quiet=0;quiet<2;) { quiet=await answer()?0:quiet+1; await page.waitForTimeout(350) } }
    // Time runs in port too, so a card may open between looking and clicking. A player answers it and goes on.
    const press=async target=>{ for(let i=0;i<8;i++) { await answer(); try { return await page.click(target,{timeout:25000}) } catch(e) { if(!await page.$('#card button')) throw e } } throw Error('cards never stop before '+target) }
    for(const to of ['ancona','zara','ancona']) {
      await clear()
      // The chart names the load that should earn most on this crossing.
      await open('chart'); await page.selectOption('#sel-to',to)
      const good=await page.evaluate(()=>document.querySelector('.tips [data-good]')?.dataset.good)
      if(good) { await open('market'); await page.selectOption('#sel-to',to); await press('#set-lot-5'); for(let i=0;i<4&&await page.evaluate(g=>{ const b=document.querySelector('#buy-'+g); return b&&!b.disabled&&document.querySelector('#gain-'+g)?.className==='gain' },good);i++) await page.click('#buy-'+good) }
      await open('chart'); await page.selectOption('#sel-to',to); await press('#do-sail'); await page.keyboard.press('3')
      for(let i=0;i<400;i++) {
        await answer()
        if(await world(page,`${lead}?.port==='${to}'&&!w.pending&&!w.battle`)) break
        if(!await page.evaluate(()=>tidebound.ui.speed>1||document.querySelector('#card button'))) await page.keyboard.press('3')
        await page.waitForTimeout(60)
      }
      assert.equal(await world(page,lead+'?.port'),to)
      await clear()
      await open('market'); await press('#set-lot-max')
      if(good&&await page.$('#sell-'+good+'[data-cmd]')) await press('#sell-'+good)
      seen.trips++; purse.push(await world(page,'w.companies.you.cash'))
    }
    await clear()
    const [cash,rank]=await world(page,'[w.companies.you.cash,w.rank]')
    assert.ok(seen.met>=1,'something happens at sea'); assert.ok(cash>720,`three trips leave ${purse.join(', ')} after ${told.join(' | ')}`)
    return `${seen.trips} trips, ${seen.met} meetings, ${seen.raid} raids, purse ${purse.join(', ')}, rank ${rank}`
  },
  async sound(page) {
    // Listen beside the speakers. Each scene must be audible, unclipped and silenced by its volume.
    await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect
      AudioNode.prototype.connect=function(to,...rest) {
        if(to instanceof AudioDestinationNode) { window.meter=this.context.createAnalyser(); meter.fftSize=32768; connect.call(this,meter) }
        return connect.call(this,to,...rest)
      }
      window.listen=()=>{ const d=new Float32Array(32768); meter.getFloatTimeDomainData(d); return [Math.sqrt(d.reduce((n,v)=>n+v*v,0)/d.length),d.reduce((m,v)=>Math.max(m,Math.abs(v)),0)] }
    })
    await begin(page); await calm(page)
    const levels={}
    const hear=async name=>{ await page.waitForTimeout(3000); const [rms,peak]=await page.evaluate(()=>listen()); levels[name]=rms.toFixed(3)+'/'+peak.toFixed(2); assert.ok(rms>.002&&peak<1,`${name} rms ${rms} peak ${peak}`) }
    await hear('harbor')
    const plays=name=>page.waitForFunction(n=>tidebound.tune===n,name,{timeout:20_000}).catch(async()=>assert.equal(await page.evaluate(()=>tidebound.tune),name))
    await plays('latin')
    // Each country has a harbor tune of its own, and Quanzhou holds its fair in March.
    const put=(port,more='')=>edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port='${port}'; s.free=w.hour; s.voyage=null; w.hour=Math.floor(w.hour/24)*24+12; ${more} }`)
    await page.click('#speed-0')
    for(const [port,name] of [['quanzhou','feast:ming'],['malacca','malay'],['kilwa','swahili']]) { await put(port); await plays(name); await hear(name) }
    // Paused at midnight the quay falls quiet.
    await put('kilwa','w.hour+=12'); await plays('night'); await hear('night')
    await put('zara'); await plays('latin'); for(let i=0;i<3;i++) await page.keyboard.press('Escape')
    await page.click('#tab-chart'); await page.click('#do-sail'); await plays('passage'); await hear('passage')
    await edit(page,"w=>{ const r=w.ships.find(s=>s.owner==='raider'); w.pending={kind:'raid',foes:[r.id]} }"); await plays('danger'); await hear('danger')
    await page.click('#raid-fight'); await plays('battle'); await hear('battle')
    await edit(page,'w=>{ w.battle=null; w.pending=null }'); await plays('passage')
    await page.evaluate(()=>{ tidebound.ui.panel='menu'; tidebound.render(); const v=document.querySelector('#vol-volume'); v.value=0; v.dispatchEvent(new Event('input',{bubbles:true})) })
    await page.waitForTimeout(2500)
    assert.ok((await page.evaluate(()=>listen()))[0]<.001,'master volume silences everything')
    return 'rms/peak '+JSON.stringify(levels)
  },
  async war(page) {
    await begin(page); await calm(page); await page.click('#speed-0')
    // A commission is offered in a port at war and taken in the company book.
    await edit(page,"w=>{ w.story.stage=5; w.rank=4; w.companies.you.cash=30000; w.wars=[{a:'venice',b:'ottoman',until:1e9}]; w.ports.find(p=>p.id==='zara').standing=30; const s=w.ships.find(s=>s.id===w.you.ship); Object.assign(s,{hull:'galleon',hp:230,crew:92,stores:9000,free:0}); s.cargo.salt=0; s.cargo.powder=12; const o=structuredClone(s); Object.assign(o,{id:'other',name:'Fortuna',captain:{name:'Marin',trait:'steady'},order:null}); w.ships.push(o) }")
    await page.click('#tab-guild'); await page.click('#do-enlist-ottoman')
    assert.equal(await world(page,'w.commission.issuer'),'venice')
    await page.click('#tab-fleet'); await page.click('#do-levy-60'); await page.click('#set-ship-other'); await page.click('#do-join-other')
    assert.equal(await world(page,"w.ships.find(s=>s.id==='other').join"),true)
    await page.click('#tab-chart'); await page.click('#do-sail')
    await until(page,'!w.ships.find(s=>s.id===w.you.ship).port'); await page.click('#speed-0')
    // Off Valona, with the walls already battered, so that the test plays the choices and not the weeks.
    await edit(page,"w=>{ const at=w.ships.find(s=>s.owner==='you'); for(const s of w.ships) if(s.owner==='you') { s.x=327; s.y=327; s.voyage=null; s.helm={heading:0,sail:0}; s.troops=150 } }")
    const off=await page.evaluate(()=>tidebound.offing('valona')); assert.ok(off,'lies off Valona')
    await page.click('#do-invest'); await page.click('#yes')
    await page.click('#do-bombard'); await page.click('#speed-1'); await until(page,'w.siege.walls<90',30000); await page.click('#speed-0')
    await edit(page,'w=>{ w.siege.relief=null; w.siege.walls=0; w.siege.fire=false }')
    await page.click('#do-land-quay')
    await page.click('#speed-0')
    const first=await world(page,"w.assault.units.find(u=>u.side===0).id")
    await page.click('#unit-'+first); await page.click('#field-seat')
    assert.equal(await world(page,'w.assault.units[0].goal===w.assault.seat&&w.assault.units[0].hand'),true)
    // The ground itself takes orders too.
    const goal=await world(page,'w.assault.units[0].goal')
    const spots=await page.evaluate(()=>[4,5,7,8,9,15,16,17].map(i=>[i,...tidebound.plot(i)]).filter(([,x,y])=>document.elementFromPoint(x,y)?.id==='view'))
    assert.ok(spots.length>2,'the shore is in view'); await page.mouse.click(...spots[0].slice(1))
    assert.notEqual(await world(page,'w.assault.units[0].goal'),goal)
    await page.click('#field-officer'); await page.click('#speed-3')
    await page.click('#landed',{timeout:45000})
    await page.click('#do-spoils-hold')
    assert.equal(await world(page,"w.ports.find(p=>p.id==='valona').flag"),'you')
    await page.click('#do-dock-1',{timeout:300}).catch(()=>{})
    return 'commission, squadron, bombardment, a landing led by hand and a port held'
  },
  async waters(page) {
    await begin(page); await calm(page); await page.click('#speed-0')
    const flag='w.ships.find(s=>s.id===w.you.ship)'
    await edit(page,'w=>{ w.story.stage=5; w.atlas.stage=2; w.companies.you.cash=9000 }')
    // Boats sound the channel by Zara. The next route uses it and is shorter.
    await page.click('#tab-chart'); await page.selectOption('#sel-to','spalato')
    const before=await page.textContent('#set-style-direct span')
    await page.click('#do-sound-pasman'); await page.click('#speed-3'); await until(page,'w.charts.pasman'); await page.click('#speed-0')
    const after=await page.textContent('#set-style-direct span')
    assert.ok(parseInt(after)<parseInt(before)*.9,`${before} to ${after}`)
    // Too deep a load is told what to land, and landing it opens the way.
    await edit(page,"w=>{ const s=w.ships.find(s=>s.id===w.you.ship); Object.assign(s,{hull:'marciliana',hp:140,crew:24,stores:9000}); for(const g in s.cargo) s.cargo[g]=0; s.cargo.salt=50; w.charts.pasman.feet=w.depths.pasman=7 }")
    const warned=(await page.textContent('.leg')).match(/Land (\d+) loads/); assert.ok(warned,'a warning with a number')
    await edit(page,`w=>{ w.ships.find(s=>s.id===w.you.ship).cargo.salt-=${warned[1]} }`)
    assert.ok(!/Land \d+ loads/.test(await page.textContent('.leg')))
    // A mapmaker buys the figure once, and everyone may use it.
    await edit(page,"w=>{ w.ships.find(s=>s.id===w.you.ship).port='venice' }")
    await page.waitForSelector('#do-story-house_bellaver_take'); await page.keyboard.press('Escape')
    await page.click('#tab-jobs'); const cash=await world(page,'w.companies.you.cash')
    await page.click('#do-sellChart-pasman'); assert.ok(await world(page,'w.companies.you.cash')>cash)
    assert.deepEqual(await world(page,'w.published'),['pasman'])
    // Manila to Acapulco, with the last days played in full.
    await edit(page,"w=>{ const s=w.ships.find(s=>s.id===w.you.ship); Object.assign(s,{hull:'galleon',hp:230,crew:92,stores:9e5,port:'manila',free:0}); s.cargo.salt=0 }")
    await page.click('#tab-chart'); await page.selectOption('#sel-to','acapulco'); await page.click('#view-world'); await page.click('#do-sail')
    await until(page,`!${flag}.port`); await page.click('#speed-0')
    await edit(page,"w=>{ const s=w.ships.find(s=>s.id===w.you.ship),p=s.voyage.points,[x,y]=p.at(-1); s.x=x-150; s.y=y; s.voyage={...s.voyage,points:[[s.x,s.y],[x,y]],i:1} }")
    await page.click('#speed-3'); await until(page,`${flag}.port==='acapulco'`)
    return `sounded a channel (${before.split(' ')[0]} to ${after.split(' ')[0]} miles), lightened a hull, sold the chart, crossed the Pacific`
  },
  async houses(page) {
    await begin(page); await calm(page); await page.click('#speed-0')
    const put=(port,more='')=>edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port='${port}'; s.free=w.hour; s.voyage=null; ${more} }`)
    await put('ragusa',"w.rank=3; w.story.stage=5; w.atlas.stage=2; w.companies.you.cash=3000; Object.assign(s,{hull:'marciliana',hp:140,crew:24}); s.cargo.grain=12; s.basis.grain=60")
    // A head of house speaks up when the captain ties up, and the matter can be put off and found again.
    await page.waitForSelector('#do-story-house_marojevic_take'); await page.keyboard.press('Escape')
    await page.click('#tab-jobs'); await page.click('#open-story'); await choose(page,'house_marojevic_take')
    await page.click('#tab-log'); assert.match(await page.textContent('#panel .goal'),/Comisa/)
    // Without the wine the kind way is shut and says why. The next day it is open.
    await put('comisa'); await page.waitForSelector('#do-story-house_marojevic_feed')
    assert.equal(await page.isDisabled('#do-story-house_marojevic_feed'),true)
    await put('comisa','s.cargo.wine=4; s.basis.wine=40'); await page.click('#do-story-house_marojevic_feed')
    assert.match(await page.textContent('#card .effect'),/Ragusa/); await page.click('#card-close')
    assert.equal(await world(page,'w.houses.marojevic.way'),'feed')
    await put('ragusa'); await page.click('#tab-jobs'); await page.click('#open-parley')
    assert.match(await page.textContent('#card'),/well disposed/); await page.keyboard.press('Escape')
    await page.click('#tab-guild'); assert.match(await page.textContent('#panel'),/They remember how you settled/)
    // A month later Stijepo sends for the captain, and remembers which way it was settled.
    await edit(page,'w=>{ w.houses.marojevic.hour-=24*31 }'); await page.waitForSelector('#do-story-house_marojevic_letters'); await page.keyboard.press('Escape'); await page.click('#tab-log'); assert.match(await page.textContent('#panel'),/call again in Ragusa/)
    await page.click('#tab-jobs'); await page.click('#open-story'); await page.click('#do-story-house_marojevic_letters')
    assert.match(await page.textContent('#card .effect'),/prices in all their ports/); await page.click('#card-close')
    return 'a matter put off, taken up, refused for want of wine, settled, remembered and answered for'
  },
  // One companion from the first evening to the last, by way of the chart and the cabins.
  async people(page) {
    await begin(page); await calm(page); await page.click('#speed-0')
    const put=(port,more='')=>edit(page,`w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port='${port}'; s.free=w.hour; s.voyage=null; ${more} }`)
    await put('lisbon',"w.rank=5; w.houses.almeida={stage:3,way:'truth',end:'harbor',hour:0}; w.story.stage=5; w.atlas.stage=2; w.companies.you.cash=3000")
    await page.click('#tab-guild'); await page.click('#do-recruit-ines'); assert.match(await page.textContent('#panel .mate'),/Seville/); assert.match(await page.textContent('#panel'),/Cabins 1 \/ 6/)
    // Sent home and asked again, for the fee.
    await page.click('#do-part-ines'); await page.click('#yes'); assert.equal(await world(page,'Object.keys(w.mates).length'),0); await page.click('#do-recruit-ines')
    for(const [port,way] of [['seville','1a'],['salvador','2a'],['lisbon','3a']]) {
      await put(port); await page.waitForSelector(`#story-next,#do-story-tale_ines_${way}`); await hear(page); await page.click(`#do-story-tale_ines_${way}`); await page.waitForSelector('#story-next,#card-close'); await hear(page)
      assert.ok((await page.textContent('#card')).length>60); if(way==='3a') assert.match(await page.textContent('#card .effect'),/no wages/); await page.click('#card-close')
    }
    assert.equal(await world(page,'w.tales.ines'),'aaa'); await page.click('#tab-guild'); assert.match(await page.textContent('#panel .mate'),/without wages/)
    // One who settles frees a cabin and opens the harbor.
    await put('benin',"w.mates.esohe={since:w.hour}; w.tales.esohe='ab'"); await page.waitForSelector('#story-next'); await hear(page); await page.click('#do-story-tale_esohe_3b'); await hear(page)
    assert.match(await page.textContent('#card .effect'),/Benin grows half as fast again/); await page.click('#card-close'); await page.click('#tab-guild'); assert.match(await page.textContent('#panel'),/Settled in Benin/)
    return 'a companion hired, sent home, asked again, heard three times and kept, and another settled ashore'
  },
  async company(page) {
    await begin(page); await calm(page); await page.click('#speed-0')
    await edit(page,`w=>{ const p=w.ports.find(p=>p.id==='zara'),b=(type,lot,more)=>p.works.push({type,lot,done:true,left:0,mats:{},spent:540,why:null,...more})
      w.companies.you.cash=4000; p.standing=20; p.stock.timber=0; p.trade=120
      b('homes',30,{done:false,left:12,mats:{timber:22,iron:3}}); b('saltpans',31,{net:30,book:[30,30,30,30]}); b('warehouse',32) }`)
    await page.click('#tab-works'); await page.click('#set-desk-works'); await page.click('#set-plot-30'); await page.click('#do-supply')
    assert.equal(await world(page,'w.carts.length'),1)
    await page.click('#set-plot-30'); await page.click('#set-plot-31'); await page.click('#do-share')
    assert.match(await page.textContent('#panel'),/The townspeople own half/)
    await page.click('#set-plot-31'); await page.click('#set-plot-32'); await page.click('#let-more'); await page.click('#let-more')
    assert.equal(await world(page,"w.ports.find(p=>p.id==='zara').let.want"),100)
    // A loan on the crossing to Ancona, repaid on arrival with the rooms let and the timber landed on the way.
    await page.click('#tab-chart'); await page.click('#set-loan')
    const lend=page.locator('[id^="do-loan-"]').first(),before=await world(page,'w.companies.you.cash'); await lend.click()
    assert.ok(await world(page,'w.companies.you.cash')>before); assert.match(await page.textContent('#panel'),/due at Ancona/)
    await page.click('#do-sail'); await page.click('#speed-3')
    await until(page,"w.ships.find(s=>s.id===w.you.ship).port==='ancona'",60000)
    assert.equal(await world(page,'w.debt===0&&!w.ships.find(s=>s.id===w.you.ship).bond'),true)
    // The clock stops when the flagship ties up.
    await page.click('#speed-3')
    await until(page,"!w.carts.length&&w.ports.find(p=>p.id==='zara').let.held>0",60000)
    return `timber carried, half a works sold, ${await world(page,"w.ports.find(p=>p.id==='zara').let.held")} loads of room let, a sea loan repaid`
  },
  async contenders(page) {
    // Two houses, two addresses. One answers, the other is down.
    const seen=[]
    await page.route('http://good.test/**',r=>{ seen.push(r.request().postDataJSON()); return r.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},json:{choices:[{message:{content:'{"plan":"save","say":"We keep our powder dry."}'}}]}}) })
    await page.route('http://down.test/**',r=>r.abort())
    await begin(page,'#rivalry-3'); await calm(page); await page.click('#speed-0')
    assert.equal(await world(page,'w.rivalry'),3)
    await page.click('#tab-menu'); await page.click('#set-models')
    for(const [rival,host] of [['bellaver','good'],['marojevic','down']]) {
      await page.click('#set-rival-'+rival)
      for(const [key,value] of [['url',`http://${host}.test/v1`],['model','m']]) { await page.fill('#model-'+key,value); await page.keyboard.press('Tab') }
      await page.check('#model-steer')
    }
    await page.click('#close'); await page.click('#speed-2')
    await until(page,"w.plans.bellaver?.by==='model'",60000); await page.click('#speed-0')
    assert.equal(await world(page,'w.plans.bellaver.kind'),'save'); assert.equal(await world(page,'w.plans.marojevic.by'),'house')
    assert.equal(seen.length,1); assert.ok(JSON.parse(seen[0].messages[1].content).plans.includes('steady'))
    await edit(page,"w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port='venice'; w.story.stage=5; w.atlas.stage=2; w.rank=0; w.ports.find(p=>p.id==='venice').brought={you:60,bellaver:20} }")
    await page.click('#tab-jobs'); await page.click('#open-parley'); assert.match(await page.textContent('#card'),/keep our powder dry/); await page.keyboard.press('Escape')
    await page.click('#tab-works'); assert.match(await page.textContent('#panel'),/You are first supplier/)
    return 'expert houses, one advised by a model, one falling back, and a market won'
  },
  async shared(page,context) {
    // Two captains, each in a page of their own, on a host started for this.
    const dir=mkdtempSync(tmpdir()+'/tidebound-'),host=createHost({file:dir+'/world.json',site:fileURLToPath(new URL('../dist',import.meta.url)),names:['Ana','Bo'],seed:5})
    await new Promise(go=>host.server.listen(0,'127.0.0.1',go))
    const at=seat=>`http://127.0.0.1:${host.server.address().port}/?debug#seat=${host.secrets[seat]}`,other=await context.newPage()
    try {
      const w=host.authority.world; w.ships=w.ships.filter(s=>s.owner!=='raider'); w.omen=1e9; w.seats[1].own.omen=1e9
      for(const [p,seat] of [[page,'seat-a'],[other,'seat-b']]) { await p.goto(at(seat)); await p.waitForFunction(()=>window.tidebound,null,{timeout:40000}); await p.keyboard.press('Escape') }
      await page.click('#speed-0'); await other.waitForFunction(()=>tidebound.ui.shared.speed===0)
      host.authority.world.ports.find(p=>p.id==='zara').stock.salt=6
      const buy=p=>p.evaluate(()=>document.querySelector('#do-trade-salt-6, [data-cmd*=\'"good":"salt"\']')?.dataset.cmd??null)
      await page.click('#tab-market'); await other.click('#tab-market'); assert.ok(await buy(page)&&await buy(other))
      await Promise.all([page,other].map(p=>p.evaluate(()=>{ const b=[...document.querySelectorAll('[data-cmd]')].find(b=>{ const c=JSON.parse(b.dataset.cmd); return c.type==='trade'&&c.good==='salt'&&c.qty>0&&!b.disabled }); b.click() })))
      await page.waitForTimeout(1500)
      const holds=await Promise.all([page,other].map(p=>world(p,'w.ships.find(s=>s.id===w.you.ship).cargo.salt'))); assert.ok(holds[0]+holds[1]>0&&holds[0]+holds[1]<=6,holds.join())
      assert.equal(await world(page,'w.ships.some(s=>s.owner==="seat-b"&&Object.values(s.cargo).some(Boolean))'),false)
      await page.click('#tab-menu'); assert.match(await page.textContent('#panel'),/Bo/); if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/shared-menu.png'}); await page.click('#close')
      // One is caught at sea. The other waits, and the fight is settled by the host.
      const at2=host.authority.world; sit(at2,'seat-b'); const s=at2.ships.find(s=>s.id===at2.you.ship); s.port=null; s.x-=9; s.y-=9
      const r=newShip(at2,'raider','fusta','barbary',[s.x+1,s.y]); Object.assign(r,{base:'barbary',cove:[s.x,s.y],stores:1e6,crew:12}); at2.pending={kind:'raid',foes:[r.id]}
      await page.click('#speed-1'); await other.waitForSelector('#raid-fight'); await page.waitForSelector('#strip .wait')
      const hour=await world(page,'w.hour'); await other.click('#raid-fight'); await until(other,'w.battle')
      await other.click('#speed-3'); await other.waitForFunction(()=>tidebound.ui.outcome,null,{timeout:90000}); assert.equal(await world(page,'w.hour'),hour)
      if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/shared-wait.png'})
      await other.click('[data-cmd*="settle"]'); await until(other,'!w.battle&&!w.pending'); await until(page,`w.hour>${hour}`)
      // The first captain leaves. The second now sets the pace.
      await page.goto('about:blank'); await other.waitForFunction(()=>tidebound.ui.shared.keeper==='you'); await other.click('#speed-2'); await other.waitForFunction(()=>tidebound.ui.shared.speed===2)
    } finally { await other.close(); await host.close(); rmSync(dir,{recursive:true}) }
    return 'two pages, one stock, a fight the other waited for, and the pace handed on'
  },
  // No mouse at all. Whatever this part does, a captain can do with the keyboard alone.
  async keyboard(page) {
    const {key,ui,focused,reach}=hands(page)
    await page.setViewportSize({width:920,height:560}); await page.goto(BASE+'?debug'); await page.waitForSelector('#begin'); await page.waitForFunction(()=>document.querySelector('#nav').inert)
    assert.equal(await focused(),'begin'); await key('Enter')
    await page.waitForSelector('#story-next'); while(await page.locator('#story-next').count()) await key('Enter')
    await reach('do-story-promise',['ArrowDown','ArrowRight','ArrowUp']); await key('Enter')
    while(await page.locator('#card button').count()) await key('Enter')
    await calm(page); await key('Space'); assert.equal(await ui('speed'),0)
    // The help page, its Escape, and every key shown on its button.
    await key('Shift+Slash'); await page.waitForSelector('.keysheet'); await key('Escape'); assert.equal(await page.locator('.keysheet').count(),0)
    assert.equal(await page.getAttribute('#tab-market','data-key'),'T'); assert.equal(await page.getAttribute('#tab-market','aria-keyshortcuts'),'T')
    // Cargo by arrows alone. The focus stays when a button is switched off.
    await key('t'); assert.equal(await ui('panel'),'market')
    await reach('set-lot-20',['ArrowRight'],8); await key('Enter'); await reach('buy-fish',['ArrowDown'],20); await key('Enter')
    assert.equal(await world(page,'w.ships.find(s=>s.id===w.you.ship).cargo.fish'),20)
    await edit(page,"w=>{ w.companies.you.cash=60 }"); for(let n=0;n<12&&await focused()==='buy-fish';n++) await key('Enter')
    assert.notEqual(await focused(),'','the focus went on when the money ran out')
    await edit(page,'w=>{ w.companies.you.cash=9000; for(const p of w.ports) p.standing=20 }')
    // A field keeps its letters, and Escape leaves it.
    await key('j'); await key('t'); await page.focus('#sel-to'); await key('Escape'); assert.equal(await ui('panel'),'market'); assert.notEqual(await focused(),'sel-to'); await key('Escape'); assert.equal(await ui('panel'),'')
    return 'a story, the help page and trade without a mouse'
  },
  async keybuild(page) {
    const {key,ui,reach}=hands(page)
    await begin(page); await calm(page); await page.setViewportSize({width:920,height:560}); await page.waitForFunction(()=>document.querySelector('#spoken')); await key('Space')
    await edit(page,'w=>{ w.companies.you.cash=9000; for(const p of w.ports) p.standing=20 }')
    // A building on the best ground.
    await key('b'); await reach('set-desk-build',['ArrowRight','ArrowDown'],12); await key('Enter'); await reach('set-work-warehouse',['ArrowDown'],40); await key('Enter')
    await key('ArrowUp'); await key('Enter'); assert.equal(await world(page,"w.ports.find(p=>p.id==='zara').works.length"),1); for(let n=0;n<4&&await ui('panel');n++) await key('Escape')
    // Without letters the arrows, Tab, Enter and Escape still do everything.
    await key('Shift+Slash'); await page.waitForSelector('#letters'); await reach('letters',['ArrowUp'],30); await key('Space'); await key('Escape')
    await key('t'); assert.equal(await ui('panel'),''); await reach('tab-market',['Tab'],40); await key('Enter'); assert.equal(await ui('panel'),'market')
    return 'a warehouse on chosen ground, and pages without letters'
  },
  async keysea(page) {
    const {key,ui,focused}=hands(page)
    await begin(page); await calm(page); await page.setViewportSize({width:1000,height:640}); await page.waitForFunction(()=>document.querySelector('#spoken')); await key('Space')
    // The chart: from port to port, then a point in open water, then a voyage.
    await key('m'); assert.equal(await focused(),'chart'); await page.waitForFunction(()=>tidebound.spot('zara'))
    await key('ArrowUp'); const was=await ui('to'); let moved=''
    for(const way of ['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ArrowUp']) { await key(way); await key('Enter'); moved=await ui('to'); if(moved&&moved!==was&&moved!=='zara') break }
    assert.ok(moved&&moved!==was,'another port was chosen')
    for(let n=0;n<14&&!await ui('at');n++) { await key('Shift+ArrowLeft'); await key('Shift+ArrowDown'); await key('Enter') }
    assert.ok(await ui('at'),'a waypoint on open water'); await key('s')
    await page.keyboard.press('3'); await until(page,'!w.ships.find(s=>s.id===w.you.ship).port',45000); await key('Space'); if(await ui('speed')) await key('Space')
    // The wheel, on a French and on a Russian keyboard too.
    const ship="w.ships.find(s=>s.id===w.you.ship)"
    await key('ArrowRight'); const h=await world(page,ship+'.helm.heading'); await key('ArrowRight'); assert.ok(Math.cos(await world(page,ship+'.helm.heading')-h-Math.PI/12)>1-1e-9)
    await key('ArrowUp'); await key('ArrowUp'); assert.equal(await world(page,ship+'.helm.sail'),2); await key('ArrowDown'); assert.equal(await world(page,ship+'.helm.sail'),1)
    const send=(key,code,more={})=>page.evaluate(e=>!document.body.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,...e})),{key,code,...more})
    assert.equal(await send('ь','KeyM'),true); assert.equal(await ui('panel'),'chart'); assert.equal(await send('Process','KeyM'),true); assert.equal(await ui('panel'),'')
    assert.equal(await send('&','Digit1'),true); assert.equal(await ui('speed'),1); await key('Space')
    // What belongs to the browser is left alone.
    for(const [key,code,more] of [['t','KeyT',{ctrlKey:true}],['l','KeyL',{metaKey:true}],['ArrowLeft','ArrowLeft',{altKey:true}],['F5','F5'],['F1','F1'],['Tab','Tab'],['/','Slash']]) assert.equal(await send(key,code,more),false,`${key} is the browser's`)
    assert.equal(await ui('panel'),'')
    return 'a port and a waypoint picked on the chart, the wheel, on three kinds of keyboard'
  },
  async keyfight(page) {
    const {key,ui,reach}=hands(page)
    await begin(page); await calm(page); await page.setViewportSize({width:920,height:560}); await page.waitForFunction(()=>document.querySelector('#spoken')); await key('Space')
    await edit(page,'w=>{ const s=w.ships.find(s=>s.id===w.you.ship); s.port=null; s.x-=22; s.voyage=null; s.helm={heading:0,sail:1} }')
    // A strange sail, chased down and fought.
    await edit(page,"w=>{ const me=w.ships.find(s=>s.id===w.you.ship); Object.assign(me,{hull:'galleon',hp:230,crew:92}); const r=w.ships.find(s=>s.owner==='raider'); Object.assign(r,{x:me.x+.4,y:me.y+.4,port:null,quiet:0,prey:me.id}) }")
    for(let n=0;n<8&&!await page.locator('[id^=do-attack-]:enabled').count();n++) await key('n')
    await key('k'); if(await page.locator('#yes').count()) await key('Enter')
    assert.ok(await world(page,'w.battle'),'a battle has begun'); await key('Space')
    const me=(field)=>world(page,`w.battle.ships.find(s=>s.id===w.battle.mine).${field}`)
    await key('c'); assert.equal(await me('aim'),'crew'); const course=await me('course'); await key('ArrowLeft'); assert.ok(Math.cos(await me('course')-course+Math.PI/12)>1-1e-9); assert.equal(await ui('mate'),false)
    await key('ArrowDown'); assert.ok(await me('sail')<2); const board=await me('board'); await key('g'); assert.equal(await me('board'),!board)
    await key('o'); assert.equal(await ui('mate'),true); await key('3'); await page.waitForSelector('#settle',{timeout:45000}); await key('Enter'); assert.equal(await world(page,'w.battle'),null)
    return 'a ship picked out, chased down and fought'
  },
  async keyland(page) {
    const {key,ui,focused,reach}=hands(page)
    await begin(page); await calm(page); await page.setViewportSize({width:920,height:560}); await page.waitForFunction(()=>document.querySelector('#spoken')); await key('Space')
    // A blockade and a landing.
    await edit(page,"w=>{ w.pending=null; w.story.stage=5; w.wars=[{a:'venice',b:'ottoman',until:1e9}]; w.commission={issuer:'venice',against:'ottoman'}; for(const s of w.ships) if(s.owner==='raider') s.quiet=1e9; const s=w.ships.find(s=>s.id===w.you.ship); Object.assign(s,{hull:'galleon',hp:230,crew:92,troops:200,stores:9000,port:null,voyage:null,x:327,y:327,helm:{heading:0,sail:0}}); s.cargo.powder=12; w.siege={port:'valona',since:w.hour,walls:0,fire:false,relief:null} }")
    assert.notEqual(await focused(),'do-raise','a new board does not offer to give up'); await reach('do-land-beach',['ArrowRight'],6); await key('Enter'); assert.ok(await world(page,'w.assault'),'ashore'); await key('Space')
    await key('n'); assert.equal((await ui('squad')).length,1); await key('ArrowUp'); await key('ArrowRight'); await key('Enter')
    const goals=await world(page,'w.assault.units.filter(u=>u.side===0).map(u=>u.goal)'); assert.ok(goals.some(g=>g!==null&&g!==undefined))
    await key('a'); await key('s'); assert.ok(await world(page,'w.assault.units.filter(u=>u.side===0&&u.state==="active").every(u=>u.goal===w.assault.seat)'))
    await key('o'); await key('3'); await page.waitForSelector('#landed',{timeout:45000}); await key('Enter')
    return 'a landing led by arrows, a company at a time'
  },
  async layout(page) {
    await begin(page); await page.click('#speed-0')
    await edit(page,'w=>{ w.companies.you.cash=123456; for(const p of w.ports) p.standing=20 }')
    const problems=[]
    for(const [width,height] of [[1366,768],[760,600],[360,740]]) {
      await page.setViewportSize({width,height})
      for(const lang of width===760?['es']:LANGS) {
        for(const panel of ['menu','market','chart','fleet','works','laying','guild','jobs','log']) {
          await page.evaluate(([lang,panel])=>{ Object.assign(tidebound.ui,{panel:'menu'}); tidebound.render(); const s=document.querySelector('#sel-lang'); s.value=lang; s.dispatchEvent(new Event('change',{bubbles:true})); Object.assign(tidebound.ui,panel==='laying'?{panel:'works',plot:'2',work:'homes'}:{panel,plot:null,work:null}); tidebound.render() },[lang,panel])
          problems.push(...await page.evaluate(([where])=>{
            const bad=[]
            // A heading carries its medallion and close button outside its own box. Its words are checked on their own.
            for(const el of document.querySelectorAll('#top *,#nav *,#panel *,#helm *')) {
              const b=el.getBoundingClientRect()
              if(!b.width||el.closest('svg')) continue
              if(b.right>innerWidth+1||b.left<-1) bad.push(`${where} ${el.tagName}#${el.id} leaves the screen`)
              if(el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).display!=='inline'&&!el.matches('select,input,h2')) bad.push(`${where} ${el.tagName}#${el.id}.${el.className} clips "${el.textContent.trim().slice(0,30)}"`)
            }
            // Buttons that share a row have one height and one rim.
            for(const box of document.querySelectorAll('#panel :is(.stack,.seg,.row,.even),#helm')) {
              const rows=Map.groupBy([...box.querySelectorAll('button:not(.stud)')].filter(b=>b.offsetParent),b=>{ const r=b.getBoundingClientRect(); return Math.round((r.top+r.height/2)/6) })
              for(const row of rows.values()) if(new Set(row.map(b=>Math.round(b.getBoundingClientRect().height)+getComputedStyle(b).borderTopWidth)).size>1) bad.push(`${where} uneven buttons ${row.map(b=>b.id||b.textContent.trim().slice(0,12)).join(', ')}`)
            }
            for(const box of document.querySelectorAll('#panel .go,#opening .menu')) if(new Set([...box.querySelectorAll('button')].map(b=>Math.round(b.getBoundingClientRect().height)+getComputedStyle(b).fontSize)).size>1) bad.push(`${where} uneven buttons in a stack`)
            return bad
          },[`${width} ${lang} ${panel}`]))
        }
      }
    }
    // The siege board, the fight ashore and a squadron in action, at both sizes.
    await edit(page,"w=>{ w.story.stage=5; w.wars=[{a:'venice',b:'ottoman',until:1e9}]; for(const s of w.ships) if(s.owner==='raider') s.quiet=1e9; const s=w.ships.find(s=>s.id===w.you.ship); Object.assign(s,{hull:'galleon',hp:230,crew:92,troops:200,port:null,voyage:null,x:327,y:327,helm:{heading:0,sail:0}}); const o=structuredClone(s); Object.assign(o,{id:'other',captain:{name:'Marin',trait:'steady'},join:true}); w.ships.push(o); w.siege={port:'valona',since:0,fire:false,walls:60,relief:null,beaten:false} }")
    for(const mode of ['siege','field','squadron']) {
      if(mode==='field') { await page.evaluate(()=>{ tidebound.ui.panel=''; tidebound.render() }); await page.click('#do-land-beach'); await page.click('#speed-0') }
      if(mode==='squadron') { await edit(page,"w=>{ w.assault=null; w.siege=null; w.pending=null; const s=w.ships.find(s=>s.id===w.you.ship),r=w.ships.find(s=>s.owner==='raider'); Object.assign(r,{x:s.x,y:s.y,port:null}); w.pending={kind:'raid',foes:[r.id]} }"); await page.click('#raid-fight'); await page.click('#speed-0') }
      for(const [width,height] of [[1366,768],[360,740]]) for(const lang of LANGS) {
        await page.setViewportSize({width,height})
        await page.evaluate(lang=>tidebound.speak(lang),lang)
        problems.push(...await page.evaluate(where=>[...document.querySelectorAll('#helm *,#battle *')].flatMap(el=>{ const b=el.getBoundingClientRect(); if(!b.width||el.closest('svg')||el.matches('.plate')) return []; const name=`${where} ${el.tagName}#${el.id}.${el.className} "${el.textContent.trim().slice(0,30)}"`; return [...(b.right>innerWidth+1||b.left<-1||b.bottom>innerHeight+1?[name+' leaves the screen']:[]),...(el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).display!=='inline'?[name+' clips']:[])] }),`${mode} ${width} ${lang}`))
      }
    }
    assert.deepEqual([...new Set(problems)],[])
    return 'nine panels, a siege, a landing and a squadron, three widths, five languages'
  }
}
const chosen=process.argv.slice(2).length?process.argv.slice(2):Object.keys(parts)
const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']})
let failed=0
async function play(name) {
  const context=await browser.newContext({viewport:{width:760,height:600},locale:'en-US'})
  const page=await context.newPage(),errors=[]
  page.setDefaultTimeout(30000)
  context.on('weberror',e=>errors.push(e.error().message))
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
  try { const said=await parts[name](page,context); assert.deepEqual(errors,[]); console.log('ok  ',name,'-',said) }
  catch(e) { failed++; console.log('FAIL',name,e.message.slice(0,1500),e.stack?.match(/playtest\.mjs:\d+/)?.[0]??'',errors); if(process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/${name}.png`}).catch(()=>{}) }
  await context.close().catch(()=>{})
}
// Two at a time keeps software rendering responsive.
const queue=[...chosen]
await Promise.all([0,1].map(async()=>{ while(queue.length) await play(queue.shift()) }))
await browser.close()
process.exitCode=failed?1:0
