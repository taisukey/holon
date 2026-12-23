# Accessibility

What holon does — and does not — do about accessibility, stated
plainly so nobody has to guess. This document describes holon 0.7.4.
If you find a gap that is not listed here, please open an issue.

## What works

- **Everything is real DOM.** The chart is inline SVG with real
  `<text>` labels, not pixels on a canvas. Find-in-page works, and
  the content is present in the document for assistive technology
  to reach.
- **The same data has a non-graph view.** The panel below the chart
  lists every part of the current whole as ordinary HTML text, each
  with its share of the current whole; the panel headline gives the
  shown part a second number, its share of the original root.
  Nothing is conveyed by colour or arc size alone.
- **Keyboard operation.** Drawn arcs are buttons (`role="button"`)
  and activate with Enter or Space. Arcs wide enough to aim at are
  in the tab order (`tabindex="0"`); hair-thin arcs carry
  `tabindex="-1"` and sub-pixel arcs are not drawn, so their panel
  row is the keyboard entrance. An arc's accessible name includes
  the part's name and its share among its siblings.
  The centre is also a button ("up" / one level out). Breadcrumbs
  are real `<button>` elements, and the current whole is marked
  with `aria-current`.
- **The chart announces its subject.** The SVG carries
  `role="group"` (not `img`, which would hide the inner buttons
  from assistive technology) and an `aria-label` naming the
  current whole.
- **Keyboard focus survives re-renders.** Activating an arc moves
  focus to the centre of the new whole; cycling a mark returns
  focus to the same chip; panel and breadcrumb buttons behave
  the same way. Focus is never dropped to the page top. When the
  same part id occurs under several parents, activation and focus
  restoration follow the occurrence that was chosen, not merely
  the id.
- **Focus changes are announced.** A polite `aria-live` region
  names the new whole and its share of the root whenever the
  focus moves.
- **Labels carry a halo.** Arc labels are drawn with a subtle dark
  outline (paint-order stroke) so they stay legible on light
  fills; the panel remains the high-contrast reading path.
- **No animation to reduce.** holon renders instantly and has no
  transitions, so there is no motion that needs a
  `prefers-reduced-motion` accommodation.
- **Colour is a sign, not the only channel.** Branch colours mark
  which top-level branch a part belongs to; every part also carries
  a text label and a numeric share in the panel.
- **Marks are buttons with names.** In mark mode, each part's chip
  is a real button whose accessible name is the part's name plus its
  mark state (or "no mark"); cycling it returns focus to the chip.
- **The quick view is a dialog.** Thumbnails in the panel are real
  buttons named "Quick view: &lt;part&gt;". The quick view carries
  `role="dialog"` and `aria-modal`, opens with focus on its Close
  button, closes with Escape or the backdrop, and returns focus to
  the thumbnail that opened it. The selected part's note and page
  link are also plain content in the panel, so nothing in the quick
  view is mouse-only.
- **Photos fail quietly.** A photo that cannot be loaded is hidden;
  thumbnails are decorative (`alt=""`) because the part's name is
  the adjacent button text, and the quick view's photo carries the
  part's name as its alt text.

## Known gaps

- **Screen-reader support is best-effort.** Parts are exposed as
  buttons with names and percentages, but the tree's spatial
  structure is not described in words. The detail panel carries the
  same information in linear form and is the recommended reading
  path.
- **Small arcs are hard pointer targets.** A part whose share is
  tiny draws a thin arc, and arcs thinner than a pixel are not
  drawn at all. The same part is always reachable as a full-size
  row in the detail panel.
- **Label contrast is best-effort.** On the lightest fills the
  label text does not reach WCAG AA contrast even with the halo.
  The panel carries the same numbers in ordinary text.
- **Focus outline styling is the browser default.** holon does not
  restyle focus outlines; a host page's CSS wins.

## The demo page

`demo.html` and `demo-photo.html` follow the same approach: native
buttons, real text, and no tracking.
