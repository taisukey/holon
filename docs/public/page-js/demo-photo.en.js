try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

var csv = document.getElementById("csv").textContent =
    "id,parent,name,value,img,href,note\n" +
    "engine,,Engine ASSY,,demo-img/engine.jpg,#part-engine,Two-stroke single-cylinder (prototype data)\n" +
    "cylinder,engine,Cylinder,,demo-img/cylinder.jpg,,\n" +
    "piston,cylinder,Piston φ52,,demo-img/piston.jpg,#part-piston,\"Single ring, KT compatible (provisional)\"\n" +
    "ring,piston,Ring set,1,demo-img/ring.jpg,#part-ring,\"For φ52, single ring\"\n" +
    "pin,piston,Piston pin,1,demo-img/pin.jpg,#part-pin,\n" +
    "circlip,piston,Circlip,2,demo-img/circlip.jpg,#part-circlip,\n" +
    "gasket,cylinder,Gasket,1,demo-img/gasket.jpg,#part-gasket,\n" +
    "head,engine,Head,3,demo-img/head.jpg,#part-head,\n" +
    "crank,engine,Crankshaft,,demo-img/crank.jpg,#part-crank,\n" +
    "conrod,crank,Connecting rod,1,demo-img/conrod.jpg,#part-conrod,\n" +
    "bearing,crank,Bearing,2,demo-img/bearing.jpg,#part-bearing,\n" +
    "case,engine,Case,4,demo-img/case.jpg,#part-case,\n";
  holon.mount(document.getElementById("stage"), holon.fromCSV(csv), { marks: {} });

  // Part-page samples: the demo hrefs (#part-...) land here instead of
  // reopening this same page with nowhere to go.
  (function () {
    var host = document.getElementById("part-pages");
    if (!host) return;
    var rows = csv.trim().split("\n").slice(1);
    var html = "<h2 style='font-size:15px;margin-top:28px'>Part pages (samples)</h2>";
    rows.forEach(function (line) {
      var c = line.split(",");
      var href = (c[5] || "").trim();
      if (href.charAt(0) !== "#") return;
      var name = c[2] || c[0], img = (c[4] || "").trim();
      var note = c.slice(6).join(",").replace(/^"|"$/g, "").trim();
      html += "<section class='partpage' id='" + href.slice(1) + "'><h3>" + name + "</h3>" +
        (img ? "<img src='" + img + "' alt='" + name + "'>" : "") +
        (note ? "<p>" + note + "</p>" : "") +
        "<p>This is a sample page for the demo. In real use, this is where each part gets its own page (drawings, stock, history).</p></section>";
    });
    host.innerHTML = html;
  })();

(function () {
  var b = document.getElementById("stThemeBtn");
  if (!b) return;
  b.hidden = false;
  function cur() { return document.documentElement.getAttribute("data-sttheme") || "light"; }
  b.setAttribute("aria-pressed", cur() === "dark" ? "true" : "false");
  b.onclick = function () {
    var n = cur() === "dark" ? "light" : "dark";
    document.documentElement.style.colorScheme = n;
    document.documentElement.setAttribute("data-sttheme", n);
    try { localStorage.setItem("stico-theme", n); } catch (e) {}
    b.setAttribute("aria-pressed", n === "dark" ? "true" : "false");
  };
})();
