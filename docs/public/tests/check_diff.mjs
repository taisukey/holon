// holon composition diff (M1): diffTrees logic checks.
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../holon.js", import.meta.url), "utf8");
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const holon = sandbox.holon;

let fails = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? "ok   " : "FAIL ") + name + " got=" + JSON.stringify(got) + (ok ? "" : " want=" + JSON.stringify(want)));
  if (!ok) fails++;
}

const A = { id: "eng", name: "Engine", children: [
  { id: "cyl", name: "Cylinder", children: [
    { id: "pis", name: "Piston", value: 1 },
    { id: "rng", name: "Rings", value: 2 } ] },
  { id: "hed", name: "Head", value: 3 },
  { id: "cas", name: "Case", value: 4 } ] };
const B = { id: "eng", name: "Engine", children: [
  { id: "cyl", name: "Cylinder", children: [
    { id: "pis", name: "Piston", value: 1 },
    { id: "rng", name: "Rings", value: 3 } ] },
  { id: "hed", name: "Head", value: 3 },
  { id: "tur", name: "Turbo", value: 2 } ] };

const { tree, summary } = holon.diffTrees(A, B);
// rings 2->3 (one change, counted once at cylinder), case gone, turbo new
eq("summary", summary, { added: 1, removed: 1, changed: 1 });
eq("root diff", tree._diff, "changed"); // 10 -> 9
eq("root totalB", tree._totalB, 9);
const byName = {};
(function walk(n) { byName[n.name] = n; (n.children || []).forEach(walk); })(tree);
eq("rings changed", byName["Rings"]._diff, "changed");
eq("rings prevTotal", byName["Rings"]._prevTotal, 2);
eq("piston same", byName["Piston"]._diff, "same");
eq("case gone", byName["Case"]._diff, "gone");
eq("case prevTotal", byName["Case"]._prevTotal, 4);
eq("turbo new", byName["Turbo"]._diff, "new");
eq("ghost kept in tree", tree.children.map(c => c.name).includes("Case"), true);

// label matching when ids are absent
const A2 = { name: "R", children: [{ name: "x", value: 1 }, { name: "y", value: 1 }] };
const B2 = { name: "R", children: [{ name: "x", value: 1 }, { name: "z", value: 1 }] };
eq("label match summary", holon.diffTrees(A2, B2).summary, { added: 1, removed: 1, changed: 0 });

// identical trees: no diff
eq("identical", holon.diffTrees(A, A).summary, { added: 0, removed: 0, changed: 0 });

console.log(fails ? fails + " FAILURES" : "all passed");
process.exit(fails ? 1 : 0);
