[English](README.md) · [日本語](README.ja.md)

<p align="center"><img src="logo-proto/E3_wordmark.svg" width="320" alt="holon — every part is a whole"></p>

# holon

A tiny sunburst where every part can become the whole.

Pass it one tree. Click a part, and that part moves to the centre and
becomes the whole — every share is re-measured against it. Click the
centre to step back out.

- **One file, 9.6 KB gzip** (`holon.js`, 30.2 KB raw) — plain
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
  Breadcrumbs above the chart show the chain of wholes, and the panel
  below lists each part with two numbers: its share of the current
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
signs), `strings` (UI labels), `hash` (default true).

## Measured, not promised

From the keifu series measurement board (2026-12-06, Chromium,
median of 3):

| Nodes | Mount | Focus |
|---|---|---|
| 1,025 | 15.8 ms | 1.0 ms |
| 10,101 | 123.5 ms | 3.8 ms |

holon draws only the layers around the current whole, so the number
of arcs stays small (31 / 100 in the tests above) no matter how large
the tree is. Reproduce with `tests/bench.py`; check the size budget
with the series script in `series-bench/`.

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
