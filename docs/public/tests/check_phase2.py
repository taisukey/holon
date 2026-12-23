"""holon Phase 2 verification: M2 focus path in URL hash (back/forward
restores the whole) and M4 Pareto one-sentence summary."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "demo.html").as_uri()
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 760, "height": 980})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")

    # M4: Pareto line at the root (5+4+4 of 16 = 81.3% in 3 branches)
    detail = pg.locator(".hl-detail").inner_text()
    pareto = pg.locator(".hl-pareto").inner_text() if pg.locator(".hl-pareto").count() else ""
    print("pareto_at_root:", pareto)
    assert "81.3%" in pareto and "3 枝" in pareto, pareto
    assert "シリンダー" in pareto and "クランク" in pareto and "ケース" in pareto, pareto

    # M2: focusing writes the path into the URL hash
    pg.locator("svg .hl-arc[aria-label^='ピストン']").first.click()
    pg.wait_for_timeout(300)
    print("url_after_focus:", pg.url)
    assert "#f=" in pg.url, pg.url
    centre = pg.locator(".hl-centre text").all_text_contents()
    assert any("ピストン" in t for t in centre), centre

    # M2: browser back returns to the previous whole (the root here)
    pg.go_back()
    pg.wait_for_timeout(400)
    centre2 = pg.locator(".hl-centre text").all_text_contents()
    print("centre_after_back:", centre2)
    assert any("エンジン" in t for t in centre2), centre2

    # M2: forward restores the piston whole
    pg.go_forward()
    pg.wait_for_timeout(400)
    centre3 = pg.locator(".hl-centre text").all_text_contents()
    print("centre_after_forward:", centre3)
    assert any("ピストン" in t for t in centre3), centre3

    # M2: a fresh load with the shared hash starts at that whole
    pg2 = b.new_page()
    pg2.on("pageerror", lambda e: errors.append(str(e)))
    pg2.goto(pg.url)
    pg2.wait_for_selector("svg .hl-arc")
    pg2.wait_for_timeout(300)
    centre4 = pg2.locator(".hl-centre text").all_text_contents()
    print("centre_from_shared_link:", centre4)
    assert any("ピストン" in t for t in centre4), centre4
    b.close()
print("page_errors:", errors)
assert not errors, errors
print("ALL_OK")
