"""holon GUI check pass: screenshots across states, widths and edge
cases; reports console/page errors. Shots land in tests/shots/."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
shots = root / "tests" / "shots"
shots.mkdir(exist_ok=True)
errors = []

edge_html = """<!doctype html><html lang="ja"><head><meta charset="utf-8"></head><body>
<div id="a"></div><div id="b"></div><div id="c"></div>
<script src="../holon.js"></script>
<script>
// single node
holon.mount(document.getElementById("a"), { name: "単独", value: 5 }, { hash: false });
// very long labels + deep chain
var deep = { name: "とても長い名前のルートノードです", children: [
  { name: "ものすごく長いラベルを持つ中間ノードその一", children: [
    { name: "深い階層のリーフノードです", value: 3 },
    { name: "短い", value: 1 } ] },
  { name: "乙", value: 2 } ] };
holon.mount(document.getElementById("b"), deep, { hash: false });
// zero-value leaf mixed in
holon.mount(document.getElementById("c"), { name: "R", children: [
  { name: "ゼロ", value: 0 }, { name: "正", value: 4 } ] }, { hash: false });
</script></body></html>"""
(root / "tests" / "gui_edge.html").write_text(edge_html)

with sync_playwright() as p:
    b = p.chromium.launch()

    def snap(page, name):
        page.screenshot(path=str(shots / name), full_page=True)
        print("shot", name)

    pg = b.new_page(viewport={"width": 900, "height": 800})
    pg.on("pageerror", lambda e: errors.append("demo: " + str(e)))
    pg.on("console", lambda m: errors.append("demo: " + m.text) if m.type == "error" else None)
    pg.goto((root / "demo.html").as_uri())
    pg.wait_for_selector("svg .hl-arc")
    snap(pg, "gui_demo_root.png")
    pg.locator("svg .hl-arc[aria-label^='ピストン']").first.click()
    pg.wait_for_timeout(300)
    snap(pg, "gui_demo_focus.png")
    pg.close()

    pg = b.new_page(viewport={"width": 380, "height": 760})
    pg.on("pageerror", lambda e: errors.append("narrow: " + str(e)))
    pg.goto((root / "demo.html").as_uri())
    pg.wait_for_selector("svg .hl-arc")
    snap(pg, "gui_demo_narrow.png")
    pg.close()

    pg = b.new_page(viewport={"width": 760, "height": 900})
    pg.on("pageerror", lambda e: errors.append("marks: " + str(e)))
    pg.goto((root / "tests" / "marks_fixture.html").as_uri())
    pg.wait_for_selector("svg .hl-arc")
    snap(pg, "gui_marks.png")
    pg.close()

    pg = b.new_page(viewport={"width": 760, "height": 900})
    pg.on("pageerror", lambda e: errors.append("diff: " + str(e)))
    pg.goto((root / "tests" / "diff_fixture.html").as_uri())
    pg.wait_for_selector("svg .hl-arc")
    snap(pg, "gui_diff.png")
    pg.close()

    pg = b.new_page(viewport={"width": 760, "height": 1200})
    pg.on("pageerror", lambda e: errors.append("edge: " + str(e)))
    pg.on("console", lambda m: errors.append("edge: " + m.text) if m.type == "error" else None)
    pg.goto((root / "tests" / "gui_edge.html").as_uri())
    pg.wait_for_timeout(400)
    snap(pg, "gui_edge.png")
    counts = pg.evaluate("document.querySelectorAll('svg').length")
    print("edge svgs:", counts)
    assert counts == 3
    pg.close()
    b.close()

print("errors:", errors)
assert not errors, errors
print("ALL_OK")
