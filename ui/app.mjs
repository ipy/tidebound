import {start, step, eligible} from '../sim/world.mjs'
import {GOODS, price} from '../sim/market.mjs'
import {forecast} from '../sim/passage.mjs'
import {languages, catalog} from './catalog.mjs'

const game = document.querySelector('#game')
const language = document.querySelector('#lang')
for (const [code,name] of Object.entries(languages)) language.add(new Option(name,code))
let world = start()
let to = 'haven'
let route = 'coast'
let change = 0
const disabled = value => value ? 'disabled' : ''
const signed = n => n > 0 ? '+'+n : String(n)

function render() {
  const t = catalog[language.value]
  document.documentElement.lang = language.value
  document.title = t.title
  document.querySelector('h1').textContent = '⚓︎ '+t.title
  const {player:p,ports,trip,delivery,day,berths} = world
  const here = ports.find(port=>port.id===p.port)
  const others = ports.filter(port=>port!==here)
  const funded = eligible(world)
  const used = Object.values(p.cargo).reduce((a,b)=>a+b)
  if (funded) route = 'coast'
  if (to===p.port) to = others[0].id
  const fare = forecast(p.port,to,route,day)
  const built = berths.includes(p.port)
  function tradeButton(good,quantity) {
    const name = quantity>0 ? 'buy' : 'sell'
    const preview = step(world,{type:'trade',good,quantity})
    const adjusted = {...here,stock:{...here.stock,[good]:here.stock[good]+1}}
    const quote = quantity>0 ? price(here,good) : price(adjusted,good)-1
    return `<button id="${name}-${good}" data-trade="${good}" value="${quantity}"
      aria-label="${t[name]} ${t[good]} ${quote}" ${disabled(!preview)}>${t[name]} ${quote}</button>`
  }
  game.innerHTML = `
  <div class="stats"><b>${t.day} ${day}</b><span>${t.cash} <b>${p.cash}</b></span>
    <span>${t.hold} <b>${used} / ${p.capacity}</b></span>
    <button id="wait">${t.wait}</button></div>
  <div class="columns"><div>
    <div class="scene"><h2>${t[p.port]}</h2></div>
    <section>
      <table><thead><tr><th>${t.stock}</th><th>${t.hold}</th><th colspan="2">${t.cash}</th></tr></thead>
      <tbody>${GOODS.map(g=>`<tr><th>${t[g]} · ${here.stock[g]}</th><td>${p.cargo[g]}</td>
      <td>${tradeButton(g,1)}</td><td>${tradeButton(g,-1)}</td></tr>`).join('')}</tbody></table>
      <div class="build"><button id="build" ${disabled(built||p.cash<100)}>${t.berth} ${built?'✓':'−100'}</button>
      <small>${t.rebate}</small></div>
    </section></div>
    <div><section>
      <h3>${t.route}</h3>
      <small>${t.remote}</small>
      <div class="choices">${others.map(port=>`<button id="${port.id}" data-to="${port.id}" aria-pressed="${port.id===to}">
      <b>${t[port.id]}</b><small>${GOODS.map(g=>t[g]+' '+price(port,g)).join(' · ')}</small></button>`).join('')}</div>
      ${['coast','outer'].map(id=>{
        const q = forecast(p.port,to,id,day)
        return `<button class="lane" id="${id}" data-route="${id}" aria-pressed="${route===id}" ${disabled(funded&&id==='outer')}>
        <b>${t[id]} · ${q.days} ${t.days}</b> ${funded?'':t.cash+' −'+q.fee}
        <small>${t.risk} ${q.risk}%</small></button>`
      }).join('')}
      <label><input type="checkbox" id="auto" ${world.auto?'checked':''}> ${t.auto}</label>
      <button id="sail" ${disabled(!funded&&p.cash<fare.fee)}>${funded?t.funded:t.sail+' → '+t[to]}</button>
    </section>
    <section class="log" aria-live="polite"><h3>${t.log} · ${t.change} ${signed(change)}</h3>
    ${trip?`<p>${t.trip} · ${t[trip.from]} → ${trip.lost?t.rescued:t[trip.to]} · ${trip.days} ${t.days} · ${signed(-trip.fee)}</p>`:`<p>${t.hint}</p>`}
    ${delivery?`<p>${t.rival} · ${t.day} ${delivery.day} · ${t[delivery.to]} · ${t[delivery.good]} × ${delivery.quantity}</p>`:''}
    </section></div></div>
    <footer>${t.session}<button id="reset">${t.reset}</button></footer>`
}

language.onchange = render
game.onclick = event => {
  const button = event.target.closest('button,input')
  if (!button) return
  const {id,dataset} = button
  if (dataset.to) to = dataset.to
  else if (dataset.route) route = dataset.route
  else if (id==='reset') {
    if (!confirm(catalog[language.value].confirm)) return
    world = start()
    to = 'haven'
    route = 'coast'
    change = 0
  } else {
    let command = {type:id}
    if (id==='auto') command.enabled = button.checked
    if (id==='sail') command = {type:id,to,route}
    if (dataset.trade) command = {type:'trade',good:dataset.trade,quantity:Number(button.value)}
    const next = step(world,command)
    if (!next) throw Error('Unexpected rejected action '+id)
    change = next.player.cash-world.player.cash
    world = next
  }
  render()
  document.getElementById(id)?.focus({preventScroll:true})
}
render()
