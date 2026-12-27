# E1 integration record

E1-A through E1-F are integrated. This is the first internal experiment. The broader gates for warehouse comparison, curing, autonomous routes and measured long-term stability remain open.

- Market, passage and rival planning were independently implemented. Integration corrected test expectations for counterclockwise travel, storm-cycle days and an unprofitable two-unit purchase. Invalid production batches now fail before mutation. Empty, cash-stranded vessels can accept funded passage.
- Node 26.3.1 ran the syntax, test and build gate. All 39 tests passed. The nine files in dist consist of one HTML entry, four UI files and four simulation modules.
- Desktop browser check started at 320 coins. Six salt cost 39, coastal passage cost 8, arrival on day 4 coincided with ten rival salt delivered at Haven. Sale receipts of 149 brought cash to 422 and cargo to zero. No console errors.
- Language changes retained the 422 balance. Widths of 1200 and 360 CSS pixels showed no horizontal page overflow across all five catalogs. Inspected Chinese desktop and Spanish narrow screenshots. No native-speaker review or broad device matrix yet.
- E1 only advances through commands and resets on reload. Static art, open quotes, a fixed charter and day-based risk simplify the experiment. No evidence yet for economic balance, regional content, long-term persistence or production rendering performance.

## Design checkpoint following E1

Baseline 4044d2a captures the playable console. The requirements register and six system and visual chapters supersede incomplete summaries for subsequent work. D1–D6 trace to product constraints and process. Sixteen product entries identify their acceptance chapters and release owners through the backlog. E2 contracts are planning only. No new code, production UI, art study or gameplay release is claimed by this checkpoint.

## Handbook consolidation

The [handbook](README.md) separates delivery status from product intent. Folded scope into requirements and release targets, work packages into the plan and discussions into the archive. D8 assigns responsibility by session role. Common instructions live in AGENTS.md. Historical checkpoints describe the evidence at the time, not the latest state of visual work.

## V0.4 fixed-camera runtime

[Browser capture](art/salt-bay-runtime.jpg) from the static preview, 1440×900 CSS pixels. The primary owner built and reviewed the interface, meshes and shader. No CG plates are loaded by the renderer. Three.js 0.180.0 runs from dist/vendor with its license. The control-only E1 console is at console.html.

- Fresh offline npm ci from populated cache, syntax, 43 tests, build and geometry checks passed. The five principal batches range from 219,096 to 223,700 triangles per town including the pier. Additional water and selection meshes are separate. Reflection refreshes on camera or selection changes. The water distortion and small hull movement use display time.
- At 1280×850 selected a warehouse, bought six salt, picked the flagship and sailed to Haven. Sale left 422 coins. Clicked the east placement in the scene and confirmed the berth. Treasury fell to 322. Checked pan, wheel zoom and return to center.
- At 360×760 checked placement with the site controls. The four panels fit horizontally across five locales at 360 and 1440 CSS pixels. No logged browser errors in the tested session. Physical touch gestures and a device matrix remain untested.
- A fresh sequence of four alternating outer crossings reached rescue on day 10. The hull pick no longer opened a route. Funded passage restored it. Built the east berth and captured the scene with 240 coins.
- These are stylized procedural prototype materials. Three ports share most geometry. The people are static. The economy still advances by whole commands. Free sailing, terrain generation, live loading, persistent saves, final art, audio and formal performance qualification remain open. No production acceptance inferred.

## V0.5 painted harbor kit

Compare [V0.4](art/salt-bay-runtime.jpg) and [V0.5](art/salt-bay-painted-runtime.jpg) at the same 1440×900 camera, Salt Bay with east berth. Different elapsed days reflect different test sequences. Both are unretouched browser captures.

