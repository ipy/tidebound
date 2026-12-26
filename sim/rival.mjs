// E1-C Rival: pure trade planning over visible port stocks and marginal prices.
// No imports, DOM, system time, locale, network or random calls.

const PORTS = ['saltbay', 'haven', 'reed'];
const GOODS = ['salt', 'fish', 'grain'];
const CHARTER_FEE = 8;
const BASE_PRICE = 32;
const MIN_PRICE = 4;

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isKnownPort(id) {
  return typeof id === 'string' && PORTS.includes(id);
}

function isValidStock(stock) {
  return (
    stock !== null &&
    typeof stock === 'object' &&
    GOODS.every((good) => isNonNegativeInteger(stock[good]))
  );
}

function isValidPorts(ports) {
  if (!Array.isArray(ports) || ports.length !== PORTS.length) {
    return false;
  }
  return ports.every(
    (port, index) =>
      port !== null &&
      typeof port === 'object' &&
      port.id === PORTS[index] &&
      isValidStock(port.stock),
  );
}

function isValidTrader(trader) {
  if (trader === null || typeof trader !== 'object') {
    return false;
  }
  if (!isKnownPort(trader.port)) {
    return false;
  }
  if (!isNonNegativeInteger(trader.cash) || !isNonNegativeInteger(trader.capacity)) {
    return false;
  }
  if (trader.cargo === null || typeof trader.cargo !== 'object') {
    return false;
  }
  return GOODS.every((good) => isNonNegativeInteger(trader.cargo[good]));
}

function priceAt(stock) {
  return Math.max(MIN_PRICE, BASE_PRICE - Math.floor(stock / 3));
}

function unitBuyCost(stock, offset) {
  return priceAt(stock - offset);
}

function unitSellRevenue(stock, offset) {
  return priceAt(stock + offset) - 1;
}

function cargoTotal(trader) {
  return GOODS.reduce((sum, good) => sum + trader.cargo[good], 0);
}

function findPort(ports, id) {
  return ports.find((port) => port.id === id);
}

function bestForPair(fromPort, toPort, good, room, cash) {
  const originStock = fromPort.stock[good];
  const destinationStock = toPort.stock[good];
  const maxQuantity = Math.min(originStock, room);
  if (maxQuantity <= 0) {
    return null;
  }

  let cost = 0;
  let revenue = 0;
  let best = null;

  for (let quantity = 1; quantity <= maxQuantity; quantity += 1) {
    cost += unitBuyCost(originStock, quantity - 1);
    revenue += unitSellRevenue(destinationStock, quantity);
    if (cost + CHARTER_FEE > cash) {
      break;
    }
    const profit = revenue - cost - CHARTER_FEE;
    if (profit > 0 && (best === null || profit > best.profit)) {
      best = { quantity, profit };
    }
  }

  return best;
}

export function plan(ports, trader) {
  if (!isValidPorts(ports) || !isValidTrader(trader)) {
    return null;
  }
  const fromPort = findPort(ports, trader.port);
  if (fromPort === undefined) {
    return null;
  }
  const room = trader.capacity - cargoTotal(trader);
  if (room <= 0) {
    return null;
  }

  let best = null;

  for (const toPort of ports) {
    if (toPort.id === trader.port) {
      continue;
    }
    for (const good of GOODS) {
      const outcome = bestForPair(fromPort, toPort, good, room, trader.cash);
      if (outcome === null) {
        continue;
      }
      if (best === null || outcome.profit > best.profit) {
        best = {
          to: toPort.id,
          good,
          quantity: outcome.quantity,
          profit: outcome.profit,
        };
      }
    }
  }

  return best;
}
