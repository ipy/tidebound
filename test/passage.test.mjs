import assert from 'node:assert/strict';
import test from 'node:test';
import { depart, forecast } from '../sim/passage.mjs';

const PORTS = ['saltbay', 'haven', 'reed'];

function makeTrader(overrides = {}) {
  return {
    port: 'saltbay',
    cash: 320,
    capacity: 20,
    cargo: { salt: 0, fish: 0, grain: 0 },
    ...overrides,
  };
}

test('forecast: outer ring is 2 days clockwise and 3 days reverse in the fixed order', () => {
  const expected = {
    'saltbay>haven': 2,
    'haven>reed': 2,
    'reed>saltbay': 2,
    'saltbay>reed': 3,
    'reed>haven': 3,
    'haven>saltbay': 3,
  };
  for (const [pair, days] of Object.entries(expected)) {
    const [from, to] = pair.split('>');
    assert.deepEqual(forecast(from, to, 'outer', 5), { days, fee: days * 2, risk: 5 });
  }
});

test('forecast: coast adds 2 days on every leg and has zero risk regardless of day', () => {
  for (const from of PORTS) {
    for (const to of PORTS) {
      if (from === to) continue;
      const outer = forecast(from, to, 'outer', 0);
      const coast = forecast(from, to, 'coast', 0);
      assert.equal(coast.days, outer.days + 2);
      assert.equal(coast.fee, coast.days * 2);
      assert.equal(coast.risk, 0);
      for (const day of [0, 1, 2, 3, 7, 8, 11, 100]) {
        assert.equal(forecast(from, to, 'coast', day).risk, 0);
      }
    }
  }
});

test('forecast: outer risk is 25 in days 0..2 of each repeating 8-day cycle, otherwise 5', () => {
  const calm = [3, 4, 5, 6, 7, 11, 12, 13, 14, 15, 19, 23, 27, 39];
  for (let day = 0; day <= 42; day += 1) {
    const quote = forecast('haven', 'reed', 'outer', day);
    assert.equal(quote.risk, day % 8 < 3 ? 25 : 5, `day ${day}`);
  }
  for (const day of calm) {
    assert.equal(forecast('saltbay', 'haven', 'outer', day).risk, 5, `day ${day}`);
  }
  assert.equal(forecast('saltbay', 'haven', 'outer', 0).risk, 25);
  assert.equal(forecast('saltbay', 'haven', 'outer', 7).risk, 5);
  assert.equal(forecast('saltbay', 'haven', 'outer', 8).risk, 25);
  assert.equal(forecast('saltbay', 'reed', 'outer', 0).risk, 25);
});

test('forecast: large day values follow the same 8-day cycle', () => {
  const day = 1000;
  assert.equal(forecast('saltbay', 'haven', 'outer', day).risk, day % 8 < 3 ? 25 : 5);
  assert.deepEqual(forecast('saltbay', 'haven', 'outer', day), forecast('saltbay', 'haven', 'outer', day % 8));
});

test('forecast: rejects invalid values with null', () => {
  const invalid = [
    ['saltbay', 'saltbay', 'outer', 0],
    ['saltbay', 'nowhere', 'outer', 0],
    ['nowhere', 'haven', 'coast', 0],
    ['saltbay', 'haven', 'shore', 0],
    ['saltbay', 'haven', 'OUTER', 0],
    ['saltbay', 'haven', null, 0],
    ['saltbay', 'haven', 'outer', -1],
    ['saltbay', 'haven', 'outer', 1.5],
    ['saltbay', 'haven', 'outer', NaN],
    ['saltbay', 'haven', 'outer', Infinity],
    ['saltbay', 'haven', 'outer', '0'],
    ['saltbay', 'haven', 'outer', null],
    ['saltbay', 'haven', 'outer', undefined],
    ['saltbay', 'haven', 'outer', 2 ** 53],
    ['Saltbay', 'haven', 'outer', 0],
    [null, 'haven', 'outer', 0],
    ['saltbay', undefined, 'outer', 0],
    [{}, 'haven', 'outer', 0],
    [['saltbay'], 'haven', 'outer', 0],
  ];
  for (const args of invalid) {
    assert.equal(forecast(...args), null, `expected null for ${JSON.stringify(args)}`);
  }
});

test('depart: charges the exact fare and reports the passage outcome', () => {
  const trader = makeTrader({ cash: 20 });
  const outcome = depart(trader, 'haven', 'outer', 5, 99);
  assert.deepEqual(outcome, {
    from: 'saltbay',
    to: 'haven',
    days: 2,
    fee: 4,
    risk: 5,
    lost: false,
  });
  assert.equal(trader.cash, 16);
  assert.equal(trader.port, 'saltbay');
  assert.deepEqual(trader.cargo, { salt: 0, fish: 0, grain: 0 });
  assert.equal(trader.capacity, 20);
});

