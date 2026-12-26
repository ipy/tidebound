import test from 'node:test';
import assert from 'node:assert/strict';
import { createPorts, price, trade, produce, PORT_IDS, GOODS } from '../sim/market.mjs';

function traderAt(port, overrides = {}) {
  return {
    port,
    cash: 320,
    capacity: 20,
    cargo: { salt: 0, fish: 0, grain: 0 },
    ...overrides,
  };
}

function snapshot(value) {
  return JSON.parse(JSON.stringify(value));
}

function totalGoods(port, trader, good) {
  return port.stock[good] + trader.cargo[good];
}

function usedCapacity(trader) {
  return GOODS.reduce((sum, good) => sum + trader.cargo[good], 0);
}

test('createPorts returns fresh ports in fixed order with fixed starting rows', () => {
  const ports = createPorts();
  assert.deepEqual(ports.map((p) => p.id), PORT_IDS);
  assert.deepEqual(ports.map((p) => p.id), ['saltbay', 'haven', 'reed']);
  assert.deepEqual(ports.map((p) => p.stock), [
    { salt: 80, fish: 12, grain: 30 },
    { salt: 10, fish: 80, grain: 30 },
    { salt: 30, fish: 12, grain: 80 },
  ]);

  ports[0].stock.salt = 0;
  const again = createPorts();
  assert.equal(again[0].stock.salt, 80);
  assert.notEqual(again[0], ports[0]);
  assert.notEqual(again[0].stock, ports[0].stock);
});

test('price follows max(4, 32 - floor(stock / 3)) at marginal thresholds', () => {
  const port = { id: 'saltbay', stock: { salt: 0, fish: 12, grain: 30 } };
  const cases = [
    [0, 32],
    [1, 32],
    [2, 32],
    [3, 31],
    [5, 31],
    [6, 30],
    [30, 22],
    [80, 6],
    [84, 4],
    [95, 4],
    [120, 4],
  ];
  for (const [stock, expected] of cases) {
    port.stock.salt = stock;
    assert.equal(price(port, 'salt'), expected, `stock ${stock}`);
  }
  assert.equal(price({ id: 'haven', stock: { salt: 10, fish: 80, grain: 30 } }, 'fish'), 6);
});

test('buy chargers each unit at the price before removal', () => {
  const ports = createPorts();
  const port = ports[0];
  const trader = traderAt('saltbay', { cash: 100 });
  // salt 80 -> 79 -> 78 -> 77 prices are 6, 6, 6, 7.
  assert.equal(trade(port, trader, 'salt', 4), true);
  assert.equal(port.stock.salt, 76);
  assert.equal(trader.cargo.salt, 4);
  assert.equal(trader.cash, 100 - (6 + 6 + 6 + 7));
});

test('sell earns the price after addition minus one per unit', () => {
  const ports = createPorts();
  const port = ports[0];
  const trader = traderAt('saltbay', {
    cargo: { salt: 4, fish: 0, grain: 0 },
    cash: 0,
  });
  // stock 80 -> 81 -> 82 -> 83 -> 84: prices 5,5,5,4 minus 1 each.
  assert.equal(trade(port, trader, 'salt', -4), true);
  assert.equal(port.stock.salt, 84);
  assert.equal(trader.cargo.salt, 0);
  assert.equal(trader.cash, (5 - 1) + (5 - 1) + (5 - 1) + (4 - 1));
  assert.equal(trader.cash, 15);
});

test('a round trip cannot profit', () => {
  const ports = createPorts();
  const port = ports[0];
  const trader = traderAt('saltbay', { cash: 1000 });
  assert.equal(trade(port, trader, 'salt', 10), true);
  const afterBuy = trader.cash;
  assert.ok(afterBuy < 1000);
  assert.equal(trade(port, trader, 'salt', -10), true);
  assert.equal(trader.cash, 1000 - 10);
  assert.equal(port.stock.salt, 80);
  assert.equal(trader.cargo.salt, 0);
});

test('trade rejects invalid ids, wrong port, zero and unsafe quantities', () => {
  const port = createPorts()[0];
  const trader = traderAt('saltbay');
  const badCalls = [
    [port, trader, 'silk', 1],
    [port, trader, undefined, 1],
    [{ id: 'atlantis', stock: { salt: 10, fish: 10, grain: 10 } }, trader, 'salt', 1],
    [port, traderAt('haven'), 'salt', 1],
    [port, trader, 'salt', 0],
    [port, trader, 'salt', 1.5],
    [port, trader, 'salt', NaN],
    [port, trader, 'salt', Infinity],
    [port, trader, 'salt', Number.MAX_SAFE_INTEGER + 1],
    [port, trader, 'salt', -1.5],
  ];
  for (const args of badCalls) {
    const beforePort = snapshot(port);
    const beforeTrader = snapshot(trader);
    assert.equal(trade(...args), false);
    assert.deepEqual(snapshot(port), beforePort);
    assert.deepEqual(snapshot(trader), beforeTrader);
  }
});

