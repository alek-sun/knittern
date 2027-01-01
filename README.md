<p align="center">
  <img src="favicon.svg" width="88" alt="Knittern logo">
</p>

<h1 align="center">Knittern</h1>

<p align="center">
  Design a colorwork hat before you cast on.<br>
  Enter your swatch and measurements, draw a pattern, and see it on the hat from every side.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2b4f81" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/dependencies-none-2c6a4e" alt="No dependencies">
  <img src="https://img.shields.io/badge/interface-English%20%7C%20Russian-b3343c" alt="Interface in English and Russian">
</p>

<p align="center">
  <a href="https://alek-sun.github.io/knittern/"><b>Open the app</b></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="docs/guide.md">User guide</a> ·
  <a href="docs/development.md">Developer docs</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <img src="docs/assets/workspace.png" alt="Knittern: measurements on the left, the pattern grid in the middle, the hat preview on the right">
</p>

A colorwork pattern looks right only when it repeats a whole number of times around the hat. Knittern counts the stitches from your gauge, tells you whether the pattern closes at the seam, and suggests sizes that do.

It is a static web page: no build, no account, no server. Everything you make stays in your browser.

## Features

### Measurements that explain themselves

<img src="docs/assets/measurements.png" width="300" align="right" alt="The measurements panel with the head size selected, its related fields highlighted and the formula below">

- Stitches and rows from your gauge, head size, stretch, and height
- Gauge adjusted when the hat needles differ from the swatch needles
- The formula with your own numbers, and a highlight on every value it uses or changes
- Repeat sizes and stitch counts that fit without a remainder
- A chosen number of repeats around and upward, with the drawing resized to fill the hat
- A pattern that goes to the top of the hat or stops where the decreases begin
- A folded brim drawn to scale

<br clear="both">

### Yarn search

<img src="docs/assets/yarn-search.png" width="400" align="right" alt="Searching for merino yarns; each result shows needles and gauge">

- 171 yarns from 28 brands, including DROPS, Scheepjes, Lana Grossa, Lang Yarns, Katia, Schachenmayr, Regia, Opal, Istex Lopi, Rowan, Stylecraft, King Cole, Sirdar, Alize, and YarnArt
- Picking one fills in the needles and the 10 × 10 cm gauge from the label

<br clear="both">

### Pattern editor

<img src="docs/assets/editor.png" width="400" align="right" alt="The pattern editor with the Nordic patterns, twelve yarn colors and the color window">

- A grid of up to 32 × 24 stitches, with a pencil, eraser, fill, line, rectangle, and color picker
- 52 ready patterns, from Nordic stars to cats, drawn for every repeat size
- Random patterns in the style you choose
- Twelve yarn colors to start with, the first nine on keys `1`–`9`, and room for up to 16
- Drafts for drawings you want to keep aside
- Undo instead of “Are you sure?”

<br clear="both">

### Projects

<img src="docs/assets/projects.png" width="400" align="right" alt="The list of saved projects">

- Save whole hats by name: measurements, yarn, colors, and drawing
- Open, update, or delete them, with undo

<br clear="both">

### Day and night

<p align="center">
  <img src="docs/assets/themes.png" alt="Knittern in its navy and burgundy color schemes, each for day and night">
</p>

## Quick start

Open **[alek-sun.github.io/knittern](https://alek-sun.github.io/knittern/)** in a desktop browser. There is nothing to install.

1. Find your yarn, or knit a swatch and enter its stitches and rows per 10 cm.
2. Set the head size, height, and brim.
3. Pick a ready pattern or draw your own, then turn the hat.

Knittern is made for desktop browsers. The interface opens in English; switch to Russian in **Settings**.

### Run it locally

Any static HTTP server will do. With Python 3:

```bash
git clone https://github.com/alek-sun/knittern.git
cd knittern
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000/>. This copy keeps its own projects, separate from the online one.

## Good to know

> [!IMPORTANT]
> The preview is a rough scheme, not a knitting pattern. The decreases themselves, the extra length for a folded brim, and yarn usage are not calculated.

- The needle adjustment is an estimate based on two published swatch series. A new swatch is always more exact.
- Projects live in the browser’s `localStorage`. They do not move between browsers or devices, and clearing site data deletes them.

## Documentation

| Document | What is inside |
| --- | --- |
| [User guide](docs/guide.md) | Measurements, patterns, preview, projects, and settings |
| [Developer docs](docs/development.md) | Code structure, storage, formulas, and tests |
| [Contributing](CONTRIBUTING.md) | How to report a problem, change the code, or add a yarn |

## License

[MIT](LICENSE). Yarn and brand names belong to their owners; Knittern is not affiliated with them.
