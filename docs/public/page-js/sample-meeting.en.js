try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

var tree = holon.fromKeifu({ nodes: [
 {id:"all",label:"Product meetings (fictional)"},
 {id:"m1",label:"Meeting 1: Planning"},{id:"m2",label:"Meeting 2: Progress"},
 {id:"a1",label:"Agenda: launch date"},{id:"a2",label:"Agenda: pricing"},{id:"a3",label:"Agenda: launch date, again"},
 {id:"dec",label:"Decision: launch on Friday",note:"Decided in Meeting 1, reconfirmed in Meeting 2."},
 {id:"u1",label:"Utterance: Friday puts it on shelves"},
 {id:"u2",label:"Utterance: keep the price"},
 {id:"u3",label:"Utterance: Friday, settled then"},
 {id:"unk",label:"[unknown] transcript gap"},
 {id:"q1",label:"Quotation: 'Friday puts it on shelves'"}
], edges: [
 {from:"all",to:"m1"},{from:"all",to:"m2"},
 {from:"m1",to:"a1"},{from:"m1",to:"a2"},{from:"m2",to:"a3"},
 {from:"a1",to:"dec",qty:60},{from:"a1",to:"u1",qty:90},
 {from:"a2",to:"u2",qty:120},{from:"a2",to:"unk",qty:30},
 {from:"a3",to:"dec",qty:45},{from:"a3",to:"u3",qty:75},
 {from:"u1",to:"q1",qty:1}
]});
function pathOf(n){var p=[];while(n){p.unshift(n);n=n._parent;}return p;}
function drawIso(focus){
 var svg=document.getElementById("iso");svg.innerHTML="";
 var path=pathOf(focus),NS="http://www.w3.org/2000/svg";
 function poly(pts,fill,stroke){var e=document.createElementNS(NS,"polygon");e.setAttribute("points",pts);e.setAttribute("fill",fill);e.setAttribute("stroke",stroke||"#15151633");svg.appendChild(e);}
 function text(x,y,t,fill){var e=document.createElementNS(NS,"text");e.setAttribute("x",x);e.setAttribute("y",y);e.setAttribute("font-size","12");e.setAttribute("fill",fill||"#151516");e.textContent=t;svg.appendChild(e);}
 path.forEach(function(n,i){
  var y=270-i*52,w=430-i*36,x=90+i*18,h=16;
  var top=x+","+y+" "+(x+w)+","+(y-34)+" "+(x+w+70)+","+(y-34+22)+" "+(x+70)+","+(y+22);
  var isF=n===focus;
  poly((x)+","+(y)+" "+(x+70)+","+(y+22)+" "+(x+70)+","+(y+22+h)+" "+x+","+(y+h), isF?"#c23a17":"#d8d8da");
  poly((x+70)+","+(y+22)+" "+(x+w+70)+","+(y-12)+" "+(x+w+70)+","+(y-12+h)+" "+(x+70)+","+(y+22+h), isF?"#e8481f":"#e8e8ea");
  poly(top, isF?"#f0653f":"#f7f7f8");
  text(x+w+92,y-2,n._label+(isF?" ← current whole":""));
  var kids=n.children||[],acc=0;
  kids.forEach(function(k){var kw=w*(k._total/n._total);var kx=x+acc;acc+=kw;
   poly(kx+","+y+" "+(kx+kw)+","+(y-34*kw/w)+" "+(kx+kw+70)+","+(y-34*kw/w+22)+" "+(kx+70)+","+(y+22),"none","#15151655");});
 });
}
var h = holon.mount(document.getElementById("stage"), tree, {hash:false, onFocus:function(id,n){drawIso(n);}});
h.focus(["all","m1","a1","dec"]);drawIso(h.getFocus());

(function () {
  var lock = document.querySelector(".lockup");
  if (!lock) return;
  var t = lock.querySelector(".typed");
  if (!t) return;
  var MSG = " makes small things better.", timer = null;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function type() {
    var i = 0; clearInterval(timer);
    if (reduced) { t.textContent = MSG; return; }
    timer = setInterval(function () { i++; t.textContent = MSG.slice(0, i); if (i >= MSG.length) clearInterval(timer); }, 55);
  }
  function erase() {
    var i = t.textContent.length; clearInterval(timer);
    if (reduced) { t.textContent = ""; return; }
    timer = setInterval(function () { i--; t.textContent = MSG.slice(0, Math.max(i, 0)); if (i <= 0) { clearInterval(timer); t.textContent = ""; } }, 14);
  }
  lock.addEventListener("mouseenter", type);
  lock.addEventListener("mouseleave", erase);
})();

(function () {
  var b = document.getElementById("stThemeBtn");
  if (!b) return;
  b.hidden = false;
  function cur() { return document.documentElement.getAttribute("data-sttheme") || "light"; }
  b.setAttribute("aria-pressed", cur() === "dark" ? "true" : "false");
  b.onclick = function () {
    var n = cur() === "dark" ? "light" : "dark";
    document.documentElement.style.colorScheme = n;
    document.documentElement.setAttribute("data-sttheme", n);
    try { localStorage.setItem("stico-theme", n); } catch (e) {}
    b.setAttribute("aria-pressed", n === "dark" ? "true" : "false");
  };
})();
