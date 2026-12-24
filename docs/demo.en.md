---
title: "holon — every part, itself a whole"
---

<style>
.pg-demo.en * { box-sizing: border-box; }
.pg-demo.en { margin: 0; background: #f7f7f8; color: #151516;
         font-family: system-ui, -apple-system, "Hiragino Sans", sans-serif; }
.pg-demo.en .col { max-width: 680px; margin: 0 auto; padding: 28px 20px 48px; }
.pg-demo.en h1 { font-size: 22px; margin: 0 0 4px; letter-spacing: .02em; }
.pg-demo.en .tag { color: #55555c; font-size: 13.5px; margin: 0 0 6px; line-height: 1.7; }
.pg-demo.en .how { color: #55555c; font-size: 12.5px; margin: 0 0 18px; line-height: 1.7;
         border-left: 3px solid #151516; padding-left: 10px; }
.pg-demo.en .note { color: #55555c; font-size: 12.5px; margin-top: 16px; line-height: 1.8; }
.pg-demo.en #log { font-size: 12px; color: #55555c; margin-top: 8px; min-height: 18px; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-demo.en {background:var(--paper);color:var(--ink);
    font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace;
    font-size:13px;line-height:22px;-webkit-font-smoothing:antialiased}
.pg-demo.en .col {max-width:640px;margin:0;padding:40px}
.pg-demo.en .st-lockup {display:flex;align-items:center;gap:16px;color:var(--ink);text-decoration:none}
.pg-demo.en .st-lockup .mark {flex:none;color:var(--ink)}
.pg-demo.en .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo.en .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo.en .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo.en .st-lockup .tagline {color:var(--muted);font-size:13px}
.pg-demo.en .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo.en .st-lockup .cursor {animation:none}}
.pg-demo.en .st-practice {margin:14px 0 0;color:var(--muted)}
.pg-demo.en .st-themerow {display:flex;margin:26px 0 4px}
.pg-demo.en .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;
    color:var(--muted);cursor:pointer;display:inline-flex;align-items:center}
.pg-demo.en .st-themebtn:hover {color:var(--ink)}
.pg-demo.en .st-themebtn svg {width:15px;height:15px;display:block}
@media (max-width:560px) {.pg-demo.en .st-lockup .mark svg {height:44px}}
@media (max-width:520px) {.pg-demo.en .col {padding:24px 20px}}
.pg-demo.en h1 {font-size:15px;margin:18px 0 4px}
.pg-demo.en .tag, .pg-demo.en .how, .pg-demo.en .note, .pg-demo.en #log {color:var(--muted);font-size:13px;line-height:22px}
.pg-demo.en .how {border-left:3px solid var(--ink)}
.pg-demo.en footer .ficons {display:inline-flex;align-items:center}
.pg-demo.en footer .ficons a {color:var(--muted);line-height:0;margin-right:15px}
.pg-demo.en footer .ficons a:last-child {margin-right:0}
.pg-demo.en footer .ficons a:hover {color:var(--ink);background:none}
.pg-demo.en footer .ficons svg {width:17px;height:17px;display:block}
.pg-demo.en footer .frow {display:flex;align-items:center;margin-top:9px}
.pg-demo.en footer .frow:first-child {margin-top:72px}
.pg-demo.en footer .frow .mark {flex:none;color:var(--ink);margin-right:12px}
.pg-demo.en footer .frow .mark svg {height:26px;width:auto;display:block}
.pg-demo.en footer .muted {color:var(--muted)}
.pg-demo.en footer .cknote {font-size:11px;line-height:16px}
.pg-demo.en footer .ckglyph {line-height:0;color:var(--muted);flex:none;margin-right:5px}
.pg-demo.en footer .ckglyph svg {width:11px;height:11px;display:block}
</style>

<div class="pg pg-demo en">
<div class="col">
<header>
  
  <p class="st-practice">INDEPENDENT PRACTICE — ENGINEERING / LANGUAGE / SOFTWARE</p>
  <div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="Switch theme" title="Switch theme"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
</header>

  <h1>holon</h1>
  <p class="tag">Tree data where every node can itself be treated as a whole — pick any part, and it becomes the whole.</p>
  <p class="how">Press an arc and that part comes to the centre and becomes the whole again. Every share is re-measured against the current whole. Press the centre to step back out one level.</p>
  <div id="stage"></div>
  <div id="log" aria-live="polite"></div>
  <p class="note">The example is an engine assembly (leaf weights are counts). Try pressing the piston: the piston becomes the whole, and the ring set and pin open inside it at 100% — that is exactly how a holon behaves (a whole and a part at the same time, Koestler 1967).</p>
</div>
</div>

<PageScript src="/page-js/demo.en.js" :deps="['/holon.js']" />