- Three original 1536×1024 transparent texture atlases under ui/art. OpenAI image generation used the project's Salt Bay planning study for houses, houses for quay and quay for cargo. Only independent regions of these sheets enter the renderer. No reference game textures are distributed.
- The primary agent replaced repetitive block housing with independently placed painted architecture and props. In Salt Bay 257 placements share atlas batches. Solid geometry includes the animated flagship, quay, industry, crane and purchased pier. The water shader samples the reflected scene. Contact shadows are approximate. Paint does not respond to changing sunlight. The camera remains fixed-angle.
- 43 tests, static build, finite geometry checks and UV checks passed. Selected the warehouse and hull directly, took six salt to Haven and sold for a final balance of 422. Tested log, restart, pan, wheel zoom, recenter and east berth. At 360×760 five languages and four panels had no horizontal overflow. No console errors observed.
- Limitations include repeated roof and shore motifs, static people, harder geometric vessel surfaces and shared regional architecture across E1 ports. The new atlas files add download and decoded texture memory. This is a visual comparison, not final art or a performance gate.

## R1 regional release

Built against the [regional contract](regional-release.md). Measurements come from a four-core Linux container with Node 22 and Chromium using software rendering.

- `npm run check` passes: 72 tests, build, and geometry and distribution validation for nine ports with every work finished and unfinished. Each port has a distinct layout.
- Four seeds (21 to 24) ran ten unattended years each. Towns stayed supplied, rivals kept trading and state stayed bounded. A month costs about 0.19 seconds. A year-old world serializes to about 53 KB.
- `scripts/playtest.mjs` passed in Chromium: a fish voyage from 720 to 816 ducats, helm and clicked waypoint, a battle taken over by hand and settled once, a berth and four booked delegated voyages, the rescue-and-light story, reload, a second read-only tab, a damaged snapshot falling back, twelve minutes away, and audible unclipped music in all three scenes.
- No clipped or offscreen interface text across seven panels, five languages, and widths of 1366 and 360 CSS pixels.
- The playtest found a real fault. Two turns ordered while paused counted once because the helm read the current heading. It now adds to the ordered heading. A flagship left at a waypoint also drifted until its stores ran out, so time now pauses there.
- Battles were rebalanced after watching one. Boarding had ended fights within seconds. Over 120 seeded duels against one raider fusta, a marciliana with extra guns won or broke contact in 72 and struck in 48. Without the guns it struck in 113. A brigantine nearly always loses a stand-up fight and should run or pay.
- A greedy one-ship bot that paid raiders ended 200 days with 1,668 to 3,238 ducats across four seeds. The same bot leaving every raid to the mate ended with 0 to 1,841.
- Captures: [harbor](art/region-harbor.jpg), [sea](art/region-sea.jpg), [chart](art/region-chart.jpg), [battle](art/region-battle.jpg) and [phone](art/region-phone.jpg). Harbor and battle use prepared states to show construction and a carrack.
- Not verified: real graphics hardware, other browsers, physical touch, a live model endpoint, native-language quality, historical review and any human playtest. Model replies were tested against simulated responses only.

## R2-A wide world and interface polish

Built against the [wide world contract](wide-world.md) after the player reported floating buildings, misaligned panels, pale backgrounds and too little freedom. Same container and software rendering as R1.

- 84 tests pass. Distribution validation covers 35 ports, each with a distinct layout.
- Three seeds (21 to 23) ran five unattended years each in about 32 seconds. At the end no port lacked grain or fish, nothing had gone negative, all six rivals still had money and the saves were about 157 KB.
- All nine browser playtests passed. The new one hires a companion, borrows, wins a map sheet, sails Lisbon to Seville and returns from an expedition at Alexandria.
- Eight panels fit in five languages at 1366 and 360 CSS pixels. This check caught the rival list overflowing once there were six houses.
- The migration test caught new rival houses arriving without ships in old saves. Fixed and kept as a test with a save written by the earlier release.
- Painted buildings now stand on drawn footings and terraces with contact shadows. Panels and chart share one aged paper texture, and the chart's land has the same grain.
- The harbor was still being drawn behind the full-screen chart. Skipping it took a chart frame from 510 to 17 milliseconds in software rendering. Harbor frames take about 470 milliseconds and open sea about 130 there, which says little about a real graphics processor.
- Captures: [chart](art/world-chart.jpg), [Malabar coast](art/world-sea.jpg), [Quanzhou](art/world-quanzhou.jpg), [Constantinople](art/world-constantinople.jpg), [companions](art/world-company.jpg), [story](art/world-story.jpg). They use prepared states with a carrack.
- Not verified: everything listed as unverified under R1, plus the balance of long voyages by a human player, the history of the new ports and the native quality of the new text.

