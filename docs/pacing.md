# R2-C | Pace, chance and renown

Purpose: a newcomer should feel progress in the first ten minutes and never face an empty crossing. The primary owner decides, builds and reviews it. Extends the [wide world contract](wide-world.md).

## What was wrong

`scripts/pacing.mjs` played sixty days with one ship before this change. Four of six newcomers lost everything, the best ended with 734 ducats from 720, and most crossings held no decision. Loading also blocked the order to sail.

## Rules

- **Cast off.** An order to sail while cargo is moving is kept. The ship leaves in the hour the work ends. Trading again keeps the order. It can be withdrawn.
- **Prices.** Base prices rise by about half and freight pays more. Wages, dues, ships and buildings cost the same, so a good trade buys more of the world.
- **Raids.** Raiders send one weak crew after an unknown captain and stronger ones after a famous one. A beaten ship of yours loses half of its cargo and never sealed freight.
- **Chance.** A flagship under way meets something about once a day of sailing in the Adriatic and once in five on the ocean. Each meeting offers two choices, says what came of it and never repeats within five. A mate left in charge declines politely.
- **Bottle.** One meeting gives a mark on the chart. Sailing there finds a small hoard.
- **Renown.** Profit, contracts, first landfalls, finds, victories, buildings, story and good deeds earn renown. Eight ranks follow. Each brings a gift of money, more credit and a warmer welcome in the ports already visited. Renown from good deeds can fall, rank cannot.

## Boundaries

`sim/region/chance.mjs` owns meetings, `sim/region/renown.mjs` owns ranks. Both are pure rules that use the world's own random stream. Player text is in `ui/text-sea.mjs`. Saves move to schema 3. An older save starts with renown worked out from its journal.

## Acceptance

- In the pacing run every newcomer is solvent after sixty days, has a larger ship within about thirty and climbs at least three ranks.
- No stretch longer than about forty seconds passes without news or a decision at the second pace.
- Every meeting and choice is covered by tests, and no choice can trap a captain without money or room.
- A person still has to say whether it is fun. The bot measures rhythm only.
