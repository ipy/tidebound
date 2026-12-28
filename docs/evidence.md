# Evidence log

The E1 experiment, its trading console and its rules were removed before release. The first entries below are kept as history and can no longer be run.

## E1 integration record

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
- 103 rule tests pass. After the final change to placement only four browser playtests were run again: `works`, `ground`, `saves` and `layout`. The other eight had passed before it and were run again under R2-B. The `ground` playtest places a warehouse by pointer and salt pans by arrow keys on the harbor, a well from the phone grid, and sets a selling rule.
- The first version placed buildings on a grid inside the panel. The player asked why the harbor was not used. It now is, and the grid remains only on phones.
- Saves of earlier versions are no longer converted, by the player's decision, because nothing has shipped.
- First download: 742 KB in English and Spanish, 693 KB in Chinese and Japanese. The limit was raised from 740 to 752 KB for the plan, the book and three pictures.
- Open: no person has played it, and the texts have had no native review.

## R2-B | Sea power

Contract: [sea power](sea-power.md). Same container and software rendering as R1.

- `test/coast.test.mjs` holds 16 tests, at least one per acceptance rule. Five unattended years with wars stayed supplied, whole and bounded on seeds 1, 2 and 3.
- The contract first said two light traders beat any raider pair. They do not: against two fustas they lost 39 of 40 duels, against one they won 28 of 40. The contract was corrected to say so, not the numbers tuned to fit it.
- The `war` playtest takes a commission, joins a second ship, bombards Valona, orders a company by its card and by the ground, leaves the rest to the officer and holds the port. It sets up the fleet, the position and the fallen walls directly, so it proves the choices work, not that a player reaches them at a good pace.
- `layout` now also measures the siege board, the fight ashore and a squadron in action at two widths in five languages.
- Looking at the first captures found faults the rules could not: the harbor stopped drawing when a landing began, companies stood on top of each other, the camera left the fight behind, and signal buttons ran off a phone. All were fixed.
- Two playtests were wrong, not the game. `career` clicked while a promotion card was opening. It now answers the card as a player would.
- Open: no person has played it, native readers have not seen the texts, and real graphics hardware has not drawn the field.

## R2-F | Far waters

Contract: [far waters](far-waters.md). Same container and software rendering as R1.

- `test/waters.test.mjs` holds nine tests, at least one per acceptance rule. Five unattended years stayed supplied and balanced on seeds 1 and 2, and with the war ledger on seed 3.
- Looking at the finished map found a fault every test had passed. The source outline of Asia jumps the date line, which turned the land mask inside out between 65 and 69 degrees north. Ships to Kholmogory sailed across Finland. The generator now unrolls such outlines, and ships round the North Cape.
- The `waters` playtest sounds the Pašman Channel (94 miles become 74), lands the loads a warning asks for, sells the chart in Venice and crosses from Manila to Acapulco. It moves the ship near the end of the crossing, so it does not show how weeks at sea feel.
- The pacing run stayed solvent on seeds 1 to 6: 1,547 to 5,069 ducats after 60 days, rank 4. The lowest is under the earlier 1,981, because Zara to Spalato is longer until the channel is known.
- The chart became a part of its own. The first download fell from about 745 KB to about 720 KB in English and 683 KB in Chinese and Japanese, with seven more ports.
- Coastlines are Natural Earth 1:50m, public domain. The new monuments, the fur icon and four journal plates are drawn by this project's code. Manila in 1550 was a Tagalog town, and its harbor shows a palisade and thatch, not the later Spanish walls. No historian has reviewed any of it.
- All fourteen browser playtests passed on the final build. `saves` first timed out while three simulations shared the machine, and passed when run alone.
- Open: no person has played it, and native readers have not seen the texts.

## R2-G | Six houses

Contract: [six houses](houses.md). Same container and software rendering as R1.

- `test/houses.test.mjs` holds eight tests over all twenty ways, the measured effect of each lasting change, regard and its range, the monthly letter and the false oath. A client test renders every scene, answer, ending and opinion in five languages.
- The `houses` playtest puts a matter off, takes it up, is refused for want of wine, settles it, and finds it remembered on the parley card and in the company panel. The first screenshots showed uneven answer buttons and, on a phone, a portrait over the purse. Both were corrected.
- Six portraits are drawn by this project's code. The people, their affairs and the pillar at Mozambique are invented. The Ottoman ban on grain exports, quarantine at Ragusa and the rubbed-out history of pilots rest on general knowledge, with no archival check.
- Open: no person has played it. The stories were written by one author in five languages and have not been read by native readers.

## R2-H | Partners and hands

Contract: [partners and hands](company.md). Same container and software rendering as R1.

