/* holon — every part is a whole. Zero-dependency single-file
   sunburst; any node can be focused as the whole. ES5 on purpose. */
(function (global) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var MARK_GLYPH = { flag: "？", decided: "✓", rejected: "×" };
  function mkEl(tag) { return document.createElement(tag); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function glyphOf(m) { return typeof m === "string" && has(MARK_GLYPH, m) ? MARK_GLYPH[m] : null; } // own keys only
  var MARK_ORDER = [null, "flag", "decided", "rejected"];
  var MARK_STRING = { flag: "markFlag", decided: "markDecided", rejected: "markRejected" };
  var PALETTE = ["#a3762a", "#5f7d95", "#6d8155", "#8a6472", "#7a6a9a", "#4f7d74", "#9a5a3c", "#5c6b8a"];
  var STRINGS = {
    reset: "Back to the whole",
    upHint: "Press the centre to step out",
    shareOfWhole: "{pct} of the current whole",
    shareOfRoot: "{pct} of the root",
    parts: "parts",
    focus: "Make this the whole",
    up: "Step out",
    pareto: "{pct} of the whole is in these {n} branches",
    diffSummary: "Diff vs previous",
    added: "added",
    removed: "removed",
    changed: "changed",
    before: "was",
    decisionList: "Decision list",
    occurrences: "Used in {n} places", here: "this place",
    progress: "{done} of {total} settled",
    openPage: "Open part page",
    closeBtn: "Close",
    quickView: "Quick view",
    markNone: "no mark", markFlag: "flag", markDecided: "decided", markRejected: "rejected",
    exportCSV: "Export CSV",
    exportJSON: "Export JSON",
    colon: ": ", parenOpen: " (", parenClose: ")", sep: " / ", midSep: ", "
  };
  var cssDone = false;
  function injectCSS() {
    if (cssDone) return; cssDone = true;
    var s = mkEl("style");
    s.textContent = [
      ".hl{position:relative;font-size:13px;line-height:1.55;color:var(--hl-fg,#151516);font-family:var(--hl-font,system-ui,sans-serif)}",
      ".hl *{box-sizing:border-box}",
      ".hl button{font:inherit;cursor:pointer}",
      ".hl-bar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}",
      ".hl-crumbs{display:flex;gap:4px;align-items:center;flex-wrap:wrap;flex:1}",
      ".hl-crumbs button,.hl-bar>button,.hl-actions button{padding:4px 10px;border:1px solid var(--hl-border,#15151633);border-radius:99px;background:transparent;color:inherit}",
      ".hl-crumbs button[aria-current='true']{background:var(--hl-fg,#151516);color:var(--hl-bg,#f7f7f8);border-color:transparent}",
      ".hl svg{display:block;margin:0 auto;max-width:100%;height:auto}",
      ".hl-arc{cursor:pointer;stroke:var(--hl-bg,#f7f7f8);stroke-width:1.5}",
      ".hl-arc:focus{outline:none;stroke:var(--hl-fg,#151516);stroke-width:2.5}",
      ".hl-lab{fill:#f7f7f8;font-size:11.5px;text-anchor:middle;pointer-events:none}",
      ".hl-centre{cursor:pointer}",
      ".hl-centre text{fill:#f7f7f8;text-anchor:middle;pointer-events:none}",
      ".hl-sr{position:absolute;width:1px;height:1px;overflow:hidden}",
      ".hl-thumb{width:28px;height:28px;border-radius:7px;vertical-align:-9px;margin-right:7px;border:1px solid var(--hl-border,#15151622);object-fit:cover}",
      ".hl-thumbbtn{padding:0;border:0;background:none}",
      ".hl-quick{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#f7f7f8cc;z-index:5}",
      ".hl-qcard{background:#fff;border:1px solid var(--hl-border,#15151633);border-radius:14px;padding:16px;width:280px;box-shadow:0 10px 32px #15151630}",
      ".hl-qcard img{width:100%;height:180px;object-fit:contain;border:1px solid var(--hl-border,#15151633);border-radius:9px;background:#f7f7f8;padding:8px}",
      ".hl-qcard h4{margin:10px 0 4px;font-size:15px}",
      ".hl-qcard p{margin:2px 0;color:var(--hl-muted,#55555c);font-size:12.5px}",
      ".hl-qrow{display:flex;gap:8px;margin-top:12px}",
      ".hl-qbtn{flex:1;text-align:center;font:inherit;padding:7px 10px;border-radius:99px;background:var(--hl-fg,#151516);color:var(--hl-bg,#f7f7f8);text-decoration:none;border:none;cursor:pointer}",
      ".hl-qclose{padding:7px 12px;border-radius:99px;background:transparent;border:1px solid var(--hl-border,#15151633);color:inherit}",
      ".hl-detail{border-top:1px solid var(--hl-border,#15151622);margin-top:10px;padding-top:10px}",
      ".hl-detail h3{margin:0 0 4px;font-size:15px}",
      ".hl-pareto,.hl-diffsum{font-weight:600;color:var(--hl-fg,#151516)!important}",
      ".hl-gone{stroke-dasharray:4 3}",
      ".hl-mark{background:none;border:1px solid var(--hl-border,#15151633);border-radius:99px;min-width:22px;height:22px;line-height:1;color:inherit;padding:0 4px}",
      ".hl-mark[data-m='flag']{color:#e8481f;border-color:#e8481f}",
      ".hl-mark[data-m='rejected']{color:#8a8a90}",
      ".hl-marks{border-top:1px solid var(--hl-border,#15151622);margin-top:10px;padding-top:8px}",
      ".hl-marks li{display:flex;justify-content:space-between;gap:12px;padding:3px 0}",
      ".hl-note,.hl-detail p{margin:2px 0;color:var(--hl-muted,#55555c)}",
      ".hl-detail ul,.hl-marks ul{margin:6px 0 0;padding:0;list-style:none}",
      ".hl-detail li{display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-bottom:1px solid var(--hl-border,#15151614)}",
      ".hl-detail li button{background:none;border:none;color:inherit;padding:0;text-align:left}",
      ".hl-actions{display:flex;gap:6px;margin-top:8px}"
    ].join("");
    document.head.appendChild(s);
  }

  function fmtPct(x) { return (Math.round(x * 1000) / 10).toFixed(1) + "%"; }
  function tooDeep(n, d) { // guards the recursive passes
    if (!n || d > 2000) return d > 2000;
    var ks = n.children || [];
    for (var i = 0; i < ks.length; i++) if (tooDeep(ks[i], d + 1)) return true;
    return false;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function leafValue(v) {
    if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) return 0;
    if (typeof v !== "number" && typeof v !== "string") throw new Error("holon: bad value");
    if (typeof v === "string" && !/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(v.trim())) throw new Error("holon: bad value");
    var num = +v;
    if (!isFinite(num) || num < 0) throw new Error("holon: bad value");
    return num;
  }
  function safeHref(h) {
    if (!h) return null;
    var t = String(h).replace(/[\u0000-\u001f\u007f]/g, "").replace(/^\s+/, "");
    if (/^[\\/]{2}/.test(t) && !/^\/\//.test(t)) return null;
    if (/^(https?:)?\/\//i.test(t)) return t;
    if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null;
    return t;
  }

  function mount(el, data, opts) {
    opts = opts || {};
    injectCSS();
    var strings = {};
    for (var k in STRINGS) strings[k] = (opts.strings && has(opts.strings, k)) ? opts.strings[k] : STRINGS[k];
    var palette = opts.palette || PALETTE;
    if (!palette.length) throw new Error("holon: palette must not be empty");
    var size = opts.size == null ? 560 : opts.size;
    if (!isFinite(size) || size <= 0) throw new Error("holon: bad size");

    var root = null, byId = Object.create(null), dupId = Object.create(null), occ = Object.create(null), focus = null, selected = null, diffSum = null;
    var marksOn = !!opts.marks, marks = Object.create(null); // null proto
    var restoreArc = null, restoreChip = -1, restoreBtn = null; // focus restore (A11y)
    if (opts.marks) for (var mk in opts.marks) if (glyphOf(opts.marks[mk])) marks[mk] = opts.marks[mk];
    function keyOfNode(node) {
      if (node.id != null && node.id !== "") return String(node.id);
      return pathTo(node).map(function (n) { return n.label || n.name || ""; }).join("/"); // same key as decisionList
    }
    function cycleMark(key, chipIndex) {
      var cur = marks[key] || null;
      var next = MARK_ORDER[(MARK_ORDER.indexOf(cur) + 1) % MARK_ORDER.length];
      if (next) marks[key] = next; else delete marks[key];
      if (opts.marks && typeof opts.marks === "object") { // updated in place
        try {
          if (next) Object.defineProperty(opts.marks, key, { value: next, enumerable: true, configurable: true, writable: true });
          else delete opts.marks[key];
        } catch (e) { /* frozen marks: onMark still works */ }
      }
      if (opts.onMark) { var snap = {}; for (var sk in marks) Object.defineProperty(snap, sk, { value: marks[sk], enumerable: true, configurable: true, writable: true }); opts.onMark(key, next, snap); }
      restoreChip = chipIndex;
      render();
    }

    function index(node, parent, path) {
      node._id = node.id != null ? String(node.id) : path;
      node._label = node.label || node.name || node._id;
      node._parent = parent;
      // _id repeats per occurrence; node object is identity.
      if (has(byId, node._id)) dupId[node._id] = true; else byId[node._id] = node;
      (occ[node._id] = occ[node._id] || []).push(node);
      var kids = node.children || [], total = 0, i;
      if (!kids.length) { node._total = leafValue(node.value); }
      else {
        for (i = 0; i < kids.length; i++) { index(kids[i], node, path + "." + i); total += kids[i]._total; }
        node._total = total;
      }
      if (!isFinite(node._total)) throw new Error("holon: bad value (total overflow)");
      return node;
    }
    function resolveRef(ref) {
      if (Array.isArray(ref)) {
        if (!ref.length || !root) return null;
        var ids = ref.map(String), cur = root, i = 0;
        if (ids[0] === root._id) i = 1;
        else if (root._id !== "__root__") return null; // path starts at root; synthetic root may be omitted
        for (; i < ids.length; i++) {
          var kids = cur.children || [], next = null;
          for (var j = 0; j < kids.length; j++) if (kids[j]._id === ids[i]) { next = kids[j]; break; }
          if (!next) return null;
          cur = next;
        }
        return cur;
      }
      var id = String(ref);
      return dupId[id] ? null : (byId[id] || null); // ambiguous id names no occurrence
    }
    function setData(d, initial) {
      if (tooDeep(d, 0)) throw new Error("holon: too deep");
      byId = Object.create(null); dupId = Object.create(null); occ = Object.create(null); diffSum = null;
      var tree;
      if (opts.diff) {
        var res = diffTrees(opts.diff, d);
        tree = res.tree; diffSum = res.summary;
      } else tree = cloneTree(d); // never mutate caller data
      root = index(tree, null, "0");
      if (opts.diff) fixTotals(root);
      focus = root; selected = root;
      render();
      if (!initial) writeHash(); // shared link must survive mount
    }
    // diff: real nodes use B totals, ghosts keep A
    function fixTotals(node) {
      (node.children || []).forEach(fixTotals);
      if (node._diff === "gone") node._total = node._prevTotal || 0;
      else if (node._totalB != null) node._total = node._totalB;
    }

    el.className = (el.className ? el.className + " " : "") + "hl";
    el.innerHTML = "";
    var bar = mkEl("div"); bar.className = "hl-bar";
    var crumbs = mkEl("div"); crumbs.className = "hl-crumbs";
    var resetBtn = mkEl("button"); resetBtn.type = "button"; resetBtn.textContent = strings.reset;
    resetBtn.addEventListener("click", function () { api.reset(); });
    bar.appendChild(crumbs); bar.appendChild(resetBtn);
    var stage = mkEl("div");
    var detail = mkEl("div"); detail.className = "hl-detail";
    var liveEl = mkEl("div");
    liveEl.className = "hl-sr"; liveEl.setAttribute("aria-live", "polite");
    el.appendChild(bar); el.appendChild(stage); el.appendChild(detail); el.appendChild(liveEl);
    var quickEl = mkEl("div"); quickEl.className = "hl-quick"; quickEl.style.display = "none";
    quickEl.setAttribute("role", "dialog"); quickEl.setAttribute("aria-modal", "true");
    el.appendChild(quickEl);
    var quickOpener = null;
    function closeQuick() {
      quickEl.style.display = "none";
      if (quickOpener && quickOpener.focus) quickOpener.focus();
      quickOpener = null;
    }
    function openQuick(node, opener) {
      if (!node) return;
      quickOpener = opener || null;
      var href = safeHref(node.href);
      quickEl.setAttribute("aria-label", node._label);
      quickEl.innerHTML = "<div class='hl-qcard'>" +
        (node.img ? "<img src='" + esc(node.img) + "' alt='" + esc(node._label) + "'>" : "") +
        "<h4>" + esc(node._label) + "</h4>" +
        "<p>" + esc(strings.shareOfRoot.replace("{pct}", fmtPct(rootDenom(node)))) + "</p>" +
        (node.note ? "<p>" + esc(node.note) + "</p>" : "") +
        "<div class='hl-qrow'>" +
        (href ? "<a class='hl-qbtn' href='" + esc(href) + "' target='_blank' rel='noopener'>" + esc(strings.openPage) + "</a>" : "") +
        "<button type='button' class='hl-qclose'>" + esc(strings.closeBtn) + "</button></div></div>";
      quickEl.style.display = "flex";
      var qimg = quickEl.querySelector("img");
      if (qimg) qimg.addEventListener("error", function () { qimg.style.display = "none"; });
      var qclose = quickEl.querySelector(".hl-qclose");
      qclose.addEventListener("click", closeQuick);
      if (qclose.focus) qclose.focus();
    }
    quickEl.addEventListener("click", function (e) { if (e.target === quickEl) closeQuick(); });
    quickEl.addEventListener("keydown", function (e) {
      if (e.key === "Escape" || e.keyCode === 27) closeQuick();
      else if (e.key === "Tab" || e.keyCode === 9) {
        var f = quickEl.querySelectorAll("a[href], button");
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    function pathTo(node) {
      var p = [], cur = node;
      while (cur) { p.unshift(cur); cur = cur._parent; }
      return p;
    }

    function hashFor(node) {
      return "#f=" + pathTo(node).map(function (n) { return encodeURIComponent(n._id); }).join("/");
    }
    function writeHash() {
      if (opts.hash === false || typeof window === "undefined") return;
      var h = hashFor(focus);
      if (window.location.hash === h) return;
      try { window.history.pushState(null, "", h); }
      catch (e) { try { window.location.hash = h; } catch (e2) {} }
    }
    function nodeFromHash() {
      if (opts.hash === false || typeof window === "undefined") return null;
      var m = /^#f=(.+)$/.exec(window.location.hash || "");
      if (!m) return null;
      var ids = m[1].split("/").map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } });
      var cur = root;
      if (!cur || ids[0] !== cur._id) return null;
      for (var i = 1; i < ids.length; i++) {
        var kids = cur.children || [], next = null;
        for (var j = 0; j < kids.length; j++) if (kids[j]._id === ids[i]) { next = kids[j]; break; }
        if (!next) return null;
        cur = next;
      }
      return cur;
    }
    function onHashChange() {
      var n = nodeFromHash();
      if (n) { if (n !== focus) setFocus(n, false); }
      else if (window.location.hash === "" && focus !== root) setFocus(root, false);
    }
    function colorOf(node) {
      if (opts.colors && (has(opts.colors, node._id) || has(opts.colors, node._label))) return opts.colors[node._id] || opts.colors[node._label];
      var cur = node;
      while (cur._parent && cur._parent !== focus) cur = cur._parent;
      var sibs = (focus.children || []);
      for (var i = 0; i < sibs.length; i++) if (sibs[i] === cur) return palette[i % palette.length];
      return "#151516";
    }
    function depthBelow(node, d) {
      var kids = node.children || [], m = d, i;
      for (i = 0; i < kids.length; i++) m = Math.max(m, depthBelow(kids[i], d + 1));
      return m;
    }

    function render() {
      var centreEl = null, restoreCrumbEl = null;
      function tryFocus(elm) { if (elm && elm.focus) elm.focus(); }
      crumbs.innerHTML = "";
      var path = pathTo(focus);
      path.forEach(function (n, i) {
        if (i) { var sep = mkEl("span"); sep.textContent = "›"; crumbs.appendChild(sep); }
        var b = mkEl("button"); b.type = "button"; b.textContent = n._label;
        if (n === focus) b.setAttribute("aria-current", "true");
        if (n === restoreBtn) restoreCrumbEl = b;
        (function (node) {
          b.addEventListener("click", function () { restoreBtn = node; setFocus(node, true); });
        })(n);
        crumbs.appendChild(b);
      });
      resetBtn.style.visibility = focus === root ? "hidden" : "visible";

      stage.innerHTML = "";
      var maxDepth = Math.max(1, Math.min(5, depthBelow(focus, 0))); // cap 5 rings: one deep branch must not thin all
      var R = size / 2 - 6, R0 = Math.min(74, R * 0.24);
      var RW = (R - R0) / maxDepth;
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 " + size + " " + size);
      svg.setAttribute("width", size); svg.setAttribute("height", size);
      svg.setAttribute("role", "group"); // not "img": inner buttons stay reachable
      svg.setAttribute("font-family", "system-ui, sans-serif");
      svg.setAttribute("aria-label", focus._label);
      function pt(r, a) { return [size / 2 + r * Math.cos(a), size / 2 + r * Math.sin(a)]; }
      function arcPath(rIn, rOut, a0, a1) {
        if (a1 - a0 >= Math.PI * 2 - 0.0001) a1 = a0 + Math.PI * 2 - 0.0001;
        var p0 = pt(rOut, a0), p1 = pt(rOut, a1), p2 = pt(rIn, a1), p3 = pt(rIn, a0);
        var large = (a1 - a0) > Math.PI ? 1 : 0;
        return "M" + p0[0].toFixed(1) + "," + p0[1].toFixed(1) +
          " A" + rOut + "," + rOut + " 0 " + large + " 1 " + p1[0].toFixed(1) + "," + p1[1].toFixed(1) +
          " L" + p2[0].toFixed(1) + "," + p2[1].toFixed(1) +
          " A" + rIn + "," + rIn + " 0 " + large + " 0 " + p3[0].toFixed(1) + "," + p3[1].toFixed(1) + " Z";
      }
      function shareOf(kid) { // ghosts included
        var sibs = (kid._parent && kid._parent.children) || [], t = 0, i;
        for (i = 0; i < sibs.length; i++) t += sibs[i]._total;
        return t ? kid._total / t : 0;
      }
      function draw(node, a0, a1, depth) {
        if (depth >= maxDepth) return;
        var kids = node.children || [], a = a0, i;
        // spans use drawn sum, so A-sized ghosts fit
        var dispTotal = 0;
        for (i = 0; i < kids.length; i++) dispTotal += kids[i]._total;
        for (i = 0; i < kids.length; i++) {
          var kid = kids[i];
          var span = (a1 - a0) * (dispTotal ? kid._total / dispTotal : 0);
          var rIn = R0 + depth * RW, rOut = rIn + RW;
          if (span * rOut < 1) { a += span; continue; } // sub-pixel arcs skipped; panel lists them
          var p = document.createElementNS(NS, "path");
          p.setAttribute("d", arcPath(rIn, rOut, a, a + span));
          p.setAttribute("fill", colorOf(kid));
          p.setAttribute("fill-opacity", String(Math.max(0.45, 0.88 - depth * 0.13)));
          p.setAttribute("class", "hl-arc");
          p.setAttribute("stroke", "#f7f7f8"); p.setAttribute("stroke-width", "1.5"); // attributes: exports keep them
          if (kid._diff === "gone") {
            p.setAttribute("fill", "#151516");
            p.setAttribute("fill-opacity", "0.15");
            p.setAttribute("class", "hl-arc hl-gone");
            p.setAttribute("stroke-dasharray", "4 3");
          } else if (kid._diff === "new") {
            p.style.stroke = "#e8481f"; p.style.strokeWidth = "2.5";
          }
          p.setAttribute("tabindex", span * rOut < 8 ? "-1" : "0"); // hair-thin arcs: panel row is the entrance
          p.setAttribute("role", "button");
          p.setAttribute("aria-label", kid._label + " " + fmtPct(shareOf(kid)) +
            (kid._diff === "gone" ? " " + strings.removed : kid._diff === "new" ? " " + strings.added : ""));
          (function (kid2) {
            p.addEventListener("click", function () { restoreArc = kid2; setFocus(kid2, true); });
            p.addEventListener("keydown", function (e) { if (e.repeat) return;
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); restoreArc = kid2; setFocus(kid2, true); }
              else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var sib = sibling(kid2, e.key === "ArrowRight" ? 1 : -1); if (sib) { e.preventDefault(); restoreArc = sib; setFocus(sib, true); } } });
          })(kid);
          var title = document.createElementNS(NS, "title");
          title.textContent = kid._label + " — " + fmtPct(shareOf(kid));
          p.appendChild(title);
          svg.appendChild(p);
          if (span > 0.38 && RW >= 26) {
            var mid = a + span / 2, rm = (rIn + rOut) / 2, pos = pt(rm, mid);
            var t = document.createElementNS(NS, "text");
            t.setAttribute("x", pos[0]); t.setAttribute("y", pos[1] + 4); t.setAttribute("class", "hl-lab");
            t.setAttribute("fill", "#f7f7f8"); t.setAttribute("text-anchor", "middle"); t.setAttribute("font-size", "11.5");
            t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke", "rgba(21,21,22,0.45)"); t.setAttribute("stroke-width", "2.5");
            var lab = kid._label;
            var mg = marksOn ? glyphOf(marks[keyOfNode(kid)]) : null;
            t.textContent = (lab.length > 9 ? lab.slice(0, 8) + "…" : lab) + (mg ? " " + mg : "");
            svg.appendChild(t);
          }
          draw(kid, a, a + span, depth + 1);
          a += span;
        }
      }
      draw(focus, -Math.PI / 2, Math.PI * 1.5, 0);

      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "hl-centre");
      var c = document.createElementNS(NS, "circle");
      var leafFocus = !(focus.children && focus.children.length);
      c.setAttribute("cx", size / 2); c.setAttribute("cy", size / 2);
      c.setAttribute("r", leafFocus ? Math.min(R0 + RW * 2.2, size / 2 - 4) : R0 - 3);
      c.setAttribute("fill", "#151516");
      g.appendChild(c);
      if (focus.img) {
        var cR = leafFocus ? Math.min(R0 + RW * 2.2, size / 2 - 4) : R0 - 3;
        var clip = document.createElementNS(NS, "clipPath"); clip.setAttribute("id", "hlc" + Math.floor(Math.random() * 1e9));
        var cc = document.createElementNS(NS, "circle");
        cc.setAttribute("cx", size / 2); cc.setAttribute("cy", size / 2); cc.setAttribute("r", cR);
        clip.appendChild(cc); svg.appendChild(clip);
        var im = document.createElementNS(NS, "image");
        im.setAttribute("x", size / 2 - cR); im.setAttribute("y", size / 2 - cR);
        im.setAttribute("width", cR * 2); im.setAttribute("height", cR * 2);
        im.setAttribute("clip-path", "url(#" + clip.getAttribute("id") + ")");
        im.setAttribute("preserveAspectRatio", "xMidYMid slice");
        im.setAttribute("href", focus.img);
        im.addEventListener("error", function () { if (im.parentNode) im.parentNode.removeChild(im); });
        g.appendChild(im);
      }
      if (focus._parent) {
        var ring = document.createElementNS(NS, "circle");
        ring.setAttribute("cx", size / 2); ring.setAttribute("cy", size / 2);
        ring.setAttribute("r", (leafFocus ? Math.min(R0 + RW * 2.2, size / 2 - 4) : R0) - 2);
        ring.setAttribute("fill", "none"); ring.setAttribute("stroke", "#e8481f"); ring.setAttribute("stroke-width", "3");
        g.appendChild(ring);
      }
      var lines = String(focus._label).split("\n");
      if (leafFocus) lines.push(fmtPct(root._total ? focus._total / root._total : 0));
      lines.forEach(function (ln, i) {
        var t = document.createElementNS(NS, "text");
        t.setAttribute("x", size / 2); t.setAttribute("y", size / 2 + (i - (lines.length - 1) / 2) * 15 + 4);
        t.setAttribute("font-size", leafFocus ? "15" : "12");
        t.setAttribute("fill", "#f7f7f8"); t.setAttribute("text-anchor", "middle");
        if (focus.img) { t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke", "rgba(21,21,22,0.65)"); t.setAttribute("stroke-width", "3"); }
        var maxChars = leafFocus ? 18 : 8;
        t.textContent = ln.length > maxChars ? ln.slice(0, maxChars - 1) + "…" : ln;
        g.appendChild(t);
      });
      if (focus._parent) {
        centreEl = g;
        g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
        g.setAttribute("aria-label", focus._label + strings.colon + strings.up);
        g.addEventListener("click", function () { api.up(); });
        g.addEventListener("keydown", function (e) { if (e.repeat) return;
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.up(); }
          else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var sib = sibling(focus, e.key === "ArrowRight" ? 1 : -1); if (sib) { e.preventDefault(); restoreArc = sib; setFocus(sib, true); } } });
      }
      svg.appendChild(g);
      stage.appendChild(svg);
      renderDetail();
      if (restoreArc && centreEl && focus === restoreArc) { tryFocus(centreEl); restoreArc = null; }
      if (restoreBtn) {
        if (centreEl && focus === restoreBtn) tryFocus(centreEl);
        else if (restoreCrumbEl) tryFocus(restoreCrumbEl);
        restoreBtn = null;
      }
      if (restoreChip >= 0) {
        var chips = detail.querySelectorAll(".hl-mark");
        if (chips[restoreChip]) tryFocus(chips[restoreChip]);
        restoreChip = -1;
      }
      liveEl.textContent = focus._label + " " + fmtPct(root._total ? focus._total / root._total : 0);
    }

    function paretoLine(n, kids) {
      // Pareto (no ghosts)
      kids = kids.filter(function (k) { return k._diff !== "gone"; });
      if (!kids.length || !n._total) return "";
      var sorted = kids.slice().sort(function (a, b) { return b._total - a._total; });
      var acc = 0, picked = [];
      for (var i = 0; i < sorted.length; i++) {
        acc += sorted[i]._total; picked.push(sorted[i]);
        if (acc / n._total >= 0.8) break;
      }
      if (picked.length >= kids.length) return ""; // all branches needed: no summary
      var names = picked.map(function (k) { return k._label + " " + fmtPct(k._total / n._total); }).join(strings.midSep);
      var head = strings.pareto.replace("{pct}", fmtPct(acc / n._total)).replace("{n}", String(picked.length));
      return "<p class='hl-pareto'>" + esc(head) + esc(strings.colon) + esc(names) + "</p>";
    }

    function wholeDenom(n) { // ghosts: A-side denominators
      var d = (n._diff === "gone" && focus._prevTotal != null) ? focus._prevTotal : focus._total;
      return d ? n._total / d : 0;
    }
    function rootDenom(n) {
      var d = (n._diff === "gone" && root._prevTotal != null) ? root._prevTotal : root._total;
      return d ? n._total / d : 0;
    }
    function sibling(node, dir) {
      var sibs = node._parent ? node._parent.children || [] : [];
      return sibs.length > 1 ? sibs[(sibs.indexOf(node) + dir + sibs.length) % sibs.length] : null;
    }
    function renderDetail() {
      var n = selected || focus;
      var kids = n.children || [];
      var html = "<h3>" + (n.img ? "<button type='button' class='hl-thumbbtn' data-quick-self='1' aria-label='" + esc(strings.quickView + strings.colon + n._label) + "'><img class='hl-thumb' src='" + esc(n.img) + "' alt=''></button>" : "") + esc(n._label) + "</h3>" +
        (n.note ? "<p class='hl-note'>" + esc(n.note) + "</p>" : "") +
        (safeHref(n.href) ? "<p class='hl-note'><a href='" + esc(safeHref(n.href)) + "' target='_blank' rel='noopener'>" + esc(strings.openPage) + "</a></p>" : "") +
        (diffSum ? "<p class='hl-diffsum'>" + esc(strings.diffSummary) + esc(strings.colon) +
          esc(strings.added) + " " + diffSum.added + esc(strings.midSep) +
          esc(strings.removed) + " " + diffSum.removed + esc(strings.midSep) +
          esc(strings.changed) + " " + diffSum.changed + "</p>" : "") +
        "<p>" + esc(strings.shareOfWhole.replace("{pct}", fmtPct(wholeDenom(n)))) +
        esc(strings.sep) + esc(strings.shareOfRoot.replace("{pct}", fmtPct(rootDenom(n)))) +
        (kids.length ? esc(strings.sep) + esc(strings.parts) + " " + kids.length : "") + "</p>" +
        paretoLine(n, kids);
      if (kids.length) {
        html += "<ul>";
        kids.forEach(function (kid) {
          var val;
          if (kid._diff === "gone") val = strings.removed + strings.parenOpen + strings.before + " " + fmtPct(n._prevTotal ? (kid._prevTotal || 0) / n._prevTotal : 0) + strings.parenClose;
          else if (kid._diff === "changed" && n._prevTotal) val = fmtPct(n._total ? kid._total / n._total : 0) + strings.parenOpen + strings.before + " " + fmtPct((kid._prevTotal || 0) / n._prevTotal) + strings.parenClose;
          else if (kid._diff === "new") val = fmtPct(n._total ? kid._total / n._total : 0) + strings.parenOpen + strings.added + strings.parenClose;
          else val = fmtPct(n._total ? kid._total / n._total : 0);
          var chip = "";
          if (marksOn) {
            var kk = keyOfNode(kid), mm = glyphOf(marks[kk]) ? marks[kk] : null;
            chip = "<button type='button' class='hl-mark' data-mark='" + esc(kk) + "' aria-label='" +
              esc(kid._label + " — " + (mm ? strings[MARK_STRING[mm]] : strings.markNone)) + "' title='" + esc(mm ? strings[MARK_STRING[mm]] : strings.markNone) + "'" +
              (mm ? " data-m='" + mm + "'" : "") + ">" + (glyphOf(mm) || "・") + "</button> ";
          }
          html += "<li><span>" + chip + (kid.img ? "<button type='button' class='hl-thumbbtn' data-quick='1' aria-label='" + esc(strings.quickView + strings.colon + kid._label) + "'><img class='hl-thumb' src='" + esc(kid.img) + "' alt=''></button>" : "") + "<button type='button' data-focus='1'>" + esc(kid._label) + "</button></span><span>" +
            esc(val) + "</span></li>";
        });
        html += "</ul>";
      }
      var occs = occ[n._id] || [];
      if (occs.length > 1) {
        html += "<div class='hl-occ'><h3>" + esc(strings.occurrences.replace("{n}", String(occs.length))) + "</h3><ul>";
        occs.forEach(function (o) {
          var path = pathTo(o).map(function (x) { return x._label; }).join(strings.sep);
          html += "<li><span>" + (o === n ? esc(path) + esc(strings.parenOpen + strings.here + strings.parenClose)
            : "<button type='button' data-occ='1'>" + esc(path) + "</button>") + "</span></li>";
        });
        html += "</ul></div>";
      }
      html += "<div class='hl-actions'>";
      if (n !== focus) html += "<button type='button' data-act='focus'>" + esc(strings.focus) + "</button>";
      if (focus._parent) html += "<button type='button' data-act='up'>" + esc(strings.up) + "</button>";
      html += "</div>";
      if (focus._parent) html += "<p>" + esc(strings.upHint) + "</p>";
      if (marksOn) {
        var drows = decisionList(root, marks);
        if (drows.length) {
          var seen = {}, settled = 0, marked = 0;
          drows.forEach(function (r) { if (!seen[r.key]) { seen[r.key] = 1; marked++; if (r.mark !== "flag") settled++; } });
          html += "<div class='hl-marks'><h3>" + esc(strings.decisionList) + strings.parenOpen + drows.length + strings.parenClose + "</h3>" +
            "<p>" + esc(strings.progress.replace("{done}", String(settled)).replace("{total}", String(marked))) + "</p><ul>";
          drows.forEach(function (r) {
            html += "<li><span>" + esc(glyphOf(r.mark) + " " + r.name) + "</span><span>" + fmtPct(r.share) + "</span></li>";
          });
          html += "</ul><div class='hl-actions'><button type='button' data-exp='csv'>" + esc(strings.exportCSV) + "</button>" +
            "<button type='button' data-exp='json'>" + esc(strings.exportJSON) + "</button></div></div>";
        }
      }
      detail.innerHTML = html;
      var btns = detail.querySelectorAll("button[data-focus]");
      for (var i = 0; i < btns.length; i++) (function (b, node) {
        b.addEventListener("click", function () { restoreBtn = node; setFocus(node, true); });
      })(btns[i], kids[i]);
      var occBtns = detail.querySelectorAll("button[data-occ]"), occNodes = (occ[n._id] || []).filter(function (o) { return o !== n; });
      for (var ob = 0; ob < occBtns.length; ob++) (function (b, node) {
        b.addEventListener("click", function () { restoreBtn = node; setFocus(node, true); });
      })(occBtns[ob], occNodes[ob]);
      var acts = detail.querySelectorAll("button[data-act]");
      for (var j = 0; j < acts.length; j++) (function (b) {
        b.addEventListener("click", function () {
          if (b.getAttribute("data-act") === "focus") setFocus(n, true); else api.up();
        });
      })(acts[j]);
      var chips = detail.querySelectorAll("button[data-mark]");
      for (var c = 0; c < chips.length; c++) (function (b, idx) {
        b.addEventListener("click", function () { cycleMark(b.getAttribute("data-mark"), idx); });
      })(chips[c], c);
      var thumbNodes = [];
      if (n.img) thumbNodes.push(n);
      kids.forEach(function (kid) { if (kid.img) thumbNodes.push(kid); });
      var ths = detail.querySelectorAll("[data-quick],[data-quick-self]");
      for (var q = 0; q < ths.length; q++) (function (btn, node) {
        btn.addEventListener("click", function () { openQuick(node, btn); });
      })(ths[q], thumbNodes[q]);
      var dimgs = detail.querySelectorAll("img.hl-thumb");
      for (var di = 0; di < dimgs.length; di++) (function (im) {
        im.addEventListener("error", function () { im.style.display = "none"; });
      })(dimgs[di]);
      var exps = detail.querySelectorAll("button[data-exp]");
      for (var x = 0; x < exps.length; x++) (function (b) {
        b.addEventListener("click", function () {
          var rows = decisionList(root, marks);
          var isCsv = b.getAttribute("data-exp") === "csv";
          var text = isCsv ? marksToCSV(rows) : JSON.stringify(rows, null, 2);
          var blob = new Blob([isCsv ? "\uFEFF" + text : text], { type: isCsv ? "text/csv" : "application/json" }); // BOM for Excel
          var a = mkEl("a");
          a.href = URL.createObjectURL(blob);
          a.download = isCsv ? "holon-decisions.csv" : "holon-decisions.json";
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
        });
      })(exps[x]);
    }

    function setFocus(n, write) {
      focus = n; selected = n;
      render();
      if (write !== false) writeHash();
      if (opts.onFocus) opts.onFocus(n._id, n);
      if (opts.onSelect) opts.onSelect(n._id, n);
    }

    var destroyed = false;
    var api = {
      focus: function (ref) { if (destroyed) return api;
        var n = resolveRef(ref); if (n) setFocus(n, true);
        return api;
      },
      next: function () { var sib = !destroyed && sibling(focus, 1); if (sib) setFocus(sib, true); return api; },
      prev: function () { var sib = !destroyed && sibling(focus, -1); if (sib) setFocus(sib, true); return api; },
      up: function () { if (!destroyed && focus._parent) setFocus(focus._parent, true); return api; },
      reset: function () { if (!destroyed) setFocus(root, true); return api; },
      select: function (ref) { if (destroyed) return api; var n = resolveRef(ref); if (n) { selected = n; renderDetail(); if (opts.onSelect) opts.onSelect(n._id, n); } return api; },
      getFocus: function () { return focus; },
      setData: function (d) { if (!destroyed) setData(d); return api; },
      exportSVG: function () {
        if (destroyed) return "";
        var svg = stage.querySelector("svg");
        return svg ? new XMLSerializer().serializeToString(svg) : "";
      },
      destroy: function () {
        destroyed = true;
        if (typeof window !== "undefined") window.removeEventListener("hashchange", onHashChange);
        el.innerHTML = ""; el.className = el.className.replace(/\bhl\b/, "");
      }
    };

    setData(data, true);
    if (typeof window !== "undefined" && opts.hash !== false) {
      window.addEventListener("hashchange", onHashChange);
      var start = nodeFromHash();
      if (start && start !== root) setFocus(start, false);
    }
    return api;
  }

  // diff
  function cloneTree(n, depth) {
    if (!n || typeof n !== "object") throw new Error("holon: needs a tree");
    if ((depth || 0) > 2000) throw new Error("holon: too deep");
    var c = {}, k;
    for (k in n) {
      if (!has(n, k)) continue;
      if (k === "children" || k.charAt(0) === "_") continue;
      c[k] = n[k];
    }
    if (n._diff) c._diff = n._diff; // decisionList excludes ghosts via this
    if (n._totalB != null) c._totalB = n._totalB;
    if (n.children) c.children = n.children.map(function (kid) { return cloneTree(kid, (depth || 0) + 1); });
    return c;
  }
  function totals(n) {
    var kids = n.children || [], t = 0, i;
    if (!kids.length) { n._total = leafValue(n.value); return n._total; }
    for (i = 0; i < kids.length; i++) t += totals(kids[i]);
    if (!isFinite(t)) throw new Error("holon: bad value (total overflow)");
    n._total = t;
    return t;
  }
  function keyOf(n) {
    return n.id != null && n.id !== "" ? "i:" + String(n.id) : "n:" + String(n.label || n.name || "");
  }
  function markGone(n) {
    n._diff = "gone"; n._prevTotal = n._total;
    (n.children || []).forEach(markGone);
  }
  function mergeTrees(a, b) {
    var node = b;
    node._totalB = b._total;
    node._prevTotal = a ? a._total : undefined;
    node._diff = !a ? "new" : (Math.abs(a._total - b._total) > 1e-9 * Math.max(1, a._total, b._total) ? "changed" : "same");
    var aKids = a ? (a.children || []) : [], used = {}, out = [], i, j;
    (b.children || []).forEach(function (bk) {
      var ak = null;
      for (j = 0; j < aKids.length; j++) {
        if (!used[j] && keyOf(aKids[j]) === keyOf(bk)) { ak = aKids[j]; used[j] = 1; break; }
      }
      out.push(mergeTrees(ak, bk));
    });
    // ghosts keep their A-side seat
    for (i = 0; i < aKids.length; i++) {
      if (!used[i]) { markGone(aKids[i]); out.splice(Math.min(i, out.length), 0, aKids[i]); }
    }
    if (out.length) node.children = out; else delete node.children;
    return node;
  }
  function diffTrees(a, b) {
    var ac = cloneTree(a), bc = cloneTree(b);
    totals(ac); totals(bc);
    var tree = mergeTrees(ac, bc);
    var summary = { added: 0, removed: 0, changed: 0 };
    // a subtree counts once, at its root
    (function count(n, isRoot, inChanged) {
      var deeper = inChanged;
      if (!isRoot || !(n.children && n.children.length)) {
        if (n._diff === "new") { summary.added++; return; }
        if (n._diff === "gone") { summary.removed++; return; }
        if (n._diff === "changed" && !inChanged) { summary.changed++; deeper = true; }
      }
      (n.children || []).forEach(function (k) { count(k, false, deeper); });
    })(tree, true, false);
    return { tree: tree, summary: summary };
  }

  // marks
  function decisionList(tree, marks) {
    marks = marks || {};
    var t = cloneTree(tree);
    totals(t);
    var rootTotal = t._totalB != null ? t._totalB : (t._total || 0), rows = [];
    (function walk(node, names) {
      var name = node.label || node.name || String(node.id != null ? node.id : "");
      var path = names.concat([name]);
      var key = node.id != null && node.id !== "" ? String(node.id) : path.join("/");
      var m = has(marks, key) ? marks[key] : null;
      if (glyphOf(m) && node._diff !== "gone") rows.push({ key: key, name: name, path: path.join("/"), mark: m, share: rootTotal ? (node._totalB != null ? node._totalB : node._total) / rootTotal : 0 });
      (node.children || []).forEach(function (k) { walk(k, path); });
    })(t, []);
    return rows;
  }
  function csvCell(v) {
    v = String(v == null ? "" : v);
    if (/^[\s\u0000-\u001f]*[=+\-@]/.test(v)) v = "'" + v; // spreadsheet formula guard
    return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function marksToCSV(rows) {
    var out = ["key,name,path,mark,share"];
    rows.forEach(function (r) {
      out.push([r.key, r.name, r.path, r.mark, Math.round(r.share * 10000) / 10000].map(csvCell).join(","));
    });
    return out.join("\n") + "\n";
  }

  // data import
  // rows {id,parent,name,value}; value on leaves only
  function fromRows(rows) {
    var byId = Object.create(null), order = [], i, r, n;
    for (i = 0; i < rows.length; i++) {
      r = rows[i]; if (r == null || r.id == null || r.id === "") throw new Error("holon: row without id");
      if (byId[String(r.id)]) throw new Error("holon: duplicate id " + r.id);
      n = { id: r.id, name: r.name || r.label || String(r.id), children: [] };
      if (r.value != null && r.value !== "") n.value = leafValue(r.value);
      if (r.img) n.img = String(r.img);
      if (r.href) n.href = String(r.href);
      if (r.note) n.note = String(r.note);
      byId[String(r.id)] = n; order.push(r);
    }
    var roots = [];
    for (i = 0; i < order.length; i++) {
      r = order[i]; n = byId[String(r.id)];
      var p = (r.parent == null || r.parent === "") ? null : byId[String(r.parent)];
      if (r.parent != null && r.parent !== "" && !p) throw new Error("holon: unknown parent \"" + r.parent + "\"");
      if (p === n) throw new Error("holon: parent cycle");
      if (p) p.children.push(n); else roots.push(n);
    }
    var depthOf = Object.create(null), rowById = Object.create(null);
    for (i = 0; i < order.length; i++) rowById[String(order[i].id)] = order[i];
    for (i = 0; i < order.length; i++) {
      var chain = [], cur = order[i], inChain = Object.create(null);
      while (cur && depthOf[String(cur.id)] == null) {
        if (inChain[String(cur.id)]) throw new Error("holon: parent cycle");
        inChain[String(cur.id)] = true;
        chain.push(cur);
        if (chain.length > 2000) throw new Error("holon: too deep");
        cur = (cur.parent == null || cur.parent === "") ? null : rowById[String(cur.parent)];
      }
      var base = cur ? depthOf[String(cur.id)] : -1;
      for (var j = chain.length - 1; j >= 0; j--) depthOf[String(chain[j].id)] = ++base;
      if (base > 2000) throw new Error("holon: too deep");
    }
    var seen = 0;
    (function count(node) { seen++; (node.children || []).forEach(count); })( { children: roots } );
    if (seen - 1 !== order.length) throw new Error("holon: parent cycle");
    function prune(node) {
      if (!node.children.length) { delete node.children; return; }
      delete node.value;
      node.children.forEach(prune);
    }
    if (!roots.length) throw new Error("holon: no rows");
    roots.forEach(prune);
    if (roots.length === 1) return roots[0];
    var rootId = "__root__", suffix = 2;
    while (has(byId, rootId)) rootId = "__root_" + (suffix++) + "__";
    return { id: rootId, name: "root", children: roots };
  }

  function parseCSV(text) {
    var rows = [], row = [], cell = "", inQ = false, i, c;
    text = String(text == null ? "" : text).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (inQ) {
        if (c === "\"") { if (text.charAt(i + 1) === "\"") { cell += "\""; i++; } else inQ = false; }
        else cell += c;
      } else if (c === "\"" && cell === "") inQ = true; // quote opens only at a cell start
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); cell = ""; rows.push(row); row = []; }
      else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.join("").trim() !== ""; });
  }

  // header if >=2 first-row cells match an alias
  var CSV_ALIASES = ["id", "parent", "parentid", "name", "label", "title", "value", "weight", "count", "qty", "quantity", "code", "img", "image", "photo", "picture", "href", "url", "link", "note", "notes", "memo"];
  function normHead(h) { return String(h).trim().toLowerCase().replace(/[\s_-]+/g, ""); }
  function fromCSV(text) {
    var grid = parseCSV(text), head = null, start = 0, out = [], i, r;
    if (grid.length) {
      var cells = grid[0].map(normHead);
      var hits = 0;
      cells.forEach(function (c) { if (CSV_ALIASES.indexOf(c) >= 0) hits++; });
      if (hits >= 2) {
        head = cells; start = 1;
        if (head.indexOf("id") < 0 && head.indexOf("code") < 0) throw new Error("holon: CSV header lacks id");
        var seenHead = Object.create(null);
        head.forEach(function (c) {
          if (CSV_ALIASES.indexOf(c) < 0) return;
          if (seenHead[c]) throw new Error("holon: duplicate CSV column \"" + c + "\"");
          seenHead[c] = true;
        });
      }
    }
    function col(r, names, dflt) {
      if (!head) return r[dflt];
      for (var j = 0; j < names.length; j++) { var k = head.indexOf(names[j]); if (k >= 0) return r[k]; }
      return undefined;
    }
    function trimmed(v) { return v == null ? v : String(v).trim(); }
    for (i = start; i < grid.length; i++) {
      r = grid[i];
      var limit = head ? head.length : 7;
      if (r.length > limit && r.slice(limit).join("").trim() !== "")
        throw new Error("holon: CSV row has extra cells");
      out.push({
        id: trimmed(col(r, ["id", "code"], 0)),
        parent: trimmed(col(r, ["parent", "parentid"], 1)),
        name: trimmed(col(r, ["name", "label", "title"], 2)),
        value: col(r, ["value", "qty", "quantity", "count", "weight"], 3),
        img: trimmed(col(r, ["img", "image", "photo", "picture"], 4)),
        href: trimmed(col(r, ["href", "url", "link"], 5)),
        note: trimmed(col(r, ["note", "notes", "memo"], 6))
      });
    }
    return fromRows(out);
  }

  // keifu grammar in, tree out: { nodes, edges }. A shared child
  // appears once per parent, keeping its id; leaf = qty path product.
  // Bad shapes throw: nothing is silently dropped.
  function fromKeifu(data) {
    if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) throw new Error("holon.fromKeifu: needs { nodes, edges }");
    if (data.grammar != null && data.grammar !== 1) throw new Error("holon.fromKeifu: unsupported grammar " + data.grammar + " (grammar 1 only)");
    var info = Object.create(null), childrenOf = Object.create(null), hasParent = Object.create(null);
    data.nodes.forEach(function (n) {
      if (!n || n.id == null || n.id === "") throw new Error("holon.fromKeifu: node without id");
      var id = String(n.id);
      if (has(info, id)) throw new Error("holon.fromKeifu: duplicate id \"" + id + "\"");
      info[id] = { id: n.id, name: n.label || n.name || id,
                   img: n.img, href: n.href, note: (n.meta && n.meta.note) || n.note };
    });
    data.edges.forEach(function (e) {
      if (!e || e.from == null || e.to == null || !has(info, String(e.from)) || !has(info, String(e.to)))
        throw new Error("holon.fromKeifu: unknown endpoint \"" + (e && e.from) + "\" -> \"" + (e && e.to) + "\"");
      var from = String(e.from), to = String(e.to);
      if (e.missing != null)
        throw new Error("holon.fromKeifu: missing-qty edge \"" + from + "\" -> \"" + to + "\" not composed yet");
      // duplicate edges kept as written; each counts (core semantics)
      var qty;
      try { qty = e.qty == null ? 1 : leafValue(e.qty); }
      catch (err) { throw new Error("holon.fromKeifu: bad qty on \"" + from + "\" -> \"" + to + "\""); }
      (childrenOf[from] = childrenOf[from] || []).push({ id: to, qty: qty });
      hasParent[to] = true;
    });
    var visited = Object.create(null), occurrences = 0;
    function build(id, acc, path, depth) {
      if (++occurrences > 100000) throw new Error("holon.fromKeifu: too many occurrences (past 100000)");
      if (depth > 2000) throw new Error("holon.fromKeifu: too deep");
      if (!isFinite(acc)) throw new Error("holon.fromKeifu: bad qty (path product overflow)");
      if (path[id]) throw new Error("holon.fromKeifu: cycle detected at \"" + id + "\"");
      path[id] = true; visited[id] = true;
      var base = info[id], node = { id: base.id, name: base.name }, ch = childrenOf[id] || [];
      if (base.img) node.img = base.img;
      if (base.href) node.href = base.href;
      if (base.note) node.note = base.note;
      if (!ch.length) node.value = acc;
      else {
        node.children = [];
        for (var i = 0; i < ch.length; i++) node.children.push(build(ch[i].id, acc * ch[i].qty, path, depth + 1));
      }
      delete path[id];
      return node;
    }
    var roots = Object.keys(info).filter(function (id) { return !hasParent[id]; });
    if (!roots.length) throw new Error("holon.fromKeifu: no root node (cycle?)");
    var tree;
    if (roots.length === 1) tree = build(roots[0], 1, Object.create(null), 0);
    else {
      var rootId = "__root__", suffix = 2;
      while (has(info, rootId)) rootId = "__root_" + (suffix++) + "__";
      tree = { id: rootId, name: "root",
               children: roots.map(function (id) { return build(id, 1, Object.create(null), 1); }) };
    }
    var unreachable = Object.keys(info).filter(function (id) { return !visited[id]; });
    if (unreachable.length) throw new Error("holon.fromKeifu: unreachable node \"" + unreachable[0] + "\" (disconnected)");
    return tree;
  }

  var api = { mount: mount, fromKeifu: fromKeifu, fromRows: fromRows, fromCSV: fromCSV, diffTrees: diffTrees, decisionList: decisionList, marksToCSV: marksToCSV, version: "0.8.0" };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.holon = api;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
