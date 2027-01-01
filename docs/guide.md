# User guide

[← Back to the README](../README.md)

Knittern has three areas: measurements on the left, the pattern editor in the middle, and a preview of the hat on the right.

- [Enter gauge and measurements](#enter-gauge-and-measurements)
- [Set the brim and the repeat](#set-the-brim-and-the-repeat)
- [Draw the pattern](#draw-the-pattern)
- [Check the preview](#check-the-preview)
- [Save your work](#save-your-work)
- [Change the language and colors](#change-the-language-and-colors)

![The Knittern workspace](assets/workspace.png)

## Enter gauge and measurements

Knit a swatch, wash it, and measure it. Enter the **stitches** and **rows per 10 cm**, then the **head size** and **stretch**. Knittern calculates the stitches around the hat.

A new project starts with sample values: 22 stitches and 30 rows per 10 cm, a 56 cm head, and a hat 20 cm high.

### Yarn

Type a brand or a name into **Yarn**, for example `drops air`, and choose a line with the mouse or with the arrow keys and `Enter`. Knittern fills in the needles and the gauge from the label. If the label gives a range of needles, it takes the middle.

![Yarn search](assets/yarn-search.png)

Treat the label as a starting point: knit a swatch and correct the numbers. If your yarn is not among the 171 in the list, type its name anyway: it is saved with the project. Then enter the gauge and needles yourself.

### Needles

Thinner needles make a denser fabric, so there are two sizes: the needles of your **swatch** and the needles for the **hat**. While they match, Knittern uses your gauge as it is. When they differ, it adjusts the gauge roughly.

For example, 22 stitches and 30 rows on 4 mm needles become about 23.8 stitches and 32.9 rows on 3.5 mm. Yarns and hands vary, so knit a new swatch when the size matters.

### Height

Set the height in centimeters or in rows. The other value follows from the gauge.

### What the highlights mean

Point at a field or select it:

- an **underline** marks the field itself
- a **light fill** marks values used in the calculation
- a **dark fill** marks values that are recalculated

The formula with your numbers appears at the bottom of the panel. Point at a result to see which fields it depends on.

<img src="assets/measurements.png" width="336" alt="The head size field is selected, the fields it is calculated with are light, and the results are dark">

If a value is wrong, its field turns red. The top of the panel names the field, and the bottom says how to fix it.

### More options

**More options** holds the values you need less often:

| Field | What it does |
| --- | --- |
| Crown height | The height of the top part with decreases |
| Offset from below | Adds plain rows above the brim or the lower edge |
| Stitches by hand | Replaces the calculated stitch count |
| Style, fibers, skein | Notes saved with the project; they do not affect the calculation |

## Set the brim and the repeat

Choose whether the hat has a **brim**, and set its visible height. The preview draws it to scale. The extra length you knit for the fold is not added to the rows.

A **repeat** is the part of the pattern that repeats. Below its size you see values that fit without a remainder:

- **Widths that fit around** divide the stitches around the hat.
- **Heights that fit upward** divide the rows available for the pattern.
- **Or change the hat stitch count** offers the nearest counts that hold whole repeats, such as `112 st — 7 repeats`.

**Copies** sets how many times the pattern repeats around and upward. Leave a field empty to use as many as fit.

With **fill the hat** on, the drawing grows or shrinks so that these copies take the whole hat. If you set only one of the two fields, the other side follows in proportion. Stitches that cannot be shared equally stay plain, and **Or change the hat stitch count** offers a count without them. Turn the switch off to keep the size of the drawing and leave the rest of the hat plain.

Click a value to use it. A chosen stitch count is set by hand; **Use head size** at the top of the panel brings the calculation back, and so does changing the head size or stretch.

The notice above the grid sums it up. Green means the pattern fits exactly. Orange tells you how many stitches or rows are left over and what will happen there.

## Keep the pattern below the decreases

Next to **Decreases** under the preview, choose how the pattern ends:

- **Without**: the pattern goes to the top of the hat. A small notch on the side shows where the decreases begin.
- **With**: only whole copies are placed below the decreases, and everything above them stays plain.

**Before decreases** shows how many rows and centimeters to knit above the brim before you start them. Set the height of the part with decreases in **More options**, **Crown height**. It is 6 cm at first.

If you ask for more **Copies** than fit, the notice tells you the hat height they need.

Knittern does not tell you how to decrease: take the decrease rounds from your hat pattern.

## Draw the pattern

One cell is one stitch. A repeat can be 2–32 stitches wide and 2–24 rows high.

![The pattern editor](assets/editor.png)

1. Pick a yarn color with the mouse or with keys `1`–`9`.
2. Choose a tool next to the grid and draw, or start from a ready pattern. They are sorted into **Nordic**, **Geometric**, **Simple**, and **Pictures**.
3. Change the repeat size if you need to. A ready pattern is redrawn for the new size. Once you edit it, it counts as your own drawing: a smaller grid then crops it.

### Drawing tools

| Tool | Key | What it does |
| --- | --- | --- |
| Pencil | `B` | Paints the cells you click or drag across |
| Eraser | `E` | Returns the cells to the background, color 1 |
| Fill | `G` | Paints all the touching cells of one color |
| Line | `L` | Draws a straight line from press to release |
| Rectangle | `R` | Draws an outline from corner to corner; **Fill** paints the inside |
| Pick a color | `I` | Takes the color of a cell and goes back to the previous tool |

Every stroke, fill, and shape is one step for **Undo**. From the keyboard, a line or a rectangle takes two presses of `Space`: one at the start and one at the end. `Esc` drops a shape that is not finished.

### Random pattern

Open the tab with the style you like and press **Random**, the first card. Every click draws a new pattern in this style for your repeat size and yarn colors. **Undo** brings the previous one back.

### Yarn colors

A new project starts with twelve yarn colors: cream, black, gray, and camel next to red, terracotta, mustard, green, teal, light blue, navy, and purple. The pencil next to the colors opens 56 ready yarn shades and sliders for any other one, and deletes the selected color; the cells of a deleted color take the background color. **+** adds another color. A project has from four to sixteen, and the first nine have number keys.

### Drafts

**Save draft** puts the drawing and its colors into **Drafts**, the last tab above the grid. Click a draft to bring it back, or **×** to delete it. A new project does not remove your drafts.

### Undo

Knittern never asks “Are you sure?”. When an action replaces something, a message appears at the bottom with an **Undo** button. The button in the editor and `Ctrl+Z` / `⌘Z` also step back through strokes, patterns, sizes, yarn, and projects. The history lasts until you reload the page.

### Keyboard

| Keys | Action |
| --- | --- |
| `1`–`9` | Pick a yarn color |
| `Tab` | Move to the grid |
| Arrow keys, `Home`, `End` | Move between cells |
| `Space` | Use the tool on the cell |
| `B`, `E`, `G`, `L`, `R`, `I` | Pick a drawing tool |
| `Ctrl+Z` / `⌘Z` | Undo |

While the cursor is in a number or text field, these keys work on the field instead.

## Check the preview

Move **Turn the hat** to see the other side. With a brim, the pattern starts above it, and it narrows toward the crown.

Repeats start at the seam. If they do not fit, a message appears and the preview shows only the part that does.

The preview is a **rough scheme**. The shape, the fit, and the exact place of the pattern may differ on a real hat, and the decreases themselves are not calculated.

## Save your work

Knittern saves the open project in your browser as you go.

To keep several hats, open **Projects**, type a name, and press **Save**. The list stores the measurements, yarn, colors, and drawing.

<img src="assets/projects.png" width="427" alt="The list of saved projects">

- Saving under the same name updates the project. Later edits reach the list only when you save again.
- Click a project to open it, or **×** to delete it. You can undo both.
- **New project** starts from the sample values at once. **Undo** brings the previous project back.

Another browser, device, or address has its own storage. Clearing site data deletes your projects.

## Change the language and colors

Open **Settings** to switch between English and Russian, or to choose a color scheme: Navy or Burgundy, each for day or night. Both choices stay in your browser and do not affect your yarn colors.

A link with `?lang=ru` or `?lang=en` opens the app in that language.
