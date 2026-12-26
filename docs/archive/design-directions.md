# Design directions | Discussion 02

> Historical discussion only. [Decision register](../requirements.md) supersedes these proposals.

This note supersedes conflicting assumptions in [Discussion 01](design-proposal.md).

## Agreed direction

- A persistent Age of Sail. Respect historical geography, material culture and institutions. Allow alternate outcomes and a small number of legends. Avoid an inevitable industrial transition.
- Players choose their own lives. No fixed allocation of playtime, mandatory career ladder or universal endgame. Each pursuit should sustain a full campaign and combine with others.
- A continuous simulation with pause, speed controls, detailed local activity and optional offline progress.
- Tactical naval warfare with manual command and delegation, including landings, sieges, land combat and territorial control.

## Proposed design test

A pursuit needs a viable start, recurring decisions that reward expertise, peers who recognize achievement, a lasting mark on the world and something worth doing after mastery. Test each in isolation and in combination. A player should be able to hire specialists without personally qualifying in their trades.

### One contested harbor

A storm silts up a channel just before a blockade. A pilot can survey a passage and license charts. A merchant can underwrite deliveries. A yard can bid to build shallow-draft tenders. A privateer can intercept military supplies. A commander can land artillery or negotiate surrender. A town council can dredge the channel or relocate the quay. Every action changes the same harbor, stocks and obligations. If another actor solves the problem first, opportunities change accordingly.

Test whether a pilot without ships, a shipwright without a trading fleet and an officer without a private fortune can each sustain a career. Test switching sides with outstanding contracts. Record who knew what and when.

## Proposed offline contract

In the static edition, store a simulation checkpoint, elapsed-time anchor, standing orders and a reproducible event sequence. On return, advance the entire world locally to the target date or the first event requiring consent. Commit progress and its time anchor together. Prevent duplicate catch-up across tabs and reloads. Explain any unprocessed time. Avoid requiring live model calls.

Offer pause, guarded progression and delegated progression. Explicitly configure peace terms, acceptable losses, debt limits and succession. Compare online and offline results with identical seeds, orders and conventional planners. A continuously shared world will require a persistent host and different pause semantics.

## Open decisions

Personal employment before ship ownership, succession, historical calendar, offline risk and time conversion, and the scale of direct land command remain open.

## Comparative reading

- [Port Royale 3](https://store.steampowered.com/app/205610/) and [Port Royale 4](https://store.steampowered.com/app/1024650/) — career entry points and regional production.
- [Sid Meier's Pirates! manual](https://cdn.steamstatic.com/steam/apps/3920/manuals/manual.pdf) — crew shares and expedition boundaries.
- [Taiko Risshiden V DX](https://store.steampowered.com/app/1842810/) — independent life pursuits.
- [Sailwind](https://store.steampowered.com/app/1764530/Sailwind/) — seamanship as a skill.
- [Caribbean Legend](https://store.steampowered.com/app/2230980/) — interplay between authored adventures and free play.
