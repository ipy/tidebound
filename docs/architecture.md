# Architecture

## Authority

A view submits plain commands to `step` in `sim/region/world.mjs`. An accepted command returns a new world of plain JSON. A refused one returns `{error:code}` and leaves its input alone. The interface may preview a trade with a transition it throws away, and never edits stock or coin itself. The state does not depend on the player's language.

The simulation has no DOM, system clock, network or `Math.random`. One integer generator lives in the world, so the same seed and commands give the same history. Pictures, people in the streets and sound only read the world.

In single play the page holds the whole world, seed and rival plans included, so that object must never go over a network. In [shared waters](shared-waters.md) the host holds it and sends each captain only what that captain may see.

## Time

One clock orders everything. `advance(world, hours)` is used unchanged by play, fast-forward and time away, and advancing by *n* then *m* hours equals advancing by *n+m*. It stops when a decision is pending.

A closed browser does nothing. On return the elapsed time is worked out once, in a worker when it is two days or more, at one hour for each real minute and at most 30 days.

| Policy | While away |
| --- | --- |
| Guarded, the default | Runs until the first decision that needs the captain, and discards the rest |
| Delegated | The mate decides by the standing instruction |
| Paused | Nothing passes |

There is no offline bonus: a delivered cargo had a ship, costs and a buyer.

## Saves

IndexedDB holds the current and the previous snapshot with schema, checksum and time in one transaction. A Web Lock gives one tab the right to write. An import is validated before it replaces anything. An unknown schema is refused.

## Rivals and models

Rivals plan by rules, work offline and know only what they could have seen. Difficulty changes how well they plan, never what they own. A rival may also be given an OpenAI-compatible address for [conversation and the monthly plan](contenders.md#models).

- A model's reply is untrusted data. It can choose among bounded, valid options and nothing else.
- On a timeout, an error or a spent allowance the rules decide, and the player is told why.
- Keys stay in the tab's session storage. They never enter saves, exports, logs or the world.
- No model is called for time spent away.

## Delivery

`npm run build` bundles the page with esbuild into `dist/`, which works from any folder of a static host. Far regions, the battle scene, portraits and pictures load when first needed. No tracker, account or outside request is part of the game.
