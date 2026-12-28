# Life on the quay

Purpose: say how people, animals, carts, stalls, boats and trees stand in the harbor, move and take the light. It extends [the drawn scene](drawn-scene.md) and replaces painted cutouts for everything except trees.

## What was wrong

| Seen | Cause |
| --- | --- |
| A straight line of light across an awning, a cart or a boat | One painting was folded into three flat planes on each side of a corner. Each plane had one normal, so the sun gave each a single brightness and the crease became a line |
| A straight edge of shade across a tree or a stall | A shadow map falls on a flat card as a plane cut, whatever the painting shows |
| People and trees bright in the shade of a tower | Their cards ignored light altogether |
| Hard, cut-out edges | The outline of a cutout, with nothing behind it that turns away from the eye |
| Same arm and leg together, a permanent stoop | The figure was cut from a painting of a man bent under a sack. Arms followed the leg of their own side |
| Sacks from nowhere | A sack was switched on at the cart and off at the other end |

## One way of drawing

- **Sculpted.** People, horses, carts, wagons, stalls, skiffs. They use the kit, its swatches, the sun, the shadow map and the [finish](drawn-scene.md), as houses do.
- **Painted.** Trees only: olive and cypress around the Mediterranean, broadleaf and fir in the north and in China and Japan, broadleaf beside the palms of hot coasts. The last two have no source painting. `scripts/paint.py` draws them leaf by leaf, after the olive. Leaves read better as brushwork than as solids.
- There is no third kind. A cutout of a person or an object is not accepted.

## Figures

`ui/figures.mjs` builds one body of thirteen bones, 1.3 units tall, with skin that bends at the joints. Clothes are part of the body. A port dresses its people by its building manner: west, levant, swahili, hind, malay, africa, ming, japan and joseon. A pose names where the feet and hands are. Knees and elbows follow from that, so a planted foot stays on its stone and a hand stays on its load.

**Walk.** The arm swings with the opposite leg. Hips rise over the standing foot, the heel strikes first and leaves first, shoulders turn against the hips. An empty-handed walker stands upright. A load on the shoulder tilts the body to the other side by a few degrees.

**Standing people** talk, listen, sell and mend nets with small slow movements.

## Work

Every hand has a cart, a lane and a pallet, and six sacks that exist for as long as the visit lasts.

1. Facing the pile, he bends his knees, takes the top sack by both ends, lifts it past his chest to his shoulder.
2. He turns, walks, and faces the other pile.
3. He lowers the sack onto the pile, lets go and straightens.

A sack is always on the cart, on the pallet or in his hands, and moves without a jump. When the cart is empty the next errands carry the sacks back. So one motion serves loading and unloading.

Errands come from the port's berth times. A berth that advances asks for a few trips, at most two waiting per hand. A stocked port shows one trip on the first visit and one a day when its goods change. Otherwise he waits. Nothing here changes stock, time or saves. Movement stops during pause, reduced motion and battle.

## Townspeople in the streets

The number of people about is the size of the town, and what they do is what the town does. A captain who has fed and housed a town sees more people on its lanes without opening a panel.

**How many.** Six to forty-eight walkers, by residents. A few carry on at night; most come out after dawn, and evening sends them home. A town that is leaving, by the [pulse](living-harbor.md), has fewer.

**Errands, not laps.** A person comes out of a door, walks the lane, climbs a flight of steps if the way needs it, does something, and goes home through a door. Nobody appears or disappears in the open. The errands, by weight:

| Errand | From, to | Seen |
| --- | --- | --- |
| Work | a house, one of the captain's workshops | in the morning, home at dusk. Only as many as the works employ |
| Market | a house, the stall in the square | they stop, then go home with a basket |
| Water | a house near a well, the well | home with a jar on the head |
| Quay | a house, the crane | a sack or nothing |
| Church, temple, mosque | a house, the head of the square | |
| Visit | a house, another house | often two together |

They keep to the lane, walk on its right side and pass each other. Gait is steady: feet stay on their stones, at one pace of a person's own, slower on steps. People stop to talk for a while where two know each other. Children are smaller and quicker, and walk with someone.

**Newcomers.** When a week has brought people, some of them arrive while the captain looks: a family with bundles comes along the quay from the edge of the town, goes up to a house or a building site and moves in. People who leave go the other way. This is the town's own growth. Nobody is moved between ports.

## Houses going up

A house the townspeople have decided on is not switched on. Its plot is cleared, builders' poles stand up, and the house itself is drawn from the ground upward, course by course, until the roof closes and the poles come down. It takes about twenty seconds at any speed of the game, and starts when the captain can see it. The captain's own works go up the same way, as far as the days of work have come, so the building is recognizable long before it is done. A row of homes being raised keeps its house within the poles.

A house that is given up simply goes, and the plot turns to meadow.

## Bounds

All of this is presentation. It reads the town and changes nothing in it, no stock, time or save. It stops during pause and battle, with everyone in place. With reduced motion people stand where they are and a new house is simply there. All forty-eight walkers are one jointed mesh of about 23,000 triangles, and what they carry is drawn as copies, so the street costs a handful of draw calls.

## Goods on the quay

Beside the crane lie the two goods the port makes most of, so a captain sees what to buy before opening the market. Danzig stacks grain and timber, Zara salt and salt fish. `freight()` in `ui/quay.mjs` knows five ways to lie: sacks, casks, bales, jars, and logs or bars. The good colors them. Awnings are striped in the dye of their coast.

## Soldiers

Companies of a [landing](sea-power.md) are the same people in livery. They stand in the scene itself, so sun, shade, finish and buildings treat them like everyone else, and only the numbers above them and the ring around a chosen company stay on top.

- Ours wear red over cream, theirs blue, with the hats of their coast. Helmets are western. Half carry pikes, half guns.
- A company marches in files and turns the way it walks. Standing, it faces the nearest enemy.
- Up to 170 men are ashore at once. They are not posed one by one: a man is cast in eight steps of a march and one stand, and the scene draws copies. The step follows the ground covered, so feet do not slide.

## Shade

- Solids and standing people cast into the shadow map, which is drawn again only when the town changes.
- A walking hand casts a soft shadow worked out from his limbs, on the ground where the sun throws it. It fades where the ground is already in shade.
- A tree card takes one soft measure of shade from several points along its trunk, never an edge. An unseen round crown casts its shadow in the shadow map. Its sun side is a little warmer than its far side.
