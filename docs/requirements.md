# Product decisions and coverage

Read this register before the system chapters. It records player commitments, design proposals and gaps separately. A prototype omission never removes a product commitment. A proposed rule becomes binding only for a named experiment when entered in the contracts. See [play loop](#the-recurring-decisions) and [cross-system tests](#acceptance-scenarios) below. Earlier discussions preserve discarded options only.

## Decisions in conversation order

| Decision | What the player requested or clarified | Consequence |
| --- | --- | --- |
| D1 Original brief | Static browser game with separate authority, eventual multiplayer, global voyages and stories, historical port and company building, exceptional 2.5D and score, long-running sandbox, two kinds of NPC intelligence, English docs and five locales | Preserve these even where the experiment uses a much smaller stand-in. |
| D2 Direction | Remain in the Age of Sail. Respect history while permitting divergence and sparse legends. Combine continuous detailed time, pause, acceleration and idle progression. Include manual and delegated naval tactics, landing, land battle, siege and territorial outcomes. | No steam unlock, historical end date or purely abstract battle-only solution. |
| D3 Freedom | Reject fixed playtime allocations. Players can deeply specialize or combine pursuits. | Test a sailor without land, a builder without personal freight runs and a commander with clients. No compulsory campaign sequence. |
| D4 Scope correction | One persistent person. No lifespan, forced death, dynasty, succession or character swapping. Shipless play allowed. Emphasize sailing and simulation management. | Withdraw profession catalog, playable descendants, observer takeover and mandatory character chores. Preserve meaningful loss and recovery. |
| D5 Delivery | Write documentation before code. Decompose work and delegate. Commit and push verified increments. | Contributor rules apply to all modules and future sessions. |
| D6 Presentation and process | Complete design documentation first. The active primary agent personally designs and implements all UI. Aim for the detail of Patrician III and modern games. | V0–V2 visual review precedes production UI and asset scaling. No delegated UI work. |
| D7 Regional art | Explore a more lyrical historical adventure CG direction with distinctive local architecture. | [P3 regional review](presentation.md#p3-regional-identity-across-cameras) extends P1. The paintings are candidates. |
| D8 Agent roles | Different hosts may serve as equal primary agents. | [Shared governance](../AGENTS.md) assigns work by role and reserves visual work for primaries. |
| D9 Camera | Fixed-angle 2.5D. No free camera rotation. | [Runtime brief](archive/harbor-runtime.md) retains pan and zoom. |

## Requirement trace

The middle column names a concrete test in the linked chapter. Delivery column gives earliest relevant work, not a promise that the whole feature ships there. Current baseline refers to the E1 release even after later increments. See [evidence](evidence.md) for newer work.

| ID and origin | Specification and acceptance | E1 baseline → delivery |
| --- | --- | --- |
| W1 D1 D2 | [Geography, history, discovery](navigation.md#w1-world-and-knowledge) | Fictional ports → R1.0, R1.1, R2 |
| W2 D1 D3 | [Views, helm, ships](navigation.md#w2-chart-to-quay) | Two passage quotes → R1.1, R1.7 |
| W3 D4 | [Presence, companions, defeat](navigation.md#w3-one-captain) | Automatic rescue → E3.4, R1.5 |
| W4 D1 D2 | [Story and legends](navigation.md#w4-stories) | Absent → R1.6, R2 |
| M1 D1 D3 | [Supply, prices, intelligence](commerce.md#m1-goods-and-information) | Three stocks, public prices → E2.0–1, R1.2 |
| M2 D1 D3 | [Building rights and municipal growth](commerce.md#m2-port-development) | One upgrade → E2.2, R1.2, R2 |
| M3 D1 D3 | [Company and delegation](commerce.md#m3-company-operations) | Auto-sale → E2.3, E2.5, E3.4 |
| M4 D1 D3 | [Long-run balance](commerce.md#m4-long-campaigns) | No evidence yet → E2.4, E2.6, R1.9 |
| C1 D2 | [Combat and boarding](conflict.md#c1-at-sea) | Absent → R1.5 |
| C2 D2 | [Blockade, landing and control](conflict.md#c2-on-the-coast) | Absent → R2 |
| N1 D1 | [Conventional competitors and difficulty](operations.md#n1-conventional-agents) | One deterministic planner → R1.3 |
| N2 D1 | [Per-character model selection](operations.md#n2-optional-models) | Absent → R1.4 |
| T1 D1 D2 | [Clock, idle policy, saves](operations.md#t1-time-and-idle-play) | Command days only → E3.0–5 |
| T2 D1 | [Static and multiplayer boundary](operations.md#t2-authority) | Local modules → E3.1, R2 |
| P1 D1 D6 | [Art, music, accessibility](presentation.md#p1-sensory-direction) | One original static vector → V0–V2, R1.7–8 |
| P2 D1 | [Five locales](presentation.md#p2-language) | Five prototype catalogs → every UI increment, R1.9 |

### Coverage after R2-J

A feature-by-feature comparison with the two named references is in the [wide world audit](wide-world.md#audit-against-the-two-references).

| ID | Playable now | Still open |
| --- | --- | --- |
| W1 | Fine Adriatic coast joined to a sheet that goes round the world with 127 ports of seventeen cultures, towns founded on any coast, seasonal winds and ice, two rivers, soundings to keep or sell, 30 findings. See [far waters](far-waters.md) | |
| W2 | Harbor, open sea, chart, helm, five hulls | |
| W3 | One captain, hired captains, rescue, client passage, errands, 24 companions in ten callings, each with a story in three parts. See [people](peoples-and-shores.md#people) | |
| W4 | Salt convoy with four endings, one unexplained light, a map quest across six seas with three endings, 14 house matters in three parts with three or four ways each, rivals who hold an opinion of the captain. See [houses](houses.md) | |
| M1, M2, M3 | 24 goods, fourteen workshops and nine other buildings on open ground, chains of up to three workshops, laborers and craftsmen as hands, homes of three ranks with rents, lanes, haulage and land prices, residents who build, charter at Comisa, standing orders, a factor with rules per good, needs by class, credit, council seat, carriers hired for a site, shares for townspeople, rooms to let, loans on one passage. See [a harbor that answers](living-harbor.md), [open ground](open-ground.md), [a town at work](town-works.md) and [partners and hands](company.md) | Buildings keep the grain of the street and cannot be turned, by decision |
| M4 | Five-year unattended runs of the wide world, ten of the Adriatic alone | Player economy over years, by observation |
| C1 | Wind, broadsides, boarding, capture, mate or manual, a squadron under three signals, hands moved to the pumps | |
| C2 | Wars, commissions, cordons run with cargo, blockade, bombardment, landing by quay or beach, a fight ashore, four settlements, held ports that can be retaken. See [sea power](sea-power.md) | Prize courts, field guns, tides |
| N1, N2 | Six rivals with bounded knowledge, a memory of the captain and a monthly plan, four settings of difficulty, an optional model per rival for conversation and for the plan. See [contenders](contenders.md) | |
| T1 | Catch-up policies, snapshots, one writer | |
| T2 | Static single player with time away worked out in a worker. Two to four captains in one world on a private host. See [shared waters](shared-waters.md) | Public hosting with accounts, encryption and moderation |
| P1, P2 | Painted ports, day and night, original score, five languages | Native and accessibility review |

## Questions to settle with prototypes

R1 took a reversible position on most rows. See the [decisions table](regional-release.md#decisions-taken-for-this-increment).

| Decision pending | Working hypothesis | Decide before | Evidence needed |
| --- | --- | --- | --- |
| Starting date and geography | Around 1550, one connected regional coast first | R1.0 | Historical sources, sailing seasons and several distinct local industries |
| Calendar after centuries | Continuous years, bounded sail-era technology | R1.0 | Readability of a late sandbox date and historical narrative |
| Remote tactical control | Test local helm with optional remote fleet command | R1.5 | Compare missed engagements against workload and continuity of presence |
| City ownership | Blend direct construction and investment by residents | R1.2 | Demonstrate control without compulsory lot administration |
| Independent polity | Limit player sovereignty to maritime interests | R2 | Test whether port treaties and sea power sustain play |
| Idle ratio and cap | Guarded by default with a user cap | E3.3 | Overnight run with one pending decision and an unaffected safe fleet |
| Shared-world pause | Host controls clock in first private test | R2 | Two clients disagree on time control, one disconnects |
| Legends | Mostly explainable, rare ambiguity | R1.6 | Story remains coherent with all supernatural interpretations removed |

Historical accuracy, locale review, economic balance and audiovisual quality require external evidence or playtests. None is established by passing logic tests. Record changes here when the user resolves an open question.

## Reference choices and exclusions

| Reference | Keep as a design question | Boundary |
| --- | --- | --- |
| Patrician III | Can supply and commerce grow a visibly functioning city? | No copied interface, building set or art. Aim for comparable care in detail. |
| Uncharted Waters IV | Does a voyage promise discovery, local character and a memorable companion? | Regional arcs are original and never end the world. |
| Port Royale | Can commerce, privateering and harbor control interact? | Maritime logistics anchor political and military action. |
| Sid Meier's Pirates! | Does an expedition have risk, crew interests, payoff and a story? | No mandatory retirement, repetitive social minigames or permanent player death. |
| Oxygen Not Included | Can a solution create a new, understandable optimization problem? | No arbitrary endless crisis generation. |
| Taiko Risshiden V | Can players specialize without forced time shares? | No life simulator, profession checklist or character hopping. |
| Anno, Sailwind, Ultimate Admiral, X4 | Spatial satisfaction, seamanship, coastal coordination and scalable orders | Evaluate individual mechanics only. Do not import full unrelated progression systems. |

Explicitly exclude compulsory family or romance mechanics, mandatory street walking, daily chores, gear-level gating, industrial-era progression, idle login rewards and a conquest victory screen. Conditional ideas such as canals, local calendars, extra scenarios, currency markets and advanced astronomy remain outside active delivery until justified by a specific maritime decision.

## Document completion and change control

A product chapter must identify player choices, affected state, consequences for other systems, failure or fallback and an observable acceptance case. The register is the index of commitments. Engineering contracts narrow these into versioned inputs, outputs and executable scenarios per increment. Before implementation, resolve any open decision that blocks the target task or record a reversible experiment. Never promote an unresolved proposal silently. Link each verified increment to its evidence and note any superseded behavior.

Priority order is current user direction, this register, system chapters and historical discussions. An experiment may intentionally omit features only with explicit limits in its contract. If a technical contract conflicts with a commitment, revise the contract before coding. Unverified historical content, art studies, final balance values, measured device performance and live model compatibility are pending production work.

## Scope filter

Every new system should change a sailing decision, the economics of a route or the development of a port. It must have a visible consequence and a way to delegate routine work. Reject additions that only create a separate progression track.

## The recurring decisions

1. Read dated prices, contracts, weather and traffic. Decide what capacity to commit and what to leave open.
2. Choose cargo, ship, departure and route. Trade a longer sheltered passage against a faster exposed crossing. Forecast a range of arrivals and expenses.
3. Underway, allow course changes, diversion and rescue. Quiet water can run at speed. Interrupt only when a choice can matter.
4. Land cargo against actual inventory and market depth. Explain expected versus realized margin through prices, spoilage, time, wages, repairs and fees.
5. Decide whether to repeat, delegate, change trade or build. A warehouse buffers arrivals, another berth reduces queues, and a workshop changes input demand. Each occupies scarce space and costs money to run.
6. Return to see ships, employment, shortages and construction reflect those choices. Profitable operations may remain stable indefinitely.

Use contribution per ship-day after voyage expenses alongside cash profit. Keep fixed overhead separate and show capital tied up. Let players inspect the causes of a loss without revealing secret rival orders.

## Three ways to sustain play

| Focus | Standalone income | Mastery | Delegate |
| --- | --- | --- | --- |
| Sailing and discovery | Freight, surveys, expeditions | Weather windows, draft, resupply and new passages | Loading and routine legs |
| Trade and ports | Arbitrage, production, storage and port services | Reliability, throughput and capital allocation | Captains, purchasing and ordinary construction supply |
| Maritime conflict | Escort fees, commissions and prizes | Wind position, convoy protection, damage control and supply | Repairs, patrols and battle resolution |

Any combination is valid. A town builder can contract NPC carriers. A sailor can rent warehouse space and buy repairs. A commander can serve a paying client. Each depends on the shared economy without requiring ownership of the other systems.

## Acceptance scenarios

- A player profits by sailing personally without ever buying land. Another grows a port entirely through contracted freight. Both can reinvest without accepting a war mission.
- A rival front-runs a salt delivery. The player can explain the lower margin and identify another viable cargo. Replacing a berth with a warehouse changes queue or spoilage measurements.
- A veteran with dozens of vessels can take the flagship exploring for a season without approving routine trades. Report only exceptions. Replaying an ordinary voyage should remain optional.
- Lose the last hull during a blockade while overdrawn. Regain a paid command without a reload or transfer of identity. Repeated rescues cannot create money.
- Compare online and offline runs with identical orders, seeds and conventional planners. Check surprise wars, interrupted saves and resume boundaries.
- Run unattended multi-decade tests across seeds. Track food access, depletion, cash sources and sinks, insolvencies, route concentration, queue growth and save size. Investigate both permanent collapse and guaranteed monopoly before adding content.

## Cross-system constraints

- Immediate commercial orders with delayed information are a prototype hypothesis. Remote tactical control remains open.
- When insolvent, ring-fence subsistence and contract operating expenses from creditors. Apply the [rescue rules](navigation.md#w3-one-captain) without changing identity.
- Keep [idle decisions](operations.md#t1-time-and-idle-play) and manual orders subject to the same ledger and clock. Preserve a playable conventional-only mode.
- Personal helm control follows the protagonist's ship. Allow pause to revise orders without teleportation. Log observable arrivals while protecting private plans.
- Ship all playable text in Simplified Chinese, Traditional Chinese, English, Japanese and Spanish from the first public build. Keep technical documentation in English.
