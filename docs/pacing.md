# R2-C | Pace, chance and renown

Purpose: a newcomer should feel progress in the first ten minutes and never face an empty crossing. The primary owner decides, builds and reviews it. Extends the [wide world contract](wide-world.md).

## What was wrong

`scripts/pacing.mjs` played sixty days with one ship before this change. Four of six newcomers lost everything, the best ended with 734 ducats from 720, and most crossings held no decision. Loading also blocked the order to sail.

## Rules

- **Cast off.** An order to sail while cargo is moving is kept. The ship leaves in the hour the work ends. Trading again keeps the order. It can be withdrawn.
- **Prices.** Base prices rise by about half and freight pays more. Wages, dues, ships and buildings cost the same, so a good trade buys more of the world.
- **Raids.** Raiders send one weak crew after an unknown captain and stronger ones after a famous one. A beaten ship of yours loses half of its cargo and never sealed freight.
- **Chance.** See [meetings at sea](#meetings-at-sea).
- **Bottle.** One meeting gives a mark on the chart. Sailing there finds a small hoard.
- **Renown.** Profit, contracts, first landfalls, finds, victories, buildings, story and good deeds earn renown. Eight ranks follow. Each brings a choice between coin and a [letter](#letters), more credit and a warmer welcome in the ports already visited. Renown from good deeds can fall, rank cannot.

## Meetings at sea

A player found the meetings too many, too alike, out of place and unclear in purpose. A patrol stopped them in empty ocean, because any port within 1,600 miles was near enough. Ten meetings served the whole world and could return after five others. No card said what a choice would cost or bring. These rules replace the first ones.

1. **It belongs where it happens.** Each meeting has a condition on place, season, hour, weather and ship, and does not occur outside it. If nothing fits, nothing happens and the sea is quiet.
2. **It is news.** A meeting stays away for four months after it first came, eight after the second time, and so on. A quiet sea is better than the same card again. Among those that fit, the ones met least come first. The stowaway comes once in a game.
3. **It is rarer.** At least 60 to 110 hours under way lie between two meetings in the Adriatic and 170 to 290 outside it.
4. **It says what it is for.** Under each choice one short line gives what it costs and what it may bring. After the choice, a line lists what changed: money, goods, crew, hull, rigging, stores, renown, standing and time.
5. **Two choices, both sound.** One is always possible without money, goods or room.

| Meeting | Where and when | The choice |
| --- | --- | --- |
| Something afloat | Within 120 miles of a port in the Adriatic, 700 outside | Three hours for free goods, or sail on |
| A man on a raft | Within 120 or 500 miles of a port, not in polar water | Stores for thanks, or lose renown |
| Fog | Near a coast in cold water, or off Peru | Six hours, or risk the hull |
| Fishing fleet | Near a port of Europe, the Ottomans or the Maghreb | Cheap fish, or news of two ports |
| Sea alight | At night in warm water | Two hours for a happy crew, or sail on |
| Patrol galley | Within 45 miles of a port in the Adriatic, 110 outside, on coasts that kept galleys. The card names the flag and the port | Pay, or be searched. An empty hold risks nothing |
| Race | On coasts with trade in ships like ours, with a wind | A wager on speed |
| Sprung plank | Only in a worn hull | A load of pitch, or risk the hull |
| Stowaway | Once, within four days of leaving a port | Keep her as ship's girl, or send her home |
| Bottle | Anywhere, while no cross is on the chart | Read it, or not |
| Whales | Deep ocean | Four hours for a chance of ambergris, or sail on |
| Flat calm | Doldrums and other windless ocean | Tow with the boats, or wait |
| Squall | Winter in narrow seas, or open ocean with wind | Reef and lose time, or risk the rigging |
| Ice | Beyond 58 degrees in the cold half of the year | Go round, or push through |
| Rain | Warm ocean with stores running low | Three hours to fill the casks |
| Sore gums | After 25 days without a port | Fresh stores from the cabin, or lose hands |
| Pilgrims for Mecca | Red Sea and Arabian Sea | Share water, or sail on |
| Outriggers | The Malay islands | Cloves at half price, or news |
| A trading junk | China Seas | Porcelain at half price, or compare charts |
| Wreck on a reef | Shallow Caribbean water | Ten hours and a risk for silver |
| Waterspout | Mediterranean in late summer and autumn, and warm straits | Turn away, or fire a gun at it |

Each has its own picture under the rules of the [drawn scene](drawn-scene.md). The state keeps, for each meeting, how often and when it last came.

## Letters

Every rank used to pay out coin, so the first hour and the thirtieth asked the same question. What each stage opens was in the game but nobody pointed to it. Now each rise is a decision: **coin in hand, or a letter** that pays more, but only toward one thing. The letter names the next part of the game, so whoever takes it has a reason to try it.

| Rank | Coin | Letter pays | Toward |
| --- | --- | --- | --- |
| Coasting Master | 100 | 180 | Ships from a yard: a second hull |
| Sea Merchant | 200 | 400 | Buildings: a first workshop |
| Shipowner | 350 | 600 | Companions |
| Captain of the Adriatic | 700 | 800 | A council seat, which then asks for a standing of 15 in place of 30 |
| Merchant Adventurer | 1,400 | 2,400 | Leave to found a town, and the passage of its settlers |
| Commodore | 2,800 | 4,500 | Ships from a yard: a galleon or a war junk |
| Legend of the Tides | 6,000 | 9,000 | Buildings: a town made into a city |

- A letter is drawn on until it is used up. It does not expire, and cannot be sold or turned into coin.
- The price shown is what the captain still pays, and one line says that a letter helps.
- Two letters toward the same thing add up.
- The rise waits for an answer. Time stands still meanwhile, except in a shared world.
- A letter replaces no rule. Everything it pays for can be bought without it.

## Boundaries

`sim/region/chance.mjs` owns meetings, `sim/region/renown.mjs` owns ranks. Both are pure rules that use the world's own random stream. Player text is in `ui/text-sea.mjs`. Saves move to schema 3. An older save starts with renown worked out from its journal.

## Acceptance

- In the pacing run every newcomer is solvent after sixty days, has a larger ship within about thirty and climbs at least three ranks.
- In home waters no stretch longer than about forty seconds passes without news or a decision at the second pace. The ocean may be quieter.
- Every meeting and choice is covered by tests, and no choice can trap a captain without money or room.
- Tests sail each meeting's own waters and foreign ones, and it comes only in its own. A year under way never repeats a meeting within four months, nor a third time within eight.
- A person still has to say whether it is fun. The bot measures rhythm only.
