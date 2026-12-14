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

// negative / non-numeric leaf values throw (0.6.1: no silent data loss)
let threw7 = false;
try {
  H.fromRows([
    { id: "r", parent: "", name: "R" },
    { id: "n", parent: "r", name: "Neg", value: -5 },
    { id: "p", parent: "r", name: "Pos", value: 5 },
  ]);
} catch (e) { threw7 = /bad value/.test(e.message); }
ok("negative leaf value throws", threw7);

// ---- round 2 (v0.5.3) ----
// A1: a "weight" header is an alias in both detection and column lookup
const w1 = H.fromCSV("id,parent,name,weight\nr,,Root,\na,r,A,3\nb,r,B,1");
ok("A1 weight column read", w1.children.length === 2 && w1.children[0].value === 3, w1);
// A2: "Parent ID" (with a space) normalises to the parent column
const w2 = H.fromCSV("ID,Parent ID,Name,Qty\nr,,Root,\na,r,A,3\nb,r,B,1");
ok("A2 Parent ID header", w2.name === "Root" && w2.children.length === 2, w2);
// A3: BOM + quoted header still finds the id column
const w3 = H.fromCSV("\uFEFF\"id\",\"parent\",\"name\",\"value\"\nr,,Root,\na,r,A,3");
ok("A3 BOM quoted header", w3.name === "Root" && w3.children.length === 1, w3);
// A4: a header with no id column throws instead of returning an empty tree
let threw = false;
try { H.fromCSV("Part No,Parent,Description,Qty\nr,,Root,\na,r,A,3"); } catch (e) { threw = /lacks id/.test(e.message); }
ok("A4 missing id column throws", threw);
// M4: duplicate ids and parent cycles throw
threw = false;
try { H.fromRows([{ id: "a", name: "A1", value: 1 }, { id: "a", name: "A2", value: 2 }]); } catch (e) { threw = /duplicate/.test(e.message); }
ok("M4 duplicate id throws", threw);
threw = false;
try { H.fromRows([{ id: "a", parent: "b", name: "A", value: 1 }, { id: "b", parent: "a", name: "B" }]); } catch (e) { threw = /cycle/.test(e.message); }
ok("M4 parent cycle throws", threw);
// M8: spreadsheet formula guard in marksToCSV
const csv = H.marksToCSV([{ key: "k", name: "=2+2", path: "R/=2+2", mark: "flag", share: 0.5 }]);
ok("M8 formula guard", csv.includes("'=2+2"), csv);
// a node named "constructor" can carry a colour and a mark lookup safely
const rowsC = H.decisionList({ name: "R", children: [{ name: "constructor", value: 1 }] }, { "R/constructor": "constructor" });
ok("mark value 'constructor' is not a mark", rowsC.length === 0, rowsC);

console.log(fails ? fails + " FAILURES" : "all passed");
process.exit(fails ? 1 : 0);

// unknown parents and empty input are named, never silently re-rooted
assert.throws(() => holon.fromRows([{ id: "a", parent: "ghost", name: "A", value: 1 }]), /unknown parent "ghost"/);
assert.throws(() => holon.fromRows([]), /no rows/);
assert.throws(() => holon.fromCSV(""), /no rows/);
assert.throws(() => holon.fromCSV("id,parent,name,value\n"), /no rows/);

// DS review 5: empty-id rows throw, import validates values, ids keep type
assert.throws(() => holon.fromRows([{ id: "a", name: "A", value: 1 }, { id: "", parent: "a", name: "B", value: 2 }]), /row without id/);
assert.throws(() => holon.fromRows([null]), /row without id/);
assert.throws(() => holon.fromCSV("id,parent,name,value\na,,A,\n, ,Orphan,5\n"), /row without id/);
assert.throws(() => holon.fromCSV("a,,A,\nb,a,B,abc\n"), /bad value/);
assert.throws(() => holon.fromCSV("a,,A,\nb,a,B,-5\n"), /bad value/);
assert.strictEqual(holon.fromRows([{ id: 0, name: "Z", value: 1 }]).id, 0);
assert.strictEqual(holon.diffTrees({ name: "R", value: 1 }, { name: "R", value: 2 }).summary.changed, 1);
assert.strictEqual(holon.fromRows([
  { id: "__root__", name: "Real", value: 1 },
  { id: "x", name: "X", value: 2 }
]).id, "__root_2__");

// Muse 10-loop inspection
assert.throws(() => holon.fromCSV("id,parent,name,value\na,,A,1,EXTRA"), /extra cells/);
assert.throws(() => holon.fromCSV("id,id,name,value\na,b,A,1"), /duplicate CSV column/);
assert.throws(() => holon.diffTrees(null, { name: "R", value: 1 }), /needs a tree/);
assert.throws(() => holon.decisionList(null, {}), /needs a tree/);

// parallel 10-loop findings
assert.throws(() => holon.fromRows([{ id: "a", name: "A", value: true }]), /bad value/);
assert.throws(() => holon.fromRows([{ id: "a", name: "A", value: "0x10" }]), /bad value/);
assert.throws(() => holon.decisionList({ name: "R", children: [{ name: "x", value: 1e308 }, { name: "y", value: 1e308 }] }, {}), /total overflow/);
assert.ok(holon.marksToCSV([{ key: "\t=cmd", name: " =cmd", path: "\r=cmd", mark: "flag", share: 1 }]).includes("'\t=cmd"));
assert.throws(() => {
  const nodes = [], edges = [];
  for (let i = 0; i < 25; i++) {
    nodes.push({ id: "a" + i }, { id: "b" + i });
    if (i) edges.push({ from: "a" + (i - 1), to: "a" + i }, { from: "a" + (i - 1), to: "b" + i }, { from: "b" + (i - 1), to: "a" + i });
  }
  holon.fromKeifu({ nodes, edges });
}, /too many occurrences/);
