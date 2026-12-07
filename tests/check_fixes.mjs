// holon v0.5.1 regression checks for the Sonnet review findings.
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../holon.js", import.meta.url), "utf8");
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const H = sandbox.holon;

let fails = 0;
function ok(name, cond, extra) {
  console.log((cond ? "ok   " : "FAIL ") + name + (cond ? "" : " " + JSON.stringify(extra)));
  if (!cond) fails++;
}

// major-2A: headerless CSV whose first row contains "id" inside a word
const t1 = H.fromCSV("fluid,,Fluid system,\nf1,fluid,Pump,3\n");
ok("2A headerless fluid kept", t1.name === "Fluid system" && t1.children[0].name === "Pump", t1);

// major-2B: alias header (Code/Qty) is recognised, header row is not data
const t2 = H.fromCSV("Code,Parent,Name,Qty\neng,,Engine,\npis,eng,Piston,2\n");
ok("2B alias header", t2.name === "Engine" && t2.children.length === 1 && t2.children[0].name === "Piston", t2);

// major-3: an inch quote mid-cell must not swallow the following rows
const t3 = H.fromCSV('id,parent,name,value\neng,,Engine,\np1,eng,Pipe 5" dia,2\np2,eng,Bolt,1\n');
ok("inch quote rows survive", t3.children.length === 2 && t3.children[1].name === "Bolt", t3);
ok("inch name kept", t3.children[0].name.includes('5"'), t3.children[0].name);

// hand-written CSV with spaces still joins parent/child
const t4 = H.fromCSV("id, parent, name, value\neng, , Engine, \npis, eng, Piston, 2\n");
ok("spaced cells trimmed", t4.name === "Engine" && t4.children.length === 1, t4);

// diff: float noise in a summed total is not a change
// (0.1+0.2+0.3 = 0.6000000000000001 vs 0.3+0.2+0.1 = 0.6, same leaves)
const fa = { name: "R", children: [{ name: "P", children: [{ name: "x", value: 0.1 }, { name: "y", value: 0.2 }, { name: "z", value: 0.3 }] }] };
const fb = { name: "R", children: [{ name: "P", children: [{ name: "z", value: 0.3 }, { name: "y", value: 0.2 }, { name: "x", value: 0.1 }] }] };
const fd = H.diffTrees(fa, fb);
ok("float tolerance", fd.summary.changed === 0, fd.summary);

// decisionList on a merged tree: ghosts are excluded, shares are B-based
const a5 = { name: "R", children: [{ name: "keep", value: 2 }, { name: "drop", value: 2 }] };
const b5 = { name: "R", children: [{ name: "keep", value: 4 }] };
const m5 = H.diffTrees(a5, b5).tree;
const rows5 = H.decisionList(m5, { "R/drop": "flag", "R/keep": "decided" });
ok("ghost excluded from list", rows5.length === 1 && rows5[0].name === "keep", rows5);
ok("share is B-based", rows5.length === 1 && rows5[0].share === 1, rows5);

// marks: a key like "constructor" must not pick up inherited values
const rows6 = H.decisionList({ name: "constructor", value: 1 }, {});
ok("constructor key safe", rows6.length === 0, rows6);

// negative / infinite leaf values clamp to 0 instead of breaking geometry
const t7 = H.fromRows([
  { id: "r", parent: "", name: "R" },
  { id: "n", parent: "r", name: "Neg", value: -5 },
  { id: "p", parent: "r", name: "Pos", value: 5 },
]);
const rows7 = H.decisionList(t7, { p: "flag" });
ok("negative clamped (share of Pos is 1)", rows7.length === 1 && rows7[0].share === 1, rows7);

console.log(fails ? fails + " FAILURES" : "all passed");
process.exit(fails ? 1 : 0);
