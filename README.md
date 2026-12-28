# Tidebound: an Age of Sail trading and city-building game for the browser

**Buy low, sail far, build a town, and decide what kind of captain the sixteenth century remembers.**

Tidebound is an open-world sailing, trading and city-building game that runs in the browser with nothing to install. You start at Zara on 1 March 1550 with one brigantine and 720 ducats. From there the whole world lies on one continuous sea: 127 ports of seventeen cultures, from Valparaíso to Sakai, joined by trade winds and monsoons.

If you like *Patrician III* for its economy and *Uncharted Waters* for its voyages and stories, this game is built for you.

![Quanzhou harbor in Tidebound, with a Fuchuan junk at the quay below twin pagodas](docs/art/shots/quanzhou.jpg)

## What you can do

### Trade across the world

Every load you buy or sell moves the price. Distant ports show only their last report and its date, so a good margin is a judgment, not a lookup.

![World chart with trade routes between 127 ports](docs/art/shots/chart.jpg)

### Build a town that works

Place warehouses, homes and fourteen kinds of workshop on open ground. Workshops feed each other, and laborers, craftsmen and merchants each have needs of their own.

![City building at Zara, with the needs of its residents](docs/art/shots/works.jpg)

### Follow stories

Painted scenes tell of an unfinished map in six sheets, 24 companions, fourteen rival houses and twelve ports with a feast day of their own.

![The Marriage of the Sea, a feast day story in Venice](docs/art/shots/feast.jpg)

### Fight or slip away

There are 26 kinds of ship. Wind, range and the angle of a broadside decide.

![A galleon fighting two raiders at sea](docs/art/shots/battle.jpg)

### And more to grow into

- **Found a town** on a shore you surveyed yourself. Its goods, growth and difficulty follow from where it lies.
- **Hire captains** and give them routes with a reserve, a minimum margin and orders for when they are attacked.
- **Rise** through eight ranks, borrow money, sit on town councils and deal with houses that remember what you did.
- **Sail together.** Two to four captains can share one world that you host yourself.
- **Hear each coast.** Eight regions have harbor music of their own, and storms, feasts, battles and stories change the tune.
- **Play by keyboard alone.** Press **?** in the game for every key.
- **Play in five languages:** English, 简体中文, 繁體中文, 日本語 and Español.

A first visit downloads less than 0.8 MB. The game loads no trackers and needs no account.

## Play it

Players need only a browser with WebGL 2. To build the game yourself you need Node 22 or newer.

```sh
npm ci
npm start
```

Then open <http://127.0.0.1:4173/>.

### Your first voyage

1. Buy 20 salt fish at Zara. The last column of the market shows what Ancona last paid.
2. Open the chart, pick Ancona and compare the three routes.
3. Set sail. The crossing takes about a day. Sell at Ancona and look for a cargo home.

### Controls

| Input | Effect |
| --- | --- |
| Drag, wheel or pinch | Pan and zoom |
| Click a building, lot or ship | Open its panel |
| Click the sea under way | Mark a waypoint, then confirm it |
| Click the water in battle | Set a course and take command from the mate |
| 1 to 4 in a dialog | Pick that answer |
| Space, 1 to 3 | Pause, set the pace |
| M, Esc | Chart, close |

### Saving and time away

The game saves in your browser and keeps the previous snapshot. You can export the save to a file. One real minute away is one hour at sea, up to 30 days, and by default the world stops at the first thing that needs you. The settings can also freeze it or let the mate decide.

## Host it

`npm run build` writes a purely static site to `dist/`. It needs no server code and works from any folder of any static host.

**GitHub Pages.** Choose *GitHub Actions* once under *Settings, Pages, Source*. From then on every push to `main` is checked and published by [the workflow](.github/workflows/pages.yml). It can also be started by hand under *Actions*.

For a shared world, run this and send each captain the private link it prints. See [shared waters](docs/shared-waters.md).

```sh
CAPTAINS=Ana,Bo npm run host
```

Rival houses can optionally negotiate through an OpenAI-compatible address that you enter yourself. Only those negotiations are sent there, and the key stays in the tab's session storage.

## Develop

| Command | What it does |
| --- | --- |
| `npm run check` | Checks syntax, runs the tests, builds and validates `dist/` |
| `node scripts/playtest.mjs` | Plays the served build in Chromium. Needs Playwright |
| `node scripts/pacing.mjs` | Lets a simulated newcomer play sixty days and prints the rhythm |
| `node scripts/scenes.mjs` | Renders the story and scene pictures again. Needs Playwright |
| `node scripts/music.mjs out` | Writes every tune to a file for listening. Needs Playwright |
| `python3 scripts/paint.py` | Rebuilds the painted trees and rock. Only for changing that art. Needs Python with Pillow and NumPy |
| `node scripts/fittings.mjs`, `node scripts/pictures.mjs` | Rebuild the wood, gold and small pictures of the interface. Need Playwright |

The game is plain JavaScript modules and Three.js. The simulation in `sim/` is deterministic and knows nothing of the screen. Start with the [handbook](docs/README.md) and the [contributor agreement](AGENTS.md).

## Status

Every feature described here is in the game and covered by automated tests or browser playtests. It has been tested in Chromium with software rendering only. Firefox, Safari, real phones and native readers of the five languages are still to come, as is play by people who have never seen it. The [plan](docs/plan.md#pending-work) lists all open work, and the [evidence log](docs/evidence.md) records what was measured.
