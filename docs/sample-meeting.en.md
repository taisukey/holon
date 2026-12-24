---
title: "holon sample: drill into meetings + isometric layers (fictional data)"
---

<style>
.pg-sample-meeting.en {font-family:system-ui,sans-serif;background:#f7f7f8;color:#151516;margin:24px auto;max-width:760px;padding:0 16px;line-height:1.7}
.pg-sample-meeting.en h1 {font-size:20px}
.pg-sample-meeting.en p {color:#333}
.pg-sample-meeting.en a {color:#151516}
.pg-sample-meeting.en .lockup {display:flex;align-items:center;gap:16px}
.pg-sample-meeting.en .lockup .mark {flex:none;color:var(--color-fg,#151516)}
.pg-sample-meeting.en .lockup .mark svg {height:40px;width:auto;display:block}
.pg-sample-meeting.en .lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-sample-meeting.en .lockup .cursor {animation:kfblink 1.1s steps(1) infinite}
@keyframes kfblink {50%{opacity:0}}
.pg-sample-meeting.en .lockup .typed {color:var(--color-fg3,#8a8a90);font-weight:400}
@media (prefers-reduced-motion: reduce) {.pg-sample-meeting.en .lockup .cursor {animation:none}}
.pg-sample-meeting.en .sg-head {margin:0 0 26px}
.pg-sample-meeting.en footer.st-foot {font-size:13px;line-height:22px}
.pg-sample-meeting.en footer.st-foot .ficons {display:inline-flex;align-items:center}
.pg-sample-meeting.en footer.st-foot .ficons a {color:inherit;opacity:.6;line-height:0;margin-right:15px}
.pg-sample-meeting.en footer.st-foot .ficons a:last-child {margin-right:0}
.pg-sample-meeting.en footer.st-foot .ficons a:hover {opacity:1;background:none}
.pg-sample-meeting.en footer.st-foot .ficons svg {width:17px;height:17px;display:block}
.pg-sample-meeting.en footer.st-foot .frow {display:flex;align-items:center;margin-top:9px}
.pg-sample-meeting.en footer.st-foot .frow:first-child {margin-top:56px}
.pg-sample-meeting.en footer.st-foot .frow .mark {flex:none;color:inherit;margin-right:12px}
.pg-sample-meeting.en footer.st-foot .frow .mark svg {height:26px;width:auto;display:block}
.pg-sample-meeting.en footer.st-foot .ckglyph {flex:none;margin-right:12px;display:inline-flex;opacity:.6}
.pg-sample-meeting.en footer.st-foot .ckglyph svg {width:17px;height:17px;display:block}
.pg-sample-meeting.en footer.st-foot .muted {opacity:.65}
@media (max-width:560px) {.pg-sample-meeting.en .lockup .word {white-space:normal}
.pg-sample-meeting.en .lockup {align-items:flex-start}}
.pg-sample-meeting.en #stage svg {max-width:100%;height:auto}
.pg-sample-meeting.en #iso {max-width:100%;height:auto}
.pg-sample-meeting.en .st-themerow {display:flex;margin:0 0 4px}
.pg-sample-meeting.en .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-sample-meeting.en .st-themebtn:hover {color:#151516}
.pg-sample-meeting.en .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-sample-meeting.en {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting.en p, html[data-sttheme="dark"] .pg-sample-meeting.en li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-sample-meeting.en a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting.en .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-sample-meeting.en .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting.en img {border-color:#333336}
html[data-sttheme="dark"] .pg-sample-meeting.en pre {border:1px solid #333336}
</style>

<div class="pg pg-sample-meeting.en">
<div class="sg-head">
<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="Switch theme" title="Switch theme"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div></div><PairLink />
<h1>Drill into meetings — holon sample (fictional data)</h1>
<p>holon is the keifu family tool for drilling in. Click a part, and that part becomes the whole.</p>
<p>Drill from meeting to agenda item to utterance to quotation. The decision "Launch on Friday" reappears in two meetings. Click it to list every place it is used, and jump there. Values are utterance seconds.</p>
<div id="stage"></div><h2 style="font-size:16px">The same data, as isometric layers</h2>
<p>The isometric layers are not a holon feature. Isometric rendering libraries already exist (for example @hudsonkit/arc-iso and @elchininet/isometric). What this page shows is how to redraw the breadcrumb path from onFocus as a small SVG on the page side. The layers restack as you drill in, and follow the occurrence tour.</p><svg id="iso" width="720" height="340" viewBox="0 0 720 340"></svg>

<h2 style="font-size:16px">How the sync is written</h2>
<pre style="background:#fff;border:1px solid #ddd;border-radius:8px;padding:12px;overflow:auto">const h = holon.mount(el, tree, {
  onFocus: (id, node) =&gt; drawIsoLayers(node) // drawn on the page side
});</pre>
<p>Sibling samples: <a href="https://taisukey.github.io/ohgi/sample-meeting.en.html" target="_blank" rel="noreferrer">ohgi (see the whole at a glance)</a> / <a href="https://taisukey.github.io/keifu-tui/sample-meeting.en.html" target="_blank" rel="noreferrer">keifu-tui (terminal)</a> / <a href="https://taisukey.github.io/chatmap/sample-quote-drawer.en.html" target="_blank" rel="noreferrer">chatmap (lineage)</a></p>
<p>The data is fictional. [unknown] is a transcript gap, kept rather than dropped.</p>
</div>

<PageScript src="/page-js/sample-meeting.en.js" :deps="['/holon.js']" />
