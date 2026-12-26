import test from 'node:test';
import assert from 'node:assert/strict';
import { plan } from '../sim/rival.mjs';

const GOODS = ['salt', 'fish', 'grain'];

function makePorts() {
  return [
    { id: 'saltbay', stock: { salt: 80, fish: 12, grain: 30 } },
    { id: 'haven', stock: { salt: 10, fish: 80, grain: 30 } },
    { id: 'reed', stock: { salt: 30, fish: 12, grain: 80 } },
  ];
}

function makeTrader(overrides = {}) {
  return {
    port: 'saltbay',
    cash: 220,
    capacity: 10,
    cargo: { salt: 0, fish: 0, grain: 0 },
    ...overrides,
  };
}

function deepFreeze(value) {
  if (value !== null && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      deepFreeze(value[key]);
    }
    Object.freeze(value);
  }
  return value;
}

function priceAt(stock) {
  return Math.max(4, 32 - Math.floor(stock / 3));
}

function buyCost(stock, quantity) {
  let total = 0;
  for (let offset = 0; offset < quantity; offset += 1) {
    total += priceAt(stock - offset);
  }
  return total;
}

function sellRevenue(stock, quantity) {
  let total = 0;
  for (let offset = 1; offset <= quantity; offset += 1) {
    total += priceAt(stock + offset) - 1;
  }
  return total;
}

test('chooses the most profitable port, good and quantity for the starting rival', () => {
  const result = plan(makePorts(), makeTrader());
  assert.deepEqual(result, { to: 'haven', good: 'salt', quantity: 10, profit: 182 });
});

test('respects cash including the fixed 8 coin charter fee', () => {
  assert.deepEqual(plan(makePorts(), makeTrader({ cash: 20 })), {
    to: 'haven',
    good: 'salt',
    quantity: 2,
    profit: 35,
  });
  assert.deepEqual(plan(makePorts(), makeTrader({ cash: 14 })), {
    to: 'haven',
    good: 'salt',
    quantity: 1,
    profit: 14,
  });
  assert.equal(plan(makePorts(), makeTrader({ cash: 13 })), null);
  assert.equal(plan(makePorts(), makeTrader({ cash: 8 })), null);
  assert.equal(plan(makePorts(), makeTrader({ cash: 0 })), null);
});

test('respects capacity, hold space and available stock', () => {
  assert.deepEqual(plan(makePorts(), makeTrader({ capacity: 1 })), {
    to: 'haven',
    good: 'salt',
    quantity: 1,
    profit: 14,
  });
  assert.equal(plan(makePorts(), makeTrader({ capacity: 0 })), null);

  const partialCargo = makeTrader({ cargo: { salt: 0, fish: 4, grain: 0 } });
  assert.deepEqual(plan(makePorts(), partialCargo), {
    to: 'haven',
    good: 'salt',
    quantity: 6,
    profit: 114,
  });

  const ports = makePorts();
  ports[0].stock.salt = 2;
  ports[1].stock.salt = 10;
  ports[0].stock.grain = 0;
  ports[0].stock.fish = 0;
  // At two units the local purchase price is already at its ceiling.
  assert.equal(plan(ports, makeTrader({ capacity: 10 })), null)
  // Even with ample room and cash the planner cannot drain scarce stock for profit.
  ports[0].stock.salt = 36
  const order = plan(ports, makeTrader({ capacity: 100, cash: 5000 }))
  assert.ok(order.quantity > 0 && order.quantity < 36)
});

test('accounts for price impact on both purchase and sale', () => {
  const ports = [
    { id: 'saltbay', stock: { salt: 95, fish: 0, grain: 0 } },
    { id: 'haven', stock: { salt: 50, fish: 0, grain: 0 } },
    { id: 'reed', stock: { salt: 50, fish: 0, grain: 0 } },
  ];
  const result = plan(ports, makeTrader({ capacity: 30 }));
  assert.deepEqual(result, { to: 'haven', good: 'salt', quantity: 21, profit: 121 });
  assert.ok(result.quantity < 30, 'stops before capacity when further units lose money');
  assert.equal(
    sellRevenue(50, result.quantity) - buyCost(95, result.quantity) - 8,
    result.profit,
  );
  assert.ok(
    sellRevenue(50, 30) - buyCost(95, 30) - 8 < result.profit,
    'naive full hold would earn less',
  );

  const richerOrigin = [
    { id: 'saltbay', stock: { salt: 83, fish: 12, grain: 30 } },
    { id: 'haven', stock: { salt: 10, fish: 80, grain: 30 } },
    { id: 'reed', stock: { salt: 30, fish: 12, grain: 80 } },
  ];
  assert.deepEqual(plan(richerOrigin, makeTrader()), {
    to: 'haven',
    good: 'salt',
    quantity: 10,
    profit: 192,
  });
});

