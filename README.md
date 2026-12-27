# Tidebound

An Age of Sail sandbox in the browser, for one captain or for up to four in a shared world. It opens at Zara on 1 March 1550 with one brigantine and 720 ducats. Trade in the Adriatic or sail out of it, from Valparaíso to Sakai, between 127 ports of seventeen cultures on one continuous sea with trade winds and monsoons. Sail the ships of every coast, 26 in all. Survey a shore of your own choosing and found a town on it. Invite 24 companions, each with a calling and a story in three parts, send expeditions inland, gather the six sheets of an unfinished map, build on the waterfront, borrow money, sit on a town council, deal with fourteen rival houses, fight raiders and rise from skipper to legend. There is no ending you must reach and no game over. Tidebound is a working name.

![The title over the living harbor](docs/art/title.jpg)

![Zara with a warehouse, salt pans and a private pier](docs/art/region-harbor.jpg)

![The world chart](docs/art/world-chart.jpg)

More captures: [a meeting at sea](docs/art/sea-meeting.jpg), [Quanzhou](docs/art/world-quanzhou.jpg), [Constantinople](docs/art/world-constantinople.jpg), [companions](docs/art/world-company.jpg), [a story scene](docs/art/world-story.jpg), [Malabar coast](docs/art/world-sea.jpg), [open sea](docs/art/region-sea.jpg), [chart](docs/art/region-chart.jpg), [battle](docs/art/region-battle.jpg), [phone](docs/art/region-phone.jpg).

## Run locally

Use Node 22 or newer, npm and Python 3.9 or newer for the preview server. Run `npm ci` once to install the pinned Three.js and esbuild releases.

- `npm run check` checks syntax, runs the tests, builds and validates `dist/`.
- `npm start` serves [the game](http://127.0.0.1:4173/). Stop with Ctrl+C.
- `CAPTAINS=Ana,Bo npm run host` runs one world for two to four captains and prints a private link for each. See [shared waters](docs/shared-waters.md).
- `python3 scripts/paint.py` rebuilds the painted atlas from `art/paint/`. It needs Pillow and NumPy.
- `node scripts/fittings.mjs` and `node scripts/pictures.mjs` rebuild the interface's wood, gold and pictures. They need Playwright.
- `node scripts/pacing.mjs` lets a simple newcomer play sixty days on several seeds and prints the rhythm.
- `node scripts/playtest.mjs` plays the served build in Chromium. It needs Playwright on the machine.
- For static hosting, publish only `dist/` after `npm run build`. Turn on gzip or Brotli so that a first visit stays near 0.7 MB.

The game needs a browser with WebGL 2.

## First voyage

1. Buy 20 salt fish at Zara. The last column of the market shows what Ancona last paid.
2. Open the chart, pick Ancona and compare the three routes.
3. Set sail. The ship leaves once the cargo is stowed. The crossing takes about a day. Sell at Ancona and look for a cargo home.

Every load you buy or sell moves the price. Ports you are not in show their last report and its date.

## Controls

| Input | Effect |
| --- | --- |
| 1 to 4 in a dialog | Pick that answer |
| Drag, wheel or pinch | Pan and zoom. The camera angle is fixed. |
| Click a building, lot or ship | Open its panel |
| Click the sea under way | Mark a waypoint, then confirm it |
| Click the water in battle | Set a course and take command from the mate |
| Space, 1 to 3 | Pause, set the pace |
| M, Esc | Chart, close |

## Saving and time away

The game saves in this browser and keeps the previous snapshot. Export a file to move or back it up. Only one tab writes. One real minute away is one hour at sea, up to 30 days. By default the world stops at the first thing that needs you. Settings can also freeze it or let the mate decide.

The game loads only its own files. If you enter an OpenAI-compatible address for a rival, only negotiations with that rival are sent there. The key stays in the tab's session storage.

## Not included

Public servers with accounts, prize courts, field guns and tides do not exist. Six people in the house stories still lack a painted portrait. The [audit](docs/wide-world.md#audit-against-the-two-references) lists what is still missing next to Patrician III and Uncharted Waters IV. See the [plan](docs/plan.md), [handbook](docs/README.md) and [evidence](docs/evidence.md). Contributors start with [AGENTS.md](AGENTS.md).
