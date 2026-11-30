/* Daksha free test series — Read → Test → Revise, per chapter. */
(function () {
  var T = window.TESTS || [];
  var BOOK = {};
  (window.BOOK || []).forEach(function (b) { BOOK[b.ch] = b; });
  var app = document.getElementById("app");
  var title = document.getElementById("q-title");
  var sub = document.getElementById("q-sub");
  var K = ["ಅ", "ಆ", "ಇ", "ಈ"];
  var MIX = 25;
  var cur = null;

  /* ---------- storage (per device; never required) ---------- */
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function mark(k, id, v) { var o = get(k); o[id] = v; put(k, o); }
  function readOf(n) { return get("daksha-read")[n]; }
  function lastOf(id) { return get("daksha-last")[id]; }
  function bestOf(id) { return get("daksha-best")[id]; }
  function revOf(n) { return get("daksha-rev")[n]; }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function top() { window.scrollTo({ top: 0, behavior: "smooth" }); }
  function pdf(n) { return "/assets/book/ch" + (n < 10 ? "0" : "") + n + ".pdf"; }
  function chap(n) { return T.find(function (x) { return x.ch === n; }); }
  function pyq(q) { return q.pyq ? ' <span class="tag pyq">PYQ · ' + esc(q.pyq) + "</span>" : ""; }
  /* question text + (for PYQs) the original English question in a fold-out */
  function qhead(q) {
    var h = "<h2" + (q.q.length > 160 ? ' class="long"' : "") + ">" + esc(q.q) + "</h2>";
    if (q.q_en) {
      h += '<details class="en-q"><summary>English · ಮೂಲ ಪ್ರಶ್ನೆ</summary><p>' + esc(q.q_en) + "</p>" +
        (q.o_en ? '<ol type="a">' + q.o_en.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ol>" : "") + "</details>";
    }
    return h;
  }

  /* ---------- routing ---------- */
  function route() {
    var h = location.hash.replace("#", ""), m;
    if (h === "mix") return start("mix");
    if ((m = h.match(/^ch-(\d+)$/)) && chap(+m[1])) return start("ch-" + m[1], chap(+m[1]));
    if ((m = h.match(/^rev-(\d+)$/)) && chap(+m[1])) return revise(chap(+m[1]));
    list();
  }

  /* ---------- chapter list ---------- */
  function list() {
    cur = null;
    title.textContent = "ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ";
    sub.textContent = "ಓದಿ → ಟೆಸ್ಟ್ ಬರೆಯಿರಿ → ತಪ್ಪುಗಳನ್ನು ಪುನರಾವರ್ತಿಸಿ. ಲಾಗಿನ್ ಬೇಡ.";
    var done = T.filter(function (t) { return revOf(t.ch); }).length;
    var total = T.reduce(function (s, t) { return s + t.qs.length; }, 0);
    var bm = bestOf("mix");

    var html = '<div class="steps-intro">' +
      '<div class="si"><b>①</b><span><b>ಓದಿ</b>ಅಧ್ಯಾಯದ PDF ತೆರೆದು ಓದಿ</span></div>' +
      '<div class="si"><b>②</b><span><b>ಟೆಸ್ಟ್</b>ಅದೇ ಅಧ್ಯಾಯದ MCQ ಬರೆಯಿರಿ</span></div>' +
      '<div class="si"><b>③</b><span><b>ಪುನರಾವರ್ತನೆ</b>ತಪ್ಪಾದ ಪ್ರಶ್ನೆಗಳನ್ನು ಸರಿ ಉತ್ತರದೊಂದಿಗೆ ಮತ್ತೆ ನೋಡಿ</span></div></div>' +
      '<div class="prog"><div><b>ನಿಮ್ಮ ಪ್ರಗತಿ</b> · ' + done + " / " + T.length + ' ಅಧ್ಯಾಯ ಪೂರ್ಣ</div><div class="bar"><i style="width:' + (100 * done / T.length) + '%"></i></div></div>' +
      '<div class="chlist">';

    T.forEach(function (t) {
      var n = t.ch, id = "ch-" + n, r = readOf(n), l = lastOf(id), b = bestOf(id), v = revOf(n), bk = BOOK[n] || {};
      var next = !r ? 1 : !l ? 2 : !v ? 3 : 0;
      html += '<div class="chc' + (next === 0 ? " done" : "") + '">' +
        '<div class="chc-h"><span class="ch-n">' + (n < 10 ? "0" : "") + n + "</span><div><h3>" + esc(t.title) + "</h3>" +
        (t.en ? '<span class="en">' + esc(t.en) + "</span>" : "") + "</div>" +
        (b != null ? '<span class="best">ಉತ್ತಮ ' + b + "%</span>" : "") + "</div>" +
        '<div class="stp">' +
        '<a class="st' + (r ? " ok" : "") + (next === 1 ? " nx" : "") + '" href="' + pdf(n) + '" target="_blank" rel="noopener" data-read="' + n + '">' +
        "<i>" + (r ? "✓" : "①") + "</i><span>ಓದಿ<small>" + (bk.pages ? bk.pages + " ಪುಟ · " + bk.mb + " MB" : "PDF") + "</small></span></a>" +
        '<a class="st' + (l ? " ok" : "") + (next === 2 ? " nx" : "") + '" href="#' + id + '" data-test="' + n + '">' +
        "<i>" + (l ? "✓" : "②") + "</i><span>ಟೆಸ್ಟ್<small>" + (l ? "ಕೊನೆಯ ಅಂಕ " + l.pct + "%" : t.qs.length + " ಪ್ರಶ್ನೆ") + "</small></span></a>" +
        (l ? '<a class="st' + (v ? " ok" : "") + (next === 3 ? " nx" : "") + '" href="#rev-' + n + '">'
           : '<span class="st off" title="ಮೊದಲು ಟೆಸ್ಟ್ ಬರೆಯಿರಿ">') +
        "<i>" + (v ? "✓" : "③") + "</i><span>ಪುನರಾವರ್ತನೆ<small>" + (l ? wrongCount(t, l) + " ತಪ್ಪು" : "ಟೆಸ್ಟ್ ನಂತರ") + "</small></span>" + (l ? "</a>" : "</span>") +
        "</div></div>";
    });

    html += "</div>" +
      '<button class="t-card mix" data-h="mix" style="margin-top:28px;width:100%"><span class="n">FINAL MOCK</span><h3>ಮಿಶ್ರ ಮಾಕ್ ಟೆಸ್ಟ್ – ' + MIX + " ಪ್ರಶ್ನೆಗಳು</h3>" +
      '<span class="en">All chapters · new random set each time · take it after finishing the book</span>' +
      '<div class="foot"><span>' + total + " ಪ್ರಶ್ನೆಗಳ ಬ್ಯಾಂಕ್</span>" + (bm != null ? '<span class="best">ಉತ್ತಮ ' + bm + "%</span>" : "") + "</div></button>" +
      '<p class="note">ಪ್ರಶ್ನೆಗಳು ದಕ್ಷ “ಕರ್ನಾಟಕದ ಭೂಗೋಳಶಾಸ್ತ್ರ – ನಕ್ಷೆಗಳ ಮೂಲಕ” ಪುಸ್ತಕದಿಂದ, ಜೊತೆಗೆ ಪ್ರತಿ ಅಧ್ಯಾಯಕ್ಕೆ ಸಂಬಂಧಿಸಿದ KAS (2014–2026), UPSC ಪ್ರಿಲಿಮ್ಸ್, KPSC FDA ಮತ್ತು KEA PSI ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (PYQ). ನಿಮ್ಮ ಪ್ರಗತಿ ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ.</p>';
    app.innerHTML = html;

    app.querySelectorAll("[data-read]").forEach(function (a) {
      a.addEventListener("click", function () { mark("daksha-read", a.dataset.read, Date.now()); setTimeout(list, 300); });
    });
    app.querySelectorAll("[data-test]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var n = a.dataset.test;
        if (!readOf(n) && !lastOf("ch-" + n) &&
            !confirm("ಮೊದಲು ಅಧ್ಯಾಯ " + n + " ಓದುವುದು ಉತ್ತಮ.\nಓದದೇ ಟೆಸ್ಟ್ ಬರೆಯಬೇಕೇ?")) e.preventDefault();
      });
    });
    app.querySelector(".mix").onclick = function () { location.hash = "mix"; };
  }

  function wrongCount(t, l) {
    return t.qs.filter(function (q, j) { return l.ans[j] !== q.a; }).length;
  }

  /* ---------- test player ---------- */
  function start(id, t) {
    var qs;
    if (id === "mix") {
      var pool = [];
      T.forEach(function (x) { x.qs.forEach(function (q) { pool.push(Object.assign({ ch: x.ch }, q)); }); });
      qs = shuffle(pool).slice(0, MIX);
      title.textContent = "ಮಿಶ್ರ ಮಾಕ್ ಟೆಸ್ಟ್";
      sub.textContent = "ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳಿಂದ " + qs.length + " ಯಾದೃಚ್ಛಿಕ ಪ್ರಶ್ನೆಗಳು";
    } else {
      qs = t.qs.slice();
      title.textContent = "② ಟೆಸ್ಟ್ · ಅಧ್ಯಾಯ " + t.ch;
      sub.textContent = t.title + (t.en ? " · " + t.en : "");
    }
    cur = { id: id, t: t, qs: qs, ans: qs.map(function () { return null; }), i: 0, t0: Date.now() };
    ask();
    top();
  }

  function ask() {
    var q = cur.qs[cur.i], n = cur.qs.length;
    var answered = cur.ans.filter(function (a) { return a != null; }).length;
    var html = '<div class="player"><div class="p-top"><span>ಪ್ರಶ್ನೆ <b>' + (cur.i + 1) + "</b> / " + n + "</span><span>ಉತ್ತರಿಸಿದ್ದು " + answered + "/" + n + "</span></div>" +
      '<div class="bar"><i style="width:' + (100 * answered / n) + '%"></i></div>' +
      '<div class="qbox">' + (q.tag && !q.pyq ? '<span class="tag">' + esc(q.tag) + "</span>" : "") +
      (q.ch ? ' <span class="tag" style="background:#f0f2f6;color:var(--muted)">ಅಧ್ಯಾಯ ' + q.ch + "</span>" : "") + pyq(q) +
      qhead(q);
    q.o.forEach(function (o, k) {
      html += '<button class="opt' + (cur.ans[cur.i] === k ? " sel" : "") + '" data-k="' + k + '"><span class="k">' + K[k] + "</span><span>" + esc(o) + "</span></button>";
    });
    html += '<div class="p-nav"><button class="btn btn-line" id="prev"' + (cur.i ? "" : ' disabled style="opacity:.4"') + ">← ಹಿಂದೆ</button>" +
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
        ask();
        if (cur.i < n - 1) setTimeout(function () { if (cur) { cur.i++; ask(); } }, 220);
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

  /* ---------- result ---------- */
  function result() {
    var n = cur.qs.length, right = 0, wrong = 0;
    cur.qs.forEach(function (q, j) { if (cur.ans[j] == null) return; if (cur.ans[j] === q.a) right++; else wrong++; });
    var pct = Math.round(100 * right / n);
    var b = get("daksha-best"); if (b[cur.id] == null || pct > b[cur.id]) mark("daksha-best", cur.id, pct);
    var secs = Math.round((Date.now() - cur.t0) / 1000);
    var isCh = cur.id !== "mix", ch = isCh ? cur.t.ch : 0;
    if (isCh) {
      mark("daksha-last", cur.id, { ans: cur.ans, pct: pct, at: Date.now() });
      var rv = get("daksha-rev"); delete rv[ch]; put("daksha-rev", rv); // new attempt → revise again
    }
    var msg = pct >= 80 ? "ಅದ್ಭುತ! ತಪ್ಪಾದವನ್ನು ಒಮ್ಮೆ ನೋಡಿ, ನಂತರ ಮುಂದಿನ ಅಧ್ಯಾಯ." : pct >= 50 ? "ಚೆನ್ನಾಗಿದೆ. ತಪ್ಪಾದ ಪ್ರಶ್ನೆಗಳನ್ನು ಪುನರಾವರ್ತಿಸಿ." : "ಪುನರಾವರ್ತನೆ ಮಾಡಿ, ಅಧ್ಯಾಯ ಮತ್ತೆ ಓದಿ, ನಂತರ ಮರುಪ್ರಯತ್ನಿಸಿ.";
    var html = '<div class="player"><div class="result"><div class="ring" style="--p:' + pct + '"><div>' + pct + "%</div></div>" +
      "<h2>" + right + " / " + n + " ಸರಿ</h2><p>" + msg + "<br>ತಪ್ಪು " + wrong + " · ಬಿಟ್ಟದ್ದು " + (n - right - wrong) + " · ಸಮಯ " + Math.floor(secs / 60) + "ನಿ " + (secs % 60) + "ಸೆ</p>" +
      '<div class="row">' +
      (isCh ? '<a class="btn btn-gold" href="#rev-' + ch + '">③ ಪುನರಾವರ್ತನೆ ಮಾಡಿ →</a>' : '<button class="btn btn-gold" id="retry">↻ ಹೊಸ ಮಾಕ್</button>') +
      '<a class="btn btn-ghost" href="#">ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳು</a>' +
      '<a class="btn btn-ghost" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(location.origin + "/tests.html") + "&text=" +
      encodeURIComponent("ದಕ್ಷ ಉಚಿತ ಟೆಸ್ಟ್‌ನಲ್ಲಿ ನನಗೆ " + pct + "% ಬಂತು. ನೀವೂ ಪ್ರಯತ್ನಿಸಿ!") + '">ಹಂಚಿಕೊಳ್ಳಿ</a></div></div>';
    if (!isCh) html += '<h2 style="font-size:1.4rem">ಉತ್ತರಗಳ ವಿಮರ್ಶೆ</h2><div class="rev">' + cards(cur.qs, cur.ans, false) + "</div>";
    html += "</div>";
    app.innerHTML = html;
    var r = document.getElementById("retry"); if (r) r.onclick = function () { start("mix"); };
    top();
  }

  /* ---------- ③ revise ---------- */
  function revise(t) {
    var id = "ch-" + t.ch, l = lastOf(id);
    title.textContent = "③ ಪುನರಾವರ್ತನೆ · ಅಧ್ಯಾಯ " + t.ch;
    sub.textContent = t.title + (t.en ? " · " + t.en : "");
    if (!l) {
      app.innerHTML = '<div class="player"><div class="empty">ಮೊದಲು ಈ ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.<br><br><a class="btn btn-navy" href="#' + id + '">② ಟೆಸ್ಟ್ ಬರೆಯಿರಿ</a></div></div>';
      return top();
    }
    mark("daksha-rev", t.ch, Date.now());
    var miss = [], missAns = [];
    t.qs.forEach(function (q, j) { if (l.ans[j] !== q.a) { miss.push(q); missAns.push(l.ans[j]); } });
    var nextCh = chap(t.ch + 1);
    var html = '<div class="player"><div class="rev-sum"><div><b>ಕೊನೆಯ ಅಂಕ ' + l.pct + "%</b><span>" +
      (miss.length ? miss.length + " ಪ್ರಶ್ನೆಗಳನ್ನು ಸರಿ ಉತ್ತರದೊಂದಿಗೆ ಮತ್ತೆ ಓದಿ." : "ಎಲ್ಲಾ ಉತ್ತರಗಳೂ ಸರಿ! 🎉") + "</span></div>" +
      '<div class="row"><a class="btn btn-line" href="' + pdf(t.ch) + '" target="_blank" rel="noopener">① ಅಧ್ಯಾಯ ಮತ್ತೆ ಓದಿ</a>' +
      '<a class="btn btn-line" href="#' + id + '">② ಮತ್ತೆ ಟೆಸ್ಟ್</a></div></div>';
    if (miss.length) html += '<div class="rev">' + cards(miss, missAns, true) + "</div>";
    html += '<div class="p-nav" style="margin-top:8px"><a class="btn btn-line" href="#">← ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳು</a>' +
      (nextCh ? '<a class="btn btn-gold" href="' + pdf(nextCh.ch) + '" target="_blank" rel="noopener" id="nextread">ಮುಂದಿನ ಅಧ್ಯಾಯ ' + nextCh.ch + " ಓದಿ →</a>"
              : '<a class="btn btn-gold" href="#mix">ಅಂತಿಮ ಮಾಕ್ ಟೆಸ್ಟ್ →</a>') + "</div></div>";
    app.innerHTML = html;
    var nr = document.getElementById("nextread");
    if (nr) nr.addEventListener("click", function () { mark("daksha-read", nextCh.ch, Date.now()); });
    top();
  }

  function cards(qs, ans, onlyMiss) {
    return qs.map(function (q, j) {
      var a = ans[j];
      var h = '<div class="qbox"><span class="tag">' + (onlyMiss ? "" : (j + 1) + " · ") +
        (a == null ? "ಬಿಟ್ಟದ್ದು" : a === q.a ? "ಸರಿ ✓" : "ತಪ್ಪು ✕") + "</span>" + pyq(q) + qhead(q);
      q.o.forEach(function (o, k) {
        var c = k === q.a ? " ok" : k === a ? " bad" : "";
        h += '<div class="opt' + c + '" style="cursor:default"><span class="k">' + K[k] + "</span><span>" + esc(o) +
          (k === q.a ? " <b>· ಸರಿ ಉತ್ತರ</b>" : k === a ? " · ನಿಮ್ಮ ಉತ್ತರ" : "") + "</span></div>";
      });
      if (q.note) h += '<div class="kn-note">ℹ️ ' + esc(q.note) + "</div>";
      return h + "</div>";
    }).join("");
  }

  window.addEventListener("hashchange", function () { route(); top(); });
  route();
})();
