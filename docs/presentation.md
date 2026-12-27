# Art direction and player interface

## P1 Sensory direction

**Owner.** The primary agent personally owns art direction, scene composition, all UI and HUD design and implementation, interaction design, artwork decisions, screenshot inspection and visual acceptance. Do not delegate these to subagents. Nonvisual contributors supply tested data projections and documented contracts. The player requested craftsmanship competitive with Patrician III and modern games. The current HTML trading console and shared SVG are disposable mechanics instruments. Neither is an approved visual baseline.

**Design context.** People who enjoy sailing, discovery, trading and building may watch their harbor for ten minutes or manage dozens of vessels in a short session. The mood is the warmth of a late sail-era waterfront, the open water beyond it and the confidence of a well-kept ship's log. A player should recognize a specific port from a silent frame without labels. At a glance they should know which vessel is theirs, what is happening around it and where to act.

### First target frame

Start already in the world. The camera looks diagonally across a sunlit inlet. A moored merchant hull and its reflection occupy the lower left. A pale stone quay leads toward a working crane, sloped warehouses and a tiled market square. Beyond the rooftops, a watchtower marks the headland and a departing sail crosses the open channel. A brighter, quieter stretch of sea gives the eye room to rest. The selected ship's pennant and a single glint on the quay establish the first interaction. When the player hides the HUD there is a finished composition behind it.

Use an elevated, near-orthographic 2.5D camera for town planning. Keep a fixed azimuth and elevation. Support panning and zooming without camera rotation. Buildings, masts and trees have real depth, contact shadows and legible silhouettes. Preserve believable relative scale among figures, decks, windows and crane loads. When a roof blocks the selected object, locally fade the obstruction, reveal the target and restore the roof on deselection. Zoom keeps the chosen quay under the pointer. Do not distort a flat painting to imitate 3D navigation.

### Scene construction

| Layer | Required details | What the player learns |
| --- | --- | --- |
| Water and seabed | Depth bands, shoals, tidal edge, broken reflections, swell, foam against stone, hull displacement and wake | Navigable depth, wind direction, motion |
| Working waterfront | Mooring posts, ladders, rigging, gangways, stacked commodities, wet timber and changing crane loads | Berth compatibility, active service, queued hulls |
| Streets and workshops | Paving wear, carts, distinct yard footprints, sawdust, chimneys, scaffolds and repair sheds | Productive, waiting, damaged or building |
| Town and skyline | Roof rhythm, gardens, public square, belfry or regional landmark, rising terrain | District identity, growth, orientation |
| Life and atmosphere | Dock gang carrying actual goods, pilots, gulls, cloud shadows, distant sails, mist and lanterns | Scale, traffic, time and changing weather |

Use authored form and restrained painterly materials. Let edges catch light. Separate aged wood, taut canvas, salt-bleached stone, oxidized metal, clay and water by roughness, color and wear. Large forms read first at planning distance. Small detail resolves on approach. Avoid uniform glossy materials, identical tiled roofs, randomly scattered props and decorative motion unrelated to the simulation. Reserve the strongest value contrast for the current activity. Repeated assets need controlled variations of silhouette, age, load and orientation.

### Region and light studies

These are exploration briefs, subject to era and local source review. Build one representative harbor before producing variants. Repainting one European street in different colors is inadequate.

| Setting | Research and model | Environmental signature |
| --- | --- | --- |
| Mediterranean | Masonry quays, warm plaster, terracotta, hillside lanes | Dry glare, bright shallows and long evening shadows |
| North Sea and Baltic | Stepped gables, timber wharves, brick warehouses, working canals | Cool cloud light, rain-dark roofs, low visibility |
| Indian Ocean and Red Sea | Local stonework, sheltered courtyards, merchant compounds and craft | Bright open water, shaded markets, seasonal wind |
| Southeast Asia | Timber riverfront, region-specific boats, roofs and vegetation | Rain squalls, tidal flats and humid distance |
| Coastal China and Japan | Separate local street patterns, roof profiles, yards, vessels and signage | Layered hills, waterways and distinctive seasonal palettes |
| Atlantic islands and Caribbean | Site-specific settlements, coastal works and local building practices | Reef shelves, strong backlight and storm fronts |

