# Sailing | Tidebound working prototype

A static Age of Sail trading experiment. Build a cargo, compare two passages and trade against a competing merchant. Tidebound is a working name. The E1 economy now runs in a [fixed-camera 2.5D harbor](docs/harbor-runtime.md) using local Three.js modules and original painted cutouts and procedural geometry. The three fictional ports share a building kit. This is an internal gameplay experiment, not the regional release.

See the [project handbook](docs/README.md) for design decisions, visual studies, technical contracts and delivery status. Contributors start with [AGENTS.md](AGENTS.md).

## Run locally

Use Node 22 or newer, npm and Python 3.9 or newer for the preview server. Run `npm ci` to install the pinned Three.js release. The main scene requires WebGL 2. The [control-only console](http://127.0.0.1:4173/console.html) remains available.

- Run `npm run check` to check module syntax, run tests and build.
- Run `npm start` and visit [the preview](http://127.0.0.1:4173/). Stop with Ctrl+C.
- For static hosting, publish only `dist/` after `npm run build`. Serve .mjs as JavaScript. Keep the local references directory private.

## Harbor controls

Drag to pan. Zoom with the wheel, a pinch gesture or the side controls. Use the target button to recenter and the eye to hide instruments. Escape closes the panel. Click a warehouse or market stall to trade, the ship to plan a voyage or the bell tower for the log. The bottom commands work independently of scene selection. Open Works, preview a west or east berth and confirm to spend 100 coins. A berth persists across voyages within the current session.

[Browser capture of Salt Bay with the east berth](docs/art/salt-bay-painted-runtime.jpg)

## First voyage

Choose a language in the top right. Buy six salt at Salt Bay. Each click purchases one unit at the displayed price. Pick Haven and compare weather exposure. Take the sheltered coastal passage. Four days later a rival has delivered salt. Sell all six units manually. Try fish on the return voyage, wait for conditions to change or invest in a berth before leaving. The berth returns two coins each time you arrive there. You pay the full fare at departure.

Only waiting and sailing advance days. An outer passage can cost the entire cargo. Take a funded coastal job after rescue. Reloading resets the session. Automatic sale is the only delegation in this experiment. No accounts, background progress, audio, model requests or multiplayer connections.
