"""holon logo v4 -- A2 refined into the main candidate set (taisukey, 2026-12-06).
Refinements over A2:
- ring joints partially aligned (inner [3,2,2,1] / outer [1,2,1,3,1],
  both total 8; joints meet at 3/8 and 7/8) -- a crafted, not random, feel
- mini-whole firmer: disc solid accent, rings at 0.92 / 0.80 opacity
  (v3's outer mini ring washed out to salmon)
- a full deliverable set: primary / transparent / mono / reversed /
  app icon (mini rings fully opaque on ink, fixing D2's muddy centre) /
  favicon-simplified / wordmark
"""
import math, pathlib

OUT = pathlib.Path(__file__).resolve().parent
INK, PAPER, ACCENT = "#151516", "#f7f7f8", "#e8481f"
GAP = 0.022

def pt(cx, cy, r, a):
    return (cx + r * math.cos(a), cy + r * math.sin(a))

def arc_path(cx, cy, r_in, r_out, a0, a1):
    p0 = pt(cx, cy, r_out, a0); p1 = pt(cx, cy, r_out, a1)
    p2 = pt(cx, cy, r_in, a1);  p3 = pt(cx, cy, r_in, a0)
    large = 1 if (a1 - a0) > math.pi else 0
    f = lambda p: f"{p[0]:.1f},{p[1]:.1f}"
    return (f"M{f(p0)} A{r_out},{r_out} 0 {large} 1 {f(p1)} "
            f"L{f(p2)} A{r_in},{r_in} 0 {large} 0 {f(p3)} Z")

def ring(cx, cy, r_in, r_out, spans, fill, op, a_start=-math.pi / 2):
    out, total, a = [], sum(spans), a_start
    for s in spans:
        span = 2 * math.pi * s / total
        out.append(f'<path d="{arc_path(cx, cy, r_in, r_out, a + GAP, a + span - GAP)}" fill="{fill}" fill-opacity="{op:.2f}"/>')
        a += span
    return "".join(out)

def mini_whole(cx, cy, r, fill, base_op=1.0):
    out = [f'<circle cx="{cx}" cy="{cy}" r="{r * 0.30:.1f}" fill="{fill}" fill-opacity="{base_op:.2f}"/>']
    out.append(ring(cx, cy, r * 0.38, r * 0.62, [1, 1, 1], fill, 0.92 * base_op))
    out.append(ring(cx, cy, r * 0.68, r * 0.97, [2, 1, 1, 1, 1], fill, 0.80 * base_op))
    return "".join(out)

def mark(cx, cy, scale, ink, paper, accent, mono=False):
    """The A mark at centre (cx,cy), outer radius 114*scale."""
    s = scale
    body = ring(cx, cy, 66 * s, 88 * s, [3, 2, 2, 1], ink, 0.88)
    body += ring(cx, cy, 92 * s, 114 * s, [1, 2, 1, 3, 1], ink, 0.66)
    body += f'<circle cx="{cx}" cy="{cy}" r="{60 * s}" fill="{paper}"/>'
    body += mini_whole(cx, cy, 54 * s, ink if mono else accent)
    return body

def svg(body, size=240, bg=PAPER):
    rect = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">{rect}{body}</svg>')

# primary (on paper)
(OUT / "A3_primary.svg").write_text(svg(mark(120, 120, 1.0, INK, PAPER, ACCENT)))
# transparent background (for placing on any light surface)
(OUT / "A3_transparent.svg").write_text(svg(mark(120, 120, 1.0, INK, PAPER, ACCENT), bg=None))
# mono (single colour, no accent -- print / engraving safe)
(OUT / "A3_mono.svg").write_text(svg(mark(120, 120, 1.0, INK, PAPER, INK, mono=True)))
# reversed (paper mark on ink)
(OUT / "A3_reversed.svg").write_text(svg(mark(120, 120, 1.0, PAPER, INK, ACCENT), bg=INK))
# app icon: ink tile full-bleed, the mark scaled to 0.78 so the outer
# ring never reaches the tile's rounded corners (v4.1 fix, 2026-12-07:
# at full scale the ring spilled past the corners and left heavy
# black wedges outside the tile)
body = f'<rect width="240" height="240" rx="52" fill="{INK}"/>'
body += '<g transform="translate(120 120) scale(0.78) translate(-120 -120)">'
body += ring(120, 120, 66, 88, [3, 2, 2, 1], PAPER, 0.92)
body += ring(120, 120, 92, 114, [1, 2, 1, 3, 1], PAPER, 0.7)
body += f'<circle cx="120" cy="120" r="60" fill="{INK}"/>'
body += mini_whole(120, 120, 54, ACCENT)
body += '</g>'
(OUT / "D3_appicon.svg").write_text(svg(body, bg=None))
# favicon-simplified: one bold ring + bold mini (for 16px duty)
body = ring(120, 120, 62, 112, [3, 2, 2, 1], INK, 0.92)
body += f'<circle cx="120" cy="120" r="56" fill="{PAPER}"/>'
body += mini_whole(120, 120, 50, ACCENT)
(OUT / "F3_favicon.svg").write_text(svg(body))
# wordmark
icon = mark(52, 52, 52 / 120, INK, PAPER, ACCENT)
body = icon
body += f'<text x="112" y="66" font-family="system-ui, sans-serif" font-size="42" font-weight="600" fill="{INK}" letter-spacing="1">holon</text>'
body += f'<text x="114" y="88" font-family="system-ui, sans-serif" font-size="11.5" fill="{INK}" fill-opacity="0.62">every part is a whole</text>'
(OUT / "E3_wordmark.svg").write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 104"><rect width="320" height="104" fill="{PAPER}"/>{body}</svg>')

print("wrote v4 set:", sorted(p.name for p in OUT.glob("*3_*.svg")))
