# Work packages after E1

Each row is a proposed deliverable. A dependency is an integration requirement. Tasks in a wave can develop against approved input fixtures independently. Freeze interfaces, examples and tests in a task spec before assigning code. Only the integration owner changes shared wiring. Each writer owns its module, fixture and matching tests. The primary Codex agent personally owns E2.5, E3.5, all UI portions of other packages, R1.7 and visual review in R1.9. Nonvisual writers supply state, events and text keys only. Run independent tests first, then the global gate once.

## V | Visual direction in parallel with simulation

V0, V1 and V2 are primary Codex work only. See [reference study and shot list](visual-review.md). V0 follows the decision and presentation documents. V1 starts from a documented original concept and uses a stable harbor fixture. V2 tests the same scene across views, devices and locales. E2 engineering can use the economic console independently. The public client requires V2 evidence and R1 gameplay integration.

## E2 | Is there a durable trading decision?

| ID | Exclusive work | Inputs | Acceptance evidence |
| --- | --- | --- | --- |
| E2.0 | Integration, quotes and event schema | E1 | One marginal price calculation serves UI, market and planning. Recorded six-salt run remains reproducible. |
| E2.1 | Production and consumption ledger | E2.0 | Salt and fish become preserved fish. Grain feeds workers. No output without inputs. Explain every stock delta. |
| E2.2 | Port operations and lots | E2.0 | Two arrivals contend for one berth. Extra berth shortens queue. Warehouse changes loss or capacity. Limited frontage forces a choice. |
| E2.3 | Captain policy interpreter | E2.0 | Repeat two stops with reserve, purchase ceiling, sale floor and loss limits. Stop safely on impossible orders. No free cargo or coin. |
| E2.4 | Headless economic diagnostics | E2.0 | Replay seed matrix and compare cash sources, inventories, unmet demand, idle days, bankruptcies and concentration. Save failing seed and commands. |
| E2.5 | Route and income views | E2.0 | Show realized margin, duration, fees and variance from expected sale. Explain a stopped order in all five languages. |
| E2.6 | Integration and playtest | E2.1–5 | Demonstrate profitable personal sailing, a delegated route and a changed investment decision. Observe a new player identifying the cause of a lost margin without coaching. |

## E3 | Can the world survive being left alone?

| ID | Exclusive work | Inputs | Acceptance evidence |
| --- | --- | --- | --- |
| E3.0 | Authority protocol and interruptible clock | E2.6 | Stable event order, idempotent retries, revision errors and replay fixtures. |
| E3.1 | Worker transport | E3.0 | Direct and worker sessions produce identical results including interruption. |
| E3.2 | Save repository and migration | E3.0 | Reload, export, import, old-version migration, invalid file and quota failure preserve the last good state. |
| E3.3 | Offline scheduler | E3.0 | Pause, guarded and delegated policies match foreground runs. No double settlement across tabs. |
| E3.4 | Shipless start and rescue contracts | E3.0 | No starting vessel, funds or credit required. Earn passage without transferable free ships. Repeat after a blockade. |
| E3.5 | Resume report and integration | E3.1–4 | Resume mid-voyage, disclose elapsed and unprocessed time, show decisions, costs and reason for stops. |

## R1 | First regional release

Freeze the regional atlas, commodity IDs, event vocabulary, localization keys, scale and historical source register in R1.0 after E3.5. Subsequent rows depend on R1.0 and can start with fixtures. Counts are targets in the scope review.

| ID | Boundary | Exit |
| --- | --- | --- |
| R1.1 | Chart, wind and helm | Manual and automated crossings share cargo, movement, exposure and supplies. |
| R1.2 | Town simulation and construction | Found a port, supply construction by sea and grow employment and consumption through delivered goods. |
| R1.3 | Conventional competitors | Bounded knowledge, commercial solvency, measurable difficulty differences and explainable orders. |
| R1.4 | Optional character providers | Two characters select different models. Test invalid orders, outage, timeout, cost cap and fully offline play. |
| R1.5 | Escort combat | Wind, range, hull and rig damage, retreat, capture and rescue work in direct and delegated battles. |
| R1.6 | Regional narrative | A maritime mystery branches on real deliveries or discoveries and remains reachable after a port changes hands. |
| R1.7 | Visual production | An original 2.5D harbor and seascape reflect construction, traffic, weather and time. Record performance on target devices. |
| R1.8 | Original sound and music | Seamless port, passage and danger transitions with user controls and verified asset rights. |
| R1.9 | Localization and release QA | All previous packages. Five complete locales, save compatibility, accessible controls, stable offline campaigns and static deployment. |

## R2 | Expansion decisions

After R1.9, run separate prototypes for a second seasonal sea, coastal warfare with landing and siege, and authoritative network transport. Each uses a separate feature directory and replay fixture. Require profitable interregional logistics, port control affecting real supply, and two clients with private state respectively. Agree multiplayer time rules before shared hosting. Scale to global historical regions only after these gates. Keep all balance and historical assumptions reviewable in data.

## Assignment checklist

Every task brief specifies the parent decision, excluded features, owned paths, public input/output, invalid cases, deterministic example, saved-state impact, translation keys, scoped command and evidence. A task is ready when its dependencies or agreed fixtures exist. A task is complete only after integration evidence is recorded. Return incomplete jobs to the queue with the exact failed check.
