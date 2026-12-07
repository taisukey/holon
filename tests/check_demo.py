"""holon demo verification: load, focus piston, check re-whole-ing, go up, reset."""
import pathlib, sys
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
    n_arcs = pg.locator("svg .hl-arc").count()
    print("arcs_at_root:", n_arcs)
    # focus the piston arc by its aria-label
    piston = pg.locator("svg .hl-arc[aria-label^='ピストン']")
    print("piston_arcs:", piston.count())
    piston.first.click()
    pg.wait_for_timeout(300)
    centre = pg.locator(".hl-centre text").all_text_contents()
    print("centre_after_focus:", centre)
    log = pg.locator("#log").inner_text()
    print("log:", log)
    arcs2 = pg.locator("svg .hl-arc").count()
    print("arcs_at_piston:", arcs2)
    crumbs = pg.locator(".hl-crumbs button").all_text_contents()
    print("crumbs:", crumbs)
    detail = pg.locator(".hl-detail").inner_text()
    print("detail_head:", detail.splitlines()[0] if detail else "")
    assert any("ピストン" in t for t in centre), "centre is not piston"
    assert arcs2 == 4, f"expected 4 arcs under piston (ring, pin group, light pin, circlip), got {arcs2}"
    assert "ピストン" in log
    # click centre -> up one level (to cylinder)
    pg.locator(".hl-centre").click()
    pg.wait_for_timeout(300)
    centre2 = pg.locator(".hl-centre text").all_text_contents()
    print("centre_after_up:", centre2)
    assert any("シリンダー" in t for t in centre2), "up did not reach cylinder"
    # reset button
    pg.locator(".hl-bar > button").click()
    pg.wait_for_timeout(300)
    centre3 = pg.locator(".hl-centre text").all_text_contents()
    print("centre_after_reset:", centre3)
    assert any("エンジン" in t for t in centre3)
    pg.screenshot(path=str(root / "demo_root_v1.png"))
    # screenshot focused state too
    pg.locator("svg .hl-arc[aria-label^='ピストン']").first.click()
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(root / "demo_piston_v1.png"))
    b.close()
print("page_errors:", errors)
assert not errors, errors
print("ALL_OK")
