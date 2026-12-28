# The drawn scene

Purpose: every view should look like the painted scenes of a great sailing game of the late nineties, soft, clear and luminous, never like a model viewer. The mark to reach is the port and sea art of Uncharted Waters IV, without copying any of it. This chapter says how solid geometry becomes such a picture. It extends [sculpted buildings](sculpted-buildings.md), which covers color and swatches.

## What made it look like geometry

- Hulls were six flat panels between seven stations, with a square block for a stern and flat boards for furled sails.
- Rocks had eight sides, hills had visible facets, and grass was small cones.
- Nothing had a drawn line, so every form ended in a hard cut of color.
- Open water sparkled with small random points.
- Corners were as bright as open walls. That, more than any outline, is what makes a solid look computed.

## Form

- `soft` in the kit shades curved forms as one surface: corners that meet at less than a crease angle share a normal. Hulls, sails, hills and casks use it. Real corners, such as a wall and its neighbor, stay sharp.
- `fair` puts curved steps between the stations of a hull. All 26 hulls use it, with a raked stem and stern by family. The five main hulls have a round bilge, castles that follow the sheer, stern windows and gun port lids.
- Furled canvas is a roll tied to its yard (`furl`). Every sail is sewn (`canvas`): cloths that each fill a little by themselves, seams in shade, a roped edge and rows of reef points. A junk's sail scallops between bamboo battens.
- A hull is dark with tar at the water and paler toward the rail. Raised wales run along it, the bulwark stands above the deck, and what a crew works with lies in view: hatch and grating, capstan or windlass, casks, coils of rope, guns, the ship's boat. The five main hulls end in a gilded beakhead, and their shrouds spread from channels with deadeyes.
- Cloth on people is plant dyed: `worn` pulls every hue toward earth, and what goes over a gown is dark and quiet. Heads are drawn a sixth larger than life, as painters do in small figures, so that a face can be read.
- At sea the beach slopes through the water line and the distance field is rounded, so that a coast is a curve and never follows the triangles of the ground.
- A plain box never stands for a soft or a worn thing. Bales are pillows drawn in by cords, bollards are turned iron, mooring poles carry a wound stripe, and still water in a basin has depth, a pale rim and rings.
- Grass is tufts of blades that fan out across the view.

## Finish

`ui/ink.mjs` finishes every harbor, sea and battle, and the ship pictures in the menus. It reads the color and the distance of each point. The picture is soft and bright. Clarity comes from form, light and color, never from lines or contrast.

- **Shade in corners.** Light fades under eaves, between houses, along the foot of a wall and around a hull. The shade is a light warm violet by day and blue by night, never grey or black. A thing that stands clear, such as a pole, throws none. It is worked out at half size in sixteen directions, and then the mean of exactly those sixteen is taken, so it has no grain.
- **Glow.** Light spreads a little from bright places into what lies beside them.
- **Grade.** Dark tones are warm and slightly lifted, and only the loudest hues are held back.
- **Points.** The scene is drawn at 1.5 to 2 points for each point of the screen. After a second and a half of slow frames it steps down, twice at most and never below one.

### The hand

The mark for nearness and detail is `art/paint/houses.png`: every tile, stone, shutter and leaf is drawn, and stays clear. Softness comes from color and light, never from blur.

**Live**, in every harbor, sea and battle, three things carry the drawing:

1. **The swatches** (`scripts/swatches.py`, 384 points a side). A roof tile has a lit crest to the left, a deep edge to the right, a curved shadow under its lip and its own tone. Limestone is cream with torn ochre blotches, brown flecks and here and there a joint.
2. **The pen** (`line` in `ui/ink.mjs`). A thin sepia line where the ground falls away behind an edge, and a fainter one where two faces meet. It lets the color under it through and turns blue-grey at night. The hand presses on the side away from the sun and hardly touches the lit side. It is lighter on dark surfaces, from afar and on screens with large points, so that small things do not turn dark. If a line is noticed before the thing it draws, it is too heavy.
3. **Water in dabs** along the crests (`dabs`). They are fixed to the sea, so they do not slide when the view moves.

Do not average the picture. A filter that gathers color into planes (anisotropic Kuwahara) was tried live and removed: it wiped out exactly the detail this section asks for.

A harbor is drawn at two points for each screen point, and at fewer only where a machine cannot keep up. `?debug` offers `tidebound.stage.hold()` to keep the finest drawing for a picture.

## The brush

