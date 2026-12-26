# Autonomous world, idle progression and authority

## N1 Conventional agents

Every consequential actor must function without model access. Independent merchants, rival companies, captains, harbor managers, pirates, governments and authored companions use different objectives. Ordinary residents and deck crews are groups. A shared knowledge record separates observations, beliefs, rumors and private orders.

**Decision cycle.** On arrival, a material report, policy change or scheduled review, refresh what the agent could know. Reserve mandatory expenses and commitments. Generate feasible trade, reposition, maintenance, investment, protection or waiting plans. Estimate net contribution, time, tied capital, risk, information age and contractual consequences. Select an affordable plan within authority. Issue ordinary commands and retain a structured explanation. Re-evaluate at safe checkpoints. Do not make every vessel recompute global routes every frame.

| Actor | Strategic question | Typical failure response |
| --- | --- | --- |
| Merchant | Is the next cargo worth loading and waiting for? | Reduce quantity, revisit stale reports or reposition |
| Company | Which ships, factories and offices share a bottleneck? | Reserve inventory, split orders or refinance |
| Captain | Can the mission meet constraints in current conditions? | Shelter, divert, request instructions |
| Port authority | Which shortage or queue justifies public investment? | Tender a supply contract or reprioritize a lot |
| Raider | Does a prize justify exposure and lost safe access? | Shadow, avoid escorts, seek repair |
| Government | Which lane needs protection or an enforceable treaty? | Hire escorts, suspend access or negotiate |

Proposed difficulty changes forecasting effort, horizon, coordination and tolerance for uncertainty. Relaxed agents prefer simple safe trips. Standard agents compare profit per day and preserve liquidity. Hard agents account for likely competing arrivals and schedule multiple vessels. Expert agents evaluate alternate supply chains and negotiate. Keep skill separate from personality. An aggressive novice can take more risks than a skilled conservative. No unseen stock, fabricated capital or automatic immunity.

**Acceptance.** Hide a lucrative report from one agent and deliver it later. Confirm no premature action. Let two ships target a small market and verify the coordinated planner considers its own committed cargo. Compare difficulty under identical seeds and endowments. Record actual outcomes rather than promising an unbeatable AI.

## N2 Optional models

Store per-character engine choice (conventional, hybrid or model-led), provider profile reference, model identifier, language, allowed decision kinds, time and token limits, cost ceiling, decision frequency and fallback. A character override takes precedence over a company profile, then session defaults. No engine grants extra rights. A conventional-only session performs zero provider requests.

Use a provider-neutral adapter. A local endpoint or explicitly configured gateway can handle live requests. Candidate providers and supported capabilities require adapter tests before being advertised. Never distribute a shared API key, send whole saves, expose hidden faction data or use a remote endpoint without deliberate setup. Configuration exports contain references, never credentials.

1. Build a bounded knowledge snapshot with stable facts, relationship events, goals, permissible choices and revision.
2. Request structured proposals for negotiations, unusual situations, interpretation of an order or longer-term planning. Routine prices, steering, movement and settlement stay deterministic.
3. Treat model output as untrusted. Validate schema, identity, authority, current revision, available resources, contract conditions and cost limits. A suggested agreement has no effect until authorized and accepted.
4. Reject stale or invalid proposals. On timeout, outage, exhausted allowance or disabled profile use the conventional policy and show the reason. Never block the simulation on a dialogue service.
5. Record accepted decisions and resulting event IDs. Replay uses recorded commands without paying for another request. Memory summaries reference actual events. Invented dialogue cannot silently rewrite the ledger.

**Acceptance.** Give two rivals different providers and models. Disable one endpoint in a negotiation. The other profile keeps working. An offer to transfer a ship the speaker does not own is rejected. Repeat offline and verify no outbound traffic, duplicate contract or billing. Verify logs and exported saves contain no secrets.

## T1 Time and idle play

One world clock orders route progress, local encounters, market days, queues, AI review and construction. Scale render speed independently. Proposed controls include pause, normal, several accelerated speeds and run until event. Event ordering and checkpoints must be stable at every speed. A zoom transition or hidden tab never creates another clock. E1 and the first delegation experiment resolve bounded batches on command. Neither constitutes background operation.

| Policy | Clock while away | Decision boundary |
| --- | --- | --- |
| Paused | No elapsed progression | Resume exactly at departure |
| Guarded | Advance to target or first unauthorized event | Freeze the world before commitment and state what needs consent |
| Delegated | Follow preauthorized fallback, spend and risk bounds | Losses may occur within mandate. Never infer authority to sell protected assets. |

Before leaving, show effective time ratio, cap, route policies, cash reserve, protection rules and what happens on failure. Configure responses for piracy, war, stock collapse, major repairs, debt, expiring contracts and narrative decisions. A pending optional conversation may wait without freezing trade. An attack requiring an unapproved surrender stops guarded time. Automatic policies should have safe choices such as returning, sheltering, holding cargo or refusing a contract.

### Static catch-up

A closed browser is not a guaranteed background process. On return, acquire exclusive ownership of the save, load the latest valid checkpoint and calculate nonnegative real elapsed time. Apply the configured ratio and cap once. Run the same simulation in bounded batches with progress and cancellation. Advance the checkpoint and elapsed-time anchor atomically. Reopening after interruption resumes the unapplied portion. Explicitly distinguish canceled backlog, discarded time beyond cap and a guard stop. Proposed guard behavior discards time spent waiting for consent so resolving a prompt does not immediately trigger another overnight interval.

No fixed offline income multiplier. A delivered cargo has a ship, expenses and buyer. Conventional planners substitute for unavailable or disallowed live calls. Report elapsed world time, stopped reason, contracts, profit and loss, unfinished orders, discoveries, construction and interventions. Selecting an exception reveals the ship, applied rule and available next actions.

**Acceptance.** Compare identical foreground and catch-up runs with deterministic planners. Test two tabs, a reversed system clock, a large forward jump, an interrupted database write, a half-finished passage, a blocked arrival and an overnight battle. Confirm no double settlement or involuntary loss beyond the selected policy.

## T2 Authority

The [architecture record](architecture.md) governs worker, protocol, snapshots and migrations. The static edition must serve from a subdirectory with no backend dependency. Simulation owns clocks, ledgers, visibility and commands. Rendering consumes projections. Local-only debugging access to the full state ends before multiplayer.

For a shared test, a persistent host owns the world clock and validates identity, revision, deduplication, ownership, visibility, rates and budgets. Clients never upload authoritative balances or replay local idle income into a live server. Reconnecting receives an authorized snapshot plus events. Simultaneous purchases must serialize against remaining stock. Player-specific fog and intelligence cannot leak through summaries or model requests.

**Acceptance.** Two clients attempt to buy the same remaining unit. Only one receives it and the other gets an actionable rejection. A reconnect cannot replay a payment. A disconnected admiral's policy cannot pause every other participant without an agreed shared-pause rule. Agree pause and conflict timing before opening a persistent public world.
