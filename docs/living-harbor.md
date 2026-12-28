# R2-D | A harbor that answers

Purpose: make the systems already in the game act on each other, so that trade, building and story visibly change the world. Implements the unmet parts of [port development](commerce.md#m2-port-development) and [stories](navigation.md#w4-stories). The primary owner decides, builds and reviews it.

## Boundary

Rules on population, hands and homes were replaced by [a town at work](town-works.md). The consequences of choices below still stand.

No new goods, buildings, panels, currencies or offices. Every change connects two things that already exist. A feature of another game is never a reason to add one here. The [scope filter](requirements.md#scope-filter) decides.

## What was wrong

Measured over 360 days on seed 3, before the change.

- Zara ended at 7,560 residents whether it was neglected or fully supplied.
- Works at Comisa made the same amount with 180 residents as with 600.
- Two rows of homes and no work at all grew Comisa to its limit.
- The harbor scene followed population at Comisa only.
- Most story choices changed only standing and money, and none said what came of it.

## The chain

1. **Goods bring people.** A port draws residents by how well all three classes find what they buy, averaged slowly and compared with what that port is used to: its own produce, overland trade and the houses that call there. A supplied port draws up to a third more than its opening population before it needs new homes. A port served worse than usual shrinks.
2. **Work brings people.** Posts in finished works and loads moving over the quay, by any ship, each support households.
3. **People need homes.** Residents never exceed housing. Homes without goods or work stay empty.
4. **Work needs people.** Works share a quarter of the residents as hands. Too few hands means less output and a stated reason.
5. **People buy and make more.** Use and local production already scale with population, so a grown port is a larger market and a larger source.

The works panel names the one thing that holds the port back now, the change since 1550, the hands in each work and what the work earned last week after costs. The harbor gains or loses a street with its population and shows more carts and porters with its traffic.

## Consequences

Every choice shows what came of it. Endings appear when they happen, not only in the journal.

| Choice | Lasting change |
| --- | --- |
| Relight the lantern | Boats fish the channel again: Zara makes a quarter more fish and salt |
| Sell the chart | Ragusan boats carry along the coast: gaps between supply and need at Zara and Spalato close twice as fast, which thins margins there |
| Publish the map | Word of every port you have visited reaches you weekly |
| Give it to Venice | No harbor dues in Venetian ports |
| Burn it | No harbor dues in the keepers' six ports |
| Stand by a companion | They sail without wages from then on |

## Invalid cases

Population stays at or above half its opening value. A port with no works has no hands to report. Saves move to schema 4. An older save starts with each port's usual comfort, no recorded traffic and the consequences of choices already made.

## Acceptance

- The same year, supplied and neglected, ends with clearly different populations at Zara and Bari.
- Homes alone do not grow Comisa. Goods, work and homes together do, and each missing link is named. Since [R2-E](open-ground.md) residents raise homes themselves where a lane leads to free ground.
- Fewer residents than posts reduces output.
- Five unattended years keep every town supplied and between bounds.
- Every choice in every scene has an outcome in five languages, and each consequence above is tested.
- The pacing run stays solvent.
