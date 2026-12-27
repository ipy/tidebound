# R2-A | Wide world contract

The Adriatic release had one sea, one short story and no reason to leave. This increment opens the rest of the world and gives the captain more to do than trade and build. It extends the [regional contract](regional-release.md), whose rules still hold unless this page changes them. Results live in the [evidence log](evidence.md).

## Audit against the two references

The player asked for economic systems at least as deep as Patrician III and a global map with storytelling like Uncharted Waters IV. The reference columns come from general knowledge of both games, not a side-by-side play session. The table describes differences. It is not a work list. [Our own chapters](requirements.md) decide what is built.

### Economy and city, against Patrician III

| Reference feature | Tidebound now | State |
| --- | --- | --- |
| Many towns making and lacking different goods | 42 ports in nine seas, since grown to 127 in 16, 23 goods, each port deals in its own list | Present |
| Prices that move with stock | Marginal price per load, daily use, overland trade | Present |
| City layout | Free placement on 71 cells a port. Lanes, haulage, land price, water, market and smoke change output and housing. Residents build and leave houses | Present, one facing, no walls |
| Production chains | Works use up real inputs, bought locally or brought from own ports by rule | Partial, chains are short |
| Needs by class of resident | Labourers, artisans and merchants, each with their own goods and mood. Mood changes growth | Partial, housing but no rents |
| Automated trade routes | Hired captains with stops, reserve, margin and route style. A factor in each own warehouse buys, sells and orders each good by level and price | Present |
| Credit | Borrow and repay, 1.5 percent a week, a limit set by ships and works, called in when overdrawn | Partial, the player cannot lend |
| Rise in public office | Council seat, tax policy, income and halved dues. Lost when standing falls | Partial, one rank, no elections or higher offices |
| Celebrations and reputation | Public feast, standing by port | Present |
| Founding towns | Comisa only | Partial |
| Convoys and piracy as the player | Capture and raids exist. Several own ships do not sail or fight as one fleet | Partial |
| Sabotage, guilds, town defence, land routes, marriage | None. Marriage is excluded by the [register](requirements.md) | Missing |

### World and story, against Uncharted Waters IV

| Reference feature | Tidebound now | State |
| --- | --- | --- |
| World map | One continuous sea around the world, without loading or level gates. See [far waters](far-waters.md) | Present |
| Winds and seasons | Trade winds, westerlies and a monsoon that turns with the year | Present |
| Ports with local character | House styles and a landmark for each port abroad, period-inspired | Partial, warehouses, quays and people are shared |
| Companions with skills and stories | Five companions, each with a skill, a portrait and a scene that can end with them leaving, and a part in one rival house's matter | Now 24 with three parts each, see [people](peoples-and-shores.md#people) |
| Rival fleets with territory | Six houses, three abroad with their own waters, each with an opinion of the captain, a story and a monthly plan. The first supplier of a port sails free of dues, see [contenders](contenders.md) | Done |
| A main quest across the world | *The Unfinished Map*: six sheets in any order, two ways to win each, three endings | Present, shorter than the reference |
| Discoveries | 21 places seen from the sea and nine inland expeditions, sold to mapmakers. High mountains are seen from further off: Teide from 90 miles, so the way into Las Palmas shows it | Present |
| Several protagonists | One captain, by the player's decision D4 | Excluded |
| Named duels, equipment, taverns, languages | None | Missing |
| Blockade, landing, siege and control of ports | Wars, cordons, a squadron, blockade, landing and four settlements, see [sea power](sea-power.md) | Built after this audit. No person has played it |

Open commitments from our own chapters: control of ports by sea power, and several own ships sailing as one fleet.

## Rules added

**World.** The atlas keeps its mile plane. Inside the Adriatic, routes use the fine grid. Outside, they use quarter-degree cells, and the two join at Otranto. The map runs from 125° W to 155° E without wrapping. There is no way through Suez or Panama.

**Wind and supply.** Climate outside the Adriatic depends on latitude, ocean and month. Stores last 32 to 130 days by hull. The quote warns when a passage may outlast them.

**Trade abroad.** Sugar, cotton, pepper, cloves, ivory, porcelain and silk trade only where a port lists them. Prices rise with distance from the source. News travels within a sea, so a distant port stays unknown until a ship calls.

**Companions.** One can be hired in each of Lisbon, Constantinople, Antwerp, Hormuz and Malacca. They draw a daily wage and change speed, care of the crew, gunnery, trade or expeditions. Each asks one question in one port. Refusing may cost the companion, and the choice stays in the journal.

**Expeditions.** The flagship waits in port while a party travels for days or weeks. The finding can be sold once to a mapmaker in Venice, Ragusa, Lisbon, Seville, Antwerp or London.

**Credit.** The limit is 200 plus part of the value of own ships and finished works. Past it, lenders collect weekly. It never takes the captain's identity or the client passage out of ruin.

**Office.** A seat costs 800, and needs a standing of 30 and one finished work in that port. Low tax helps growth and pays nothing. High tax pays twice as much and wears down standing, which can cost the seat.

**Saves.** Schema 2. A schema 1 save gains the new ports, goods, houses and ships around its existing state. A save written by the earlier release is kept as a test fixture.

## Sources and liberties

| Subject | Basis | Confidence |
| --- | --- | --- |
| World coastline | Natural Earth 1:50m land, public domain, via world-atlas 2.0.2. Generated by `scripts/globe.mjs` | High for shape, small islands and straits are simplified |
| Rule of each port around 1550 | General historical knowledge, no archival check | Medium |
| Luanda and Hirado | Shown as open ports slightly before their documented growth in foreign trade | Knowingly early |
| Quanzhou | The Ming ban on private sea trade is not modelled. Trade there stands for tolerated and smuggled commerce | Simplified |
| Traffic in people | Part of several of these ports in 1550. It is not a cargo and the game does not present those ports as innocent of it | Deliberate omission from trade |
| Portraits | [Local model and character briefs](draw-things.md) | Invented |
| Buildings and discovery plates | Original work drawn by project code in `ui/homes.mjs`, `ui/abroad.mjs` and `ui/faces.mjs`. Inspired by the period, not surveys | Invented |
| Companions, rival heads, keepers and the map | Invented for play | Fiction |

## Acceptance

- Every pair of ports is joined by water and no route crosses land.
- Five unattended years across seeds with every town supplied, live rivals and a bounded save.
- A profitable spice voyage out of the Adriatic and a survivable passage to India.
- Every map sheet and ending, every companion's question, credit called in, and office won and lost, in tests.
- Browser play of a hire, a loan, a map sheet, an ocean passage and an expedition.
- Every panel renders in every port, and fits in five languages at desktop and phone widths.
