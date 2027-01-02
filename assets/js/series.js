/* Daksha exam-wise Test Series (/series/). Index: series-data.js; questions: /data/series/<exam>/NN.json (one file per test).
   Routes: #  exams · #<exam>  tests · #<exam>/t3  choose full test or one section · #<exam>/write  the running test
           #<exam>/t3/r<time>  result with graphs · #<exam>/report  strengths and weaknesses over all tests
   daksha-series    { exam: { test no: { time: { at, m: "all" or a section (kn en cs / ma hi gs pe sc), s: seconds, a: answers, r: results, t: seconds per question } } } }   (synced, in LEARN.KEYS)
       a = one character per question: 0–3 option, 5 = "don't know" circle, - = left blank; r = R right, W wrong, S don't know, B blank
   daksha-seriesnow = the test being written (this device only).
   Marks follow the instructions printed on the KEA SDA paper of 25-01-2026: wrong −¼, 5th circle 0, nothing marked −¼; 120 minutes for 100 questions. */
(function () {
  var D = window.D, LN = window.LEARN, S = window.SERIES, APP = D.APP, esc = D.esc, app = document.getElementById("app");
  var title = document.getElementById("q-title"), sub = document.getElementById("q-sub");
  var KEY = "daksha-series", NOW = "daksha-seriesnow", cur = null, tick = null, files = {}, redraw = null, passOpen = true;
  function L(kn, en) { return (window.DUI && DUI.L) ? DUI.L(kn, en) : APP ? en : kn; }   // visitor's language (boot.js): website Kannada by default, app English
  function nm(o) { return L(o.kn, o.en); }
  function sh(s) { return s.s ? L(s.s[0], s.s[1]) : nm(s); }           // short section name for tabs and test cards
  var SK = {}; S.exams.forEach(function (E) { if (E.of) return; E.tests.forEach(function (t) { E.secs.forEach(function (s) { for (var i = s.from; i < s.from + s.n; i++) SK[t[i]] = s.k; }); }); });      // topic id → section
  function skOf(ch) { return SK[ch]; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function num(x) { return String(Math.round(x * 100) / 100).replace("-", "−"); }
  function mmss(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  function top() { window.scrollTo({ top: 0, behavior: "instant" }); }
  function head(t, s) { title.textContent = t; sub.textContent = s; document.title = t + " – Daksha Civils Prep"; }
  function exam(id) { return S.exams.filter(function (e) { return e.id === id; })[0]; }
  function topic(ch) { var t = S.topics[ch]; return { name: L(t[0], t[1]), file: t[2] }; }
  function secOf(E, i) { return E.secs.filter(function (s) { return i >= s.from && i < s.from + s.n; })[0]; }
  /* short exams (IEO hard chapter tests): E.per questions a test instead of 100, one section only, E.names = name of each test, E.of = the full series whose units group the topics, E.book = the printed book */
  function per(E) { return E.per || 100; }
  function units(E) { return E.of ? exam(E.of).secs : E.secs; }
  function tname(E, n) { return E.names ? L(E.names[n - 1][0], E.names[n - 1][1]) : ""; }
  function part(E, m) { return m === "all" ? { from: 0, n: per(E), kn: E.per ? "ಟೆಸ್ಟ್" : "ಪೂರ್ಣ ಟೆಸ್ಟ್", en: E.per ? "Test" : "Full test" } : E.secs.filter(function (s) { return s.k === m; })[0]; }
  function limit(E, n) { return Math.round(E.mins * n / per(E)) * 60; }
  function load(E, n) {
    var k = E.id + "/" + (n < 10 ? "0" : "") + n;
    return files[k] ? Promise.resolve(files[k]) : D.json("/data/series/" + k + ".json").then(function (d) { if (window.DQ_EN) d.qs.forEach(window.DQ_EN); return (files[k] = d.qs); });   /* English site: q_en where the question has one */
  }
  function failed(again) {
    app.innerHTML = '<div class="empty">' + L("ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.", "The questions did not load. Check your internet connection.") + '<br><br><button type="button" class="btn btn-navy" id="again">' + L("ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", "Try again") + "</button></div>";
    document.getElementById("again").onclick = again;
  }

  /* ---------- saved attempts ---------- */
  function attempts(E, n) {
    var o = (LN.get(KEY)[E.id] || {})[n] || {};
    return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return a.at - b.at; });
  }
  function firstOf(E, n, m) { return attempts(E, n).filter(function (x) { return x.m === m; })[0]; }
  /* the first answer ever given to every question: later attempts are partly memory, so they do not count in the analysis */
  function firstResults(E, n) {
    var r = [], got = 0;
    attempts(E, n).forEach(function (x) { var p = part(E, x.m); for (var i = 0; i < p.n; i++) if (!r[p.from + i]) { r[p.from + i] = x.r[i]; got++; } });
    return got ? r : null;
  }
  function tally(r) {
    var c = { n: 0, R: 0, W: 0, S: 0, B: 0 };
    for (var i = 0; i < r.length; i++) if (r[i]) { c.n++; c[r[i]]++; }
    return c;
  }
  function net(E, c) { return c.R - E.neg * (c.W + c.B); }
  function byTopic(add) { var T = {}; add(function (ch, r) { if (!r) return; var t = T[ch] || (T[ch] = { ch: +ch, n: 0, R: 0 }); t.n++; if (r === "R") t.R++; }); return Object.keys(T).map(function (k) { return T[k]; }); }

  /* XP, stars, streak, missions, badges, mountain: series-game.js */
  var G = window.SGAME({ L: L, LN: LN, D: D, S: S, nm: nm, num: num, esc: esc, attempts: attempts, tally: tally, net: net, part: part });

  /* ---------- small drawing helpers ---------- */
  var MINQ = 3;                                                        // fewer questions than this say nothing about a topic
  function level(t) { var p = pct(t.R, t.n); return t.n < MINQ ? "few" : p >= 75 ? "strong" : p >= 50 ? "mid" : "weak"; }
  function lname(l) { return { strong: L("▲ ಬಲ", "▲ Strong"), mid: L("● ಸಾಧಾರಣ", "● Average"), weak: L("▼ ದುರ್ಬಲ", "▼ Weak"), few: L("ಕಡಿಮೆ ಪ್ರಶ್ನೆ", "Few questions") }[l]; }
  function tipA(s) { return ' tabindex="0" data-tip="' + esc(s) + '" aria-label="' + esc(s) + '"'; }
  function stack(c, total, what, share) {                                   // right | wrong | not answered
    var P = [["ok", c.R, L("ಸರಿ", "Right")], ["bad", c.W, L("ತಪ್ಪು", "Wrong")], ["no", c.S + c.B, L("ಉತ್ತರಿಸದ್ದು", "Not answered")]];
    return '<div class="sr-stack" role="group" aria-label="' + esc(what) + '">' + P.filter(function (p) { return p[1]; }).map(function (p) {
      return '<span class="' + p[0] + '" style="flex:' + p[1] + '"' + tipA(what + " · " + p[2] + ": " + p[1] + " / " + total) + ">" + (p[1] / total * (share || 1) >= .09 ? p[1] : "") + "</span>";
    }).join("") + "</div>";
  }
  function keyRow() { return '<div class="sr-key"><span><i class="ok"></i>' + L("ಸರಿ", "Right") + '</span><span><i class="bad"></i>' + L("ತಪ್ಪು", "Wrong") + '</span><span><i class="no"></i>' + L("ಉತ್ತರಿಸದ್ದು", "Not answered") + "</span></div>"; }
  function card(h, p, body, cls) { return '<div class="sr-card' + (cls ? " " + cls : "") + '"><h2>' + h + "</h2>" + (p ? '<p class="sr-sub">' + p + "</p>" : "") + body + "</div>"; }
  function kpi(v, l) { return "<div><b>" + v + "</b><span>" + l + "</span></div>"; }
  function topicRow(t) {
    var x = topic(t.ch), p = pct(t.R, t.n), l = level(t);
    return '<div class="sr-topic ' + l + '"><div class="nm"><b><i class="dot ' + skOf(t.ch) + '"></i>' + esc(x.name) + '</b><span class="lvl">' + lname(l) + '</span></div><div class="ln"><div class="sr-bar"' + tipA(x.name + ": " + t.R + " / " + t.n + " · " + p + "%") + '><i style="width:' + p + '%"></i></div><span class="v">' + t.R + "/" + t.n + "</span></div>" +
      (x.file ? '<div class="go"><a href="' + D.safe(x.file) + '" target="_blank" rel="noopener">' + L("ಓದಿ", "Read") + '</a><a href="/tests#ch-' + t.ch + '">' + L("ಅಭ್ಯಾಸ", "Practise") + "</a></div>" : "") + "</div>";
  }
  function topicCards(E, T) {                                          // one block per section, weakest first
    return units(E).map(function (s) {
      var X = T.filter(function (t) { return skOf(t.ch) === s.k; }).sort(function (a, b) { return (a.n < MINQ) - (b.n < MINQ) || a.R / a.n - b.R / b.n || b.n - a.n; });
      if (!X.length) return "";
      var r = X.reduce(function (z, t) { return z + t.R; }, 0), n = X.reduce(function (z, t) { return z + t.n; }, 0);
      return '<details class="sr-sec" open><summary><i class="dot ' + s.k + '"></i><b>' + nm(s) + "</b><span>" + pct(r, n) + "% · " + r + "/" + n + "</span></summary>" + X.map(topicRow).join("") + "</details>";
    }).join("");
  }
  function rank(T) {
    var J = T.filter(function (t) { return t.n >= MINQ; }), by = function (a, b) { return a.R / a.n - b.R / b.n || b.n - a.n; };
    return { weak: J.filter(function (t) { return level(t) === "weak" || level(t) === "mid"; }).sort(by).slice(0, 5), strong: J.filter(function (t) { return level(t) === "strong"; }).sort(function (a, b) { return by(b, a); }).slice(0, 5) };
  }
  function swCards(T) {
    var K = rank(T);
    return '<div class="sr-two">' + card(L("ನಿಮ್ಮ ಬಲ", "Your strengths"), L("75% ಅಥವಾ ಹೆಚ್ಚು ಸರಿ ಇರುವ ವಿಷಯಗಳು", "Topics with 75% or more right"), K.strong.map(topicRow).join("") || '<p class="sr-none">' + L("ಇನ್ನೂ ಯಾವ ವಿಷಯವೂ 75% ತಲುಪಿಲ್ಲ.", "No topic has reached 75% yet.") + "</p>", "good") +
      card(L("ಮೊದಲು ಸುಧಾರಿಸಬೇಕಾದವು", "Improve these first"), L("75% ಕ್ಕಿಂತ ಕಡಿಮೆ, ಅತಿ ದುರ್ಬಲ ವಿಷಯ ಮೊದಲು", "Below 75%, weakest first"), K.weak.map(topicRow).join("") || '<p class="sr-none">' + L("75% ಕ್ಕಿಂತ ಕಡಿಮೆ ಇರುವ ವಿಷಯ ಇಲ್ಲ.", "No topic is below 75%.") + "</p>", "fix") + "</div>";
  }

  /* line / column charts, drawn at the real width so the text keeps its size on phones */
  function axes(W, H, m) {
    return [0, 25, 50, 75, 100].map(function (v) { var y = m.t + (H - m.t - m.b) * (1 - v / 100); return '<line class="gr" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y + '" y2="' + y + '"/><text class="ax" x="' + (m.l - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + v + "</text>"; }).join("");
  }
  function trend(el, E, rows) {                                        // rows: [{ n, kn, en, cs }] section % per test
    var W = Math.max(280, el.clientWidth), H = 250, m = { l: 34, r: 14, t: 12, b: 30 }, N = E.tests.length, st = (W - m.l - m.r) / N;
    var X = function (n) { return m.l + st * (n - .5); }, Y = function (v) { return m.t + (H - m.t - m.b) * (1 - v / 100); }, h = axes(W, H, m), every = st < 26 ? 2 : 1;
    for (var i = 1; i <= N; i++) if ((i - 1) % every === 0) h += '<text class="ax" x="' + X(i) + '" y="' + (H - 9) + '" text-anchor="middle">' + i + "</text>";
    E.secs.forEach(function (s) {
      var P = rows.filter(function (r) { return r[s.k] != null; });
      if (P.length > 1) h += '<polyline class="l ' + s.k + '" points="' + P.map(function (r) { return X(r.n) + "," + Y(r[s.k]); }).join(" ") + '"/>';
      P.forEach(function (r) { h += '<circle class="p ' + s.k + '" r="5" cx="' + X(r.n) + '" cy="' + Y(r[s.k]) + '"/>'; });
    });
    rows.forEach(function (r) {
      h += '<rect class="hit" x="' + (X(r.n) - st / 2) + '" width="' + st + '" y="' + m.t + '" height="' + (H - m.t - m.b) + '"' + tipA(L("ಟೆಸ್ಟ್ ", "Test ") + r.n + " · " + E.secs.filter(function (s) { return r[s.k] != null; }).map(function (s) { return nm(s) + " " + r[s.k] + "%"; }).join(" · ")) + "/>";
    });
    el.innerHTML = '<svg width="' + W + '" height="' + H + '" role="group" aria-label="' + L("ವಿಭಾಗವಾರು ಅಂಕ, ಟೆಸ್ಟ್‌ನಿಂದ ಟೆಸ್ಟ್‌ಗೆ", "Section scores from test to test") + '">' + h + "</svg>";
  }
  function columns(el, E, rows) {                                      // net marks of every full test
    var W = Math.max(280, el.clientWidth), H = 220, m = { l: 34, r: 14, t: 18, b: 30 }, N = E.tests.length, st = (W - m.l - m.r) / N, w = Math.min(24, st - 4), h = axes(W, H, m), every = st < 26 ? 2 : 1, base = H - m.b;
    var best = Math.max.apply(null, rows.map(function (r) { return r.v; })), last = rows[rows.length - 1];
    for (var i = 1; i <= N; i++) if ((i - 1) % every === 0) h += '<text class="ax" x="' + (m.l + st * (i - .5)) + '" y="' + (H - 9) + '" text-anchor="middle">' + i + "</text>";
    rows.forEach(function (r) {
      var x = m.l + st * (r.n - .5) - w / 2, bh = Math.max(2, (base - m.t) * Math.max(0, r.v) / 100), y = base - bh, q = Math.min(4, bh);
      h += '<path class="col" d="M' + x + " " + base + "V" + (y + q) + "q0 " + -q + " " + q + " " + -q + "h" + (w - 2 * q) + "q" + q + " 0 " + q + " " + q + "V" + base + 'z"/>' +
        (r.v === best || r === last ? '<text class="vl" x="' + (x + w / 2) + '" y="' + (y - 5) + '" text-anchor="middle">' + num(r.v) + "</text>" : "") +
        '<rect class="hit" x="' + (x + w / 2 - st / 2) + '" width="' + st + '" y="' + m.t + '" height="' + (base - m.t) + '"' + tipA(L("ಟೆಸ್ಟ್ ", "Test ") + r.n + " · " + num(r.v) + (E.per ? "%" : " / 100 " + L("ಅಂಕ", "marks"))) + "/>";
    });
    el.innerHTML = '<svg width="' + W + '" height="' + H + '" role="group" aria-label="' + L("ಪೂರ್ಣ ಟೆಸ್ಟ್‌ಗಳ ಅಂಕ", "Marks in full tests") + '">' + h + "</svg>";
  }
  var tipEl = document.createElement("div"); tipEl.className = "sr-tip"; tipEl.hidden = true; document.body.appendChild(tipEl);
  function tip(e) {
    var t = e.target.closest && e.target.closest("[data-tip]");
    if (!t || !app.contains(t)) { tipEl.hidden = true; return; }
    tipEl.textContent = t.dataset.tip; tipEl.hidden = false;
    var b = t.getBoundingClientRect(), w = tipEl.offsetWidth, y = b.top - tipEl.offsetHeight - 8;
    tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2)) + "px"; tipEl.style.top = (y < 8 ? b.bottom + 8 : y) + "px";
  }
  ["pointerover", "focusin", "click"].forEach(function (v) { document.addEventListener(v, tip); });
  window.addEventListener("scroll", function () { tipEl.hidden = true; }, { passive: true });
  var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { if (redraw) redraw(); }, 150); });

  /* ---------- exams ---------- */
  function hub(grp) {
    var X = S.exams.filter(function (E) { return !grp || E.grp === grp; });
    if (grp === "fdasda") head(L("FDA ಮತ್ತು SDA 2027 ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ · 28 ಟೆಸ್ಟ್", "FDA and SDA 2027 free test series · 28 tests"), L("ಜನವರಿ 1ರಿಂದ ಪ್ರತಿದಿನ ಪತ್ರಿಕೆ 1 ಮತ್ತು ಪತ್ರಿಕೆ 2ರ ಒಂದೊಂದು ಪೂರ್ಣ ಟೆಸ್ಟ್. FDA ಪರೀಕ್ಷೆ ಜನವರಿ 9 ಮತ್ತು 10, SDA ಪರೀಕ್ಷೆ ಜನವರಿ 16 ಮತ್ತು 17.", "From 1 January, one full test of Paper 1 and one of Paper 2 every day. FDA exam: 9 and 10 January. SDA exam: 16 and 17 January."));
    else if (grp) head(L("GPSTR ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ · 125 ಟೆಸ್ಟ್", "GPSTR free test series · 125 tests"), L("ಪತ್ರಿಕೆ 1 ಮತ್ತು ಪತ್ರಿಕೆ 2 (ಗಣಿತ ಮತ್ತು ವಿಜ್ಞಾನ, ಕನ್ನಡ, English, Computer Science): ತಲಾ 25 ಪೂರ್ಣ ಟೆಸ್ಟ್. ನಿಮ್ಮ ಪತ್ರಿಕೆ ಆರಿಸಿ.", "Paper 1 and Paper 2 (Maths & Science, Kannada, English, Computer Science): 25 full tests each. Choose your paper."));
    else head(L("ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್ ಸರಣಿ", "Exam-wise test series"), L("ನಿಮ್ಮ ಪರೀಕ್ಷೆ ಆರಿಸಿ. ಪ್ರತಿ ಟೆಸ್ಟ್ ಶಿಖರದತ್ತ ಒಂದು ಹೆಜ್ಜೆ: ನಕ್ಷತ್ರ, XP ಮತ್ತು ಪದಕ ಗಳಿಸಿ.", "Choose your exam. Every test is one step up the mountain: earn stars, XP and badges."));
    app.innerHTML = resumeCard() + G.hub(X, G.state()) + '<p class="note">' + L("ಇತರ ಪರೀಕ್ಷೆಗಳ ಸರಣಿಗಳು ಸಿದ್ಧವಾದಂತೆ ಇಲ್ಲಿ ಸೇರುತ್ತವೆ. ಅಧ್ಯಾಯವಾರು ಅಭ್ಯಾಸಕ್ಕೆ ", "Series for other exams will be added here as they are ready. For chapter practice, see ") + '<a href="/tests">' + L("ಅಧ್ಯಾಯ ಟೆಸ್ಟ್ ನೋಡಿ →", "chapter tests →") + "</a></p>" + (grp ? '<p class="note"><a href="#">← ' + L("ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು", "All exams") + "</a></p>" : "");
    wireResume();
  }
  /* the two series of one exam (full tests, short tests): a switch on both pages */
  function pair(E) {
    var X = S.exams.filter(function (e) { return e.id === (E.of || E.id) || e.of === (E.of || E.id); }); if (X.length < 2) return "";
    return '<nav class="sr-pair" aria-label="' + L("ಟೆಸ್ಟ್ ಸರಣಿ ಆರಿಸಿ", "Choose a series") + '">' + X.map(function (e) { return '<a href="#' + e.id + '"' + (e === E ? ' aria-current="page"' : "") + "><b>" + (e.per ? L(e.tests.length + " ಅಧ್ಯಾಯವಾರು ಕಠಿಣ ಟೆಸ್ಟ್", e.tests.length + " hard chapter tests") : L(e.tests.length + " ಪೂರ್ಣ ಟೆಸ್ಟ್", e.tests.length + " full tests")) + "</b><small>" + per(e) + L(" ಪ್ರಶ್ನೆ · ", " questions · ") + e.mins + L(" ನಿಮಿಷ", " minutes") + "</small></a>"; }).join("") + "</nav>";
  }
  function pdfCard(E) {                                           /* E.pdf: the same tests as a free PDF in the Library */
    if (!E.pdf) return ""; var b = L(E.pdf.kn, E.pdf.en);
    return '<div class="sr-cta sr-pdf" data-noi18n><div><b>' + b[1] + "</b><span>" + b[2] + '</span></div><a class="btn btn-line" href="' + D.safe(b[0]) + '">' + b[3] + " →</a></div>";
  }
  function bookCard(E) {
    if (!E.book || APP) return ""; var b = L(E.book.kn, E.book.en);
    return '<div class="sr-cta sr-book" data-noi18n><div><b>' + b[1] + "</b><span>" + b[2] + '</span></div><a class="btn btn-navy" href="' + D.safe(b[0]) + '">' + b[3] + " →</a></div>";
  }
  function resumeCard() {
    var p = LN.get(NOW, null), E = p && exam(p.e); if (!E) return "";
    return '<div class="sr-resume"><div><b>' + L("ಅಪೂರ್ಣ: ಟೆಸ್ಟ್ ", "Unfinished: Test ") + p.n + " · " + nm(part(E, p.m)) + "</b><span>" + p.a.replace(/-/g, "").length + " / " + p.a.length + L(" ಗುರುತಿಸಲಾಗಿದೆ · ಉಳಿದ ಸಮಯ ", " marked · time left ") + mmss(limit(E, p.a.length) - p.el) + '</span></div><div class="bt"><a class="btn btn-gold btn-sm" href="#' + E.id + '/write">' + L("ಮುಂದುವರಿಸಿ", "Continue") + '</a><button type="button" class="btn btn-line btn-sm" id="drop">' + L("ಅಳಿಸಿ", "Discard") + "</button></div></div>";
  }
  function wireResume() {
    var b = document.getElementById("drop");
    if (b) b.onclick = function () { if (confirm(L("ಅಪೂರ್ಣ ಟೆಸ್ಟ್ ಅಳಿಸಬೇಕೇ? ಇದರ ಉತ್ತರಗಳು ಉಳಿಯುವುದಿಲ್ಲ.", "Discard the unfinished test? Its answers will be lost."))) { drop(); route(); } };
  }
  function drop() { cur = null; try { localStorage.removeItem(NOW); } catch (e) {} }

  /* ---------- tests of one exam ---------- */
  function tests(E) {
    if (E.per) head(nm(E), L(E.tests.length + " ಟೆಸ್ಟ್ · ಪ್ರತಿ ಟೆಸ್ಟ್ " + E.per + " ಪ್ರಶ್ನೆ · " + E.mins + " ನಿಮಿಷ. ಒಂದು ಅಧ್ಯಾಯ ಓದಿ, ಅದರ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.", E.tests.length + " tests · " + E.per + " questions each · " + E.mins + " minutes. Read a chapter, then write its test."));
    else if (E.full) head(nm(E), L(E.tests.length + " ಪೂರ್ಣ ಟೆಸ್ಟ್ · ಪ್ರತಿ ಟೆಸ್ಟ್ 100 ಪ್ರಶ್ನೆ · 2 ಗಂಟೆ. ಪರೀಕ್ಷೆಯಲ್ಲಿ ಬರೆಯುವಂತೆಯೇ ಬರೆಯಿರಿ.", E.tests.length + " full tests · 100 questions each · 2 hours. Write each one as you will write the exam."));
    else head(nm(E), L(E.tests.length + " ಟೆಸ್ಟ್ · ಪ್ರತಿ ಟೆಸ್ಟ್ 100 ಪ್ರಶ್ನೆ · 120 ನಿಮಿಷ. ಪೂರ್ಣ ಟೆಸ್ಟ್ ಅಥವಾ ಒಂದೇ ವಿಭಾಗ ಬರೆಯಬಹುದು.", E.tests.length + " tests · 100 questions each · 120 minutes. Write the full test or one section at a time."));
    var next = 0, any = false, h = "";
    E.tests.forEach(function (_, i) {
      var n = i + 1, A = attempts(E, n), r = firstResults(E, n), f = firstOf(E, n, "all"); if (A.length) any = true; else if (!next) next = n;
      h += '<a class="sr-test' + (A.length ? " done" : n === next ? " next" : "") + '" href="#' + E.id + "/t" + n + '"><div class="hd"><b>' + L("ಟೆಸ್ಟ್ ", "Test ") + n + "</b><span>" + (f ? num(net(E, tally(f.r))) + " / " + per(E) : A.length ? L("ವಿಭಾಗ ಮಾತ್ರ", "Sections only") : n === next ? L("ಮುಂದಿನದು", "Next") : "") + "</span></div>" + (E.names ? '<p class="tn">' + tname(E, n) + "</p>" : "") +
        (E.full ? [] : E.secs).map(function (s) {
          var c = r ? tally(r.slice(s.from, s.from + s.n)) : { n: 0 };
          return '<div class="mn"><span>' + sh(s) + '</span><div class="sr-bar ' + s.k + '"><i style="width:' + pct(c.R, c.n) + '%"></i></div><em>' + (c.n ? pct(c.R, c.n) + "%" : "–") + "</em></div>";
        }).join("") + "</a>";
    });
    var rep = any ? '<div class="sr-cta"><div><b>' + L("ನನ್ನ ಬಲ–ದೌರ್ಬಲ್ಯ ವರದಿ", "My strengths and weaknesses") + "</b><span>" + L("ಎಲ್ಲಾ ಟೆಸ್ಟ್‌ಗಳ ವಿಷಯವಾರು ಗ್ರಾಫ್ ಮತ್ತು ಪ್ರಗತಿ", "Topic graphs and progress over all your tests") + '</span></div><a class="btn btn-line" href="#' + E.id + '/report">' + L("ವರದಿ ನೋಡಿ →", "See report →") + "</a></div>" : "";
    var list = '<details class="sg-card sg-list' + (E.per ? ' all" open style="margin-top:20px"' : '"') + "><summary>" + (E.per ? L("ಎಲ್ಲಾ ಟೆಸ್ಟ್ ಪಟ್ಟಿ, ಅಧ್ಯಾಯದ ಹೆಸರಿನೊಂದಿಗೆ", "List of all tests with their chapters") : E.full ? L("ಎಲ್ಲಾ ಟೆಸ್ಟ್ ಪಟ್ಟಿ", "List of all tests") : L("ಎಲ್ಲಾ ಟೆಸ್ಟ್ ಪಟ್ಟಿ, ವಿಭಾಗವಾರು ಅಂಕಗಳೊಂದಿಗೆ", "List of all tests with section scores")) + '</summary><div class="sr-tests">' + h + "</div></details>";
    app.innerHTML = pair(E) + G.tests(E, G.state(), rep + bookCard(E) + pdfCard(E) + (E.per ? "" : list), resumeCard()) + (E.per ? list : "") +
      '<p class="note">' + (E.note ? nm(E.note) : L("ಎಲ್ಲ ಪ್ರಶ್ನೆಗಳೂ 2011–2026ರ ನೈಜ KEA ಮತ್ತು KPSC ಪತ್ರಿಕೆಗಳಿಂದ. 20 ಟೆಸ್ಟ್‌ಗಳಲ್ಲಿ ಯಾವ ಪ್ರಶ್ನೆಯೂ ಪುನರಾವರ್ತನೆಯಾಗುವುದಿಲ್ಲ. ವಿಷಯಗಳ ಹಂಚಿಕೆ KEA ಪತ್ರಿಕೆಗಳನ್ನು ಅನುಸರಿಸುತ್ತದೆ.", "All questions come from real KEA and KPSC papers, 2011–2026. No question repeats across the 20 tests. Topics are shared out as in the KEA papers.")) + ' <a href="#">' + L("ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು", "All exams") + "</a></p>";
    wireResume();
  }

  /* GoatCounter: series/<series id>/t<test>/start and /finish, so each test is counted on its own (filter "series/kea-fda") */
  function count(E, n, what) { D.track("series/" + E.id + "/t" + n + "/" + what, (E.en || E.id) + " · Test " + n + " · " + what); }

  /* ---------- before a test ---------- */
  function intro(E, n) {
    head(L("ಟೆಸ್ಟ್ ", "Test ") + n + (E.names ? ": " + tname(E, n) : ""), nm(E));
    var A = attempts(E, n), P = [["all", part(E, "all")]].concat(E.per || E.full ? [] : E.secs.map(function (s) { return [s.k, s]; }));
    app.innerHTML = '<div class="sr-narrow sr-intro">' + resumeCard() + G.goal(E, n) + card(L("ಏನು ಬರೆಯುತ್ತೀರಿ?", "What will you write?"), "", '<div class="sr-modes">' + P.map(function (p) {
      var f = firstOf(E, n, p[0]);
      return '<button type="button" data-m="' + p[0] + '" class="' + (p[0] === "all" ? "full" : "") + '"><i class="dot ' + p[0] + '"></i><span><b>' + nm(p[1]) + "</b><small>" + p[1].n + L(" ಪ್ರಶ್ನೆ · ", " questions · ") + limit(E, p[1].n) / 60 + L(" ನಿಮಿಷ", " minutes") + (f ? L(" · ಮೊದಲ ಅಂಕ ", " · first score ") + num(net(E, tally(f.r))) : "") + "</small></span><em>" + (f ? L("ಮತ್ತೆ", "Again") : L("ಆರಂಭಿಸಿ", "Start")) + " →</em></button>";
    }).join("") + "</div>") +
      card(L("ಅಂಕ ನೀಡುವ ವಿಧಾನ", "How marks are given"), !E.neg ? L("ಈ ಸರಣಿಯಲ್ಲಿ ಋಣಾತ್ಮಕ ಅಂಕವಿಲ್ಲ. ಇಲಾಖೆಯ ಮಾರ್ಗದರ್ಶಿ ಋಣಾತ್ಮಕ ಅಂಕವನ್ನು ಉಲ್ಲೇಖಿಸಿಲ್ಲ; ನಿಮ್ಮ ಪ್ರಶ್ನೆಪತ್ರಿಕೆಯ ಸೂಚನೆಯನ್ನು ಓದಿ.", "This series has no negative marking. The department's guide does not mention any; read the instructions on your own question paper.") : E.rule ? nm(E.rule) : L("KEA SDA ಪತ್ರಿಕೆ (25-01-2026) ಸೂಚನೆಗಳಂತೆ. ನಿಮ್ಮ ಪರೀಕ್ಷೆಯ ಅಧಿಸೂಚನೆಯ ನಿಯಮವನ್ನೂ ಪರಿಶೀಲಿಸಿ.", "As printed on the KEA SDA paper of 25-01-2026. Check the rule in your own exam's notification too."),
        !E.neg ? '<ul class="sr-rules"><li><b>+1</b>' + L("ಸರಿ ಉತ್ತರ", "Right answer") + "</li><li><b>0</b>" + L("ತಪ್ಪು ಅಥವಾ ಖಾಲಿ", "Wrong or blank") + "</li></ul>" : '<ul class="sr-rules"><li><b>+1</b>' + L("ಸರಿ ಉತ್ತರ", "Right answer") + "</li><li><b>−¼</b>" + L("ತಪ್ಪು ಉತ್ತರ", "Wrong answer") + "</li><li><b>0</b>" + L("5ನೇ ವೃತ್ತ “ಉತ್ತರ ಗೊತ್ತಿಲ್ಲ”", "5th circle, “I don't know”") + "</li><li><b>−¼</b>" + L("ಯಾವ ವೃತ್ತವನ್ನೂ ಗುರುತಿಸದಿದ್ದರೆ", "No circle marked at all") + "</li></ul>") +
      (A.length ? card(L("ಹಿಂದಿನ ಪ್ರಯತ್ನಗಳು", "Earlier attempts"), "", '<div class="sr-old">' + A.slice().reverse().map(function (x) {
        return '<a href="#' + E.id + "/t" + n + "/r" + x.at + '"><b>' + nm(part(E, x.m)) + "</b><span>" + new Date(x.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + "</span><em>" + num(net(E, tally(x.r))) + " / " + x.r.length + " →</em></a>";
      }).join("") + "</div>") : "") + '<p class="note"><a href="#' + E.id + '">← ' + L("ಎಲ್ಲಾ " + E.tests.length + " ಟೆಸ್ಟ್", "All " + E.tests.length + " tests") + "</a></p></div>";
    wireResume();
    app.querySelectorAll("[data-m]").forEach(function (b) {
      b.onclick = function () {
        if (LN.get(NOW, null) && !confirm(L("ಇನ್ನೊಂದು ಅಪೂರ್ಣ ಟೆಸ್ಟ್ ಇದೆ. ಅದನ್ನು ಅಳಿಸಿ ಹೊಸದನ್ನು ಆರಂಭಿಸಬೇಕೇ?", "Another test is unfinished. Discard it and start this one?"))) return;
        var m = b.dataset.m, go = function () {
          b.disabled = true;
          load(E, n).then(function () {
            var k = part(E, m).n; cur = null;
            LN.put(NOW, { e: E.id, n: n, m: m, i: 0, a: new Array(k + 1).join("-"), mk: "", t: new Array(k).fill(0), el: 0 });
            D.track("series-start", "ಟೆಸ್ಟ್ ಸರಣಿ ಆರಂಭ"); count(E, n, "start"); location.hash = E.id + "/write";
          }, function () { failed(function () { intro(E, n); }); });
        }; go();
      };
    });
  }

  /* ---------- writing ---------- */
  function write(E) {
    var p = LN.get(NOW, null);
    if (!p || p.e !== E.id) { location.replace("#" + E.id); return; }
    app.innerHTML = '<div class="skel" style="height:300px"></div>';
    load(E, p.n).then(function (all) {
      if (location.hash !== "#" + E.id + "/write") return;
      var P = part(E, p.m);
      cur = { E: E, n: p.n, m: p.m, P: P, qs: all.slice(P.from, P.from + P.n), a: p.a.split(""), mk: {}, t: p.t, i: p.i, el: p.el, at: Date.now(), over: p.el >= limit(E, P.n) };
      (p.mk ? p.mk.split(",") : []).forEach(function (j) { cur.mk[j] = 1; });
      head(L("ಟೆಸ್ಟ್ ", "Test ") + p.n + " · " + (tname(E, p.n) || nm(P)), nm(E)); document.body.classList.add("sr-writing");
      clearInterval(tick); tick = setInterval(beat, 1000);
      if (cur.over) finish(); else ask();
    }, function () { failed(function () { write(E); }); });
  }
  function clock() { if (!cur || cur.over) return; var now = Date.now(), d = (now - cur.at) / 1000; cur.at = now; cur.el += d; if (!cur.fin) cur.t[cur.i] += d; }
  function keep() { if (!cur) return; clock(); LN.put(NOW, { e: cur.E.id, n: cur.n, m: cur.m, i: cur.i, a: cur.a.join(""), mk: Object.keys(cur.mk).join(","), t: cur.t.map(function (x) { return Math.round(x * 10) / 10; }), el: Math.round(cur.el) }); }
  function left() { return limit(cur.E, cur.P.n) - cur.el; }
  function beat() {
    if (!cur) { clearInterval(tick); return; }
    if (cur.over) return;
    clock(); var l = left(), el = document.getElementById("tmr");
    if (el) { el.textContent = mmss(l); el.classList.toggle("low", l < 300); }
    if (l <= 0) { cur.el = limit(cur.E, cur.P.n); keep(); cur.over = true; finish(); top(); }
  }
  function go(i) { clock(); cur.i = i; cur.fin = false; passOpen = true; keep(); ask(); var q = document.getElementById("qb"); if (q && q.getBoundingClientRect().top < 0) q.scrollIntoView(); }
  function tabs() {
    if (cur.m !== "all" || cur.E.per || cur.E.full) return "";
    var here = secOf(cur.E, cur.i);
    return '<div class="sr-tabs" role="group" aria-label="' + L("ವಿಭಾಗಗಳು", "Sections") + '">' + cur.E.secs.map(function (s) {
      var d = cur.a.slice(s.from, s.from + s.n).filter(function (x) { return x !== "-"; }).length;
      return '<button type="button" class="t-' + s.k + '" data-go="' + s.from + '"' + (s === here ? ' aria-current="true"' : "") + '><i class="dot ' + s.k + '"></i>' + sh(s) + "<small>" + d + "/" + s.n + "</small></button>";
    }).join("") + "</div>";
  }
  function ask() {
    var c = cur, q = c.qs[c.i], a = c.a[c.i], n = c.qs.length, s = c.m === "all" && !c.E.full ? secOf(c.E, c.i) : { from: 0, n: n }, dots = "";
    for (var j = s.from; j < s.from + s.n; j++) dots += '<button type="button" data-go="' + j + '" class="' + (c.a[j] === "5" ? "s" : c.a[j] !== "-" ? "a" : "") + (c.mk[j] ? " m" : "") + (j === c.i ? " cur" : "") + '" aria-label="' + L("ಪ್ರಶ್ನೆ ", "Question ") + (j + 1) + '">' + (j + 1) + "</button>";
    var P = LN.passage(q, !passOpen);
    app.innerHTML = '<div class="sr-play"><div class="sr-top"><span>' + L("ಪ್ರಶ್ನೆ ", "Question ") + "<b>" + (c.i + 1) + "</b> / " + n + '</span><span class="sr-tm" role="timer"><small>' + L("ಉಳಿದ ಸಮಯ", "Time left") + '</small> <b id="tmr">' + mmss(left()) + "</b></span></div>" + tabs() + G.stages(c) +
      '<div class="sr-main"><div class="qbox" id="qb">' + P + "<h2" + (q.q.length > 160 ? ' class="long"' : "") + ">" + LN.rich(q, q.q) + "</h2>" + (q.q_en && !q.q_kn ? '<p class="sr-en">' + LN.rich(q, q.q_en) + "</p>" : "") +
      q.o.map(function (o, k) { return '<button type="button" class="opt' + (a === String(k) ? " sel" : "") + '" data-k="' + k + '" aria-pressed="' + (a === String(k)) + '"><span class="k">' + (k + 1) + "</span><span>" + LN.rich(q, o) + "</span></button>"; }).join("") +
      (!c.E.neg ? "" : '<button type="button" class="opt dk' + (a === "5" ? " sel" : "") + '" data-k="5" aria-pressed="' + (a === "5") + '"><span class="k">5</span><span>' + L("ಉತ್ತರ ಗೊತ್ತಿಲ್ಲ", "I don't know") + " <small>" + L("ಅಂಕ ಕಡಿತವಿಲ್ಲ", "no marks lost") + "</small></span></button>") +
      '<div class="qtools"><button type="button" class="qtool mk" id="mk" aria-pressed="' + !!c.mk[c.i] + '">⚑ <span>' + L("ಮತ್ತೆ ನೋಡಲು ಗುರುತು", "Mark to review") + "</span></button>" + (a !== "-" ? '<button type="button" class="qtool" id="clr">✕ <span>' + L("ತೆರವುಗೊಳಿಸಿ", "Clear") + "</span></button>" : "") + "</div>" +
      '<div class="p-nav"><button type="button" class="btn btn-line" data-go="' + (c.i - 1) + '"' + (c.i ? "" : " disabled") + ">← " + L("ಹಿಂದೆ", "Back") + "</button>" + (c.i < n - 1 ? '<button type="button" class="btn btn-navy" data-go="' + (c.i + 1) + '">' + L("ಮುಂದೆ", "Next") + " →</button>" : '<button type="button" class="btn btn-gold fin">' + L("ಮುಗಿಸಿ", "Finish") + "</button>") + "</div></div></div>" +
      '<aside class="sr-side"><div class="dots">' + dots + '</div><div class="sr-dk"><span><i class="a"></i>' + L("ಉತ್ತರಿಸಿದ್ದು", "Answered") + "</span>" + (c.E.neg ? '<span><i class="s"></i>' + L("5 · ಗೊತ್ತಿಲ್ಲ", "5 · Don't know") + "</span>" : "") + '<span><i class="m"></i>' + L("ಮತ್ತೆ ನೋಡಲು", "To review") + '</span></div><button type="button" class="btn btn-line fin">' + L("ಟೆಸ್ಟ್ ಮುಗಿಸಿ", "Finish test") + '</button><a class="sr-later" href="#' + c.E.id + '">' + L("ಉಳಿಸಿ ಹೊರಬನ್ನಿ", "Save and leave") + "</a></aside></div>";
    var ps = app.querySelector(".pas"); if (ps) ps.addEventListener("toggle", function () { passOpen = ps.open; });
    app.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { go(+b.dataset.go); }; });
    app.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { var was = c.a[c.i]; c.a[c.i] = b.dataset.k; keep(); ask(); G.mark(c, was, b.dataset.k); var f = app.querySelector(".opt.sel"); if (f) f.focus({ preventScroll: true }); }; });
    document.getElementById("mk").onclick = function () { if (c.mk[c.i]) delete c.mk[c.i]; else c.mk[c.i] = 1; keep(); ask(); document.getElementById("mk").focus({ preventScroll: true }); };
    var x = document.getElementById("clr"); if (x) x.onclick = function () { c.a[c.i] = "-"; keep(); ask(); };
    app.querySelectorAll(".fin").forEach(function (b) { b.onclick = function () { keep(); cur.fin = true; finish(); top(); }; });
  }
  function finish() {                                                  // last look before submitting, and the screen shown when time is up
    var c = cur, blank = c.a.filter(function (x) { return x === "-"; }).length, secs = c.m === "all" && !c.E.per && !c.E.full ? c.E.secs : [{ kn: c.P.kn, en: c.P.en, k: c.m, from: 0, n: c.P.n }];
    var fm = c.a.indexOf("-"), mk = Object.keys(c.mk).map(Number).sort(function (a, b) { return a - b; });
    app.innerHTML = '<div class="sr-narrow sr-fin">' + card(c.over ? L("ಸಮಯ ಮುಗಿದಿದೆ", "Time is up") : L("ಸಲ್ಲಿಸುವ ಮೊದಲು", "Before you submit"), c.over ? L("ನಿಮ್ಮ ಉತ್ತರಗಳು ಉಳಿದಿವೆ.", "Your answers are saved.") : L("ಉಳಿದ ಸಮಯ ", "Time left ") + '<b id="tmr">' + mmss(left()) + "</b>",
      '<table class="sr-tb"><thead><tr><th>' + L("ವಿಭಾಗ", "Section") + "</th><th>" + L("ಉತ್ತರ", "Answered") + (c.E.neg ? "</th><th>" + L("5 · ಗೊತ್ತಿಲ್ಲ", "5 · Don't know") : "") + "</th><th>" + L("ಖಾಲಿ", "Blank") + "</th></tr></thead><tbody>" + secs.map(function (s) {
        var A = c.a.slice(s.from, s.from + s.n), b = A.filter(function (x) { return x === "-"; }).length, d = A.filter(function (x) { return x === "5"; }).length;
        return "<tr><td>" + nm(s) + "</td><td>" + (s.n - b - d) + (c.E.neg ? "</td><td>" + d : "") + "</td><td>" + b + "</td></tr>";
      }).join("") + "</tbody></table>" +
      (blank && !c.E.neg ? '<p class="sr-warn">' + blank + L(" ಪ್ರಶ್ನೆಗಳು ಖಾಲಿ ಇವೆ. ಋಣಾತ್ಮಕ ಅಂಕವಿಲ್ಲ; ಯಾವುದನ್ನೂ ಖಾಲಿ ಬಿಡಬೇಡಿ.", " questions are blank. There is no negative marking, so leave none blank.") + "</p>" : blank ? '<p class="sr-warn">' + blank + L(" ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ಯಾವ ವೃತ್ತವೂ ಇಲ್ಲ. ಹಾಗೇ ಬಿಟ್ಟರೆ " + num(blank * c.E.neg) + " ಅಂಕ ಕಡಿತ. 5ನೇ ವೃತ್ತ ಗುರುತಿಸಿದರೆ ಕಡಿತವಿಲ್ಲ.", " questions have no circle marked. Left like this they lose " + num(blank * c.E.neg) + " marks. Marking circle 5 loses nothing.") + "</p>" : "") +
      '<div class="sr-acts">' + (blank && c.E.neg ? '<button type="button" class="btn btn-gold" id="five">' + L("ಖಾಲಿ ಇರುವುದಕ್ಕೆ 5 ಗುರುತಿಸಿ ಸಲ್ಲಿಸಿ", "Mark 5 for the blanks and submit") + '</button><button type="button" class="btn btn-line" id="asis">' + L("ಹಾಗೇ ಸಲ್ಲಿಸಿ", "Submit as it is") + "</button>" : '<button type="button" class="btn btn-gold" id="asis">' + L("ಸಲ್ಲಿಸಿ", "Submit") + "</button>") +
      (c.over ? "" : (mk.length ? '<button type="button" class="btn btn-line" data-go="' + mk[0] + '">' + L("ಗುರುತಿಸಿದ ", "Review ") + mk.length + L(" ಪ್ರಶ್ನೆ ನೋಡಿ", " marked") + "</button>" : "") + '<button type="button" class="btn btn-line" data-go="' + (fm >= 0 ? fm : c.i) + '">← ' + L("ಟೆಸ್ಟ್‌ಗೆ ಹಿಂತಿರುಗಿ", "Back to the test") + "</button>") + "</div>") + "</div>";
    app.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { go(+b.dataset.go); }; });
    document.getElementById("asis").onclick = submit;
    if (blank && c.E.neg) document.getElementById("five").onclick = function () { c.a = c.a.map(function (x) { return x === "-" ? "5" : x; }); submit(); };
  }
  function submit() {
    clock(); clearInterval(tick);
    var c = cur, E = c.E, at = Date.now(), ans = c.a.map(function (x) { return x === "-" || x === "5" ? null : +x; });
    var r = c.qs.map(function (q, i) { return c.a[i] === "5" ? "S" : c.a[i] === "-" ? "B" : LN.ok(q, ans[i]) ? "R" : "W"; }).join("");
    var all = LN.get(KEY), e = all[E.id] || (all[E.id] = {}), o = e[c.n] || (e[c.n] = {});
    o[at] = { at: at, m: c.m, s: Math.round(c.el), a: c.a.join(""), r: r, t: c.t.map(Math.round).join(",") };
    if (!LN.put(KEY, all)) { D.toast(L("ಫಲಿತಾಂಶ ಉಳಿಸಲು ಸಾಧನದಲ್ಲಿ ಜಾಗವಿಲ್ಲ", "No space on this device to save the result")); tick = setInterval(beat, 1000); return; }
    var k = tally(r), hist = LN.get("daksha-hist");
    hist.list = (hist.list || []).concat([{ id: "s-" + E.id + "-" + c.n + "-" + c.m, pct: pct(k.R, k.n), at: at, secs: Math.round(c.el), n: k.n, r: k.R, w: k.W, exam: 1, neg: E.neg, net: net(E, k) }]).slice(-200); LN.put("daksha-hist", hist);
    LN.recordTest(c.qs, ans, c.t);                                     // wrong answers go to Smart Revision
    LN.recent({ k: "test", id: "s-" + E.id + "-" + c.n, title: nm(E) + " · " + L("ಟೆಸ್ಟ್ ", "Test ") + c.n, url: "/series/#" + E.id + "/t" + c.n });
    D.track("series-finish", "ಟೆಸ್ಟ್ ಸರಣಿ ಮುಗಿಸಿದರು"); count(E, c.n, "finish"); drop(); location.replace("#" + E.id + "/t" + c.n + "/r" + at);
  }

  /* ---------- result of one attempt ---------- */
  function result(E, n, at) {
    var x = ((LN.get(KEY)[E.id] || {})[n] || {})[at]; if (!x) { location.replace("#" + E.id + "/t" + n); return; }
    var P = part(E, x.m), c = tally(x.r), mk = net(E, c), T = x.t.split(",").map(Number), chs = E.tests[n - 1].slice(P.from, P.from + P.n), lost = E.neg * (c.W + c.B);
    head(L("ಫಲಿತಾಂಶ · ಟೆಸ್ಟ್ ", "Result · Test ") + n, (tname(E, n) || nm(P)) + " · " + nm(E));
    var secs = x.m === "all" ? E.secs : [{ k: x.m, kn: P.kn, en: P.en, from: 0, n: P.n }], TT = byTopic(function (add) { chs.forEach(function (ch, i) { add(ch, x.r[i]); }); });
    /* compared with the test of the same kind written just before this one */
    var prev = null; E.tests.forEach(function (_, i) { attempts(E, i + 1).forEach(function (y) { if (y.m === x.m && y.at < x.at && (!prev || y.at > prev.at)) prev = Object.assign({ no: i + 1 }, y); }); });
    var dl = prev && mk - net(E, tally(prev.r));
    var B = [[0, 20, L("20 ಸೆಕೆಂಡ್‌ಗಿಂತ ಕಡಿಮೆ", "Under 20 seconds")], [20, 72, L("20–72 ಸೆಕೆಂಡ್", "20–72 seconds")], [72, 1e9, L("72 ಸೆಕೆಂಡ್‌ಗಿಂತ ಹೆಚ್ಚು", "Over 72 seconds")]].map(function (b) {
      var k = { R: 0, W: 0, S: 0, B: 0 }; T.forEach(function (s, i) { if (s >= b[0] && s < b[1] && (x.r[i] === "R" || x.r[i] === "W")) k[x.r[i]]++; }); return { l: b[2], k: k, n: k.R + k.W };
    });
    var say = !B[0].n && !B[2].n ? "" : B[0].k.W >= 3 && B[0].k.W / B[0].n > .4 ? L("ಬೇಗ ಉತ್ತರಿಸಿದ " + B[0].n + " ಪ್ರಶ್ನೆಗಳಲ್ಲಿ " + B[0].k.W + " ತಪ್ಪಾಗಿವೆ. ಇವುಗಳಲ್ಲಿ ಪ್ರಶ್ನೆಯನ್ನು ಎರಡು ಬಾರಿ ಓದಿ.", B[0].k.W + " of your " + B[0].n + " quick answers were wrong. Read such questions twice.") :
      B[2].k.W >= 3 && B[2].k.W / B[2].n > .4 ? L("ಹೆಚ್ಚು ಸಮಯ ಕೊಟ್ಟ " + B[2].n + " ಪ್ರಶ್ನೆಗಳಲ್ಲಿ " + B[2].k.W + " ತಪ್ಪಾಗಿವೆ. ಆ ವಿಷಯಗಳನ್ನು ಮತ್ತೆ ಓದಿ.", B[2].k.W + " of the " + B[2].n + " questions you spent long on were wrong. Study those topics again.") : "";
    app.innerHTML = '<div class="sr-res">' + G.result(E, n, x, function (go, k, note) { return nextCard(E, TT, go, k, note); }) + '<div class="sr-card sr-hero' + (secs.length > 1 ? " hf" : "") + '"><div class="big"><small>' + L("ನಿಮ್ಮ ಅಂಕ", "Your marks") + "</small><b>" + num(mk) + "</b><span>/ " + P.n + "</span>" + (prev ? "<em>" + (dl > 0 ? "▲ +" : dl < 0 ? "▼ " : "") + (dl ? num(dl) : L("ಬದಲಾವಣೆ ಇಲ್ಲ", "No change")) + " · " + L("ಹಿಂದಿನದಕ್ಕೆ (ಟೆಸ್ಟ್ " + prev.no + ") ಹೋಲಿಸಿದರೆ", "compared with your last one (Test " + prev.no + ")") + "</em>" : "") + "</div>" +
      '<div class="kpis">' + kpi(c.R, L("ಸರಿ", "Right")) + kpi(c.W, L("ತಪ್ಪು", "Wrong")) + kpi(c.S + c.B, L("ಉತ್ತರಿಸದ್ದು", "Not answered")) + kpi(c.R + c.W ? pct(c.R, c.R + c.W) + "%" : "–", L("ನಿಖರತೆ", "Accuracy")) + "</div>" + stack(c, c.n, nm(P)) + keyRow() +
      '<p class="sr-sub">' + (lost ? L("ತಪ್ಪು ಉತ್ತರಗಳಿಂದ " + num(c.W * E.neg) + " ಅಂಕ ಕಡಿತ" + (c.B ? ", ಖಾಲಿ ಬಿಟ್ಟದ್ದರಿಂದ " + num(c.B * E.neg) : "") + ". ", num(c.W * E.neg) + " marks lost to wrong answers" + (c.B ? " and " + num(c.B * E.neg) + " to blanks" : "") + ". ") : "") + L("ಬಳಸಿದ ಸಮಯ ", "Time used ") + mmss(x.s) + " / " + mmss(limit(E, P.n)) + "</p></div>" +
      (secs.length > 1 ? card(L("ವಿಭಾಗವಾರು", "By section"), "", keyRow() + secs.map(function (s) {
        var k = tally(x.r.slice(s.from, s.from + s.n)), tm = T.slice(s.from, s.from + s.n).reduce(function (a, b) { return a + b; }, 0);
        return '<div class="sr-srow"><div><b>' + nm(s) + "</b><span>" + num(net(E, k)) + " / " + s.n + L(" ಅಂಕ · ", " marks · ") + mmss(tm) + "</span></div>" + stack(k, s.n, nm(s)) + "</div>";
      }).join(""), "hf") : "") + swCards(TT) +
      card(L("ವೇಗ ಮತ್ತು ನಿಖರತೆ", "Speed and accuracy"), L("ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು, ತೆಗೆದುಕೊಂಡ ಸಮಯದಂತೆ. ಪರೀಕ್ಷೆಯಲ್ಲಿ ಪ್ರತಿ ಪ್ರಶ್ನೆಗೆ ಸರಾಸರಿ 72 ಸೆಕೆಂಡ್ ಸಿಗುತ್ತದೆ.", "Answered questions by time taken. The exam allows 72 seconds per question on average."), '<div class="sr-key"><span><i class="ok"></i>' + L("ಸರಿ", "Right") + '</span><span><i class="bad"></i>' + L("ತಪ್ಪು", "Wrong") + "</span></div>" + B.map(function (b) {
        return '<div class="sr-srow"><div><b>' + b.l + "</b><span>" + (b.n ? b.n + L(" ಪ್ರಶ್ನೆ · ", " questions · ") + pct(b.k.R, b.n) + L("% ಸರಿ", "% right") : L("ಇಲ್ಲ", "None")) + "</span></div>" + (b.n ? '<div style="width:' + Math.max(8, 100 * b.n / Math.max(1, c.R + c.W)) + '%">' + stack(b.k, b.n, b.l, b.n / (c.R + c.W)) + "</div>" : "") + "</div>";
      }).join("") + (say ? '<p class="sr-warn">' + say + "</p>" : "")) + bookCard(E) +
      card(L("ಎಲ್ಲಾ ವಿಷಯಗಳು", "All topics"), L("ಒಂದು ಟೆಸ್ಟ್‌ನಲ್ಲಿ ಪ್ರತಿ ವಿಷಯಕ್ಕೆ ಕೆಲವೇ ಪ್ರಶ್ನೆಗಳಿರುತ್ತವೆ. ಹೆಚ್ಚು ಟೆಸ್ಟ್ ಬರೆದಂತೆ ಸರಣಿ ವರದಿ ಹೆಚ್ಚು ನಿಖರವಾಗುತ್ತದೆ.", "One test has only a few questions per topic. The series report gets more reliable with every test you write."), topicCards(E, TT)) +
      '<div class="sr-acts"><a class="btn btn-gold" href="#' + E.id + '/report">' + L("ಸರಣಿ ವರದಿ", "Series report") + '</a><a class="btn btn-line" href="#' + E.id + '">' + L("ಎಲ್ಲಾ ಟೆಸ್ಟ್", "All tests") + "</a></div>" +
      D.shareRow(L("ಸ್ನೇಹಿತರಿಗೆ ಕಳುಹಿಸಿ:", "Send to friends:"), "ದಕ್ಷ ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ · " + E.kn + " · ಟೆಸ್ಟ್ " + n + "\nನನಗೆ " + num(mk) + "/" + P.n + " ಅಂಕ ಬಂತು. ನೀವೂ ಉಚಿತವಾಗಿ ಬರೆಯಿರಿ 👇", location.origin + "/series/#" + E.id + "/t" + n) +
      '<section id="rvw"><h2>' + L("ಉತ್ತರ ಮತ್ತು ವಿವರಣೆ", "Answers and explanations") + '</h2><div class="chips" id="flt"></div><div id="rl"><div class="skel" style="height:160px"></div></div></section><div class="sr-acts"><a class="btn btn-navy" href="#' + E.id + '">← ' + L("ಎಲ್ಲಾ " + E.tests.length + " ಟೆಸ್ಟ್", "All " + E.tests.length + " tests") + "</a></div></div>";
    G.afterResult();
    var rl = document.getElementById("rl"), fl = document.getElementById("flt"), my = location.hash;
    load(E, n).then(function (all) { if (location.hash === my) review(E, x, all.slice(P.from, P.from + P.n), rl, fl); }, function () { rl.innerHTML = '<div class="empty">' + L("ವಿವರಣೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ಈ ಪುಟ ಮತ್ತೆ ತೆರೆಯಿರಿ.", "The explanations did not load. Open this page again when you are online.") + "</div>"; });
  }
  /* your next step: the mistakes below -> the weakest topic of this test (chapter PDF, or the free book of the exam) -> the next test */
  function nextCard(E, TT, go, k, note) {
    var miss = k.W + k.S + k.B, w = rank(TT).weak[0], x = w && topic(w.ch), f = w && (x.file || NEXT.book(E.id, skOf(w.ch))), a = [], tn = go && tname(E, go[0]);
    var low = w && !f ? L(" · ದುರ್ಬಲ ವಿಷಯ: ", " · Weakest topic: ") + x.name : "";
    if (miss) a.push({ kind: "mistakes", h: "#", a: ' data-to="rvw"', t: k.W ? L(k.W + " ತಪ್ಪುಗಳನ್ನು ನೋಡಿ", "See your " + k.W + (k.W === 1 ? " mistake" : " mistakes")) : L("ಉತ್ತರಿಸದ " + miss + " ಪ್ರಶ್ನೆ ನೋಡಿ", "See the " + miss + (miss === 1 ? " question" : " questions") + " you left"), s: L("ಉತ್ತರ ಮತ್ತು ವಿವರಣೆ ಇದೇ ಪುಟದಲ್ಲಿ", "Answers and explanations, on this page") + low });
    if (f) a.push({ kind: "weak", h: f, tab: !!x.file, t: L("ಓದಿ: ", "Read: ") + x.name, s: L("ಈ ಟೆಸ್ಟ್‌ನ ದುರ್ಬಲ ವಿಷಯ, " + w.n + "ರಲ್ಲಿ " + w.R + " ಸರಿ", "Your weakest topic here, " + w.R + " of " + w.n + " right") + (x.file ? "" : L(" · ಉಚಿತ ಪುಸ್ತಕ", " · free book")) });
    a.push(go ? { kind: "test", h: "#" + E.id + "/t" + go[0], t: go[1], s: tn || nm(E) } : { kind: "test", h: "#" + E.id, t: L("ಶಿಖರ ನೋಡಿ", "See your summit"), s: L("ಈ ಸರಣಿಯ ಎಲ್ಲ ಟೆಸ್ಟ್ ಮುಗಿದಿವೆ", "You have finished every test of this series") });
    return NEXT.html(a, true, note);
  }
  function review(E, x, qs, rl, fl) {
    var c = tally(x.r), F = [["W", L("ತಪ್ಪು", "Wrong"), c.W], ["S", L("ಉತ್ತರಿಸದ್ದು", "Not answered"), c.S + c.B], ["R", L("ಸರಿ", "Right"), c.R], ["", L("ಎಲ್ಲಾ", "All"), c.n]].filter(function (f) { return f[2]; }), on = F[0][0], shown = 20;
    function draw() {
      fl.innerHTML = F.map(function (f) { return '<button type="button" class="chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === on) + '">' + f[1] + " · " + f[2] + "</button>"; }).join("");
      var I = qs.map(function (_, i) { return i; }).filter(function (i) { return !on || x.r[i] === on || (on === "S" && x.r[i] === "B"); });
      rl.innerHTML = I.slice(0, shown).map(function (i, z) {
        var q = qs[i], a = x.a[i], r = x.r[i];
        return '<div class="qbox"><span class="tag">' + (i + 1) + " · " + { R: L("ಸರಿ ✓", "Right ✓"), W: L("ತಪ್ಪು ✕", "Wrong ✕"), S: L("5 · ಗೊತ್ತಿಲ್ಲ", "5 · Don't know"), B: L("ಖಾಲಿ", "Blank") }[r] + '</span> <span class="tag">' + esc(topic(q.ch).name) + "</span> " +
          [q.pyq].concat(q.rep || []).filter(Boolean).map(function (p) { return '<span class="tag pyq">PYQ · ' + esc(p) + "</span>"; }).join(" ") + LN.passage(q, z && qs[I[z - 1]].pas === q.pas) + "<h2" + (q.q.length > 160 ? ' class="long"' : "") + ">" + LN.rich(q, q.q) + "</h2>" + (q.q_en && !q.q_kn ? '<p class="sr-en">' + LN.rich(q, q.q_en) + "</p>" : "") +
          q.o.map(function (o, k) { var g = LN.ok(q, k), me = a === String(k); return '<div class="opt' + (g ? " ok" : me ? " bad" : "") + '" style="cursor:default"><span class="k">' + (k + 1) + "</span><span>" + LN.rich(q, o) + (g || me ? " <b>· " + [g ? L("ಸರಿ ಉತ್ತರ", "right answer") : "", me ? L("ನಿಮ್ಮ ಉತ್ತರ", "your answer") : ""].filter(Boolean).join(" · ") + "</b>" : "") + "</span></div>"; }).join("") +
          '<div class="expl"><b>' + L("ವಿವರಣೆ:", "Explanation:") + "</b> " + LN.rich(q, q.x) + (q.bk && L(q.bk[0], q.bk[1]) ? ' <span class="bk-at" data-noi18n>' + L("ಪುಸ್ತಕದಲ್ಲಿ ಓದಿ: ", "Read in the book: ") + esc(L(q.bk[0], q.bk[1])) + "</span>" : "") + '</div><div class="qtools"><button type="button" class="qtool" data-bm="' + i + '" aria-pressed="' + LN.isBm(q) + '">☆ <span>' + (LN.isBm(q) ? L("ಉಳಿಸಲಾಗಿದೆ", "Saved") : L("ಉಳಿಸಿ", "Save")) + "</span></button></div></div>";
      }).join("") + (I.length > shown ? '<button type="button" class="btn btn-line" id="mor">' + L("ಇನ್ನೂ ", "Show ") + Math.min(20, I.length - shown) + L(" ಪ್ರಶ್ನೆ ತೋರಿಸಿ", " more") + "</button>" : "");
      fl.querySelectorAll("[data-f]").forEach(function (b) { b.onclick = function () { on = b.dataset.f; shown = 20; draw(); }; });
      rl.querySelectorAll("[data-bm]").forEach(function (b) { b.onclick = function () { var v = LN.bm(qs[+b.dataset.bm]); b.setAttribute("aria-pressed", v); b.querySelector("span").textContent = v ? L("ಉಳಿಸಲಾಗಿದೆ", "Saved") : L("ಉಳಿಸಿ", "Save"); }; });
      var m = document.getElementById("mor"); if (m) m.onclick = function () { shown += 20; draw(); };
    }
    draw();
  }

  /* ---------- strengths and weaknesses over the whole series ---------- */
  function report(E) {
    head(L("ನನ್ನ ಬಲ–ದೌರ್ಬಲ್ಯ ವರದಿ", "My strengths and weaknesses"), nm(E));
    var rows = [], full = [], tot = { n: 0, R: 0, W: 0, S: 0, B: 0 }, res = {};
    E.tests.forEach(function (_, i) {
      var n = i + 1, r = firstResults(E, n), f = firstOf(E, n, "all"); if (!r) return;
      var o = { n: n }; res[n] = r;
      E.secs.forEach(function (s) { var c = tally(r.slice(s.from, s.from + s.n)); if (c.n) o[s.k] = pct(c.R, c.n); });
      var c = tally(r); Object.keys(tot).forEach(function (k) { tot[k] += c[k]; }); rows.push(o); if (f) { o.net = net(E, tally(f.r)); full.push({ n: n, v: o.net * 100 / per(E) }); }
    });
    if (!rows.length) { app.innerHTML = '<div class="empty">' + L("ಮೊದಲ ಟೆಸ್ಟ್ ಬರೆದ ನಂತರ ನಿಮ್ಮ ಗ್ರಾಫ್‌ಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.", "Your graphs appear here after your first test.") + '<br><br><a class="btn btn-gold" href="#' + E.id + '/t1">' + L("ಟೆಸ್ಟ್ 1 ಆರಂಭಿಸಿ", "Start Test 1") + "</a></div>"; return; }
    var TT = byTopic(function (add) { Object.keys(res).forEach(function (n) { E.tests[n - 1].forEach(function (ch, i) { add(ch, res[n][i]); }); }); });
    var avg = full.length ? full.reduce(function (a, f) { return a + f.v; }, 0) / full.length * per(E) / 100 : null;
    app.innerHTML = '<div class="sr-res"><div class="sr-card"><div class="kpis">' + kpi(rows.length + " / " + E.tests.length, L("ಬರೆದ ಟೆಸ್ಟ್", "Tests written")) + kpi(avg == null ? "–" : num(Math.round(avg * 10) / 10) + (E.per ? " / " + E.per : ""), E.per ? L("ಸರಾಸರಿ ಅಂಕ", "Average marks") : L("ಸರಾಸರಿ ಅಂಕ (ಪೂರ್ಣ ಟೆಸ್ಟ್)", "Average marks (full tests)")) + kpi(tot.R + tot.W ? pct(tot.R, tot.R + tot.W) + "%" : "–", L("ನಿಖರತೆ", "Accuracy")) + kpi(num(E.neg * (tot.W + tot.B)), L("ಕಡಿತವಾದ ಅಂಕ", "Marks lost to penalties")) + "</div>" +
      '<p class="sr-sub">' + L("ಪ್ರತಿ ಪ್ರಶ್ನೆಗೆ ನಿಮ್ಮ ಮೊದಲ ಉತ್ತರ ಮಾತ್ರ ಲೆಕ್ಕಕ್ಕೆ. ಅದೇ ಟೆಸ್ಟ್ ಮತ್ತೆ ಬರೆದರೆ ಈ ವರದಿ ಬದಲಾಗುವುದಿಲ್ಲ.", "Only your first answer to each question counts. Writing the same test again does not change this report.") + "</p></div>" +
      card(E.per || E.full ? L("ಟೆಸ್ಟ್‌ನಿಂದ ಟೆಸ್ಟ್‌ಗೆ ಪ್ರಗತಿ", "Progress from test to test") : L("ವಿಭಾಗವಾರು ಪ್ರಗತಿ", "Progress by section"), L("ಪ್ರತಿ ಟೆಸ್ಟ್‌ನಲ್ಲಿ ಸರಿಯಾದ ಉತ್ತರಗಳ ಶೇಕಡಾವಾರು (%)", "Percentage of right answers in each test"), '<div class="sr-key">' + E.secs.map(function (s) { return '<span><i class="' + s.k + '"></i>' + nm(s) + "</span>"; }).join("") + '</div><div class="sr-chart" id="c1"></div><div class="sr-x">' + L("ಟೆಸ್ಟ್ ಸಂಖ್ಯೆ", "Test number") + "</div>", full.length ? "hf" : "") +
      (full.length ? card(E.per ? L("ಟೆಸ್ಟ್ ಅಂಕಗಳು", "Test marks") : L("ಪೂರ್ಣ ಟೆಸ್ಟ್ ಅಂಕಗಳು", "Full test marks"), (E.per ? L("ಶೇಕಡಾವಾರು (%), ಕಡಿತದ ನಂತರ", "In per cent, after penalties") : E.neg ? L("100ಕ್ಕೆ, ಕಡಿತದ ನಂತರ", "Out of 100, after penalties") : L("100ಕ್ಕೆ", "Out of 100")), '<div class="sr-chart" id="c2"></div><div class="sr-x">' + L("ಟೆಸ್ಟ್ ಸಂಖ್ಯೆ", "Test number") + "</div>", "hf") : "") +
      swCards(TT) + card(L("ಎಲ್ಲಾ ವಿಷಯಗಳು", "All topics"), L("▲ 75%+ · ● 50–74% · ▼ 50%ಕ್ಕಿಂತ ಕಡಿಮೆ. 3ಕ್ಕಿಂತ ಕಡಿಮೆ ಪ್ರಶ್ನೆ ಬಂದ ವಿಷಯಕ್ಕೆ ತೀರ್ಪು ಇಲ್ಲ.", "▲ 75%+ · ● 50–74% · ▼ below 50%. Topics with fewer than 3 questions are not judged."), topicCards(E, TT)) +
      '<details class="sr-card sr-data"><summary>' + L("ಅಂಕಗಳನ್ನು ಪಟ್ಟಿಯಾಗಿ ನೋಡಿ", "See the scores as a table") + '</summary><table class="sr-tb"><thead><tr><th>' + L("ಟೆಸ್ಟ್", "Test") + "</th>" + E.secs.map(function (s) { return "<th>" + nm(s) + "</th>"; }).join("") + "<th>" + L("ಅಂಕ", "Marks") + "</th></tr></thead><tbody>" + rows.map(function (r) { return '<tr><td><a href="#' + E.id + "/t" + r.n + '">' + r.n + "</a></td>" + E.secs.map(function (s) { return "<td>" + (r[s.k] == null ? "–" : r[s.k] + "%") + "</td>"; }).join("") + "<td>" + (r.net == null ? "–" : num(r.net)) + "</td></tr>"; }).join("") + "</tbody></table></details>" +
      '<p class="note"><a href="#' + E.id + '">← ' + L("ಎಲ್ಲಾ " + E.tests.length + " ಟೆಸ್ಟ್", "All " + E.tests.length + " tests") + "</a></p></div>";
    redraw = function () { trend(document.getElementById("c1"), E, rows); if (full.length) columns(document.getElementById("c2"), E, full); }; redraw();
  }

  /* ---------- routing ---------- */
  function route() {
    if (cur) keep();
    clearInterval(tick); cur = null; redraw = null; tipEl.hidden = true; document.body.classList.remove("sr-writing");
    var h = location.hash.slice(1).split("/"), E = exam(h[0]), m = /^t(\d+)$/.exec(h[1] || ""), n = m && +m[1];
    if (!E) hub(S.exams.some(function (e) { return e.grp === h[0]; }) ? h[0] : ""); else if (h[1] === "write") write(E); else if (h[1] === "report") report(E);
    else if (n >= 1 && n <= E.tests.length) { if (/^r\d+$/.test(h[2] || "")) result(E, n, h[2].slice(1)); else intro(E, n); } else tests(E);
    top();
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("pagehide", function () { if (cur) keep(); });
  document.addEventListener("visibilitychange", function () { if (cur && document.visibilityState === "hidden") keep(); });
  route();
})();
