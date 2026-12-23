"""Shared-child occurrence identity: the same logical id may appear
under several parents (fromKeifu), and every entrance — arc, panel
row, thumbnail, hash, focus(path) — must land on the occurrence that
was actually chosen, while marks stay on the logical part."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "tests" / "occurrence_fixture.html").as_uri()
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 760, "height": 1100})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url)
    pg.wait_for_selector("#shared svg .hl-arc")

    def focus_state():
        return pg.evaluate("""() => {
          const f = window.h.getFocus();
          return { id: f._id, parent: f._parent ? f._parent._id : null,
                   hash: window.location.hash };
        }""")

    # arc click: the first Circlip arc is the piston-side occurrence
    clips = pg.locator("#shared svg .hl-arc[aria-label^='Circlip']")
    assert clips.count() == 2, clips.count()
    clips.nth(0).click()
    pg.wait_for_timeout(200)
    st = focus_state()
    print("arc click piston clip:", st)
    assert st["id"] == "clip" and st["parent"] == "pst", st
    assert st["hash"] == "#f=eng/pst/clip", st

    # stepping out returns to the piston, not to an id lookup
    pg.evaluate("window.h.up()")
    st = focus_state()
    print("up:", st)
    assert st["id"] == "pst", st

    # panel row: Circlip under the piston focuses that occurrence
    pg.locator("#shared .hl-detail button[data-focus]").filter(has_text="Circlip").first.click()
    pg.wait_for_timeout(200)
    st = focus_state()
    print("panel click piston clip:", st)
    assert st["id"] == "clip" and st["parent"] == "pst", st

    # a bare ambiguous id names no occurrence: focus does not move
    pg.evaluate("window.h.reset()")
    pg.evaluate("window.h.focus('clip')")
    st = focus_state()
    print("ambiguous focus('clip'):", st)
    assert st["id"] == "eng", st

    # the path form names one occurrence exactly
    pg.evaluate("window.h.focus(['eng', 'crk', 'clip'])")
    st = focus_state()
    print("focus path crank clip:", st)
    assert st["id"] == "clip" and st["parent"] == "crk", st
    assert st["hash"] == "#f=eng/crk/clip", st

    # select follows the same rule
    pg.evaluate("window.h.reset(); window.h.select(['eng', 'pst', 'clip'])")
    headline = pg.locator("#shared .hl-detail h3").inner_text()
    print("select path headline:", headline)
    assert "Circlip" in headline, headline

    # marks belong to the logical part: both occurrences are listed
    pg.evaluate("window.h.focus(['eng', 'pst'])")
    pg.locator("#shared .hl-detail .hl-mark").first.click()
    pg.wait_for_timeout(200)
    marks = pg.evaluate("window.marks")
    rows = pg.locator("#shared .hl-marks li").count()
    print("marks:", marks, "decision rows:", rows)
    assert marks == {"clip": "flag"}, marks
    assert rows == 2, rows

    # thumbnail quick view opens the chosen occurrence (manual tree)
    pg.evaluate("window.manual.focus(['root', 'right'])")
    pg.locator("#manual .hl-detail [data-quick]").first.click()
    pg.wait_for_timeout(200)
    note = pg.locator("#manual .hl-qcard").inner_text()
    print("quick view:", note.replace("\n", " / "))
    assert "right occurrence" in note, note

    b.close()

assert not errors, errors
print("ALL_OK")
