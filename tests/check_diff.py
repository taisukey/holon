"""holon composition diff (M1) browser verification: ghost arc for the
removed part, accent outline for the added part, summary line and
per-row before/after shares in the detail panel."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "tests" / "diff_fixture.html").as_uri()
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 760, "height": 980})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")

    ghost = pg.locator("svg .hl-arc.hl-gone")
    print("ghost_arcs:", ghost.count())
    assert ghost.count() == 1, "expected exactly one ghost arc (Case)"
    ghost_label = ghost.first.get_attribute("aria-label")
    print("ghost_label:", ghost_label)
    assert "ケース" in ghost_label and "削除" in ghost_label

    detail = pg.locator(".hl-detail").inner_text()
    print("detail:", detail.replace("\n", " | "))
    assert "前版との差分" in detail and "追加 1" in detail and "削除 1" in detail and "変更 1" in detail
    # head row shows before -> now share of the (B-side) whole: 5/14=35.7%, before 3/14=21.4%
    assert "35.7%" in detail and "21.4%" in detail, detail
    # case row shows its removed share measured against the old whole
    assert "削除（前 28.6%）" in detail, detail

    # the added part carries the accent outline
    turbo = pg.locator("svg .hl-arc[aria-label^='ターボ']")
    print("turbo_arcs:", turbo.count())
    assert turbo.count() == 1
    stroke = turbo.first.evaluate("el => el.style.stroke")
    print("turbo_stroke:", stroke)
    assert "232, 72, 31" in stroke or "#e8481f" in stroke, stroke
    b.close()
print("page_errors:", errors)
assert not errors, errors
print("ALL_OK")
