/* "General Science in Kannada too?" vote, on the library page (website: v2/library.js, app: lib-page.js).
   It removes itself: as soon as a Kannada volume (slug gensci-pyq-vol1, -vol2 or -vol3, without "-english") is in data/pdfs.json, html() returns "".
   Votes go to /api/vote (functions/api/vote.js); totals are on /admin/votes/. Direct link: /library/#kannada-vote
   Stored here: daksha-kn-vote = { id: random id of this device, c: "kn" | "en" }. */
(function () {
  var D = window.D, POLL = "gensci-kn", KN_BOOKS = ["gensci-pyq-vol1", "gensci-pyq-vol2", "gensci-pyq-vol3"], busy = false;
  function L(kn, en) { return window.DUI && DUI.L ? DUI.L(kn, en) : kn; }
  function mine() { try { return JSON.parse(localStorage.getItem("daksha-kn-vote")) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem("daksha-kn-vote", JSON.stringify(v)); } catch (e) {} }
  function rnd() { var a = new Uint8Array(12), s = ""; crypto.getRandomValues(a); for (var i = 0; i < a.length; i++) s += ("0" + a[i].toString(16)).slice(-2); return s; }
  function open() {
    var s = LIB.items.map(LIB.slugOf);
    return s.indexOf("gensci-pyq-vol1-english") >= 0 && !KN_BOOKS.some(function (k) { return s.indexOf(k) >= 0; });
  }
  function btn(c, label, now) { return '<button type="button" data-knvote="' + c + '" aria-pressed="' + (now === c) + '">' + (now === c ? "✓ " : "") + label + "</button>"; }
  function inner() {
    var now = mine().c;
    return "<h3>" + L("General Science ಪುಸ್ತಕ ಕನ್ನಡದಲ್ಲೂ ಬೇಕೇ?", "Do you want the General Science book in Kannada too?") + "</h3><p>" +
      (now ? L("ಧನ್ಯವಾದ! ನಿಮ್ಮ ವೋಟ್ ದಾಖಲಾಗಿದೆ. ಆಯ್ಕೆ ಬದಲಿಸಲು ಇನ್ನೊಂದು ಬಟನ್ ಒತ್ತಿ.", "Thank you! Your vote is counted. Tap the other button to change it.")
           : L("ಈ ಪುಸ್ತಕ ಈಗ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿದೆ. ಹೆಚ್ಚು ಜನರು ಕನ್ನಡಕ್ಕೆ ವೋಟ್ ಮಾಡಿದರೆ, ಕನ್ನಡದಲ್ಲೂ ನೀಡುತ್ತೇವೆ.", "The book is in English now. If most students vote for Kannada, we will bring it out in Kannada too.")) +
      '</p><div class="knv-b">' + btn("kn", L("ಹೌದು, ಕನ್ನಡದಲ್ಲಿ ಬೇಕು", "Yes, I want it in Kannada"), now) + btn("en", L("ಇಂಗ್ಲಿಷ್ ಸಾಕು", "English is enough"), now) + "</div>";
  }
  function html(id) { return open() ? '<div class="knv"' + (id ? ' id="' + id + '"' : "") + " data-noi18n>" + inner() + "</div>" : ""; }
  function redraw() { document.querySelectorAll(".knv").forEach(function (x) { x.innerHTML = inner(); }); }
  function jump() {                                             /* twice: covers above the box load late and push it down */
    if (location.hash !== "#kannada-vote") return;
    [150, 1200].forEach(function (ms) { setTimeout(function () { var el = document.getElementById("kannada-vote"); if (el) el.scrollIntoView({ block: "center", behavior: "instant" }); }, ms); });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-knvote]"); if (!b || busy) return;
    var c = b.dataset.knvote, v = mine(); if (v.c === c) return;
    if (!v.id) { v.id = rnd(); save(v); }                          /* kept even if sending fails, so a retry is still the same voter */
    busy = true; var box = b.closest(".knv"); box.classList.add("wait");
    fetch("/api/vote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ poll: POLL, choice: c, voter: v.id }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); v.c = c; save(v); redraw(); var f = box.querySelector('[data-knvote="' + c + '"]'); if (f) f.focus({ preventScroll: true }); D.toast(L("ಧನ್ಯವಾದ! ನಿಮ್ಮ ವೋಟ್ ದಾಖಲಾಗಿದೆ.", "Thank you! Your vote is counted.")); })
      .catch(function () { D.toast(L("ವೋಟ್ ದಾಖಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಒತ್ತಿ.", "Your vote was not saved. Check your internet and tap again.")); })
      .then(function () { busy = false; box.classList.remove("wait"); });
  });

  var st = document.createElement("style");
  st.textContent = ".knv{grid-column:1/-1;margin:28px 0 4px;padding:22px 26px;border-radius:18px;background:#272361;color:#fff}" +
    "html .knv h3{margin:0 0 6px;font-size:1.25rem;line-height:1.5;color:#fff}.knv p{margin:0 0 14px;color:#D9D7F7;font-size:.95rem;line-height:1.65}" +
    ".knv-b{display:flex;flex-wrap:wrap;gap:10px}.knv button{min-height:46px;padding:8px 18px;border:1.5px solid #fff;border-radius:12px;background:#fff;color:#272361;font:inherit;font-weight:700;font-size:.93rem;line-height:1.4;cursor:pointer}" +
    '.knv button[data-knvote="en"]{background:transparent;color:#fff;border-color:rgba(255,255,255,.55)}.knv button[aria-pressed="true"],.knv button[data-knvote="en"][aria-pressed="true"]{background:#BFF0D4;border-color:#BFF0D4;color:#0C4434}' +
    ".knv button:focus-visible{outline:3px solid #F2C94C;outline-offset:2px}.knv.wait{opacity:.6}.vs-pan .knv{margin:20px 34px 0}.vs-pan .knv:last-child{margin-bottom:34px}" +
    "@media(max-width:640px){.knv{padding:18px 16px}.knv button{flex:1 1 100%}.vs-pan .knv{margin:14px 14px 0}}";
  document.head.appendChild(st);
  window.KNVOTE = { html: html, jump: jump };
})();
