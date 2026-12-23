"""holon logo prototypes v1.
Ink #151516 on paper #f7f7f8; one strong colour only: shu #e8481f,
used as a sign for exactly one thing -- the part that became the whole.
Every mark must read as a fan / radial diagram at a glance (Haiku r3:
suehiro/holon carries surname search noise, so the shape must say it).
"""
import math, pathlib

OUT = pathlib.Path(__file__).resolve().parent
INK, PAPER, ACCENT = "#151516", "#f7f7f8", "#e8481f"

def pt(cx, cy, r, a):
    return (cx + r * math.cos(a), cy + r * math.sin(a))

def arc_path(cx, cy, r_in, r_out, a0, a1):
    p0 = pt(cx, cy, r_out, a0); p1 = pt(cx, cy, r_out, a1)
    p2 = pt(cx, cy, r_in, a1);  p3 = pt(cx, cy, r_in, a0)
    large = 1 if (a1 - a0) > math.pi else 0
    f = lambda p: f"{p[0]:.1f},{p[1]:.1f}"
    return (f"M{f(p0)} A{r_out},{r_out} 0 {large} 1 {f(p1)} "
            f"L{f(p2)} A{r_in},{r_in} 0 {large} 0 {f(p3)} Z")

def svg(body, size=240):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">'
            f'<rect width="{size}" height="{size}" fill="{PAPER}"/>{body}</svg>')

def sunburst(cx, cy, rings, accent_seg=None):
    """rings: list of (r_in, r_out, [spans...]) ; accent_seg=(ring_idx, seg_idx)"""
    out = []
    for ri, (r_in, r_out, spans) in enumerate(rings):
        total = sum(spans); a = -math.pi / 2
        for si, s in enumerate(spans):
            span = 2 * math.pi * s / total
            fill = ACCENT if accent_seg == (ri, si) else INK
            op = 0.92 - ri * 0.22
            out.append(f'<path d="{arc_path(cx, cy, r_in, r_out, a + 0.015, a + span - 0.015)}" fill="{fill}" fill-opacity="{op:.2f}"/>')
            a += span
    return "".join(out)

# A: the focused part becomes the centre whole.
# Outer sunburst in ink; in its centre sits a complete small sunburst
# in accent -- a part, drawn as a whole in its own right.
body = sunburst(120, 120, [(62, 88, [3, 2, 2, 1]), (90, 114, [2, 1, 1, 2, 1, 1])], accent_seg=None)
body += f'<circle cx="120" cy="120" r="58" fill="{PAPER}"/>'
mini = sunburst(120, 120, [(0.1, 24, [1, 1, 1]), (26, 48, [2, 1, 1, 1])])
mini = mini.replace(INK, ACCENT)
body += mini
(OUT / "A_centre_whole.svg").write_text(svg(body))

# B: fan (suehiro spread, half) -- ribs are layers, opening angle is share.
# One sector in accent: the part that is about to become the whole.
parts = []
cx, cy, r_in, r_out = 120, 150, 34, 112
spans = [2, 1.4, 1, 1.6]
total = sum(spans); a = math.pi  # 180deg .. 360deg (upper half fan)
for i, s in enumerate(spans):
    span = math.pi * s / total
    fill = ACCENT if i == 1 else INK
    parts.append(f'<path d="{arc_path(cx, cy, r_in, r_out, a + 0.02, a + span - 0.02)}" fill="{fill}" fill-opacity="{0.92 if i==1 else 0.85}"/>')
    a += span
# ribs
for k in range(7):
    ang = math.pi + math.pi * k / 6
    x, y = pt(cx, cy, r_out, ang)
    parts.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="{PAPER}" stroke-width="2"/>')
parts.append(f'<circle cx="{cx}" cy="{cy}" r="13" fill="{INK}"/>')
parts.append(f'<circle cx="{cx}" cy="{cy}" r="5" fill="{PAPER}"/>')
(OUT / "B_fan.svg").write_text(svg("".join(parts)))

# C: concentric nesting -- three complete circles, each a whole,
# drawn inside the next. Smallest in accent (the current focus).
body = ""
for r, fill, op in [(104, INK, 0.18), (78, INK, 0.35), (52, INK, 0.6)]:
    body += f'<circle cx="120" cy="120" r="{r}" fill="none" stroke="{fill}" stroke-opacity="{op}" stroke-width="13"/>'
body += f'<circle cx="120" cy="120" r="27" fill="{ACCENT}"/>'
body += f'<circle cx="120" cy="120" r="9" fill="{PAPER}"/>'
(OUT / "C_nest.svg").write_text(svg(body))

# D: app-icon tile -- ink rounded square, paper sunburst, accent centre.
# rect ink, segments paper, centre accent
segs = sunburst(120, 120, [(34, 58, [1, 1, 1]), (60, 86, [2, 1, 1, 1])]).replace(INK, PAPER)
body = f'<rect x="14" y="14" width="212" height="212" rx="46" fill="{INK}"/>' + segs
body += f'<circle cx="120" cy="120" r="30" fill="{INK}"/><circle cx="120" cy="120" r="14" fill="{ACCENT}"/>'
(OUT / "D_appicon.svg").write_text(svg(body))

# E: wordmark -- icon A small + "holon" in ink, concept line under.
icon = sunburst(52, 52, [(27, 38, [3, 2, 2, 1]), (39, 49, [2, 1, 1, 2, 1, 1])])
icon += f'<circle cx="52" cy="52" r="25" fill="{PAPER}"/>'
mini = sunburst(52, 52, [(0.1, 10, [1, 1, 1]), (11, 21, [2, 1, 1, 1])]).replace(INK, ACCENT)
body = icon + mini
body += f'<text x="112" y="66" font-family="system-ui, sans-serif" font-size="42" font-weight="600" fill="{INK}" letter-spacing="1">holon</text>'
body += f'<text x="114" y="88" font-family="system-ui, sans-serif" font-size="11.5" fill="{INK}" fill-opacity="0.62">every part is a whole</text>'
(OUT / "E_wordmark.svg").write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 104"><rect width="320" height="104" fill="{PAPER}"/>{body}</svg>')

print("wrote", sorted(p.name for p in OUT.glob("*.svg")))
