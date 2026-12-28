# Visual prototype and interaction review

This chapter defines the next visual investigation. It grants no implementation approval on its own. The primary agent performs the work personally. Start with a documented scene brief and quality references. Keep the existing economics console independently runnable until the in-world flow can replace it.

## V0 Reference and technical study

Examine user-supplied material locally where useful. Document what was actually viewed, camera and scale observations, detail hierarchy, simultaneous readable objects and moments when interface clutter hides the harbor. Distinguish file names from verified content. Compare with a legally viewable modern management scene at matched display size. Record scene, source, date, resolution and findings without committing reference art. The E1 vector cannot pass V0.

Evaluate orthographic versus restrained perspective at a shared framing. Test coastline, one detailed merchant ship, one working berth, a warehouse and a distant street before selecting a renderer. Compare silhouette clarity, material quality, shadow stability, smooth camera motion, pick accuracy, text composition, download and GPU memory. Measure on named reference machines. No engine decision based solely on an attractive still.

## V1 One harbor, six moments

Produce original art studies first. Record the chosen direction and tradeoffs. Then reproduce the approved composition in an interactive scene using actual camera movement and depth. The scene needs a spatially coherent waterline, a working quay, a ship that can arrive and depart, selectable cargo, one structure under construction and a visible connection to trade data. These are successive moments in one harbor.

| Frame | Composition and focal action | Acceptance question |
| --- | --- | --- |
| A. Arrival | Follow the flagship past the headland. The selected berth and sail silhouette separate against the water. | Can a first-time viewer identify the ship and a safe approach before reading a label? |
| B. Idle noon | Hold an elevated view of the complete quay, port traffic and skyline, with normal HUD. | Does the scene read as a living port when labels disappear? |
| C. Goods exchange | Select the market or the moored ship. Reveal a compact manifest near the edge, leaving both visible. | Can a player see the price of the next lot, hold after trade, total cost and cash remaining? |
| D. Construction | Show a ghost berth aligned with the coastline, occupied lots and access to storage. | Can a player see why one location fails and what congestion another would relieve? |
| E. Dusk | Use the same camera as B with settlement lights, workers ending a shift and a ship clearing the channel. | Can a player identify the same streets and operate the controls without eye strain? |
| F. Weather and danger | Change wind and sea state. An approaching threat is legible against restrained foam and rain. | Does a player notice the risk, understand the affected fleet and find shelter or command? |

Do not approve a scene from a beauty still alone. Capture a short continuous approach, trade and departure. Inspect water motion, wake coherence, shadow crawl, scale changes, pointer response, menu transitions and persistence of selection.

## Interaction contracts

| Intent | Primary path | Feedback, error and escape |
| --- | --- | --- |
| Inspect | Point, tap or keyboard-cycle a visible ship, lot or contact | Show identity, owner, state and relevant actions. Escape backs out one level. |
| Trade | Select quay or vessel, choose commodity, adjust batch with stepper, slider, keyboard or maximum | Recompute marginal totals, free space and treasury without committing. If the book changes, refresh and request acceptance of the revised total. |
| Plot | Open chart on selected ship, choose destination and optional stops | Overlay competing paths, days, last observation, provisions, weather and cost. Cancel restores old route. |
| Delegate | Choose an owned vessel, sketch stops, set purchase, sale and reserve limits, preview and authorize | Show captain's expected first action and stop conditions. An interrupted order links to cargo and the failed rule. |
| Build | Select shoreline or lot, choose structure, position and rotate | Show footprint, depth, road, labor, material and budget constraints in place. Invalid placement gives a reason before payment. |
| Battle | Select objective and formation, inspect wind and firing arcs, issue commands or delegate | Show pending orders, damage, escape corridor and surrender terms. Never rely on color alone. |
| Review | Open dispatches, select the latest exception and locate it | Preserve read state and previous context. Group duplicate alerts. No auto-jump for routine sales. |
| Observe | Toggle instruments off or enter quiet watch | Keep world behavior unchanged. Restore with a shortcut or visible interaction near the edge. |

A single action must never trigger both the overlay and the world beneath it. Distinguish dragging the camera from clicking a ship. Support zoom around pointer or gesture midpoint, keyboard focus order, focus restoration, rebindable shortcuts and reduced motion. Do not move people or vessels when a screen changes.

## V2 Readability and performance

Desktop is the primary composition study. Inspect 1280×720, 1440×900 and 1920×1080 in normal and enlarged UI scales. Test wide aspect ratios and a 360 CSS pixel narrow screen. On narrow screens use focused bottom sheets or a dedicated ledger with a clear return path. A stack of desktop widgets below a cropped harbor is insufficient. Keep critical commands reachable without page scrolling.

