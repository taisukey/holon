---
title: "holon — photo BOM demo (from CSV)"
---

<style>
.pg-demo-photo.en { margin: 0; padding: 32px 16px; background: #f7f7f8; color: #151516; font-family: system-ui, sans-serif; }
.pg-demo-photo.en main { max-width: 640px; margin: 0 auto; }
.pg-demo-photo.en h1 { font-size: 19px; margin: 0 0 4px; }
.pg-demo-photo.en p.lead { color: #55555c; font-size: 13.5px; line-height: 1.7; margin: 0 0 18px; }
.pg-demo-photo.en pre { background: #fff; border: 1px solid #15151622; border-radius: 10px; padding: 12px; font-size: 11.5px; overflow-x: auto; }
.pg-demo-photo.en .partpage { background:#fff; border:1px solid #15151622; border-radius:10px; padding:16px; margin:14px 0; }
.pg-demo-photo.en .partpage:target { border-color:#151516; box-shadow:0 0 0 2px #15151633; }
.pg-demo-photo.en .partpage h3 { margin:0 0 8px; font-size:16px; }
.pg-demo-photo.en .partpage img { max-width:100%; max-height:260px; object-fit:contain; display:block; }
.pg-demo-photo.en .partpage p { color:#55555c; font-size:13.5px; line-height:1.7; margin:8px 0 0; }
.pg-demo-photo.en a { color: #151516; }
.pg-demo-photo.en .st-lockup {display:flex;align-items:center;gap:16px;color:#151516;text-decoration:none;margin:0 0 22px}
.pg-demo-photo.en .st-lockup .mark {flex:none;color:#151516}
.pg-demo-photo.en .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo-photo.en .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo-photo.en .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo-photo.en .st-lockup .tagline {color:#55555c;font-size:13px}
.pg-demo-photo.en .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo-photo.en .st-lockup .cursor {animation:none}}
@media (max-width:560px) {.pg-demo-photo.en .st-lockup .mark svg {height:44px}}
.pg-demo-photo.en .st-themerow {display:flex;margin:0 0 4px}
.pg-demo-photo.en .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-demo-photo.en .st-themebtn:hover {color:#151516}
.pg-demo-photo.en .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo.en {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en p, html[data-sttheme="dark"] .pg-demo-photo.en li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-demo-photo.en a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-demo-photo.en .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en img {border-color:#333336}
html[data-sttheme="dark"] .pg-demo-photo.en pre {border:1px solid #333336}
html[data-sttheme="dark"] .pg-demo-photo.en .st-lockup {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en .st-lockup .mark {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en .st-lockup .tagline {color:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo.en pre {background:#1d1d1f;color:#e8e8ea}
</style>

<div class="pg pg-demo-photo.en">
<main>

<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="Switch theme" title="Switch theme"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
  <h1>holon — photo BOM (loaded from CSV)</h1>
  <PairLink />
  <p class="lead">This demo loads the CSV below (<a href="sample-bom.en.csv">sample-bom.en.csv</a>) as it is.
  Put a photo in the CSV <code>img</code> column, a part page in <code>href</code>, and a memo in <code>note</code>,
  and they become the centre photo, list thumbnails, and a quick view with the whole photo and a part-page button.
  Photo credits are in demo-img/CREDITS.md.</p>
  <p class="lead">Sample data: <a href="sample-bom.en.csv" download>sample-bom.en.csv</a> / <a href="sample-bom.en.json" download>sample-bom.en.json</a> (switching and downloads are also in the <a href="https://taisukey.github.io/holon/playground.en.html" target="_blank" rel="noreferrer">Playground</a>)</p>
  <p class="lead" style="font-size:12px">Photos: engine — photobeppus, CC BY-SA 2.0 / piston — Studio Tico (from the Partline project files) / ring and gasket — Honda CB77 Restoration, CC BY 2.0 / bearing — Massimiliano Lincetto, CC BY-SA 3.0 / crankshaft — Gwafton, CC BY-SA 3.0 / connecting rod — public domain (scan: Andy Dingley) / cylinder and head — public domain (Kallemax) / piston pin — Simiprof, CC0 / circlip — Hannes Grobe, CC BY-SA 2.5 / case — Sean Steven Philipp, CC BY-SA 3.0. See demo-img/CREDITS.md for details.</p>
  <p class="lead">keifu family · drill in — for the whole composition at a glance, see <a href="https://github.com/taisukey/ohgi">ohgi</a>; for multi-parent lineage, see <a href="https://github.com/taisukey/keifu">keifu</a>.</p>
  <div id="stage"></div>
  <h2 style="font-size:15px;margin-top:28px">Loaded CSV</h2>
  <pre id="csv"></pre>
  <div id="part-pages"></div>
</main>
</div>

<PageScript src="/page-js/demo-photo.en.js" :deps="['/holon.js']" />
