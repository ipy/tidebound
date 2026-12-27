# Painted character textures

Replace the procedural face parts in crew lists, dialogue and negotiations. Preserve character IDs, regional dress, the existing 5:6 frame and localized text. No simulation changes. Ship individual static WebP files only when a portrait is shown. Keep the first-play transfer ceiling unchanged.

## Art direction and production contract

Use an original late-1990s Japanese maritime adventure illustration style. The shared English prompt in art/portraits/style.txt is the system instruction, prepended verbatim because the local CLI takes one positive prompt. Append a single character brief from the seed ledger. Keep eyes prominent at 94 CSS pixels, silhouettes distinct, sunlight from upper left and a quiet sea-blue distance. Check clothing, age and expression against dialogue. Never feed game files or third-party artwork to the model.

Run a pilot with Inês before the series. Use local Draw Things Z Image Turbo 1.0 Q8P offline, 640 × 768, CFG 1, eight steps, batch size and count one. Serialize even across script invocations. Review staged images before promoting 320 × 384 WebP exports to ui/portraits. Inspect the set together for style drift and review the actual built dialogue in a browser. Reject clipped faces, lettering, modern clothing and photographic renders. Run npm run check before publishing.

## Reproduce a run

Run from the repository root with Node 22+, ImageMagick 7 and draw-things-cli on PATH. The model and its dependencies must be present locally. The production build only needs Node and the locked npm dependencies.

```sh
draw-things-cli models list --downloaded-only
node scripts/portraits.mjs ines
node scripts/portraits.mjs ante bellaver
```

Each pair in [the cast ledger](../art/portraits/cast.json) contains a seed and a subject. Keep the [shared prompt](../art/portraits/style.txt) stable when revising one person. The CLI resolves sampler defaults from the installed model. Seeds document inputs but cannot guarantee identical pixels across software or hardware changes.

Inspect the prompt, raw PNG and WebP under `art/portraits/staging/`. Use quality 90 except for Ante, whose automatic opening dialogue counts toward first play. His export uses quality 44 and compression method 6. Only copy reviewed WebPs into `ui/portraits/`. The distribution check rejects any missing or extra portrait, wrong dimensions, non-lossy format or texture larger than 64 KiB. The game never runs inference. Other Draw Things jobs outside this script must stay idle. If killed during generation, confirm the CLI has exited before removing an abandoned empty `sailing-draw-things.lock` directory from the OS temporary directory.

## Review procedure

1. Compare at 94, 112 and 226 CSS pixels. Check that jewelry, collars, hair and headwear still identify the speaker behind the gilded frame. Avoid ambiguous instructions such as “full crown” which put a royal crown on a navigator in the rejected pilot.
2. Serve the build locally with npm start. In an isolated browser profile, open the game with `?debug`, begin at Zara and open the pilot's story. Inspect the frame and verify the only portrait request is ante.webp.
3. For a repeatable companion dialogue fixture, set the following in the browser console after starting. The fixture selects an existing story response through the game's debug interface.

```js
Object.assign(tidebound.ui, {speed: 0, echo: {scene: 'tale.ines', choice: 'stand.ines'}})
tidebound.render()
```

Check that Continue dismisses the dialogue, then inspect companions under Company. Run the full gate after promotion.

## Runtime evidence

- [Zara opening, 1366 × 768](art/portrait-zara.jpg) shows the pilot in the first conversation. A fresh Simplified Chinese session requested no portraits at the title and only ante.webp on Begin.
- [Inês, 390 × 844](art/portrait-ines.jpg) uses the debug fixture above. The 112 CSS pixel frame clears the mobile text. The desktop frame measures 226 CSS pixels. The same texture also appears at 94 CSS pixels in Company.
- These are browser viewport checks, without a physical phone test. Costume details are illustrative. For example Bellaver wears dark blue and gold with a red bodice despite the garnet brief. Character recognition relies on the pearl net and auburn hair as well as the dress.
