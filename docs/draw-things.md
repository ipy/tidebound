# Painted character textures

Replace the procedural face parts in crew lists, dialogue and negotiations. Preserve character IDs, regional dress, the existing 5:6 frame and localized text. No simulation changes. Ship individual static WebP files only when a portrait is shown. Keep the first-play transfer ceiling unchanged.

## Art direction and production contract

Use an original late-1990s Japanese maritime adventure illustration style. The shared English prompt in art/portraits/style.txt is the system instruction, prepended verbatim because the local CLI takes one positive prompt. Append a single character brief from the seed ledger. Keep eyes prominent at 94 CSS pixels, silhouettes distinct, sunlight from upper left and a quiet sea-blue distance. Check clothing, age and expression against dialogue. Never feed game files or third-party artwork to the model.

Run a pilot with Inês before the series. Use local Draw Things Z Image Turbo 1.0 Q8P offline, 640 × 768, CFG 1, eight steps, batch size and count one. Serialize even across script invocations. Review staged images before promoting 320 × 384 WebP exports to ui/portraits. Inspect the set together for style drift and review the actual built dialogue in a browser. Reject clipped faces, lettering, modern clothing and photographic renders. Run npm run check before publishing.

## Reproduce a run

Run from the repository root with Node 22+, ImageMagick 7 and draw-things-cli on PATH. The model and its dependencies must be present locally. The production build only needs Node and the locked npm dependencies.

```sh
draw-things-cli models list --downloaded-only
node scripts/portraits.mjs ines
node scripts/portraits.mjs ante bellaver
```

Each pair in [the cast ledger](../art/portraits/cast.json) contains a seed and a subject. Keep the [shared prompt](../art/portraits/style.txt) stable when revising one person. The CLI resolves sampler defaults from the installed model. Seeds document inputs but cannot guarantee identical pixels across software or hardware changes.

Inspect the prompt, raw PNG and WebP under `art/portraits/staging/`. Use quality 90 except for Ante, whose automatic opening dialogue counts toward first play. His export uses quality 44 and compression method 6. Only copy reviewed WebPs into `ui/portraits/`. The distribution check rejects any missing or extra portrait, wrong dimensions, non-lossy format or texture larger than 64 KiB. The game never runs inference. Other Draw Things jobs outside this script must stay idle. If killed during generation, confirm the CLI has exited before removing an abandoned empty `sailing-draw-things.lock` directory from the OS temporary directory.

## Expanded cast

