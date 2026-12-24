try{var t=localStorage.getItem("stico-theme");if(t==="light"||t==="dark")document.documentElement.style.colorScheme=t;}catch(e){}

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

(function(){var b=document.getElementById("stThemeBtn");if(!b)return;b.hidden=false;
function cur(){var s=document.documentElement.style.colorScheme;
  if(s==="light"||s==="dark")return s;
  return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
b.setAttribute("aria-pressed",cur()==="dark"?"true":"false");
b.onclick=function(){var n=cur()==="dark"?"light":"dark";
  document.documentElement.style.colorScheme=n;
  try{localStorage.setItem("stico-theme",n);}catch(e){}
  b.setAttribute("aria-pressed",n==="dark"?"true":"false");};})();
