[English](README.md) · [日本語](README.ja.md)

<p align="center"><img src="logo-proto/E3_wordmark.svg" width="320" alt="holon — every part is a whole"></p>

# holon

A tiny sunburst where every part can become the whole.

Pass it one tree. Click a part, and that part moves to the centre and
becomes the whole — every share is re-measured against it. Click the
centre to step back out.

- **One file, 11.0 KB gzip** (`holon.js`, 37.4 KB raw) — plain
  script tag, no build step, no framework
- **Runs on old browsers** — plain ES5-style code
- **Zero dependencies** — nothing else arrives with it
- **Data in, as it is** — nested tree, parent–child rows (BOM shape), or CSV
- **Marks and a decision list** — flag / decide / reject parts on the chart, export the list as CSV or JSON

> Concept: holon — a thing that is at once a part and a whole,
> opening out like a suehiro fan.

Status: in development, not yet published. "holon" is a working name.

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
- Clicking an arc focuses it. Clicking the centre steps one level out.
  Breadcrumbs above the chart show the chain of wholes. The panel
  below lists each part with its share of the current whole, and its
  headline gives the shown part two numbers: its share of the current
  whole, and its share of the original root.
- The panel also states a Pareto summary when a few branches carry
  the whole: the smallest set of top branches covering about 80%,
  with the actual cumulative share.
- The focus path lives in the URL hash (`#f=...`), so a view can be
  shared as a link, and the browser's back/forward buttons walk the
  focus history. Set `hash: false` to turn this off.
- Pass a previous revision as `diff` and the chart shows what
  changed: added parts outlined in the accent colour, removed
  parts kept as dashed ghosts, changed parts with before/after
  shares in the panel — the BOM revision check, in one view.
- Keyboard: arcs and the centre are focusable and activate with
  Enter or Space. See [ACCESSIBILITY.md](ACCESSIBILITY.md).

## Importing data

Real data rarely arrives as a nested tree, so holon builds the tree
for you.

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

CSV text with the same columns (`id,parent,name,value`; header optional):

```js
holon.mount(el, holon.fromCSV(csvText));
```

## Photos

A node may carry `img` (an image URL or path), `href` (its own page)
and `note` (a short memo) — as object fields, as row fields, or as
extra CSV columns (`img,href,note` after `value`). With them:

- the focused part's photo fills the centre, ringed in vermilion;
- the panel lists a thumbnail per part;
- clicking a thumbnail opens a quick view: the photo framed whole,
  its share of the root, the note, and an "Open part page" button
  when `href` is set.

`demo-photo.html` shows this with `sample-bom.csv` and photos from
Wikimedia Commons (credits in `demo-img/CREDITS.md`). `playground.html`
switches between the engine BOM and a bicycle sample, and downloads
the current dataset as CSV or JSON.

## API

| Member | What it does |
|---|---|
| `holon.mount(el, data, opts)` | Renders into `el` and returns a handle |
| `handle.focus(id)` | Makes that node the whole |
| `handle.up()` | Steps one level out |
| `handle.reset()` | Returns to the root |
| `handle.select(id)` | Selects a node in the detail panel |
| `handle.setData(data)` | Replaces the tree |
| `handle.exportSVG()` | Returns the current view as an SVG string |
| `handle.destroy()` | Removes the chart |
| `holon.fromRows(rows)` | Builds a tree from parent–child rows |
| `holon.fromCSV(text)` | Builds a tree from CSV text |
| `holon.diffTrees(a, b)` | Compares two trees; returns a merged tree and a summary |
| `holon.decisionList(tree, marks)` | The marked nodes as rows (key, name, path, mark, share) |
| `holon.marksToCSV(rows)` | Those rows as CSV text |
| option `diff: a` | Mounts b with a as the previous revision |

Options: `size` (default 560), `palette` (branch colours, used as
signs), `strings` (UI labels; English by default — load `holon.ja.js` after `holon.js` and pass `holon.jaStrings` for Japanese), `hash` (default true). It also loads as a CommonJS module (`require("holon")`).

## Non-Features

In order to stay small and focused, the following will not be added:

- **No finished deliverables.** No reports, orders or documents are generated. The library ends at handing over: views, diffs, marks and decision lists that your own tools continue from.
- **No framework wrappers in the core.** holon is one plain JavaScript file. React/Vue/etc. skins, if any, live outside the core.
- **No data fetching, no server, no tracking.** You pass data in; nothing is sent anywhere.
- **No silent data loss.** Input the library cannot use is reported (an error is thrown), never quietly dropped or rewritten.
- **No new option without removing an existing one.** The option count is part of the signboard.
- **No multi-parent graphs.** Single-parent trees only. A relation with several parents is keifu's seat.
- **No composition at a glance.** Spreading the shares out as a fan to read at a glance is ohgi's seat. holon does one thing: examining a part as a whole.

## Measured, not promised

From the keifu series measurement board (2026-12-06, Chromium,
median of 3):

| Nodes | Mount | Focus |
|---|---|---|
| 1,025 | 11.4 ms | 1.7 ms |
| 10,101 | 17.2 ms | 2.1 ms |

(Re-measured 2026-12-07 with v0.5.3.) Every descendant of the
current whole is laid out, but at most five rings are drawn around
it, and arcs thinner than a pixel are not drawn — they stay in the
detail panel's list, and focusing brings them back. In the tests
above the root view draws 803 of 1,024 arcs at 1,025 nodes and 100
of 10,100 at 10,101 nodes; a focused group draws 31 / 100.
Reproduce with `tests/bench.py`; check the size budget with the
series script in `series-bench/`.

## Tests

```
node tests/check_import.mjs                       # fromRows / fromCSV
~/workspace/card-proto/venv/bin/python tests/check_demo.py   # browser check
~/workspace/card-proto/venv/bin/python tests/check_phase2.py # hash + Pareto
```

## Logo

<p>
<img src="logo-proto/A3_primary.svg" width="120" alt="holon mark">
<img src="logo-proto/D3_appicon.svg" width="120" alt="holon app icon">
<img src="logo-proto/E3_wordmark.svg" width="260" alt="holon wordmark">
</p>

The mark is the A family: a sunburst whose centre holds a complete
small sunburst — the part that became the whole — in the accent
colour (#e8481f), used only for that sign. The set in `logo-proto/`
covers A3 primary / transparent / mono (print and engraving) /
reversed (dark surfaces), the D3 app icon, the F3 simplified
favicon for 16 px duty, and the E3 wordmark. The A family is the
main candidate (chosen 2026-12-06); the fan family is kept on hold.

## License

MIT. See [LICENSE](LICENSE). Contributions are welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md).
