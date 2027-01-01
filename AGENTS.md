# Rules for coding agents

Knittern is a static HTML, CSS, and JavaScript app for designing knitted hats. There is no build and there are no dependencies; keep it that way.

Read [docs/development.md](docs/development.md) before changing code. It covers the files, state, calculations, and tests.

## Workflow

- Change only what was asked for.
- Raise the `?v=` number in `index.html` for every changed CSS, JavaScript, or icon file.
- Run the tests before every commit, and report a failure as it is.
- When you work for the repository owner, commit and push to `main` after each finished change without asking. Every push goes live on GitHub Pages. Ask before a force push, a rebase, or deleting anything you did not create.
- Everyone else opens a pull request, as described in [CONTRIBUTING.md](CONTRIBUTING.md).
- Write code, comments, commit messages, and docs in English. A commit description has at most two sentences. Keep comments to one line, and only where the code cannot explain the reason.
- The repository is public: no personal data, keys, or local paths.

## Interface

- Desktop only, including windows about 1024 px wide. Do not spend time on phone layouts or touch.
- Never ask for confirmation. Do the action, say what was done in a toast, and offer to undo it.
- Nothing may jump when a value changes: lists and messages have a fixed height.
- Corners are square. Frames are thin and quiet: use `--edge` for panels and `--line` for controls.
- Colors are classic and neutral, never bright, pale, or dirty. No pink and no yellow highlights. Use the scheme variables, and keep text contrast at 4.5:1 and control contrast at 3:1.
- Type is monospaced: keep the stack from `style.css` and do not load web fonts.
- Highlights are soft fills that fade, never frames or flashing outlines.
- Motion is smooth and springy, and off when the system asks for reduced motion.
- Keep texts short. Remove explanations that do not help with the current step.
- English is the default language. Every new text needs a Russian translation in `i18n.js`.

## Common changes

**A yarn.** Add a line to `yarns.js` only when a shop, maker, or label page shows the needles, the stitches, **and** the rows. Never estimate a missing value. Name the source in the comment above the brand.

**A ready pattern.** Everything except the translation is in `patterns.js`: add the name to a group in `patternGroups` and the drawing to `motifs`, `tiles`, or `shapes`. Draw a motif in two or three sizes instead of letting it shrink, and one of them no larger than 14 × 10: every motif needs a plain line on each side at 16 × 12, or its copies touch. It must work for repeats from 2 × 2 to 32 × 24: look at it at 16 × 12, at odd widths, and at small sizes.

Then update the numbers of yarns and patterns in `README.md`, `docs/guide.md`, and the tests.

**Screenshots.** The ones in `docs/assets/` show the English interface. Retake them when the visible interface changes.

## Run the tests

Run this from the repository root. Each page gets its own browser profile, because some tests clear `localStorage`.

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT=$(mktemp -d)
# The default queue of five connections drops pages when all the tests start together.
python3 -c "import http.server as h; h.ThreadingHTTPServer.request_queue_size = 128; h.test(h.SimpleHTTPRequestHandler, h.ThreadingHTTPServer, port=8123, bind='127.0.0.1')" >/dev/null 2>&1 & SERVER=$!
sleep 1
PAGES=()
for page in tests/*.html; do
  name=$(basename "$page" .html)
  "$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$OUT/$name" --window-size=1400,900 \
    --virtual-time-budget=20000 --dump-dom "http://127.0.0.1:8123/$page" >"$OUT/$name.html" 2>/dev/null & PAGES+=($!)
done
for i in $(seq 60); do [ "$(grep -l '</html>' "$OUT"/*.html | wc -l)" -eq "${#PAGES[@]}" ] && break; sleep 1; done
kill "${PAGES[@]}" "$SERVER" 2>/dev/null
for file in "$OUT"/*.html; do echo "$(basename "$file" .html): $(grep -o '<pre id="result">[^<]*' "$file" | cut -d'>' -f2)"; done
```

Every line must say `PASS`. An empty result means the page did not finish: run it again on its own before you blame the code. On Linux, set `CHROME` to your Chrome or Chromium.
