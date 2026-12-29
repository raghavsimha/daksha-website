/* Mind Gym (/mind/): the level journey + quick play.
   Journey: 10 worlds × 10 stages × 10 levels (global level n = (world-1)·100 + k). Level 10 of every stage is the boss.
   World 1 = the first 100 levels (assets/js/mind-levels.js: odd n = Memory Match, even n = Chronology Sort).
   Worlds 2+ are generated from the chapter tests and GK-PYQ booklets by tools/website/mind_worlds.py
   into assets/js/mind-w<N>.js (loaded only when that world is opened); stage names in mind-stages.js.
   Game types: m Memory Match · o Chronology · q Quick Pick · r Rapid Fire · w Wrong Pair · b Boss (timed rapid fire).
   Unlocking: a stage opens when the boss of the stage before it is cleared (or any level in it has stars);
   inside a stage each level opens when the one before it has stars. Today's surprise level is always open.
   Routes: #levels (journey home) · #W<w> / #W<w>-<s> world map · #L<n> play · #match / #order quick play · Pin Drop routes.
   Device data (synced via LEARN.KEYS): daksha-mind = { L: { n: best stars 0–3 }, w: match wins, last: n, sk: {d, n} streak, ... } */
(function () {
  var D = window.D, esc = D.esc, APP = D.APP, LV = window.MIND_LEVELS || { MATCH: [], ORDER: [] };
  function L(kn, en) { return (window.DUI && DUI.L) ? DUI.L(kn, en) : APP ? en : kn; }   /* visitor's language (boot.js) */
  var KEY = "daksha-mind", root = document.getElementById("mg");
  var ME = (document.currentScript && document.currentScript.src) || "", VT = ME.indexOf("?") > 0 ? ME.slice(ME.indexOf("?")) : "";

  /* ---------- worlds ---------- */
  var W = [
    { kn: "ಸಾಮಾನ್ಯ ಜ್ಞಾನ ಆರಂಭ", en: "GK Starter", sub: ["ಎಲ್ಲ ವಿಷಯಗಳ ಮಿಶ್ರಣ", "All subjects mixed"], e: "🧠", c: "#C08A2E,#8A5A14" },
    { kn: "ಕರ್ನಾಟಕ", en: "Karnataka", sub: ["ಭೂಗೋಳ, ಪಂಚಾಯತ್ ರಾಜ್, ಭೂಸುಧಾರಣೆ", "Geography, Panchayat Raj, Land Reforms"], e: "🐘", c: "#2F9C8F,#17616E", f: 1 },
    { kn: "ವಿಜ್ಞಾನ-ತಂತ್ರಜ್ಞಾನ", en: "Science & Tech", sub: ["ಭೌತ, ಜೀವ, ಬಾಹ್ಯಾಕಾಶ, ಡಿಜಿಟಲ್", "Physics, life, space, digital"], e: "🚀", c: "#7457C2,#3E2A7E", f: 1 },
    { kn: "ಭಾರತದ ಇತಿಹಾಸ", en: "Indian History", sub: ["ಪ್ರಾಚೀನ, ಮಧ್ಯಕಾಲೀನ, ಆಧುನಿಕ · PYQ", "Ancient, medieval, modern · PYQs"], e: "🏯", c: "#B5524A,#6E2622", f: 1 },
    { kn: "ಕರ್ನಾಟಕ ಇತಿಹಾಸ ಮತ್ತು ಸಂಸ್ಕೃತಿ", en: "Karnataka History & Culture", sub: ["ರಾಜವಂಶಗಳು, ಸಾಹಿತ್ಯ, ಕಲೆ · PYQ", "Dynasties, literature, art · PYQs"], e: "🏛️", c: "#D07A2A,#8A4410", f: 1 },
    { kn: "ಭಾರತದ ಭೂಗೋಳ", en: "Indian Geography", sub: ["ಹಿಮಾಲಯ, ನದಿಗಳು, ವಾಯುಗುಣ, ಸಂಪನ್ಮೂಲಗಳು", "Himalaya, rivers, climate, resources"], e: "🏔️", c: "#3D8FB8,#1D5A7A", f: 1 },
    { kn: "ಭಾರತದ ರಾಜ್ಯಶಾಸ್ತ್ರ", en: "Indian Polity", sub: ["ಸಂವಿಧಾನ, ಸಂಸತ್ತು, ನ್ಯಾಯಾಂಗ, ತಿದ್ದುಪಡಿಗಳು", "Constitution, Parliament, courts, amendments"], e: "⚖️", c: "#3D5A8C,#1B2E52", f: 1 },
    { kn: "ಅರ್ಥಶಾಸ್ತ್ರ", en: "Economy", e: "📈", c: "#4E9A5B,#245C33", soon: 1 },
    { kn: "ಪರಿಸರ", en: "Environment", e: "🌿", c: "#5E8F3E,#2F5A1E", soon: 1 },
    { kn: "ಚಾಂಪಿಯನ್ ಸವಾಲು", en: "Champion Challenge", e: "🏆", c: "#B08A2E,#5A4210", soon: 1 }];
  var W1S = [["ಮೊದಲ ಹೆಜ್ಜೆ", "First Steps"], ["ಕವಿಗಳು ಮತ್ತು ಕದನಗಳು", "Poets and Battles"], ["ಸಂವಿಧಾನದ ಹಾದಿ", "Road of the Constitution"],
    ["ಜಲಪಾತಗಳು ಮತ್ತು ದಂಗೆಗಳು", "Falls and Uprisings"], ["ಖನಿಜಗಳು ಮತ್ತು ಸಾಹಿತ್ಯ", "Minerals and Literature"], ["ಮಣ್ಣು ಮತ್ತು ಬಾಹ್ಯಾಕಾಶ", "Soils and Space"],
    ["ಹೋರಾಟಗಾರರ ಹಾದಿ", "Freedom Fighters' Trail"], ["ಏಕೀಕರಣ ಮತ್ತು ಸುಧಾರಣೆ", "Unification and Reform"], ["ಬೆಟ್ಟಗಳು ಮತ್ತು ನೃತ್ಯಗಳು", "Hills and Dances"], ["ಅಂತಿಮ ಸವಾಲು", "Final Challenge"]];
  var BUILT = 0; W.forEach(function (w, i) { if (!w.soon) BUILT = i + 1; });
  var TOTAL = BUILT * 100;
  var TYPE = { m: ["🧩", "ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Memory Match"], o: ["⏳", "ಕಾಲಾನುಕ್ರಮ", "Chronology Sort"], q: ["🎯", "ಸರಿ ಉತ್ತರ ಆರಿಸಿ", "Quick Pick"],
    r: ["⚡", "ಮಿಂಚಿನ ಸುತ್ತು", "Rapid Fire"], w: ["🔍", "ತಪ್ಪು ಜೋಡಿ ಹುಡುಕಿ", "Spot the Wrong Pair"], b: ["👑", "ಬಾಸ್ ಸುತ್ತು", "Boss Round"] };
  var RANKS = [[0, "ಆರಂಭಿಕ", "Beginner", "🌱"], [60, "ಕಲಿಕಾರ್ಥಿ", "Learner", "📘"], [200, "ವಿದ್ವಾಂಸ", "Scholar", "🎓"], [500, "ತಜ್ಞ", "Expert", "🧭"], [900, "ಪ್ರವೀಣ", "Master", "🏅"], [1500, "ಚಾಂಪಿಯನ್", "Champion", "🏆"]];

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function mmss(s) { return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function store() { var o = D.get(KEY); o.L = o.L || {}; return o; }
  function save(o) { D.put(KEY, o); try { if (window.ACCT && ACCT.sync) ACCT.sync(); } catch (e) {} }
  function starsTxt(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }
  function pos(n) { var w = Math.ceil(n / 100), k = n - (w - 1) * 100; return { w: w, k: k, s: Math.floor((k - 1) / 10), i: (k - 1) % 10 }; }
  function num(w, s, i) { return (w - 1) * 100 + s * 10 + i + 1; }
  function st(o, n) { return o.L[n] || 0; }
  function stageNames(w) { return w === 1 ? W1S : ((window.MIND_STAGES || {})[w] || []); }
  function stageName(w, s) { var x = stageNames(w)[s]; return x ? L(x[0], x[1]) : L("ಘಟ್ಟ ", "Stage ") + (s + 1); }
  function totalStars(o) { var t = 0; Object.keys(o.L).forEach(function (k) { if (+k <= TOTAL) t += o.L[k] || 0; }); return t; }
  function clearedIn(o, w) { var c = 0; for (var k = 1; k <= 100; k++) if (st(o, num(w, 0, 0) + k - 1) > 0) c++; return c; }
  function starsIn(o, w) { var c = 0; for (var k = 1; k <= 100; k++) c += st(o, (w - 1) * 100 + k); return c; }
  function badges(o) { var b = []; for (var w = 1; w <= BUILT; w++) for (var s = 0; s < 10; s++) if (st(o, num(w, s, 9)) > 0) b.push([w, s]); return b; }
  function rank(t) { var r = RANKS[0], nx = null; RANKS.forEach(function (x, i) { if (t >= x[0]) { r = x; nx = RANKS[i + 1] || null; } }); return { r: r, nx: nx }; }
  function today() { var d = new Date(Date.now() + 5.5 * 36e5); return d.toISOString().slice(0, 10); }
  function dayNo() { return Math.floor((Date.now() + 5.5 * 36e5) / 864e5); }

  /* unlocking */
  function stageOpen(o, w, s) {
    if (s === 0 || st(o, num(w, s - 1, 9)) > 0) return true;
    for (var i = 0; i < 10; i++) if (st(o, num(w, s, i)) > 0) return true;
    return false;
  }
  function surprise() {   /* one level a day, the same for everyone, never a boss */
    var d = dayNo(), k = (d * 7919 + 13) % (BUILT * 90), w = Math.floor(k / 90) + 1, r = k % 90;
    return num(w, Math.floor(r / 9), r % 9);
  }
  function levelOpen(o, n) {
    var p = pos(n);
    if (p.w > BUILT) return false;
    if (st(o, n) > 0 || n === surprise()) return true;
    return stageOpen(o, p.w, p.s) && (p.i === 0 || st(o, n - 1) > 0);
  }
  function firstTodo(o, w) { for (var k = 1; k <= 100; k++) { var n = (w - 1) * 100 + k; if (!(st(o, n) > 0) && levelOpen(o, n)) return n; } return 0; }
  function nextUp(o) {
    var w = o.last && o.last <= TOTAL ? pos(o.last).w : 1, n = firstTodo(o, w);
    for (var x = 1; !n && x <= BUILT; x++) n = firstTodo(o, x);
    return n;
  }
  function randomLevel(o) {
    var open = []; for (var n = 1; n <= TOTAL; n++) if (!(st(o, n) > 0) && levelOpen(o, n)) open.push(n);
    if (!open.length) for (n = 1; n <= TOTAL; n++) open.push(n);
    return open[Math.floor(Math.random() * open.length)];
  }

  /* world data (worlds 2+) */
  var loading = {};
  function loadWorld(w, cb) {
    if (w === 1 || (window.MIND_W && window.MIND_W[w])) return cb();
    if (loading[w]) { loading[w].push(cb); return; }
    loading[w] = [cb];
    var s = document.createElement("script"); s.src = "/assets/js/mind-w" + w + ".js" + VT;
    s.onload = function () { var q = loading[w]; loading[w] = null; q.forEach(function (f) { f(); }); };
    s.onerror = function () { loading[w] = null; root.innerHTML = '<div class="acard jr-err">' + esc(L("ಈ ಲೋಕವನ್ನು ತೆರೆಯಲು ಇಂಟರ್ನೆಟ್ ಬೇಕು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "This world needs the internet to open. Please try again.")) + ' <a href="#levels">← ' + esc(L("ಪಯಣ", "Journey")) + "</a></div>"; };
    document.head.appendChild(s);
  }
  function typeOf(n) {
    var p = pos(n);
    if (p.w === 1) return n % 2 ? "m" : "o";
    var d = window.MIND_W && window.MIND_W[p.w]; return d ? d.s[p.s].l[p.i][0] : "q";
  }
  function level(n) {
    var p = pos(n);
    if (p.w === 1) {
      if (n % 2) { var m = LV.MATCH[(n - 1) / 2]; return { t: "m", kn: m[0], en: m[1], pairs: m[4].map(function (x) { return { a: x[0], b: x[1], ta: m[2], tb: m[3] }; }) }; }
      var o = LV.ORDER[n / 2 - 1]; return { t: "o", kn: o[0], en: o[1], ev: o[2].map(function (e) { return { e: e[0], y: e[1], s: e[2] }; }) };
    }
    var S = window.MIND_W[p.w].s[p.s], l = S.l[p.i], P = S.p, t = l[0];
    function item(i) { var x = P[i]; return { q: x[0], o: x[1], a: x[2], x: x[3] || "", t: x[4] || "" }; }
    var lv = { t: t, kn: stageName(p.w, p.s), en: stageName(p.w, p.s) };
    if (t === "q") lv.items = l[1].map(item);
    else if (t === "m") lv.pairs = l[1].map(function (i) { var x = item(i); return { a: x.q, b: x.o[x.a], ta: L("ಪ್ರಶ್ನೆ", "Question"), tb: L("ಉತ್ತರ", "Answer"), x: x }; });
    else if (t === "r" || t === "b") lv.calls = l[1].map(function (i, j) { var x = item(i); x.ok = !!l[2][j]; x.shown = x.ok ? x.o[x.a] : x.o[l[3][j]]; return x; });
    else if (t === "w") lv.rounds = [0, 1, 2, 3].map(function (r) { return { bad: l[2][r], wrong: l[3][r], rows: l[1].slice(r * 3, r * 3 + 3).map(item) }; });
    return lv;
  }

  /* ---------- Memory Match engine ---------- */
  function matchGame(el, pairs, head, done, cls) {
    var cards = [], open = [], lock = false, moves = 0, found = 0, t0 = 0, tick = null, N = pairs.length;
    pairs.forEach(function (p, i) { cards.push({ i: i, s: "a", tx: p.a, tag: p.ta }); cards.push({ i: i, s: "b", tx: p.b, tag: p.tb }); });
    shuffle(cards);
    el.innerHTML = head + '<div class="mm-bar"><span><b id="mm-mv">0</b> ' + esc(L("ಚಲನೆ", "moves")) + '</span><span><b id="mm-pf">0</b>/' + N + " " + esc(L("ಜೋಡಿ", "pairs")) +
      '</span><span>⏱ <b id="mm-tm">0:00</b></span><button type="button" class="btn btn-line btn-sm" data-act="again">' + esc(L("ಮರುಆರಂಭ", "Restart")) + "</button></div>" +
      '<div class="mm-grid' + (cls ? " " + cls : "") + '">' + cards.map(function (c, k) {
        return '<button type="button" class="mm-c" data-k="' + k + '" aria-label="' + esc(L("ಕಾರ್ಡ್ ", "Card ") + (k + 1)) + '"><span class="mm-in">' +
          '<span class="mm-b" aria-hidden="true"><img src="/assets/img/app/icon-192.png" alt="" width="34" height="34"></span>' +
          '<span class="mm-f ' + c.s + '"><i>' + esc(c.tag) + "</i><b>" + esc(c.tx) + "</b></span></span></button>";
      }).join("") + "</div>" +
      '<p class="mm-hint">' + esc(cls ? L("ಎರಡು ಕಾರ್ಡ್ ತಿರುಗಿಸಿ: ಪ್ರಶ್ನೆಯನ್ನು ಅದರ ಉತ್ತರದೊಂದಿಗೆ ಜೋಡಿಸಿ. ಕಡಿಮೆ ಚಲನೆಯಲ್ಲಿ ಎಲ್ಲ ಜೋಡಿ ಹುಡುಕಿ!", "Flip two cards: pair each question with its answer. Find all pairs in as few moves as you can!") :
        L("ಎರಡು ಕಾರ್ಡ್ ತಿರುಗಿಸಿ. ಹೊಂದುವ ಜೋಡಿ ತೆರೆದೇ ಇರುತ್ತದೆ. ಕಡಿಮೆ ಚಲನೆಯಲ್ಲಿ ಎಲ್ಲ ಜೋಡಿ ಹುಡುಕಿ!", "Flip two cards. A matching pair stays open. Find all pairs in as few moves as you can!")) + "</p>";
    el.onclick = function (e) {
      var t = e.target.closest(".mm-c"); if (!t) return;
      var k = +t.dataset.k, c = cards[k];
      if (lock || c.done || open.indexOf(k) >= 0) return;
      if (!t0) { t0 = Date.now(); tick = setInterval(function () { var x = document.getElementById("mm-tm"); if (!x) { clearInterval(tick); return; } x.textContent = mmss(Math.floor((Date.now() - t0) / 1000)); }, 500); }
      t.classList.add("up"); t.setAttribute("aria-label", c.tag + ": " + c.tx); open.push(k);
      if (open.length < 2) return;
      moves++; document.getElementById("mm-mv").textContent = moves;
      var a = cards[open[0]], ea = el.querySelector('.mm-c[data-k="' + open[0] + '"]');
      if (a.i === c.i) {
        a.done = c.done = true; found++; open = [];
        [ea, t].forEach(function (x) { x.classList.add("ok"); x.disabled = true; });
        document.getElementById("mm-pf").textContent = found;
        if (navigator.vibrate) try { navigator.vibrate(30); } catch (x) {}
        if (found === N) setTimeout(function () {
          clearInterval(tick);
          var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
          el.innerHTML = head + done({ moves: moves, secs: secs, stars: moves <= N + 3 ? 3 : moves <= N + 7 ? 2 : 1 });
          el.scrollIntoView({ block: "start" });
        }, 650);
      } else {
        lock = true; [ea, t].forEach(function (x) { x.classList.add("no"); });
        setTimeout(function () {
          [ea, t].forEach(function (x) { x.classList.remove("up", "no"); x.setAttribute("aria-label", L("ಕಾರ್ಡ್ ", "Card ") + (+x.dataset.k + 1)); });
          open = []; lock = false;
        }, 950);
      }
    };
  }
  function learned(pairs) {
    return "<h3>" + esc(L("ಈ ಆಟದಲ್ಲಿ ನೆನಪಿಟ್ಟ ಜೋಡಿಗಳು", "Pairs you just matched")) + '</h3><ul class="mm-learn">' + pairs.map(function (p) {
      return "<li><b>" + esc(p.a) + "</b><span>→</span>" + esc(p.b) + (p.sub ? " <small>" + esc(p.sub) + "</small>" : "") + "</li>";
    }).join("") + "</ul>";
  }

  /* ---------- Chronology Sort engine ---------- */
  function orderGame(el, evs, head, done) {
    var N = evs.length, picked = [], checked = false, res = "";
    var right = evs.map(function (x, i) { return i; }).sort(function (a, b) { return evs[a].s - evs[b].s; });
    function draw() {
      var left = evs.map(function (x, i) { return i; }).filter(function (i) { return picked.indexOf(i) < 0; });
      var h = head + '<p class="mo-q">' + esc(L("ಈ ಘಟನೆಗಳನ್ನು ಹಳೆಯದರಿಂದ ಹೊಸದರ ಕ್ರಮದಲ್ಲಿ ತಟ್ಟಿ.", "Tap these events from the earliest to the latest.")) + "</p>";
      if (!checked) h += '<div class="mo-pool">' + (left.length ? left.map(function (i) {
        return '<button type="button" class="mo-ev" data-i="' + i + '">' + esc(evs[i].e) + (evs[i].sub ? "<small>" + esc(evs[i].sub) + "</small>" : "") + "</button>";
      }).join("") : '<p class="mo-done">' + esc(L("ಎಲ್ಲ ಘಟನೆಗಳನ್ನು ಜೋಡಿಸಿದ್ದೀರಿ. ಈಗ ಪರಿಶೀಲಿಸಿ.", "All events placed. Now check your order.")) + "</p>") + "</div>";
      h += '<h3 class="mo-h">' + esc(L("ನಿಮ್ಮ ಕಾಲಾನುಕ್ರಮ", "Your timeline")) + " <small>" + esc(L("ಹಳೆಯದು ↓ ಹೊಸದು", "earliest ↓ latest")) + '</small></h3><ol class="mo-line">';
      for (var k = 0; k < N; k++) {
        var i = picked[k];
        if (i == null) { h += '<li class="mo-slot"><span>' + (k + 1) + "</span></li>"; continue; }
        h += '<li class="mo-it' + (checked ? (right[k] === i ? " ok" : " no") : "") + '"><span>' + (k + 1) + "</span><b>" + esc(evs[i].e) + "</b>" +
          (checked ? '<i class="mo-yr">' + esc(evs[i].y) + "</i>" : '<button type="button" class="mo-x" data-x="' + k + '" aria-label="' + esc(L("ತೆಗೆಯಿರಿ", "Remove")) + '">×</button>') + "</li>";
      }
      h += "</ol>";
      if (!checked) h += '<div class="mm-act"><button type="button" class="btn btn-gold" data-chk="1"' + (picked.length < N ? " disabled" : "") + ">" + esc(L("ಪರಿಶೀಲಿಸಿ", "Check order")) + "</button></div>";
      else h += res;
      el.innerHTML = h;
    }
    el.onclick = function (e) {
      var t = e.target.closest("button"); if (!t || t.disabled || checked) return;
      if (t.classList.contains("mo-ev")) { picked.push(+t.dataset.i); draw(); }
      else if (t.dataset.x != null) { picked.splice(+t.dataset.x, 1); draw(); }
      else if (t.dataset.chk) {
        checked = true;
        var score = 0; for (var k = 0; k < N; k++) if (picked[k] === right[k]) score++;
        var key = score < N ? '<p class="mo-fix">' + esc(L("ಸರಿಯಾದ ಕ್ರಮ:", "Correct order:")) + '</p><ol class="mo-key">' + right.map(function (i) { return "<li><i>" + esc(evs[i].y) + "</i>" + esc(evs[i].e) + "</li>"; }).join("") + "</ol>" : "";
        res = done({ score: score, stars: score === N ? 3 : score === N - 1 ? 2 : score === N - 2 ? 1 : 0, key: key });
        draw();
      }
    };
    draw();
  }

  /* ---------- shared bits for the question games ---------- */
  function starsBy(score, n) { var r = score / n; return r >= 0.9 ? 3 : r >= 0.75 ? 2 : r >= 0.6 ? 1 : 0; }
  function pyqTag(x) { return x.t ? '<span class="jr-pyq">PYQ · ' + esc(x.t) + "</span>" : ""; }
  function why(x) { return x.x ? '<p class="jr-why">' + esc(x.x) + "</p>" : ""; }
  function review(list) {   /* list of items with .q, right answer, own result */
    return "<h3>" + esc(L("ಉತ್ತರಗಳನ್ನು ನೋಡಿ", "Review the answers")) + '</h3><ol class="jr-rev">' + list.map(function (x) {
      return '<li class="' + (x.good ? "ok" : "no") + '"><b>' + esc(x.q) + "</b><span>" + (x.good ? "✓ " : "✗ ") + esc(L("ಉತ್ತರ: ", "Answer: ") + x.o[x.a]) + "</span>" + (x.x ? "<small>" + esc(x.x) + "</small>" : "") + "</li>";
    }).join("") + "</ol>";
  }

  /* ---------- Quick Pick: one MCQ at a time, explanation after each ---------- */
  function pickGame(el, items, head, done) {
    var k = 0, score = 0, ans = null, order = [];
    items.forEach(function (x) { x.ord = shuffle([0, 1, 2, 3]); });
    function draw() {
      var x = items[k];
      var h = head + '<div class="jr-meta"><span>' + esc(L("ಪ್ರಶ್ನೆ ", "Question ")) + "<b>" + (k + 1) + "</b>/" + items.length + "</span><span>" + esc(L("ಸರಿ ", "Correct ")) + "<b>" + score + '</b></span></div><div class="jr-dots">' +
        items.map(function (y, i) { return "<i" + (i < k ? ' class="' + (y.good ? "ok" : "no") + '"' : i === k ? ' class="cur"' : "") + "></i>"; }).join("") + "</div>" +
        '<div class="jr-card">' + pyqTag(x) + "<p>" + esc(x.q) + '</p></div><div class="jr-opts">' + x.ord.map(function (o) {
          var c = ans == null ? "" : o === x.a ? " ok" : o === ans ? " no" : " dim";
          return '<button type="button" class="jr-opt' + c + '" data-o="' + o + '"' + (ans != null ? " disabled" : "") + ">" + esc(x.o[o]) + "</button>";
        }).join("") + "</div>";
      if (ans != null) h += '<div class="jr-fb ' + (ans === x.a ? "ok" : "no") + '"><b>' + esc(ans === x.a ? L("ಸರಿ!", "Correct!") : L("ತಪ್ಪು. ಸರಿಯಾದ ಉತ್ತರ: ", "Not quite. Answer: ") + (ans === x.a ? "" : x.o[x.a])) + "</b>" + why(x) + "</div>" +
        '<div class="mm-act"><button type="button" class="btn btn-gold" data-nx="1">' + esc(k + 1 < items.length ? L("ಮುಂದಿನ ಪ್ರಶ್ನೆ", "Next question") : L("ಫಲಿತಾಂಶ", "See result")) + " →</button></div>";
      el.innerHTML = h;
    }
    el.onclick = function (e) {
      var t = e.target.closest("button"); if (!t || t.disabled) return;
      if (t.dataset.o != null && ans == null) { ans = +t.dataset.o; items[k].good = ans === items[k].a; if (items[k].good) score++; draw(); }
      else if (t.dataset.nx) {
        k++; ans = null;
        if (k < items.length) { draw(); window.scrollTo(0, root.offsetTop - 70); }
        else el.innerHTML = head + done({ score: score, n: items.length, stars: starsBy(score, items.length), rev: review(items) });
      }
    };
    draw();
  }

  /* ---------- Rapid Fire: is the shown answer right? Against the clock, combo bonus ---------- */
  function fireGame(el, calls, secs, head, done) {
    var k = 0, score = 0, pts = 0, combo = 0, best = 0, t0 = Date.now(), tick, last = null, over = false;
    function left() { return Math.max(0, secs - Math.floor((Date.now() - t0) / 1000)); }
    function finish() {
      if (over) return; over = true; clearInterval(tick);
      calls.forEach(function (c, i) { if (i >= k) c.good = false; });
      el.innerHTML = head + done({ score: score, n: calls.length, pts: pts, best: best, stars: starsBy(score, calls.length), rev: review(calls), timeUp: k < calls.length });
    }
    function draw() {
      var x = calls[k];
      el.innerHTML = head + '<div class="jr-timer"><i id="jr-tb" style="width:' + (100 * left() / secs) + '%"></i></div>' +
        '<div class="jr-meta"><span>⏱ <b id="jr-tl">' + mmss(left()) + "</b></span><span>" + (k + 1) + "/" + calls.length + "</span><span>" + esc(L("ಅಂಕ ", "Score ")) + "<b>" + pts + "</b></span></div>" +
        '<div class="jr-combo">' + (combo > 1 ? "<span>🔥 " + esc(L("ಸರಣಿ", "Combo")) + " × " + combo + "</span>" : "") + "</div>" +
        '<div class="jr-card fire">' + pyqTag(x) + "<p>" + esc(x.q) + '</p><div class="jr-shown"><small>' + esc(L("ಉತ್ತರ ಇದೇ?", "Is the answer…")) + "</small><b>" + esc(x.shown) + "</b></div></div>" +
        '<div class="jr-tf"><button type="button" class="t" data-tf="1">✓ ' + esc(L("ಸರಿ", "Right")) + '</button><button type="button" class="f" data-tf="0">✗ ' + esc(L("ತಪ್ಪು", "Wrong")) + "</button></div>" +
        (last ? '<div class="jr-last ' + (last.good ? "ok" : "no") + '"><b>' + esc(last.good ? L("✓ ಹಿಂದಿನದು ಸರಿ", "✓ Last one correct") : L("✗ ಹಿಂದಿನದು ತಪ್ಪು", "✗ Last one missed")) + "</b>" + esc(last.q) + " → " + esc(last.o[last.a]) + "</div>" : "");
    }
    el.onclick = function (e) {
      var t = e.target.closest("[data-tf]"); if (!t || over) return;
      var x = calls[k], said = t.dataset.tf === "1";
      x.good = said === x.ok;
      if (x.good) { score++; combo++; best = Math.max(best, combo); pts += 100 + 20 * (combo - 1); if (navigator.vibrate) try { navigator.vibrate(20); } catch (y) {} }
      else combo = 0;
      last = x; k++;
      if (k >= calls.length) finish(); else draw();
    };
    tick = setInterval(function () {
      var b = document.getElementById("jr-tb"), l = document.getElementById("jr-tl");
      if (!b) { clearInterval(tick); return; }
      b.style.width = (100 * left() / secs) + "%"; l.textContent = mmss(left());
      if (!left()) finish();
    }, 250);
    draw();
  }

  /* ---------- Spot the Wrong Pair: 4 rounds × 3 question → answer pairs, one is wrong ---------- */
  function wrongGame(el, rounds, head, done) {
    var r = 0, score = 0, ans = null, all = [];
    function draw() {
      var R = rounds[r];
      var h = head + '<div class="jr-meta"><span>' + esc(L("ಸುತ್ತು ", "Round ")) + "<b>" + (r + 1) + "</b>/" + rounds.length + "</span><span>" + esc(L("ಸರಿ ", "Correct ")) + "<b>" + score + "</b></span></div>" +
        '<p class="mo-q">' + esc(L("ಈ ಮೂರರಲ್ಲಿ ಒಂದು ಜೋಡಿ ತಪ್ಪಾಗಿದೆ. ಅದನ್ನು ತಟ್ಟಿ.", "One of these three pairs is wrong. Tap it.")) + '</p><div class="jr-pairs">' +
        R.rows.map(function (x, i) {
          var shown = i === R.bad ? x.o[R.wrong] : x.o[x.a], c = ans == null ? "" : i === R.bad ? " bad" : i === ans ? " no" : " ok";
          return '<button type="button" class="jr-pair' + c + '" data-p="' + i + '"' + (ans != null ? " disabled" : "") + "><span>" + esc(x.q) + "</span><b>→ " + esc(shown) + "</b>" +
            (ans != null && i === R.bad ? "<em>" + esc(L("ಸರಿಯಾದ ಉತ್ತರ: ", "Right answer: ") + x.o[x.a]) + "</em>" : "") + "</button>";
        }).join("") + "</div>";
      if (ans != null) h += '<div class="jr-fb ' + (ans === R.bad ? "ok" : "no") + '"><b>' + esc(ans === R.bad ? L("ಸರಿ! ನೀವು ತಪ್ಪು ಜೋಡಿಯನ್ನು ಹಿಡಿದಿರಿ.", "Right! You caught the wrong pair.") : L("ಇದು ಸರಿಯಾದ ಜೋಡಿ. ತಪ್ಪಿದ್ದು ಕೆಂಪು ಗುರುತಿನದು.", "That pair was correct. The wrong one is marked in red.")) + "</b>" + why(R.rows[R.bad]) + "</div>" +
        '<div class="mm-act"><button type="button" class="btn btn-gold" data-nx="1">' + esc(r + 1 < rounds.length ? L("ಮುಂದಿನ ಸುತ್ತು", "Next round") : L("ಫಲಿತಾಂಶ", "See result")) + " →</button></div>";
      el.innerHTML = h;
    }
    el.onclick = function (e) {
      var t = e.target.closest("button"); if (!t || t.disabled) return;
      if (t.dataset.p != null && ans == null) {
        var R = rounds[r]; ans = +t.dataset.p; if (ans === R.bad) score++;
        R.rows.forEach(function (x, i) { x.good = i === R.bad ? ans === R.bad : true; all.push(x); });
        draw();
      } else if (t.dataset.nx) {
        r++; ans = null;
        if (r < rounds.length) { draw(); window.scrollTo(0, root.offsetTop - 70); }
        else el.innerHTML = head + done({ score: score, n: rounds.length, stars: starsBy(score, rounds.length), rev: review(all.filter(function (x, i, a) { return a.indexOf(x) === i; })) });
      }
    };
    draw();
  }

  /* ---------- views ---------- */
  function tabs(cur) {
    var T = [["levels", "🗺️ ಹಂತಗಳ ಪಯಣ", "🗺️ Level Journey", TOTAL + " ಹಂತಗಳು · " + BUILT + " ಲೋಕಗಳು", TOTAL + " levels · " + BUILT + " worlds"], ["pin", "📍 ಪಿನ್ ಡ್ರಾಪ್", "📍 Pin Drop", "ನಕ್ಷೆಯಲ್ಲಿ ಹುಡುಕಿ", "Find it on the map"], ["match", "ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Memory Match", "ತ್ವರಿತ ಆಟ · ಮಿಶ್ರ", "Quick play · mixed"], ["order", "ಕಾಲಾನುಕ್ರಮ", "Chronology", "ತ್ವರಿತ ಆಟ · ಮಿಶ್ರ", "Quick play · mixed"]];
    if (!window.MIND_PIN) T.splice(1, 1);
    return '<div class="mg-tabs" role="tablist">' + T.map(function (t) {
      return '<a href="#' + t[0] + '" role="tab" aria-selected="' + (t[0] === cur) + '"' + (t[0] === cur ? ' class="on"' : "") + "><b>" + esc(L(t[1], t[2])) + "</b><small>" + esc(L(t[3], t[4])) + "</small></a>";
    }).join("") + "</div>";
  }
  function share(txt, url) { return D.shareRow(L("ಸ್ನೇಹಿತರಿಗೆ ಸವಾಲು ಹಾಕಿ:", "Challenge a friend:"), txt, location.origin + "/mind/" + url); }
  function grad(w) { var c = W[w - 1].c.split(","); return "background:linear-gradient(135deg," + c[0] + "," + c[1] + ")"; }

  function rankCard(o) {
    var t = totalStars(o), R = rank(t), sk = o.sk && (o.sk.d === today() || o.sk.d === yesterday()) ? o.sk.n : 0, b = badges(o).length;
    var pct = R.nx ? Math.round(100 * (t - R.r[0]) / (R.nx[0] - R.r[0])) : 100;
    return '<div class="jr-rank"><div class="jr-ring" style="--p:' + pct + '"><span>' + R.r[3] + "</span></div><div><small>" + esc(L("ನಿಮ್ಮ ದರ್ಜೆ", "Your rank")) + "</small><b>" + esc(L(R.r[1], R.r[2])) + "</b>" +
      '<div class="jr-chips"><span>★ ' + t + "</span><span>🔥 " + sk + " " + esc(L(sk === 1 ? "ದಿನದ ಸರಣಿ" : "ದಿನಗಳ ಸರಣಿ", "day streak")) + "</span><span>🏅 " + b + " " + esc(L("ಬ್ಯಾಡ್ಜ್", b === 1 ? "badge" : "badges")) + "</span></div>" +
      "<small>" + (R.nx ? esc(L("ಇನ್ನು " + (R.nx[0] - t) + " ★ ಗಳಿಸಿದರೆ ", (R.nx[0] - t) + " ★ more to reach ")) + "<b>" + esc(L(R.nx[1], R.nx[2])) + "</b>" + esc(L(" ದರ್ಜೆ", "")) : esc(L("ಅತ್ಯುನ್ನತ ದರ್ಜೆ ತಲುಪಿದ್ದೀರಿ!", "You have reached the top rank!"))) + "</small></div></div>";
  }
  function yesterday() { var d = new Date(Date.now() + 5.5 * 36e5 - 864e5); return d.toISOString().slice(0, 10); }

  function hub() {
    var o = store(), nx = nextUp(o), sp = surprise(), html = tabs("levels") + '<div class="jr">' + rankCard(o);
    if (nx) {
      var p = pos(nx);
      html += '<a class="jr-cont" href="#L' + nx + '"><i style="' + grad(p.w) + '">' + TYPE[typeOf(nx)][0] + "</i><span><small>" + esc(L("ಮುಂದುವರಿಸಿ · ಲೋಕ " + p.w + " · ಘಟ್ಟ " + (p.s + 1), "Continue · World " + p.w + " · Stage " + (p.s + 1))) + "</small><b>" +
        esc(L("ಹಂತ ", "Level ")) + nx + " · " + esc(stageName(p.w, p.s)) + '</b></span><em>▶ ' + esc(L("ಆಡಿ", "Play")) + "</em></a>";
    }
    var sP = pos(sp);
    html += '<a class="jr-daily" href="#L' + sp + '"><i>🎲</i><span><b>' + esc(L("ಇಂದಿನ ಅಚ್ಚರಿಯ ಹಂತ", "Today's surprise level")) + (st(o, sp) ? " ✓" : "") + "</b>" +
      esc(L("ಹಂತ " + sp + " · " + W[sP.w - 1].kn + " · ಯಾವುದೇ ಲೋಕದಿಂದ, ಬೀಗವಿಲ್ಲದೆ ತೆರೆದಿದೆ", "Level " + sp + " · " + W[sP.w - 1].en + " · open today, no lock")) + "</span></a>";
    var done = 0; for (var w = 1; w <= BUILT; w++) done += clearedIn(o, w);
    html += '<div class="jr-h"><b>' + esc(L("ಲೋಕಗಳು", "Worlds")) + "</b><small>" + done + " / " + TOTAL + " " + esc(L("ಹಂತಗಳು ಪೂರ್ಣ", "levels cleared")) + '</small></div><div class="jr-worlds">';
    W.forEach(function (m, i) {
      var w = i + 1;
      if (m.soon) { html += '<div class="jr-w soon" style="' + grad(w) + '"><span class="jr-pc">🔒 ' + esc(L("ಶೀಘ್ರದಲ್ಲಿ", "Coming soon")) + '</span><i>' + m.e + "</i><b>" + esc(L(m.kn, m.en)) + "</b><small>" + esc(L("ಲೋಕ ", "World ")) + w + "</small></div>"; return; }
      var c = clearedIn(o, w);
      html += '<a class="jr-w" href="#W' + w + '" style="' + grad(w) + '"><span class="jr-pc">' + c + "/100" + (c === 100 ? " ✓" : "") + "</span><i>" + m.e + "</i><b>" + esc(L(m.kn, m.en)) + "</b><small>" + esc(L(m.sub[0], m.sub[1])) +
        '</small><span class="jr-pb"><i style="width:' + c + '%"></i></span></a>';
    });
    html += '</div><div class="mm-act"><button type="button" class="btn btn-line" data-act="random">🎲 ' + esc(L("ಯಾವುದಾದರೂ ತೆರೆದ ಹಂತ", "Random open level")) + "</button></div>" +
      '<p class="lv-legend jr-legend">' + ["m", "o", "q", "r", "w", "b"].map(function (t) { return TYPE[t][0] + " " + esc(L(TYPE[t][1], TYPE[t][2])); }).join(" · ") + "</p></div>";
    root.innerHTML = html;
  }

  /* world map: stage chips + a winding path of 10 levels, boss at the end */
  var PX = [50, 74, 80, 60, 32, 20, 30, 56, 76, 50];
  function worldView(w, s) {
    var o = store(), m = W[w - 1];
    if (s == null) { var n0 = firstTodo(o, w); s = n0 ? pos(n0).s : 9; }
    var html = tabs("levels") + '<div class="jr">' +
      '<div class="jr-wb" style="' + grad(w) + '"><a href="#levels" class="jr-back">← ' + esc(L("ಎಲ್ಲ ಲೋಕಗಳು", "All worlds")) + "</a><small>" + esc(L("ಲೋಕ ", "World ")) + w + " · " + clearedIn(o, w) + "/100 · ★ " + starsIn(o, w) + "</small><b>" + m.e + " " + esc(L(m.kn, m.en)) + "</b></div>" +
      '<div class="jr-stages" role="tablist">';
    for (var x = 0; x < 10; x++) {
      var open = stageOpen(o, w, x), boss = st(o, num(w, x, 9)) > 0;
      html += open ? '<a href="#W' + w + "-" + (x + 1) + '" class="' + (x === s ? "cur" : boss ? "done" : "") + '" aria-label="' + esc(L("ಘಟ್ಟ ", "Stage ") + (x + 1)) + '">' + (x + 1) + "</a>" : '<span class="lock" aria-label="' + esc(L("ಘಟ್ಟ ", "Stage ") + (x + 1) + " 🔒") + '">' + (x + 1) + "</span>";
    }
    html += '</div><h2 class="jr-st">' + esc(L("ಘಟ್ಟ ", "Stage ") + (s + 1)) + " · " + esc(stageName(w, s)) + "</h2>";
    if (!stageOpen(o, w, s)) {
      html += '<div class="acard jr-locked">🔒 ' + esc(L("ಈ ಘಟ್ಟ ತೆರೆಯಲು ಘಟ್ಟ " + s + " ರ ಬಾಸ್ ಸುತ್ತನ್ನು ಗೆಲ್ಲಿ.", "Win the boss round of Stage " + s + " to open this stage.")) + ' <a href="#W' + w + "-" + s + '">' + esc(L("ಘಟ್ಟ " + s + " ಕ್ಕೆ ಹೋಗಿ", "Go to Stage " + s)) + " →</a></div></div>";
      root.innerHTML = html; return;
    }
    var H = 10 * 92 + 30, cur = -1, pts = [], nodes = "";
    for (var i = 0; i < 10; i++) {
      var n = num(w, s, i), sc = st(o, n), op = levelOpen(o, n), t = typeOf(n), bossLv = i === 9, y = 48 + i * 92;
      if (cur < 0 && op && !sc) cur = i;
      pts.push([PX[i], y]);
      var cls = "jr-n" + (bossLv ? " boss" : "") + (sc ? " done" : op ? "" : " lock") + (cur === i ? " cur" : "");
      var inner = (sc ? '<s>' + starsTxt(sc) + "</s>" : "") + "<i>" + (op || bossLv ? TYPE[bossLv && w > 1 ? "b" : t][0] : "🔒") + (bossLv && w === 1 ? "<u>👑</u>" : "") + "</i><em>" + n + (bossLv ? " · " + esc(L("ಬಾಸ್", "BOSS")) : "") + "</em>";
      nodes += op ? '<a class="' + cls + '" href="#L' + n + '" style="left:' + PX[i] + "%;top:" + y + 'px" aria-label="' + esc(L("ಹಂತ ", "Level ") + n + ": " + L(TYPE[t][1], TYPE[t][2]) + (sc ? ", " + sc + " ★" : "")) + '">' + inner + "</a>" :
        '<span class="' + cls + '" style="left:' + PX[i] + "%;top:" + y + 'px" aria-label="' + esc(L("ಹಂತ ", "Level ") + n + " 🔒") + '">' + inner + "</span>";
      if (cur === i) nodes += '<span class="jr-tip" style="left:' + PX[i] + "%;top:" + (y - 62) + 'px">▶ ' + esc(L(TYPE[bossLv && w > 1 ? "b" : t][1], TYPE[bossLv && w > 1 ? "b" : t][2])) + "</span>";
    }
    function path(upto) {
      var d = "M" + pts[0][0] + " " + pts[0][1];
      for (var j = 1; j <= upto; j++) { var a = pts[j - 1], b = pts[j], my = (a[1] + b[1]) / 2; d += " C" + a[0] + " " + my + " " + b[0] + " " + my + " " + b[0] + " " + b[1]; }
      return d;
    }
    var doneTo = cur < 0 ? 9 : cur;
    html += '<div class="jr-path" style="height:' + H + 'px"><svg viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + path(9) + '" class="bg"/>' + (doneTo > 0 ? '<path d="' + path(doneTo) + '" class="fg"/>' : "") +
      '<path d="' + path(9) + '" class="dash"/></svg>' + nodes + "</div>";
    var bossDone = st(o, num(w, s, 9)) > 0;
    html += '<div class="acard jr-goal">' + (bossDone ? "🏅 " + esc(L("ಈ ಘಟ್ಟದ ಬ್ಯಾಡ್ಜ್ ನಿಮ್ಮದು: ", "You hold this stage's badge: ")) + "<b>" + esc(stageName(w, s)) + "</b>" + (s < 9 ? ' · <a href="#W' + w + "-" + (s + 2) + '">' + esc(L("ಮುಂದಿನ ಘಟ್ಟ", "Next stage")) + " →</a>" : "") :
      "👑 " + esc(L("ಬಾಸ್ ಸುತ್ತು ಗೆದ್ದು ", "Win the boss round to earn the ")) + "<b>" + esc(stageName(w, s)) + "</b> " + esc(L("ಬ್ಯಾಡ್ಜ್ ಪಡೆಯಿರಿ" + (s < 9 ? " ಮತ್ತು ಮುಂದಿನ ಘಟ್ಟ ತೆರೆಯಿರಿ." : "."), "badge" + (s < 9 ? " and open the next stage." : ".")))) + "</div></div>";
    root.innerHTML = html;
    var c = root.querySelector(".jr-n.cur"); if (c && location.hash.indexOf("-") < 0) setTimeout(function () { c.scrollIntoView({ block: "center" }); }, 60);
  }

  function play(n) {
    var o = store(), p = pos(n);
    if (!levelOpen(o, n)) {
      root.innerHTML = tabs("levels") + '<div class="jr"><div class="acard jr-locked">🔒 ' + esc(L("ಹಂತ " + n + " ಇನ್ನೂ ತೆರೆದಿಲ್ಲ. ಹಿಂದಿನ ಹಂತವನ್ನು ಗೆದ್ದು ಮುಂದೆ ಸಾಗಿ.", "Level " + n + " is still locked. Win the level before it to move on.")) +
        ' <a href="#W' + p.w + "-" + (p.s + 1) + '">' + esc(L("ನಕ್ಷೆಗೆ ಹೋಗಿ", "Open the map")) + " →</a></div></div>";
      return;
    }
    var lv = level(n), best = st(o, n), t = lv.t === "o" || lv.t === "m" ? lv.t : lv.t, isBoss = p.i === 9, ty = TYPE[isBoss && p.w > 1 ? "b" : t];
    var head = tabs("levels") + '<div class="lv-head jr-head"><a href="#W' + p.w + "-" + (p.s + 1) + '" class="lv-back">← ' + esc(L("ಘಟ್ಟ ", "Stage ") + (p.s + 1) + " · " + stageName(p.w, p.s)) + "</a><span>" +
      esc(L("ಹಂತ ", "Level ")) + n + " · " + ty[0] + " " + esc(L(ty[1], ty[2])) + (isBoss && p.w === 1 ? " · 👑" : "") + (best ? " · " + starsTxt(best) : "") + "</span><b>" + esc(p.w === 1 ? L(lv.kn, lv.en) : L(W[p.w - 1].kn, W[p.w - 1].en)) + "</b></div>";
    function result(stars, line, extra) {
      var o2 = store(), prev = st(o2, n), rec = stars > prev, wasBadges = badges(o2).length;
      if (rec) o2.L[n] = stars;
      if (t === "m") o2.w = (o2.w || 0) + 1;
      o2.last = n;
      if (stars > 0) { var d = today(); if (!o2.sk || o2.sk.d !== d) o2.sk = { d: d, n: o2.sk && o2.sk.d === yesterday() ? o2.sk.n + 1 : 1 }; }
      save(o2);
      D.track("mind-level", "Mind Gym · level");
      var nx = n < TOTAL && levelOpen(o2, n + 1) ? n + 1 : 0, won = isBoss && stars > 0, newBadge = won && badges(o2).length > wasBadges;
      var h = '<div class="mm-win acard' + (won ? " jr-bosswin" : "") + '">' + (won ? '<div class="jr-badge" style="' + grad(p.w) + '"><span>' + W[p.w - 1].e + "</span></div>" : "") +
        '<div class="mm-stars" aria-label="' + stars + ' stars">' + [0, 1, 2].map(function (i) { return "<span" + (i < stars ? ' class="on"' : "") + ">★</span>"; }).join("") + "</div>" +
        "<h2>" + esc(won ? L("ಬಾಸ್ ಗೆದ್ದಿರಿ! ‘" + stageName(p.w, p.s) + "’ ಬ್ಯಾಡ್ಜ್ ನಿಮ್ಮದು", "Boss beaten! The ‘" + stageName(p.w, p.s) + "’ badge is yours") : stars ? L("ಹಂತ " + n + " ಪೂರ್ಣ!", "Level " + n + " cleared!") : L("ಇನ್ನೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ", "Try once more")) + "</h2>" +
        "<p>" + line + (rec && prev ? ' · <span class="mm-rec">' + esc(L("ಹೊಸ ದಾಖಲೆ!", "New best!")) + "</span>" : "") + "</p>";
      if (won && p.s < 9) h += '<div class="jr-unl">🔓 ' + esc(L("ಘಟ್ಟ " + (p.s + 2) + " ತೆರೆಯಿತು: ", "Stage " + (p.s + 2) + " is open: ")) + "<b>" + esc(stageName(p.w, p.s + 1)) + "</b></div>";
      if (won && p.s === 9) h += '<div class="jr-unl">🎉 ' + esc(L("ಈ ಲೋಕದ ಎಲ್ಲ 10 ಘಟ್ಟಗಳನ್ನು ದಾಟಿದ್ದೀರಿ!", "You have crossed all 10 stages of this world!")) + "</div>";
      if (won || newBadge) {
        var T = totalStars(o2), R = rank(T);
        h += '<div class="jr-rp"><small>' + esc(L("ದರ್ಜೆ: ", "Rank: ")) + "<b>" + R.r[3] + " " + esc(L(R.r[1], R.r[2])) + "</b>" + (R.nx ? " → " + esc(L(R.nx[1], R.nx[2])) : "") + '</small><span class="mini lv-bar"><i style="width:' + (R.nx ? Math.round(100 * (T - R.r[0]) / (R.nx[0] - R.r[0])) : 100) + '%"></i></span></div>';
      }
      if (!stars) h += '<p class="jr-hint">' + esc(L("ಮುಂದಿನ ಹಂತ ತೆರೆಯಲು ಕನಿಷ್ಠ 1 ★ ಬೇಕು. ಕೆಳಗಿನ ಉತ್ತರಗಳನ್ನು ಓದಿ, ಮತ್ತೆ ಆಡಿ.", "You need at least 1 ★ to open the next level. Read the answers below and play again.")) + "</p>";
      h += (extra || "") + '<div class="mm-act">' + (nx && stars ? '<a class="btn btn-gold" href="#L' + nx + '">' + esc(L("ಮುಂದಿನ ಹಂತ", "Next level")) + " " + nx + " →</a>" : "") +
        '<button type="button" class="btn ' + (stars ? "btn-line" : "btn-gold") + '" data-act="again">' + esc(L("ಮತ್ತೆ ಆಡಿ", "Replay")) + '</button><a class="btn btn-line" href="#W' + p.w + "-" + (p.s + 1) + '">🗺️ ' + esc(L("ನಕ್ಷೆ", "Map")) + "</a></div>" +
        (stars ? share("🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್: ಹಂತ ", "Daksha Mind Gym: Level ") + n + " " + "★".repeat(stars) + (won ? " 👑" : "") + "\n" + L("ನೀವು " + TOTAL + " ಹಂತ ಮುಗಿಸಬಲ್ಲಿರಾ?", "Can you clear all " + TOTAL + " levels?"), "#L" + n) : "") + "</div>";
      return h;
    }
    if (t === "m") matchGame(root, shuffle(lv.pairs.slice()), head, function (r) {
      return result(r.stars, "<b>" + r.moves + "</b> " + esc(L("ಚಲನೆ", "moves")) + " · <b>" + mmss(r.secs) + "</b>", learned(lv.pairs));
    }, p.w > 1 ? "qa" : "");
    else if (t === "o") orderGame(root, shuffle(lv.ev.slice()), head, function (r) {
      return result(r.stars, "<b>" + r.score + "/" + lv.ev.length + "</b> " + esc(L("ಸರಿಯಾದ ಸ್ಥಾನದಲ್ಲಿ", "in the right place")), r.key);
    });
    else if (t === "q") pickGame(root, lv.items, head, function (r) { return result(r.stars, "<b>" + r.score + "/" + r.n + "</b> " + esc(L("ಸರಿ ಉತ್ತರ", "correct")), r.rev); });
    else if (t === "w") wrongGame(root, lv.rounds, head, function (r) { return result(r.stars, "<b>" + r.score + "/" + r.n + "</b> " + esc(L("ತಪ್ಪು ಜೋಡಿ ಹಿಡಿದಿರಿ", "wrong pairs caught")), r.rev); });
    else fireGame(root, lv.calls, t === "b" ? 120 : 80, head, function (r) {
      return result(r.stars, "<b>" + r.score + "/" + r.n + "</b> " + esc(L("ಸರಿ", "correct")) + " · " + r.pts + " " + esc(L("ಅಂಕ", "points")) + (r.best > 2 ? " · 🔥 " + r.best : "") + (r.timeUp ? " · ⏱ " + esc(L("ಸಮಯ ಮುಗಿಯಿತು", "time up")) : ""), r.rev);
    });
  }

  /* quick play: 6 random pairs / 5 random events from world 1 (no repeated text or year) */
  function quick(kind) {
    var head = tabs(kind), seen = {};
    if (kind === "match") {
      var pool = []; LV.MATCH.forEach(function (m) { m[4].forEach(function (p) { pool.push({ a: p[0], b: p[1], ta: m[2], tb: m[3], sub: L(m[0], m[1]) }); }); });
      var pick = shuffle(pool).filter(function (p) { if (seen[p.a] || seen[p.b]) return false; seen[p.a] = seen[p.b] = 1; return true; }).slice(0, 6);
      matchGame(root, pick, head, function (r) {
        var o = store(); o.w = (o.w || 0) + 1; save(o); D.track("mind-win", "Mind Gym · Memory Match");
        return '<div class="mm-win acard"><div class="mm-stars">' + [0, 1, 2].map(function (i) { return "<span" + (i < r.stars ? ' class="on"' : "") + ">★</span>"; }).join("") + "</div><h2>" +
          esc(L("ಅಭಿನಂದನೆಗಳು!", "Well done!")) + "</h2><p><b>" + r.moves + "</b> " + esc(L("ಚಲನೆ", "moves")) + " · <b>" + mmss(r.secs) + "</b></p>" + learned(pick) +
          '<div class="mm-act"><button type="button" class="btn btn-gold" data-act="again">' + esc(L("ಮತ್ತೆ ಆಡಿ", "Play again")) + '</button><a class="btn btn-line" href="#levels">' + esc(L("ಹಂತಗಳ ಪಯಣ", "Level Journey")) + " →</a></div>" +
          share("🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್ · ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Daksha Mind Gym · Memory Match") + ": " + r.moves + " " + L("ಚಲನೆ", "moves") + " " + "★".repeat(r.stars), "#match") + "</div>";
      });
    } else {
      var ev = []; LV.ORDER.forEach(function (o) { o[2].forEach(function (e) { ev.push({ e: e[0], y: e[1], s: e[2], sub: L(o[0], o[1]) }); }); });
      var five = shuffle(ev).filter(function (e) { if (seen[e.s] || seen[e.e]) return false; seen[e.s] = seen[e.e] = 1; return true; }).slice(0, 5);
      orderGame(root, five, head, function (r) {
        D.track("mind-order", "Mind Gym · Chronology Sort");
        var msg = r.score === 5 ? L("ಅದ್ಭುತ! ಪೂರ್ಣ ಸರಿಯಾದ ಕ್ರಮ.", "Perfect! Every event in place.") : r.score >= 3 ? L("ಚೆನ್ನಾಗಿದೆ! ಕೆಂಪು ಗುರುತಿನ ವರ್ಷಗಳನ್ನು ಗಮನಿಸಿ.", "Good! Note the years marked in red.") : L("ವರ್ಷಗಳನ್ನು ಓದಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "Read the years and try again.");
        return '<div class="mo-res acard"><b class="mo-sc">' + r.score + "/5</b><p>" + esc(msg) + "</p>" + r.key +
          '<div class="mm-act"><button type="button" class="btn btn-gold" data-act="again">' + esc(L("ಮುಂದಿನ ಸುತ್ತು", "Next round")) + ' →</button><a class="btn btn-line" href="#levels">' + esc(L("ಹಂತಗಳ ಪಯಣ", "Level Journey")) + " →</a></div>" +
          share("🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್ · ಕಾಲಾನುಕ್ರಮ", "Daksha Mind Gym · Chronology Sort") + ": " + r.score + "/5", "#order") + "</div>";
      });
    }
  }

  /* router + shared buttons */
  function route() {
    var h = location.hash.replace("#", ""), m = h.match(/^L(\d+)$/), wm = h.match(/^W(\d+)(?:-(\d+))?$/), pn = h.match(/^P(\d+)$/), PIN = window.MIND_PIN;
    if (m && +m[1] >= 1 && +m[1] <= TOTAL) { var n = +m[1]; loadWorld(pos(n).w, function () { play(n); }); }
    else if (wm && +wm[1] >= 1 && +wm[1] <= BUILT) { var w = +wm[1], s = wm[2] ? Math.min(10, Math.max(1, +wm[2])) - 1 : null; loadWorld(w, function () { worldView(w, s); }); }
    else if (PIN && h === "pin") PIN.hub(root);
    else if (PIN && (h === "pinmix" || h === "pinnews")) PIN.play(root, h);
    else if (PIN && (/^lyr-(ka|in|w)-[a-z]+$/.test(h) || /^bk-(ah|md|mo|kh|at|ca)-[a-z0-9_]+$/.test(h))) PIN.layer(root, h);   /* bk-: a book history map from Map Pro */
    else if (PIN && pn && +pn[1] >= 1 && +pn[1] <= PIN.count) PIN.play(root, +pn[1]);
    else if (h === "match" || h === "order") quick(h);
    else hub();
    if (!(wm && !wm[2])) window.scrollTo(0, 0);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-act]"); if (!t || !root.contains(t)) return;
    if (t.dataset.act === "again") route();
    else if (t.dataset.act === "random") { var n = randomLevel(store()); if (location.hash === "#L" + n) route(); else location.hash = "L" + n; }
  });
  window.MIND_API = { L: L, tabs: tabs, store: store, save: save, share: share, starsTxt: starsTxt, total: TOTAL, worlds: BUILT };
  window.addEventListener("hashchange", route);
  route();
})();
