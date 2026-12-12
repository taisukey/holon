[English](README.md) · [日本語](README.ja.md)

<p align="center"><img src="logo-proto/E3_wordmark.svg" width="320" alt="holon — every part is a whole"></p>

# holon

A tiny sunburst where every part can become the whole — for reviewing
a bill of materials (BOM), or any tree of parts, and drilling into
what it is made of.

**holon's seat in the family: drill in.** It answers "what is this
part made of, measured against itself?" by re-centering on the part
you click. For the whole composition in one static picture, that is
[ohgi](https://github.com/taisukey/ohgi)'s seat.

**Bill of materials visualization, dependency-free and in a single file** — a sunburst library for exploring a BOM: click any part to make it the whole.

Pass it one tree. Click a part, and that part moves to the centre and
becomes the whole — every share is re-measured against it. Click the
centre to step back out.

- **One file, 11.4 KB gzipped** (`holon.js`, 39.4 KB raw; zlib,
  KB = 1,024 bytes) — plain script tag, no build step, no framework.
  An optional second file, `holon.ja.js`, adds Japanese UI strings.
- **Runs on old browsers** — ES5 syntax throughout, no transpiling.
- **Bring your data as it is** — a nested tree, parent–child rows
  (the shape of a BOM), or CSV text.
- **Marks and a decision list** — flag / decide / reject parts on the
  chart, export the list as CSV or JSON.
- **Zero dependencies** — nothing else arrives with it.

> Concept: a *holon* (Arthur Koestler, 1967) is a thing that is at
> once a part and a whole. The chart opens out like a suehiro — a
> folding fan, wide at the tip.

<p align="center"><img src="screenshot.png" width="640" alt="holon showing an engine BOM; the piston is focused and its photo fills the centre"></p>

## Install

```sh
npm install @taisukey/holon
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/holon@0.6.1/holon.js"></script>
```

```js
var holon = require("@taisukey/holon");   // CommonJS
import holon from "@taisukey/holon";      // ESM (default interop)
```

Or copy `holon.js` into your project — it is one file, MIT licensed.

## Use

```html
<script src="holon.js"></script>
<div id="stage"></div>
<script>
  var h = holon.mount(document.getElementById("stage"), {
    name: "Engine ASSY",
    children: [
      { name: "Cylinder", children: [
        { name: "Piston", value: 1 },
        { name: "Rings", value: 2 }
      ]},
      { name: "Crankshaft", value: 3 }
    ]
  });
</script>
```

- Only leaf `value`s carry weight. An inner arc's size is the sum of
  the leaves under it.
- Clicking an arc focuses it. Clicking the centre steps one level
  out. Breadcrumbs above the chart show the chain of wholes. The
  panel lists each part with its share of the current whole; the
  headline shows the selected part with two numbers: its share of
  the current whole, and its share of the original root.
- The panel also states a Pareto summary when a few branches carry
  the whole: the smallest set of top branches covering about 80%,
  with the actual cumulative share.
- The focus path lives in the URL hash (`#f=...`), so a view can be
  shared as a link, and the browser's back/forward buttons walk the
  focus history. Set `hash: false` to turn this off.
- Pass a previous revision as `diff` and the chart shows what
  changed: added parts outlined in the accent colour, removed parts
  kept as dashed ghosts, changed parts with before/after shares in
  the panel — the BOM revision check, in one view.
- Pass `marks: {}` to switch on marking; each part in the panel gets
  a chip that cycles flag / decided / rejected, and the decision
  list exports from the buttons below the panel.
- Keyboard: arcs and the centre are focusable and activate with
  Enter or Space. See [ACCESSIBILITY.md](ACCESSIBILITY.md).

With React (a skin lives outside the core; this is all it takes):

```jsx
function BomView({ tree }) {
  const ref = useRef(null);
  useEffect(() => {
    const h = holon.mount(ref.current, tree, {});
    return () => h.destroy();
  }, [tree]);
  return <div ref={ref} />;
}
```

All-in-one charting libraries render a sunburst as one chart type
among many, from data you prepare.
holon is only this one chart, and it brings the work around it:
BOM-shaped import, revision diff, marks and a decision list, in one
file with zero dependencies.

It also speaks the keifu grammar directly: `Holon.fromKeifu(data)` takes `{ nodes, edges }` exactly as keifu, keifu-tui and keifu-mcp speak it.

## Importing data

Real data rarely arrives as a nested tree, so holon builds the tree
for you. Mounting never mutates your input — holon works on an
internal copy (fields you add survive, except keys starting with
`_`, which are holon's own).

Parent–child rows — the shape of a BOM or a parts list:

```js
var tree = holon.fromRows([
  { id: "eng", parent: "",    name: "Engine ASSY" },
  { id: "cyl", parent: "eng", name: "Cylinder" },
  { id: "pis", parent: "cyl", name: "Piston", value: 1 },
  { id: "rng", parent: "cyl", name: "Rings",  value: 2 }
]);
holon.mount(el, tree);
```

CSV text with the same columns:

```js
holon.mount(el, holon.fromCSV(csvText));
```

The CSV format, exactly:

- Columns are `id, parent, name, value, img, href, note`. A header
  row is optional: the first row counts as a header when at least
  two of its cells match a known column name. Header names are
  matched loosely (case, spaces, `_` and `-` ignored), and each
  column accepts aliases — id: `id`/`code`; parent:
  `parent`/`parent_id`; name: `name`/`label`/`title`; value:
  `value`/`qty`/`quantity`/`count`/`weight`; img:
  `img`/`image`/`photo`/`picture`; href: `href`/`url`/`link`; note:
  `note`/`notes`/`memo`. Without a header, columns are positional
  in the order above.
- A UTF-8 byte order mark is stripped; quoted cells and CRLF are
  handled; blank lines are skipped.
- What cannot be used is reported, not dropped: a duplicate id, a
  parent cycle (including a row that is its own parent), a header
  with no id column, and a leaf value that is negative or not a
  number all throw an error.

## Photos

A node may carry `img` (an image URL or path), `href` (its own page)
and `note` (a short memo) — as object fields, as row fields, or as
extra CSV columns. With them:

- the focused part's photo fills the centre, ringed in the accent
  colour;
- the panel lists a thumbnail per part, and shows the selected
  part's note and page link;
- a thumbnail is a button: it opens a quick view — the photo framed
  whole, the part's share of the root, the note, and an "Open part
  page" button when `href` is set. Escape closes it, and focus
  returns to the thumbnail.

Only `http:`, `https:` and relative links are followed; an `href`
with any other scheme is ignored. A photo that fails to load is
hidden rather than shown broken.

`demo-photo.html` shows this with `sample-bom.csv` and photos from
Wikimedia Commons (credits in `demo-img/CREDITS.md`, and on the page
itself). `playground.html` switches between the engine BOM and a
bicycle sample, and downloads the current dataset as CSV or JSON.

## API

| Member | What it does |
|---|---|
| `holon.mount(el, data, opts)` | Renders into `el` and returns a handle |
| `handle.focus(id)` | Makes that node the whole |
| `handle.up()` | Steps one level out |
| `handle.reset()` | Returns to the root |
| `handle.select(id)` | Selects a node in the detail panel |
| `handle.getFocus()` | The currently focused node |
| `handle.setData(data)` | Replaces the tree |
| `handle.exportSVG()` | Returns the current view as an SVG string |
| `handle.destroy()` | Removes the chart |
| `holon.fromRows(rows)` | Builds a tree from parent–child rows |
| `holon.fromCSV(text)` | Builds a tree from CSV text |
| `holon.diffTrees(a, b)` | Compares two trees; returns a merged tree and a summary |
| `holon.decisionList(tree, marks)` | The marked nodes as rows (key, name, path, mark, share) |
| `holon.marksToCSV(rows)` | Those rows as CSV text |
| `holon.jaStrings` | Japanese UI strings (load `holon.ja.js` after `holon.js`) |
| `holon.version` | The library version |

Options for `mount`:

| Option | Default | What it does |
|---|---|---|
| `size` | 560 | Chart size in px |
| `palette` | 12 colours | Branch colours, used as signs |
| `colors` | accent / grey | Diff colours for added / removed parts |
| `strings` | English | UI labels (pass `holon.jaStrings` for Japanese) |
| `hash` | true | Keep the focus path in the URL hash |
| `marks` | off | A marks object switches marking on; it is updated in place |
| `onMark(key, mark)` | — | Called when a part's mark changes |
| `onFocus(id, node)` | — | Called when the focus changes |
| `onSelect(id, node)` | — | Called when the panel selection changes |
| `diff` | — | A previous tree; mounts the new tree with the diff shown |

Callbacks receive holon's internal copy of a node, not your object.

## Non-Features

To stay small and focused, holon will not add:

- **No finished deliverables.** No reports or order documents are
  generated. The output stops at what your own tools continue from:
  views, and exports as CSV, JSON and SVG.
- **No framework wrappers in the core.** holon is one plain
  JavaScript file. React/Vue/etc. skins, if any, live outside the
  core.
- **No data fetching, no server, no tracking.** You pass data in;
  nothing is sent anywhere.
- **No silent data loss.** Input the library cannot use is reported
  (an error is thrown), never quietly dropped or rewritten.
- **No new option without removing an existing one.** The option
  count is part of the public contract.
- **No multi-parent graphs.** Single-parent trees only. A relation
  with several parents is [keifu](https://github.com/taisukey/keifu)'s
  job.
- **No overview-first layout.** holon shows one whole at a time.
  For a one-glance composition fan, see
  [ohgi](https://github.com/taisukey/ohgi).

## Measured, not promised

Measured 2026-12-09 with holon 0.6.1, in headless Chromium 156 on
the maintainer's Linux machine, median of 3 runs
(`tests/bench3.py`):

| Tree | Nodes | Arcs drawn at the root | Mount | Focus |
|---|---|---|---|---|
| Catalogue 32 × 32 | 1,025 | 32 | 15.8 ms | 1.7 ms |
| Catalogue 100 × 100 | 10,101 | 100 | 19.9 ms | 2.4 ms |
| Fan 10 × 10 × 10 × 10 | 11,111 | 1,110 | 29.9 ms | 14.4 ms |
| Balanced 8⁵ | 37,449 | 584 | 57.8 ms | 8.4 ms |

Every descendant of the current whole is laid out, but at most five
rings are drawn around it, and arcs thinner than a pixel are not
drawn — they stay in the detail panel's list, and focusing brings
them back. That is why the wide catalogues draw few arcs: their
leaves are sub-pixel at the root, and the panel carries them.

## Tests

The test suite is maintainer-run (Node for the pure functions, and
Python + Playwright for the browser checks):

```
node tests/check_import.mjs
node tests/check_diff.mjs
node tests/check_marks.mjs
python3 tests/check_demo.py        # and the other tests/check_*.py
```

## Logo

<p>
<img src="logo-proto/A3_primary.svg" width="120" alt="holon mark">
<img src="logo-proto/D3_appicon.svg" width="120" alt="holon app icon">
<img src="logo-proto/E3_wordmark.svg" width="260" alt="holon wordmark">
</p>

The mark: a sunburst whose centre holds a complete small sunburst —
the part that became the whole — in the accent colour (#e8481f).
In the library the accent is a sign, reserved for three things: the
ring around a focused part's photo, the outline of a newly added
part in a diff, and the flag mark. The production set (primary,
mono, reversed, app icon, favicon, wordmark) lives in
`logo-proto/`, with its notes in `logo-proto/README.md`.

## The family

One grammar, a renderer for each role:

- [keifu](https://github.com/taisukey/keifu) — 2D in the browser, to read
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D, to look at
- [keifu-tui](https://github.com/taisukey/keifu-tui) — the terminal, to check from a shell
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — MCP, for agents to ask the lineage
- [ohgi](https://github.com/taisukey/ohgi) — sunburst / icicle views of the same trees
- holon — tree exploration where every part can become the whole (this repo)

Not an all-in-one charting library — a craftsman's toolbox. Each tool
does one job, shares the same steel (the grammar), and adding a tool
never makes the others heavier.

## License

MIT. See [LICENSE](LICENSE). Contributions are welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md).

The sample photos in `demo-img/` are not MIT: each is CC0, public
domain, CC BY or CC BY-SA, as listed in `demo-img/CREDITS.md`.