test('breaks profit ties by port order, goods order, then smaller quantity', () => {
  const symmetric = [
    { id: 'saltbay', stock: { salt: 50, fish: 50, grain: 50 } },
    { id: 'haven', stock: { salt: 10, fish: 10, grain: 10 } },
    { id: 'reed', stock: { salt: 10, fish: 10, grain: 10 } },
  ];
  assert.deepEqual(plan(symmetric, makeTrader()), {
    to: 'haven',
    good: 'salt',
    quantity: 10,
    profit: 82,
  });

  const zeroMarginal = [
    { id: 'saltbay', stock: { salt: 14, fish: 0, grain: 0 } },
    { id: 'haven', stock: { salt: 0, fish: 0, grain: 0 } },
    { id: 'reed', stock: { salt: 0, fish: 0, grain: 0 } },
  ];
  const result = plan(zeroMarginal, makeTrader({ capacity: 30 }));
  assert.deepEqual(result, { to: 'haven', good: 'salt', quantity: 5, profit: 2 });
  assert.equal(
    sellRevenue(0, 6) - buyCost(14, 6) - 8,
    result.profit,
    'sixth unit adds zero profit and loses the smaller-quantity tie',
  );
});

test('returns null when all opportunities are exhausted or unprofitable', () => {
  const exhausted = [
    { id: 'saltbay', stock: { salt: 100, fish: 100, grain: 100 } },
    { id: 'haven', stock: { salt: 100, fish: 100, grain: 100 } },
    { id: 'reed', stock: { salt: 100, fish: 100, grain: 100 } },
  ];
  assert.equal(plan(exhausted, makeTrader()), null);

  const noSupply = [
    { id: 'saltbay', stock: { salt: 0, fish: 0, grain: 0 } },
    { id: 'haven', stock: { salt: 0, fish: 0, grain: 0 } },
    { id: 'reed', stock: { salt: 0, fish: 0, grain: 0 } },
  ];
  assert.equal(plan(noSupply, makeTrader()), null);

  const originDepleted = makePorts();
  originDepleted[0].stock.salt = 0;
  assert.equal(plan(originDepleted, makeTrader()), null);
});

test('reacts to changing opportunities without privileged future prices', () => {
  const ports = makePorts();
  ports[1].stock.salt = 100;
  assert.deepEqual(plan(ports, makeTrader()), {
    to: 'reed',
    good: 'salt',
    quantity: 10,
    profit: 115,
  });

  ports[2].stock.salt = 100;
  ports[2].stock.grain = 100;
  ports[2].stock.fish = 100;
  ports[1].stock.fish = 100;
  ports[1].stock.grain = 100;
  assert.equal(plan(ports, makeTrader()), null);
});

test('does not mutate inputs and is repeatable', () => {
  const ports = makePorts();
  const trader = makeTrader();
  const portsSnapshot = structuredClone(ports);
  const traderSnapshot = structuredClone(trader);
  deepFreeze(ports);
  deepFreeze(trader);

  const first = plan(ports, trader);
  const second = plan(ports, trader);
  const third = plan(structuredClone(portsSnapshot), structuredClone(traderSnapshot));

  assert.deepEqual(first, second);
  assert.deepEqual(first, third);
  assert.deepEqual(ports, portsSnapshot);
  assert.deepEqual(trader, traderSnapshot);
});

test('rejects malformed inputs with null', () => {
  assert.equal(plan(null, makeTrader()), null);
  assert.equal(plan(makePorts(), null), null);
  assert.equal(plan(makePorts().slice(0, 2), makeTrader()), null);
  assert.equal(plan(makePorts(), makeTrader({ port: 'unknown' })), null);
  assert.equal(plan(makePorts(), makeTrader({ cash: -1 })), null);
  assert.equal(plan(makePorts(), makeTrader({ cash: 1.5 })), null);
  assert.equal(plan(makePorts(), makeTrader({ capacity: -2 })), null);
  assert.equal(plan(makePorts(), makeTrader({ cargo: null })), null);

  const badPorts = makePorts();
  badPorts[1].stock.salt = -3;
  assert.equal(plan(badPorts, makeTrader()), null);
});

test('planned delivery realizes planned profit at unchanged actual prices after four days', () => {
  const ports = makePorts();
  const trader = makeTrader();
  const decision = plan(ports, trader);
  assert.ok(decision !== null);

  const buy = buyCost(ports[0].stock.salt, decision.quantity);
  const fee = 8;
  const cashAfterDeparture = trader.cash - buy - fee;
  assert.equal(buy, 72);
  assert.equal(cashAfterDeparture, 140);

  const destination = ports.find((port) => port.id === decision.to);
  const revenue = sellRevenue(destination.stock.salt, decision.quantity);
  const actualProfit = revenue - buy - fee;
  assert.equal(revenue, 262);
  assert.equal(actualProfit, decision.profit);
  assert.ok(actualProfit > 0);
});

test('dated plan sells at actual destination price when stock has changed', () => {
  const ports = makePorts();
  const trader = makeTrader();
  const decision = plan(ports, trader);
  assert.deepEqual(decision, { to: 'haven', good: 'salt', quantity: 10, profit: 182 });

  ports[1].stock.salt = 13;
  const revenue = sellRevenue(ports[1].stock.salt, decision.quantity);
  const actualProfit = revenue - buyCost(ports[0].stock.salt, decision.quantity) - 8;
  assert.equal(revenue, 252);
  assert.equal(actualProfit, 172);
  assert.ok(actualProfit < decision.profit);
});
