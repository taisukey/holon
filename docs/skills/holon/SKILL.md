---
name: holon
description: Review the composition of a tree — a bill of materials (BOM), parts list, or any nested breakdown — by drilling in, where every part can become the whole and shares are re-measured against it, using the zero-dependency single-file holon sunburst. Use when the user wants to inspect what a part is made of, compare BOM revisions (diff), mark parts for a decision list, or import parent–child rows / CSV / keifu nodes-edges into an interactive chart with no build step.
next:
  text: 'Top — README'
  link: '/'
---

# holon

holon is a tiny sunburst where every part can become the whole. Click a
part and it moves to the centre; every share is re-measured against it.
Click the centre to step back out. Its seat in the keifu family is
**drill in** — for the whole composition in one static picture, use
ohgi instead.

One file, 13.5 KB gzipped, zero dependencies, ES5 throughout (runs on
old browsers). Current version: 0.7.4. MIT licensed.

## When to use / when not to

keifu-family: view layer, stable. Its seat is drilling in.

Use holon when:

- Reviewing what one part is made of, measured against itself:
  click a part, it becomes the whole, shares are re-measured.
- Walking occurrences of a part, comparing BOM revisions, or
  marking parts for a decision list.
- The input arrives as a nested tree, parent-child rows, CSV, or
  keifu nodes/edges, with no build step.

Do not use holon when:

- The whole composition should read in one static picture without
  interaction — that is ohgi's seat. The reverse is also wrong:
  do not send a drill-in question to ohgi.
- The data is a lineage over days — who came from whom, what
  changed between two dates — that is keifu's seat.
- The subject is a landscape of conversation threads — that is
  chatmap's seat.

## Install

```sh
npm install @taisukey/holon
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/holon@0.7.4/holon.js"></script>
```

CommonJS `require("@taisukey/holon")` and ESM default import also work.
An optional second file, `holon.ja.js`, adds Japanese UI strings
(`holon.jaStrings`).

## The data (minimum shape)

A nested tree. Only leaf `value`s carry weight; an inner arc's size is
the sum of the leaves under it.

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

A node may also carry `img` (photo URL/path), `href` (its own page;
only `http:`, `https:` and relative links are followed) and `note`.

Importers build the tree from the shapes real data arrives in:

```js
holon.fromRows([           // parent–child rows, the shape of a BOM
  { id: "eng", parent: "",    name: "Engine ASSY" },
  { id: "cyl", parent: "eng", name: "Cylinder" },
  { id: "pis", parent: "cyl", name: "Piston", value: 1 }
]);
holon.fromCSV(csvText);    // same columns as CSV text
holon.fromKeifu({ nodes, edges });  // the keifu grammar, unchanged
```

With `fromKeifu`, a shared part appears once under each parent — one
occurrence per use — keeping its own `id` everywhere. A leaf's value is
the product of the `qty`s along its path (missing `qty` counts as 1).

Handle: `focus(idOrPath)`, `up()`, `reset()`, `select(idOrPath)`,
`getFocus()`, `setData(data)`, `exportSVG()`, `destroy()`. Pure
helpers: `holon.diffTrees(a, b)`, `holon.decisionList(tree, marks)`,
`holon.marksToCSV(rows)`.

Useful options: `diff` (a previous tree; additions outlined, removals
kept as dashed ghosts, changes named in the panel), `marks: {}` (turns
on flag / decided / rejected marking with a decision-list export),
`hash: false` (stop keeping the focus path in the URL hash), `size`,
`palette`, `strings`.

## What it does not do

- No finished deliverables: no reports or order documents. Output
  stops at views and CSV / JSON / SVG exports.
- No framework wrappers in the core, no fetching, no server, no
  tracking. You pass data in; nothing is sent anywhere.
- No multi-parent graphs. The chart is a single-parent tree;
  `fromKeifu` flattens shared parts into one occurrence per use.
  Reading the relation itself is keifu's job.
- No overview-first layout: one whole at a time. For a one-glance fan,
  see ohgi.
- No new option without removing an existing one.

## Common mistakes

- **Putting `value` on inner nodes.** Only leaves carry weight; an
  inner total is always the sum beneath it. A parent `value` does not
  add to the chart.
- **Expecting bad data to be dropped.** A node without an id, a
  duplicate id, an edge to an unknown node, a duplicate edge, a
  non-positive `qty`, a cycle, or a component that never reaches a
  root throws an error naming the culprit. Fix the data; do not catch
  and continue silently.
- **Focusing a shared part by id alone.** `focus("clip")` works only
  when the id occurs once. Name the occurrence by path:
  `focus(["eng", "pst", "clip"])`. `select` follows the same rule.
  Marks belong to the logical part, so marking one occurrence marks
  them all; the decision list shows one row per occurrence.
- **Mutating the input after mount.** Mounting never mutates your
  input — holon works on an internal copy (your extra fields survive,
  except keys starting with `_`, which are holon's own). Callbacks
  receive the internal copy, not your object. Use `setData` to replace
  the tree.
- **Leaving `hash` on inside a host app that owns the URL.** The focus
  path lives in `#f=...` by default so views are shareable; pass
  `hash: false` when the host routes on the hash itself.

## Try it

- Playground (sample datasets, CSV/JSON download):
  https://taisukey.github.io/holon/playground.en.html
- Live photo demo: https://taisukey.github.io/holon/demo-photo.en.html
- npm: https://www.npmjs.com/package/@taisukey/holon
- Source: https://github.com/taisukey/holon

One grammar. Many small tools. The data passes between them unchanged —
the same `{ nodes, edges }` feeds keifu (lineage) and ohgi (whole at a
glance).
