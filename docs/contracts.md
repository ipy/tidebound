# Simulation and client contracts | E1 baseline and E2 proposals

These contracts govern the E1 console. The [regional release contract](regional-release.md) governs the game at index.html.

[V0.4](harbor-runtime.md) supersedes the dependency-free build, interface, deployment allowlist and berth command sections for the current harbor client. E1 remains the baseline for the economy.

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

## E2 first increment | Quotes, captain orders and earnings

Proposed experiment only. No E2 code has shipped. Interface and visual work remain exclusively with the primary agent. The E1 console must not set the art direction.

These contracts override E1-C's no-import constraint. Preserve E1 prices, ordering and six-salt example. Commit reviewed milestones after checks and push normally to origin/main. Never force an update.

- E2.0 quote module (integration). sim/quotes.mjs exports buyAt(stock) and sellAt(stock), per unit immediately before the action, and total(stock,quantity) returning a positive expense for positive purchases and positive proceeds for negative sales. Reject invalid stocks and quantities and insufficient stock. Market, rival and UI share these rates.
- E2.3 policy writer owns sim/captain.mjs and test/captain.test.mjs. Export decide(ports,trader,to,fee,limits) pure on valid empty trader inputs. Limits = {reserve,maxBuy,minSell}, integer silver, per unit bounds inclusive. Use buyAt and sellAt from ./quotes.mjs. Evaluate each homogeneous cargo in salt, fish, grain order and all feasible sizes up to capacity. Require cash after full fare and purchase >= reserve, every marginal purchase <= maxBuy, every marginal forecast sale >= minSell. Pick greatest positive net gain before rebates, first good then smaller lot for ties. Return {good,quantity,cost,expected} where expected is total gross sale or {reason} in priority reserve (insufficient even for fare), supply (nothing available), limits (no first unit meets both price limits), funds (no eligible unit affordable after reserve and fare), margin (no strictly profitable trade). Test boundaries, decisions, adverse stock, purity and reasons.
- E2.3 integration owns sim/world.mjs and test/world.test.mjs. New command {type:'delegate',to,legs,reserve,maxBuy,minSell}. Require distinct port, 1–12 legs, reserve 0–999999, price limits 1–32, safe integers, empty hold and no rescue. Alternate current and selected port on coastal passages only. Replan before each leg. Run existing daily rival and production, honor berth rebate. Ignore auto sale during orders and restore its setting. On arrival sell only units meeting the floor. Stop with cargo retained on price breach. No early cash credit or simulated profit. Never advance on rejected order.
- E2.5 reporting. Persist only latest w.report = {reason,legs,delta,days} for delegated orders. Reasons include policy reasons plus complete and floor. Each leg records {from,to,good,quantity,cost,expected,fee,sold,revenue,days}. Delta is actual cash change including unsold purchases. Show realized net only for fully sold legs, retained quantity otherwise. Compare projected and realized proceeds. Expose a localized form with separate coastal mandate, preview, reserve, price bounds, leg count, stop reason and itemized report. Distinguish last mandate from manual activity. Test replay, rejection, stop without travel, rival slippage and five catalogs. Browser-test controls at desktop and narrow widths.
- E2.4 initial diagnostic writer owns scripts/economy.mjs and test/economy.test.mjs. Import start and step from ../sim/world.mjs. Export run(seed,days) and print JSON matrix when invoked directly with node scripts/economy.mjs. Vary initial stocks deterministically by up to 10 each using a local seeded generator, then simulate daily waits with no player trades. Return {seed,days,deliveries,idleDays,emptyStockDays,minCash,finalCash} for rival and ports. Count days with at least one exhausted stock. Assert nonnegative safe integer stocks, rival cash and cargo, capacity and per-good conservation including daily production/consumption and in-transit cargo. Test repeatability and malformed arguments. Default matrix 3 seeds x 365 days. Label diagnostics as E1 rules, not balance proof.
