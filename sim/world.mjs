import {createPorts, trade, produce} from './market.mjs'
import {depart} from './passage.mjs'
import {plan} from './rival.mjs'

function trader(cash, capacity) {
  return {port:'saltbay', cash, capacity, cargo:{salt:0, fish:0, grain:0}}
}

export function start() {
  return {
    ports:createPorts(), day:0, seed:1550, player:trader(320,20), rival:trader(220,10),
    berths:[], berthSites:{}, auto:false, rescued:false, transit:null, delivery:null, trip:null
  }
}

function daily(w) {
  const r = w.rival
  if (!w.transit) {
    const order = plan(w.ports,r)
    if (order) {
      const origin = w.ports.find(p => p.id === r.port)
      if (!trade(origin,r,order.good,order.quantity)) throw Error('Invalid rival purchase')
      r.cash -= 8
      w.transit = {...order, due:w.day+4}
    }
  }
  produce(w.ports)
  w.day++
  if (w.transit?.due === w.day) {
    const {to, good, quantity} = w.transit
    r.port = to
    const port = w.ports.find(p => p.id === to)
    if (!trade(port,r,good,-quantity)) throw Error('Invalid rival sale')
    w.delivery = {to, good, quantity, day:w.day}
    w.transit = null
  }
}

export function eligible(w) {
  return w.rescued || (w.player.cash < 4 && Object.values(w.player.cargo).every(n => n === 0))
}

function sail(w, {to,route}) {
  const p = w.player
  const destination = w.ports.find(port => port.id === to)
  if (!destination) return false
  const funded = eligible(w)
  const nextSeed = (Math.imul(w.seed,1664525) + 1013904223) >>> 0
  // A rescue charter is funded by the client and restricted to sheltered water.
  if (funded && route !== 'coast') return false
  const trip = depart(funded ? {...p,cash:100} : p,to,route,w.day,Math.floor(nextSeed/2**32*100))
  if (!trip) return false
  w.seed = nextSeed
  for (let i=0;i<trip.days;i++) daily(w)
  w.trip = trip
  if (trip.lost) {
    for (const key of Object.keys(p.cargo)) p.cargo[key] = 0
    w.rescued = true
    return true
  }
  p.port = to
  if (funded) {
    w.rescued = false
    p.cash += 40
    trip.fee = -40
  } else if (w.berths.includes(to)) {
    p.cash += 2
    trip.fee -= 2
  }
  if (w.auto) {
    for (const [good, amount] of Object.entries(p.cargo)) {
      if (amount && !trade(destination,p,good,-amount)) throw Error('Invalid automatic sale')
    }
  }
  return true
}

export function step(world, command) {
  const w = structuredClone(world)
  const p = w.player
  switch (command?.type) {
    case 'trade': {
      const port = w.ports.find(it => it.id === p.port)
      if (w.rescued || !trade(port,p,command.good,command.quantity)) return null
      break
    }
    case 'wait': daily(w); break
    case 'sail': if (!sail(w,command)) return null; break
    case 'build': {
      const site = command.site === undefined ? 'west' : command.site
      if (site !== 'west' && site !== 'east') return null
      if (p.cash < 100 || w.berths.includes(p.port)) return null
      p.cash -= 100
      w.berths.push(p.port)
      w.berthSites[p.port] = site
      break
    }
    case 'auto':
      if (typeof command.enabled !== 'boolean') return null
      w.auto = command.enabled
      break
    default: return null
  }
  return w
}
