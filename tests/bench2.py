"""Worst-case bench: a wide tree tuned so nearly every arc survives the
sub-pixel cull (220 x 220). Run in Chromium."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "demo.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")
    out = pg.evaluate("""() => {
      let id = 0;
      function build(d, br) {
        const n = { id: 'n' + (id++), name: 'n' };
        if (d === 0) { n.value = 1; return n; }
        n.children = [];
        for (let i = 0; i < br; i++) n.children.push(build(d - 1, br));
        return n;
      }
      const tree = build(2, 220);
      const el = document.createElement('div');
      document.body.appendChild(el);
      const t0 = performance.now();
      const h = holon.mount(el, tree, {});
      const t1 = performance.now();
      const arcs = el.querySelectorAll('.hl-arc').length;
      const mid = tree.children[3].id;
      window._nodes = id;
      const t2 = performance.now();
      h.focus(mid);
      const t3 = performance.now();
      return { mount: t1 - t0, focus: t3 - t2, nodes: window._nodes, arcs,
               arcsAfter: el.querySelectorAll('.hl-arc').length,
               ua: navigator.userAgent };
    }""")
    print(out)
    b.close()
