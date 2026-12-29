# Evidence log

What was measured, where and with what result. Earlier entries, including the first experiments, are in the git history of this file.

All measurements come from a four-core Linux container with Node 22 and Chromium using software rendering. No real graphics card, phone, Firefox or Safari has drawn the game.

## Closing build

- **Gate.** `npm run check` passes: 204 tests, build and distribution check. A first visit takes 750 to 789 KB depending on language, against a ceiling of 790. The fullest port holds 308,253 triangles, against 310,000.
- **Browser parts.** Story, world, ground, layout, battle, career, works, sound, company and voyage pass on this build. The works part timed out once while three browsers shared four cores and passed when run again. The other ten parts passed on the build before the last economy and art changes.
- **Unexplained.** The career part made a loss in one of its eight recorded runs.

## Pace

- Three simulated newcomers with one ship, who only trade, reach the first rank on day 1 to 3, the second on day 4 to 6, the third on day 8 to 17 and the fourth on day 27 to 41.
- Six simulated sessions of about 17 minutes hold 10 to 12 choices at sea, 8 to 9 moments a minute and no lull above 41 seconds.
- A bot measures rhythm. It cannot say whether the game is fun.

## The long game

`LONG=1 DAYS=480 SEEDS=1,2 node scripts/pacing.mjs` plays a captain who trades, buys ships for hired captains, builds what pays back soonest and sits in councils. It stays in one sea, keeps ten ships at most and never founds a town.

- The highest rank came on day 220 and 233, after about 75 minutes of a player who never hesitates.
- The forecast of a workshop once ignored whether its materials could be found, and the captain built fourteen glassworks that stood idle. It counts them now, and the captain builds five.
- Each further workshop in a town now costs more. A workshop pays back in ten to twenty weeks. It was four to eight.
- Coin still piles up: 148,000 and 99,000 on day 420. After the highest rank such a captain has little left to want.

## Balance

- Five unattended years in every port stay between half and 1.43 times the opening population, with a median of 0.97.
- The earnings shown before building match the first weeks within a fifth, held by a test.
- In twenty fights each way, a crew of eight facing twenty-four boarders lost every one alone and won every one with forty soldiers aboard.

## Agent players

Three agents that knew nothing of the project played frozen builds. Their findings were fixed or are in the [plan](plan.md#pending-work).

| Player | Reached |
| --- | --- |
| Second | About 330 actions on desktop and phone. From Skipper to Captain of the Adriatic, two works, a companion, one map sheet, no console error |
| Late game | Commodore, the seventh of eight ranks, and three of six map sheets, before it was stopped |

The first player's notes shaped the opening. No person outside the project has played yet.

## Pictures

- All 12 port days and 24 companion pictures were rendered again with better cloth, ground, trees and light. People near the viewer still read as figurines, above all with raised arms. The whale and the giant of Antwerp look like toys. Hakata, Hormuz and Bergen gained least.
- What was tried for the live picture and rejected is in [the drawn scene](drawn-scene.md#tried-and-rejected).
