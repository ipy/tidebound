# Painted characters

All 60 speakers have a portrait of their own. [The whole cast](art/portrait-cast-60.jpg). A portrait loads only when it is shown, and the game never runs an image model.

## Art direction

Original illustration in the manner of late-1990s Japanese maritime adventure games: prominent eyes that read at 94 CSS pixels, distinct silhouettes, sunlight from the upper left and a quiet sea-blue distance. Costume, age and expression follow the dialogue. No game files or third-party art are ever fed to the model.

## Provenance

Made locally and offline with Draw Things, Z Image Turbo 1.0 Q8P, 640 × 768, CFG 1, eight steps, one image at a time. The [shared prompt](../art/portraits/style.txt) comes before each character's brief from the [cast ledger](../art/portraits/cast.json), which holds a seed and a subject. Costume details are illustrative.

The same model made the building paintings in `art/buildings` (seed 3917 for the [Minnan house](../art/buildings/minnan.txt)). They are no longer shown. `scripts/swatches.py` and `scripts/tower-paint.mjs` take roof tile, brick, doors and windows from them for the [sculpted buildings](sculpted-buildings.md).

The three sheets in `art/paint` came earlier, from OpenAI image generation with this project's own harbor studies as reference. Their prompts were not recorded. The studies are at commit `4784383` under `docs/art/salt-bay-*.png`. Today only trees and rock come straight from these sheets, and some swatches are taken from them.

## Keep the prompts

Every image from Draw Things can be asked for again, because its whole input is in the repository. Never delete or reword these files. To add to a set, append an entry and leave the shared text alone.

| Set | Shared prompt | Seed and subject | Script |
| --- | --- | --- | --- |
| 60 portraits | [style.txt](../art/portraits/style.txt) | [cast.json](../art/portraits/cast.json) | `scripts/portraits.mjs` |
| Minnan house | [minnan.txt](../art/buildings/minnan.txt) | Seed 3917 in the script | `scripts/building-trial.mjs` |
| Store, manor and tower of Quanzhou | The same text with its subject replaced | [quanzhou.json](../art/buildings/quanzhou.json) | `scripts/quanzhou.mjs` |

The scripts hold model, size, steps and CFG. A new set gets its own prompt file, ledger and script in the same way, committed together with its first image.

## Reproduce a run

Run from the repository root with Node 22+, ImageMagick 7 and draw-things-cli on PATH. The model and its dependencies must be present locally. The production build only needs Node and the locked npm dependencies.

```sh
draw-things-cli models list --downloaded-only
node scripts/portraits.mjs ines
node scripts/portraits.mjs ante bellaver
```

Each pair in [the cast ledger](../art/portraits/cast.json) contains a seed and a subject. Keep the [shared prompt](../art/portraits/style.txt) stable when revising one person. The CLI resolves sampler defaults from the installed model. Seeds document inputs but cannot guarantee identical pixels across software or hardware changes.

Inspect the prompt, raw PNG and WebP under `art/portraits/staging/`. Use quality 90 except for Ante, whose automatic opening dialogue counts toward first play. His export uses quality 44 and compression method 6. Only copy reviewed WebPs into `ui/portraits/`. The distribution check rejects any missing or extra portrait, wrong dimensions, non-lossy format or texture larger than 64 KiB. The game never runs inference. Other Draw Things jobs outside this script must stay idle. If killed during generation, confirm the CLI has exited before removing an abandoned empty `sailing-draw-things.lock` directory from the OS temporary directory.

## Add or replace a speaker

1. Register the speaker in the roster or in the named story list in `ui/faces.mjs`, and add the seed and brief to the ledger.
2. Run `node scripts/portraits.mjs <id>`. It overwrites the staging files of that ID.
3. Compare at 94, 112 and 226 CSS pixels beside the rest of the cast. Reject clipped faces, lettering, modern clothing and photographic renders.
4. Copy the reviewed WebP to `ui/portraits/`, look at it in the built dialogue on a desktop and a phone width, and run `npm run check`. A missing portrait fails the check.

A person in a house story who has no proper name is known by role, and the same person appears after an answer. A scene without a speaker shows no frame.
