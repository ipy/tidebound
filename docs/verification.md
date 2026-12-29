# Quality gates

## Code

| Gate | Command |
| --- | --- |
| Everything that must pass before a push | `npm run check` |
| One module | `node --test test/<module>.test.mjs` |
| Long unattended runs | `SEED=21 YEARS=10 node --test --test-name-pattern=unattended test/region.test.mjs` |
| The build, played in Chromium | Serve `dist/`, then `node scripts/playtest.mjs [part ...]` |
| Rhythm of the first sixty days | `node scripts/pacing.mjs`, and `LONG=1 DAYS=480 SEEDS=1,2` before it for a long career |

Run `npm ci` first on a fresh checkout. The playtest lists its parts at the top of the script. `SHOTS` names a folder for captures of failures. Software rendering is slow, so run a few parts at a time. Parts started in one command share a browser and its single rendering thread, so on a machine with several cores start two or three commands side by side.

## Budgets

`scripts/verify-dist.mjs` enforces these.

| Measure | Limit |
| --- | --- |
| First visit in any language, compressed | 790 KB |
| Triangles in the fullest port | 310,000 |
| Portrait | 64 KB |
| Picture of a meeting or sight | 48 KB |
| Painting of a stage | 150 KB |

## Visual review

A green gate says nothing about looks. The lead looks at the built game in person, side by side with the version before.

- Look at 1280 by 720, 1440 by 900 and a phone width, by day, at dusk and at night, at the closest zoom, and in the longest language, Spanish.
- A port must be recognizable without its name. Ships, danger and the next step must be clear at a glance.
- Every control works by mouse, touch and keyboard. Color is never the only sign, and reduced motion is respected.
- Reject a view that looks like a web dashboard, a building or rock without contact with the ground, a ship that slides, a button out of line, or a picture that is only good as a still.

Record what was measured, on what hardware, in the [evidence log](evidence.md). Never claim speed that was not measured.

## Documents

Check local links and headings, and compare numbers with the code. State a rule in one place and link to it.
