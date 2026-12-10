/* Daksha 2.0 Tests: rearranges what quiz.js draws (chapter rows + side column, question + question numbers).
   Elements are moved, never copied, so every button keeps the handler quiz.js gave it. Scoring and saving are untouched. */
(function () {
  var UI = window.DUI, app = document.getElementById("app"), open = null;
  if (!app) return;
  function box(cls) { var d = document.createElement("div"); d.className = cls; return d; }
  function wide() { return window.innerWidth > 960; }

  function list() {
    var first = app.querySelector(".chlist"), prog = app.querySelector(".prog"), bar = app.querySelector(".opts-bar"), mix = app.querySelector(".t-card.mix");
    if (!first || !prog || !bar || !mix || app.querySelector(".vt-grid")) return;
    var grid = box("vt-grid"), main = box("vt-main"), side = box("vt-side"), opt = document.createElement("details");
    app.insertBefore(grid, first);
    while (grid.nextElementSibling && grid.nextElementSibling !== mix) main.appendChild(grid.nextElementSibling);   /* chapters + extra tests */
    opt.className = "vt-opt"; opt.open = open == null ? wide() : open;
    opt.innerHTML = "<summary>" + UI.L("ಟೆಸ್ಟ್ ಆಯ್ಕೆಗಳು", "Test options") + UI.icon("down") + "</summary>";
    opt.appendChild(bar);
    opt.addEventListener("toggle", function () { open = opt.open; });
    bar.querySelectorAll(".switch").forEach(function (l) { var t = l.lastChild; if (t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/^\s*(⏱|✓|📝)\s*/, ""); });
    side.appendChild(prog); side.appendChild(opt); side.appendChild(mix);
    grid.appendChild(main); grid.appendChild(side);
    var on = app.querySelector(".chip.on"), row = on && on.parentNode;
    if (row) row.scrollLeft = on.offsetLeft - row.offsetLeft - 24;
  }
  function paint() {
    document.body.classList.toggle("vt-play", !!app.querySelector(".player > .dots"));
    document.body.classList.toggle("vt-num", /^[①②③]/.test(document.getElementById("q-title").textContent));
    app.querySelectorAll(".player .btn").forEach(function (b) { var t = b.firstChild; if (t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/^[①②③]\s*/, ""); });
    list();
    var nx = app.querySelector(".chc .st.nx"); if (nx) nx.closest(".chc").classList.add("here");      /* only the next step stands out */
  }
  new MutationObserver(paint).observe(app, { childList: true });
  paint();
})();