- `test/company.test.mjs` holds six tests, one per mechanism and acceptance rule. Goods balance with loads in carriers' hands.
- The `company` playtest orders timber, sells half of the salt pans, lets rooms, borrows on a crossing to Ancona and repays it on arrival.
- All rule tests pass. Five unattended years stayed supplied and balanced on seed 1 with the six houses and on seed 2 with the partners as well. Sixty paced days on seeds 1 to 3 ended with 1,972 to 4,988 ducats at rank 4.
- The browser run found that house stories opened ahead of the map quest and one after another in the same port. The quest now comes first, and only one scene opens by itself on each visit.
- Rents, premiums and share prices are chosen for play. Sea loans of this shape are historical, the rates here are not from an archive.
- Open: whether a player finds these offers without being shown.

## R2-I | Contenders

Contract: [contenders](contenders.md). Same container and software rendering as R1.

- `test/contenders.test.mjs` holds five tests, two more are in the client suite. The `contenders` playtest starts a game on Expert with two model addresses, one answering and one down, and wins a market.
- Total rival income over 120 days on seeds 1 to 4, with raiders at sea: 138,000 ducats on Relaxed, 162,000 on Standard, 170,000 on Hard, 184,000 on Expert. Single houses vary more than this from seed to seed.
- Measuring this showed that one cargo of silver from Hirado to Quanzhou earned 15,000 ducats. Regional prices for silver, silk and porcelain around the China Sea were brought closer together, and the same cargo now earns 4,700.
- Five unattended years stayed bounded on seeds 1 and 2 of the wide world and of the Adriatic alone on Standard, and on seed 3 on Relaxed and on Expert.
- Open: the settings are judged by rival income, not by how hard a person finds them. No real model has been connected here, only a stand-in with the same interface.

## R2-J | Shared waters

Contract: [shared waters](shared-waters.md). Same container and software rendering as R1.

- `test/shared.test.mjs` holds thirteen tests. One seat runs exactly as the single game over 60 days. The network test loses the first answer to every command and restarts the host.
- The `shared` playtest opens two pages on one host. Both buy from the same six loads of salt, one waits while the other fights, and the pace passes on when the first page leaves.
- Three captains over 120 days left goods balanced to the unit.
- A first view is 55 KB of text, an hour of changes about 2 KB on average, with ships in port.
- Running it found three faults, since fixed: a missing picture in the waiting line, a view without the empty goods ledger that previews need, and difficulty buttons that ran off a 360 pixel phone.
- Fights are calculated again by the host. A browser whose sine and cosine differ in the last digit could show a slightly different fight from the one that counts. This was only tried in Chromium.
- Open: no two people have played together. Connections over the internet were not tried.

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

## R2-K | Painted characters and regional buildings joined

The branch `art/draw-things-harbor` is merged. Earlier entries above describe its own runs.

- First play: 709 KB in Chinese and Japanese, 745 KB in English and 746 KB in Spanish, Ante's portrait included. The limit stays 752 KB.
- The towers ship as an ordinary `.js` part. As `.mjs` they would not have loaded from the shared host, which did not know that type.
- Kholmogory, Cairo, Masulipatam, Nanjing, Manila, Acapulco and Callao opened with three houses each, because their terraces were never listed. They now open as full towns, and a port without terraces stops the build.
- Nanjing and Hirado use the regional kit. Nanjing's porcelain tower comes from the builder of the Quanzhou towers. Both ports were inspected at 1366 × 768 in daylight.
- Five years without orders pass on three seeds, in the region and along the coast.
- A frame of the opening harbor costs 447 ms instead of 407 ms in software rendering, about a tenth more, since every painted wall now takes light. No real graphics card was measured.
- Open: Marco, Stijepo, Ibrahim, Amina, Daud and Shen have briefs but no paintings. Draw Things runs only on the owner's machine. Their scenes show no portrait until then.
- Storehouses beyond the Mediterranean now follow each port's own houses. Six ports were inspected at 1366 × 768.
- Final build: 168 tests pass in `npm run check`, and all eighteen browser playtests pass, run two at a time.

## Removal of the first trading prototype

The three-port trading console, its rules, its catalog and its 43 tests are gone, with every link to them. `npm run check` passes with the remaining 125 tests. A browser without WebGL 2 now shows a notice over the opening screen that says what it needs, checked with 3D switched off.

## R2-L | Peoples and shores

Contract: [peoples and shores](peoples-and-shores.md).

