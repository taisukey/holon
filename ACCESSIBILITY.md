# Accessibility

What holon does — and does not — do about accessibility, stated
plainly so nobody has to guess. This document describes holon 0.2.0.
If you find a gap that is not listed here, please open an issue.

## What works

- **Everything is real DOM.** The chart is inline SVG with real
  `<text>` labels, not pixels on a canvas. Find-in-page works, and
  the content is present in the document for assistive technology
  to reach.
- **The same data has a non-graph view.** The panel below the chart
  lists every part of the current whole as ordinary HTML text, with
  two numbers per part: its share of the current whole and its share
  of the original root. Nothing is conveyed by colour or arc size
  alone.
- **Keyboard operation.** Every arc is focusable (`tabindex="0"`,
  `role="button"`) and activates with Enter or Space; its accessible
  name includes the part's name and its share of the current whole.
  The centre is also a button ("up" / one level out). Breadcrumbs
  are real `<button>` elements, and the current whole is marked
  with `aria-current`.
- **The chart announces its subject.** The SVG carries `role="img"`
  and an `aria-label` naming the current whole, so a focus change
  re-announces what is now being looked at.
- **No animation to reduce.** holon renders instantly and has no
  transitions, so there is no motion that needs a
  `prefers-reduced-motion` accommodation.
- **Colour is a sign, not the only channel.** Branch colours mark
  which top-level branch a part belongs to; every part also carries
  a text label and a numeric share in the panel.

## Known gaps

- **Screen-reader support is best-effort.** Parts are exposed as
  buttons with names and percentages, but the tree's spatial
  structure is not described in words. The detail panel carries the
  same information in linear form and is the recommended reading
  path.
- **Small arcs are hard pointer targets.** A part whose share is
  tiny draws a thin arc. The same part is always reachable as a
  full-size row in the detail panel, and by keyboard through the
  arc's button semantics where the arc exists.
- **Focus outline styling is the browser default.** holon does not
  restyle focus outlines; a host page's CSS wins.

## The demo page

`demo.html` follows the same approach: native buttons, real text,
and no tracking.