test('trade rejects insufficient cash, stock, cargo or room atomically', () => {
  const ports = createPorts();
  const port = ports[0];

  {
    const trader = traderAt('saltbay', { cash: 5 });
    const beforePort = snapshot(port);
    const beforeTrader = snapshot(trader);
    assert.equal(trade(port, trader, 'salt', 1), false); // price 6
    assert.deepEqual(snapshot(port), beforePort);
    assert.deepEqual(snapshot(trader), beforeTrader);
  }
  {
    const trader = traderAt('saltbay');
    const beforePort = snapshot(port);
    const beforeTrader = snapshot(trader);
    assert.equal(trade(port, trader, 'salt', 81), false); // stock 80
    assert.deepEqual(snapshot(port), beforePort);
    assert.deepEqual(snapshot(trader), beforeTrader);
  }
  {
    const trader = traderAt('saltbay', { capacity: 3 });
    const beforePort = snapshot(port);
    const beforeTrader = snapshot(trader);
    assert.equal(trade(port, trader, 'salt', 4), false); // room 3
    assert.deepEqual(snapshot(port), beforePort);
    assert.deepEqual(snapshot(trader), beforeTrader);
  }
  {
    const trader = traderAt('saltbay', { capacity: 4, cargo: { salt: 0, fish: 3, grain: 0 } });
    const beforePort = snapshot(port);
    const beforeTrader = snapshot(trader);
    assert.equal(trade(port, trader, 'salt', 2), false); // only 1 slot free
    assert.deepEqual(snapshot(port), beforePort);
    assert.deepEqual(snapshot(trader), beforeTrader);
  }
  {
    const trader = traderAt('saltbay', { cargo: { salt: 1, fish: 0, grain: 0 } });
    const beforePort = snapshot(port);
    const beforeTrader = snapshot(trader);
    assert.equal(trade(port, trader, 'salt', -2), false); // only 1 cargo
    assert.deepEqual(snapshot(port), beforePort);
    assert.deepEqual(snapshot(trader), beforeTrader);
  }
  {
    const trader = traderAt('saltbay', { capacity: 0 });
    const beforePort = snapshot(port);
    assert.equal(trade(port, trader, 'salt', 1), false);
    assert.deepEqual(snapshot(port), beforePort);
  }
});

test('trade conserves goods and moves external coin exactly', () => {
  const ports = createPorts();
  const trader = traderAt('saltbay', { cash: 200 });
  const startSalt = totalGoods(ports[0], trader, 'salt');
  const startExternal = 200;

  assert.equal(trade(ports[0], trader, 'salt', 6), true);
  const spent = startExternal - trader.cash;
  assert.equal(totalGoods(ports[0], trader, 'salt'), startSalt);
  assert.ok(usedCapacity(trader) <= trader.capacity);

  assert.equal(trade(ports[0], trader, 'salt', -2), true);
  assert.equal(totalGoods(ports[0], trader, 'salt'), startSalt);
  assert.equal(trader.cargo.salt, 4);
  // Municipal market received `spent` and paid revenue back out.
  const revenue = trader.cash - (startExternal - spent);
  assert.ok(revenue > 0);
  assert.ok(trader.cash < startExternal);
});

test('produce adds specialty up to 100 without deleting excess and consumes others down to zero', () => {
  const ports = createPorts();
  produce(ports);
  assert.deepEqual(ports.map((p) => p.stock), [
    { salt: 84, fish: 11, grain: 29 },
    { salt: 9, fish: 84, grain: 29 },
    { salt: 29, fish: 11, grain: 84 },
  ]);

  const edge = [
    { id: 'saltbay', stock: { salt: 98, fish: 0, grain: 1 } },
    { id: 'haven', stock: { salt: 1, fish: 98, grain: 0 } },
    { id: 'reed', stock: { salt: 0, fish: 0, grain: 120 } },
  ];
  produce(edge);
  assert.deepEqual(edge.map((p) => p.stock), [
    { salt: 100, fish: 0, grain: 0 },
    { salt: 0, fish: 100, grain: 0 },
    { salt: 0, fish: 0, grain: 120 }, // above cap: no addition, excess preserved
  ]);
});

test('haven fish output requires at least one salt before consumption', () => {
  const withoutSalt = [
    { id: 'saltbay', stock: { salt: 50, fish: 12, grain: 30 } },
    { id: 'haven', stock: { salt: 0, fish: 50, grain: 30 } },
    { id: 'reed', stock: { salt: 30, fish: 12, grain: 50 } },
  ];
  produce(withoutSalt);
  assert.equal(withoutSalt[1].stock.salt, 0);
  assert.equal(withoutSalt[1].stock.fish, 50); // gated
  assert.equal(withoutSalt[1].stock.grain, 29);

  const withSalt = [
    { id: 'saltbay', stock: { salt: 50, fish: 12, grain: 30 } },
    { id: 'haven', stock: { salt: 1, fish: 50, grain: 30 } },
    { id: 'reed', stock: { salt: 30, fish: 12, grain: 50 } },
  ];
  produce(withSalt);
  assert.equal(withSalt[1].stock.salt, 0);
  assert.equal(withSalt[1].stock.fish, 54);
  assert.equal(withSalt[1].stock.grain, 29);
});

test('invalid production batch cannot partially advance the economy', () => {
  const ports = createPorts()
  assert.throws(() => produce([...ports,null]), TypeError)
  assert.deepEqual(ports,createPorts())
})