## R2-B consistent art and a lighter download

Built against the [asset pipeline and surfaces](presentation.md#asset-pipeline-and-surfaces) after the player found the parchment too dark and some buildings out of line with the paving. Same container and software rendering as R1.

- A first visit in English fell from about 9.0 MB to about 0.6 MB compressed. The painted sheets went from 8.3 MB of PNG to a 279 KB WebP atlas, and code and text from about 690 KB in some fifty files to about 270 KB in two. An English visit makes six requests after the page. Chinese and Japanese visits fetch no fonts. The earlier build was measured at commit 19fa667 with the same gzip settings.
- Repacked coastlines were compared with the previous data and are identical.
- `npm run check` passes: 84 tests, build, and distribution validation for 35 ports. All nine browser playtests passed, including the layout check in five languages at two widths.
- The helm playtest failed once when run beside another browser. The short voyage had ended before the test changed the pace, which restarted time. The test no longer touches the pace there and still asserts that time stops at a waypoint.
- Shearing the paintings, a shared parchment, one frame style, new portraits and plates, surface courses on built geometry, kerbed lots and softer beaches were reviewed at 1440×900 and 390×844, for a selection of ports, the chart, open sea, battle and every panel.
- Not verified: everything listed as unverified under R1, including real graphics hardware and other browsers.

## R2-C ship's console, pace, chance and renown

Built against the [ship's console](presentation.md#ships-console) and the [pace contract](pacing.md) after the player called the previous frame ugly and asked for a game, not a web page, that is fun from end to end. Same container and software rendering as R1.

`scripts/pacing.mjs`, one simple newcomer for sixty days on seeds 1 to 6:

| Measure | Before | After |
| --- | --- | --- |
| Newcomers ruined | 4 of 6 | none |
| Money at day 60, from 720 | best 734 | 850 to 5,363, after buying a ship |
| Larger ship | rare | every run, day 4 to 19 |
| Choices at sea per run | 0 to 4 | 20 to 28 |
| News or decisions per minute | about 6.5 | about 10 |
| Longest quiet stretch | 35 s | 35 s |
| Ranks gained | none existed | 4 |

- Playing the same crossing blindly showed a trap: the market quoted a distant price for one load, so a full hold looked profitable and lost money. The market now quotes the average for the chosen lot, and the chart names the load that earns most. Following that advice for six crossings on seeds 1 to 8 took 720 ducats to between 1,254 and 1,834.
- Ships could clip headlands on some routes because the line of sight was sampled too coarsely. Routes now keep clear of cell corners. No ship was found ashore in one simulated year on seeds 77, 21 and 5.
- 90 tests and distribution validation for 35 ports pass, and so do ten browser playtests. The new one plays a newcomer from the title through three crossings using only what is on screen: two passing runs took 720 ducats to 1,452 and 1,262, each with two meetings and a promotion.
- A first visit grew from about 0.6 MB to 728 KB for Latin languages and 679 KB for Chinese and Japanese. The limit in `scripts/verify-dist.mjs` was raised from 700 to 740 KB for the carved interface and its pictures.
- Reviewed by eye at 1440×900 and 390×844: title, dialogs, meetings, raid, battle, chart and every panel, in English with samples in Simplified Chinese and Japanese.
- Not verified: whether people find it fun. No human playtest of this build has been recorded, and the bots measure rhythm and balance only. Everything listed as unverified under R1 still applies.

## R2-D | A harbor that answers

Contract: [living harbor](living-harbor.md). Measured over 360 days on seed 3 with every good the port uses kept on its shelves, against the port left to rivals and overland trade.

| Port | Before, alone / supplied | After, alone / supplied |
| --- | --- | --- |
| Zara, opening 7,200 | 7,560 / 7,560 | 7,234 / 9,360 |
| Bari, opening 13,500 | 14,175 / 14,175 | 15,545 / 17,550 |
| Comisa, supplied, homes only | 2,120 | 319 |
| Comisa, supplied, two works only | 600 | 320 |
| Comisa, supplied, two works and two homes | not measured | 845 |

- The first version compared every port with one level of comfort and halved distant cities in three unattended years. Each port is now compared with what its own produce, overland trade and calling houses usually give it. Afterwards every port stayed between 0.85 and 1.39 of its opening population on seeds 3 and 9.
- `test/harbor.test.mjs` covers growth, decline, the named cause, hands, traffic, 36 story outcomes in five languages and each lasting consequence.
- The pacing run stayed solvent on seeds 1 to 6: 1,981 to 5,189 ducats after 60 days, a new ship by day 4 to 12, rank 4.
- First download: 731 KB in English, 682 KB in Chinese and Japanese. The limit was not raised.
- Captures of a poor and a busy Zara, the works panel and outcome cards were inspected at desktop and phone width.
- Open: no person has played it, and the texts have had no native review.

## R2-E | Open ground and a working network

Contract: [open ground](open-ground.md). Same container and software rendering as R1.

The same fourteen works at Comisa for 540 days on seed 3, shelves kept supplied and output carried off:

| Layout | Fish shipped | Wine shipped | Residents | Houses the residents raised | Cost |
| --- | --- | --- | --- | --- | --- |
| Works by the quay, homes near well and market | 7,632 | 1,680 | 1,778 | 8 | 6,140 |
| Works far from the warehouse, homes beside the curing sheds | 5,966 | 1,412 | 1,778 | 13 | 6,260 |

- With nobody carrying the goods away, both layouts choke on a full market and end level. Layout pays only when ships serve it.
- `test/ground.test.mjs` covers opening ground in 35 ports, each refusal, forecast against result, layouts, steps and settlers, the factor's limits, a weaving shop fed by a captain from another port and stopped by removing the rule, and two years of whole, bounded ledgers.
- Three unattended years on seed 3 left ports between 0.85 and 1.16 of their opening population.
- The pacing run is unchanged on seeds 1 to 6: 1,981 to 5,189 ducats after 60 days.
- All twelve browser playtests and 103 rule tests pass. The `ground` playtest places a warehouse by pointer and salt pans by arrow keys on the harbor, a well from the phone grid, and sets a selling rule.
- The first version placed buildings on a grid inside the panel. The player asked why the harbor was not used. It now is, and the grid remains only on phones.
- Saves of earlier versions are no longer converted, by the player's decision, because nothing has shipped.
- First download: 742 KB in English and Spanish, 693 KB in Chinese and Japanese. The limit was raised from 740 to 752 KB for the plan, the book and three pictures.
- Open: no person has played it, and the texts have had no native review.

## Painted character textures

The [cast sheet](art/portrait-cast.jpg) shows the 19 reviewed exports from the [local Draw Things workflow](draw-things.md). The built game uses the portraits in conversation, Company and negotiations. Discovery illustrations and sea encounters retain their separate SVG art.

The full check passed 103 tests. First play including the automatic pilot conversation measured 701 KiB in Simplified Chinese, Traditional Chinese and Japanese, and 750 KiB in English and Spanish. All 19 files decoded at 320 × 384 in Chromium. Together they weigh 626,822 bytes. The contact sheet and [desktop](art/portrait-zara.jpg) and [mobile](art/portrait-ines.jpg) captures are documentation only.

A separate replay of Ante with the final production script produced a byte-identical WebP on the same machine.

## Quanzhou merchant house

[Browser capture](art/quanzhou-trial.jpg) at 1366 × 768 using a debug relocation, with the new regional texture requested once. The quest still points to Zara because the fixture skips travel. [Model trial and export](draw-things.md#regional-building-trial). All 103 tests passed. Distribution checks cover the new texture coordinates and restrict placement to Quanzhou across the Quanzhou, Hirado and Zara fixtures. First play stayed at 701–750 KiB.

## Quanzhou projection and regional kit

[Daylight browser capture](art/quanzhou-aligned.jpg) from a 1366 × 768 debug visit. The initial Zara quest remains visible because the test moved the ship directly. Compared with the [trial](art/quanzhou-trial.jpg), the merchant houses, new residences and warehouses now follow both paving axes. The two pagodas share one new texture at different scales. The central gate and ships retain their geometry. The full check passed 103 tests and the regional placement and projection checks. First play measured 701–751 KiB. The 161,848-byte regional atlas is loaded separately and rebuilt byte-for-byte from the approved cutouts.

## Quanzhou relighting pilot

[Matched crops](art/quanzhou-towers.jpg) at 1366 × 768. Left shows the former sprite, right shows the new civic mesh. Top is noon and bottom is 01:00. Clicking the nearer tower opened Contracts. The mesh uses object-space stone and roof treatments, restrained edge colors and real directional and hemisphere lighting. Night sky and ground bounce are cooler across harbor geometry. The sun direction stays fixed and changes in color and strength. Surrounding painted houses still retain their original lighting.

The standard Quanzhou distribution fixture rose from 83,288 to 90,184 solid triangles. Both towers share the existing civic material. The regional texture fell from 161,848 to 133,730 bytes. These are asset and geometry measurements, without GPU timing. The narrow openings and repeated roof tiers remain visibly geometric. Review them before scaling to ordinary houses.

## Twin tower refinement

[Matched browser crops](art/quanzhou-refinement.jpg) show the first mesh on the left and revised towers on the right at noon and 01:00. The revised five tiers use narrower eaves, raised tips, lighter stone, gallery rails and arched reveals. The taller base has fewer doors than the upper galleries. Clicking the tower at night still opens Contracts.

The Quanzhou fixture reached 99,656 solid triangles with fully modeled gallery posts and brackets. Thin parapet details and tapered bracket faces reduced that to 94,056, up 3,872 from the first mesh. The count is for the fixture, not a mobile GPU benchmark. Fine masonry still loses detail at default zoom and the two towers share one design.

## Painted Quanzhou landmark

[Matched comparison](art/quanzhou-painted-comparison.jpg) shows the previous refined mesh on the left and the painted surface pass on the right. Top is noon and bottom is 01:00. [Daylight detail](art/quanzhou-painted-day.jpg) and [20:00 detail](art/quanzhou-painted-evening.jpg) are crops from the zoomed 1366 × 768 browser view. The debug visit relocates a ship and sets the hour. Picking the tower opened Contracts. The console reported no errors. The source material atlas reproduced byte for byte on the same machine.

The separate Quanzhou landmark module and atlas total 40,470 bytes before transport compression. First play stayed under 752 KiB across all five languages. The distribution check imports the shipped model, checks vertex data, UV bounds and atlas dimensions, and counts 88,512 solid triangles including the landmark in the Quanzhou fixture. The earlier fixture had 94,056. All 103 tests passed. Repetition of the five arcade tiers is visible at high magnification. No mobile frame rate measurement was made.

## Quanzhou lane clearance

The old west tower base reached z = −9.147 past the first curb at z = −9.5. The east tower reached z = −10.063 inside the lane. [Revised browser crop](art/quanzhou-precinct.jpg) shows the common terrace, threshold steps and relocated dye racks. The shipped geometry check covers the reserved columns, both tower bases, full mesh extents and warehouse footings. Clicking the west tower after panning opened Contracts. All 103 tests passed.