test('depart: fare is charged for coast at 2 per day and leaves origin trade data intact', () => {
  // Counterclockwise from Reed costs an extra day.
  const trader = makeTrader({ port: 'reed', cash: 10, cargo: { salt: 3, fish: 0, grain: 1 } });
  const outcome = depart(trader, 'haven', 'coast', 0, 0);
  assert.deepEqual(outcome, {
    from: 'reed',
    to: 'haven',
    days: 5,
    fee: 10,
    risk: 0,
    lost: false,
  });
  assert.equal(trader.cash, 0);
  assert.equal(trader.port, 'reed');
  assert.deepEqual(trader.cargo, { salt: 3, fish: 0, grain: 1 });

  // Reed to Salt Bay is clockwise.
  const reverse = makeTrader({ port: 'reed', cash: 25 });
  assert.deepEqual(depart(reverse, 'saltbay', 'coast', 1, 0), {
    from: 'reed',
    to: 'saltbay',
    days: 4,
    fee: 8,
    risk: 0,
    lost: false,
  });
  assert.equal(reverse.cash, 17);
});

test('depart: loss uses roll < risk strictly', () => {
  // Outer sunny day: risk 5, rolls 0..4 lost, 5..99 safe.
  for (const [roll, lost] of [[0, true], [4, true], [5, false], [6, false], [99, false]]) {
    const trader = makeTrader({ cash: 4 });
    const outcome = depart(trader, 'haven', 'outer', 5, roll);
    assert.equal(outcome.risk, 5);
    assert.equal(outcome.lost, lost, `roll ${roll}`);
    assert.equal(trader.cash, 0);
  }
  // Outer storm day: risk 25, rolls 0..24 lost, 25..99 safe.
  for (const [roll, lost] of [[0, true], [24, true], [25, false], [99, false]]) {
    const trader = makeTrader({ cash: 4 });
    const outcome = depart(trader, 'haven', 'outer', 0, roll);
    assert.equal(outcome.risk, 25);
    assert.equal(outcome.lost, lost, `roll ${roll}`);
    assert.equal(trader.cash, 0);
  }
  // Coast never loses, even on the lowest roll (saltbay -> haven: 4 days, 8 coins).
  const coastTrader = makeTrader({ cash: 40 });
  assert.equal(depart(coastTrader, 'haven', 'coast', 0, 0).lost, false);
  assert.equal(coastTrader.cash, 32);
});

test('depart: exact fare succeeds and one coin short is rejected without mutation', () => {
  const exact = makeTrader({ cash: 6 });
  assert.deepEqual(depart(exact, 'reed', 'outer', 3, 50), {
    from: 'saltbay',
    to: 'reed',
    days: 3,
    fee: 6,
    risk: 5,
    lost: false,
  });
  assert.equal(exact.cash, 0);

  const short = makeTrader({ cash: 5 });
  assert.equal(depart(short, 'reed', 'outer', 3, 50), null);
  assert.deepEqual(short, makeTrader({ cash: 5 }));
});

test('depart: invalid roll is rejected without mutation', () => {
  for (const roll of [-1, 100, 1.5, NaN, Infinity, '10', null, undefined]) {
    const trader = makeTrader({ cash: 50 });
    assert.equal(depart(trader, 'haven', 'outer', 5, roll), null, `roll ${String(roll)}`);
    assert.deepEqual(trader, makeTrader({ cash: 50 }));
  }
});

test('depart: invalid route, destination, day or trader is rejected without mutation', () => {
  const cases = [
    (t) => depart(t, 'saltbay', 'outer', 5, 0),
    (t) => depart(t, 'nowhere', 'outer', 5, 0),
    (t) => depart(t, 'haven', 'shore', 5, 0),
    (t) => depart(t, 'haven', 'outer', -1, 0),
    (t) => depart(t, 'haven', 'outer', 2.5, 0),
    (t) => depart(t, 'haven', 'outer', '5', 0),
    (t) => depart(t, 'haven', 'coast', 2 ** 53, 0),
  ];
  for (const call of cases) {
    const trader = makeTrader({ cash: 50 });
    assert.equal(call(trader), null);
    assert.deepEqual(trader, makeTrader({ cash: 50 }));
  }

  const badTraders = [
    null,
    undefined,
    {},
    makeTrader({ port: 'nowhere' }),
    makeTrader({ port: undefined }),
    makeTrader({ cash: -1 }),
    makeTrader({ cash: 4.5 }),
    makeTrader({ cash: NaN }),
    makeTrader({ cash: '320' }),
    makeTrader({ cash: Infinity }),
  ];
  for (const trader of badTraders) {
    const snapshot = structuredClone(trader);
    assert.equal(depart(trader, 'haven', 'outer', 5, 0), null, JSON.stringify(trader));
    assert.deepEqual(trader, snapshot);
  }
});

test('depart: repeated calls are deterministic and only charge on success', () => {
  const a = makeTrader({ cash: 20 });
  const b = makeTrader({ cash: 20 });
  const sequence = [
    ['haven', 'outer', 0, 10],
    ['reed', 'coast', 0, 0],
    ['saltbay', 'outer', 0, 0],
    ['reed', 'outer', 3, 7],
  ];
  for (const [to, route, day, roll] of sequence) {
    assert.deepEqual(depart(a, to, route, day, roll), depart(b, to, route, day, roll));
  }
  assert.equal(a.cash, b.cash);
  // Departure does not move the trader, so every fare is charged from saltbay:
  // saltbay -> haven outer 4, saltbay -> reed coast 10, self-passage 0, saltbay -> reed outer 6.
  assert.equal(a.cash, 0);
});
