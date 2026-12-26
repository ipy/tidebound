import {start,step,eligible} from '../sim/world.mjs'
import {GOODS,price} from '../sim/market.mjs'
import {forecast} from '../sim/passage.mjs'
import {languages,catalog} from './catalog.mjs'
import {createHarbor} from './harbor.mjs'

const game=document.querySelector('#game')
const canvas=document.querySelector('#port')
const paths={
  market:'M3 11h18L18 4H6z M5 11v10h14V11 M10 21v-6h4v6 M10 4l-1 7m5-7 1 7',
  route:'M2 16q10 3 20-1l-4 6H6z M11 2v14 M13 4l7 9h-7 M9 6l-6 8h6',
  build:'M3 20h18M7 20V4l13 3-13 3 M20 7v7m-2 0h4v3h-4z M4 20l3-10 3 10',
  log:'M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2z M12 6v15',
  center:'M12 1v6m0 10v6M1 12h6m10 0h6 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  view:'M1 12Q12-4 23 12 12 28 1 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  zoomIn:'M4 12h16M12 4v16',zoomOut:'M4 12h16',close:'M5 5l14 14M19 5 5 19',
  cash:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M9 9h6v6H9z',
  hold:'M3 7l9-5 9 5v11l-9 4-9-4z M3 7l9 5 9-5M12 12v10'
}
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`
const disabled=yes=>yes?'disabled':''
const signed=n=>n>0?'+'+n:String(n)
let world=start(),panel='',to='haven',route='coast',site='west',lang='zh-Hans',change=0
let harbor
function render(focus) {
  const t=catalog[lang]
  document.documentElement.lang=lang
  document.title=t.title+' · '+t[world.player.port]
  canvas.setAttribute('aria-label',t.help)
  const {player:p,ports,trip,delivery,day,berthSites}=world
  const here=ports.find(port=>port.id===p.port)
  const others=ports.filter(port=>port!==here)
  const funded=eligible(world)
  const used=Object.values(p.cargo).reduce((a,b)=>a+b)
  if(funded) route='coast'
  if(to===p.port) to=others[0].id
  const built=berthSites[p.port]
  const label=id=>id==='route'?t.voyage:t[id]
  const instrument=id=>`<button id="${id}" title="${t[id]}" aria-label="${t[id]}">${icon(id)}</button>`
  function tradeButton(good,quantity) {
    const name=quantity>0?'buy':'sell'
    const preview=step(world,{type:'trade',good,quantity})
    const adjusted={...here,stock:{...here.stock,[good]:here.stock[good]+1}}
    const quote=quantity>0?price(here,good):price(adjusted,good)-1
    return `<button id="${name}-${good}" data-trade="${good}" value="${quantity}"
      aria-label="${t[name]} ${t[good]} ${quote}" ${disabled(!preview)}>${t[name]} ${quote}</button>`
  }
  function content() {
    switch(panel) {
      case 'market':return `
        <table><thead><tr><th>${t.stock}</th><th>${t.hold}</th><th colspan="2">${t.cash}</th></tr></thead>
        <tbody>${GOODS.map(g=>`<tr><th>${t[g]} · ${here.stock[g]}</th><td>${p.cargo[g]}</td>
        <td>${tradeButton(g,1)}</td><td>${tradeButton(g,-1)}</td></tr>`).join('')}</tbody></table>
        <p>${t.change} <b>${signed(change)}</b></p>${day===0?`<small>${t.hint}</small>`:''}`
      case 'build':return `<p>${built?t[built]+' ✓':t.site}</p>
        ${built?'':`<div class="choices">${['west','east'].map(id=>`<button id="${id}" data-site="${id}" aria-pressed="${site===id}">${t[id]}</button>`).join('')}</div>
        <button id="build" class="order" ${disabled(p.cash<100)}>${t.berth} −100</button>`}
        <p>${t.rebate}</p>`
      case 'log':return `<p>${t.change} ${signed(change)}</p>
        ${trip?`<p>${t.trip} · ${t[trip.from]} → ${trip.lost?t.rescued:t[trip.to]} · ${trip.days} ${t.days} · ${signed(-trip.fee)}</p>`:''}
        ${delivery?`<p>${t.rival} · ${t.day} ${delivery.day} · ${t[delivery.to]} · ${t[delivery.good]} × ${delivery.quantity}</p>`:''}
        <p>${t.help}</p><small>${t.session}</small> <button id="reset">${t.reset}</button>`
      case 'route':return `<b>${t.route}</b> · <small>${t.remote}</small>
        <div class="choices">${others.map(port=>`<button id="${port.id}" data-to="${port.id}" aria-pressed="${port.id===to}">
        <b>${t[port.id]}</b><small>${GOODS.map(g=>t[g]+' '+price(port,g)).join(' · ')}</small></button>`).join('')}</div>
        ${['coast','outer'].map(id=>{
          const q=forecast(p.port,to,id,day)
          return `<button class="lane" id="${id}" data-route="${id}" aria-pressed="${route===id}" ${disabled(funded&&id==='outer')}>
          <b>${t[id]} · ${q.days} ${t.days}</b> ${funded?'':t.cash+' −'+q.fee}
          <small>${t.risk} ${q.risk}%</small></button>`
        }).join('')}
        <label><input type="checkbox" id="auto" ${world.auto?'checked':''}> ${t.auto}</label>
        <button class="order" id="sail" ${disabled(!funded&&p.cash<forecast(p.port,to,route,day).fee)}>${funded?t.funded:t.sail+' → '+t[to]}</button>`
    }
  }
  game.innerHTML=`
    <header><div class="watch"><b>${t[p.port]}</b><span>${t.day} ${day}</span><button id="wait">${t.wait}</button></div>
    <div class="purse" aria-live="polite"><span title="${t.cash}">${icon('cash')}${p.cash}</span>
    <span title="${t.hold}">${icon('hold')}${used} / ${p.capacity}</span>
    <select id="lang" aria-label="Language">${Object.entries(languages).map(([id,name])=>`<option value="${id}" ${lang===id?'selected':''}>${name}</option>`).join('')}</select></div></header>
    <aside>${['zoomIn','zoomOut','center','view'].map(instrument).join('')}</aside>
    <nav>${['market','route','build','log'].map(id=>`<button id="tab-${id}" data-panel="${id}" aria-pressed="${panel===id}">${icon(id)}${label(id)}</button>`).join('')}</nav>
    ${panel?`<section class="${panel}"><h2>${icon(panel)} ${label(panel)} ${instrument('close')}</h2>${content()}</section>`:''}`
  harbor.update(p.port,built,panel==='build'?site:null,panel==='build'?'berth':panel,world.rescued)
  if(focus) document.getElementById(focus)?.focus({preventScroll:true})
}
function pick(id) {
  if(game.classList.contains('quiet')) return
  if(id==='west'||id==='east') site=id
  else panel=(id==='berth'?'build':id)||''
  render()
}
function close() {
  const previous=panel
  panel=''
  game.classList.remove('quiet')
  render('tab-'+previous)
}
game.onchange=e=>{
  if(e.target.id==='lang') {
    lang=e.target.value
    render('lang')
  }
}
game.onclick=e=>{
  const target=e.target.closest('button,input')
  if(!target) return
  const {id,dataset}=target
  if(id==='close') return close()
  if(id==='center') return harbor.home()
  if(id==='view') return game.classList.toggle('quiet')
  if(id==='zoomIn'||id==='zoomOut') return harbor.scale(id==='zoomIn'?1.2:1/1.2)
  if(dataset.panel) {
    panel=panel===dataset.panel?'':dataset.panel
    if(panel==='build') {
      harbor.home()
      site=world.berthSites[world.player.port]||'west'
      if(innerHeight>innerWidth) harbor.focusSite(site)
    }
  } else if(dataset.site) {
    site=dataset.site
    if(innerHeight>innerWidth) harbor.focusSite(site)
  }
  else if(dataset.to) to=dataset.to
  else if(dataset.route) route=dataset.route
  else if(id==='reset') {
    if(!confirm(catalog[lang].confirm)) return
    world=start()
    to='haven';route='coast';site='west';change=0;panel=''
    harbor.home()
  } else {
    let command={type:id}
    if(id==='auto') command.enabled=target.checked
    if(id==='sail') command={type:id,to,route}
    if(id==='build') command.site=site
    if(dataset.trade) command={type:'trade',good:dataset.trade,quantity:Number(target.value)}
    const next=step(world,command)
    if(!next) throw Error('Unexpected rejected action '+id)
    change=next.player.cash-world.player.cash
    world=next
    if(id==='sail') panel='log'
  }
  render(id)
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') close()
})
try {
  harbor=await createHarbor(canvas,pick)
  render()
} catch(error) {
  console.error(error)
  const link=document.querySelector('#fallback')
  link.textContent=catalog[lang].error
  link.hidden=false
}
