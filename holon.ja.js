/* holon — Japanese UI strings (optional locale file).
   Browser: load after holon.js, then it is holon.jaStrings.
   CommonJS: var ja = require("./holon.ja.js");
   Pass as opts.strings: holon.mount(el, tree, { strings: ja }) */
(function (global) {
  "use strict";
  var STRINGS_JA = {
    reset: "全体に戻る",
    upHint: "中心を押すと一段外へ",
    shareOfWhole: "いまの全体の中で {pct}",
    shareOfRoot: "大元の全体の中で {pct}",
    parts: "部品",
    focus: "これを全体にする",
    up: "一段外へ",
    pareto: "全体の {pct} はこの {n} 枝です",
    diffSummary: "前版との差分",
    added: "追加",
    removed: "削除",
    changed: "変更",
    before: "前",
    decisionList: "決定リスト",
    occurrences: "{n}箇所で使われています", here: "ここ",
    progress: "{total}件中{done}件決着",
    markNone: "印なし", markFlag: "要確認", markDecided: "決定", markRejected: "却下",
    openPage: "部品ページを開く",
    closeBtn: "閉じる",
    quickView: "すぐ見る",
    exportCSV: "CSVで書き出し",
    exportJSON: "JSONで書き出し",
    colon: "：", parenOpen: "（", parenClose: "）", sep: " ／ ", midSep: " ・ "
  };
  if (typeof module !== "undefined" && module.exports) module.exports = STRINGS_JA;
  if (global.holon) global.holon.jaStrings = STRINGS_JA;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