Dawn reveals sails through mist. Noon supports construction readability. Dusk lights workshops and windows selectively. Night preserves channels, silhouettes and ordinary controls without bleaching the scene. A storm builds from wind, sail behavior and wave state before rain. Keep weather, reflections, pennants, smoke and sails directionally consistent. Reduced motion removes decorative camera drift and strong flashes while retaining warnings.

### Motion and continuity

Ships carry momentum, turn along an arc and settle in the swell. Wakes follow previous positions. Rig and sail shape respond to relative wind. A broadside travels along a battery with smoke drifting downwind and a brief recoil. A dockworker connects the gangway to an actual storage or work destination. A paused simulation freezes world events. No decorative crew should appear to complete a sale while paused. Far zoom replaces individual workers with aggregate motion, never inventing extra ships. Build stages show site marking, foundations, framing, roofing and final equipment tied to delivered materials.

A port approach maintains coastline orientation and the arriving ship's heading. A chart pulls back from the same anchor rather than opening an unrelated website. Combat inherits wind and position. A closing ledger returns to the last selected building, zoom and camera, even after language changes.

### Interface language

The environment is the primary interface. No landing page, scrolling dashboard, permanent twin columns, generic card grid, metric tiles, oversized web headline or form-first home screen. A responsive canvas or equivalent scene fills the viewport. Semantic HTML is welcome for accessible text and controls. All visible controls belong to the game composition.

- Normal play uses sparse edge instruments. Top left shows a compact dated watch and time speed. Top right shows treasury and urgent dispatches. Keep center and navigable horizon free. A lower selection strip appears only for a ship, lot or fleet. A modest compass or chart inset anchors orientation when needed.
- Looking at the harbor without a selection should leave most of the view unobstructed. For the initial desktop study target at least 80% unobscured picture area. Verify by overlay masks and direct inspection. Observation mode hides everything except a discoverable return gesture.
- Use illustrated brass, wood and paper where they clarify context. Give a compass, nautical divider, seal, cargo emblem and fleet pennant a common hand-drawn language. Use real icon artwork instead of Unicode stand-ins. Avoid ornamental borders around every number. Use calm dark ink, warm bone paper, subdued brass and restrained vermilion for orders. Reserve specific signals for danger, pending action and positive confirmation.
- Use a readable book face for storytelling, narrow legible numerals with aligned place values for accounting and native-script type with appropriate line height. Never place small gold text directly over moving water. Provide an opaque backing or local scrim only where needed.
- Hover highlights the object itself. A selected shape, pennant or soft outline remains readable against day, night and color-vision variations. Port icons should be distinguishable by silhouette. Give mouse, touch and keyboard equivalent routes to the same commands. No information accessible only by hover.
- Density changes with task. Keep ledgers available for large fleets. Use compact, sortable, aligned rows in an intentional in-world book or chart overlay. Preserve filters, sort, scroll and selection. Closing a book or dismissing an order must be immediate. Avoid confirmation prompts for every unit. Show explicit confirmation for irreversible sales of major assets, surrender or abandoning a settlement.

Detailed flows and objective review gates are in [interaction and visual review](visual-review.md).

### Original music and sound

Build an original maritime theme family. Prepare harbor, open water, discovery and danger layers with compatible phrase boundaries and alternate arrangements. A regional ensemble follows instrument and cultural research. Preserve quiet passages and long intervals without a melody. Avoid restarting a cue every time a panel opens or a ship enters a visibility radius. No reconstruction of reference soundtracks.

| State | Musical treatment | Spatial sound and priority |
| --- | --- | --- |
| Moored | Gentle regional pulse and sparse melody | Ropes, gulls, hammering, voices on the quay |
| Under way | Long phrases, open harmonies, room for silence | Wind, waterline, sail strain and rigging |
| Approaching a storm | Gradual low texture tied to actual exposure | Rain, rigging and warning bell above music |
| Engagement | Rhythmic intensity follows danger with a release tail | Directional cannon, orders, hull damage and ceasefire |
| Discovery or safe return | Short earned variation, then settle | One distinct cue, no repeated reward chime |

