(function () {
  var D = window.D, esc = D.esc;
  var feat = document.getElementById("featured"), grid = document.getElementById("pdf-grid"), chips = document.getElementById("cats"),
    q = document.getElementById("q"), sort = document.getElementById("sort"), count = document.getElementById("count");
  var cat = "ಎಲ್ಲಾ", items = [];

  LIB.bind(feat); LIB.bind(grid);
  LIB.load().then(function (all) {
    var books = all.filter(function (x) { return x.chapters && x.chapters.length; });
    items = all.filter(function (x) { return !(x.chapters && x.chapters.length); });
    feat.innerHTML = (window.KNVOTE ? KNVOTE.html("kannada-vote") : "") + books.map(LIB.folder).join("");
    var cats = ["ಎಲ್ಲಾ"];
    items.forEach(function (x) { if (x.category && cats.indexOf(x.category) < 0) cats.push(x.category); });
    chips.innerHTML = cats.map(function (c) { return '<button class="chip" type="button" aria-pressed="' + (c === cat) + '" data-c="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return; cat = b.dataset.c;
      chips.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); render();
    });
    q.addEventListener("input", render); sort.addEventListener("change", render);
    render(); D.reveal(feat); deep(); if (window.KNVOTE) KNVOTE.jump();
  }).catch(function () {
    grid.innerHTML = '<div class="empty err">PDF ಪಟ್ಟಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.</div>'; feat.innerHTML = "";
  });

  function render() {
    var t = q.value.trim().toLowerCase();
    var list = items.filter(function (x) {
      if (cat !== "ಎಲ್ಲಾ" && x.category !== cat) return false;
      return !t || [x.title, x.title_en, x.description, x.category].join(" ").toLowerCase().indexOf(t) >= 0;
    });
    var s = sort.value;
    list.sort(function (a, b) {
      if (s === "old") return String(a.date || "").localeCompare(String(b.date || ""));
      if (s === "az") return String(a.title).localeCompare(String(b.title), "kn");
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
    count.textContent = list.length + " PDF" + (cat !== "ಎಲ್ಲಾ" ? " · " + cat : "") + (t ? " · “" + q.value.trim() + "”" : "");
    grid.innerHTML = list.length ? list.map(LIB.card).join("") : '<div class="empty">ಯಾವುದೇ PDF ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಪದದಿಂದ ಹುಡುಕಿ.</div>';
    D.reveal(grid);
  }
  function deep() {
    var h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
    var el = document.getElementById(h); if (!el) return;
    el.classList.add("in"); el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.style.boxShadow = "0 0 0 3px var(--gold), var(--sh-lg)";
  }
})();
