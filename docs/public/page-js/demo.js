try{var t=localStorage.getItem("stico-theme");if(t==="light"||t==="dark")document.documentElement.style.colorScheme=t;}catch(e){}

"use strict";
var DATA = {
  label: "エンジン\nASSY",
  children: [
    { label: "シリンダー", children: [
      { label: "ピストン φ52", children: [
        { label: "リングセット", value: 1 },
        { label: "ピストンピン", children: [
          { label: "軽量ピン", value: 1 },
          { label: "サークリップ", value: 2 }
        ]}
      ]},
      { label: "ガスケット", value: 1 }
    ]},
    { label: "ヘッド", value: 3 },
    { label: "クランク", children: [
      { label: "コンロッド", value: 2 },
      { label: "ベアリング", value: 2 }
    ]},
    { label: "ケース", value: 4 }
  ]
};
var log = document.getElementById("log");
window._holon = holon.mount(document.getElementById("stage"), DATA, {
  strings: holon.jaStrings,
  onFocus: function (id, node) {
    log.textContent = "いまの全体: " + node._label.split("\n").join(" ") + "（合計 " + node._total + "）";
  }
});
log.textContent = "いまの全体: エンジン ASSY";

(function(){var b=document.getElementById("stThemeBtn");if(!b)return;b.hidden=false;
function cur(){var s=document.documentElement.style.colorScheme;
  if(s==="light"||s==="dark")return s;
  return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
b.setAttribute("aria-pressed",cur()==="dark"?"true":"false");
b.onclick=function(){var n=cur()==="dark"?"light":"dark";
  document.documentElement.style.colorScheme=n;
  try{localStorage.setItem("stico-theme",n);}catch(e){}
  b.setAttribute("aria-pressed",n==="dark"?"true":"false");};})();
