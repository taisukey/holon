// holon marks / decision list (M3): logic checks, incl. the id
// preservation ohgi's v0.7.0 bug warned about.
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

// fromRows keeps ids -> marks key on ids
const rows = [
  { id: "eng", parent: "", name: "Engine" },
  { id: "pis", parent: "eng", name: "Piston", value: 1 },
  { id: "rng", parent: "eng", name: "Rings", value: 3 },
];
const tree = holon.fromRows(rows);
eq("fromRows keeps id", tree.children[0].id, "pis");
const list = holon.decisionList(tree, { pis: "flag", rng: "decided" });
eq("list length", list.length, 2);
eq("list[0]", [list[0].key, list[0].name, list[0].mark, list[0].share], ["pis", "Piston", "flag", 0.25]);
eq("list[1] path", list[1].path, "Engine/Rings");

// fromCSV keeps ids too
const csvTree = holon.fromCSV("id,parent,name,value\na,,Root,\nb,a,Kid,2\n");
eq("fromCSV keeps id", csvTree.children[0].id, "b");
eq("csv key", holon.decisionList(csvTree, { b: "rejected" })[0].key, "b");

// id-less tree -> key falls back to the name path
const plain = { name: "R", children: [{ name: "x", value: 1 }, { name: "y", value: 1 }] };
const l2 = holon.decisionList(plain, { "R/y": "flag" });
eq("name-path key", [l2.length, l2[0].key, l2[0].share], [1, "R/y", 0.5]);

// unknown marks are ignored; input tree is not mutated
eq("unknown mark ignored", holon.decisionList(plain, { "R/x": "bogus" }).length, 0);
eq("input untouched", plain._total, undefined);

// CSV export shape
const csv = holon.marksToCSV(list);
eq("csv head", csv.split("\n")[0], "key,name,path,mark,share");
eq("csv row", csv.split("\n")[1], "pis,Piston,Engine/Piston,flag,0.25");

console.log(fails ? fails + " FAILURES" : "all passed");
process.exit(fails ? 1 : 0);