- **World.** 127 ports, each with a line about the town as it stood around 1550, in five languages. The line shows on the chart, in the market and at the first landfall.
- **Founding.** Survey, leave, settlers, landing, growth and dwindling are measured in `test/found.test.mjs`. 61 anchorages carry the name of a port history put there later.
- **People.** 24 companions and 14 houses. Tests play every part in both or all its ways, check that both endings of a companion and both endings of a house last, and render all scenes in five languages. Each calling is compared with a ship that has nobody of that calling.
- **Settled friends.** `test/houses.test.mjs` puts each of the 24 in the port where their story ends and measures their gift against the same port without them. A player asked why a friend ashore should cancel harbor dues, and there was no answer, so the gift now follows from their calling and the scene says why.
- **Cost of a work.** A player who knew nothing of the game paid 435 for a warehouse and was surprised by 400 more for its timber and iron. The building bar now gives the cost of materials before the order.
- **Browser.** One playtest hires Inês, sends her home, invites her again, hears her three parts and keeps her, then sees Esohe settle at Benin. Another settles the matter of the house Marojević and answers for it a month later.
- **Routes.** The first look at a route from Callao to Zara froze the chart for 2.8 seconds in Node. It now takes 0.6, with the same length and the same number of turns on all 42 routes compared.
- **Fixed on the way.** A message in a bottle could mark a cell of land, because the mark was rounded after it was checked. The charter of Comisa was kept in two places and is now kept in one.
- **Size.** First play is 723 KB in Chinese and Japanese, 760 KB in English and 761 KB in Spanish, under the limit of 790 KB. Stories and port lines arrive after the first harbor. A world left alone for a year saves as about 535 KB.
- **Open.** 27 of the 38 companions and heads of house have no painting. They are shown by the sign of their calling, and their scenes without a picture. No real graphics card was measured.

## Every building sculpted and painted

Contract: [sculpted buildings](sculpted-buildings.md).

- **One method.** Twenty manners of house in 72 designs, their stores, the works, and the church, temple or fort of every port share one kit and one set of painted swatches. The flat house paintings and the shader patterns are gone. Towns seen from the sea are the same models with less detail.
- **Seen.** All 127 ports were looked at on contact sheets at noon, 24 of them again close up. Finished harbors were inspected in the browser at noon and at dusk, on a desktop and a phone, with works half built, finished and in hand.
- **Corrected on the way.** Beams pierced sagging roofs, courtyard roofs had open seams, and pale thatch and stone roofs took red tile.
- **Size.** First play fell from 760 to 657 KB in English and from 723 to 620 KB in Chinese and Japanese.
- **Triangles.** The fullest port has 259,000, above the first target of 160,000. Leaving out faces that neither the eye nor the sun can reach changed fewer than one pixel in two thousand in 24 compared views.
- **Open.** No real graphics card or phone was measured.
- **From the same player.** The route panel called the wages of a whole voyage a daily wage. The sign after a sale said profit, though dues and wages were still to come. The list of works gave no word on what each does. All three now say what they mean.
- **Browser.** All nineteen playtests pass on this build, one at a time.
- **Young towns.** Eighty settlers used to land beside a stone church, a bell tower and four stores. A founded town now opens as a camp of tents round a hall, becomes a village at its fifth house and a full port at its twelfth.
- **Founding by hand.** A twentieth playtest surveys the Cape, pays the people of the shore, lands 80 settlers under a name typed by the captain, sets the weekly fund and waits for the first newcomers. It is also seen on a phone.
- **Five years without orders.** Seeds 1 to 4, one at each rivalry setting, in the region and along the coast: towns stay fed, books balance, and no house is without both money and ships.
- **Selling at a loss.** The sale button now turns red with a mark when it would bring less than the goods cost, since it sits beside the button that bought them.

## Complete cast and night lighting

