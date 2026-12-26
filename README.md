# Tidebound

A single-player Age of Sail sandbox in the browser. It opens at Zara on 1 March 1550 with one brigantine and 720 ducats. Trade between nine Adriatic ports, sail a real coastline, hire captains, build on the waterfront, deal with three rival houses, survive raiders and find out what happened to a missing salt convoy. There is no ending you must reach and no game over. Tidebound is a working name.

![Zara with a warehouse, salt pans and a private pier](docs/art/region-harbor.jpg)

More captures: [open sea](docs/art/region-sea.jpg), [chart](docs/art/region-chart.jpg), [battle](docs/art/region-battle.jpg), [phone](docs/art/region-phone.jpg).

## Run locally

Use Node 22 or newer, npm and Python 3.9 or newer for the preview server. Run `npm ci` once to install the pinned Three.js release.

- `npm run check` checks syntax, runs the tests, builds and validates `dist/`.
- `npm start` serves [the game](http://127.0.0.1:4173/). Stop with Ctrl+C.
- `node scripts/playtest.mjs` plays the served build in Chromium. It needs Playwright on the machine.
- For static hosting, publish only `dist/` after `npm run build` and serve `.mjs` as JavaScript.

The main scene needs WebGL 2. The earlier [trading console](http://127.0.0.1:4173/console.html) works without it.

## First voyage

1. Buy 20 salt fish at Zara. The last column of the market shows what Ancona last paid.
2. Wait until the cargo is stowed, open the chart, pick Ancona and compare the three routes.
3. Set sail. The crossing takes about a day. Sell at Ancona and look for a cargo home.

Every load you buy or sell moves the price. Ports you are not in show their last report and its date.

## Controls

| Input | Effect |
| --- | --- |
| Drag, wheel or pinch | Pan and zoom. The camera angle is fixed. |
| Click a building, lot or ship | Open its panel |
| Click the sea under way | Mark a waypoint, then confirm it |
| Click the water in battle | Set a course and take command from the mate |
| Space, 1 to 3 | Pause, set the pace |
| M, Esc | Chart, close |

## Saving and time away

The game saves in this browser and keeps the previous snapshot. Export a file to move or back it up. Only one tab writes. One real minute away is one hour at sea, up to 30 days. By default the world stops at the first thing that needs you. Settings can also freeze it or let the mate decide.

The game makes no network requests. If you enter an OpenAI-compatible address for a rival, only negotiations with that rival are sent there. The key stays in the tab's session storage.

## Not included

Other seas, blockade, landings, sieges, land battle and multiplayer are planned but do not exist. See the [plan](docs/plan.md), [handbook](docs/README.md) and [evidence](docs/evidence.md). Contributors start with [AGENTS.md](AGENTS.md).
