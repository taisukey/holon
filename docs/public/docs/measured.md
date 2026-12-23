# Measured, not promised

Measured 2026-12-14 with holon 0.7.0, in headless Chromium 156 on
the maintainer's Linux machine, median of 3 runs
(`tests/bench3.py`):

| Tree | Nodes | Arcs drawn at the root | Mount | Focus |
|---|---|---|---|---|
| Catalogue 32 × 32 | 1,025 | 32 | 10.0 ms | 0.6 ms |
| Catalogue 100 × 100 | 10,101 | 100 | 17.6 ms | 1.6 ms |
| Fan 10 × 10 × 10 × 10 | 11,111 | 1,110 | 42.0 ms | 11.1 ms |
| Balanced 8⁵ | 37,449 | 584 | 39.4 ms | 5.6 ms |

Every descendant of the current whole is laid out, but at most five
rings are drawn around it, and arcs thinner than a pixel are not
drawn — they stay in the detail panel's list, and focusing brings
them back. That is why the wide catalogues draw few arcs: their
leaves are sub-pixel at the root, and the panel carries them.