The [60-person sheet](art/portrait-cast-60.jpg) follows the [ledger](../art/portraits/cast.json) in reading order. The original 19 exports are unchanged. Draw Things generated 33 outstanding subjects and eight previously unlisted [destination speakers](draw-things.md#speakers-outside-the-original-ledger). All 41 were reviewed and accepted. The 41 files total 1,277,810 bytes. A Metal failure at Meena stopped production after the first twelve. The serial run resumed at Meena. The paintings interpret details loosely. Marco wears blue and gold instead of plum, and Chetty's forehead mark differs from the brief. Costumes are illustrative.

A fresh Chromium session requested no portrait at the title and only Ante at Begin. Using debug replies for Lan and Zhou, I checked the requested image, decoded size, screen bounds, text overflow and Continue action in both Chinese scripts, Japanese and Spanish at 390 × 844, and English at 1366 × 768. The frame extends beyond the card by design. The text and viewport did not scroll horizontally. See [Lan on mobile](art/portrait-lan-mobile.jpg) and [Zhou on desktop](art/portrait-zhou-desktop.jpg). The scene fixtures reuse the opening harbor.

The full check passed 146 tests, including specific portrait paths for companion and house dialogue across all languages. First play was 618 KiB in both Chinese scripts and Japanese, 655 KiB in English and 656 KiB in Spanish. The fullest port measured 259,165 triangles. See the [harbor review](visual-review.md#harbor-findings-on-the-expanded-world) for lighting, framing and follow-up priorities.

## Town centers, the drawn finish and one key

A player could not tell why a tower stood in the street at Venice, and asked that nothing look like low-poly geometry and that buttons line up. All three had one cause each.

- **Centers.** The plan in [the middle of a town](town-center.md) now holds in all 127 ports. `test/center.test.mjs` reads the solids of every port: none stands on a plot or in the street, each has a yard, a head of the square, stores and a crane, and each landmark has a name. It found four ports whose fort, temple steps or wall still reached onto a plot, and they were moved.
- **Finish.** [The drawn scene](drawn-scene.md) describes the shapes and the ink pass. The fullest port measures 253,545 triangles, less than the 259,165 before, because grass became blades. The five main hulls now take about 5,000 to 11,000 triangles.
- **Keys.** The red key had a rim, height and lettering of its own. All keys now share one shape. A new check in the `layout` playtest compares every row of buttons at two sizes in five languages. It found nine uneven pairs in the list of rival houses, since fixed.
- From the notes of the agent playing without any knowledge of the project: the order to build now states the cost of materials beside its price, and "Not now" says where the offer waits.
- The stated cost of materials was compared with what six buildings at Zara really paid, on two seeds: within 6 ducats of 541 to 670.

## A clear, painted scene and people who work

The owner found the porter's walk wrong (same arm and leg together, a stoop with empty hands, sacks from nowhere), the cutouts hard-edged and out of the light, and the fountain's masonry wrong. A first answer, a watercolor finish, was judged far worse because it was not clear. It was removed. The mark is now the scene art of Uncharted Waters IV.

- **Causes.** [Life on the quay](quay-life.md) names each one. Straight cuts of light came from paintings folded into flat planes, each with a single brightness.
- **People.** `test/porters.test.mjs` plays every lane frame by frame. The right hand goes with the left foot. Without a load the back leans less than five degrees. All six sacks exist in every frame, none moves more than 0.09 units in a sixtieth of a second, and a moving sack is always at a hand or shoulder. The test found that a sack laid down jumped back to its old pile until the porter had straightened. That is fixed.
- **Finish.** [The drawn scene](drawn-scene.md) describes the shade in corners, contour, grade and water, and the rejected trial.
- **Masonry.** Fountain, cross, kiosk, tree bench and tower steps are laid stone by stone. The bell tower of Venice has brick in running bond. The crane is a braced treadwheel with rope and sling.
- **Size.** First play is 599 KB in Chinese and Japanese, 637 KB in English and Spanish, about 30 KB less than before, because the painted cutouts left the sheet. The limit for triangles in a port rose from 265,000 to 285,000.
- **Water.** Reflections broke into dark specks because each ripple moved single points. They are now read as a soft upright smear.
- **Swells and smoke.** A sea fight close up showed small rings and straight edges in the water, the cells of the noise its crests were made of. Crests are now bent wave trains. Gun smoke was a row of equal soft balls. It now billows, takes the sun and thins out.
- **Resculpting.** The player still saw low-poly objects. Close views at double density showed which: flat blotched sails, bare hulls and decks, saturated two-tone clothes, hexagonal bollards, black slots for tower windows and plain boxes for bales. All 26 hulls, the clothes and those things were rebuilt and seen again at Venice by day and dusk and at Calicut by day. A main hull now measures 6,889 to 13,794 triangles and a regional hull 1,545 to 12,297, sails included. The fullest port stays under the same limit at 284,013, because flush paving no longer draws rims too thin to see. Frame time on a real graphics card is still unmeasured.
- **Coasts, night and landmarks.** Coasts at sea followed the triangles of the ground because land began a step above the water. They now slope through it. Night was daylight turned down and now has a moon, glints on the water and lamps that light their surroundings. Valona's mosque and Ancona's lighthouse were the last plain blocks near the square. Twelve ports from Ancona to Hirado and Quanzhou were seen afterwards in the same finish.
- **Pictures of meetings and sights.** The test player noticed that event pictures were flat outlined drawings inside a painted game. All 13 meetings and 30 sights are now rendered from the game's own ships, people, stone and water by `scripts/scenes.mjs`. The eight Adriatic sights had no picture before. Together they are 839 KB and none is over 32 KB. A picture loads only when shown, so the first visit does not grow. Every one was inspected, and two were seen in their dialogs on desktop and phone.
- **Freight on the quay.** The crates and casks beside the crane were the same in every port. The two goods a port makes most of now lie there as sacks, casks, bales, jars, logs, bars or crates, and stall awnings come in five dyes. Zara, Danzig and Surat were inspected.
- **Second test player, more fixes.** The goal now lets a speaker who still waits speak again; before, "Not now" left it pointing at him without effect. Sealed loads say how much of the hold they take, the plot price says the ground is already in it, and the plan explains green, red and uncolored ground. The three targets in battle start with a capital like every other button.
- **The second player's report.** An agent that knew nothing of the project played a frozen build for about 330 actions, on a desktop and a phone screen. It rose from Skipper to Captain of the Adriatic, sailed to Lisbon and Bilbao, built two works, signed a companion and found one map sheet. It saw no console errors, and a reload restored its game. It listed sixteen findings. The worst were already fixed here when the report came: the small cross of the first search, time buttons that moved, fights that opened at full speed, time running behind open pages, and a chart that lost its sea.
- **Findings that did not repeat.** On the current build the change button and Escape both leave the building plan, a seat out of reach is greyed, and picking a port in the market list buys nothing. Set sail keeps one place whatever the panel holds, at both screen sizes. On the phone Repair is in the fleet, the last tab shows its whole name, and a tap up to 18 pixels from a port still picks it.
- **Three last words from that report.** A rival's table now heads the choices "Your request", since the player took one for a purchase. A failed delivery says the shipper took back the sealed loads. Standing in a town says on hover what raises and lowers it.
- **Left as it is.** Reading a page slows time to normal speed and does not stop it, because the world goes on while a captain reads. The pause button stops it.
- **Still open from that report.** On a touch screen nothing names gold, hold and hull or explains standing, since both rely on hover. Building ground has no color key. Both are in the plan.
- **All twenty playtests** passed in one run on commit `2c0626b`, with 164 tests.
- **Two matters in hand.** The strip at the top showed one goal, so a rival house's errand was hidden behind the map or a buried chest and the player looked for it in vain. It now shows two, houses included. Pressing one plots the course, or opens the scene that waits.
- **The `saves` playtest.** It failed three times in five at the second tab. A trace showed the save and its lock answered within 20 ms, and the tab then waited 30 seconds for its first picture while software drawing served the other one. That step now waits longer. A browser with a graphics processor stops drawing a hidden tab.
- **Time and the open page.** The second player lost weeks of wages reading pages at the fastest speed. Opening a page now brings time down to normal speed. It can be raised again, and shared waters keep the pace their captains set.
- **The keepers of the map.** The goal said their ports were marked on the chart, and the player could not tell which. Pressing the goal opens the six ports by name, and each one now plots its own course.
- **What homes are for.** The player waited for rent from a finished house. The note on homes now says they bring workers and buyers, and no rent.
- **Soldiers at sea.** The second player hired twenty soldiers, was boarded with a crew of five, and lost at once, because soldiers did not fight at sea. They now hold the rail beside the crew and share its losses. In twenty fights each way, eight hands facing twenty-four lost every one alone and won every one with forty soldiers. The warning and the battle plate show them.
- **Pace of a fight.** A battle or landing began at the voyage's speed, so at the fastest it was over before it could be read. Both now begin at normal speed.
- **"This sea" on the chart.** With a far destination chosen it kept showing the world. It now shows the sea the ship is in.
- **The building board in a narrow window.** The layout playtest failed at its new 760-pixel width: the facts of a plot ran into the next column and the board lay under the zoom buttons. Below 1080 pixels the board now clears the tools and lists the facts in one column.
- **Old soundings of rock.** A charted channel offered to be sounded again after 30 days. Only sand moves, so only sandy channels ask for it now.
- **Windows between a phone and a desk.** The speed readout made the helm too wide for a 760-pixel window, and the founding playtest failed because its survey button lay off the screen. The helm now keeps clear of the tools and takes a second row when it must. The upper plates ran off the same window before that; they now share its width. Checked from 724 to 1280 pixels in English and Spanish, and the layout playtest covers 760.
- **What a choice did to your name.** The second player found their standing in Zara below zero and could not tell why: they had taken the salt and left the crew. The scene that follows a story choice now names the ports it moved, with the amount.
- **Contract rows and one-ship companies.** A contract's text keeps its own column beside its picture on a phone. The rule for your other ships is shown only once you own two.
- **The search off Incoronata.** The second player reached "the waypoint" and no scene came. They had sailed to the depth badge of the Pašman Channel, 12 miles from the small red cross; the scene needs 6. The cross is now larger, stays clear of badges, and a click near it sets the course on it exactly. The goal at the top of the screen sets the same course. A buried chest uses the same mark.
- **Speed at the helm.** The deck showed the wind's knots but not the ship's. It now shows both. The number comes from the same function that moves the ship, and a test compares it with the miles made each hour. Seen on desktop and phone.
- **A name for the mosque's porch.** The unit suite found that one face of Valona's new porch counted as the empty corner of the square, which has no name. The border now runs past it.
- **Small pictures.** The goods and signs of the interface were cartoon drawings with thick ink outlines. All 42 are now still lifes built from the game's own shapes and paint and rendered by `scripts/pictures.mjs`. The sheet grew from 89 to about 130 KB because each picture is sharper, 112 pixels instead of 96. Six pictures that nothing used were removed. The sheet and the market, works and journal panels were inspected on desktop, and the market and works panels on a phone.
- **Second test player, first notes.** The pace buttons moved when a name grew longer, so the board now keeps one width. The list of ports was the browser's own white box and now opens as parchment where the browser supports it.
- **Soldiers.** A landing still used colored pegs drawn over the roofs, with the lanes across domes. Companies are now people in livery who stand in the scene. `test/ranks.test.mjs` checks that a planted foot does not slide, that arm and leg go crosswise, and that a man has at most 760 triangles.
- **Softness.** The owner found the finish noisy and harsh, and worse than the original. Renders of three versions side by side showed why: sharpening, outlines, a contrast curve, grainy shade and dark water. All five were removed. See [the drawn scene](drawn-scene.md).
- **Phone.** The harbor opened with more than half the screen on empty water. It now opens on the square, the church and the first streets, with the ship below them.
- Seen in Venice, Lisbon, Naples, Alexandria and Quanzhou, by day and at night, at sea, on the chart and on a phone, in Chromium with software rendering. No real graphics processor has drawn it.

## The brush, and meetings that belong where they happen

The owner still saw low-poly models in the pictures, and named the way out: render the solid scene as a hand painting, as ink and gouache looks are made in animated film. The owner also played, and met too many events, too much alike, some out of place and some without a clear purpose.

- **The live brush.** Harbor, sea and battle gather their color into planes along the form, take a painter's palette and lay the water on in dabs. See [the brush](drawn-scene.md#the-brush). Zara by day and by night and the open Adriatic were compared with the frames before. A first trial with a broader brush swallowed people and rigging and was dropped.
- **Painted pictures.** `art/brush.mjs` lays all 24 meetings and 30 sights down in opaque strokes, 938 KB together, each fetched when shown. An image model run on this machine was tried for minutes, was not viable and is not used. No generated picture is in the set.
- **Meetings.** 21 kinds in place of ten. Each has its own waters, season and state of the ship, each choice says what it costs and brings, and the outcome lists what changed. Rules in [pacing](pacing.md#meetings-at-sea).
- **Tests.** `test/sea.test.mjs` checks that a patrol, a fishing boat or a raft never appears in mid-ocean, that a patrol names a real port and flag, that no kind returns within sixty days in a year under way, that the stowaway comes once, and that every text exists in five languages.
- **Rhythm.** Six simulated sessions of about 17 minutes hold 10 to 12 choices at sea, 8 to 9 moments a minute, and no lull above 41 seconds.
- **Signs on a touch screen.** A tap on gold, hold, hull or standing names it. **Ground key.** The building bar shows the scale from poor to good and the color of ground that is not free. Both were inspected at 390 and 1100 pixels.
- The live averaging described in the first version of this pass was removed again. See the next section.

## Painted dock labor, superseded

The chapter above replaces this design. The record stays because the clip shows what was judged.

[Zara, a complete delivery](art/porter-delivery.webp) shows a hand lifting a sack beside the cart, walking to the receiving point by the crane, setting the sack down and returning empty. This cropped recording uses 166 consecutive canvas frames from the built client, from a fresh game with the normal simulation running and no berth edits. Playback is ten frames per second and the clip loops. Changing light reflects the game clock during software capture. The clip is outside the shipped site.

The [quay workers](presentation.md#quay-workers-in-motion) replace the solid prototype in 625dd2a. The upper body, sleeve and parcel come from the team in the original quay painting and the leg and boot from the porter in the cargo painting. Both are in paint.webp. Different parts turn at their joints while the stance foot stays planted. I checked pickup, the loaded stride, the drop and empty return against the stationary merchants at close zoom through the ink pass. The crane remains scenery. A sack represents handling activity in either direction. The berth clock does not identify a specific good or a receiving ship. Workers have fixed stations and the visible backlog is limited to two trips per hand.

The earlier berth-driven version passed 150 tests. The simulation's handling function triggered one trip in the test. Repeated snapshots did not commission extra work. The busiest crew uses 316 triangles including contact marks. The fullest port with that crew measures 253,861 triangles. First play ranges from 631 to 669 KiB. This is a Chromium visual check and does not measure mobile GPU performance.

### Opening work and overlap regression

The earlier demonstration advanced a berth manually. In an unmodified start with the default seed, Zara had stock but no berth advance during the first 50 simulated hours. The updated recording above uses the normal Begin and Promise actions, then resumes at speed one after zooming. The hand leaves the cart without an order from the player. Stock staging is a presentation decision, limited to one observation per day and subject to a change in stock after the first visit.

The vertical offset between layers left them on one plane. The corrected layers separate along the camera ray. A test checks the distinct planes through 150 pose updates. In Chromium with SwiftShader, 12 paused captures of the 96 by 96 pixel worker crop were pixel-identical. I inspected the moving sequence at the cart, across the quay, at the receiving point and on the way back. This checks one renderer, without physical device coverage. The full gate passed all 152 tests.

## Drawn, not blurred

The owner found the averaged picture blurred and named `art/paint/houses.png` as the level of detail to reach. The two were laid side by side at the same scale, by eye and by measured color.

- **Averaging removed.** The three filter passes are gone from harbor, sea and battle. A harbor starts at two points for each screen point.
- **Redrawn swatches**, at 384 points a side instead of 256: roof tiles with crest, edge and lip, mottled limestone, quieter dressed stone. The first sheet is 105 KB, the second 155 KB. Its limit rose from 120 to 160 KB, because it loads after the first harbor.
- **A sepia pen** on edges and folds, lighter from afar.
- **A lighter hand.** The owner found the lines heavy in some scenes. They had one strength everywhere, and one point is wide on a plain screen. They now follow the sun and ease off on dark surfaces, on folds and on such screens.
- **Forms**: chimneys with a pierced head and tiled cap, a church porch with a proper gable, brick towers laid in brick instead of boards.
- **Trees by region.** Lübeck and Quanzhou no longer grow olives.
- **Light**: the sun stands more in front, so walls are cream instead of grey. Halos of lamps are no longer cut in a straight line by a tree.
- Open: cost on a real graphics processor or a phone is unmeasured. A courtyard house, distant foreign houses and the great sights are still plainer than the painting.

## A town at work, and people in its streets

The owner asked for production, chains, workers and housing that play better than in Patrician III, and then for people whose growth can be watched. Rules are in [a town at work](town-works.md), the streets in [quay life](quay-life.md). Migration between towns is left out on purpose.

- **People count.** Laborers, craftsmen and merchants are numbers that add up to the residents. Works ask for one calling, so an old port runs short of hands at the fourth or fifth workshop.
- **Homes are raised in place**, from cottages to craftsmen's and merchants' houses, and pay rent by comfort and by who fills them.
- **Fourteen workshops in place of five**, and one new good, tools, at the end of timber, iron and tools. A work beside its supplier yields 10% more. A test runs that chain in one port without the captain.
- **Said before paid.** The works panel has three pages, and each workshop shows what it would earn in a week. A test holds that figure to within a fifth of what the first weeks bring.
- **Balance.** Five unattended years in every port stay between half and 1.43 times the opening population, with a median of 0.97, the same shape as under the old rules.
- **Streets.** Six to 48 walkers come out of doors, take stairs and lanes to the market, the well, the quay, the church, a workshop or a friend, and go home through a door. `test/streets.test.mjs` follows 450 seconds of a town and fails if anyone appears, vanishes or jumps in the open. It also finds a way between sampled doors in every port.
- **Growth.** A week that brought people sends families along the quay with their bundles. A new house rises course by course within its poles for twenty seconds. The captain's works show the share that is built.
- **Found by looking.** The first poles were a cage taller than the house. Walkers crossed the church steps and passed through the men who talk in the square. All three were changed and seen again in Zara. Danzig by day and Quanzhou at night were inspected as well.
- **Cost.** A first visit is 742 to 780 KB. Spanish and English passed the limit of 790 KB at first. Three workshops that no Adriatic port has now load with the far regions, and the picture sheet is packed a little tighter. The triangle limit of a port rose from 285,000 to 310,000 for the walkers.
- Open: nobody but the builder has played these rules yet. Whether they are more fun than Patrician III is for players to say.
- **Late-game player, first notes.** The number of days beside a good, stores and how standing rises were not explained. The market's first column, the fleet panel and the note on strangers' dues now say it. The notice about cargo says when the ship can sail.
- **Gowns.** The hem followed the thighs alone, so a walking woman seemed to bend backward. It now follows the shins below the knee, and a test keeps it over the feet.

## Letters, and where am I

- **The rise was a payment.** Every rank paid coin by itself, so the first and the seventh felt the same. It is now a choice of coin or a larger [letter](pacing.md#letters) toward ships, buildings, companions, a council seat or a town. No rule was added for what a letter buys. `test/letters.test.mjs` covers use, remainder and refusal.
- **Measured.** A simulated newcomer with one ship who only trades reaches the first rank on day 1 to 3, the second on day 4 to 6, the third on day 8 to 17 and the fourth on day 27 to 41 (three seeds, sixty days). It never builds, hires or founds, so it says nothing about the later letters.
- **Where am I.** The late-game player traded in Quanzhou through a hired ship while the screen showed Lisbon, and took it for a fault. The harbor and the name board now show the port the panel is about, and say where the captain is.
- **Where did the money go.** The same player watched 8,600 ducats run down to 137 because of a captain who bought cargo as ordered. New orders now leave a third of the purse untouched unless told otherwise, and the purse tells what is tied up in cargo and what wages cost each day.

- **The lot that seemed to reset.** The late-game player believed that the market went back to one load after every purchase. The lot was kept. A button bought what was left and hid that this was one. It now shows the number whenever it differs from the chosen lot. The days beside a stock read as a restocking time and now say that they are what is left.
- **Names in one letter.** ć, š, ō and their like were missing from the two typefaces, so names such as Marojević mixed two faces. The letters were added from the same release.

## Closing round

- **Gate.** `npm run check` passes: 204 tests, build and distribution check. A first visit takes 750 to 789 KB depending on language, against a ceiling of 790. The fullest port holds 308,253 triangles, against 310,000.
- **Docs.** The project README was rewritten with captures of this build. The first harbor studies and the finished work packages moved to the archive. The page now carries a description and an icon.
- **Browser parts.** Run again on this build: story, world, ground, layout, battle, career, works, sound, company and voyage. All pass. The works part timed out once while three browsers shared four cores and passed when run again. The other ten parts passed on the build before the last economy and art changes. The career part has made a loss in one of its eight recorded runs, and why is not known.

## Port and companion pictures, painted again

The owner found that the pictures of the port days still looked like simple 3D models. An art pass changed what lies under the brush, and all twelve port days and 24 companion pictures were rendered again with `scripts/scenes.mjs`.

- **Changed.** Cloth with folds, veils and capes that hide the arm joints, stones and grass on bare sand, palms with leaflets, a warm low sun with cool shade, calmer sea colors and round bollards.
- **Still weak.** People near the viewer still read as figurines, above all with raised arms. The whale and the giant of Antwerp look like toys. Hakata, Hormuz and Bergen gained least.

## The long game, measured

`LONG=1 DAYS=480 SEEDS=1,2 node scripts/pacing.mjs` plays a captain who trades, buys ships for hired captains, builds what pays back soonest and sits in councils. It stays in one sea, keeps ten ships at most and never founds a town.

- **What it showed.** The highest rank came on day 220 and 233, after about 75 minutes of a player who never hesitates. A workshop paid for itself in four to eight weeks however many the captain had. Coin in hand went from 22,000 on day 240 to 209,000 on day 480.
- **A forecast that promised too much.** The captain built fourteen glassworks in one town, and all stood idle for want of salt and timber. The forecast knew prices and hands, but not whether the materials were there. It does now, and the captain builds five.
- **Guilds.** Each further workshop in a town costs more, except in a town of the captain's own. With both changes a workshop pays back in ten to twenty weeks.
- **Not solved.** Coin still piles up: 148,000 and 99,000 on day 420 on the two seeds. The first two hundred days bring a new kind of step again and again. After that a captain who does not found towns or go to war has little left to want.
- **The same cards again.** On a second ocean voyage the late-game player met ten of eleven events for the second time, some seventy days after the first. A meeting now stays away four months after the first time and longer after each further one.
- **Where to sell a survey.** The same player docked in Lisbon with a survey to sell and did not find the mapmaker, who is under Contracts. The card now says so.
- **The chart.** A cross beside a port could not be clicked, because a port always won. The nearest mark now wins.

## Stories told on a stage

The owner asked where the game is still weaker than its references. The first answer was the staging of its stories. Rules are in [stories told on a stage](stories.md).

- **Twenty paintings**, 1280 by 720, made from the game's own towns, ships, people and coasts by `art/stages.mjs` and laid down again by the brush. The maps on the tables are the true coastlines of the chart.
- **Rooms without dolls.** The first drafts put people close to the viewer indoors, and they looked like jointed dolls. Rooms are now still lifes, since the portrait shows the speaker. People stand outdoors, at a distance the figures can bear.
- **Beats.** Both stories were rewritten line by line in five languages. A test holds the number of beats equal and every scene to its painting.
- **A middle for the map.** A letter on the backs of three sheets, and an offer after five. Selling copies and then the map brings 7,500, against 9,000 for the map alone.
- **In person.** The late-game player sent hired ships to three keepers and heard nothing. The log, the chart and the list of sheets now say that only the captain will do. The contracts panel names the port whose offers it shows.
- **What a companion leaves.** The last part of all 24 companions' stories is told on a stage of its own. Whoever stays has a corner on that town's square, by craft: a chart table, sickbeds, a bell or a gun, a soup kettle. A click opens a visit. `test/corners.test.mjs` keeps each corner on the ground and off the ways people walk.
- **Found by looking.** Close paintings of the squares showed wood grain on slabs of brown earth, which was in the game too. An awning hid the face of the one who stood under it. Both were changed.
- **Not drawn when not seen.** The harbor is no longer rendered behind a painting that covers it.
- **A corner that was hidden.** The painting of Sakai showed that the pagoda stood in front of the companion's corner, in the game as well. All 24 were then measured against the buildings of their towns: six touched a porch, a wall or the tower. The corner moved forward, and Sakai's stands between the burner and the lantern. A test now holds every corner clear.
- **Days worth sailing for.** Twelve ports keep one day of their own, a custom of the time on its date, with a painting each. `test/days.test.mjs` checks dates, that a captain takes part once, and what each way costs and gives.
- **One voice in Spanish.** The narration says tú, but the meetings at sea said vos. 35 lines were changed to tú. Characters still address the captain in their own way.
- Open: nobody but the builder has read these scenes yet, and a native reader has not seen the four translations.
