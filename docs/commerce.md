# The maritime economy

The central question is where a ship, a unit of working capital or a stretch of waterfront creates the most value. A valuable trade should be able to make itself less profitable by satisfying the demand that created it. Reliable low-margin routes should also be worth preserving. The following rules are design targets. Exact E1 arithmetic lives in [contracts](contracts.md).

The [wide world audit](wide-world.md#audit-against-the-two-references) records which parts are playable.

## M1 Goods and information

### Physical ledger

Each lot has a commodity, quantity, owner, location, acquisition cost and, where relevant, age and storage conditions. Distinguish goods offered on the market, private warehouse reserves, production inputs, committed deliveries, cargo afloat and wreck salvage. Reservations reduce availability without changing ownership or duplicating stock. A contract can transfer title separately from physical delivery. State which party carries loss risk.

For each location and good, opening units plus arrivals and outputs equal closing units plus consumption, inputs, departures and recorded losses. Sum over all locations including vessels to cancel transfers. A ship loads only after acceptance of a quote and a capacity check. Settle payment and title together. An interrupted unloading leaves the undelivered quantity aboard. Each debit names a counterparty or an explicit external source or sink. E1 uses external municipal settlement and cannot demonstrate closed-world monetary balance.

| Supply family | Differentiating constraint | Demand or outlet |
| --- | --- | --- |
| Grain, rice and staples | Seasonal harvest, low value per hold | Basic consumption and expedition stores |
| Fresh fish, salt and preserved fish | Time to spoil, curing capacity | Nearby households versus long voyages |
| Timber, iron, fiber, pitch | Bulk and local resources | Boards, fittings, rope, canvas, hull repairs |
| Cloth, tools, pottery | Skilled labor and workshops | Household demand and productivity |
| Tea, spices, silk, porcelain | Region, purchasing power and damage risk | Distant wealthy markets |
| Powder, shot and guns | Storage, control and transport | Forts, escorts, sieges and refits |

For a regional pack, select a small coherent subset. Every new commodity needs a source, sink, substitute policy, cargo footprint, handling cost and reason to plan differently. The earlier 60–100 global goods estimate is a sizing idea only.

### Daily settlement and prices

Use dated production recipes, worker availability and actual inputs. A curing shed consumes salt and fresh fish, creates preserved fish and competes with fresh food buyers. A shipyard requiring timber, fittings and canvas queues work until all required lots arrive. Record idle reason, missing input and next expected delivery. No independent crafting minigames.

Display days of cover as unreserved available units divided by recent daily use. Show no recent demand separately from a shortage. When supply is exhausted, also track unmet orders so zero sales cannot imply zero need. Separate confirmed inbound quantities from forecasts. A disrupted fleet changes expected cover without materializing cargo.

Prototype prices respond to marginal stock. Regional prices should also respond to local purchasing power, substitutes, known supply, season and tax. Do not apply the same shortage twice. Preview the integrated total and final marginal price for a batch. Warn when quantity crosses a limit. Show the age and source of the remote quote. A captain at arrival acts on the local book. The distant owner sees the report only after information arrives.

Use realized voyage contribution = proceeds for sold goods minus their cost basis, passage expenses, wages, handling, repairs attributable to this trip, duties and losses. Keep fixed overhead and financing separate. Show contribution per occupied ship-day including queuing. Unsold cargo is working capital. An order can reduce cash while leaving valuable inventory. Never describe unsold goods as realized profit.

**Worked E1 benchmark.** Six salt cost 39 coins in Salt Bay. Shelter costs 8. Four days later the rival delivers ten salt before the player. Six sales yield 149. Net contribution is 102 over four days, or 25.5 per ship-day. The cash ledger reads 320 → 281 → 273 → 422. Recheck this benchmark when changing market depth or event ordering. Version a new fixture if deliberately changing the rules.

**Acceptance.** Trace a shipment from production through storage, vessel, destination and consumption. Reconcile every unit and payment. A rival unloading first changes proceeds. Explain the difference between a stale report and an executable local quote.

## M2 Port development

### Rights and siting

| Setting | Allowed without further negotiation | Requires an additional right |
| --- | --- | --- |
| Foreign port | Trade where admitted, hire services, lease offered storage | Buy lots, industrial permits, bonded handling, fortification |
| Managed town | Plan delegated civic works and assign municipal budgets | Change tariffs or seize assets outside the charter |
| Founded settlement | Exercise negotiated land, development and operating rights | Acquire adjacent claims, customs authority, garrison or sovereignty |

Represent ownership of land, buildings, stock, operations, taxes, garrison and sovereignty separately. Losing a governorship does not erase a warehouse deed. A military occupation may interrupt access without transferring legal ownership. The preferred mix of private building and civic zoning remains a playtest decision.

Site survey evaluates shelter, approach depth, waterfront, freshwater, terrain, regional resources, connections, local communities and competing claims. Secure consent or authority, charter a supply voyage, land materials, establish a landing and stores, then attract labor. Insufficient food or missing timber pauses the relevant work with an explicit reason. Independent carriers can deliver. A founder can grow a port without personally sailing every leg.

### Space and work

Test rotatable modular lots on irregular coastlines. Preview blocked access, depth, frontage, hauling distance, connections, construction inputs and ongoing cost before committing. Roads connect sites to storage, homes and quay. Reserve footprints before delivery. Allow pause, reprioritization and cancellation with a visible account of recoverable material. Municipal and rival builders compete for appropriate sites under the same constraints.

| Investment | Observable benefit | Tradeoff to measure |
| --- | --- | --- |
| Extra landing or deep berth | Parallel service or larger hull access | Frontage, dredging, public competitors also save time |
| Warehouse or bonded store | Buffers arrivals and protects cargo | Capital tied up, carrying and handling costs |
| Yard or dry dock | Shorter repair diversions and local orders | Competes for skilled people and timber |
| Fishery, mill, foundry, curing shed | Local output and jobs | Changes input shortages and labor demand |
| Homes, markets, wells, roads | Attraction, access and health | Land and municipal upkeep |
| Lighthouse, breakwater, pilots | Safer approaches and fewer delays | Initial cargo and maintenance |
| Customs house, walls, battery | Control, revenue or protection | Slower trade, garrison supplies and civic cost |

A busy berth has one active unloading assignment with a finite units-per-day rate. Waiting vessels retain cargo and pay time costs. Order compatible ships by reservation and arrival with a stable tie-breaker. Moving a ship out of view cannot free its berth. Compare the same pair of simultaneous arrivals before and after expanding. E1's rebate tests investment feedback only.

### Residents and change

Group households by occupation and means. Track jobs, wages, housing, food access, affordable substitutes, basic services, wealth and satisfaction. Employees earn wages and consume. Migration responds to sustained conditions with lag and available housing. Show the leading causes of growth or decline. Avoid recalculating individual biographies. Residents shown in streets represent aggregate conditions.

A fishing harbor with dependable salt can preserve more catch. New work attracts residents who need homes and grain. Growing traffic fills the landing. Building a new berth reduces queues for everyone. A private warehouse may instead let the player supply the market through interruptions. A yard creates a third opportunity while increasing demand for timber. Revisit the same harbor and show the change on the waterfront and in the ledger.

**Acceptance.** A remote manager builds through contracted deliveries. Shortages visibly delay progress. Two viable investments have different measured effects. A town remains accessible after a change in ownership or explains lawful exclusion.

## M3 Company operations

Players may own vessels, charter capacity, sell carriage, hire captains, appoint a local manager or operate a network of offices. Agents receive bounded cash and authority. A branch may serve a supplied port without owning its farms or ships. Expand management tools as scale requires them. Do not lock basic delegation behind XP.

| Order | Inputs | Completion or exception |
| --- | --- | --- |
| Scheduled route | Stops, load targets, reserves, allowed ports | Complete leg, repeat or stop on unavailable service |
| Conditional trade | Buy ceiling, sale floor, minimum margin, cash and space reserves | Adapt quantity, skip unprofitable cargo or ask for direction |
| Supply mandate | Destination coverage target, preferred suppliers, spend limit | Deduct inbound orders, source shortfall and explain missed deadline |
| Regional management | Operating area, capital at risk, reinvestment and escalation rights | Routine reinvestment with periodic ledger and exceptional decisions |

Prioritize safety and hard limits, then binding contracts, then discretionary margin. Reserve funds and goods before parallel orders. A manager must never spend the same money twice. Allow suspend, edit and revoke at the next safe point. Keep acquired cargo aboard when a floor is missed. Offer hold, warehouse, redirect or explicitly override. Explain why the captain stopped and show the relevant threshold and actual market value.

Start with freight, supply contracts, charter fees and voyage financing. Later test credit, insurance, joint expeditions and debt restructuring only where they alter a maritime decision. Contracts record parties, deadlines, title, consideration, failure conditions and settlement. No central banking or unrestricted securities simulator. Conventional and model-backed negotiators produce the same auditable contracts.

**Acceptance.** Compare identical personal and delegated orders. Match fees, prices, queue time and risk. A manager should support a distant expedition without interrupting it for routine purchases. An unauthorized commitment always stops or takes a permitted alternative.

## M4 Long campaigns

A profitable network can remain stable. New opportunities should arise from demand, industry, route knowledge, competition and political change. Avoid arbitrary confiscation, permanent emergency schedules and universal inflation to offset player wealth. Long projects can include artificial harbors, large shipyards, defended straits and ultimately canals if geographical and engineering scope permits. All consume delivered goods and time.

Run baseline, isolated island, blocked grain route, market corner, rival bankruptcy and monopoly scenarios. Record starting seed, rules version, active fleet-days, unmet staples, stock and cash residuals, insolvencies, recovery interval, market concentration, order interruptions and save growth. Compare repeated runs before setting numeric balance targets. An unexplained negative stock, duplicate settlement or unbounded event history blocks release. A highly profitable route requires diagnosis, not automatic punishment.

**Acceptance.** Simulate multiple decades with actors entering or restructuring under explicit financing rules. Reopen a blocked lane and verify recovery is possible. A wealthy player can leave reliable operations alone and take a small vessel exploring. Preserve maps, ship records, port milestones and major events in a bounded journal.
