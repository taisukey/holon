// holon.fromRows / holon.fromCSV checks (node, no DOM needed)
import { readFileSync } from "node:fs";
import vm from "node:vm";

const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(readFileSync(new URL("../holon.js", import.meta.url), "utf8"), sandbox);
const holon = sandbox.holon;
if (!holon || typeof holon.fromRows !== "function" || typeof holon.fromCSV !== "function") {
  throw new Error("fromRows/fromCSV missing");
}

let fails = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? "ok   " : "FAIL ") + name + (ok ? "" : ` got=${JSON.stringify(got)} want=${JSON.stringify(want)}`));
  if (!ok) fails++;
}
function total(node) {
  if (!node.children) return +node.value || 0;
  return node.children.reduce((s, k) => s + total(k), 0);
}

// 1. BOM-shaped rows: engine -> cylinder -> piston(1), rings(2); engine -> crank(3)
const tree = holon.fromRows([
  { id: "eng", parent: "", name: "エンジン ASSY" },
  { id: "cyl", parent: "eng", name: "シリンダー" },
  { id: "pis", parent: "cyl", name: "ピストン", value: 1 },
  { id: "rng", parent: "cyl", name: "リング", value: 2 },
  { id: "crk", parent: "eng", name: "クランク", value: 3 },
]);
eq("root is eng", tree.id, "eng");
eq("root total = 1+2+3", total(tree), 6);
eq("cylinder total = 3", total(tree.children[0]), 3);
eq("inner node value pruned", tree.children[0].value, undefined);
eq("leaf keeps no children key", "children" in tree.children[1], false);

// 2. CSV with header (quoted name containing a comma)
const csv = 'id,parent,name,value\neng,,エンジン ASSY,\ncyl,eng,"シリンダー, 鋳鉄",\npis,cyl,ピストン,1\nrng,cyl,リング,2\n';
const t2 = holon.fromCSV(csv);
eq("csv root", t2.id, "eng");
eq("csv quoted name", t2.children[0].name, "シリンダー, 鋳鉄");
eq("csv total", total(t2), 3);

// 3. CSV without header, default column order id,parent,name,value
const t3 = holon.fromCSV("a,,A,\nb,a,B,5\n");
eq("headerless csv total", total(t3), 5);

// 4. Multiple roots get wrapped
const t4 = holon.fromRows([
  { id: "x", parent: "", name: "X", value: 1 },
  { id: "y", parent: "", name: "Y", value: 2 },
]);
eq("multi-root wrapped", [t4.id, t4.children.length, total(t4)], ["__root__", 2, 3]);

// 5. version
eq("version", holon.version, "0.5.0");

console.log(fails ? `\n${fails} FAILURES` : "\nall passed");
process.exit(fails ? 1 : 0);
