// E1-A market: deterministic municipal ports and trading.
// Port = { id, stock: { salt, fish, grain } }
// Trader = { port, cash, capacity, cargo: { salt, fish, grain } }

export const PORT_IDS = Object.freeze(['saltbay', 'haven', 'reed']);
export const GOODS = Object.freeze(['salt', 'fish', 'grain']);

const STARTING_STOCK = Object.freeze({
  saltbay: Object.freeze({ salt: 80, fish: 12, grain: 30 }),
  haven: Object.freeze({ salt: 10, fish: 80, grain: 30 }),
  reed: Object.freeze({ salt: 30, fish: 12, grain: 80 }),
});

const SPECIALTY = Object.freeze({
  saltbay: 'salt',
  haven: 'fish',
  reed: 'grain',
});

const MIN_PRICE = 4;
const BASE_PRICE = 32;
const STOCK_DIVISOR = 3;
const PRODUCE_AMOUNT = 4;
const STOCK_CAP = 100;

function priceAt(stock) {
  return Math.max(MIN_PRICE, BASE_PRICE - Math.floor(stock / STOCK_DIVISOR));
}

function isGood(value) {
  return GOODS.includes(value);
}

function isPortId(value) {
  return PORT_IDS.includes(value);
}

function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function validPort(port) {
  if (!port || typeof port !== 'object' || !isPortId(port.id)) return false;
  if (!port.stock || typeof port.stock !== 'object') return false;
  return GOODS.every((good) => isCount(port.stock[good]));
}

function validTrader(trader) {
  if (!trader || typeof trader !== 'object') return false;
  if (!isPortId(trader.port)) return false;
  if (!isCount(trader.cash) || !isCount(trader.capacity)) return false;
  if (!trader.cargo || typeof trader.cargo !== 'object') return false;
  return GOODS.every((good) => isCount(trader.cargo[good]));
}

export function createPorts() {
  return PORT_IDS.map((id) => ({
    id,
    stock: { ...STARTING_STOCK[id] },
  }));
}

export function price(port, good) {
  if (!port || typeof port !== 'object' || !port.stock) {
    throw new TypeError('Invalid port');
  }
  if (!isGood(good)) {
    throw new TypeError(`Invalid good: ${String(good)}`);
  }
  const stock = port.stock[good];
  if (!isCount(stock)) {
    throw new TypeError(`Invalid stock for ${good}`);
  }
  return priceAt(stock);
}

export function trade(port, trader, good, quantity) {
  if (!validPort(port) || !validTrader(trader)) return false;
  if (!isGood(good)) return false;
  if (trader.port !== port.id) return false;
  if (!Number.isSafeInteger(quantity) || quantity === 0) return false;

  const stock = port.stock[good];
  const cargo = trader.cargo[good];

  if (quantity > 0) {
    // Buy: pay price before each removal, receive cargo into free hold space.
    if (stock < quantity) return false;
    const used = GOODS.reduce((sum, g) => sum + trader.cargo[g], 0);
    if (used + quantity > trader.capacity) return false;

    let cost = 0;
    let remaining = stock;
    for (let i = 0; i < quantity; i += 1) {
      cost += priceAt(remaining);
      remaining -= 1;
    }
    if (cost > trader.cash) return false;

    port.stock[good] = remaining;
    trader.cargo[good] = cargo + quantity;
    trader.cash -= cost;
    return true;
  }

  // Sell: add each unit then earn price after addition minus one.
  const amount = -quantity;
  if (cargo < amount) return false;

  let revenue = 0;
  let next = stock;
  for (let i = 0; i < amount; i += 1) {
    next += 1;
    revenue += priceAt(next) - 1;
  }

  port.stock[good] = next;
  trader.cargo[good] = cargo - amount;
  trader.cash += revenue;
  return true;
}

export function produce(ports) {
  if (!Array.isArray(ports) || !ports.every(validPort)) {
    throw new TypeError('Invalid production batch');
  }
  for (const port of ports) {
    const specialty = SPECIALTY[port.id];
    const stock = port.stock;
    // Haven fish output requires at least one salt before consumption.
    const canProduce = port.id !== 'haven' || stock.salt >= 1;
    for (const good of GOODS) {
      if (good === specialty) {
        if (canProduce && stock[good] < STOCK_CAP) {
          stock[good] = Math.min(STOCK_CAP, stock[good] + PRODUCE_AMOUNT);
        }
      } else if (stock[good] > 0) {
        stock[good] -= 1;
      }
    }
  }
  return ports;
}
