# Changelog

## 0.8.1 — 2026-12-16

- Conformance fixture synced with keifu-tui (missing-qty cases).
  `fromKeifu` now refuses an edge carrying `missing` by name
  instead of silently composing it as qty 1; composing missing
  quantities is not implemented yet.

## 0.8.0 — 2026-12-16

- Occurrence tour: when the focused part is used in more than one
  place, the panel lists every place it appears and each entry
  jumps to that occurrence.
- Sibling walk: `handle.next()` / `handle.prev()`, and ←/→ on an
  arc or the centre, move along the same level.
- Gzip budget revised 13.5 KB → 14 KB (measured 48.6 KB raw /
  13.6 KB gzip).
- Decision progress: the decision list now shows how many marked
  parts are settled (decided or rejected) out of those marked.

## 0.7.4 — 2026-12-15

- Ten-loop inspection fixes: CSV rows with extra cells and
  duplicate mapped header columns throw instead of being silently
  dropped; `diffTrees`/`decisionList` reject a missing tree by
  name; a destroyed handle no longer resurrects the chart; mark
  chip labels are localised; `holon.d.ts` handle methods return
  the handle for chaining, as the implementation does.
- Parallel inspection fixes: `fromKeifu` caps materialised
  occurrences at 100,000 instead of expanding shared parts until
  the tab dies; ACCESSIBILITY.md now matches the real tab order
  and sibling-share labels; the quick view traps Tab; the CSV
  formula guard covers leading whitespace/control characters;
  total overflow throws by name; backslash-obfuscated hrefs are
  rejected; empty palette and bad size throw; boolean/array/hex
  values are rejected. Gzip budget revised 13 KB to 13.5 KB
  (taisukey, 2026-12-15).

## 0.7.3 — 2026-12-15

- Review fixes: rows without an id throw instead of being
  silently dropped; `href` values have ASCII control characters
  stripped before the scheme check, closing a `java\nscript:`
  sanitizer bypass; `select()` fires `onSelect`; a changed leaf
  root counts in the diff summary; the synthetic root id in
  `fromRows` avoids colliding with a real `__root__` node; leaf
  values are validated at import; numeric ids keep their type;
  deep inputs throw `holon: too deep` instead of `RangeError`.

## 0.7.2 — 2026-12-15

- `fromRows` / `fromCSV`: an unknown parent and empty input now
  throw by name instead of silently re-rooting the row or returning
  an empty synthetic root.
- Centre label: a focused leaf gets a larger label and more
  characters before truncation; the centre button's accessible name
  includes the focused part.
- Docs corrected: the default palette has 8 colours, and `colors`
  is a per-node override map keyed by id or label (not diff colours).
- Demo and Playground pages name the keifu-family seat and link to
  ohgi and keifu.

## 0.7.1 — 2026-12-15

- English photo demo and Playground (`demo-photo.en.html`,
  `playground.en.html`, `sample-bom.en.csv` / `.json`); the English
  README and package homepage now land on English pages. Both demo
  pairs cross-link, and the demo pages carry the F3 favicon.
- Photo credit wording corrected: the piston photo is Studio Tico
  material, not Wikimedia Commons.
- Handwritten `holon.d.ts` type declarations, included in the npm
  package files. No runtime change.
- GitHub Actions runs the five Node checks on push and pull request.

## 0.7.0 — 2026-12-15

The keifu grammar arrives, and shared parts keep their identity
(review round 4; every item reproduced before fixing):

- **`holon.fromKeifu(data)`** takes `{ nodes, edges }` exactly as
  keifu, keifu-tui and keifu-mcp speak it. A shared part appears
  once under each parent — one occurrence per use — keeping its own
  `id` at every occurrence; a leaf's value is the product of the
  `qty`s along its path.
- **Occurrences are told apart.** Clicking an arc, a panel row, a
  breadcrumb or a thumbnail chooses the occurrence that was
  clicked, even when the same `id` appears under several parents.
  `focus("clip")` works only when the id occurs once; a shared
  occurrence is named by path, `focus(["eng", "pst", "clip"])`.
  `select` follows the same rule, and the URL hash already carried
  the path. Marks belong to the logical part: marking it marks
  every occurrence, and the decision list shows one row per
  occurrence, same `key`, told apart by `path`.
