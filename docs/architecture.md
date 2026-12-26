# Architecture decisions

## E1 authority

The static client creates one in-memory simulation session. A view submits plain commands to step. Accepted commands return a new JSON-compatible world. A rejected command returns null without changing its input. The UI may preview a trade using a discarded transition. It never directly edits inventories or coin. Forecast and price are read-only shared functions. The trusted local E1 view sees the entire session, including seed and rival. Do not expose this object over a network.

The coordinator owns event ordering, fees, rescue and random sequence. Market owns goods and production. Passage owns travel quotes and loss thresholds. Rival reads a snapshot and proposes a trade. In E1 it duplicates price arithmetic for independent development. Before altering prices, extract a shared marginal quote and verify rival realization against it. UI language is independent from simulation state. Future events carry message identifiers, typed parameters and entity IDs.

## Target boundary for E3 and beyond

Proposed envelope fields are protocolVersion, commandId, expectedRevision, kind and payload. Derive player identity from session authority. Responses contain revision, accepted status, stable reason code and visible events. Deduplicate by session and command ID. Reject stale revisions and invalid payloads before advancing RNG. Use one serialized writer per world. A worker adapter first and an authenticated server adapter later must pass the same recorded command fixtures. Only send player-visible projections with dated reports. Keep hidden orders, seeds and credentials behind authority.

One simulation clock orders dated events. The renderer interpolates positions separately. Long actions must become interruptible orders before offline play. A tick settles production, movement and arrivals in a documented stable order independent of rendering speed. Record rule version, seed, accepted external decisions and tick ordering for replay. Future changes to E1 order need a migration decision and a new golden fixture.

## Saves and offline progression

Store schema version, content revision, seed state, world, pending orders, last applied command and elapsed-time anchor in one IndexedDB transaction. Validate load and migrate a copy. Retain last good snapshot until success. One active tab advances a save. Reject backward clock deltas and cap positive deltas using published game settings. Checkpoint processed time only. Guarded mode stops before unauthorized decisions and explicitly accounts for the unused interval. Test cancellation, reload, quota failures and tab races. Never issue paid model requests during unattended catch-up by default.

## Opponents and trust

Conventional planning is mandatory and works offline. Difficulty adjusts horizon and coordination under the same observable data. Optional character configuration references a provider profile, model, decision budget and timeout. Proposals are data from untrusted sources. Validate action type, actors, prices, location, permissions and budget. Record rejection reason and conventional fallback. Never put shared secrets into static files, saves, prompts or logs. Support local providers or an explicit gateway. No model may edit world state or invoke tools directly.

## Presentation direction

Target players who enjoy route planning and long-running maritime management. Let a warm illustrated sea and ships occupy the visual center. Keep trade numbers readable, use restrained nautical brass, ivory and deep green. E1 uses a shared vector scene. R1 needs original regional port silhouettes, dynamic water and sky, observable queues and compatible musical layers for port, passage and danger. Respect motion and volume controls. Record asset author, source, license, permitted distribution and changes in the release manifest. The E1 console illustration ui/harbor.svg is original project vector work. V0.4 uses local Three.js 0.180.0 with its MIT license and project-authored models. No installed game assets or scores are bundled.
