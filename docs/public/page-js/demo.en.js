
"use strict";
var DATA = {
  label: "Engine\nASSY",
  children: [
    { label: "Cylinder", children: [
      { label: "Piston φ52", children: [
        { label: "Ring set", value: 1 },
        { label: "Piston pin", children: [
          { label: "Lightweight pin", value: 1 },
          { label: "Circlip", value: 2 }
        ]}
      ]},
      { label: "Gasket", value: 1 }
    ]},
    { label: "Head", value: 3 },
    { label: "Crankshaft", children: [
      { label: "Connecting rod", value: 2 },
      { label: "Bearing", value: 2 }
    ]},
    { label: "Case", value: 4 }
  ]
};
var log = document.getElementById("log");
window._holon = holon.mount(document.getElementById("stage"), DATA, {
  
  onFocus: function (id, node) {
    log.textContent = "Current whole: " + node._label.split("\n").join(" ") + " (total " + node._total + ")";
  }
});
log.textContent = "Current whole: Engine ASSY";

(function(){function sync(){document.documentElement.style.colorScheme=document.documentElement.classList.contains("dark")?"dark":"light";}sync();new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});})();
