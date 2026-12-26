# Delivery plan

The [decision register](requirements.md) controls product intent. See [system work packages](backlog.md) for dependencies and [visual acceptance](visual-review.md) for the parallel art track. Contracts specify the smaller experiments. Numbers, fictional ports, instant remote management and tactical control are test hypotheses. No historical claims about prototype ports.

| Task | Owner and exclusive scope | Depends on | Exit evidence |
| --- | --- | --- | --- |
| E1-A | Market writer, market module and tests | Contracts | Unit ledger and production cases |
| E1-B | Sailing writer, passage module and tests | Contracts | Weather and fare boundary cases |
| E1-C | AI writer, rival module and tests | Contracts | Deterministic profitable decisions |
| E1-D | Codex, world and integration tests | Contracts, A–C at runtime | Replay, loss, competition, berth |
| E1-E | Codex, UI and catalogs | Contracts, D at runtime | Playable flow in five languages |
| E1-F | Codex, build, gates and operator guide | Contracts, A–E for release | Clean static build and browser smoke |

A–C run in parallel. D–F can be authored against frozen interfaces. Integration owns shared docs. Later tasks require a contract amendment before coding.

## Next gates in order

1. E2 economic experiment. E2.1 add curing and grain demand with ledger checks. E2.2 add alternative warehouse investment and queues with measured throughput. E2.3 automate a bounded repeating route with price limits and a stop reason. E2.4 compare unattended seeded economies and conduct blind playtests. Advance only when players can explain lost margins and choose another viable action.
2. E3 durable simulation. E3.1 worker transport and versioned command log. E3.2 atomic snapshots, migration fixtures and export. E3.3 guarded offline catch-up, tab locking and time cap. E3.4 zero-asset coastal contracts. Verify recovery and replay across interrupted saves.
3. R1 regional sandbox. Parallel workstreams after E3 include physical chart and wind, town lots and founding, conventional AI difficulty and provider overrides, story and five catalogs, original harbor art and adaptive score. Integrate escort combat and delegation before public release. Require the public scope and acceptance scenarios in game-scope.md. No provider secrets in static assets.
4. R2 expansion. Prove seasonal inter-region logistics, battles, coastal landings, siege and treaties, then scale historical regions. Validate server authority and shared timing separately before multiplayer. No content expansion to conceal unstable simulation.