**Still pictures**, in `art/brush.mjs`, for meetings and sights. The rendered frame is laid down again in strokes of opaque paint, from broad to fine. A stroke follows the shape under it and ends where the color changes. Where the strokes miss something small, a tile, a rope or a face, the picture itself is drawn over them, so detail stays crisp and only calm surfaces such as sky, water and sand show the brush. The palette breaks raw pigments: grass leans to olive, water to grey, and the loudest hue gives way first. Meetings and sights are painted at three times their size, the wide stage paintings at twice.

What the brush cannot give has to be in the scene before it is painted:

- **People** (`fine` in `ui/figures.mjs`, which `folk` in the studio always uses). Skirts, veils and coats fall in uneven folds whose valleys lie in cool shade, shirts crease, heads have their natural size, and hands have fingers. Women wear a veil or a shawl and merchants a short cape, because cloth over the shoulders hides the joints of the arms. The live harbor keeps the light figure.
- **Ground** (`earth` and `strewn` in `art/studio.mjs`). Sand has ripples and small stones, grass has strokes, and tufts, shells and pebbles lie near the eye. No bare slope may fill a part of the picture.
- **Light.** One warm sun from the side and a cool sky in the shade. Air pales what lies far away.
- **Hulls and trees.** The long boats show each plank with a shadow under its lap. A palm has single leaflets, a cypress sprays of leaf, and a far wood is a closed canopy.

A face or a hand near the camera stays a doll under any paint. People in a picture stand at a distance, half turned or behind something.

**Water** (`SWELLS`) runs from turquoise at the quay to blue farther out, with broad quiet swells. Each swell is a long crest that noise only bends and fades, because crests cut out of noise close into rings and show its grid. Harbor and open sea share it. A reflection is a soft upright smear, never a sharp copy.

Soldiers stand in the scene and take the finish. Only the numbers above them are drawn after it.

### Night

The moon is a cool light strong enough to model shapes and throw shadows. Only what a lamp or a window reaches keeps its color, and everything else turns toward blue. Each lamp has a small bright heart and a wide faint pool. The moon breaks on the harbor into a path of glints, and at sea the crests carry it.

### Pictures of what is met

Meetings at sea and great sights have a picture. It is taken in the game's own world, so the raider in the frame is the raider on the water. `art/studio.mjs` holds one sky, one sea and one light. `art/moments.mjs` poses meetings before it and `art/sights.mjs` great sights, and `scripts/scenes.mjs` renders each to its own small file in `ui/scenes/`. A picture is fetched only when it is needed. The wide paintings behind the two main stories, the companions' last parts and the ports' own days come from `art/stages.mjs` the same way, with the real town of each port behind them. Like all scene pictures they are made by this repository and use no outside image or model.

- The camera is near and low, as a person would stand, and each picture has its own hour and weather.
- One thing is the subject. It is lit, it stands clear of its ground, and the text of the meeting names it.
- Never an outlined or a flat colored drawing.

### Small pictures

Goods, tools and signs in boards, books and medallions are still lifes from the same studio, so a barrel in the market list is made and lit like a barrel on the quay. `art/keepsakes.mjs` poses them and `scripts/pictures.mjs` renders one sheet, `ui/pictures.webp`.

- One thing or one small group with a clear silhouette. It must be known at 32 pixels.
- No drawn outline and no ground. The thing is cut out by its own edge.
- A town work shows the building that stands in the harbor.

### Tried and rejected

The owner rejected both of these:

- **Watercolor.** Pen hatching, paper grain, faded pigments and loose dabs over everything. The picture was no longer clear. The present brush is opaque, keeps small things whole and adds neither line nor grain.
- **Hard finish.** Sharpened textures, a dark contour around everything, a strong contrast curve, grainy shade and near-black water. The picture was noisy and harsh, and far worse than the plain scene before it.

Do not bring back sharpening, outlines, grain, or a contrast curve. Compare every change to the finish side by side with the picture before it.

## Rules for new art

- A curved form is made with `soft`, or has enough sides that its outline is a curve at the closest zoom.
- Masonry is cut to its shape. A round or many-sided thing gets whole stones on each side with joints at the corners (`course` in `ui/center.mjs`), never a wall swatch wrapped around it.
- No bare block larger than a crate without a swatch, a molding or a joint that breaks it.
- Judge at the closest zoom and at twice the pixel density, by day and at dusk.

## Cost

The finish has not been measured on a real graphics processor or a phone.
