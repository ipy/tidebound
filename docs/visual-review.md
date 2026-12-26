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

First visual exploration — [Salt Bay camera studies and critique](harbor-study.md).