- **No silent data loss in the grammar.** A node without an id, a
  duplicate node id, an edge to an unknown node, a duplicate edge,
  a `qty` that is not a positive number, a cycle, a component that
  never reaches a root, and a graph deeper than 2,000 levels all
  throw an error naming the culprit, instead of quietly dropping
  or rewriting data.
- The caller's `marks` object is now actually updated in place, as
  documented.
- README (English and Japanese): the keifu-family lockup and live
  demo links at the top, `fromKeifu` in the API table with its
  semantics stated, and the full test list. Package description
  and keywords now carry the family name.

The grammar and the occurrence identity grow the core file to
44.1 KB raw / 12.7 KB gzipped (zlib). The gzip budget is revised
from 11 KB to 13 KB for this release; correctness of shared-part
identity is worth more than shaving the file back under the old line.

## 0.6.1 — 2026-12-09

Pre-release review fixes (README and release surface,
and code; every item reproduced before fixing):

- Quick view accessibility: thumbnails are now buttons (keyboard
  and assistive technology can open them), the quick view is a
  dialog (role, aria-modal, focus in on open, Escape closes, focus
  returns to the thumbnail), and the selected part's note and page
  link also appear in the detail panel — nothing is mouse-only.
- A child whose id is "1" no longer opens the selected part's quick
  view (the headline thumbnail used "1" as a sentinel).
- A row whose parent is itself now throws "holon: parent cycle"
  instead of silently becoming a root.
- Leaf values that are negative or not a number now throw
  "holon: bad value" instead of being silently read as 0 — the
  "no silent data loss" non-feature, made true.
- An `href` with a scheme other than http/https (e.g. `javascript:`)
  is ignored, in the panel and the quick view alike.
- A photo that fails to load is hidden instead of shown broken
  (centre image, thumbnails and quick view).
- README: install section, screenshot, full options table, the CSV
  format stated exactly, measured table re-taken with 0.6.1
  (including arc counts), logo production notes moved to
  `logo-proto/README.md`, sample-photo license line added.

The fixes grow the core file to 11.4 KB gzipped.

## 0.6.0 — 2026-12-07

Photos, as a data feature. A node may carry `img`, `href` and
`note`; `fromRows` and `fromCSV` pass them through (CSV columns
`img,href,note` after `value`; aliases include `photo`, `url`,
`memo`). With an `img` present:

- the focused part's photo fills the centre disc, clipped round,
  with the vermilion ring that marks "the part that became the
  whole";
- panel rows and the panel headline show thumbnails;
- clicking a thumbnail opens a quick view — the photo framed whole
  (never cropped), the part's share of the root, its note, and an
  "Open part page" button when `href` is set.

Ships with `demo-photo.html`, `sample-bom.csv` and CC / public
domain photos in `demo-img/` (credits in `demo-img/CREDITS.md`).
The photo layer grows the core file to 11.0 KB gzipped.

## 0.5.4 — 2026-12-07

Review round 2 leftovers, each reproduced before fixing:

- Arc labels in a diff view now use the drawn denominator (the sum of
  the siblings as drawn). A removed branch larger than the whole new
  tree was labelled "10000.0%" while drawn at 99% of its ring; it now
  reads 99.0%. The detail headline measures removed branches against
  the old (A-side) totals the same way.
- `exportSVG()` output is self-contained for arcs: separator strokes
  (and the ghost dash) are attributes, not CSS, and the font family
  rides on the SVG element, so an exported file no longer melts
  sibling arcs into one blob.
- Mark chips have accessible names (`aria-label` with the part name
  and its mark state, plus a `title`).
- Mounting a tree deeper than 2,000 levels throws a clear error
  instead of a stack overflow in the recursive passes.
- The Pareto line joins branch names with the locale separator.
- Docs corrected: the panel lists one number per row; the two-number
  view is the panel headline (README / ACCESSIBILITY).
