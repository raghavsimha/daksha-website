(function () {
  var T = window.TESTS || [];
  var app = document.getElementById("app");
  var title = document.getElementById("q-title");
  var sub = document.getElementById("q-sub");
  var K = ["ಅ", "ಆ", "ಇ", "ಈ"];
  var MIX = 25;
  var cur = null; // {id, name, qs, ans, i, done}

  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function best(id) { return (store("daksha-best") || {})[id]; }
  function saveBest(id, pct) {
    var b = store("daksha-best") || {};
    if (b[id] == null || pct > b[id]) { b[id] = pct; store("daksha-best", b); }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function top() { window.scrollTo({ top: 0, behavior: "smooth" }); }

  function route() {
    var h = location.hash.replace("#", "");
    if (h === "mix") return start("mix");
    var m = h.match(/^ch-(\d+)$/);
    if (m) {
      var t = T.find(function (x) { return x.ch === +m[1]; });
      if (t) return start("ch-" + t.ch, t);
    }
    list();
  }

  function list() {
    cur = null;
    title.textContent = "ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ";
    sub.textContent = "ಅಧ್ಯಾಯ ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ತಕ್ಷಣ ಬರೆಯಲು ಆರಂಭಿಸಿ. ಲಾಗಿನ್ ಬೇಡ.";
    var total = T.reduce(function (s, t) { return s + t.qs.length; }, 0);
    var bm = best("mix");
    var html = '<div class="tests">' +
      '<button class="t-card mix" data-h="mix"><span class="n">MOCK TEST</span><h3>ಮಿಶ್ರ ಮಾಕ್ ಟೆಸ್ಟ್ – ' + MIX + ' ಪ್ರಶ್ನೆಗಳು</h3>' +
      '<span class="en">All chapters · new random set each time</span>' +
      '<div class="foot"><span>' + total + ' ಪ್ರಶ್ನೆಗಳ ಬ್ಯಾಂಕ್</span>' + (bm != null ? '<span class="best">ಉತ್ತಮ ' + bm + '%</span>' : "") + "</div></button>";
    T.forEach(function (t) {
      var b = best("ch-" + t.ch);
      html += '<button class="t-card" data-h="ch-' + t.ch + '"><span class="n">ಅಧ್ಯಾಯ ' + t.ch + '</span><h3>' + esc(t.title) + "</h3>" +
        (t.en ? '<span class="en">' + esc(t.en) + "</span>" : "") +
        '<div class="foot"><span>' + t.qs.length + " ಪ್ರಶ್ನೆಗಳು</span>" + (b != null ? '<span class="best">ಉತ್ತಮ ' + b + "%</span>" : "") + "</div></button>";
    });
    html += '</div><p class="note">ಪ್ರಶ್ನೆಗಳು ದಕ್ಷ “ಕರ್ನಾಟಕದ ಭೂಗೋಳಶಾಸ್ತ್ರ – ನಕ್ಷೆಗಳ ಮೂಲಕ” ಪುಸ್ತಕದಿಂದ. ನಿಮ್ಮ ಅಂಕಗಳು ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತವೆ.</p>';
    app.innerHTML = html;
    app.querySelectorAll(".t-card").forEach(function (b) { b.onclick = function () { location.hash = b.dataset.h; }; });
  }

  function start(id, t) {
    var qs, name;
    if (id === "mix") {
      var pool = [];
      T.forEach(function (x) { x.qs.forEach(function (q) { pool.push(Object.assign({ ch: x.ch }, q)); }); });
      qs = shuffle(pool).slice(0, MIX);
      name = "ಮಿಶ್ರ ಮಾಕ್ ಟೆಸ್ಟ್";
      sub.textContent = "ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳಿಂದ " + qs.length + " ಯಾದೃಚ್ಛಿಕ ಪ್ರಶ್ನೆಗಳು";
    } else {
      qs = t.qs.slice();
      name = "ಅಧ್ಯಾಯ " + t.ch + " · " + t.title;
      sub.textContent = t.en || "";
    }
    title.textContent = name;
    cur = { id: id, qs: qs, ans: qs.map(function () { return null; }), i: 0, t0: Date.now() };
    ask();
    top();
  }

  function ask() {
    var q = cur.qs[cur.i], n = cur.qs.length;
    var answered = cur.ans.filter(function (a) { return a != null; }).length;
    var html = '<div class="player"><div class="p-top"><span>ಪ್ರಶ್ನೆ <b>' + (cur.i + 1) + "</b> / " + n + "</span><span>ಉತ್ತರಿಸಿದ್ದು " + answered + "/" + n + "</span></div>" +
      '<div class="bar"><i style="width:' + (100 * answered / n) + '%"></i></div>' +
      '<div class="qbox">' + (q.tag ? '<span class="tag">' + esc(q.tag) + "</span>" : "") +
      (q.ch ? ' <span class="tag" style="background:#f0f2f6;color:var(--muted)">ಅಧ್ಯಾಯ ' + q.ch + "</span>" : "") +
      "<h2>" + esc(q.q) + "</h2>";
    q.o.forEach(function (o, k) {
      html += '<button class="opt' + (cur.ans[cur.i] === k ? " sel" : "") + '" data-k="' + k + '"><span class="k">' + K[k] + "</span><span>" + esc(o) + "</span></button>";
    });
    html += '<div class="p-nav"><button class="btn btn-line" id="prev"' + (cur.i ? "" : " disabled style=\"opacity:.4\"") + ">← ಹಿಂದೆ</button>" +
      (cur.i < n - 1 ? '<button class="btn btn-navy" id="next">ಮುಂದೆ →</button>' : '<button class="btn btn-gold" id="submit">ಸಲ್ಲಿಸಿ ✓</button>') +
      "</div></div>";
    html += '<div class="dots">' + cur.qs.map(function (_, j) {
      return '<button class="' + (cur.ans[j] != null ? "a" : "") + (j === cur.i ? " cur" : "") + '" data-j="' + j + '">' + (j + 1) + "</button>";
    }).join("") + "</div>";
    html += '<div class="p-nav" style="margin-top:24px"><a class="btn btn-line" href="#">✕ ಟೆಸ್ಟ್ ಬಿಡಿ</a>' +
      (cur.i < n - 1 ? '<button class="btn btn-line" id="submit2">ಈಗಲೇ ಸಲ್ಲಿಸಿ</button>' : "") + "</div></div>";
    app.innerHTML = html;

    app.querySelectorAll(".opt").forEach(function (b) {
      b.onclick = function () {
        cur.ans[cur.i] = +b.dataset.k;
        if (cur.i < n - 1) { setTimeout(function () { cur.i++; ask(); }, 220); ask(); } else ask();
      };
    });
    app.querySelectorAll(".dots button").forEach(function (b) { b.onclick = function () { cur.i = +b.dataset.j; ask(); }; });
    var p = document.getElementById("prev"); if (p && cur.i) p.onclick = function () { cur.i--; ask(); };
    var nx = document.getElementById("next"); if (nx) nx.onclick = function () { cur.i++; ask(); };
    ["submit", "submit2"].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) s.onclick = function () {
        var left = cur.ans.filter(function (a) { return a == null; }).length;
        if (left && !confirm(left + " ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿಲ್ಲ. ಸಲ್ಲಿಸಬೇಕೇ?")) return;
        result();
      };
    });
  }

  function result() {
    var n = cur.qs.length, right = 0, wrong = 0;
    cur.qs.forEach(function (q, j) { if (cur.ans[j] == null) return; if (cur.ans[j] === q.a) right++; else wrong++; });
    var pct = Math.round(100 * right / n);
    saveBest(cur.id, pct);
    var secs = Math.round((Date.now() - cur.t0) / 1000);
    var msg = pct >= 80 ? "ಅದ್ಭುತ! ಮುಂದಿನ ಅಧ್ಯಾಯಕ್ಕೆ ಹೋಗಿ." : pct >= 50 ? "ಚೆನ್ನಾಗಿದೆ. ತಪ್ಪಾದ ಪ್ರಶ್ನೆಗಳನ್ನು ಮತ್ತೆ ಓದಿ." : "ಅಧ್ಯಾಯವನ್ನು ಮತ್ತೊಮ್ಮೆ ಓದಿ, ನಂತರ ಮರುಪ್ರಯತ್ನಿಸಿ.";
    var html = '<div class="player"><div class="result"><div class="ring" style="--p:' + pct + '"><div>' + pct + "%</div></div>" +
      "<h2>" + right + " / " + n + " ಸರಿ</h2><p>" + msg + "<br>ತಪ್ಪು " + wrong + " · ಬಿಟ್ಟದ್ದು " + (n - right - wrong) + " · ಸಮಯ " + Math.floor(secs / 60) + "ನಿ " + (secs % 60) + "ಸೆ</p>" +
      '<div class="row"><button class="btn btn-gold" id="retry">↻ ಮತ್ತೆ ಬರೆಯಿರಿ</button><a class="btn btn-ghost" href="#">ಎಲ್ಲಾ ಟೆಸ್ಟ್‌ಗಳು</a>' +
      '<a class="btn btn-ghost" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(location.href) + "&text=" +
      encodeURIComponent("ದಕ್ಷ ಉಚಿತ ಟೆಸ್ಟ್‌ನಲ್ಲಿ ನನಗೆ " + pct + "% ಬಂತು. ನೀವೂ ಪ್ರಯತ್ನಿಸಿ!") + '">ಹಂಚಿಕೊಳ್ಳಿ</a></div></div>' +
      '<h2 style="font-size:1.4rem">ಉತ್ತರಗಳ ವಿಮರ್ಶೆ</h2><div class="rev">';
    cur.qs.forEach(function (q, j) {
      var a = cur.ans[j];
      html += '<div class="qbox"><span class="tag">' + (j + 1) + (a == null ? " · ಬಿಟ್ಟದ್ದು" : a === q.a ? " · ಸರಿ ✓" : " · ತಪ್ಪು ✕") + "</span><h2>" + esc(q.q) + "</h2>";
      q.o.forEach(function (o, k) {
        var c = k === q.a ? " ok" : k === a ? " bad" : "";
        html += '<div class="opt' + c + '" style="cursor:default"><span class="k">' + K[k] + "</span><span>" + esc(o) + "</span></div>";
      });
      html += "</div>";
    });
    html += "</div></div>";
    app.innerHTML = html;
    document.getElementById("retry").onclick = function () { route(); };
    top();
  }

  window.addEventListener("hashchange", function () { route(); top(); });
  route();
})();