Provisional targets for validation, subject to measurements on named hardware:

- Default desktop world view retains at least 80% unobscured area. Task overlays may occupy more if they preserve relevant spatial context.
- Normal text contrast targets 4.5:1, large text and interactive boundaries 3:1. Test moving backgrounds, hover, keyboard focus and disabled explanations. Touch actions target 44 CSS pixels.
- Aim for smooth 60 Hz camera motion on the selected desktop baseline and a stable reduced-detail path near 30 Hz. Record frame-time distribution, memory, load and hit-test latency during congestion. Do not claim performance from static mockups.
- Reduce distant animation density, reflection resolution and nonessential shadow detail before sacrificing control feedback, navigational information or economic correctness.

## Review packet and vetoes

Record build revision, renderer, device, browser, viewport, locale, scenario seed and clock for each capture. Include full-frame A–F, matched normal and HUD-hidden views, detail crops, five-language stress examples, motion review, interaction findings and measured performance. Attach known defects with owner and retest condition. Ask for artistic feedback using actual visible alternatives. A design document or screenshot from E1 cannot substitute for this review.

Reject a direction if the first impression is a web dashboard, if the port has no identity without text, if a structure has no visible contact with terrain, if ships slide sideways or move independently of wind, if strategic labels mask the destination, if night reduces controls to guesswork, if state is purely decorative or if only a static promotional frame meets the quality bar. Resolve composition and handling before mass-producing ports.

First visual exploration — [Salt Bay camera studies and critique](archive/harbor-study.md).

## Expanded cast and sculpted harbor review

Use the existing 52-entry cast ledger. Preserve the 19 approved exports and generate only missing IDs, with the documented single-image Draw Things settings. Review each staged WebP for identity, costume, framing, lettering and consistency before promotion. Validate the cast against the files and the built dialogue, including localized text and the narrow layout. Do not change story state or the other branch.

Review the new sculpted renderer from the built client. Use isolated debug visits at the same time and viewport, compare major cultures, inspect monuments and shoreline contact, and examine dusk and nighttime lighting and narrow layouts. Verify any suspected overlap against geometry or a second camera position. Record reproducible findings, fixes and untested cases. Keep generated review captures outside the shipped site.

### Harbor findings on the expanded world

On 2026-12-27 I used Chromium with SwiftShader on the static build. Start at Zara under `?debug`, finish the pilot exchange, pause, then move the player's ship to each port and its mouth in a clone of the world. Set the hour to 60 for noon, 67 for late sun or 72 for midnight. Assign the clone through the debug setter. At 1280 × 800 compare Home with a wheel delta of −750 at (678, 230). Reload or use Home between towns. Synthetic visits test rendering independently of navigation.

- **Fixed.** [Quanzhou at midnight, before on the left](art/quanzhou-night-lights.jpg). Look between the cloth and the first tower. The orphaned light came from the unconditional church point. The same issue was visible at Elmina. The corrected renderer follows [actual openings](sculpted-buildings.md#night-lighting-of-openings). Venice retains its glowing portal and rose window. At midnight I also checked Hirado, Nanjing and London. I checked late sun in Quanzhou, Venice and Aden.
- **First composition priority.** At 390 × 844 the title, resources and objective cover the skyline. Quanzhou loses the upper tiers, and Venice and Lisbon are hard to tell apart. Try centering the initial portrait view farther inland, keeping the ship and quay above the bottom controls. Check first arrival separately from returning Home, building placement and combat. Preserve manual pan and the fixed viewing angle.
- **Next art priority.** Close views make the differences between brick, timber, vaulted stone, tile and thatch easy to read. The same striped stall, crane, cart and barrels dominate almost every foreground. Use the local trade to vary cargo silhouettes and awning fabric while retaining market and loading targets. In Venice and Quanzhou each bolt of cloth is a single flat quad in the same five colors. A shallow sag, folded hems and dye variations would help distinguish them from flags. Recheck Lisbon's geometry budget before adding detail.
- **Keep.** The Quanzhou towers sit inland on their platform. The sampled reefs meet the water with visible foam, including off Venice and Quanzhou. No evidence from these views warrants changing the camera projection or replacing the renderer.

Noon sample at both scales, one example per style plus three controls (24 ports total) — Venice, Constantinople, Alexandria, Antwerp, London, Elmina, Luanda, Mozambique, Aden, Calicut, Quanzhou, Hirado, Algiers, Saint-Malo, Bergen, Surat, Chittagong, Ayutthaya, Makassar, Naha, Busan, Lisbon, Zara and Nanjing. Narrow sample — Quanzhou and Venice at noon and midnight, Lisbon and Makassar at noon. This pass did not visually cover every monument, player-founded camps, real phone performance, other browsers or every combination of buildings.
