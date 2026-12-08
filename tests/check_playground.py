"""holon playground: dataset switching remounts, and the CSV / JSON
download buttons deliver the current dataset."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "playground.html").as_uri()
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 760, "height": 1000})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")
    heads = pg.locator(".hl-detail h3").inner_text()
    print("engine head:", heads)
    assert "エンジン" in heads
    with pg.expect_download() as dl:
        pg.click("#dl-csv")
    d = dl.value
    print("csv download:", d.suggested_filename)
    assert d.suggested_filename == "sample-bom.csv"
    path = d.path()
    text = open(path, encoding="utf-8-sig").read()
    assert "demo-img/piston.jpg" in text
    pg.click("#ds-bike")
    pg.wait_for_timeout(300)
    heads = pg.locator(".hl-detail h3").inner_text()
    print("bike head:", heads)
    assert "自転車" in heads
    with pg.expect_download() as dl:
        pg.click("#dl-json")
    d = dl.value
    print("json download:", d.suggested_filename)
    assert d.suggested_filename == "sample-bicycle.json"
    import json
    tree = json.load(open(d.path(), encoding="utf-8-sig"))
    assert tree["name"] == "自転車" and len(tree["children"]) == 6
    b.close()
assert not errors, errors
print("ALL_OK")
