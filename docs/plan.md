# Delivery plan and task ownership

The [register](requirements.md) defines intent. The [evidence log](evidence.md) records what was actually verified.

| Track | Status | Exit |
| --- | --- | --- |
| E1 | Removed | Three-port mechanics experiment, replaced by the regional simulation |
| V0 | Integrated, device matrix open | Regional and camera studies, modern comparison and technical measurements |
| Character art | Integrated | [60 painted portraits, production workflow and runtime checks](draw-things.md) |
| E2 | Folded into R1 | Profitable delegation and a measured choice of investment |
| E3 | Folded into R1 except E3.1 worker transport | Recoverable, interruptible simulation and offline parity |
| R1 | Integrated, external review open | [Regional release contract](regional-release.md). See the open checks below |
| R2-A | Integrated, external review open | [Wide world contract](wide-world.md) and its audit |
| R2-B | Integrated, human playtest open | [Sea power](sea-power.md). Wars that move prices, cordons, a squadron, a landing led by hand and ports that change flag |
| R2-C | Integrated, human playtest open | [Pace, chance and renown](pacing.md) |
| R2-D | Integrated, human playtest open | [A harbor that answers](living-harbor.md). Existing systems act on each other |
| R2-E | Integrated, human playtest open | [Open ground and a working network](open-ground.md). Free placement with consequences, supply between own ports |
| R2-F | Integrated, human playtest open | [Far waters](far-waters.md). A crossing of the Pacific, ice, rivers, and soundings a captain keeps or sells |
| R2-G | Integrated, human playtest open | [Six houses](houses.md). Rivals with an opinion, and one matter each that changes a rule |
| R2-H | Integrated, human playtest open | [Partners and hands](company.md). Other people's coin, holds and labor in what the captain already owns |
| R2-I | Integrated, human playtest open | [Contenders](contenders.md). Rivals with a monthly plan, a contest over who supplies a port, difficulty, and models that may choose the plan |
| R2-J, E3.1, T2 | Integrated, test with people open | [Shared waters](shared-waters.md). Two to four captains in one world on a host one of them runs, and catching up in a worker |
| R2-K | Integrated | [Painted characters and regional buildings](draw-things.md) joined with the wide world: Nanjing and Hirado share the regional kit, and seven ports that opened almost empty have their towns |
| R2-L | Integrated | [Peoples and shores](peoples-and-shores.md): 127 ports of seventeen cultures, 26 hulls, towns founded on any coast, 24 companions and 14 houses with stories in three parts, a line about every port. All companions, heads and local speakers have portraits |
| R2-M | Integrated, human playtest open | [A town at work](town-works.md). Callings, homes that are raised, fourteen workshops that feed each other. [Streets](quay-life.md) where townspeople run errands, newcomers arrive and houses rise |
| R2-N | Integrated, human playtest open | [Stories told on a stage](stories.md). Paintings and beats for the two main stories, a middle for the map quest, a corner in town for every companion who stays, and twelve ports with a day of their own |
| R2-O | Integrated, human playtest open | [Letters](pacing.md#letters). Each rise in rank is a choice between coin and a letter toward what the next stage opens. A distant ship's port is shown while you trade there |

## Pending work

The complete list, kept current. A line leaves it only when its evidence is in the [log](evidence.md).

| Work | State | Needs |
| --- | --- | --- |
| Something to want after the highest rank | Open. The [measured long game](evidence.md) reaches it after about 230 days, and from then on coin piles up faster than it can be spent | A purpose for great wealth that follows from what exists, such as towns of one's own |
| The painted scenes look too much like simple 3D figures | In progress, the owner's finding. Port days and companion pictures were [painted again](evidence.md). Near people still read as figurines | Better near figures. Then the main story pictures and the meetings at sea |
| Strokes instead of surfaces for leaves, thatch, cloth edges and foam | An idea to try on one still picture first | A before and after that is clearly better, within 150 KB |
| Play by people who have not seen the game | Open | People |
| The late game as a newcomer meets it: the other five map sheets, the far seas, large ships, council seats, prizes | Open. Playtests cover the parts. The two agent players did not get that far | A longer play |
| The weaker great sights: the trees of the Galápagos, the slopes of Cattaro, the snow of Cuzco | Open. The strokes help, but the forms under them are plain | Modeling |
| Goods and tools in the small picture sheet, with the brush of the [drawn scene](drawn-scene.md) | Open. They still show the plain render | A trial at 32 pixels |
| Frame time on a real graphics processor and a low-end phone, above all the finish and the water of the [drawn scene](drawn-scene.md) | Open. The picture steps down its own sharpness when frames are slow, which only software rendering has tested | Hardware |
| Firefox and Safari | Open | Those browsers |
| Native reading of the five languages | Open | Native readers |
| A historian's reading of ports, cultures and founding rules | Open. Lines were written from general knowledge | A historian |
| A listening review of the music | Open | Listeners |

## R1 open checks

These need people or hardware that the build environment does not have.

- Play by someone who has not seen the game, watching whether they can explain a lost margin.
- Frame time on a real graphics processor and on a low-end phone. Only software rendering was available.
- Native review of the five catalogs and a historian's review of the regional assumptions.
- Firefox and Safari. Only Chromium was exercised.
- A listening review of the score. Automated checks prove it is audible and unclipped, not that it is good.

## Assignment boundaries

Each row is a proposed deliverable. A dependency is an integration requirement. Tasks in a wave can develop against approved input fixtures independently. Freeze interfaces, examples and tests in a task spec before assigning code. Only the integration owner changes shared wiring. Each writer owns its module, fixture and matching tests. The primary agent personally owns E2.5, E3.5, all UI portions of other packages, R1.7 and visual review in R1.9. Nonvisual writers supply state, events and text keys only. Run independent tests first, then the global gate once.

## Assignment checklist

Every task brief specifies the parent decision, excluded features, owned paths, public input/output, invalid cases, deterministic example, saved-state impact, translation keys, scoped command and evidence. A task is ready when its dependencies or agreed fixtures exist. A task is complete only after integration evidence is recorded. Return incomplete jobs to the queue with the exact failed check.

The first experiments and the packages of release R1 are finished. Their briefs are in the [archive](archive/delivery-packages.md).
