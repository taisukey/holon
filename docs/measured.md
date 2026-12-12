# Measured, not promised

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