Start audio after user interaction. Separate master, music, ambience, effects and alerts. Remember preferences locally, handle unavailable audio explicitly and provide visual equivalents for critical sounds. A quiet trading session and an intense encounter both require listening tests. Record provenance, author, license, source, modifications, permitted platforms and file versions for each asset. Analyze supplied references locally for camera, clarity, scale and pacing. Exclude binaries and extracted production assets from distribution unless rights are explicitly established.

## P2 Language

Support zh-Hans, zh-Hant, en, ja and es from the first public build. Each prototype UI increment also ships all five languages. Technical docs stay in English. Use stable IDs for ports, hulls, historical figures, goods, events, errors, voice captions and AI facts. Translate templates with typed parameters and grammatical plural handling. Use locale-aware digits, date, unit and currency formatting. Keep player-entered proper names separate from translated place names. Avoid baking labels into maps and paintings.

Provide localizable exonyms and historical names where appropriate. Treat Traditional Chinese and Japanese as separate editorial work. Validate CJK punctuation, line breaking, vertical rhythm, fallback glyphs and Spanish expansion. Language changes preserve selected ship, order draft, camera, clock, pending report and save identity. A missing string fails the catalog gate. For model outages use localized deterministic dialogue or structured action summaries. Have native speakers review narrative and nautical terminology before claiming production readiness.

**Acceptance.** Repeat approach, inspect, trade, sail, build, respond to danger and restore a save in every locale. Test accented names, long Spanish text, CJK names and large treasury values. Inspect keyboard and touch layouts and ensure a blocked action explains why.

## P3 Regional identity across cameras

The player requested the lyrical quality of Uncharted Waters IV illustrations and strong architectural differentiation. See [regional arrival studies](harbor-study.md). For each port family define shoreline engineering, street and lot shapes, common dwelling, warehouse, civic landmark, local craft and cargo handling before ornament or palette. Document the period, source confidence and regional exceptions. Do not assign one roof kit to all East Asian ports. Allow foreign visiting hulls without changing local architecture.

Review each pair without place names. Cover the largest landmark and flags. The working waterfront and ordinary buildings should still suggest different regions. Repeat at planning zoom and dusk. Verify that the player can find the same service in both ports by function, access path and interaction signal. Retain quieter light and painted atmosphere for arrivals, with stronger edge separation for buildings under the planning camera.

## Ship's console

