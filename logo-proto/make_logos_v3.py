"""holon logo prototypes v3 (brush-up of v1 A/B).
Same rules: ink #151516 on paper #f7f7f8, one strong colour shu #e8481f
as the sign of the part that became the whole.
Brush-up points vs v1:
- one geometry system for all marks (outer r=114, equal ring rhythm,
  uniform angular gaps) so the family reads as one hand
- A: thicker paper separator and a bolder mini-whole (disc + 3 + 5)
  so the centre survives at small sizes
- B: two-layer fan (layers as rings, shares as angle), ribs in paper,
  the kaname pivot carries an accent dot -- the whole at the pivot
- H (new hybrid): B's fan, but the pivot itself is a complete mini
  sunburst in accent -- suehiro shape x holon story in one mark
"""
import math, pathlib

OUT = pathlib.Path(__file__).resolve().parent
INK, PAPER, ACCENT = "#151516", "#f7f7f8", "#e8481f"
GAP = 0.022  # uniform angular gap (rad)

def pt(cx, cy, r, a):
    return (cx + r * math.cos(a), cy + r * math.sin(a))

def arc_path(cx, cy, r_in, r_out, a0, a1):
    p0 = pt(cx, cy, r_out, a0); p1 = pt(cx, cy, r_out, a1)
    p2 = pt(cx, cy, r_in, a1);  p3 = pt(cx, cy, r_in, a0)
    large = 1 if (a1 - a0) > math.pi else 0
    f = lambda p: f"{p[0]:.1f},{p[1]:.1f}"
    return (f"M{f(p0)} A{r_out},{r_out} 0 {large} 1 {f(p1)} "
            f"L{f(p2)} A{r_in},{r_in} 0 {large} 0 {f(p3)} Z")

def ring(cx, cy, r_in, r_out, spans, fill, op0=0.92, fade=0.0, a_start=-math.pi / 2):
    out, total, a = [], sum(spans), a_start
    for s in spans:
        span = 2 * math.pi * s / total
        out.append(f'<path d="{arc_path(cx, cy, r_in, r_out, a + GAP, a + span - GAP)}" fill="{fill}" fill-opacity="{op0:.2f}"/>')
        a += span
    return "".join(out)

def mini_whole(cx, cy, r, fill):
    """A complete little sunburst: disc + ring of 3 + ring of 5."""
    out = [f'<circle cx="{cx}" cy="{cy}" r="{r * 0.30:.1f}" fill="{fill}"/>']
    out.append(ring(cx, cy, r * 0.38, r * 0.62, [1, 1, 1], fill, 0.85))
    out.append(ring(cx, cy, r * 0.68, r * 0.97, [2, 1, 1, 1, 1], fill, 0.7))
    return "".join(out)

def svg(body, size=240):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">'
            f'<rect width="{size}" height="{size}" fill="{PAPER}"/>{body}</svg>')

# --- A2: centre whole, brushed ---
body = ring(120, 120, 66, 88, [3, 2, 2, 1], INK, 0.88)
body += ring(120, 120, 92, 114, [2, 1, 1, 2, 1, 1], INK, 0.66)
body += f'<circle cx="120" cy="120" r="60" fill="{PAPER}"/>'
body += mini_whole(120, 120, 54, ACCENT)
(OUT / "A2_centre_whole.svg").write_text(svg(body))

# --- B2: suehiro fan, brushed (two layers, kaname pivot) ---
def fan(cx, cy, pivot_inner):
    parts = []
    spans_out = [2, 1.4, 1, 1.6]
    spans_in = [1, 1, 0.7, 0.7, 0.5, 0.5, 0.8, 0.8]
    for spans, r_in, r_out, op in [(spans_in, 36, 74, 0.72), (spans_out, 78, 114, 0.9)]:
        total, a = sum(spans), math.pi
        for i, s in enumerate(spans):
            span = math.pi * s / total
            fill = ACCENT if (r_out == 114 and i == 1) else INK
            parts.append(f'<path d="{arc_path(cx, cy, r_in, r_out, a + GAP, a + span - GAP)}" fill="{fill}" fill-opacity="{op if fill == INK else 0.95:.2f}"/>')
            a += span
    for k in range(7):  # ribs
        ang = math.pi + math.pi * k / 6
        x, y = pt(cx, cy, 114, ang)
        parts.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="{PAPER}" stroke-width="2"/>')
    parts.append(pivot_inner)
    return "".join(parts)

pivot_dot = f'<circle cx="120" cy="146" r="14" fill="{INK}"/><circle cx="120" cy="146" r="5.5" fill="{ACCENT}"/>'
(OUT / "B2_fan.svg").write_text(svg(fan(120, 146, pivot_dot)))

# --- H: fan x whole (pivot is a complete mini sunburst) ---
pivot_mini = f'<circle cx="120" cy="146" r="17" fill="{PAPER}"/>' + mini_whole(120, 146, 16, ACCENT)
(OUT / "H_fan_whole.svg").write_text(svg(fan(120, 146, pivot_mini)))

# --- D2: app icon from A2, simplified for small sizes ---
segs = ring(120, 120, 40, 84, [3, 2, 2, 1], PAPER, 0.95)
body = f'<rect x="14" y="14" width="212" height="212" rx="46" fill="{INK}"/>' + segs
body += f'<circle cx="120" cy="120" r="34" fill="{INK}"/>'
body += mini_whole(120, 120, 30, ACCENT)
(OUT / "D2_appicon.svg").write_text(svg(body))

# --- E2: wordmark (A2 + name + concept line) ---
icon = ring(52, 52, 29, 38, [3, 2, 2, 1], INK, 0.88) + ring(52, 52, 40, 49, [2, 1, 1, 2, 1, 1], INK, 0.66)
icon += f'<circle cx="52" cy="52" r="26" fill="{PAPER}"/>' + mini_whole(52, 52, 23, ACCENT)
body = icon
body += f'<text x="112" y="66" font-family="system-ui, sans-serif" font-size="42" font-weight="600" fill="{INK}" letter-spacing="1">holon</text>'
body += f'<text x="114" y="88" font-family="system-ui, sans-serif" font-size="11.5" fill="{INK}" fill-opacity="0.62">every part is a whole</text>'
(OUT / "E2_wordmark.svg").write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 104"><rect width="320" height="104" fill="{PAPER}"/>{body}</svg>')

print("wrote v3:", sorted(p.name for p in OUT.glob("*2_*.svg")) + ["H_fan_whole.svg"])
