"""Release bench for the README table (median of 3, Chromium).
Shapes: catalogue 32x32 (1,025 nodes), catalogue 100x100 (10,101),
balanced 8^5 (37,449 nodes, sub-pixel cull active)."""
import pathlib, statistics
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "demo.html").as_uri()
JS = """(shape) => {
  let id = 0;
  function leaf() { return { id: 'n' + (id++), name: 'n', value: 1 }; }
  function grp(kids) { const n = { id: 'n' + (id++), name: 'g', children: [] };
    for (let i = 0; i < kids; i++) n.children.push(leaf()); return n; }
  let tree;
  if (shape === 'cat32') { tree = { id: 'root', name: 'root', children: [] };
    for (let i = 0; i < 32; i++) tree.children.push(grp(32)); }
  else if (shape === 'cat100') { tree = { id: 'root', name: 'root', children: [] };
    for (let i = 0; i < 100; i++) tree.children.push(grp(100)); }
  else if (shape === 'fan10') { function build(d) { const n = { id: 'n' + (id++), name: 'n' };
      if (d === 0) { n.value = 1; return n; } n.children = [];
      for (let i = 0; i < 10; i++) n.children.push(build(d - 1)); return n; }
    tree = build(4); }
  else { function build(d) { const n = { id: 'n' + (id++), name: 'n' };
      if (d === 0) { n.value = 1; return n; } n.children = [];
      for (let i = 0; i < 8; i++) n.children.push(build(d - 1)); return n; }
    tree = build(5); }
  const el = document.createElement('div'); document.body.appendChild(el);
  const t0 = performance.now();
  const h = holon.mount(el, tree, {});
  const t1 = performance.now();
  const target = tree.children[3].children ? tree.children[3].children[0].id : tree.children[3].id;
  const t2 = performance.now(); h.focus(tree.children[3].id); const t3 = performance.now();
  return { mount: t1 - t0, focus: t3 - t2, arcs: el.querySelectorAll('.hl-arc').length };
}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto(url)
    pg.wait_for_selector("svg .hl-arc")
    print("ua:", pg.evaluate("navigator.userAgent"))
    for shape in ("cat32", "cat100", "fan10", "bal"):
        ms, fs, arcs = [], [], 0
        for _ in range(3):
            r = pg.evaluate(JS, shape)
            ms.append(r["mount"]); fs.append(r["focus"]); arcs = r["arcs"]
        print(f"{shape}: mount median {statistics.median(ms):.1f} ms, focus median {statistics.median(fs):.1f} ms, arcs {arcs}")
    b.close()
