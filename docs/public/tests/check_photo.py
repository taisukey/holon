"""holon v0.6.0 photo layer: CSV img/href/note columns survive import,
panel thumbnails render, the centre shows the focused part's photo,
and a thumbnail click opens the quick view with its page button."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "demo-photo.html").as_uri()
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 760, "height": 1000})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")
    keep = pg.evaluate("""() => {
      const t = holon.fromCSV("id,parent,name,value,img,href,note\\nr,,R,,a.jpg,#r,top\\nk,r,K,2,b.jpg,#k,leaf");
      return { rootImg: t.img, rootNote: t.note, kidImg: t.children[0].img, kidHref: t.children[0].href };
    }""")
    print("csv fields:", keep)
    assert keep["rootImg"] == "a.jpg" and keep["kidImg"] == "b.jpg" and keep["kidHref"] == "#k"
    thumbs = pg.locator(".hl-detail img.hl-thumb").count()
    print("thumbs at root:", thumbs)
    assert thumbs >= 2, thumbs
    pg.locator("svg .hl-arc[aria-label^='ピストン']").first.click()
    pg.wait_for_timeout(400)
    centre_img = pg.locator("svg .hl-centre image").count()
    print("centre image:", centre_img)
    assert centre_img == 1
    pg.locator(".hl-detail [data-quick-self]").first.click()
    pg.wait_for_timeout(300)
    assert pg.locator(".hl-quick").is_visible()
    title = pg.locator(".hl-qcard h4").inner_text()
    btn = pg.locator(".hl-qbtn").get_attribute("href")
    print("quick:", title, "->", btn)
    assert "ピストン" in title and btn == "#part-piston"
    pg.locator("main").screenshot(path=str(root / "tests" / "shots" / "photo.png"))
    b.close()
assert not errors, errors
print("ALL_OK")
