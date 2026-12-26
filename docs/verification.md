# Quality gates

Use node --test test/<module>.test.mjs for scoped checks. Integration runs npm run check for syntax checks on every module, node --test and npm run build followed by geometry and distribution validation. Run npm ci first on a fresh checkout. The distribution check lists every file in dist, including the Three.js and font licenses, and fails when a first visit in any language would exceed 700 KB compressed. Inspect git status. Check documentation links and ownership manually.

Long runs use the unattended test directly, for example `SEED=21 YEARS=10 node --test --test-name-pattern=unattended test/region.test.mjs`. Run several seeds in parallel. After building, serve dist and run `node scripts/playtest.mjs`. Name parts to run a subset. Set SHOTS to a folder for failure captures. The parts cover voyage, helm, battle, works, saves, story, sound and layout. Software rendering is slow, so run parts in small groups.

For the E1 console, run a local browser smoke from dist. Buy salt at Salt Bay, inspect both route quotes, sail safely to Haven, sell and confirm stock, cash and time change. Check rejection without state change, rival delivery, berth rebate, automatic sale, recovery and identical replay in tests. Switch locales without resetting progress. Inspect desktop and narrow layout for clipping and console errors. Document actual coverage separately from intended gates.

For a documentation checkpoint, check local links and heading anchors, decision coverage, conflicts with historical notes, owners and release status. A green code gate does not demonstrate visual acceptance. Apply [V0–V2](visual-review.md) separately.

Before R1 add cross-browser save recovery, localized overflow, keyboard, low-end frame timing, offline determinism and unattended long-run simulations. No performance claims before recording hardware and workload.