- The Japanese strings file gained one key (`markNone`); the core
  file is 9.9 KB gzipped.

## 0.5.3 — 2026-12-07

Second external review round (fixes verified locally):

- **CSV headers, round two.** The 0.5.1 header fix had its own
  silent-loss cases: a `weight` column the detector knew but the
  column lookup did not (all values read as zero), a `Parent ID`
  header (with a space) that flattened the tree, a BOM in front of
  a quoted header (whole file dropped), and a header with no id
  alias (whole file dropped). Header cells are now normalised
  (case, spaces, `_`, `-` removed) against one shared alias list,
  a BOM is stripped before parsing, and a detected header with no
  id column throws instead of returning an empty tree.
- **fromRows refuses bad shapes.** Duplicate ids and parent
  cycles now throw; before, one silently overwrote the other and
  a cycle silently dropped the data.
- **mount no longer mutates your data.** The input tree is
  cloned on the way in (the diff path already did). Callback
  arguments are the internal copies; fields whose names start
  with `_` are holon's own and do not survive the clone.
- **At most five rings.** One very deep branch used to thin
  every ring until no label fit anywhere. Drawing now caps at
  five rings around the current whole; deeper parts are one
  focus away, as the README always said.
- **Japanese strings moved out.** `holon.ja.js` is a separate
  optional file; load it after `holon.js` and it registers
  itself as `holon.jaStrings`. The core file stays inside its
  10 KB gzip budget (10,208 bytes measured) with the fixes in.
- English panel text reads in English word order now (the share
  lines are templates with `{pct}`), separators are part of the
  string set, and empty-string overrides are honoured.
- Mark keys now agree between the chart and the decision list
  for unnamed nodes; `marksToCSV` prefixes names that a
  spreadsheet would read as a formula (`=`, `+`, `-`, `@`).
- Focus restore covers panel and breadcrumb buttons too, key
  repeat no longer drills repeatedly, hair-thin arcs leave the
  tab order (their panel row is the entrance), and a polite
  `aria-live` region announces focus changes.
- `setData` refreshes the URL hash like `focus` does.

## 0.5.2 — 2026-12-07

The three remaining items from the review round:

- A focused leaf now gets a larger centre showing its name and
  its share of the root, instead of a small disc in a big blank.
- Distribution: the file loads as a CommonJS module as well as a
  browser global. UI strings default to English; the Japanese set
  ships as `holon.jaStrings` (pass it as `opts.strings`), and the
  punctuation (colon, parentheses) is part of the string set.
- Accessibility: keyboard focus survives re-renders (activating
  an arc moves focus to the new whole's centre; cycling a mark
  returns focus to the chip), and arc labels carry a subtle halo
  so they stay legible on light fills. ACCESSIBILITY.md updated
  to match, including the honest gaps that remain.

Size: 31.9 KB raw / 9.9 KB gzip — inside the 10 KB series
budget, with little headroom left.

## 0.5.1 — 2026-12-07

Fixes from an external review round (
every major finding was reproduced before fixing):

