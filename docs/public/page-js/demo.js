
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

(function(){function sync(){document.documentElement.style.colorScheme=document.documentElement.classList.contains("dark")?"dark":"light";}sync();new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});})();
