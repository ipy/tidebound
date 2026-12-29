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

- Mouse, touch and [keyboard](#keyboard) reach the same commands. Nothing is known only by hovering.
- Escape backs out one level. Closing a book returns to the same view, selection and pace.
- Before money is spent, the full cost and result are shown. Only irreversible steps ask for confirmation.
- A blocked action says why. A refused one changes nothing.
- A readable book face tells stories, aligned numerals keep accounts, and Chinese and Japanese use their own serif face. Small gold text never lies directly on moving water.
- A narrow screen gets one sheet at a time, never a stack of desktop panels.

## Keyboard

The whole game can be played without a mouse. `ui/keys.mjs`, about 5 KB, is fetched right after the first harbor. A key presses the button on the screen, so costs, confirmations and refusals are the same for everybody. **?** opens a page with every key, and while the keyboard is in use each button shows its own.

| Where | Keys |
| --- | --- |
| Always | Space pauses, 1 to 3 set the pace, Escape goes back one step, + and − zoom, 0 returns, V hides the instruments |
| Pages | T market, M chart, F fleet, B works, G company, J contracts, L journal, O settings, Q and W the two goals |
| Any page or card | Arrows go to the nearest button in that direction, Enter presses it, 1 to 9 choose an answer |
| Building | Arrows walk over ground that can take the building, Enter builds |
| Chart | Arrows jump from mark to mark, with Shift they move a little, Enter picks the place, S sails |
| At sea | Left and right steer, up and down change the sails, N goes through the ships in sight, D docks, E surveys, I hails, K attacks, Z blockades |
| Battle | The wheel as above, F fire, H R C aim, G board, P pumps, T Y U signals, O the mate, K strike |
| Ashore | Arrows choose the ground, Enter sends the companies there, N chooses a company, A all, S to the flag, X halt, O the officer, K recall |

What browsers allow shapes the rest.

- **Reserved keys.** Nothing uses Ctrl, Alt, Cmd or a function key, since a page cannot be sure to get them. Tab always moves the focus and can leave the page. In full screen the browser may take the first Escape.
- **Layouts.** Letters go by what is printed on the key. Without Latin letters, or with a Chinese or Japanese input method on, they go by the place of the key. Digits work without Shift on French keyboards.
- **Fields and lists.** They keep their own keys, so letters type and digits count. Arrows pass a closed list without changing it, and Enter opens it. Escape leaves a field.
- **Held keys.** Only arrows and zoom repeat. A held Enter never answers two questions.
- **Focus.** A card keeps Tab to itself and gives the focus back when it closes. If a button in use disappears or is switched off, its nearest neighbor takes over.
- **Letters can be turned off** on the page of keys, for people who speak to their computer or use a screen reader. Arrows, Tab, Enter, Space and Escape still reach everything.

A new button needs an `id`. If it matters in the moment, add a letter to `LETTERS` in `ui/keys.mjs` and a line to `ui/text-keys.mjs`.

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

The score is original and played live by the synthesizer in `ui/audio.mjs` from written notes, never from recordings. The first harbor's tune comes with the game. All the others and their instruments are in `ui/scores.mjs`, 12 KB, fetched once sound has begun.

| Where | Tune | Instruments |
| --- | --- | --- |
| Italy, Iberia, the Adriatic, Spanish America | `latin` | Two lutes |
| Northern Europe, Russia | `north` | Lute, pipe, fiddle, three in a bar |
| Ottoman lands, Arabia, the Maghreb | `levant` | Oud, reed flute, frame drum, the mode Hijaz |
| West and East Africa | `africa` | Balafon in call and answer, bell in twelve |
| India, Ceylon | `india` | Long-necked lute, bamboo flute, drone |
| Siam, the Malay islands | `isles` | Bronze in five nearly equal steps, gong |
| China, Korea | `china` | Bamboo flute, zither, five tones |
| Japan, Ryukyu | `japan` | Koto with half steps, end-blown flute |

| When | Tune |
| --- | --- |
| A fair or a port's own day | A `dance` in Latin and northern ports. Elsewhere the harbor's own tune, quicker and with more drums |
| Night in port | `night`, mostly silence |
| Under way, and in more than 27 knots of wind | `passage`, `storm` |
| A strange sail, a cordon, a siege | `danger` |
| A sea battle, a fight ashore | `battle`, `landing` |
| A story on its stage | `tale` |

- **Rests.** Each harbor alternates its tune, a second one and a round without either, so that a long stay stays quiet.
- **Changes.** A fight or a new port changes the music at once. Night, wind and feasts within one place must last ten real seconds, so that fast time does not chop it.
- **Craft.** The tunes are inventions with the scales, rhythms and instruments of a region in mind. They quote no melody and are not a scholar's reconstruction.
- **Tools.** `test/music.test.mjs` checks that every bar is full and in its mode. `node scripts/music.mjs [folder] [tune ...]` measures loudness and writes each tune to a file for listening.

Sound starts after the first input. Master, music and effects have their own volume, and every important sound has a visible equal.

## Language

All five languages ship together. Text uses stable IDs and typed parameters, with digits, dates and units in the form of the language. Player-given names stay apart from translated place names. No label is baked into a map or a painting. Traditional Chinese and Japanese are edited on their own, not converted. A missing string fails the tests. Changing the language keeps selection, order, view, clock and save.