- `esc()` now escapes single quotes — a part id containing `'`
  (PIPE-5') no longer breaks the detail panel's buttons.
- CSV import: header detection is exact-match on known aliases
  (≥2 cells), so headerless data containing "fluid" is no longer
  dropped wholesale and alias headers (`Code,Parent,Name,Qty`)
  are recognised; a mid-cell `"` (inches) no longer swallows the
  following rows; id/parent/name cells are trimmed.
- Arcs thinner than a pixel are not drawn (they stay in the
  panel's list). This also removes the zero-value sliver line.
- Diff: total comparison has a float tolerance; the decision list
  excludes ghosts and measures shares against the B side; ghost
  percentages in labels use the B-side denominator.
- Marks state is prototype-safe and `onMark` receives a copy.
- `exportSVG` output stands alone (labels carry presentation
  attributes); the SVG root role is `group`, not `img`.
- Leaf values that are negative or non-finite clamp to 0.
- The README's bench section was corrected and re-measured: the
  earlier "arcs stay small" sentence overstated what the code
  does (see the section for the honest numbers).
- Comments were trimmed to stay inside the size budget:
  30.0 KB raw / 9.4 KB gzip.

## 0.5.0 — 2026-12-07

Marks and a decision list (series grammar M3, shared spec with
ohgi):

- `holon.decisionList(tree, marks)` — pure: the marked nodes as
  rows `{ key, name, path, mark, share }` in traversal order. A
  mark's key is the node's `id` when it has one, else the name
  path from the root, so marks survive tree rebuilds wherever the
  data carries ids.
- `holon.marksToCSV(rows)` — the same rows as CSV text.
- Mount with `{ marks, onMark }` to enter mark mode: chips in the
  detail panel's part rows cycle none → flag （？, the accent) →
  decided (✓) → rejected (×), one glyph after the arc's label,
  and the panel's tail carries the decision list with CSV / JSON
  export buttons. A rejected part keeps its shape — changing the
  shape is the diff's job.
- Verified: the id-preservation bug ohgi found in its fromEdges
  does not exist in holon's fromRows / fromCSV (tests pin it).
- Size: 30.2 KB raw / 9.6 KB gzip — inside the 10 KB series
  budget, with little headroom left.

## 0.4.0 — 2026-12-07

- M1 (series grammar): composition diff. `holon.diffTrees(a, b)`
  matches two trees (by id first, else by label within a parent)
  and returns a merged tree plus a summary; mounting with
  `{ diff: a }` draws b's tree with a-side ghosts kept in place —
  added parts get the accent outline, removed parts stay as dashed
  ghosts sized by their old weight, changed parts show
  "before x% → now y%" in the panel, and the panel head states
  "追加 n ・ 削除 n ・ 変更 n". Counts name places to look: a
  subtree counts once, a change once at the highest moved node.
  Spec shared with ohgi: `series-diff-spec.md`. Ghosts keep the
  seat they had in the old tree (ohgi's choice, adopted here);
  a cross-check feeding the same pair of trees to both houses'
  diffTrees returns identical summaries and per-node states.
- Verified by `tests/check_diff.mjs` (logic) and
  `tests/check_diff.py` (browser). Size: 25.1 KB raw / 8.1 KB
  gzip — within the 10 KB budget, with less headroom than before.

## 0.3.0 — 2026-12-07

- M2 (series grammar): the focus path is written to the URL hash
  (`#f=<id>/<id>/...`). A view can be shared as a link, a fresh
  load with that hash starts at that whole, and the browser's
  back/forward buttons walk the focus history. Opt out with
  `hash: false`.
- M4 (series grammar): the detail panel states a Pareto summary —
  the smallest set of top branches covering about 80% of the
  current whole, with the actual cumulative share ("全体の 81.3%
  はこの 3 枝です：…"). Shown only when a proper subset reaches
  80%.
- Verified by `tests/check_phase2.py` (browser back / forward /
  shared link, Pareto text). Size: 19.8 KB raw / 6.5 KB gzip.

## 0.2.0 — 2026-12-06

- Data import: `holon.fromRows(rows)` builds a tree from
  parent–child rows (the BOM / parts-list shape), and
  `holon.fromCSV(text)` builds one from CSV text with the same
  columns (`id,parent,name,value`; header optional, quotes handled).
- Measured on the keifu series board: 16.8 KB raw / 5.6 KB gzip;
  mount 15.8 ms at 1,025 nodes and 123.5 ms at 10,101 nodes
  (Chromium, median of 3).
- Logo: the A family (a complete whole in the centre) chosen as the
  main mark; primary / mono / reversed / app-icon / favicon /
  wordmark set in `logo-proto/`.

## 0.1.0 — 2026-12-05

- First working version. `holon.mount(el, tree, opts)` renders a
  sunburst where clicking an arc makes that part the whole: shares
  are re-measured against it, breadcrumbs show the chain of wholes,
  and the detail panel lists each part's share of the current whole
  and of the original root.
- Keyboard operation (Enter / Space on arcs and centre), SVG export.
- Zero dependencies, single file, ES5-style.
