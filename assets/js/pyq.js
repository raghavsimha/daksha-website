/* PYQ bank: every PYQ in the test series, filterable by exam, year and chapter/subject.
   Four banks (#bk=): general studies (default) and the Paper-2 books kn / en / cs, whose questions load when chosen (tests-comm.js).
   General studies: the filters, counts and order come from pyq-idx.js (no question texts, made by tools/website/tests_split.js); banks.js then loads
   only the chapters on the page shown. A keyword search needs the texts, so it loads the subjects and shows the matches as they arrive. */
(function () {
  var D = window.D, esc = D.esc, K = ["ಅ", "ಆ", "ಇ", "ಈ"], PER = 15;
  var app = document.getElementById("pyq-app"), LN = window.LEARN, CM = window.COMM, LD = window.BANKS, turn = 0;
  var BANKS = [["", "ಸಾಮಾನ್ಯ ಅಧ್ಯಯನ"], ["kn", "ಸಾಮಾನ್ಯ ಕನ್ನಡ"], ["en", "ಸಾಮಾನ್ಯ ಇಂಗ್ಲಿಷ್"], ["cs", "ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ"], ["mx", "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · CDS / CSAT ಉನ್ನತ ಹಂತ"]];
  function open(sec, hash) {
    var my = ++turn;
    var chips = '<div class="chips" role="group" aria-label="ಪ್ರಶ್ನೆ ಬ್ಯಾಂಕ್ ಆಯ್ಕೆ" style="margin-bottom:18px">' + BANKS.map(function (b) { return '<button type="button" class="chip' + (b[0] === sec ? " on" : "") + '" aria-pressed="' + (b[0] === sec) + '" data-bk="' + b[0] + '">' + b[1] + (b[0] ? " · " + CM.n[b[0]] : "") + "</button>"; }).join("") + "</div>";
    function wire() { app.querySelectorAll("[data-bk]").forEach(function (b) { b.onclick = function () { if (b.dataset.bk !== sec) open(b.dataset.bk, b.dataset.bk ? "bk=" + b.dataset.bk : ""); }; }); }
    if (sec ? CM.done[sec] : window.PYQ_IDX) { draw(sec, hash, chips); return wire(); }
    app.innerHTML = chips + '<div class="skel" style="height:260px"></div>'; wire();
    (sec ? CM.load(sec) : LD.js(window.DQ_ENP ? "pyq-idx-en" : "pyq-idx")).then(function () { if (my === turn) { draw(sec, hash, chips); wire(); } }, function () {
      if (my !== turn) return;
      app.innerHTML = chips + '<div class="empty">ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.<br><br><button type="button" class="btn btn-navy" id="again">↻ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ</button></div>'; wire();
      document.getElementById("again").onclick = function () { open(sec, hash); };
    });
  }

  function draw(sec, hash, chips) {
  var T = (window.TESTS || []).filter(function (t) { return (t.sec || "") === sec; });
  var Q = [], tn = turn;
  if (!sec) Q = fromIndex();
  var seen = {};   // same PYQ in a chapter test and a full-year paper: list once, keep the chapter link, take subject/explanation from the paper
if (sec) T.forEach(function (t) { t.qs.concat(t.gr || []).forEach(function (q, i) {
  if (!q.pyq) return;
  var k = q.qid || q.pyq + "|" + String(q.same_en || q.q_en || q.q).toLowerCase().replace(/[^a-z0-9ಀ-೿]+/g, "").slice(0, 160);
  if (seen[k]) { var p = seen[k]; p.at[t.ch] = t.title; ["sub", "x", "note"].forEach(function (f) { if (!p[f] && q[f]) p[f] = q[f]; }); if (q.sub && p.tag === "PYQ") p.tag = q.tag; return; }
  Q.push(seen[k] = Object.assign({ ch: t.ch, chT: t.title, at: Object.fromEntries([[t.ch, t.title]]), id: t.ch + "-" + i }, q));
}); });
  function bk(n) { return n > 2700 && n < 2800 ? "mx" : n > 2200 && n < 2300 ? "sch" : n > 2100 && n < 2200 ? "ec" : n > 2000 && n < 2100 ? "sg" : n > 1900 && n < 2000 ? "ca" : n > 1800 && n < 1900 ? "gs" : n > 1700 && n < 1800 ? "ma" : n > 1500 && n < 3000 ? "gk" : n > 1400 ? "po" : n > 1300 ? "kh" : n > 1200 ? "mo" : n > 1100 ? "md" : n > 1000 ? "ah" : n > 800 ? "cs" : n > 700 ? "en" : n > 600 ? "kn" : n > 500 ? "pr" : n > 400 ? "sc" : n > 300 ? "up" : n > 200 ? "lr" : n > 100 ? "in" : "ka"; }
  function lbl(n) { var b = bk(n); return n === 2799 ? "CDS / CSAT" : b === "up" ? "UPSC " + (2000 + n % 100) + " · GS I" : b === "ah" ? "ಪ್ರಾಚೀನ ಭಾರತ · ಅಧ್ಯಾಯ " + (n - 1000) : b === "md" ? "ಮಧ್ಯಕಾಲೀನ ಭಾರತ · ಅಧ್ಯಾಯ " + (n - 1100) : b === "mo" ? "ಆಧುನಿಕ ಭಾರತ · ಅಧ್ಯಾಯ " + (n - 1200) : b === "kh" ? "ಕರ್ನಾಟಕ ಇತಿಹಾಸ · ಅಧ್ಯಾಯ " + (n - 1300) : b === "po" ? "ರಾಜ್ಯವ್ಯವಸ್ಥೆ · ಅಧ್ಯಾಯ " + (n - 1400) : b === "sch" ? "ಯೋಜನೆಗಳು · ಅಧ್ಯಾಯ " + (n - 2200) : b === "ec" ? "ಆರ್ಥಿಕತೆ · ಅಧ್ಯಾಯ " + (n - 2100) : b === "sg" ? "Static GK · ಅಧ್ಯಾಯ " + (n - 2000) : b === "gk" ? "ಸಾಮಾನ್ಯ ಜ್ಞಾನ · ಅಧ್ಯಾಯ " + (n - 1500) : b === "ma" ? "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · ಅಧ್ಯಾಯ " + (n - 1700) : b === "gs" ? "ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ · ಅಧ್ಯಾಯ " + "PCB".charAt(Math.floor((n - 1800) / 30)) + (n - 1800) % 30 : n > 600 ? "ಅಧ್ಯಾಯ " + n % 100 : b === "pr" ? "ಪಂಚಾಯತ್ ರಾಜ್ · ಅಧ್ಯಾಯ " + (n - 500) : b === "sc" ? "ವಿಜ್ಞಾನ · ಅಧ್ಯಾಯ " + (n - 400) : b === "lr" ? "ಭೂ ಸುಧಾರಣೆ" : b === "in" ? "ಭಾರತ · ಅಧ್ಯಾಯ " + (n - 100) : "ಅಧ್ಯಾಯ " + n; }
  function opts(book, head) {
    var o = T.filter(function (t) { return bk(t.ch) === book; }).map(function (t) { var n = nCh[t.ch]; return n ? '<option value="' + t.ch + '">' + (book === "up" || t.ch === 2799 ? "" : (book === "ma" ? t.ch - 1700 : book === "gk" ? t.ch - 1500 : book === "gs" ? t.code : t.ch % 100) + ". ") + esc(t.title) + " (" + n + ")</option>" : ""; }).join("");
    return o ? '<optgroup label="' + head + '">' + o + "</optgroup>" : "";
  }
  var nCh = {}; Q.forEach(function (q) { Object.keys(q.at).forEach(function (c) { nCh[c] = (nCh[c] || 0) + 1; }); });
  /* general studies: entries without texts; full() adds the text once the chapter is there */
  function fromIndex() {
    var I = window.PYQ_IDX, tt = {}; T.forEach(function (t) { tt[t.ch] = t.title; });
    var P = I.papers.map(function (p) { var i = p.lastIndexOf("|"); return { ex: p.slice(0, i), yr: p.slice(i + 1) }; });
    return I.q.split(" ").map(function (r) {
      var f = r.split(";"), at = {}, src = [];
      f[0].split(",").forEach(function (a, n) { var c = +a.split(".")[0]; at[c] = tt[c]; if (!n || a.slice(-1) === "!") src.push([c, parseInt(a.split(".")[1], 10)]); });
      var ls = f[1].split(",").map(function (n) { return P[n]; }), q = { ch: src[0][0], chT: tt[src[0][0]], at: at, id: src[0].join("-"), ls: ls, yr: ls[0].yr, src: src };
      if (f[2]) { var s = I.subs[f[2]].split("|"); q.sub = s[0]; q.subTag = s[1]; }
      return q;
    });
  }
  function got(q, all) { return !q.src || q.full || (all ? q.src : q.src.slice(0, 1)).every(function (s) { return LD.chapter(s[0]).full; }); }
  function text(s) { var t = LD.chapter(s[0]); return s[1] < t.qs.length ? t.qs[s[1]] : t.gr[s[1] - t.qs.length]; }
  function full(q) {
    if (!q.src || q.full) return q;
    var b = text(q.src[0]); Object.keys(b).forEach(function (k) { if (k !== "sub") q[k] = b[k]; }); if (q.subTag) q.tag = q.subTag;
    q.src.slice(1).forEach(function (s) { var o = text(s); ["x", "note"].forEach(function (f) { if (!q[f] && o[f]) q[f] = o[f]; }); });
    q.full = true; return q;
  }
  function exam(p) { return p.replace(/\s*\(.*\)$/, "").replace(/\s*\d{4}(\s*\(.*)?$/, "").replace(/\s+\d{4}.*/, "").trim(); }
  function year(p) { var m = p.match(/(20\d\d|19\d\d)/); return m ? m[1] : ""; }
  if (sec) Q.forEach(function (q) { q.ls = [q.pyq].concat(q.rep || []).map(function (p) { return { ex: exam(p), yr: year(p) }; }); q.yr = q.ls[0].yr; });   // ls: every paper that asked it
  if (sec) Q.sort(function (a, b) { return b.yr.localeCompare(a.yr) || a.ch - b.ch; });

  function uniqN(L) { return L.filter(function (v, i) { return i === 0 || L[i - 1] !== v; }).filter(function (v, i, A) { return A.indexOf(v) === i; }); }
  function uniq(f) { var s = []; Q.forEach(function (q) { var v = f(q); if (v && s.indexOf(v) < 0) s.push(v); }); return s; }
  function every(f) { var s = []; Q.forEach(function (q) { q.ls.forEach(function (l) { if (l[f] && s.indexOf(l[f]) < 0) s.push(l[f]); }); }); return s.sort(); }
  function asked(q, ex, yr) { return q.ls.some(function (l) { return (!ex || l.ex === ex) && (!yr || l.yr === yr); }); }
  var exams = every("ex"), years = every("yr").reverse();
  var subs = uniq(function (q) { return q.sub; }).sort();   // subject tags (UPSC full papers)
  function subKn(s) { var q = Q.find(function (x) { return x.sub === s; }); return q ? q.subTag || q.tag : s; }
  var nEx = {}; Q.forEach(function (q) { var d = {}; q.ls.forEach(function (l) { if (!d[l.ex]) { d[l.ex] = 1; nEx[l.ex] = (nEx[l.ex] || 0) + 1; } }); });
  var st = { ex: "", yr: "", ch: "", sb: "", t: "", page: 1 };
  var hp = new URLSearchParams(hash);
  ["ex", "yr", "ch", "sb"].forEach(function (k) { if (hp.get(k)) st[k] = hp.get(k); });
  st.id = hp.get("id") || "";                                  // one question, opened from the app's search; any filter change shows the rest again
  if (hp.get("t")) st.t = hp.get("t").trim().toLowerCase();   // keyword from the app's global search

  app.innerHTML = chips + '<div class="filters">' +
    '<label>ಪರೀಕ್ಷೆ<select class="sel" id="f-ex"><option value="">ಎಲ್ಲ ಪರೀಕ್ಷೆಗಳು</option>' + exams.map(function (e) { return '<option value="' + esc(e) + '">' + esc(e) + " (" + nEx[e] + ")</option>"; }).join("") + "</select></label>" +
    '<label>ವರ್ಷ<select class="sel" id="f-yr"><option value="">ಎಲ್ಲ ವರ್ಷಗಳು</option>' + years.map(function (y) { return "<option>" + y + "</option>"; }).join("") + "</select></label>" +
    (subs.length ? '<label>ವಿಷಯ<select class="sel" id="f-sb"><option value="">ಎಲ್ಲ ವಿಷಯಗಳು</option>' + subs.map(function (s) { return '<option value="' + esc(s) + '">' + esc(subKn(s)) + " (" + Q.filter(function (q) { return q.sub === s; }).length + ")</option>"; }).join("") + "</select></label>" : "") +
    '<label>ಅಧ್ಯಾಯ / ಪತ್ರಿಕೆ<select class="sel" id="f-ch"><option value="">ಎಲ್ಲ ಅಧ್ಯಾಯಗಳು</option>' + (sec ? opts(sec, BANKS.filter(function (b) { return b[0] === sec; })[0][1]) : "") + opts("ka", "ಕರ್ನಾಟಕ ಭೂಗೋಳ") + opts("in", "ಭಾರತದ ಭೂಗೋಳ") + opts("sc", "ವಿಜ್ಞಾನ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ") + opts("pr", "ಪಂಚಾಯತ್ ರಾಜ್ ಮತ್ತು ಸಹಕಾರ") + opts("ah", "ಪ್ರಾಚೀನ ಭಾರತದ ಇತಿಹಾಸ") + opts("md", "ಮಧ್ಯಕಾಲೀನ ಭಾರತದ ಇತಿಹಾಸ") + opts("mo", "ಆಧುನಿಕ ಭಾರತದ ಇತಿಹಾಸ") + opts("kh", "ಕರ್ನಾಟಕ ಇತಿಹಾಸ") + opts("po", "ಭಾರತದ ರಾಜ್ಯವ್ಯವಸ್ಥೆ") + opts("ec", "ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕದ ಆರ್ಥಿಕತೆ") + opts("sch", "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ") + opts("gk", "ದಕ್ಷ ಸಾಮಾನ್ಯ ಜ್ಞಾನ") + opts("sg", "ದಕ್ಷ ಸ್ಥಿರ ಸಾಮಾನ್ಯ ಜ್ಞಾನ") + opts("ma", "ದಕ್ಷ ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ") + opts("gs", "ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ PYQ") + opts("up", "UPSC ಪೂರ್ಣ ಪತ್ರಿಕೆಗಳು") + "</select></label>" +
    '<label>ಹುಡುಕಿ<input class="sel" id="f-t" type="search" placeholder="ಪದ / keyword" style="background-image:none"></label></div>' +
    '<div class="toolbar" style="margin-bottom:14px"><p class="count" id="pc" style="margin:0"></p><p class="count" id="ps" role="status" style="margin:0" hidden></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-line btn-sm" id="reset" type="button">ಫಿಲ್ಟರ್ ತೆರವು</button><a class="btn btn-navy btn-sm" id="practice" href="#">ಈ ಪ್ರಶ್ನೆಗಳ ಅಭ್ಯಾಸ ಟೆಸ್ಟ್ →</a></div></div>' +
    '<div class="pq" id="pl"></div><div class="p-nav" id="pg"></div>';
  var $ = function (id) { return document.getElementById(id); };
  var F = ["f-ex", "f-yr", "f-ch"].concat($("f-sb") ? ["f-sb"] : []);
  F.forEach(function (id) { $(id).value = st[id.slice(2)]; });
  $("f-t").value = hp.get("t") || "";
  F.forEach(function (id) { $(id).addEventListener("change", function () { st[id.slice(2)] = this.value; st.id = ""; st.page = 1; render(); }); });
  var typing;
  $("f-t").addEventListener("input", function () { st.t = this.value.trim().toLowerCase(); st.id = ""; st.page = 1; clearTimeout(typing); if (sec) render(); else typing = setTimeout(function () { if (tn === turn) render(); }, 350); });
  $("reset").onclick = function () { st = { ex: "", yr: "", ch: "", sb: "", t: "", page: 1 }; F.concat(["f-t"]).forEach(function (id) { $(id).value = ""; }); render(); };

  function bare(q, s) { return q.h ? s.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, "") : s; }      // figures and tables: search the words only
  function has(x) { return st.t.split(/\s+/).every(function (w) { return x.indexOf(w) >= 0; }); }      // every word, in any order (same as the app's search)
  function meta(q) { return asked(q, st.ex, st.yr) && (!st.ch || q.at[st.ch]) && (!st.sb || q.sub === st.sb); }
  function match(q) { if (!got(q)) return false; var o = q.src && !q.full ? text(q.src[0]) : q; return (!st.id || o.qid === st.id) && (!st.t || has(bare(o, o.q + " " + (o.q_en || "") + " " + o.o.join(" ")).toLowerCase())); }
  function L2(kn, en) { return window.DQ_ENP ? en : kn; }
  function fetchAll(jobs, my) {
    jobs.forEach(function (j) { LD.load(j).then(function () { if (my === run && tn === turn) render(true); }, function () {
      if (my !== run || tn !== turn) return;
      $("ps").hidden = true; $("pl").innerHTML = '<div class="empty">ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.<br><br><button type="button" class="btn btn-navy" id="again">↻ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ</button></div>'; shown = ""; $("pg").innerHTML = "";
      $("again").onclick = function () { render(); };
    }); });
  }
  var run = 0, shown = "";
  /* more = true: new questions arrived; answers already opened on this page stay open */
  function render(more) {
    clearTimeout(typing);
    var my = ++run, L = Q.filter(meta), find = st.t || st.id, jobs = [];
    if (find) { if (!sec) jobs = LD.want(uniqN(L.map(function (q) { return q.ch; }))); L = L.filter(match); }
    var pages = Math.max(1, Math.ceil(L.length / PER));
    st.page = Math.min(st.page, pages);
    var h = new URLSearchParams(); if (sec) h.set("bk", sec); ["ex", "yr", "ch", "sb", "id"].forEach(function (k) { if (st[k]) h.set(k, st[k]); });
    history.replaceState(null, "", location.pathname + (h.toString() ? "#" + h.toString() : ""));
    $("pc").textContent = L.length + " ಪ್ರಶ್ನೆಗಳು" + (pages > 1 ? " · ಪುಟ " + st.page + " / " + pages : "");
    $("practice").href = "/tests#pyq" + (h.toString() ? "?" + h.toString() : "");
    $("practice").style.display = L.length >= 3 ? "" : "none";
    var sl = L.slice((st.page - 1) * PER, st.page * PER);
    $("ps").hidden = !jobs.length;
    if (jobs.length) $("ps").textContent = L2("ಎಲ್ಲಾ ವಿಷಯಗಳಲ್ಲಿ ಹುಡುಕಲಾಗುತ್ತಿದೆ… ಇನ್ನೂ " + jobs.length + " ಬಾಕಿ", "Searching all subjects… " + jobs.length + " left");
    var wait = sl.every(function (q) { return got(q, true); }) ? [] : LD.want(uniqN([].concat.apply([], sl.map(function (q) { return q.src.map(function (s) { return s[0]; }); }))), true);
    fetchAll(jobs.concat(wait.filter(function (j) { return jobs.indexOf(j) < 0; })), my);
    var now = [st.page, st.ch, L.length > 0].concat(sl.map(function (q) { return q.id; })).join();
    if (wait.length || (!sl.length && jobs.length)) { shown = ""; $("pl").innerHTML = '<div class="skel" style="height:260px"></div>'; $("pg").innerHTML = ""; if (wait.length) pager(); return; }
    if (more && shown === now) return pager();
    shown = now; sl.forEach(full);
    $("pl").innerHTML = sl.length ? sl.map(function (q, i) {
      var n = (st.page - 1) * PER + i + 1;
      var c = q.at[st.ch] ? +st.ch : q.ch, cT = q.at[c];   // listed once, but shown under the chosen chapter when several books have it
      return '<div class="qbox rv"><div class="src">' + [q.pyq].concat(q.rep || []).map(function (p) { return '<span class="tag pyq">PYQ · ' + esc(p) + "</span>"; }).join("") + (q.sub ? '<span class="badge">' + esc(q.tag) + "</span>" : "") + '<a class="badge g" href="/tests#ch-' + c + '">' + (q.sub ? esc(cT) : lbl(c) + " · " + esc(cT)) + "</a></div>" +
        LN.passage(q, i && sl[i - 1].pas === q.pas) + "<h2" + (q.q.length > 160 ? ' class="long"' : "") + ">" + n + ". " + LN.rich(q, q.q) + "</h2>" +
        (q.img && /^\/assets\/gs-fig\//.test(q.img) ? '<span class="qimg" style="cursor:default"><img src="' + esc(q.img) + '" alt="ಪ್ರಶ್ನೆಯ ಚಿತ್ರ" loading="lazy"></span>' : "") +
        LN.other(q) +
        q.o.map(function (o, k) { return '<div class="opt" data-k="' + k + '" style="cursor:default"><span class="k">' + K[k] + "</span><span>" + LN.rich(q, o) + "</span></div>"; }).join("") +
        '<button class="btn btn-line btn-sm reveal" type="button" data-a="' + (q.a == null ? "" : [q.a].concat(q.also || []).join()) + '">ಉತ್ತರ ತೋರಿಸಿ</button>' +
        '<div class="ans" hidden>' + (q.a == null ? '<div class="kn-note"><b>ಈ ಪ್ರಶ್ನೆಗೆ ಸರಿಯಾದ ಒಂದೇ ಆಯ್ಕೆ ಇಲ್ಲ.</b>' + (q.fix ? " " + esc(q.fix) : "") + "</div>" : "") + (q.x ? '<div class="expl"><b>ವಿವರಣೆ:</b> ' + LN.rich(q, q.x) + "</div>" : "") + (q.note ? '<div class="kn-note">ℹ️ ' + esc(q.note) + "</div>" : "") + "</div></div>";
    }).join("") : '<div class="empty">ಈ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಇಲ್ಲ.</div>';
    pager();
    D.reveal($("pl"));
    function pager() {
    var nav = "";
    if (pages > 1) nav = '<button class="btn btn-line" id="pv" type="button"' + (st.page < 2 ? " disabled" : "") + '>← ಹಿಂದಿನ</button><button class="btn btn-navy" id="nx" type="button"' + (st.page >= pages ? " disabled" : "") + ">ಮುಂದಿನ →</button>";
    $("pg").innerHTML = nav;
    if ($("pv")) $("pv").onclick = function () { st.page--; render(); app.scrollIntoView({ behavior: "smooth" }); };
    if ($("nx")) $("nx").onclick = function () { st.page++; render(); app.scrollIntoView({ behavior: "smooth" }); };
    }
  }
  $("pl").addEventListener("click", function (e) {
    var b = e.target.closest(".reveal"); if (!b) return;
    var box = b.closest(".qbox"), a = b.dataset.a.split(",");
    box.querySelectorAll(".opt").forEach(function (o) { var at = a.indexOf(o.dataset.k); if (at >= 0) { o.classList.add("ok"); o.lastChild.insertAdjacentHTML("beforeend", at ? " <b>· ಇದೂ ಸರಿ</b>" : " <b>· ಸರಿ ಉತ್ತರ</b>"); } });
    box.querySelector(".ans").hidden = false; b.remove();
  });
  render();
  }

  function fromHash() {
    var h = location.hash.slice(1), p = new URLSearchParams(h), b = p.get("bk") || CM.secOf(+p.get("ch"));
    open(BANKS.some(function (x) { return x[0] === b; }) ? b : "", h);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
