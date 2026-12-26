# Simulation and client contracts | Experiment E1

## Decision record

Use dependency-free browser ES modules (.mjs) and Node built-in tests on Node 22+. This internal experiment values short iteration and deterministic replay. No server dependency, install or framework required. A synchronous command adapter is sufficient for three ports. Move it behind a worker before long catch-up. Future authority owns clock, visibility, validation and state. Never accept client-provided balances. Client sends intent and renders results. No DOM, system time, locale, network or random calls in simulation.

All quantities are integer units. IDs in fixed order are ports saltbay, haven, reed and goods salt, fish, grain. Plain JSON records. State is owned by the simulation. Helpers below may mutate their input only on success. Port = {id,stock:{salt,fish,grain}}. Trader = {port,cash,capacity,cargo:{salt,fish,grain}}. World ports is an array in fixed order. New player starts at saltbay with 320 coins, 20 slots and empty hold. Rival starts there with 220 coins and 10 slots.

## E1-A Market | sim/market.mjs and test/market.test.mjs

Export createPorts() returning fresh ports. Starting stock rows [80,12,30], [10,80,30], [30,12,80]. Export price(port,good) = max(4, 32 - floor(stock/3)). Export trade(port,trader,good,quantity) returning boolean. Positive quantity buys, negative sells. Reject invalid IDs, wrong port, zero or unsafe quantities, insufficient cash, stock, cargo or room atomically. Each unit bought costs price before removal. Each sold earns price after addition minus 1. No round-trip profit. Municipal market settles in external coin. Export produce(ports) once daily. Each port adds 4 of its specialty (salt,fish,grain respectively) up to 100 without deleting excess, consumes 1 of each other good down to zero. Haven fish output requires at least one salt before consumption. Test marginal prices, rejection, conservation and production.

## E1-B Passage | sim/passage.mjs and test/passage.test.mjs

Export forecast(from,to,route,day) returning {days,fee,risk} or null for invalid values. Distinct known ports, route 'outer' or 'coast', nonnegative safe integer day. Ring saltbay → haven → reed → saltbay. Outer takes 2 days clockwise, 3 reverse. Coast adds 2 days. Fee = 2 per day. Outer risk 25 percent in days 0..2 of a repeating 8-day weather cycle, otherwise 5. Coast risk 0. Export depart(trader,to,route,day,roll) where integer roll 0..99. Return null on invalid or insufficient cash, unchanged. Else charge fee, return {from,to,days,fee,risk,lost} with lost true if roll < risk. Caller handles elapsed days, arrival and loss. Test routes, day boundaries, invalid inputs, payment and loss.

## E1-C Rival | sim/rival.mjs and test/rival.test.mjs

Independent pure export plan(ports,trader) returning {to,good,quantity,profit} or null. Inputs as above with empty cargo. No imports. Evaluate every other port and good using the marginal formula in A, respecting cash including a fixed 8 coin charter fee, stock and capacity. Maximize strictly positive net profit, ties by port order, goods order then smaller quantity. No privileged future prices. Test exhaustion, price impact, changing opportunities, cash, no mutation and repeatability. Integration buys on departure, charges 8, delivers and sells after 4 days at actual price. Rival waits if no profitable plan.

## E1-D Coordinator | sim/world.mjs, test/world.test.mjs

Expose start() and step(world,command) returning a fresh world or null on rejection. Commands {type:'trade',good,quantity}, {type:'sail',to,route}, {type:'wait'}, {type:'build'}, {type:'auto',enabled}. Per day dispatch idle rival, produce, advance rival and settle arrival, then advance date. Use seeded integer PRNG per accepted voyage. Sail resolves whole trip. Loss removes cargo and ship. After rescue at origin the next crossing is a funded client delivery, empty hold, pays 40 and restores a chartered hull. No voluntary abandonment. Build once per port for 100 coins to add a berth reducing player passage fee to that destination by 2 via arrival rebate. Auto sells all cargo on successful arrival only. Expose trip outcome and last rival delivery. Cap history to latest reports. This limited delegation precedes true repeat routes. No persistence in E1.

## E1-E Presentation | index.html, ui/, test/catalog.test.mjs

Render current day, wallet, capacity, port stocks and next unit quotes, selectable destinations, time, weather risk, fee, berth, trade and voyage actions, rival and player reports, recovery, wait, automatic sale and reset with confirmation. Five locale dictionaries with equal keys, accessible native controls, responsive layout. Use original vector coastal illustration. E1 shows all prices to diagnose competition. Public release replaces remote quotes with dated observations.

## E1-F Distribution | package.json, scripts/, README.md, .gitignore

Build a static dist directory from an allowlist of index.html, ui and sim only. Serve dist on loopback for play. No repository-root web server. Runtime source is original. No third-party assets in E1.

### Integration clarifications for E1-A and D

Reject malformed production batches with a TypeError before applying any changes. An empty hold and fewer than 4 coins also qualify for the funded charter to prevent a stranded solvent vessel. Expose eligible(world) to presentation. No transport with free private freight. Show the signed change in cash on each action. Verify after spending all available funds. E1 uses one day per wait, with no real-time background clock.
