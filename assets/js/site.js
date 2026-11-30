(function () {
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // close mobile menu after tapping a link
  document.querySelectorAll(".nav ul a").forEach(function (a) {
    a.addEventListener("click", function () { document.querySelector(".nav ul").classList.remove("open"); });
  });

  if (window.TESTS) {
    var q = window.TESTS.reduce(function (s, t) { return s + t.qs.length; }, 0);
    set("stat-tests", window.TESTS.length);
    set("stat-q", q);
  }

  var grid = document.getElementById("pdf-grid");
  if (!grid) return;
  var all = [], cat = "ಎಲ್ಲಾ", term = "";

  fetch("/data/pdfs.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      all = (d.items || []).filter(function (x) { return x && x.title && (x.file || x.link); });
      all.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
      set("stat-pdf", all.length);
      filters();
      render();
    })
    .catch(function () {
      grid.innerHTML = '<div class="empty">PDF ಪಟ್ಟಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.</div>';
    });

  function filters() {
    var cats = ["ಎಲ್ಲಾ"];
    all.forEach(function (x) { if (x.category && cats.indexOf(x.category) < 0) cats.push(x.category); });
    var box = document.getElementById("filters");
    box.innerHTML = cats.map(function (c) {
      return '<button class="chip' + (c === cat ? " on" : "") + '" data-c="' + esc(c) + '">' + esc(c) + "</button>";
    }).join("") + '<input class="search" type="search" placeholder="ಹುಡುಕಿ / Search…" aria-label="Search PDFs">';
    box.querySelectorAll(".chip").forEach(function (b) {
      b.onclick = function () { cat = b.dataset.c; box.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("on", x === b); }); render(); };
    });
    box.querySelector(".search").oninput = function (e) { term = e.target.value.trim().toLowerCase(); render(); };
  }

  function render() {
    var now = Date.now();
    var list = all.filter(function (x) {
      if (cat !== "ಎಲ್ಲಾ" && x.category !== cat) return false;
      if (!term) return true;
      return [x.title, x.title_en, x.description, x.category].join(" ").toLowerCase().indexOf(term) >= 0;
    });
    if (!list.length) { grid.innerHTML = '<div class="empty">ಯಾವುದೇ PDF ಸಿಗಲಿಲ್ಲ.</div>'; return; }
    grid.innerHTML = list.map(function (x) {
      var isNew = x.date && (now - new Date(x.date).getTime()) < 14 * 864e5;
      var ext = !x.file && x.link;
      var url = ext ? x.link : encodeURI(x.file);
      if (!/^(https:\/\/|\/)/.test(url)) url = "#";
      return '<article class="pdf">' +
        '<div class="pdf-top"><div class="pdf-ico">PDF</div><div><h3>' + esc(x.title) + '</h3>' +
        (x.title_en ? '<span class="en">' + esc(x.title_en) + "</span>" : "") + "</div></div>" +
        "<p>" + esc(x.description || "") + "</p>" +
        '<div class="pdf-meta">' + (isNew ? '<span class="badge new">ಹೊಸದು</span>' : "") +
        (x.category ? '<span class="badge">' + esc(x.category) + "</span>" : "") +
        (x.size ? '<span class="badge g">' + esc(x.size) + "</span>" : "") +
        (x.date ? '<span class="badge g">' + fmt(x.date) + "</span>" : "") + "</div>" +
        '<div class="pdf-act"><a class="btn btn-line" href="' + esc(url) + '" target="_blank" rel="noopener">ಓದಿ</a>' +
        '<a class="btn btn-navy" href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener"' : " download") + '>⬇ ಡೌನ್‌ಲೋಡ್</a></div></article>';
    }).join("");
  }

  function fmt(d) {
    var t = new Date(d);
    return isNaN(t) ? esc(d) : t.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
})();
