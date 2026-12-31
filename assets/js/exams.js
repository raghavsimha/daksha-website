/* Exam pages (/exams/<name>/): days left, tests finished, "my exam" button, icons. The page is complete without this file.
   Words and facts: tools/website/exam_data.py, pages made by exam_pages.py. Do not edit exams/ by hand. */
(function () {
  "use strict";
  var UI = window.DUI || {}, LN = window.LEARN, D = window.D || {}, kn = document.documentElement.lang === "kn", box = document.querySelector(".ex");
  if (!box) return;
  function L(a, b) { return kn ? a : b; }
  function all(q) { return [].slice.call(box.querySelectorAll(q)); }
  var today = new Date(Date.now() + 198e5).toISOString().slice(0, 10);      /* the date in India */
  all("[data-d]").forEach(function (e) {
    var n = Math.round((Date.parse(e.dataset.d) - Date.parse(today)) / 864e5), b = e.querySelector("b");
    if (n > 0) { b.className = ""; b.innerHTML = n + "<i>" + L("ದಿನ ಬಾಕಿ", n === 1 ? "day left" : "days left") + "</i>"; }
    else if (today <= e.dataset.z) { b.textContent = L("ಇಂದು", "Today"); e.classList.add("on"); }
    else b.textContent = L("ಮುಗಿದಿದೆ", "Over");
  });
  all("[data-ic]").forEach(function (e) { if (UI.icon) e.innerHTML = UI.icon(e.dataset.ic); });
  if (!LN) return;
  var S = LN.get("daksha-series");
  function next(id, n) {      /* tests with a full attempt, and the first one without */
    var o = S[id] || {}, c = 0, f = 0;
    for (var i = 1; i <= n; i++) { var a = o[i] || {}; if (Object.keys(a).some(function (k) { return a[k].m === "all"; })) c++; else if (!f) f = i; }
    return { done: c, next: f };
  }
  all("[data-s]").forEach(function (e) {
    var n = +e.dataset.n, x = next(e.dataset.s, n), g = e.querySelector(".ex-go"), hero = box.querySelector('[data-go="' + e.dataset.s + '"]');
    if (!x.done) return;
    e.querySelector(".ex-b i").style.width = Math.round(100 * x.done / n) + "%";
    e.querySelector("small").textContent = L(n + "ರಲ್ಲಿ " + x.done + " ಟೆಸ್ಟ್ ಮುಗಿದಿವೆ", x.done + " of " + n + " tests finished");
    if (!x.next) { g.remove(); return; }
    g.href = g.getAttribute("href").replace(/t\d+$/, "t" + x.next); g.textContent = L("ಟೆಸ್ಟ್ " + x.next + " ಬರೆಯಿರಿ", "Start test " + x.next);
    if (hero) { hero.href = g.getAttribute("href"); hero.textContent = g.textContent; }
  });
  var my = box.querySelector("[data-my]"), id = box.dataset.exam;
  if (my && !document.documentElement.classList.contains("app")) {
    var show = function () { var on = LN.prefs().exam === id; my.textContent = on ? L("✓ ನನ್ನ ಪರೀಕ್ಷೆ", "✓ My exam") : L("ಇದು ನನ್ನ ಪರೀಕ್ಷೆ", "Make this my exam"); my.setAttribute("aria-pressed", on); };
    my.hidden = false; show();
    my.addEventListener("click", function () { LN.prefs({ exam: LN.prefs().exam === id ? "all" : id }); show(); if (D.track && LN.prefs().exam === id) D.track("my-exam/" + id, "Exam page: exam chosen"); });
  }
})();
