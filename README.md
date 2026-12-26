# Sailing | Tidebound working prototype

A static Age of Sail trading experiment. Build a cargo, compare two passages and trade against a competing merchant. Tidebound is a working name. E1 uses fictional ports and a single original SVG harbor illustration. This is an internal gameplay experiment, not the regional release.

See the [project handbook](docs/README.md) for design decisions, visual studies, technical contracts and delivery status. Contributors start with [AGENTS.md](AGENTS.md).

## Run locally

Use Node 22 or newer, npm and Python 3.9 or newer for the preview server. No dependency installation is needed.

- Run `npm run check` to check module syntax, run tests and build.
- Run `npm start` and visit [the preview](http://127.0.0.1:4173/). Stop with Ctrl+C.
- For static hosting, publish only `dist/` after `npm run build`. Serve .mjs as JavaScript. Keep the local references directory private.

## First voyage

Choose a language in the top right. Buy six salt at Salt Bay. Each click purchases one unit at the displayed price. Pick Haven and compare weather exposure. Take the sheltered coastal passage. Four days later a rival has delivered salt. Sell all six units manually. Try fish on the return voyage, wait for conditions to change or invest in a berth before leaving. The berth returns two coins each time you arrive there. You pay the full fare at departure.

Only waiting and sailing advance days. An outer passage can cost the entire cargo. Take a funded coastal job after rescue. Reloading resets the session. Automatic sale is the only delegation in this experiment. No accounts, background progress, audio, model requests or multiplayer connections.
