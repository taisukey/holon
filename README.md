[English](README.md) · [日本語](README.ja.md) <a href="https://deepwiki.com/taisukey/holon"><img src="https://devin.ai/assets/askdeepwiki.png" alt="Ask DeepWiki" height="20"></a>

<p align="center"><img src="logo-proto/E3_wordmark.svg" width="320" alt="holon — every part is a whole"></p>

# holon

**keifu family · view layer · stable — drill in**

A tiny sunburst where every part can become the whole — for reviewing
a bill of materials (BOM), or any tree of parts, and drilling into
what it is made of.

[Live photo demo](https://taisukey.github.io/holon/demo-photo.en.html) ·
[Playground](https://taisukey.github.io/holon/playground.en.html) ·
[Meeting sample](https://taisukey.github.io/holon/sample-meeting.en.html)

**holon's seat in the family: drill in.** It answers "what is this
part made of, measured against itself?" by re-centering on the part
you click. For the whole composition in one static picture, that is
[ohgi](https://github.com/taisukey/ohgi)'s seat.

Pass it one tree. Click a part, and that part moves to the centre and
becomes the whole — every share is re-measured against it. Click the
centre to step back out.

- **One file, 13.7 KB gzipped** (`holon.js`, 48.7 KB raw; zlib,
  KB = 1,024 bytes) — plain script tag, no build step, no framework.
  An optional second file, `holon.ja.js`, adds Japanese UI strings.
- **Runs on old browsers** — ES5 syntax throughout, no transpiling.
- **Bring your data as it is** — a nested tree, parent–child rows
  (the shape of a BOM), CSV text, or the keifu grammar
  (`{ nodes, edges }`).
- **Marks and a decision list** — flag / decide / reject parts on the
  chart, export the list as CSV or JSON.
- **Zero dependencies** — nothing else arrives with it.

> Concept: a *holon* (Arthur Koestler, 1967) is a thing that is at
> once a part and a whole. The chart opens out like a suehiro — a
> folding fan, wide at the tip.

<p align="center"><img src="screenshot.en.png" width="640" alt="holon showing an engine BOM; the piston is focused and its photo fills the centre"></p>

## Install

```sh
npm install @taisukey/holon
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/holon@0.8.1/holon.js"></script>
```

```js
var holon = require("@taisukey/holon");   // CommonJS
import holon from "@taisukey/holon";      // ESM (default interop)
```

Or copy `holon.js` into your project — it is one file, MIT licensed.
Handwritten TypeScript declarations ship as `holon.d.ts`.

**For coding agents:** a skill is included — `npx skills add taisukey/holon`
teaches your agent the rows/CSV/keifu inputs, shared-part occurrences, and
the non-features, so it writes holon data without guessing.
Agent-readable summary: [llms.txt](https://taisukey.github.io/holon/llms.txt) · [llms-full.txt](https://taisukey.github.io/holon/llms-full.txt)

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

It also speaks the keifu grammar directly: `holon.fromKeifu(data)`
takes `{ nodes, edges }` exactly as keifu, keifu-tui and keifu-mcp
speak it.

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

The exact CSV format — columns, aliases, errors — is in [docs/csv-format.md](docs/csv-format.md).

The keifu grammar — the same `{ nodes, edges }` that keifu,
keifu-tui and keifu-mcp speak:

```js
var tree = holon.fromKeifu({
  nodes: [
    { id: "eng", label: "Engine" },
    { id: "pst", label: "Piston" },
    { id: "crk", label: "Crankshaft" },
    { id: "clip", label: "Circlip" }
  ],
  edges: [
    { from: "eng", to: "pst" },
    { from: "eng", to: "crk" },
    { from: "pst", to: "clip", qty: 2 },
    { from: "crk", to: "clip", qty: 2 }
  ]
});
holon.mount(el, tree);
```

A shared part appears once under each parent — one *occurrence* per
use — and keeps its own `id` at every occurrence. A leaf's value is
the product of the `qty`s along its path (a missing `qty` counts as
1). Clicking an arc, a panel row or a thumbnail always chooses the
occurrence you clicked. From code, `focus("clip")` works only when
the id occurs once; name a shared occurrence by its path:
`focus(["eng", "pst", "clip"])`. `select` follows the same rule.
Marks belong to the logical part, so marking the circlip marks both
occurrences, and the decision list shows one row per occurrence —
the same `key`, told apart by `path`. When the focused part is used
in more than one place, the panel lists every place it appears;
clicking an entry jumps to that occurrence.

Bad grammar is reported, never dropped: a node without an id, a
duplicate node id, an edge to an unknown node, a duplicate edge, a
`qty` that is not a positive number, a cycle, or a component that
never reaches a root all throw an error naming the culprit.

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

The [live photo demo](https://taisukey.github.io/holon/demo-photo.en.html)
shows this with `sample-bom.en.csv` and credited photos
(credits in `demo-img/CREDITS.md`, and on the page itself). The
[playground](https://taisukey.github.io/holon/playground.en.html)
switches between sample datasets — engine BOM, bicycle, washing
machine, chair, IoT sensor — and downloads the current dataset as
CSV or JSON.

## API

| Member | What it does |
|---|---|
| `holon.mount(el, data, opts)` | Renders into `el` and returns a handle |
| `handle.focus(idOrPath)` | Makes that node the whole; a path array names one occurrence of a shared id |
| `handle.up()` | Steps one level out |
| `handle.next()` / `handle.prev()` | Moves to the next / previous sibling (also ←/→ on an arc or the centre) |
| `handle.reset()` | Returns to the root |
| `handle.select(idOrPath)` | Selects a node in the detail panel |
| `handle.getFocus()` | The currently focused node |
| `handle.setData(data)` | Replaces the tree |
| `handle.exportSVG()` | Returns the current view as an SVG string |
| `handle.destroy()` | Removes the chart |
| `holon.fromRows(rows)` | Builds a tree from parent–child rows |
| `holon.fromCSV(text)` | Builds a tree from CSV text |
| `holon.fromKeifu(data)` | Builds a tree from keifu `{ nodes, edges }`; shared parts appear once per parent |
| `holon.diffTrees(a, b)` | Compares two trees; returns a merged tree and a summary |
| `holon.decisionList(tree, marks)` | The marked nodes as rows (key, name, path, mark, share) |
| `holon.marksToCSV(rows)` | Those rows as CSV text |
| `holon.jaStrings` | Japanese UI strings (load `holon.ja.js` after `holon.js`) |
| `holon.version` | The library version |

Options for `mount`:

| Option | Default | What it does |
|---|---|---|
| `size` | 560 | Chart size in px |
| `palette` | 8 colours | Branch colours, used as signs |
| `colors` | — | Per-node colour overrides, keyed by node id or label |
| `strings` | English | UI labels (pass `holon.jaStrings` for Japanese) |
| `hash` | true | Keep the focus path in the URL hash |
| `marks` | off | A marks object switches marking on; it is updated in place |
| `onMark(key, mark, marks)` | — | Called when a part's mark changes |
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
- **No multi-parent graphs.** The chart itself is a single-parent
  tree. `fromKeifu` flattens a multi-parent grammar into one
  occurrence per use; reading the relation itself remains
  [keifu](https://github.com/taisukey/keifu)'s job.
- **No overview-first layout.** holon shows one whole at a time.
  For a one-glance composition fan, see
  [ohgi](https://github.com/taisukey/ohgi).

## Measured, not promised

A 10,101-node catalogue mounts in about 20 ms; focus moves in a few ms. The full table and method are in [docs/measured.md](docs/measured.md).

## Tests

The five Node checks run in GitHub Actions on push and pull
request. The browser checks are maintainer-run with Python +
Playwright:

```
node tests/check_import.mjs
node tests/check_diff.mjs
node tests/check_marks.mjs
node tests/check_fixes.mjs
node tests/check_fromkeifu.mjs
python3 tests/check_demo.py        # and the other tests/check_*.py
```

## Logo

The mark and its rules are in [docs/logo.md](docs/logo.md).

## The family

One grammar, a renderer for each role:

- [keifu](https://github.com/taisukey/keifu) — 2D in the browser, to read
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D, to look at
- [keifu-tui](https://github.com/taisukey/keifu-tui) — the terminal, to check from a shell
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — for AI tools to query the lineage (Model Context Protocol)
- [keifu-balloon](https://github.com/taisukey/keifu-balloon) — the expression layer, to play back
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Quick Look in Finder, to glance
- [ohgi](https://github.com/taisukey/ohgi) — sunburst / icicle views of the same trees
- holon — tree exploration where every part can become the whole (this repo)
- [chatmap](https://github.com/taisukey/chatmap) — a skill that maps chat threads
- The grammar itself: [keifu grammar 1](https://taisukey.github.io/keifu/grammar.html) — the spec in words, with the JSON Schema and the conformance guide.


## License

MIT. See [LICENSE](LICENSE). Contributions are welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md).

The sample photos in `demo-img/` are not MIT: each is CC0, public
domain, CC BY or CC BY-SA, as listed in `demo-img/CREDITS.md`.

Maintained by [Studio Tico](https://studiotico.com/).
