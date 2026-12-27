# R2-F | Far waters and own soundings

Contract for the open half of [W1](navigation.md#w1-world-and-knowledge): a crossing of the Pacific, high latitudes, rivers, and charts a captain draws, keeps or sells. It extends the [wide world](wide-world.md), whose rules hold unless this page changes them.

## Purpose

Three questions a captain cannot ask today. Is it worth sailing on instead of back? Will the ship float where I want to take it, with this load? Who should know what I found?

Excluded: tides by the hour, pilots as staff, a sea passage north of Asia, rivers inland of the ports named here, ships wintering in ice by accident.

## The sheet goes round

The mile plane stays flat. It now runs from 100° W eastward to 68° W, so the Americas appear at both edges: their Atlantic side on the left, their Pacific side on the right. The two edges meet at one meridian south of the continent. A ship that crosses it moves by one full turn and nothing else about it changes: heading, stores, damage, load and hour all stay. Distances inside the sheet need no wrapping. A route may cross the meridian once.

A ship remembers how many turns it was carrying when it first entered each port. Entering one of those ports with a different count is a voyage around the world. It is recorded once.

## Ice

| Water | Closed |
| --- | --- |
| White Sea | mid November to mid May |
| Bering and Okhotsk | December to mid May |
| Hudson Bay and Labrador north | November to mid July |

A passage expected to meet ice is refused with its reason. A port in ice lets nobody leave. A ship that still meets ice turns for the nearest open port. The Norwegian coast stays open all year.

## Shoal passages

A passage is a short channel or a river, closed to every route until its depth is known.

| Passage | Feet | What it gives | Bottom | Chart sold in |
| --- | --- | --- | --- | --- |
| Pašman Channel | 8.5 | Zara to Spalato, 94 miles become 74 | Rock | Zara |
| The Nile | 9.5 | The only way to Cairo | Sand | Alexandria |
| Palk Strait | 8.5 | Calicut to Masulipatam, 1,068 miles become 762 | Sand | Calicut |
| The Yangtze | 14.5 | The only way to Nanjing | Sand | Quanzhou |
| Strait of Magellan | 80 | Lisbon to Callao without rounding the Horn, 4 percent shorter | Rock | Nowhere. It must be sounded |

Sand shifts each winter, rock does not. The depths are choices made for play and are not survey figures.

- **Draught.** Each hull has a light draught and sinks as it loads. A route uses a passage only when the depth on the captain's chart is at least the draught at departure.
- **Sounding.** The flagship, at sea or in port near either end, sends boats to sound it. That takes hours at a standstill, and is refused in more than 22 knots of wind. The result is a depth, a date and the captain's name.
- **Buying.** Some passages are known to pilots in one port and can be bought there. Others must be sounded.
- **Selling.** A mapmaker buys a captain's own sounding once. From then on every company may use that passage, so the coin is paid for a lost lead. A bought chart cannot be sold.
- **Sands.** After each winter the true depth of a sandy passage changes by up to two feet. The chart keeps its old figure and date. A ship that trusts an old figure and is too deep touches: hull damage, a day lost, and the true depth on the chart.

## Inputs and outputs

| Command | Needs | Changes |
| --- | --- | --- |
| `sound {id}` | Flagship near, fair wind, at rest | The ship waits. Then `charts[id]`, renown, a note |
| `buyChart {id}` | In the port that sells it, coin | `charts[id]` with the seller as source |
| `sellChart {id}` | In a mapmaker's port, own sounding, unsold | Coin, `published` |

A quote names the passages it uses. When a charted passage would save 4 percent or more but the ship is too deep, the quote says which, and how many loads to land first. When ice is the reason for a refusal it says so.

## New ports

Callao, Acapulco and Manila on the Pacific. Masulipatam behind the shoals of Ceylon. Kholmogory in the White Sea. Cairo up the Nile and Nanjing up the Yangtze. Furs join the goods, from Muscovy to anyone cold and rich. Manila in 1550 was a Tagalog town trading with China. The Spanish city came in 1571.

## Invalid cases

Unknown passage, sounding while under way or in battle, sounding twice at once, buying what is already charted at the same depth, selling a bought or sold chart, sailing into ice. Each leaves the world unchanged and returns a code with text in five languages.

## Acceptance

- Every pair of ports is still joined by water or by a named passage, and no route crosses land.
- Manila to Acapulco crosses the Pacific without passing Africa. A voyage west around the world returns to its first port and is recorded once.
- Survey a shoal, save a route through it, load deeper, and read a warning with the number of loads to land. Unloading that number clears it.
- An old chart of a sandy passage can put a ship aground, and corrects itself.
- Selling a sounding shortens a rival's voyage.
- Kholmogory can be reached in summer and refuses in January.
- Goods balance, and five unattended years keep the new towns supplied.
- The first download stays within its limit.
- Browser play of a sounding, a warning, a sale and a crossing on desktop and phone.
