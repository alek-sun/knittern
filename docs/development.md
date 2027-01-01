# Developer docs

[← Back to the README](../README.md)

Knittern is plain HTML, CSS, and JavaScript, with no build and no dependencies.

- [Files](#files)
- [Run it locally](#run-it-locally)
- [State and storage](#state-and-storage)
- [Interface](#interface)
- [Calculations](#calculations)
- [The yarn list](#the-yarn-list)
- [Preview](#preview)
- [Tests](#tests)

## Files

```text
knittern/
├── index.html               Markup and controls
├── style.css                Color schemes, layout, and motion
├── app.js                   State, calculations, editor, and SVG preview
├── patterns.js              Ready patterns and the random pattern generator
├── yarns.js                 Yarns with needles and gauge from the label
├── theme.js                 Color scheme switch
├── i18n.js                  Translation and language switch
├── favicon.svg              Logo and site icon
├── favicon.png              Icon for browsers
├── apple-touch-icon.png     Icon for Apple devices
├── AGENTS.md                Rules for coding agents
├── docs/                    Documentation and screenshots
└── tests/                   Browser tests
```

## Run it locally

Start any static HTTP server in the repository root:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. The app and its tests must share one origin. Another address or port has its own storage.

After you change markup, CSS, or JavaScript, raise the `?v=` numbers in `index.html`. They make browsers load the new files instead of cached ones.

GitHub Pages publishes the `main` branch to <https://alek-sun.github.io/knittern/>, so every push to `main` goes live.

## State and storage

The `state` object in `app.js` holds the measurements, settings, palette, and the `cells` grid. Each cell is an index into a palette of four to sixteen colors.

| `localStorage` key | Contents |
| --- | --- |
| `petelka-project-v1` | The open project |
| `knittern-projects` | Saved projects, identified by name |
| `knittern-drafts` | Saved drawings |
| `knittern-theme` | Color scheme |
| `knittern-language` | Language |

**Loading.** `drawingValid()` checks the grid, cell indexes, and colors; a damaged drawing starts a new project. `projectFrom()` checks every other field by type and by the limits in `index.html`. It resets only the wrong values and fills in the fields that older projects lack. An open project with untouched starting colors from an earlier version gets the current ones, and colors added by hand stay.

**Undo.** There are no confirmations: an action runs at once, and `showToast()` offers to take it back. A history entry is either a drawing from `rememberPattern()` or a set of `state` fields from `rememberValues()`. The history holds 50 entries and lives until the page is reloaded.

**Tools.** `tools` in `app.js` lists the drawing tools. `useTool()` runs the chosen one, and `paintCells()` is the only place that changes cells. A line or a rectangle is only shown on the grid until the pointer is released.

**Patterns.** `patternGroups` in `patterns.js` lists the ready patterns by tab, and `generatePattern()` draws them for any size. It never stretches a drawing:

- `motifs` are single pictures in two or three sizes. The largest one that fits with a plain line on every side is centered, so the copies never touch. It is repeated or doubled when there is room.
- `tiles` are bands and allover patterns. Extra stitches go only into the columns and rows listed for the tile.
- `shapes` are formulas. A long repeat is split into equal parts first, so the shapes keep their proportions.

`randomPattern()` has a set of rules for every tab. It builds bands, snowflakes, and folded shapes that close at the edges, and takes yarn colors that stand out from the background. Editing a cell by hand clears `patternPreset`, and from then on the grid is only extended or cropped.

## Interface

**Messages.** The explanation of a field is the `.hint` inside its `<label>`, so screen readers get it too. `updateMessages()` shows it at the bottom of the panel, or the error if there is one. Lists and messages have a fixed height, so changing a value never moves the fields.

**Color schemes.** They are at the top of `style.css`, and each defines the same variables. To add one, define its variables and add an option to `#themeMenu`; the themes test checks the contrast. `theme.js` loads before the styles, so the page does not flash in another scheme.

**Frames.** Corners are square. `--edge` outlines panels and `--line` outlines controls; both are mixed from the ink and panel colors, so a new scheme gets them for free. The header shows the save status only when something went wrong.

**Type.** The interface is monospaced, like a typed knitting chart. Nothing is downloaded: it is PT Mono on macOS and Consolas on Windows, then Courier New. All of them have Cyrillic. The letters are wide, so check both languages when you add a text.

**Related values.** Hovering or focusing a field tints the values it depends on (`--mark`) and the results it changes (`--result`). There are no frames: the current field has an underline, and a recalculated value fades from the same tint.

**Motion.** Colors fade, while anything that moves uses the `--spring` curve. The hat follows the slider on a simulated spring. All of it is off when the system asks for reduced motion.

**Languages.** English is the source language: it is written in `index.html` and in `t('…')` calls, and `i18n.js` stores the Russian text under the same English one. Plural forms are in `COUNTED`. The language comes from `?lang=`, then from storage, and is English otherwise.

## Calculations

Gauge is given per **10 cm**. A stitch count entered by hand takes priority over the calculated one.

```text
gauge = swatch gauge × (swatch needles / hat needles) ^ k
stitches = round(head size × (1 − stretch / 100) × stitch gauge / 10)
rows = round(height in cm × row gauge / 10)
height in cm = rows × 10 / row gauge
```

### Needle adjustment

`needleEffect` sets `k` to 0.6 for stitches and 0.7 for rows. There is no adjustment when the sizes match or one is missing. The values are an estimate from two published series, each with one yarn knitted on several needles:

- [Knitty](https://knitty.com/ISSUEsummer05/FEATsum05TBP.html): 2.75–6 mm, `k` ≈ 0.43 for stitches and 0.70 for rows
- [Elizabeth Smith Knits](https://elizabethsmithknits.com/2022/02/25/one-yarn-three-gauges/): US 6–10, `k` ≈ 0.82 for stitches, rows not given

### Repeats

The suggestions are divisors of the stitch count from **2 to 32**, and divisors of the pattern rows from **2 to 24**. `renderStitchSuggestions()` offers the nearest stitch counts that are multiples of the repeat width.

With a brim, the rows left for the pattern are `round(rows × (1 − brim height / hat height))`. For example, a hat of 20 cm and 60 rows with a 5 cm brim leaves about 45 rows, so a 9-row repeat fits five times.

## The yarn list

`yarns.js` holds needles and gauge as printed on shop and maker pages, with the source named in a comment. Add a yarn only if the page shows the needle size, the stitches, and the rows. Fewer rows than stitches usually means the numbers are swapped: find a second source.

There is no live search. The Ravelry API needs a key, and a static site cannot keep one secret.

## Preview

`renderPreview()` draws the hat as SVG. It spreads the stitches over the visible half of the circumference, starts the pattern above the brim, and narrows it toward the crown. It does not calculate real decreases. In windows narrower than 1150 px, a small copy of the hat appears next to the grid.

`patternOffset`, `repeatHeight`, and `repeatWidth` place the pattern. An empty number of copies fills the hat to the edge.

With `fill` on, the chosen copies decide the size of the repeat: `fitToCopies()` divides the stitches and rows by them, and a side left empty keeps the proportions. A ready pattern is drawn again for the new size, and `stretchCells()` resizes your own drawing. Every fit starts from the drawing as it was before the first one, so repeated changes do not wear it out.

The part with decreases takes `ceil(crownHeight × row gauge / 10)` rows. With `crown` set to `no`, the pattern goes to the top and a notch shows where they begin. With `yes`, `crownRows()` keeps these rows plain. Only whole copies are drawn below them, and `neededHeight()` finds the lowest hat that holds the chosen copies.

When stitches or rows are unknown, the preview assumes 96 stitches or 60 rows and says so.

## Tests

Each test is a page that runs the real app in a frame. Start the local server and open one, for example <http://127.0.0.1:8000/tests/height.html>. It shows `PASS`, or `FAIL` with the reason.

> [!WARNING]
> Some tests clear `localStorage`. Use a separate browser profile, or you may lose your own projects.

| Test | What it checks |
| --- | --- |
| [`height`](../tests/height.html) | Conversion between centimeters and rows |
| [`fill-copies`](../tests/fill-copies.html) | Copies that resize the drawing to fill the hat |
| [`height-repeats`](../tests/height-repeats.html) | Height suggestions, brim, and remainders |
| [`patterns`](../tests/patterns.html) | Every ready pattern at every width, random patterns, and the pattern cards |
| [`pattern-editor`](../tests/pattern-editor.html) | Ready patterns, resizing, undo, and old projects |
| [`drawing-tools`](../tests/drawing-tools.html) | Pencil, eraser, fill, line, rectangle, and color picker |
| [`editor-input`](../tests/editor-input.html) | Keyboard control, color names, field errors, and save status |
| [`pattern-placement`](../tests/pattern-placement.html) | Offset, copies, rotation, and saving |
| [`parameter-relations`](../tests/parameter-relations.html) | Highlights and formulas |
| [`needles-yarn`](../tests/needles-yarn.html) | Needle adjustment, yarn search, and entries in `yarns.js` |
| [`saved-project`](../tests/saved-project.html) | Loading valid, old, and damaged projects |
| [`projects`](../tests/projects.html) | The project list |
| [`drafts-colors`](../tests/drafts-colors.html) | Drafts, yarn colors, and undo |
| [`language`](../tests/language.html) | English by default, switching, missing translations, and cut-off texts |
| [`themes`](../tests/themes.html) | Color schemes: choice, saving, and contrast |
| [`layout-stability`](../tests/layout-stability.html) | That fields stay in place when values change |
| [`settings-panel`](../tests/settings-panel.html) | That the panel fits a 1440 × 900 window |
| [`preview-brim`](../tests/preview-brim.html) | Brim scale and narrowing toward the crown |
| [`rotation-listener`](../tests/rotation-listener.html) | Number of redraws while turning |

The `language` test starts in English. The others open the app with `?lang=ru` and compare Russian texts.
