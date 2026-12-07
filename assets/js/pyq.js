/* PYQ bank: every PYQ in the test series, filterable by exam, year and chapter/subject. */
(function () {
  var D = window.D, esc = D.esc, K = ["ಅ", "ಆ", "ಇ", "ಈ"], PER = 15;
  var app = document.getElementById("pyq-app");
  var T = window.TESTS || [];
  var Q = [];
  var seen = {};   // same PYQ in a chapter test and a full-year paper: list once, keep the chapter link, take subject/explanation from the paper
T.forEach(function (t) { t.qs.forEach(function (q, i) {
  if (!q.pyq) return;
  var k = q.pyq + "|" + String(q.same_en || q.q_en || q.q).toLowerCase().replace(/[^a-z0-9ಀ-೿]+/g, "").slice(0, 160);
  if (seen[k]) { var p = seen[k]; ["sub", "x", "note"].forEach(function (f) { if (!p[f] && q[f]) p[f] = q[f]; }); if (q.sub && p.tag === "PYQ") p.tag = q.tag; return; }
  Q.push(seen[k] = Object.assign({ ch: t.ch, chT: t.title, id: t.ch + "-" + i }, q));
}); });
  function bk(n) { return n > 500 ? "pr" : n > 400 ? "sc" : n > 300 ? "up" : n > 200 ? "lr" : n > 100 ? "in" : "ka"; }
  function lbl(n) { var b = bk(n); return b === "up" ? "UPSC " + (2000 + n % 100) + " · GS I" : b === "pr" ? "ಪಂಚಾಯತ್ ರಾಜ್ · ಅಧ್ಯಾಯ " + (n - 500) : b === "sc" ? "ವಿಜ್ಞಾನ · ಅಧ್ಯಾಯ " + (n - 400) : b === "lr" ? "ಭೂ ಸುಧಾರಣೆ" : b === "in" ? "ಭಾರತ · ಅಧ್ಯಾಯ " + (n - 100) : "ಅಧ್ಯಾಯ " + n; }
  function opts(book, head) {
    var o = T.filter(function (t) { return bk(t.ch) === book; }).map(function (t) { var n = Q.filter(function (q) { return q.ch === t.ch; }).length; return n ? '<option value="' + t.ch + '">' + (book === "up" ? "" : t.ch % 100 + ". ") + esc(t.title) + " (" + n + ")</option>" : ""; }).join("");
    return o ? '<optgroup label="' + head + '">' + o + "</optgroup>" : "";
  }
  function exam(q) { return q.pyq.replace(/\s*\(.*\)$/, "").replace(/\s*\d{4}(\s*\(.*)?$/, "").replace(/\s+\d{4}.*/, "").trim(); }
  function year(q) { var m = q.pyq.match(/(20\d\d|19\d\d)/); return m ? m[1] : ""; }
  Q.forEach(function (q) { q.ex = exam(q); q.yr = year(q); });
  Q.sort(function (a, b) { return b.yr.localeCompare(a.yr) || a.ch - b.ch; });

  function uniq(f) { var s = []; Q.forEach(function (q) { var v = f(q); if (v && s.indexOf(v) < 0) s.push(v); }); return s; }
  var exams = uniq(function (q) { return q.ex; }).sort();
  var years = uniq(function (q) { return q.yr; }).sort().reverse();
  var subs = uniq(function (q) { return q.sub; }).sort();   // subject tags (UPSC full papers)
  function subKn(s) { var q = Q.find(function (x) { return x.sub === s; }); return q ? q.tag : s; }
  var st = { ex: "", yr: "", ch: "", sb: "", t: "", page: 1 };
  var hp = new URLSearchParams(location.hash.slice(1));
  ["ex", "yr", "ch", "sb"].forEach(function (k) { if (hp.get(k)) st[k] = hp.get(k); });
  if (hp.get("t")) st.t = hp.get("t").trim().toLowerCase();   // keyword from the app's global search

  app.innerHTML = '<div class="filters">' +
    '<label>ಪರೀಕ್ಷೆ<select class="sel" id="f-ex"><option value="">ಎಲ್ಲ ಪರೀಕ್ಷೆಗಳು</option>' + exams.map(function (e) { return '<option value="' + esc(e) + '">' + esc(e) + " (" + Q.filter(function (q) { return q.ex === e; }).length + ")</option>"; }).join("") + "</select></label>" +
    '<label>ವರ್ಷ<select class="sel" id="f-yr"><option value="">ಎಲ್ಲ ವರ್ಷಗಳು</option>' + years.map(function (y) { return "<option>" + y + "</option>"; }).join("") + "</select></label>" +
    (subs.length ? '<label>ವಿಷಯ<select class="sel" id="f-sb"><option value="">ಎಲ್ಲ ವಿಷಯಗಳು</option>' + subs.map(function (s) { return '<option value="' + esc(s) + '">' + esc(subKn(s)) + " (" + Q.filter(function (q) { return q.sub === s; }).length + ")</option>"; }).join("") + "</select></label>" : "") +
    '<label>ಅಧ್ಯಾಯ / ಪತ್ರಿಕೆ<select class="sel" id="f-ch"><option value="">ಎಲ್ಲ ಅಧ್ಯಾಯಗಳು</option>' + opts("ka", "ಕರ್ನಾಟಕ ಭೂಗೋಳ") + opts("in", "ಭಾರತದ ಭೂಗೋಳ") + opts("sc", "ವಿಜ್ಞಾನ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ") + opts("pr", "ಪಂಚಾಯತ್ ರಾಜ್ ಮತ್ತು ಸಹಕಾರ") + opts("up", "UPSC ಪೂರ್ಣ ಪತ್ರಿಕೆಗಳು") + "</select></label>" +
    '<label>ಹುಡುಕಿ<input class="sel" id="f-t" type="search" placeholder="ಪದ / keyword" style="background-image:none"></label></div>' +
    '<div class="toolbar" style="margin-bottom:14px"><p class="count" id="pc" style="margin:0"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-line btn-sm" id="reset" type="button">ಫಿಲ್ಟರ್ ತೆರವು</button><a class="btn btn-navy btn-sm" id="practice" href="#">ಈ ಪ್ರಶ್ನೆಗಳ ಅಭ್ಯಾಸ ಟೆಸ್ಟ್ →</a></div></div>' +
    '<div class="pq" id="pl"></div><div class="p-nav" id="pg"></div>';
  var $ = function (id) { return document.getElementById(id); };
  var F = ["f-ex", "f-yr", "f-ch"].concat($("f-sb") ? ["f-sb"] : []);
  F.forEach(function (id) { $(id).value = st[id.slice(2)]; });
  $("f-t").value = hp.get("t") || "";
  F.forEach(function (id) { $(id).addEventListener("change", function () { st[id.slice(2)] = this.value; st.page = 1; render(); }); });
  $("f-t").addEventListener("input", function () { st.t = this.value.trim().toLowerCase(); st.page = 1; render(); });
  $("reset").onclick = function () { st = { ex: "", yr: "", ch: "", sb: "", t: "", page: 1 }; F.concat(["f-t"]).forEach(function (id) { $(id).value = ""; }); render(); };

  function list() {
    return Q.filter(function (q) {
      return (!st.ex || q.ex === st.ex) && (!st.yr || q.yr === st.yr) && (!st.ch || String(q.ch) === String(st.ch)) && (!st.sb || q.sub === st.sb) &&
        (!st.t || (q.q + " " + (q.q_en || "") + " " + q.o.join(" ")).toLowerCase().indexOf(st.t) >= 0);
    });
  }
  function render() {
    var L = list(), pages = Math.max(1, Math.ceil(L.length / PER));
    st.page = Math.min(st.page, pages);
    var h = new URLSearchParams(); ["ex", "yr", "ch", "sb"].forEach(function (k) { if (st[k]) h.set(k, st[k]); });
    history.replaceState(null, "", location.pathname + (h.toString() ? "#" + h.toString() : ""));
    $("pc").textContent = L.length + " ಪ್ರಶ್ನೆಗಳು" + (pages > 1 ? " · ಪುಟ " + st.page + " / " + pages : "");
    $("practice").href = "/tests#pyq" + (h.toString() ? "?" + h.toString() : "");
    $("practice").style.display = L.length >= 3 ? "" : "none";
    var sl = L.slice((st.page - 1) * PER, st.page * PER);
    $("pl").innerHTML = sl.length ? sl.map(function (q, i) {
      var n = (st.page - 1) * PER + i + 1;
      return '<div class="qbox rv"><div class="src"><span class="tag pyq">PYQ · ' + esc(q.pyq) + '</span>' + (q.sub ? '<span class="badge">' + esc(q.tag) + "</span>" : "") + '<a class="badge g" href="/tests#ch-' + q.ch + '">' + (q.sub ? esc(q.chT) : lbl(q.ch) + " · " + esc(q.chT)) + "</a></div>" +
        "<h2" + (q.q.length > 160 ? ' class="long"' : "") + ">" + n + ". " + esc(q.q) + "</h2>" +
        (q.q_en ? '<details class="en-q"><summary>English · ಮೂಲ ಪ್ರಶ್ನೆ</summary><p>' + esc(q.q_en) + "</p>" + (q.o_en ? '<ol type="a">' + q.o_en.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ol>" : "") + "</details>" : "") +
        q.o.map(function (o, k) { return '<div class="opt" data-k="' + k + '" style="cursor:default"><span class="k">' + K[k] + "</span><span>" + esc(o) + "</span></div>"; }).join("") +
        '<button class="btn btn-line btn-sm reveal" type="button" data-a="' + q.a + '">ಉತ್ತರ ತೋರಿಸಿ</button>' +
        '<div class="ans" hidden>' + (q.x ? '<div class="expl"><b>ವಿವರಣೆ:</b> ' + esc(q.x) + "</div>" : "") + (q.note ? '<div class="kn-note">ℹ️ ' + esc(q.note) + "</div>" : "") + "</div></div>";
    }).join("") : '<div class="empty">ಈ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಇಲ್ಲ.</div>';
    var nav = "";
    if (pages > 1) nav = '<button class="btn btn-line" id="pv" type="button"' + (st.page < 2 ? " disabled" : "") + '>← ಹಿಂದಿನ</button><button class="btn btn-navy" id="nx" type="button"' + (st.page >= pages ? " disabled" : "") + ">ಮುಂದಿನ →</button>";
    $("pg").innerHTML = nav;
    if ($("pv")) $("pv").onclick = function () { st.page--; render(); app.scrollIntoView({ behavior: "smooth" }); };
    if ($("nx")) $("nx").onclick = function () { st.page++; render(); app.scrollIntoView({ behavior: "smooth" }); };
    D.reveal($("pl"));
  }
  $("pl").addEventListener("click", function (e) {
    var b = e.target.closest(".reveal"); if (!b) return;
    var box = b.closest(".qbox"), a = +b.dataset.a;
    box.querySelectorAll(".opt").forEach(function (o) { if (+o.dataset.k === a) { o.classList.add("ok"); o.lastChild.insertAdjacentHTML("beforeend", " <b>· ಸರಿ ಉತ್ತರ</b>"); } });
    box.querySelector(".ans").hidden = false; b.remove();
  });
  render();
})();
