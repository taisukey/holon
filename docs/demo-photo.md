---
title: "holon — 写真つき BOM デモ（CSV から）"
---

<style>
.pg-demo-photo { margin: 0; padding: 32px 16px; background: #f7f7f8; color: #151516; font-family: system-ui, sans-serif; }
.pg-demo-photo main { max-width: 640px; margin: 0 auto; }
.pg-demo-photo h1 { font-size: 19px; margin: 0 0 4px; }
.pg-demo-photo p.lead { color: #55555c; font-size: 13.5px; line-height: 1.7; margin: 0 0 18px; }
.pg-demo-photo pre { background: #fff; border: 1px solid #15151622; border-radius: 10px; padding: 12px; font-size: 11.5px; overflow-x: auto; }
.pg-demo-photo .partpage { background:#fff; border:1px solid #15151622; border-radius:10px; padding:16px; margin:14px 0; }
.pg-demo-photo .partpage:target { border-color:#151516; box-shadow:0 0 0 2px #15151633; }
.pg-demo-photo .partpage h3 { margin:0 0 8px; font-size:16px; }
.pg-demo-photo .partpage img { max-width:100%; max-height:260px; object-fit:contain; display:block; }
.pg-demo-photo .partpage p { color:#55555c; font-size:13.5px; line-height:1.7; margin:8px 0 0; }
.pg-demo-photo a { color: #151516; }
.pg-demo-photo .st-lockup {display:flex;align-items:center;gap:16px;color:#151516;text-decoration:none;margin:0 0 22px}
.pg-demo-photo .st-lockup .mark {flex:none;color:#151516}
.pg-demo-photo .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo-photo .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo-photo .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo-photo .st-lockup .tagline {color:#55555c;font-size:13px}
.pg-demo-photo .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo-photo .st-lockup .cursor {animation:none}}
@media (max-width:560px) {.pg-demo-photo .st-lockup .mark svg {height:44px}}
.pg-demo-photo .st-themerow {display:flex;margin:0 0 4px}
.pg-demo-photo .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-demo-photo .st-themebtn:hover {color:#151516}
.pg-demo-photo .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo p, html[data-sttheme="dark"] .pg-demo-photo li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-demo-photo a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-demo-photo .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo img {border-color:#333336}
html[data-sttheme="dark"] .pg-demo-photo pre {border:1px solid #333336}
html[data-sttheme="dark"] .pg-demo-photo .st-lockup {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo .st-lockup .mark {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo .st-lockup .tagline {color:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo pre {background:#1d1d1f;color:#e8e8ea}
</style>

<div class="pg pg-demo-photo">
<main>

<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="テーマを切り替える" title="テーマを切り替える"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
  <h1>holon — 写真つき BOM（CSV から読み込み）</h1>
  <PairLink />
  <p class="lead">下の CSV（<a href="sample-bom.csv">sample-bom.csv</a>）をそのまま読み込んだデモです。
  CSV の <code>img</code> 列に写真ファイル名、<code>href</code> 列に部品ページ、<code>note</code> 列にメモを書くと、
  中心の写真・一覧のサムネイル・「すぐ見る」（拡大写真＋部品ページのボタン）になります。
  写真の出典は demo-img/CREDITS.md にまとめています。</p>
  <p class="lead">サンプルデータ：<a href="sample-bom.csv" download>sample-bom.csv</a>／<a href="sample-bom.json" download>sample-bom.json</a>（切り替えとダウンロードは <a href="https://taisukey.github.io/holon/playground.html" target="_blank" rel="noreferrer">Playground</a> にもあります）</p>
  <p class="lead" style="font-size:12px">写真：エンジン — photobeppus, CC BY-SA 2.0／ピストン — Studio Tico（Partline の資料から）／リング・ガスケット — Honda CB77 Restoration, CC BY 2.0／ベアリング — Massimiliano Lincetto, CC BY-SA 3.0／クランク — Gwafton, CC BY-SA 3.0／コンロッド — Public domain（走査：Andy Dingley）／シリンダー・ヘッド — Public domain（Kallemax）／ピストンピン — Simiprof, CC0／サークリップ — Hannes Grobe, CC BY-SA 2.5／ケース — Sean Steven Philipp, CC BY-SA 3.0。詳細は demo-img/CREDITS.md を参照してください。</p>
  <p class="lead">keifu 一家 · 潜って調べる — 全体の構成を一瞥するのは <a href="https://github.com/taisukey/ohgi">ohgi</a>、複数の親を持つ系譜は <a href="https://github.com/taisukey/keifu">keifu</a> の席です。</p>
  <div id="stage"></div>
  <h2 style="font-size:15px;margin-top:28px">読み込んだ CSV</h2>
  <pre id="csv"></pre>
  <div id="part-pages"></div>
</main>
</div>

<PageScript src="/page-js/demo-photo.js" :deps="['/holon.js', '/holon.ja.js']" />
