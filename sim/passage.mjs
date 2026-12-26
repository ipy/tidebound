// E1-B Passage: pure forecasts and departure fees for routes between ports.
// No DOM, system time, locale, network or random calls.

const PORTS = ['saltbay', 'haven', 'reed'];
const ROUTES = ['outer', 'coast'];
const OUTER_CLOCKWISE_DAYS = 2;
const REVERSE_EXTRA_DAYS = 1;
const COAST_EXTRA_DAYS = 2;
const FEE_PER_DAY = 2;
const WEATHER_CYCLE_DAYS = 8;
const STORM_WINDOW_DAYS = 3;
const OUTER_STORM_RISK = 25;
const OUTER_CALM_RISK = 5;
const COAST_RISK = 0;

function isKnownPort(id) {
  return typeof id === 'string' && PORTS.includes(id);
}

function isRoute(route) {
  return typeof route === 'string' && ROUTES.includes(route);
}

function isValidDay(day) {
  return Number.isSafeInteger(day) && day >= 0;
}

function isValidTrader(trader) {
  return (
    trader !== null &&
    typeof trader === 'object' &&
    isKnownPort(trader.port) &&
    Number.isSafeInteger(trader.cash) &&
    trader.cash >= 0
  );
}

function passageDays(fromIndex, toIndex, route) {
  const clockwise = (toIndex - fromIndex + PORTS.length) % PORTS.length === 1;
  let days = clockwise ? OUTER_CLOCKWISE_DAYS : OUTER_CLOCKWISE_DAYS + REVERSE_EXTRA_DAYS;
  if (route === 'coast') {
    days += COAST_EXTRA_DAYS;
  }
  return days;
}

function weatherRisk(route, day) {
  if (route === 'coast') {
    return COAST_RISK;
  }
  const phase = day % WEATHER_CYCLE_DAYS;
  return phase < STORM_WINDOW_DAYS ? OUTER_STORM_RISK : OUTER_CALM_RISK;
}

export function forecast(from, to, route, day) {
  if (!isKnownPort(from) || !isKnownPort(to) || from === to) {
    return null;
  }
  if (!isRoute(route) || !isValidDay(day)) {
    return null;
  }
  const days = passageDays(PORTS.indexOf(from), PORTS.indexOf(to), route);
  return {
    days,
    fee: FEE_PER_DAY * days,
    risk: weatherRisk(route, day),
  };
}

export function depart(trader, to, route, day, roll) {
  if (!isValidTrader(trader)) {
    return null;
  }
  if (!Number.isInteger(roll) || roll < 0 || roll > 99) {
    return null;
  }
  const quote = forecast(trader.port, to, route, day);
  if (quote === null) {
    return null;
  }
  if (trader.cash < quote.fee) {
    return null;
  }
  trader.cash -= quote.fee;
  return {
    from: trader.port,
    to,
    days: quote.days,
    fee: quote.fee,
    risk: quote.risk,
    lost: roll < quote.risk,
  };
}
