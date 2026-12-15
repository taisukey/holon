// fromKeifu checks: keifu grammar { nodes, edges } in, tree out.
// A shared child keeps its own id at every occurrence; bad shapes
// throw instead of silently dropping data.
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert";

const src = fs.readFileSync(new URL("../holon.js", import.meta.url), "utf8");
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const H = sandbox.holon;

const data = {
  nodes: [
    { id: "proj", label: "Project" }, { id: "eng", label: "Engine" },
    { id: "pst", label: "Piston" }, { id: "crk", label: "Crankshaft" },
    { id: "clip", label: "Circlip" }
  ],
  edges: [
    { from: "proj", to: "eng" }, { from: "eng", to: "pst" }, { from: "eng", to: "crk" },
    { from: "pst", to: "clip", qty: 2 }, { from: "crk", to: "clip", qty: 3 }
  ]
};
const tree = H.fromKeifu(data);
assert.equal(tree.name, "Project", "root");
const eng = tree.children[0];
assert.equal(eng.children.length, 2, "two children");
// shared child appears once per parent, id preserved, leaf value = qty product
assert.equal(eng.children[0].children[0].id, "clip", "id kept under piston");
assert.equal(eng.children[1].children[0].id, "clip", "id kept under crank");
assert.equal(eng.children[0].children[0].value, 2, "qty via piston");
assert.equal(eng.children[1].children[0].value, 3, "qty via crank");

// a mark on the logical part lists every occurrence, path tells them apart
const rows = H.decisionList(tree, { clip: "flag" });
assert.equal(rows.length, 2, "two occurrence rows");
assert.deepEqual(rows.map((r) => r.key), ["clip", "clip"]);
assert.deepEqual(rows.map((r) => r.path), [
  "Project/Engine/Piston/Circlip",
  "Project/Engine/Crankshaft/Circlip"
]);

// falsy-but-real ids survive
const zero = H.fromKeifu({
  nodes: [{ id: 0, label: "Zero" }, { id: 1, label: "One" }],
  edges: [{ from: 0, to: 1, qty: 4 }]
});
assert.equal(zero.id, 0);
assert.equal(zero.children[0].value, 4);

// several roots are gathered under one synthetic root
const forest = H.fromKeifu({
  nodes: [{ id: "__root__", label: "Taken" }, { id: "b", label: "B" }],
  edges: []
});
assert.notEqual(forest.id, "__root__", "synthetic root id does not collide");
assert.equal(forest.children.length, 2);

// no silent data loss: every bad shape throws, naming the culprit
assert.throws(() => H.fromKeifu({}), /needs \{ nodes, edges \}/, "guard");
assert.throws(
  () => H.fromKeifu({ nodes: [{ id: "a", label: "A" }], edges: [{ from: "a", to: "a" }] }),
  /cycle|no root/, "self cycle");
assert.throws(
  () => H.fromKeifu({ nodes: [{ label: "No id" }], edges: [] }),
  /node without id/, "missing id");
assert.throws(
  () => H.fromKeifu({ nodes: [{ id: "a", label: "Alpha" }, { id: "a", label: "Alpha2" }], edges: [] }),
  /duplicate id "a"/, "duplicate node id");
assert.throws(
  () => H.fromKeifu({ nodes: [{ id: "a", label: "A" }], edges: [{ from: "a", to: "ghost" }] }),
  /unknown endpoint "a" -> "ghost"/, "missing endpoint");
assert.throws(
  () => H.fromKeifu({
    nodes: [{ id: "root", label: "Root" }, { id: "x", label: "X" }, { id: "y", label: "Y" }],
    edges: [{ from: "x", to: "y" }, { from: "y", to: "x" }]
  }),
  /unreachable node "x"/, "disconnected cycle");
/* core semantics (conformance fixture): duplicate edges are kept
   as written and each one counts; qty zero is allowed. */
{
  const t = H.fromKeifu({
    nodes: [{ id: "a", label: "A" }, { id: "b", label: "B" }],
    edges: [{ from: "a", to: "b", qty: 2 }, { from: "a", to: "b", qty: 3 }]
  });
  assert.equal(t.children.length, 2, "duplicate edge kept twice");
  assert.equal(t.children[0].value + t.children[1].value, 5, "each duplicate counts");
  const z = H.fromKeifu({
    nodes: [{ id: "a", label: "A" }, { id: "b", label: "B" }],
    edges: [{ from: "a", to: "b", qty: 0 }]
  });
  assert.equal(z.children[0].value, 0, "qty zero allowed");
}
for (const qty of [-2, "two", Infinity, NaN]) {
  assert.throws(
    () => H.fromKeifu({
      nodes: [{ id: "a", label: "A" }, { id: "b", label: "B" }],
      edges: [{ from: "a", to: "b", qty }]
    }),
    /bad qty/, "bad qty " + String(qty));
}

// deep graphs fail with a named error, not a stack overflow
const deepNodes = [], deepEdges = [];
for (let i = 0; i < 5000; i++) {
  deepNodes.push({ id: "n" + i, label: "N" + i });
  if (i) deepEdges.push({ from: "n" + (i - 1), to: "n" + i });
}
assert.throws(() => H.fromKeifu({ nodes: deepNodes, edges: deepEdges }), /too deep/, "depth guard");

console.log("check_fromkeifu: ok");