The original ledger covered 52 speakers. The second set adds Marco, Stijepo, Ibrahim, Amina, Daud and Shen from the [first house stories](houses.md), plus 19 companions and eight heads of house from [Peoples and shores](peoples-and-shores.md#people). Keep the original 19 files unchanged. All registered characters must have their own texture. Company, story replies and negotiations share one portrait lookup. A scene without a speaker omits the frame.

For future additions, register the speaker in the appropriate roster or the named story list in `ui/faces.mjs`, add the seed and brief to the ledger and run `node scripts/portraits.mjs <id>` with the actual ID. Review and promote the matching WebP before release. There is no second list of pending portraits. A missing asset must fail distribution verification.

If Metal stops a run, let the CLI exit and check which exports finished. Stop memory-intensive verification jobs before restarting with only the remaining IDs. The script replaces staging files for every ID passed to it.

## Review procedure

1. Compare at 94, 112 and 226 CSS pixels. Check that jewelry, collars, hair and headwear still identify the speaker behind the gilded frame. Avoid ambiguous instructions such as “full crown” which put a royal crown on a navigator in the rejected pilot.
2. Serve the build locally with npm start. In an isolated browser profile, open the game with `?debug`, begin at Zara and open the pilot's story. Inspect the frame and verify the only portrait request is ante.webp.
3. For a repeatable companion dialogue fixture, set the following in the browser console after starting. The fixture selects an existing story response through the game's debug interface.

```js
Object.assign(tidebound.ui, {speed: 0, echo: {scene: 'tale.lan.1', choice: 'tale.lan.1a'}})
tidebound.render()
```

Check that Continue dismisses the dialogue, then inspect companions under Company. Run the full gate after promotion.

## Runtime evidence

- [Zara opening, 1366 × 768](art/portrait-zara.jpg) shows the pilot in the first conversation. A fresh Simplified Chinese session requested no portraits at the title and only ante.webp on Begin.
- [Inês, 390 × 844](art/portrait-ines.jpg) uses the debug fixture above. The 112 CSS pixel frame clears the mobile text. The desktop frame measures 226 CSS pixels. The same texture also appears at 94 CSS pixels in Company.
- These are browser viewport checks, without a physical phone test. Costume details are illustrative. For example Bellaver wears dark blue and gold with a red bodice despite the garnet brief. Character recognition relies on the pearl net and auburn hair as well as the dress.

## Regional building trial

Compare the two installed checkpoints on a new Quanzhou merchant house with identical seed, prompt, 640 square canvas, CFG 1 and eight steps. Use the portrait production lock and run sequentially. Select for isolated silhouette, visible roof, plausible Minnan brickwork and readability at harbor scale. Remove background, mark three feet and reuse the fixed camera and lot interaction. Load regional art on demand to preserve first play. Do not regenerate portraits.

Run `node scripts/building-trial.mjs` to produce two raw candidates in a new temporary directory. The [comparison](art/minnan-models.jpg) shows Z Image Turbo Q8P on the left and beyondREALITY V30 F16 on the right. The runs took 40.01 and 40.76 seconds respectively. Both used seed 3917 and the [same prompt](../art/buildings/minnan.txt). The first has softer brickwork and less high-frequency contrast along the tiles, so it was selected for small buildings. This single example does not rank the models for ships or other subjects. Neither rendered the requested full second storey.

To export the selected cutout, set DIR to the printed output directory and run from the project root.

```sh
magick "$DIR/z_image_turbo_1.0_q8p.png" -alpha set -fuzz 5% -fill none -draw 'alpha 0,0 floodfill' -trim +repage -resize 360x -strip -quality 91 art/buildings/minnan.webp
```

The original trial used a separate 360 × 298 texture. The left, front and right ground corners are (9,194), (240,297) and (350,229). The harbor requests it on the first Quanzhou visit. Other ports and the loading state retain their existing architecture. The trial initially covered a subset of ambient houses. The projection pass below replaces this layout.

## Quanzhou projection pass

Use the actual orthographic eye (24,43,52). Project the quay and inland axes separately. For each cutout measure left, nearest and right masonry feet, excluding stairs and roof overhang. Preserve verticals and solve a vertical scale and shear for both ground slopes. Apply the same transform to the art and footing coordinates. Validate in world coordinates and in a browser. Preserve the existing merchant house source. Generate new warehouse, residential and landmark candidates sequentially with Z Image Turbo only, seed per subject, CFG 1 and eight steps. Reject silhouettes that cannot fit the lots.

The same regional warehouse and residence sprites must appear when carrying a building, previewing the chosen lot and viewing completed construction. Preserve the lot ID and elevation. Use the regular construction scaffold until the work is finished.

### Calibration and reproduction

With s = 43 / hypot(24,43,52), the two screen slopes are F = s × 24/52 and −D = −s × 52/24. The original merchant house had slopes 103/231 and −68/110. A rotation would tilt the doors and cannot correct both angles. For measured slopes a and −b use y′ = t y + k x with t = (F + D)/(a + b) and k = F − t a. Translation accounts for trimming. Vertical edges remain vertical. The transformed feet drive both shadows and paving. The octagonal tower retains its native silhouette and receives a contact shadow.

Run `node scripts/quanzhou.mjs depot manor tower` only to commission new candidates. It shares the portrait lock. The earlier trial source is preserved in art/buildings/minnan.webp. For new cutouts flood-fill the outer white background to transparent at 6% tolerance, trim and resize to 360 pixels wide or 440 pixels tall for the tower. Inspect enclosed white gaps, especially near the finial. Save the reviewed sources under art/buildings.

## Tower pilot supersedes the octagonal cutout

The former tower remains available as a source reference in art/buildings. The runtime atlas now packs only rectangular houses and warehouses. Both towers use the same procedural civic geometry before and after the regional atlas loads. See the [architecture pilot](presentation.md#painted-3d-architecture-pilot).

## Painted 3D material atlas

The current towers reuse the original tower and manor as surface samples. No new inference is needed. Run `node scripts/tower-paint.mjs` from the repository root with ImageMagick 7. It rectifies 16 quadrilaterals into a 384 × 384 WebP. Each swatch has six pixels of edge padding. The tower coordinates use the original artwork enlarged twofold, and the gate coordinates use the manor at native size. Changes to the swatch order also require updating the UV assignments and light masks in `ui/towers.mjs`.

The roof strips follow the curved eaves. The base, parapets, arcades, piers, finial and gate use separate UV regions. The mesh receives the harbor lights and casts shadows. A shared night uniform makes only selected niches and lantern pigments luminous. The camera stays orthographic. The material still contains small painted contact shadows. Broad directional lighting comes from the scene.

The module and material load with the Quanzhou residences, in a separate request from the initial harbor. Regenerate the atlas twice and compare the files on the same toolchain. Run npm run check and inspect both towers after zooming, at noon, dusk and night.

## What became of the cutouts

Every building is now a [sculpted model](sculpted-buildings.md). The house, store and tower paintings under art/buildings are no longer shown. `scripts/swatches.py` takes roof tile, brick, doors and windows from them, so they stay as sources. The sections above record how they were made. The regional atlas, its packer and the measured footings are gone. The porcelain tower of Nanjing uses the mesh builder and material atlas of the Quanzhou towers, with more tiers and two tints.

### Speakers outside the original ledger

In a house story, the opening and return belong to the house head. The middle scene belongs to someone at the destination. The original 52 entries covered only six of those fourteen local speakers. Add the following eight portraits after the 33 missing ledger entries, bringing the full set to 60. Keep one mapping from house to speaker for both the register and dialogue lookup. The same person appears after an answer. Do not invent proper names for characters identified by role.

| House | Place | Portrait ID | Visual cue from the encounter |
| --- | --- | --- | --- |
| Straelen | London | margery | Widow packing wool, a steady gaze |
| Salazar | Havana | benito | Former miner leading the porters, worn hat |
| Murad | Marseille | netmender | His elderly mother mending nets |
| Wulff | Bergen | jost | A young merchant with his father's high chin |
| Zuhra | Sofala | nyasha | A trader from the inland gold routes |
| Chetty | Pegu | abbot | An embarrassed abbot with a palm leaf |
| Sekar | Malacca | governor | The weary Portuguese governor |
| Naya | Ningbo | zhou | Elderly noodle seller with half a burnt seal |

Check all fourteen pairs of speakers separately in the five locales. Speakerless narration must still work. The runtime loads only the displayed faces.
