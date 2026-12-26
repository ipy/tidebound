# Sailing | Design discussion 01

> Historical discussion only. [Decision register](../requirements.md) supersedes these proposals.

Status — proposal for discussion. The setting, mechanics and prototype scope remain open.

## Player promise

Sail a route yourself, learn enough to entrust it to someone else, then return years later to a waterfront your decisions helped build.

## A voyage that changes a port

A fishing port has a good catch but little salt. Its last price report is nine days old. A rival convoy may already be on its way. The player can speculate, negotiate a fixed delivery price with the fishers, or sell the information to a captain and sail elsewhere.

Salt deliveries allow more fish to be preserved. The local salt premium falls as stock recovers. The player can now carry preserved fish on the return leg. More curing sheds attract workers who need housing and grain. A waterfront plot could become a public landing, a private warehouse or a boatyard. The choice changes queue times, storage losses or repair capacity for actual ships. A rival can benefit from a public landing too.

A captain who promised winter deliveries may divert a profitable voyage to keep that promise. The player should see the contract, the captain's reasoning and the financial effect. A later council vote can cite the delivery record. The story must still work if a rival supplied the salt first.

## Long campaigns

- Let players pause and accelerate time. Delegate routine decisions with price limits, minimum reserves, diversion rights and escalation rules.
- Keep historical geography and initial trade networks. Allow new settlements, negotiated building rights and alternate political outcomes. Decide how generations and technology progress before setting a calendar.
- Give each region authored characters and conflicts with outcomes driven by the simulation. Completing a chapter leaves the world running.
- Let firms restructure debt, sell equity or return to chartering ships. Preserve relationships and obligations through setbacks.
- Track market concentration, access to necessities, recovery after disruption, save size and player interventions per fleet. Run accelerated unattended campaigns across multiple seeds and compare them with deliberate monopolization attempts.

## Presentation

Use a navigable sea chart and detailed isometric harbors. Show inventory, queues and construction through visible changes, with precise numbers on demand. Test a single harbor at dawn, noon and dusk. Commission or compose original regional themes with compatible layers for departure, open water and danger.

## Implementation boundaries

Keep rendering, localized text and input in the web client. Put the clock, seeded randomness, command validation, simulation and visibility rules in a separate domain module. Initially run it in a local worker with versioned snapshots and a command log. A future authoritative server can own that module. Multiplayer pacing and pause rules still need separate design.

Every NPC has a conventional planner. Vary forecasting, risk assessment and coordination by difficulty. Give each character an optional provider and model override. Validate proposed actions against the same knowledge, budget and travel constraints. Record accepted decisions for replay. Use the planner on timeout or invalid output and expose diagnostics. Static builds must work offline without model calls. Keep shared provider secrets out of distributed files. Support a user-controlled local endpoint or external gateway for live calls.

Write project documents in English. Use stable content IDs and localized messages for Simplified Chinese, Traditional Chinese, English, Japanese and Spanish from the first playable build. Test names, plurals, text expansion and CJK line breaks.

## First experiment

Test three interdependent ports, two rival firms and one buildable waterfront. Compare manual trading with delegation. Can players explain why a margin vanished, find a new opportunity and recognize a consequence of an earlier decision when they return? Repeat with no language model enabled.

## Reading

- [Patrician III manual](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/33570/manuals/manual-patrician3.pdf) — supply, town growth and automatic trade.
- [Uncharted Waters IV official manual](https://www.gamecity.ne.jp/manual/dk4HeN38/jp/1400.html) — regional objectives and campaign closure.
- [Oxygen Not Included](https://store.steampowered.com/app/457140/) — interacting resource, environmental and survival pressures.