Purpose: the interface must look like part of a sailing game. It is built from objects a captain would touch, not from cards, outlines and line icons. The primary owner draws and reviews all of it.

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
| Carts, goods, people, trees | `art/paint/*.png`, original project paintings (see [V0.5](evidence.md#v05-painted-harbor-kit)) | `paint.webp`, one atlas packed by `scripts/paint.py` |
| Buildings | Shapes in `ui/sculpt.mjs`, `ui/adriatic.mjs`, `ui/homes.mjs`, `ui/works.mjs` and `ui/abroad.mjs`. Paint from the project's own pictures through `scripts/swatches.py`, see [sculpted buildings](sculpted-buildings.md) | Geometry built at load, with `skins.webp` for the first harbor and `skins-far.webp` for the wide world |
| Ships, quays | `ui/kit.mjs`, `ui/ship.mjs`, `ui/town.mjs` | Geometry built at load, painted with the same swatches |
| Frames, boards, rail, medallions, keys (one shape for all three keys, see below) | `scripts/relief.mjs` lights height fields that `scripts/fittings.mjs` sculpts | `ui/fittings/*.webp`, 35 KB together, stretched as border images |
| Goods, tools and hulls in the interface | `art/pictures.mjs`, drawn in code | `ui/pictures.webp`, one sheet of 43 made by `scripts/pictures.mjs` |
| Character portraits | [Draw Things production notes](draw-things.md) | Individual WebP textures in `ui/portraits`, requested on display |
| Sea meetings and discovery plates | `ui/faces.mjs` | SVG drawn in code |
| Parchment | `ui/parchment.mjs` | One tile generated at load, shared by panels, cards and chart |
| Coastlines | `scripts/globe.mjs`, `scripts/atlas.mjs` | Text packed by `sim/region/pack.mjs` |
| Lettering | `ui/fonts/`, subsets of EB Garamond, Cinzel for titles and IM Fell English Italic for sea names, SIL Open Font License. The Fell subset holds only the letters of the sea names, so a new name may need it cut again | WOFF2, fetched only for Latin text. Chinese and Japanese use the system's serif face. |

- **Orientation.** Every building face is parallel to the quay or square to it, like the paving. Towns seen from the sea stand on rows for the same reason.
- **Keys.** Every button is one key with one rim, in three sizes: 44 px, 34 px for rows of figures, 52 px for answers on a card and entries of a list. Wood is an ordinary order, red lacquer the main one, sea enamel the chosen option. Color alone tells them apart: size, rim and lettering are the same, so buttons in a row always line up. What an answer costs or why it is barred stands in a row of its own below. The layout playtest compares every row.
- **Palette.** Parchment is pale calfskin, about `#f1deb5`. Instruments are deep teal with brass. Red lacquer is for the main order, vermilion ink for warnings. Teal fill marks a chosen option.
- **Restraint.** One carved frame holds a panel and nothing inside it is framed again. A row is separated by a rule, not a box. A control that cannot do anything yet is shown as a plain figure, such as the sale price of goods that are not aboard.
- **Budget.** `scripts/verify-dist.mjs` fails above 790 KB compressed for a first visit in any language. The sea battle scene and the Fell letters load after the first harbor is on screen and are not part of that first visit. Languages are separate files and only the chosen one is fetched.

## Painted 3D architecture pilot

Keep the fixed orthographic harbor camera. Use the Quanzhou twin pagodas as a pilot for geometry that can be relit. Preserve their shared Contracts interaction. Bake the octagonal masonry, corner piers, tapered roof tiers, curved eaves and finials into the civic mesh. Separate material color from illumination. Paint stone courses, pigment variation, dark contact seams and pale edges in object space. Restrict fixed dark tones to recesses and undersides. Use the harbor sun and hemisphere for directional and diffuse light. Compare the same view at noon and 01:00, including shadows, roof silhouettes, draw cost and compatibility with neighboring sprites.

The pilot was accepted and its method now covers [every building](sculpted-buildings.md). Frame timing on mobile hardware is still open.

### Twin tower refinement

Compare the pilot with the archived painted tower at the actual game scale. Restore the pale granite mass, taller base, small arched recesses, layered gallery rails and curling eaves. Keep the 3D silhouette, shared civic mesh, ground shadows and cool night light. Match shots at noon and 01:00. Inspect both towers for clipping, repetition and loss of contrast against nearby houses. Preserve the initial transfer limit.

### Painted surfaces on the Quanzhou towers

Keep true octagonal geometry, separate roof and wall planes, real-time lighting and contract picking. Replace alternating roof colors and flat arch shapes with a local material atlas sampled from the approved stoneTower painting. Rectify individual details from a single face, remove directional shading across the wall and use the same pigment on every orientation. Build curved roof strips and gallery returns, preserving the hand-drawn tips. Leave daylight and night intensity to the harbor lights. Use an independent regional module and texture loaded only at Quanzhou. Check the full view, matching noon and night crops, nearby details, model bounds and the download ceiling. Keep all art generation offline.

The gate between the towers should use the same material treatment. Reuse the reviewed manor for woodwork, roof tile courses, lanterns and panels. Fit its material patches to a raised ridge, flared eaves and recessed central entrance. The original civic foundation remains selectable even during regional loading.

Use the same continuous night factor as the harbor lamps. Limit warm emission to the openings in selected arcade panels and the lantern paint. Keep the stone cool, leave unlit recesses, and use the existing point glow only at the threshold.

### Quanzhou precinct placement

Anchor the gate to the middle of the three reserved first-terrace cells. Put both towers on the same raised stone platform behind the three courses of lane paving. Keep the full base and roof extents inside the reservation and the stairs clear of the lane. Move the threshold light with the gate. Test actual shipped vertices against the terrace and lane bounds. Do not change player plots or simulation data.

Keep Quanzhou's dye racks on the reserved quay west of the stores. Check the warehouse paving against the outer curb as well as the tower bases against the inner lane edge.

## Harbor surfaces and waterline

Buildings are [sculpted models](sculpted-buildings.md). Small props with no reliable footing are cutouts.

Replace the hovering reef cards with irregular volumes whose bases extend below the lowest wave. Use local stone pigments, underwater contact shading and a narrow broken surf band. No flat elliptical shadow floating above the water. Keep the shore action and clearance for seaward monuments. Inspect harbor and sailing views, daytime and night, and validate geometry, alpha picking, submersion and the existing first-play limit. Preserve simulation data.

Build the surf from a local coverage mask derived from the same reef cross sections used by the geometry. Sample it on the moving water surface. Keep the original compressed transfer accounting. If necessary compact whitespace and line comments in the engine's bundled GLSL strings while preserving preprocessor lines and shader includes.

The market stall, freight handcart, loading team, salt stockpile and moored skiff use measured lower contours and a second depth return at the canopy, cargo or gunwale. Keep people and foliage as illustrated cutouts. Sink the lower hull into the wave envelope, keep the oar and crew visible and avoid the dry-land shadow ellipse on the boat.

## Quay workers in motion

Use the same painted people throughout the harbor. The first articulated prototype exposed solid primitives beside painted merchants and sent workers on an endless patrol. Retire its visible solids. Keep its foot placement and the fixed camera. Use rigid illustrated parts sampled directly from the original team and porter regions of the shared paint atlas. Layer the boots, bent knees, shirt, head, sleeves and sack. Use the same daylight tint and edge treatment as the merchants and soft contact marks. Preserve the existing static groups and dialogue art. Do not add a second character rendering style.

Give each trip a visible purpose. Derive finite errands from advances in the port's berth completion times, which the simulation updates when cargo is handled. A new visit starts with outstanding work only. An advance schedules a representative sack, not one per unit. Cap the backlog. Additional hands use the carts that appear as trade grows. A camp without the crane uses the landing beside the main cart. Workers lift the sack, carry it to the receiving stack, bend to leave it there, return empty and wait at the cart. Both the stack and the trip are visual shorthand. Never modify stock, orders, time or saves. A quiet quay has no patrols.

Advance on presentation seconds. Freeze during pause, reduced motion or battle. Ignore nonpositive and nonfinite deltas. Keep the current task across same-port rebuilds, discard it when changing ports, and avoid restarting on every render. Verify a stationary boot, believable turns and handoff, queue exhaustion, quiet ports, changed berths, rebuilds and bounds. Check actual daylight and night frames alongside the painted crowd. Count the busiest crew against the existing triangle budget and run the full gate.

With the town square integrated, keep the main cart on the seaward side of the stall. Its hand works east to the crane at x = 11.1. Other hands use the western yard and cart staging areas. Keep the stall approach clear, including the busy market pair. Check their silhouettes under the final ink pass. Only decorative poses change when berth activity is observed.

### Opening stock and stable overlap

A berth can be quiet for several days even at a well stocked starting port. On the first view of a stocked port, show one stock staging trip. On a later market day, allow a new trip if the mix of goods changed and stock remains. Compare against a copy since the game mutates stock in place. A berth job takes precedence in the same observation. Keep a daily record per visited port for this presentation session. Reopening the view, advancing the same frame or rebuilding the town cannot issue another staging trip for that day. Empty ports with no handling stay quiet. A trip represents work already reflected in the simulation. Do not change the ledger.

Overlapping painted pieces need separate depth along the fixed eye vector. Moving parts upward in their common vertical plane does not separate them. The offsets must preserve projected coordinates and keep the figures occluded by nearer objects. Check depth ordering geometrically, inspect an ordinary new game without editing the world, compare paused and running frames, and exercise a full delivery through the normal clock.
