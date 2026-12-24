---
title: "holon サンプル：冷蔵庫の中身（架空データ）"
---

<style>
.pg-sample-fridge {font-family:system-ui,sans-serif;background:#f4f7f2;color:#17251c;margin:24px auto;max-width:760px;padding:0 16px}
.pg-sample-fridge h1 {font-size:20px}
.pg-sample-fridge p {color:#3c4a40}
</style>

<div class="pg pg-sample-fridge">
<PairLink />
<h1>冷蔵庫の中身 ― holon サンプル（架空データ）</h1>
<p>写真が先、図はその内訳です。冷蔵庫→置き場所→分類→品目と潜れます。値は重さ（グラム）で、自分の冷蔵庫に置き換えて考えられる単位です。</p>
<div id="stage"></div>



<p>兄弟サンプル：<a href="https://taisukey.github.io/ohgi/sample-meeting.html" target="_blank" rel="noreferrer">ohgi</a> ／ <a href="./sample-meeting.html">会議サンプル</a></p>
<p>データは架空です。写真：冷蔵庫 CC0、魚 CC BY-SA 3.0（Wikimedia Commons）。</p>
</div>

<PageScript src="/page-js/sample-fridge.js" :deps="['/holon.js', '/holon.ja.js']" />
