# Art direction and player interface

How the harbor and sea are drawn is in [the drawn scene](drawn-scene.md). The lead agent personally owns everything on this page, see the [contributor agreement](../AGENTS.md).

## Direction

The mood is the warmth of a late sail-era waterfront, the open water beyond it and the confidence of a well-kept ship's log. A player should recognize a port from a silent frame without labels, and know at a glance which vessel is theirs, what is happening around it and where to act.

- **Camera.** Fixed-angle, orthographic 2.5D. It pans and zooms under the pointer and never turns.
- **Region before ornament.** A port family differs first in shoreline, street, house, storehouse, landmark and craft, and only then in color. No manner is another one repainted.
- **Life means something.** Smoke, carts, crowds, scaffolds and goods on the quay show what the simulation does. Nothing decorative suggests a sale or a ship that does not exist.
- **One wind.** Sails, pennants, smoke, waves and weather agree. Reduced motion removes drift and flashes and keeps warnings.
- **The picture comes first.** Instruments stay at the edges, and with the interface hidden a finished composition remains.

## Interface rules

- Mouse, touch and keyboard reach the same commands. Nothing is known only by hovering.
- Escape backs out one level. Closing a book returns to the same view, selection and pace.
- Before money is spent, the full cost and result are shown. Only irreversible steps ask for confirmation.
- A blocked action says why. A refused one changes nothing.
- A readable book face tells stories, aligned numerals keep accounts, and Chinese and Japanese use their own serif face. Small gold text never lies directly on moving water.
- A narrow screen gets one sheet at a time, never a stack of desktop panels.

## Ship's console

The interface is part of a sailing game. It is built from objects a captain would touch, not from cards, outlines and line icons.

- **Materials.** Carved walnut, cast gold, enamel, wax and parchment, lit from the upper left like the town. `scripts/fittings.mjs` sculpts them as height fields and renders them to small images. CSS never imitates them with flat outlines.
- **Console.** A carved rail runs along the bottom edge and carries seven medallions. A nameboard at the upper left gives the port, date and pace. A purse board at the upper right gives money, hold and hull.
- **Books.** A panel is a parchment sheet in a walnut and gold frame with its medallion set into the top rail.
- **Scenes.** People speak in a wide dialogue box at the foot of the picture, with a large framed portrait and a nameplate. The harbor stays in view behind them.
- **Title.** The game opens on the living harbor with its name in gold and a short menu. A saved voyage is resumed from there.
- **Objects.** Goods, tools and places in the interface have painted pictures. A plain line drawing is only for tiny controls such as pause.
- **Response.** A press, a sale, an arrival and a new rank each answer with motion and sound. Reduced motion keeps the message and drops the movement.

## Asset pipeline and surfaces

These rules keep the picture consistent and the first visit small.

| Piece | Source | Shipped as |
| --- | --- | --- |
| Trees and rock | `art/paint/*.png`, original project paintings | `paint.webp`, one atlas packed by `scripts/paint.py` |
| Buildings | Shapes in `ui/sculpt.mjs`, `ui/adriatic.mjs`, `ui/homes.mjs`, `ui/works.mjs` and `ui/abroad.mjs`. Paint from the project's own pictures through `scripts/swatches.py`, see [sculpted buildings](sculpted-buildings.md) | Geometry built at load, with `skins.webp` for the first harbor and `skins-far.webp` for the wide world |
| Ships, quays | `ui/kit.mjs`, `ui/ship.mjs`, `ui/town.mjs` | Geometry built at load, painted with the same swatches |
| Frames, boards, rail, medallions, keys | `scripts/relief.mjs` lights height fields that `scripts/fittings.mjs` sculpts | `ui/fittings/*.webp`, 35 KB together, stretched as border images |
| Goods, tools and signs in the interface | `art/keepsakes.mjs`, still lifes built from the game's own shapes and paint | `ui/pictures.webp`, one sheet of 45 made by `scripts/pictures.mjs` |
| Character portraits | [Draw Things production notes](draw-things.md) | Individual WebP textures in `ui/portraits`, requested on display |
| Meetings, sights and stage paintings | `art/moments.mjs`, `art/sights.mjs` and `art/stages.mjs`, posed in `art/studio.mjs` | `ui/scenes/*.webp` made by `scripts/scenes.mjs`, each requested on display |
| Parchment | `ui/parchment.mjs` | One tile generated at load, shared by panels, cards and chart |
| Coastlines | `scripts/globe.mjs`, `scripts/atlas.mjs` | Text packed by `sim/region/pack.mjs` |
| Lettering | `ui/fonts/`, subsets of EB Garamond, Cinzel for titles and IM Fell English Italic for sea names, SIL Open Font License. The Fell subset holds only the letters of the sea names, so a new name may need it cut again. Garamond and Cinzel also hold the letters of names such as Marojević, Pašman and Ōita, joined from the extended files of the same release | WOFF2, fetched only for Latin text. Chinese and Japanese use the system's serif face. |

- **Orientation.** Every building face is parallel to the quay or square to it, like the paving. Towns seen from the sea stand on rows for the same reason.
- **Keys.** Every button is one key with one rim, in three sizes: 44 px, 34 px for rows of figures, 52 px for answers on a card and entries of a list. Wood is an ordinary order, red lacquer the main one, sea enamel the chosen option. Color alone tells them apart: size, rim and lettering are the same, so buttons in a row always line up. What an answer costs or why it is barred stands in a row of its own below. The layout playtest compares every row.
- **Palette.** Parchment is pale calfskin, about `#f1deb5`. Instruments are deep teal with brass. Red lacquer is for the main order, vermilion ink for warnings. Teal fill marks a chosen option.
- **Restraint.** One carved frame holds a panel and nothing inside it is framed again. A row is separated by a rule, not a box. A control that cannot do anything yet is shown as a plain figure, such as the sale price of goods that are not aboard.
- **Budget.** `scripts/verify-dist.mjs` fails above 790 KB compressed for a first visit in any language. The sea battle scene and the Fell letters load after the first harbor is on screen and are not part of that first visit. Languages are separate files and only the chosen one is fetched.

## Music and sound

The score is original and synthesized at runtime from phrases written for this project. Harbor, passage and danger share a mode and a tempo, so that layers cross on a bar line.

| State | Musical treatment | Spatial sound and priority |
| --- | --- | --- |
| Moored | Gentle regional pulse and sparse melody | Ropes, gulls, hammering, voices on the quay |
| Under way | Long phrases, open harmonies, room for silence | Wind, waterline, sail strain and rigging |
| Approaching a storm | Gradual low texture tied to actual exposure | Rain, rigging and warning bell above music |
| Engagement | Rhythmic intensity follows danger with a release tail | Directional cannon, orders, hull damage and ceasefire |
| Discovery or safe return | Short earned variation, then settle | One distinct cue, no repeated reward chime |

Sound starts after the first input. Master, music and effects have their own volume, and every important sound has a visible equal.

## Language

All five languages ship together. Text uses stable IDs and typed parameters, with digits, dates and units in the form of the language. Player-given names stay apart from translated place names. No label is baked into a map or a painting. Traditional Chinese and Japanese are edited on their own, not converted. A missing string fails the tests. Changing the language keeps selection, order, view, clock and save.
