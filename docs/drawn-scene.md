# The drawn scene

Purpose: every view should look like a page from an illustrated atlas, never like a model viewer. This chapter says how solid geometry becomes a drawing. It extends [sculpted buildings](sculpted-buildings.md), which covers color and swatches.

## What made it look like geometry

- Hulls were six flat panels between seven stations, with a square block for a stern and flat boards for furled sails.
- Rocks had eight sides, hills had visible facets, and grass was small cones.
- Nothing had a drawn line, so every form ended in a hard cut of color.
- Open water sparkled with small random points.

## Form

- `soft` in the kit shades curved forms as one surface: corners that meet at less than a crease angle share a normal. Hulls, sails, hills and casks use it. Real corners, such as a wall and its neighbor, stay sharp.
- `fair` puts curved steps between the stations of a hull. All 26 hulls use it, with a raked stem and stern by family. The five main hulls have a round bilge, castles that follow the sheer, stern windows and gun port lids.
- Furled canvas is a roll tied to its yard (`furl`). Three-cornered sails have a belly (`jib`).
- Grass is tufts of blades that fan out across the view.

## Finish

`ui/ink.mjs` draws every harbor, sea and battle, and the ship pictures in the menus. It reads the distance of each point from the eye.

- **Line.** A dark line of the color it crosses goes where one thing stands before another, a faint one where a surface folds. The line strays by about a pixel and presses unevenly.
- **Wash.** Color pools and thins over broad patches.
- **Paper.** A light grain, weaker in shadow.
- Line, wash and grain belong to the place and move with it, so they do not swim when the view pans.
- **Water.** Waves are short curved strokes in groups, over the same washes (`STROKES`).

The land battle overlay is drawn after the finish and carries no line.

## Rules for new art

- A curved form is made with `soft`, or has enough sides that its outline is a curve at the closest zoom.
- No bare block larger than a crate without a swatch, a molding or a joint that breaks it.
- Judge at the closest zoom and at twice the pixel density, by day and at dusk.

## Cost

The finish is one pass over the screen with 13 texture reads a pixel. In software rendering at 1366 by 768 it adds about 120 ms to a 450 ms frame. It has not been measured on a real graphics processor or a phone.
