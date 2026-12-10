/* Mind Gym (/mind/): 100 levels + quick play. Data: assets/js/mind-levels.js (window.MIND_LEVELS).
   Level n: odd n = Memory Match (flip cards, find the 6 pairs), even n = Chronology Sort (tap 5 events earliest → latest).
   Routes: #levels (default) · #L<n> play level n · #match / #order quick play (random facts from all levels).
   Device data (synced via LEARN.KEYS): daksha-mind = { L: { n: best stars 0–3 }, w: Memory Match wins, ... } */
(function () {
  var D = window.D, esc = D.esc, APP = D.APP, LV = window.MIND_LEVELS || { MATCH: [], ORDER: [] };
  function L(kn, en) { return APP ? en : kn; }
  var KEY = "daksha-mind", NP = Math.min(LV.MATCH.length, LV.ORDER.length), TOTAL = NP * 2;
  var root = document.getElementById("mg");

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function mmss(s) { return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function store() { var o = D.get(KEY); o.L = o.L || {}; return o; }
  function save(o) { D.put(KEY, o); try { if (window.ACCT && ACCT.sync) ACCT.sync(); } catch (e) {} }
  function starsTxt(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }
  function level(n) {
    if (n % 2) { var m = LV.MATCH[(n - 1) / 2]; return { t: "m", kn: m[0], en: m[1], pairs: m[4].map(function (p) { return { a: p[0], b: p[1], ta: m[2], tb: m[3] }; }) }; }
    var o = LV.ORDER[n / 2 - 1]; return { t: "o", kn: o[0], en: o[1], ev: o[2].map(function (e) { return { e: e[0], y: e[1], s: e[2] }; }) };
  }
  function cleared(o) { return Object.keys(o.L).filter(function (k) { return o.L[k] > 0 && +k <= TOTAL; }); }
  function nextOpen(o, from) { for (var i = 0; i < TOTAL; i++) { var n = ((from || 0) + i) % TOTAL + 1; if (!(o.L[n] > 0)) return n; } return 0; }
  function randomLevel(o) {
    var open = []; for (var n = 1; n <= TOTAL; n++) if (!(o.L[n] > 0)) open.push(n);
    var pool = open.length ? open : Array.apply(null, Array(TOTAL)).map(function (x, i) { return i + 1; });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  var TYPE = { m: ["🧩", "ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Memory Match"], o: ["⏳", "ಕಾಲಾನುಕ್ರಮ", "Chronology Sort"] };

  /* ---------- Memory Match engine ---------- */
  function matchGame(el, pairs, head, done) {
    var cards = [], open = [], lock = false, moves = 0, found = 0, t0 = 0, tick = null, N = pairs.length;
    pairs.forEach(function (p, i) { cards.push({ i: i, s: "a", tx: p.a, tag: p.ta }); cards.push({ i: i, s: "b", tx: p.b, tag: p.tb }); });
    shuffle(cards);
    el.innerHTML = head + '<div class="mm-bar"><span><b id="mm-mv">0</b> ' + esc(L("ಚಲನೆ", "moves")) + '</span><span><b id="mm-pf">0</b>/' + N + " " + esc(L("ಜೋಡಿ", "pairs")) +
      '</span><span>⏱ <b id="mm-tm">0:00</b></span><button type="button" class="btn btn-line btn-sm" data-act="again">' + esc(L("ಮರುಆರಂಭ", "Restart")) + "</button></div>" +
      '<div class="mm-grid">' + cards.map(function (c, k) {
        return '<button type="button" class="mm-c" data-k="' + k + '" aria-label="' + esc(L("ಕಾರ್ಡ್ ", "Card ") + (k + 1)) + '"><span class="mm-in">' +
          '<span class="mm-b" aria-hidden="true"><img src="/assets/img/app/icon-192.png" alt="" width="34" height="34"></span>' +
          '<span class="mm-f ' + c.s + '"><i>' + esc(c.tag) + "</i><b>" + esc(c.tx) + "</b></span></span></button>";
      }).join("") + "</div>" +
      '<p class="mm-hint">' + esc(L("ಎರಡು ಕಾರ್ಡ್ ತಿರುಗಿಸಿ. ಹೊಂದುವ ಜೋಡಿ ತೆರೆದೇ ಇರುತ್ತದೆ. ಕಡಿಮೆ ಚಲನೆಯಲ್ಲಿ ಎಲ್ಲ ಜೋಡಿ ಹುಡುಕಿ!", "Flip two cards. A matching pair stays open. Find all pairs in as few moves as you can!")) + "</p>";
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

  /* ---------- views ---------- */
  function tabs(cur) {
    var T = [["levels", "100 ಹಂತಗಳು", "100 Levels", "ಹಂತ ಹಂತವಾಗಿ ಆಡಿ", "Play level by level"], ["pin", "📍 ಪಿನ್ ಡ್ರಾಪ್", "📍 Pin Drop", "ನಕ್ಷೆಯಲ್ಲಿ ಹುಡುಕಿ · ಹೊಸದು", "Find it on the map · new"], ["match", "ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Memory Match", "ತ್ವರಿತ ಆಟ · ಮಿಶ್ರ", "Quick play · mixed"], ["order", "ಕಾಲಾನುಕ್ರಮ", "Chronology", "ತ್ವರಿತ ಆಟ · ಮಿಶ್ರ", "Quick play · mixed"]];
    if (!window.MIND_PIN) T.splice(1, 1);
    return '<div class="mg-tabs" role="tablist">' + T.map(function (t) {
      return '<a href="#' + t[0] + '" role="tab" aria-selected="' + (t[0] === cur) + '"' + (t[0] === cur ? ' class="on"' : "") + "><b>" + esc(L(t[1], t[2])) + "</b><small>" + esc(L(t[3], t[4])) + "</small></a>";
    }).join("") + "</div>";
  }
  function share(txt, url) { return D.shareRow(L("ಸ್ನೇಹಿತರಿಗೆ ಸವಾಲು ಹಾಕಿ:", "Challenge a friend:"), txt, location.origin + "/mind/" + url); }

  function hub() {
    var o = store(), done = cleared(o), stars = 0, nx = nextOpen(o, 0), html = tabs("levels");
    Object.keys(o.L).forEach(function (k) { if (+k <= TOTAL) stars += o.L[k] || 0; });
    html += '<div class="lv-top acard"><div class="lv-st"><div><b>' + done.length + "</b>/" + TOTAL + "<small>" + esc(L("ಹಂತಗಳು ಪೂರ್ಣ", "levels cleared")) + "</small></div>" +
      "<div><b>★ " + stars + "</b>/" + TOTAL * 3 + "<small>" + esc(L("ನಕ್ಷತ್ರಗಳು", "stars")) + '</small></div></div><div class="mini lv-bar"><i style="width:' + Math.round(100 * done.length / TOTAL) + '%"></i></div>' +
      '<div class="mm-act">' + (nx ? '<a class="btn btn-gold" href="#L' + nx + '">▶ ' + esc(L("ಮುಂದುವರಿಸಿ: ಹಂತ ", "Continue: Level ")) + nx + "</a>" : '<span class="mm-rec">' + esc(L("ಎಲ್ಲ 100 ಹಂತಗಳು ಪೂರ್ಣ! 🎉", "All 100 levels cleared! 🎉")) + "</span>") +
      '<button type="button" class="btn btn-line" data-act="random">🎲 ' + esc(L("ಯಾವುದಾದರೂ ಹಂತ", "Random level")) + "</button></div>" +
      '<p class="lv-legend">🧩 ' + esc(L("ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Memory Match")) + " · ⏳ " + esc(L("ಕಾಲಾನುಕ್ರಮ", "Chronology Sort")) + " · " + esc(L("ಪ್ರತಿ ಹಂತಕ್ಕೂ ಹೊಸ ಸಂಗತಿಗಳು", "new facts in every level")) + "</p></div>" +
      '<div class="lv-grid">';
    for (var n = 1; n <= TOTAL; n++) {
      var lv = level(n), s = o.L[n] || 0;
      html += '<a class="lv' + (s > 0 ? " done" : "") + (n === nx ? " next" : "") + '" href="#L' + n + '" aria-label="' + esc(L("ಹಂತ ", "Level ") + n + ": " + L(lv.kn, lv.en) + (s ? ", " + s + " ★" : "")) + '">' +
        "<i>" + TYPE[lv.t][0] + "</i><b>" + n + "</b><small>" + (s > 0 ? starsTxt(s) : "&nbsp;") + "</small></a>";
    }
    root.innerHTML = html + "</div>";
  }

  function play(n) {
    var lv = level(n), o = store(), best = o.L[n] || 0;
    var head = tabs("levels") + '<div class="lv-head"><a href="#levels" class="lv-back">← ' + esc(L("ಎಲ್ಲ ಹಂತಗಳು", "All levels")) + "</a><span>" + esc(L("ಹಂತ ", "Level ")) + n + " / " + TOTAL + " · " + TYPE[lv.t][0] + " " + esc(L(TYPE[lv.t][1], TYPE[lv.t][2])) +
      (best ? " · " + starsTxt(best) : "") + "</span><b>" + esc(L(lv.kn, lv.en)) + "</b></div>";
    function result(st, line, extra) {
      var o2 = store(), prev = o2.L[n] || 0, rec = st > prev;
      if (rec) o2.L[n] = st;
      if (lv.t === "m") o2.w = (o2.w || 0) + 1;
      save(o2);
      D.track("mind-level", "Mind Gym · level");
      var nx = n < TOTAL ? n + 1 : 0;
      return '<div class="mm-win acard"><div class="mm-stars" aria-label="' + st + ' stars">' + [0, 1, 2].map(function (i) { return "<span" + (i < st ? ' class="on"' : "") + ">★</span>"; }).join("") + "</div>" +
        "<h2>" + esc(st ? L("ಹಂತ " + n + " ಪೂರ್ಣ!", "Level " + n + " cleared!") : L("ಇನ್ನೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ", "Try once more")) + "</h2><p>" + line + (rec && prev ? ' · <span class="mm-rec">' + esc(L("ಹೊಸ ದಾಖಲೆ!", "New best!")) + "</span>" : "") + "</p>" + (extra || "") +
        '<div class="mm-act">' + (nx ? '<a class="btn btn-gold" href="#L' + nx + '">' + esc(L("ಮುಂದಿನ ಹಂತ", "Next level")) + " " + nx + " →</a>" : "") +
        '<button type="button" class="btn btn-line" data-act="again">' + esc(L("ಮತ್ತೆ ಆಡಿ", "Replay")) + '</button><button type="button" class="btn btn-line" data-act="random">🎲 ' + esc(L("ಯಾವುದಾದರೂ ಹಂತ", "Random level")) + "</button></div>" +
        (st ? share("🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್: ಹಂತ ", "Daksha Mind Gym: Level ") + n + " " + "★".repeat(st) + "\n" + L("ನೀವು 100 ಹಂತ ಮುಗಿಸಬಲ್ಲಿರಾ?", "Can you clear all 100 levels?"), "#L" + n) : "") + "</div>";
    }
    if (lv.t === "m") matchGame(root, shuffle(lv.pairs.slice()), head, function (r) {
      return result(r.stars, "<b>" + r.moves + "</b> " + esc(L("ಚಲನೆ", "moves")) + " · <b>" + mmss(r.secs) + "</b>", learned(lv.pairs));
    });
    else orderGame(root, shuffle(lv.ev.slice()), head, function (r) {
      return result(r.stars, "<b>" + r.score + "/" + lv.ev.length + "</b> " + esc(L("ಸರಿಯಾದ ಸ್ಥಾನದಲ್ಲಿ", "in the right place")), r.key);
    });
  }

  /* quick play: 6 random pairs / 5 random events from all levels (no repeated text or year) */
  function quick(kind) {
    var head = tabs(kind), seen = {};
    if (kind === "match") {
      var pool = []; LV.MATCH.forEach(function (m) { m[4].forEach(function (p) { pool.push({ a: p[0], b: p[1], ta: m[2], tb: m[3], sub: L(m[0], m[1]) }); }); });
      var pick = shuffle(pool).filter(function (p) { if (seen[p.a] || seen[p.b]) return false; seen[p.a] = seen[p.b] = 1; return true; }).slice(0, 6);
      matchGame(root, pick, head, function (r) {
        var o = store(); o.w = (o.w || 0) + 1; save(o); D.track("mind-win", "Mind Gym · Memory Match");
        return '<div class="mm-win acard"><div class="mm-stars">' + [0, 1, 2].map(function (i) { return "<span" + (i < r.stars ? ' class="on"' : "") + ">★</span>"; }).join("") + "</div><h2>" +
          esc(L("ಅಭಿನಂದನೆಗಳು!", "Well done!")) + "</h2><p><b>" + r.moves + "</b> " + esc(L("ಚಲನೆ", "moves")) + " · <b>" + mmss(r.secs) + "</b></p>" + learned(pick) +
          '<div class="mm-act"><button type="button" class="btn btn-gold" data-act="again">' + esc(L("ಮತ್ತೆ ಆಡಿ", "Play again")) + '</button><a class="btn btn-line" href="#levels">' + esc(L("100 ಹಂತಗಳು", "100 Levels")) + " →</a></div>" +
          share("🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್ · ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Daksha Mind Gym · Memory Match") + ": " + r.moves + " " + L("ಚಲನೆ", "moves") + " " + "★".repeat(r.stars), "#match") + "</div>";
      });
    } else {
      var ev = []; LV.ORDER.forEach(function (o) { o[2].forEach(function (e) { ev.push({ e: e[0], y: e[1], s: e[2], sub: L(o[0], o[1]) }); }); });
      var five = shuffle(ev).filter(function (e) { if (seen[e.s] || seen[e.e]) return false; seen[e.s] = seen[e.e] = 1; return true; }).slice(0, 5);
      orderGame(root, five, head, function (r) {
        D.track("mind-order", "Mind Gym · Chronology Sort");
        var msg = r.score === 5 ? L("ಅದ್ಭುತ! ಪೂರ್ಣ ಸರಿಯಾದ ಕ್ರಮ.", "Perfect! Every event in place.") : r.score >= 3 ? L("ಚೆನ್ನಾಗಿದೆ! ಕೆಂಪು ಗುರುತಿನ ವರ್ಷಗಳನ್ನು ಗಮನಿಸಿ.", "Good! Note the years marked in red.") : L("ವರ್ಷಗಳನ್ನು ಓದಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "Read the years and try again.");
        return '<div class="mo-res acard"><b class="mo-sc">' + r.score + "/5</b><p>" + esc(msg) + "</p>" + r.key +
          '<div class="mm-act"><button type="button" class="btn btn-gold" data-act="again">' + esc(L("ಮುಂದಿನ ಸುತ್ತು", "Next round")) + ' →</button><a class="btn btn-line" href="#levels">' + esc(L("100 ಹಂತಗಳು", "100 Levels")) + " →</a></div>" +
          share("🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್ · ಕಾಲಾನುಕ್ರಮ", "Daksha Mind Gym · Chronology Sort") + ": " + r.score + "/5", "#order") + "</div>";
      });
    }
  }

  /* router + shared buttons */
  function route() {
    var h = location.hash.replace("#", ""), m = h.match(/^L(\d+)$/), pn = h.match(/^P(\d+)$/), PIN = window.MIND_PIN;
    if (m && +m[1] >= 1 && +m[1] <= TOTAL) play(+m[1]);
    else if (PIN && h === "pin") PIN.hub(root);
    else if (PIN && (h === "pinmix" || h === "pinnews")) PIN.play(root, h);
    else if (PIN && /^lyr-(ka|in|w)-[a-z]+$/.test(h)) PIN.layer(root, h);
    else if (PIN && pn && +pn[1] >= 1 && +pn[1] <= PIN.count) PIN.play(root, +pn[1]);
    else if (h === "match" || h === "order") quick(h);
    else hub();
    window.scrollTo(0, 0);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-act]"); if (!t || !root.contains(t)) return;
    if (t.dataset.act === "again") route();
    else if (t.dataset.act === "random") { var n = randomLevel(store()); if (location.hash === "#L" + n) route(); else location.hash = "L" + n; }
  });
  window.MIND_API = { L: L, tabs: tabs, store: store, save: save, share: share, starsTxt: starsTxt };
  window.addEventListener("hashchange", route);
  route();
})();
