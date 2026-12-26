# Sailing | Tidebound working prototype

A static Age of Sail trading experiment. Build a cargo, compare two passages and trade against a competing merchant. Tidebound is a working name. E1 uses fictional ports and a single original SVG harbor illustration. This is an internal gameplay experiment, not the regional release.

## Product design

Start at the [decision and requirement register](docs/requirements.md). It distinguishes confirmed direction, experiments and unresolved questions. These chapters describe the target game. The trading console below tests only its first economic loop.

| Design chapter | Read for |
| --- | --- |
| [Sailing and continuity](docs/navigation.md) | World chart, ship handling, exploration, companions, rescue, regional stories |
| [Maritime economy](docs/commerce.md) | Physical goods, prices, city rights, construction, delegation, long campaigns |
| [Maritime conflict](docs/conflict.md) | Sea tactics, escort, prizes, landing, siege, territorial outcomes |
| [Autonomous world](docs/operations.md) | NPCs, model selection, idle play, saves and multiplayer |
| [Presentation](docs/presentation.md) | Original 2.5D art, game interface, sound, localizations |
| [Visual prototype review](docs/visual-review.md) | First harbor composition, interactions, visual gates and acceptance evidence |

## Run locally

Use Node 22 or newer, npm and Python 3.9 or newer for the preview server. No dependency installation is needed.

- Run `npm run check` to check module syntax, run tests and build.
- Run `npm start` and visit [the preview](http://127.0.0.1:4173/). Stop with Ctrl+C.
- For static hosting, publish only `dist/` after `npm run build`. Serve .mjs as JavaScript. Keep the local references directory private.

## First voyage

Choose a language in the top right. Buy six salt at Salt Bay. Each click purchases one unit at the displayed price. Pick Haven and compare weather exposure. Take the sheltered coastal passage. Four days later a rival has delivered salt. Sell all six units manually. Try fish on the return voyage, wait for conditions to change or invest in a berth before leaving. The berth returns two coins each time you arrive there. You pay the full fare at departure.

Only waiting and sailing advance days. An outer passage can cost the entire cargo. Take a funded coastal job after rescue. Reloading resets the session. Automatic sale is the only delegation in this experiment. No accounts, background progress, audio, model requests or multiplayer connections.

## Read before changing anything

1. [Contributor agreement](AGENTS.md)
2. [Product constraints and scope](docs/game-scope.md)
3. [Milestones and ownership](docs/plan.md) and [work packages](docs/backlog.md)
4. [Current simulation contracts](docs/contracts.md) and [architecture decisions](docs/architecture.md)
5. [Verification guide](docs/verification.md) and [E1 delivery record](docs/evidence.md)

Historical context only — [first discussion](docs/design-proposal.md) and [second discussion](docs/design-directions.md).
