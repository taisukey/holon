"""holon v0.5.4 browser regressions (review round 2, DeepSeek items):
ghost arc labels use the drawn denominator (never >100%), exportSVG
carries arc separator strokes, mark chips have accessible names."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "tests" / "diff_fixture.html").as_uri()
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")
    out = pg.evaluate("""() => {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const A = { name: "R", children: [ { name: "Keep", value: 10 }, { name: "Huge", value: 1000 } ] };
      const B = { name: "R", children: [ { name: "Keep", value: 10 } ] };
      const api = holon.mount(host, B, { diff: A, hash: false, marks: {} });
      const labels = Array.from(host.querySelectorAll("svg .hl-arc")).map(p => p.getAttribute("aria-label"));
      const svg = api.exportSVG();
      const chip = host.querySelector(".hl-mark");
      return { labels, hasStroke: svg.includes('stroke="#f7f7f8"'), hasDash: svg.includes("stroke-dasharray"),
               chipLabel: chip ? chip.getAttribute("aria-label") : null };
    }""")
    print("labels:", out["labels"])
    huge = [l for l in out["labels"] if "Huge" in l][0]
    assert "99.0%" in huge and "10000" not in huge, huge
    assert out["hasStroke"], "exportSVG must carry arc strokes"
    assert out["hasDash"], "exportSVG must carry the ghost dash"
    print("chip aria-label:", out["chipLabel"])
    assert out["chipLabel"] and "Keep" in out["chipLabel"], out["chipLabel"]
    b.close()
assert not errors, errors
print("ALL_OK")
