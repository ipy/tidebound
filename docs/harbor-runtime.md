# V0.4 | Fixed-camera harbor experiment

Historical contract. The renderer, camera and paint kit continue in the [regional release](regional-release.md). Paths such as ui/art and dist/vendor below are superseded by the [asset pipeline](presentation.md#asset-pipeline-and-surfaces). The three fictional ports and the E1 rules now run only in console.html.

Confirmed direction: 2.5D with a fixed elevated orthographic view. Pan and zoom only. No camera rotation. Supersedes the optional rotation trials in the presentation brief. This is a measured working prototype. No concept painting is a runtime asset.

## Tasks and boundaries before implementation

- V04-S, nonvisual writer only, sim/world.mjs and test/world.test.mjs. Extend build with optional site 'west' or 'east' defaulting to 'west' when omitted. Add world.berthSites = {} mapping port ID to built site. Existing berths array, one berth per port, price 100 and arrival rebate remain unchanged. Validate before payment. Reject unknown site values including null and non-strings without mutation. Preserve through voyages. Verify both sites, rejection, no duplicate spending, legacy command, reset and return voyage using node --test test/world.test.mjs.
- V04-R, primary owner, ui/harbor.mjs and local model modules. Use npm-pinned Three.js ES modules with no CDN. Orthographic camera looks toward a Mediterranean test quay from offshore. World X follows the quay, Y up, positive Z water. Clamp panning and zoom. Use dimensioned procedural meshes, original material details, shadow casting, displaced water with moving highlights, moored sailing ship with rigging and separate sails. Reuse a kit across three experimental ports. One ship, two site footprints and trade/dispatch targets have world positions. Nearest visible surfaces handle picks. Selection must survive animation. Prevent camera gestures from triggering commands.
- V04-U, primary owner, index.html, ui/app.mjs, CSS and catalogs. Default play surface fills viewport. Edge instruments, compact dispatches, context ledger, voyage and construction tools. Offer accessible alternatives to clicking the world. Preview either quay site before explicit purchase. Restore the old control-only console via a separate URL and offer it if WebGL fails. Keep E1 economics and five languages. Distinguish display time from simulation days. The console remains a baseline for comparisons.
- V04-B, primary owner, package files, ignore file, scripts/build.mjs and tests. Ship only local browser modules and the Three.js license. No build output, npm install tree or reference material in Git. Build on Node 22+, serve dist only. Check fresh install, syntax, tests, build, browser console, camera interaction, picking, changing port, berth, layout, locales and E1 benchmark. Record limitations and measurements before advancing V0. This task does not approve production fidelity or unlock E2.

## Asset policy

Geometry is editable JavaScript with reusable local coordinates. Separate static and animated meshes. Batch static shapes without losing selection identity. Materials distinguish limestone, plaster, fired tile, timber, canvas, foliage and metal. Keep hull alongside the quay. Test opening the ledger from the market and navigation from the flagship. Render no captured game assets. If a future region needs another roofline, ship or loading mechanism, change its physical kit and document its provenance first.

### V04-R first capture corrections

At 1280×850 the first framing clips the bell tower and the roofline intersects a tree. Increase the initial field, keep trees clear of warehouses and improve surface depth with a reflected camera pass refreshed on camera or selection changes. Use wave distortion between refreshes. Add architectural details and vegetation to separate doors and lots. Keep the dock and flagship reachable on phones with site-focus actions. Check that the old console remains available. Cover static distribution and generated mesh integrity with a post-build test. No animated world time while waiting for input.

### V04-R port identity and review

Distinguish the E1 economy at the shared quay with port-specific geometry. Salt Bay has stepped evaporation beds and salt piles, Haven has drying racks and a colored fish shed, Reed has a grain mill and field. These are visual identifiers, not extra production commands. Keep the approach and berth coordinates unchanged across the three ports. Add deck fittings to clarify where cargo belongs. Adjust compact-screen site focus as needed. Measure generated geometry and run an automated post-build check in scripts/verify-dist.mjs as part of npm run check. The fallback console continues to default to the west berth.

### V04-U recovery consistency

Hide the player ship, its picking target, foam and reflection while rescued. Restore it after the funded crossing. Keep route access through the command strip while shipless. Verify via a replayed series of risky crossings. Preserve a browser capture under docs/art as evidence, outside dist.

## V0.5 | Painted harbor kit

The V0.4 game capture reads as repeated hard-edged blocks. Improve the live renderer under the fixed-camera constraint. Primary visual owner only. Use original transparent game asset sheets under ui/art, with per-object regions, independent world anchors and depth, alpha-aware picking and contact shadows. Preserve actual geometry for water, hull and new berths. Never project the full harbor painting as a backdrop. Prefer different silhouettes, occlusion at ground level, muted harbor water and organic shore breaks. Review at 1440×900 against V0.4 with east berth built. Check panning, zoom, market and vessel selection, port changes, reset, mobile, shader errors, asset inclusion and nonempty UV regions. Files in scope are ui rendering modules, art files, scripts/verify-dist.mjs, docs and capture. No changes to simulation or camera controls.

V04 material refinement in ui/kit.mjs and ui/ship.mjs: apply fine-scale layered variation in model coordinates to the remaining solid surfaces so it follows geometry during camera motion. Keep spars, contact shadows, cargo and a clear embarkation point visible.

V0.5 integrates [painted objects](evidence.md#v05-painted-harbor-kit) and solid geometry in the same fixed camera.
