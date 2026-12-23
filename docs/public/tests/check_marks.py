"""holon marks (M3) browser verification: preset flag shows in the
decision list, chips cycle none->flag->decided->rejected->none and
onMark reports each step, export buttons appear with the list."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "tests" / "marks_fixture.html").as_uri()
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 760, "height": 980})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")

    detail = pg.locator(".hl-detail").inner_text()
    print("detail:", detail.replace("\n", " | "))
    assert "決定リスト（1）" in detail and "ピストン" in detail
    assert pg.locator("button[data-exp='csv']").count() == 1
    assert pg.locator("button[data-exp='json']").count() == 1

    # arc label for the flagged piston carries the glyph
    labels = pg.locator("svg text").all_text_contents()
    print("labels:", labels)
    assert any("ピストン" in t and "？" in t for t in labels), labels

    # cycle the rings chip: none -> flag -> decided; list grows 1 -> 2 -> stays 2
    chip = pg.locator("button[data-mark='rng']")
    chip.click(); pg.wait_for_timeout(200)
    print("log1:", pg.locator("#log").inner_text())
    assert "rng -> flag" in pg.locator("#log").inner_text()
    assert "決定リスト（2）" in pg.locator(".hl-detail").inner_text()
    pg.locator("button[data-mark='rng']").click(); pg.wait_for_timeout(200)
    print("log2:", pg.locator("#log").inner_text())
    assert "rng -> decided" in pg.locator("#log").inner_text()
    # cycle the piston chip three more times: flag -> decided -> rejected -> none; list back to 1
    for _ in range(3):
        pg.locator("button[data-mark='pis']").click(); pg.wait_for_timeout(200)
    print("log3:", pg.locator("#log").inner_text())
    assert "pis -> null" in pg.locator("#log").inner_text()
    assert "決定リスト（1）" in pg.locator(".hl-detail").inner_text()
    b.close()
print("page_errors:", errors)
assert not errors, errors
print("ALL_OK")
