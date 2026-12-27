# The drawn scene

Purpose: every view should look like the painted scenes of a great sailing game of the late nineties, clear and rich, never like a model viewer. The mark to reach is the port and sea art of Uncharted Waters IV, without copying any of it. This chapter says how solid geometry becomes such a picture. It extends [sculpted buildings](sculpted-buildings.md), which covers color and swatches.

## What made it look like geometry

- Hulls were six flat panels between seven stations, with a square block for a stern and flat boards for furled sails.
- Rocks had eight sides, hills had visible facets, and grass was small cones.
- Nothing had a drawn line, so every form ended in a hard cut of color.
- Open water sparkled with small random points.
- Corners were as bright as open walls. That, more than any outline, is what makes a solid look computed.

## Form

- `soft` in the kit shades curved forms as one surface: corners that meet at less than a crease angle share a normal. Hulls, sails, hills and casks use it. Real corners, such as a wall and its neighbor, stay sharp.
- `fair` puts curved steps between the stations of a hull. All 26 hulls use it, with a raked stem and stern by family. The five main hulls have a round bilge, castles that follow the sheer, stern windows and gun port lids.
- Furled canvas is a roll tied to its yard (`furl`). Three-cornered sails have a belly (`jib`).
- Grass is tufts of blades that fan out across the view.

## Finish

`ui/ink.mjs` finishes every harbor, sea and battle, and the ship pictures in the menus. It reads the color and the distance of each point.

- **Shade in corners.** Light fades under eaves, between houses, along the foot of a wall and around a hull. Three reaches are used: a hand, an arm and a doorway. The shade is warm by day and blue by night. A thing that stands clear, such as a pole, throws none.
- **Detail.** Every texture is made slightly firmer. Nothing is blurred.
- **Contour.** A thin dark line in the color of the thing itself, at half strength.
- **Grade.** Deep shadow with a little blue, warm light, and pure hues held back, so that roofs and sea belong to one picture.
- **Points.** The scene is drawn at 1.5 to 2 points for each point of the screen. After a second and a half of slow frames it steps down, twice at most and never below one.

**Water** (`SWELLS`) is lit as a painter lights it: swells with sharp backs, one face open to the sky, one looking into the deep. Harbor and open sea share it. A reflection is a soft upright smear, never a sharp copy.

The land battle overlay is drawn after the finish.

### Tried and rejected

A watercolor finish with brush dabs, pen hatching, paper grain and faded pigments was built and shown to the owner. It was judged far worse, because the picture was no longer clear. Do not bring back any finish that softens or covers detail.

## Rules for new art

- A curved form is made with `soft`, or has enough sides that its outline is a curve at the closest zoom.
- Masonry is cut to its shape. A round or many-sided thing gets whole stones on each side with joints at the corners (`course` in `ui/center.mjs`), never a wall swatch wrapped around it.
- No bare block larger than a crate without a swatch, a molding or a joint that breaks it.
- Judge at the closest zoom and at twice the pixel density, by day and at dusk.

## Cost

The finish reads up to 47 points of the page for each point drawn. In software rendering at 1000 by 640 and one point per point, a frame takes 783 ms against 633 ms with the finish before it. It has not been measured on a real graphics processor or a phone.
