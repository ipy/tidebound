# R2-J | Shared waters

Contract for [T2 authority](operations.md#t2-authority) and the worker of E3.1. It applies the envelope of the [architecture record](architecture.md).

## Purpose

Two to four captains trade, build and fight for the same towns in one world, on a host that one of them runs. The static game needs none of this and behaves as before.

Excluded: public servers, accounts, matchmaking, chat, captains fighting each other, moving a single-player save into a shared world or back. These need people to run and moderate them.

## One world, several captains

The rules are written for one captain, called `you`. A shared world keeps a seat for each. Sitting a captain down puts their private record into the places the rules read, and getting up puts it back. Every rule therefore works the same in both games.

| Private to a seat | Shared by all |
| --- | --- |
| Treasury, debt, ledger, journal, notices | Stock, prices, population, houses of residents |
| Reports, charts, findings, story, companions | Weather, wars, blockades, raiders, depths |
| Standing, stores, terms, works, offices, pacts | Ground: a cell built on by one is taken for all |
| Regard of the six houses, commission, siege | Rivals and their plans, first supplier of a port |

- A captain's works, wells and beacons serve the town whoever looks. Stores, private berths and income belong to the owner.
- Only one captain can hold the charter of Comisa, and only one can hold a taken port.
- Another captain's ship is seen under the same conditions as any other ship.

## Host

`npm run host` serves the built game and the shared world from one address and prints a private link for each captain. The link is the captain's identity. It must be kept like a key.

Settings: `PORT`, `HOST` (local machine only unless changed), `CAPTAINS` (two to four names), `WORLD` (the file the world is kept in), `RIVALRY`.

The host runs all rules, writes the world to disk once a minute and at shutdown, and replaces the file in one move. Without encryption in front of it, it is meant for a home network or a private tunnel.

## Messages

| Request | Fields | Answer |
| --- | --- | --- |
| Join | Secret in the authorization header | A stream: first the whole view of this captain, afterwards what changed |
| Command | protocolVersion, commandId, expectedRevision, kind, payload | commandId, accepted, revision, stable reason |

- Identity comes from the secret, never from the message.
- Commands run one at a time in order of arrival. The same commandId from the same captain returns the first answer again and does nothing else. The host remembers the last 200 of each captain, also after a restart.
- An older expectedRevision is allowed, because time passes constantly. It is refused with `stale` when it is newer than the host's or more than two days of game time old.
- Bodies over 64 KB, more than 20 commands a second and unknown kinds are refused.

A view holds what that captain may know. Removed are other captains' records, rivals' treasuries and reports, plans the captain has not been told, stock in ports without a ship or warehouse there, ships out of sight and the seed of the world.

## Time

- The first captain in the list sets the pace, up to fast. When they are away, the next one present does.
- With nobody present the world stands still.
- A decision of one captain stops the clock for all for at most 90 seconds, a fight for at most four minutes. Then the mate takes over as in delegated idle play. For an absent captain the mate decides at once.
- Between hours a captain fights on their own screen. The orders and the moments they were given are sent, the host fights the battle again from its own start and settles that result.

## Worker

Catching up on time away runs in a worker, so that a month at sea does not freeze the page. It runs the same function with the same result. Where a worker cannot start, the page does it itself.

## Acceptance

- Two clients buy the last units of the same stock. One receives them, the other is refused with a reason, and goods and coin balance.
- Sending a payment again after reconnecting does not pay twice, even after the host was restarted.
- A view contains no other captain's cash, reports, notices, stores or orders, and no hidden stock.
- An absent captain's encounter does not stop the others.
- A battle sent with false results, impossible orders or too many ticks cannot win more than the host's own calculation.
- A shared world with one seat runs exactly as the single-player world does.
- The static build works with no host and makes no request to one.
- Worker and page give identical worlds for 30 days, including one stopped by a decision.
