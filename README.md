# Formpress

Design radial symbols in the browser. Eight starting points, editable geometry and a clean SVG you can paste straight into a design file.

[**Try Formpress online**](https://downyireal.github.io/DownyiReal/tools/formpress.html) · [Download ZIP](https://github.com/DownyiReal/formpress/archive/refs/heads/main.zip) · [MIT license](LICENSE) · Works offline

<picture>
  <source media="(prefers-reduced-motion: no-preference)" srcset="demo.webp">
  <img src="preview.png" alt="Formpress showing a radial mark and geometry controls" width="100%">
</picture>

Open `index.html`. Choose a starting point, tune the opening and twist, then copy or download the result. **Export without paper** removes the background rectangle while keeping the preview on your chosen paper. **Reset** returns to the last selected starting point and the default palette.

## Proof before export

Drag horizontally on the mark to bend its arms and vertically to change the opening. The corresponding sliders work from the keyboard. Undo or redo up to 60 changes with the arrows or Ctrl/Cmd + Z and Shift + Ctrl/Cmd + Z.

- **Icon sizes** compares the same artwork at 16, 24, 32, 64 and 128 CSS pixels. Save a PNG at one of six export sizes from 16 to 2048 pixels.
- **On a can** projects the mark onto a cylinder. Drag or use the arrow keys to move the mark across the curved label. The mockup exports to a 1440 × 1000 PNG. Its paper and studio background remain visible. SVG export always returns the original flat vector.

## Ship a favicon set

Switch to **Icon sizes** and choose **Download favicon kit**. Inspect the 16 px version first. If individual strokes appear to merge, try fewer repetitions or a larger opening.

The ZIP contains a vector favicon, a single ICO with 16, 32, 48 and 64 px PNG frames, 192 and 512 px PNGs and a 180 px touch icon. The touch icon always keeps its paper color. The other files honor **Export without paper**.

Copy the images to the root of your site. Paste the tags from `links.txt` into your document head, adjusting the paths if you serve from a subdirectory. You can also use the two larger PNGs in an existing web app manifest.

## Embed the generator

Load `marks.js` in a classic script tag. No canvas, fonts or network requests are needed. In Node, use `const Formpress = require('./marks.js')`.

```js
const svg = Formpress.mark({
  ...Formpress.presets[1],
  count: 18,
  twist: 27,
  ink: '#231348',
  transparent: true
})
```

The SVG uses a 512 × 512 viewBox. Geometry is repeated around its center. Every part is a plain path or ellipse in its own rotated group.

- `style` accepts Bloom, Shutter, Asterisk, Ripple, Orbit, Flare or Fold.
- `count` is an integer from 3 to 48. `hole` spans 0–100 and `width` spans 8–92.
- `twist` spans −85° to 85°. `angle` spans −180° to 180°.
- `ink` and `paper` take six-digit hex colors. Set `transparent` to omit paper.

Run `node --test` with Node 20 or newer. The test runner is the only development requirement.
