---
title: "holon — どの部分も、それ自体で全体になる"
---

<style>
.pg-demo * { box-sizing: border-box; }
.pg-demo { margin: 0; background: #f7f7f8; color: #151516;
         font-family: system-ui, -apple-system, "Hiragino Sans", sans-serif; }
.pg-demo .col { max-width: 680px; margin: 0 auto; padding: 28px 20px 48px; }
.pg-demo h1 { font-size: 22px; margin: 0 0 4px; letter-spacing: .02em; }
.pg-demo .tag { color: #55555c; font-size: 13.5px; margin: 0 0 6px; line-height: 1.7; }
.pg-demo .how { color: #55555c; font-size: 12.5px; margin: 0 0 18px; line-height: 1.7;
         border-left: 3px solid #151516; padding-left: 10px; }
.pg-demo .note { color: #55555c; font-size: 12.5px; margin-top: 16px; line-height: 1.8; }
.pg-demo #log { font-size: 12px; color: #55555c; margin-top: 8px; min-height: 18px; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-demo {background:var(--paper);color:var(--ink);
    font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace;
    font-size:13px;line-height:22px;-webkit-font-smoothing:antialiased}
.pg-demo .col {max-width:640px;margin:0;padding:40px}
.pg-demo .st-lockup {display:flex;align-items:center;gap:16px;color:var(--ink);text-decoration:none}
.pg-demo .st-lockup .mark {flex:none;color:var(--ink)}
.pg-demo .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo .st-lockup .tagline {color:var(--muted);font-size:13px}
.pg-demo .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo .st-lockup .cursor {animation:none}}
.pg-demo .st-practice {margin:14px 0 0;color:var(--muted)}
.pg-demo .st-themerow {display:flex;margin:26px 0 4px}
.pg-demo .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;
    color:var(--muted);cursor:pointer;display:inline-flex;align-items:center}
.pg-demo .st-themebtn:hover {color:var(--ink)}
.pg-demo .st-themebtn svg {width:15px;height:15px;display:block}
@media (max-width:560px) {.pg-demo .st-lockup .mark svg {height:44px}}
@media (max-width:520px) {.pg-demo .col {padding:24px 20px}}
.pg-demo h1 {font-size:15px;margin:18px 0 4px}
.pg-demo .tag, .pg-demo .how, .pg-demo .note, .pg-demo #log {color:var(--muted);font-size:13px;line-height:22px}
.pg-demo .how {border-left:3px solid var(--ink)}
.pg-demo footer .ficons {display:inline-flex;align-items:center}
.pg-demo footer .ficons a {color:var(--muted);line-height:0;margin-right:15px}
.pg-demo footer .ficons a:last-child {margin-right:0}
.pg-demo footer .ficons a:hover {color:var(--ink);background:none}
.pg-demo footer .ficons svg {width:17px;height:17px;display:block}
.pg-demo footer .frow {display:flex;align-items:center;margin-top:9px}
.pg-demo footer .frow:first-child {margin-top:72px}
.pg-demo footer .frow .mark {flex:none;color:var(--ink);margin-right:12px}
.pg-demo footer .frow .mark svg {height:26px;width:auto;display:block}
.pg-demo footer .muted {color:var(--muted)}
.pg-demo footer .cknote {font-size:11px;line-height:16px}
.pg-demo footer .ckglyph {line-height:0;color:var(--muted);flex:none;margin-right:5px}
.pg-demo footer .ckglyph svg {width:11px;height:11px;display:block}
</style>

<div class="pg pg-demo">
<div class="col">
<header>
  
  <p class="st-practice">INDEPENDENT PRACTICE — エンジニアリング／言語／ソフトウェア</p>
  <div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="テーマを切り替える" title="テーマを切り替える"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
</header>

  <h1>holon</h1>
  <p class="tag">木の各ノードを、それ自体で全体として扱えるデータ — どの部分も、選べば全体になる。</p>
  <p class="how">弧を押すと、その部分が中心に来て全体になり直す。割合はすべて「いまの全体」に対して測り直される。中心を押すと一段外へ戻る。</p>
  <div id="stage"></div>
  <div id="log" aria-live="polite"></div>
  <p class="note">例はエンジンASSYの構成（葉の重みは個数）。ピストンを押してみると、ピストンが全体になり、リングとピンがその中身として 100% に開く — それが holon（全体であると同時に部分であるもの、ケストラー 1967）の振る舞いそのもの。</p>
</div>
</div>

<PageScript src="/page-js/demo.js" :deps="['/holon.js', '/holon.ja.js']" />
