/* My Day Plan (/plan/): a student's own daily timeline of Daksha books, tests, maps, Mind Gym and their own tasks,
   with habits, a streak, a study calendar, a weekly report, goals and ready-made routines.
   Device data (synced with Google sign-in through LEARN.KEYS): daksha-plan =
     d:   { "YYYY-MM-DD": { i: { id: item }, h: { habit: {v, at} }, hr: {v, at}, md: {v, at}, s: 1 } }
          item = { id, t "HH:MM", m minutes, k book|sub|test|map|mind|own, n, ne, u url, h hist id | mind 1, nt note, c colour, d done-at, au, sc, rp, at, x deleted }
     rep: { id: { id, w d|6|w, dow, from, it: item, nx book slug, at, x } }   repeating items, copied into each new day when it is opened
     my:  { id: { k, n, at, x } }   names the student typed (own books, subjects, tasks)
     hb:  { id: { n, e, at, x } }   own habits (x on a default habit hides it)
     g:   { id: { t, ty ch|ts|hr|dy, s, n, by, c, v, at, x } }   goals
     set: { q, h, ex, ed, at }      daily targets and the main exam
   Every record carries "at", so account.js merge keeps the newer copy when two devices change it.
   Tests tick themselves from daksha-hist (quiz.js), Mind Gym from daksha-mind.sk (a level with stars today). */
(function () {
  var root = document.getElementById("pl"); if (!root) return;
  var UI = window.DUI || { L: function (k) { return k; } }, L = UI.L, EN = !!UI.en, LN = window.LEARN, D = window.D || {};
  var KEY = "daksha-plan", TAG = ((document.currentScript && document.currentScript.src) || "").split("?v=")[1] || "";
  var get = LN.get, put = LN.put, today = LN.today, addDays = LN.addDays;
  var P, CAT = null, view = "day", day = today(), toastT;

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function dateOf(ts) { try { return new Date(ts).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); } catch (e) { return new Date(ts + 5.5 * 3600e3).toISOString().slice(0, 10); } }
  function nowHM() { try { return new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }); } catch (e) { return "12:00"; } }
  function dObj(s) { var p = s.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 6)); }
  function dow(s) { return dObj(s).getUTCDay(); }
  function fmt(s, o) { try { return dObj(s).toLocaleDateString(EN ? "en-IN" : "kn-IN", Object.assign({ timeZone: "UTC" }, o)); } catch (e) { return s; } }
  function hm(m) { var h = Math.floor(m / 60), r = m % 60; return EN ? (h ? h + " h" : "") + (r ? (h ? " " : "") + r + " min" : "") || "0 min" : (h ? h + " ಗಂ" : "") + (r ? (h ? " " : "") + r + " ನಿ" : "") || "0 ನಿ"; }
  function name(it) { return EN && it.ne ? it.ne : it.n; }
  function alive(o) { var r = []; Object.keys(o || {}).forEach(function (k) { if (o[k] && !o[k].x) r.push(o[k]); }); return r; }
  var SVG = {
    book: '<path d="M12 6.5C9.5 4.8 6.5 4.6 3.5 5.3v13c3-.7 6-.5 8.5 1.2 2.5-1.7 5.5-1.9 8.5-1.2v-13c-3-.7-6-.5-8.5 1.2z"/><path d="M12 6.5v13"/>',
    test: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M8.5 12.5l2.2 2.2 4.8-4.9"/>',
    map: '<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
    sub: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    mind: '<path d="M9.5 4.5A2.8 2.8 0 0 0 6.7 7.3 3.2 3.2 0 0 0 4.5 12a3.2 3.2 0 0 0 2 4.5 3 3 0 0 0 5.5 1.3V6.8a2.5 2.5 0 0 0-2.5-2.3z"/><path d="M14.5 4.5a2.8 2.8 0 0 1 2.8 2.8 3.2 3.2 0 0 1 2.2 4.7 3.2 3.2 0 0 1-2 4.5 3 3 0 0 1-5.5 1.3"/>',
    own: '<path d="M12 20h8"/><path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    next: '<path d="m9.5 6 6 6-6 6"/>'
  };
  function ic(n) { return '<svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SVG[n] || "") + "</svg>"; }
  var K = {
    book: [L("ಪುಸ್ತಕ", "Book"), "book"], sub: [L("ವಿಷಯ", "Subject"), "sub"], test: [L("ಟೆಸ್ಟ್", "Test"), "test"],
    map: [L("ನಕ್ಷೆ", "Map"), "map"], mind: ["Mind Gym", "mind"], own: [L("ನನ್ನ ಕೆಲಸ", "My task"), "own"]
  };
  var COLS = ["book", "test", "map", "sub", "mind", "own"];
  function toast(m) {
    var t = document.querySelector(".pl-toast"); if (!t) { t = document.createElement("div"); t.className = "pl-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2800);
  }

  /* anonymous totals in GoatCounter, also for students who are not signed in. Only the event name is sent, never what
     was planned. Each event counts once per device per day, so a day's number is roughly "students that day":
     plan-add = added a task, plan-done = finished a task, plan-habit = ticked a habit or set study hours,
     plan-track = any of the last two. The note of what was counted today stays on the device (not synced). */
  var EVK = "daksha-plan-ev";
  function ev(n) {
    if (!D.track) return;
    var t = today(), o = {}; try { o = JSON.parse(localStorage.getItem(EVK)) || {}; } catch (e) {}
    if (o.d !== t) o = { d: t }; if (o[n]) return;
    o[n] = 1; try { localStorage.setItem(EVK, JSON.stringify(o)); } catch (e) {}
    D.track(n, { "plan-add": "My Day Plan: task added", "plan-done": "My Day Plan: task finished", "plan-habit": "My Day Plan: habit or study hours", "plan-track": "My Day Plan: tracked today" }[n]);
  }
  function evTrack(n) { ev(n); ev("plan-track"); }

  /* ---------- data ---------- */
  function load() {
    P = get(KEY); ["d", "rep", "my", "hb", "g"].forEach(function (k) { if (!P[k] || typeof P[k] !== "object") P[k] = {}; });
    if (!P.set || typeof P.set !== "object") P.set = {};
  }
  function save() {
    var cut = addDays(today(), -150); Object.keys(P.d).forEach(function (k) { if (k < cut) delete P.d[k]; });
    put(KEY, P); try { if (window.ACCT && ACCT.sync) ACCT.sync(); } catch (e) {}
  }
  function dayOf(s) { var o = P.d[s] || (P.d[s] = {}); if (!o.i) o.i = {}; if (!o.h) o.h = {}; return o; }
  function items(s) { var o = P.d[s]; return o ? alive(o.i).sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : a.at - b.at; }) : []; }
  function tq() { return +(P.set.q) || 50; } function th() { return +(P.set.h) || 6; }

  var HIST = null, MIND = null;
  function hist() { if (!HIST) { HIST = {}; (get("daksha-hist").list || []).forEach(function (x) { var k = dateOf(x.at); (HIST[k] || (HIST[k] = [])).push(x); }); } return HIST; }
  function qOn(s) { var r = 0, n = 0; (hist()[s] || []).forEach(function (x) { n += (x.r || 0) + (x.w || 0); r += x.r || 0; }); return { n: n, r: r, t: (hist()[s] || []).length }; }
  function mindDay() { if (MIND == null) { var m = get("daksha-mind"); MIND = m && m.sk && m.sk.d || ""; } return MIND; }

  /* next chapter of a book: the first one whose test is not taken (books without tests: not opened) */
  function nextCh(slug) {
    var b = bookOf(slug); if (!b || !b.ch.length) return null;
    var best = get("daksha-best"), read = get("daksha-read");
    for (var i = 0; i < b.ch.length; i++) { var c = b.ch[i]; if (c[5] ? best["ch-" + c[5]] == null : !read[c[4]]) return c; }
    return null;
  }
  function bookOf(slug) { if (!CAT) return null; for (var i = 0; i < CAT.books.length; i++) if (CAT.books[i].s === slug) return CAT.books[i]; return null; }
  function readUrl(f) { try { return (D.readerUrl && D.readerUrl(f)) || f; } catch (e) { return f; } }
  function short(s) { return String(s || "").replace(/\s*\((Full Book|ಪೂರ್ಣ ಪುಸ್ತಕ)\)\s*$/i, "").replace(/\s+[–-]\s+.*$/, ""); }
  function chItem(b, c) { return { k: "book", n: c[1], ne: c[2], u: readUrl(c[3]), rd: c[4], bs: b.s, cn: c[0] }; }
  /* the grey line under an item, worked out in the current language */
  function subOf(it) {
    var p = [], b = it.bs ? bookOf(it.bs) : null;
    if (b) p.push(short(L(b.t, b.te)) + (it.k === "book" && it.cn ? " · " + L("ಅಧ್ಯಾಯ ", "Chapter ") + it.cn : ""));
    if (it.qn) p.push(it.qn + L(" ಪ್ರಶ್ನೆ", " questions"));
    return p.join(" · ");
  }
  function testOfCh(b, c) {
    if (!c[5]) return null;
    var t = null; (CAT.tests || []).forEach(function (x) { if (x[0] === "ch-" + c[5]) t = x; });
    return t ? { k: "test", n: "ಅಧ್ಯಾಯ " + c[0] + " ಟೆಸ್ಟ್: " + t[1], ne: "Chapter " + c[0] + " test: " + t[2], u: t[4], h: t[0], bs: b.s, cn: c[0], qn: t[3] } : null;
  }
  /* future days: a "next chapter" item follows the student's progress until that day comes */
  function refresh(s) {
    if (s <= today() || !CAT) return false;
    var ch = false;
    items(s).forEach(function (it) {
      if (!it.dx || it.d) return;
      var b = bookOf(it.dx), c = nextCh(it.dx); if (!b || !c) return;
      var x = it.dt === "test" ? testOfCh(b, c) : chItem(b, c); if (!x || x.u === it.u) return;
      Object.keys(x).forEach(function (k) { it[k] = x[k]; }); it.at = Date.now(); ch = true;
    });
    return ch;
  }

  /* repeating items: copy into a day the first time today or a later day is opened */
  function seed(s) {
    if (s < today() || !CAT) return false;                     /* needs the catalog for "next chapter" items */
    var o = dayOf(s); if (o.s) return false;
    alive(P.rep).forEach(function (r) {
      if (r.from > s) return;
      var w = dow(s); if (r.w === "6" && w === 0) return; if (r.w === "w" && w !== r.dow) return;
      var id = r.id + "@" + s; if (o.i[id]) return;
      var it = JSON.parse(JSON.stringify(r.it));
      if (r.nx) {
        var b = bookOf(r.nx), c = nextCh(r.nx); if (!b || !c) return;
        var x = r.nt === "test" ? testOfCh(b, c) : chItem(b, c); if (!x) return;
        Object.keys(x).forEach(function (k) { it[k] = x[k]; });
        it.dx = r.nx; if (r.nt === "test") it.dt = "test";
      }
      delete it.nx; delete it.nt2;
      it.id = id; it.rp = r.id; it.d = 0; it.at = Date.now(); o.i[id] = it;
    });
    o.s = 1; return true;
  }

  /* tests and Mind Gym tick themselves */
  function autoTick(s) {
    if (s > today()) return false;
    var ch = false, H = hist()[s] || [];
    items(s).forEach(function (it) {
      if (it.d) return;
      if (it.h) {
        var hit = null; H.forEach(function (x) { if (x.id === it.h || x.id.indexOf(it.h + "-") === 0) hit = x; });
        if (hit) { it.d = hit.at; it.au = 1; it.sc = (hit.r || 0) + "/" + (hit.n || 0) + " · " + (hit.pct || 0) + "%"; it.at = Date.now(); ch = true; }
      } else if (it.mind && mindDay() === s) { it.d = Date.now(); it.au = 1; it.at = Date.now(); ch = true; }
    });
    if (ch && s === today()) evTrack("plan-done");
    return ch;
  }

  function dayStats(s) {
    var its = items(s), done = its.filter(function (x) { return x.d; }), mins = 0;
    done.forEach(function (x) { mins += +x.m || 0; });
    var o = P.d[s] || {}, self = o.hr ? +o.hr.v || 0 : 0, q = qOn(s), hab = 0;
    Object.keys(o.h || {}).forEach(function (k) { if (o.h[k] && o.h[k].v) hab++; });
    return { n: its.length, done: done.length, pct: its.length ? Math.round(100 * done.length / its.length) : null, mins: mins, hrs: Math.max(self, mins / 60), self: self, q: q, hab: hab,
      active: done.length > 0 || q.t > 0 || hab > 0 || mindDay() === s };
  }
  function level(s) {
    var st = dayStats(s); if (!st.active) return 0;
    var sc = Math.max(st.pct != null ? st.pct / 100 : 0, st.q.n / tq(), st.hrs / th(), .2);
    return sc >= 1 ? 4 : sc >= .67 ? 3 : sc >= .34 ? 2 : 1;
  }
  /* streak: consecutive active days; one missed day in any 7 is forgiven (freeze) */
  function streak() {
    var t = today(), s = dayStats(t).active ? t : addDays(t, -1), n = 0, used = null, gap = 0;
    for (var i = 0; i < 400; i++) {
      if (dayStats(s).active) { n++; gap = 0; }
      else {
        if (gap || (used && used <= addDays(s, 7)) || n === 0) break;
        if (!dayStats(addDays(s, -1)).active) break;
        used = s; gap = 1;
      }
      s = addDays(s, -1);
    }
    var fz = 0, w = addDays(today(), -6); for (var j = 0; j < 7; j++) { var d2 = addDays(w, j); if (d2 === used) fz = 1; }
    return { n: n, freeze: !fz };
  }

  /* ---------- page ---------- */
  function render() {
    HIST = null; MIND = null;
    var ch = seed(day); ch = refresh(day) || ch; if (autoTick(day) || ch) save();
    var t = today(), sd = fmt(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" }), n = items(day).length;
    var head = '<div class="pl-ph"><div><h1>' + L("ನನ್ನ ದಿನದ ಯೋಜನೆ", "My Day Plan") + (EN ? "" : " <small>(My Day Plan)</small>") + "</h1><p>" + esc(sd) + " · " +
      (n ? L((day === t ? "ಇಂದು" : "ಈ ದಿನ") + " ನೀವು " + n + " ಕೆಲಸಗಳನ್ನು ಯೋಜಿಸಿದ್ದೀರಿ.", "You have planned " + n + (n === 1 ? " task" : " tasks") + (day === t ? " today." : " for this day."))
        : L("ಇನ್ನೂ ಏನೂ ಯೋಜಿಸಿಲ್ಲ.", "Nothing planned yet.")) + "</p></div>" +
      '<div class="pl-acts"><button class="pl-btn" data-a="copy">' + ic("copy") + L("ನಿನ್ನೆಯಂತೆ", "Same as yesterday") + '</button><button class="pl-btn" data-a="tab" data-v="tpl">' + ic("grid") + L("ಸಿದ್ಧ ಯೋಜನೆಗಳು", "Ready plans") +
      '</button><button class="pl-btn pri" data-a="add">' + ic("plus") + L("ಯೋಜನೆಗೆ ಸೇರಿಸಿ", "Add to plan") + "</button></div></div>" +
      '<div class="pl-tabs" role="tablist">' + [["day", L("ದಿನ", "Day")], ["goals", L("ಗುರಿಗಳು", "Goals")], ["tpl", L("ಸಿದ್ಧ ಯೋಜನೆಗಳು", "Ready plans")]].map(function (x) {
        return '<button data-a="tab" data-v="' + x[0] + '" aria-pressed="' + (view === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>";
    root.innerHTML = head + (view === "goals" ? goalsView() : view === "tpl" ? tplView() : dayView());
    document.title = L("ನನ್ನ ದಿನದ ಯೋಜನೆ", "My Day Plan") + " – Daksha Civils Prep";
  }

  function dayView() {
    var t = today(), wk = "";
    for (var i = -5; i <= 1; i++) {
      var s = addDays(t, i), st = dayStats(s);
      wk += '<button class="pl-day" data-a="day" data-d="' + s + '" aria-pressed="' + (s === day) + '"><small>' + (s === t ? L("ಇಂದು", "Today") : i === 1 ? L("ನಾಳೆ", "Tmrw") : esc(fmt(s, { weekday: "short" }))) +
        "</small><b>" + +s.slice(8) + '</b><i><u style="width:' + (st.pct || 0) + '%"></u></i></button>';
    }
    return '<div class="pl-week">' + wk + '</div><div class="pl-grid"><div class="pl-card">' + timeline() + '</div><div class="pl-side">' + progressCard() + targetCard() + habitCard() + heatCard() + weekCard() + "</div></div>";
  }

  function timeline() {
    var its = items(day), t = today(), nw = nowHM(), out = "", lineDone = day !== t, nowSet = false, st = dayStats(day);
    var h = '<div class="pl-ch"><h2>' + L("ಸಮಯ ಪಟ್ಟಿ", "Timeline") + "</h2><span>" + (its.length ? st.done + " / " + its.length + L(" ಮುಗಿದಿದೆ", " done") : "") + "</span></div>";
    if (!its.length) return h + '<div class="pl-empty"><b>' + L("ಈ ದಿನಕ್ಕೆ ಇನ್ನೂ ಯೋಜನೆ ಇಲ್ಲ.", "No plan for this day yet.") + "</b>" +
      L("ಪುಸ್ತಕ, ಟೆಸ್ಟ್, ನಕ್ಷೆ ಅಥವಾ ನಿಮ್ಮದೇ ಕೆಲಸವನ್ನು ಸೇರಿಸಿ, ಅಥವಾ ಒಂದು ಸಿದ್ಧ ಯೋಜನೆಯನ್ನು ಆರಿಸಿ.", "Add a book, test, map or your own task, or pick a ready plan.") + "</div>" + addRow();
    var nowId = null;
    if (day === t) its.forEach(function (it) { if (!it.d && it.t <= nw) nowId = it.id; });
    its.forEach(function (it) {
      if (!lineDone && it.t > nw) { out += nowLine(nw); lineDone = nowSet = true; }
      var k = it.c || it.k, kk = K[it.k] || K.own, tags = ['<span class="pl-tag">' + esc(kk[0]) + "</span>"];
      if (it.mine) tags.push('<span class="pl-tag mine">' + L("ನನ್ನದು", "Mine") + "</span>");
      if ((it.h || it.mind) && !it.d) tags.push('<span class="pl-tag auto">⚡ ' + L("ಮುಗಿಸಿದರೆ ತಾನಾಗಿಯೇ ✔", "Ticks itself when finished") + "</span>");
      if (it.sc && it.d) tags.push('<span class="pl-tag score">' + L("ಅಂಕ ", "Score ") + esc(it.sc) + "</span>");
      if (it.rp) tags.push('<span class="pl-tag auto">↻ ' + L("ಪುನರಾವರ್ತಿತ", "Repeats") + "</span>");
      var sb = subOf(it), sub = hm(+it.m || 0) + (sb ? " · " + esc(sb) : "") + (it.nt ? " · " + esc(it.nt) : "");
      var go = !it.d && it.u ? '<a class="pl-go" href="' + esc(it.u) + '" data-a="go" data-id="' + esc(it.id) + '">' + (it.k === "book" ? L("ಓದಿ", "Read") : it.k === "mind" ? L("ಆಡಿ", "Play") : L("ಪ್ರಾರಂಭಿಸಿ", "Start")) + " ›</a>" : "";
      out += '<div class="pl-slot"><div class="t">' + esc(it.t) + '</div><div class="rail"></div><div class="pl-blk k-' + k + (it.d ? " done" : "") + (it.id === nowId ? " now" : "") + '">' +
        '<div class="ic">' + ic(kk[1]) + '</div><div class="tx" data-a="edit" data-id="' + esc(it.id) + '" role="button" tabindex="0"><b data-noi18n>' + esc(name(it)) + "</b><small data-noi18n>" + sub + '</small><div class="pl-meta">' + tags.join("") + "</div></div>" + go +
        '<button class="pl-chk" data-a="tick" data-id="' + esc(it.id) + '" aria-pressed="' + !!it.d + '" aria-label="' + L("ಮುಗಿದಿದೆ", "Done") + '">' + ic("check") + "</button></div></div>";
    });
    if (!lineDone) out += nowLine(nw);
    return h + out + addRow();
  }
  function nowLine(nw) { return '<div class="pl-now"><span>' + L("ಈಗ ", "Now ") + nw + "</span><i></i></div>"; }
  function addRow() { return '<button class="pl-addrow" data-a="add">' + ic("plus") + L("ಪುಸ್ತಕ, ವಿಷಯ, ಟೆಸ್ಟ್ ಅಥವಾ ನಿಮ್ಮ ಕೆಲಸವನ್ನು ಸೇರಿಸಿ", "Add a book, subject, test or your own task") + "</button>"; }

  function progressCard() {
    var st = dayStats(day), sk = streak(), acc = st.q.n ? Math.round(100 * st.q.r / st.q.n) + "%" : "–";
    return '<div class="pl-card"><div class="pl-ch"><h2>' + (day === today() ? L("ಇಂದಿನ ಪ್ರಗತಿ", "Today's progress") : L("ಈ ದಿನದ ಪ್ರಗತಿ", "Progress this day")) + "</h2><span>" + L("ತಾನಾಗಿಯೇ ಲೆಕ್ಕ", "Counted for you") + "</span></div>" +
      '<div class="pl-today"><div class="pl-ring" style="--p:' + (st.pct || 0) + '"><div><b>' + (st.pct == null ? "–" : st.pct + "%") + "</b><small>" + L("ಯೋಜನೆ ಮುಗಿದಿದೆ", "of plan done") + "</small></div></div>" +
      '<dl class="pl-stats"><div><dt>' + L("ಯೋಜನೆಯಂತೆ ಓದಿದ ಸಮಯ", "Planned time done") + "</dt><dd>" + hm(st.mins) + "</dd></div><div><dt>" + L("ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು", "Questions answered") + "</dt><dd>" + st.q.n +
      "</dd></div><div><dt>" + L("ನಿಖರತೆ", "Accuracy") + "</dt><dd>" + acc + "</dd></div><div><dt>" + L("ಮುಗಿಸಿದ ಟೆಸ್ಟ್", "Tests finished") + "</dt><dd>" + st.q.t + "</dd></div></dl></div>" +
      '<div class="pl-streak"><div class="fl">🔥</div><div><b>' + sk.n + L(" ದಿನಗಳ ಸರಣಿ (Streak)", sk.n === 1 ? "-day streak" : "-day streak") + "</b><small>" +
      (dayStats(today()).active ? L("ಇಂದಿನ ದಿನ ಎಣಿಕೆಯಾಗಿದೆ. ನಾಳೆಯೂ ಓದಿದರೆ ಸರಣಿ ಮುಂದುವರಿಯುತ್ತದೆ.", "Today counts. Study tomorrow to keep it going.")
        : L("ಇಂದು ಒಂದು ಕೆಲಸ ಮುಗಿಸಿದರೆ ಸರಣಿ ಮುಂದುವರಿಯುತ್ತದೆ.", "Finish one task today to keep your streak.")) + "<br>" +
      (sk.freeze ? L("❄️ ವಾರಕ್ಕೆ ಒಂದು ದಿನ ತಪ್ಪಿದರೂ ಸರಣಿ ಮುರಿಯುವುದಿಲ್ಲ.", "❄️ Missing one day a week will not break it.") : L("❄️ ಈ ವಾರದ ವಿನಾಯಿತಿ ದಿನ ಬಳಕೆಯಾಗಿದೆ.", "❄️ This week's free day is used.")) + "</small></div></div></div>";
  }
  function targetCard() {
    var st = dayStats(day), q = tq(), h = th(), hp = Math.round(100 * st.hrs / h), qp = Math.round(100 * st.q.n / q), pp = st.pct || 0;
    function row(lbl, val, p) { return '<div class="pl-row"><div><b>' + lbl + "</b><span>" + val + '</span></div><span class="pl-bar' + (p >= 100 ? " ok" : p < 50 ? " warm" : "") + '"><i style="width:' + Math.min(100, p) + '%"></i></span></div>'; }
    return '<div class="pl-card"><div class="pl-ch"><h2>' + L("ದಿನದ ಗುರಿ", "Daily target") + '</h2><button data-a="settings">' + L("ಬದಲಿಸಿ", "Change") + '</button></div><div class="pl-rows">' +
      row(L("ಪ್ರಶ್ನೆಗಳು", "Questions"), st.q.n + " / " + q, qp) + row(L("ಓದುವ ಸಮಯ", "Study time"), (Math.round(st.hrs * 10) / 10) + " / " + h + L(" ಗಂಟೆ", " h"), hp) +
      row(L("ಯೋಜನೆ", "Plan"), st.done + " / " + st.n, pp) + "</div></div>";
  }
  var DEF_H = [["news", "📰", "ಪತ್ರಿಕೆ ಓದಿದೆ", "Read the newspaper"], ["rev", "🔁", "ಪುನರಾವರ್ತನೆ ಮಾಡಿದೆ", "Did revision"], ["ans", "✍️", "ಉತ್ತರ ಬರೆದೆ", "Wrote answers"], ["fit", "🧘", "ಧ್ಯಾನ / ವ್ಯಾಯಾಮ", "Meditation / exercise"]];
  function habits() {
    var r = [];
    DEF_H.forEach(function (h) { var o = P.hb[h[0]]; if (!(o && o.x)) r.push({ id: h[0], e: h[1], n: L(h[2], h[3]) }); });
    Object.keys(P.hb).forEach(function (k) { var o = P.hb[k]; if (o && !o.x && o.n) r.push({ id: k, e: o.e || "⭐", n: o.n, mine: 1 }); });
    return r;
  }
  function habitCard() {
    var o = P.d[day] || {}, hv = o.hr ? +o.hr.v || 0 : 0, md = o.md ? +o.md.v || 0 : 0;
    return '<div class="pl-card"><div class="pl-ch"><h2>' + L("ದೈನಂದಿನ ಅಭ್ಯಾಸ", "Daily habits") + "</h2><span>" + L("10 ಸೆಕೆಂಡ್ ಸಾಕು", "Takes 10 seconds") + '</span></div><div class="pl-hab">' +
      habits().map(function (h) { var on = o.h && o.h[h.id] && o.h[h.id].v; return '<button class="pl-hb" data-a="hab" data-id="' + esc(h.id) + '" aria-pressed="' + !!on + '"' + (h.mine ? " data-noi18n" : "") + '><span class="e">' + h.e + "</span>" + esc(h.n) + "</button>"; }).join("") +
      '<button class="pl-hb add" data-a="habadd">+ ' + L("ನನ್ನ ಅಭ್ಯಾಸ", "My habit") + "</button></div>" +
      '<div class="pl-hrs"><div><span>' + L("ಇಂದು ಓದಿದ ಒಟ್ಟು ಸಮಯ", "Total study time today") + '</span><span id="pl-hv">' + hv + L(" ಗಂಟೆ", " h") + '</span></div><input type="range" min="0" max="16" step="0.5" value="' + hv + '" data-a="hrs" aria-label="' + L("ಓದಿದ ಸಮಯ", "Study time") + '"></div>' +
      '<div class="pl-mood" role="group" aria-label="' + L("ಇಂದಿನ ಮನಸ್ಥಿತಿ", "Today's mood") + '">' + ["😫", "😕", "🙂", "😃", "🤩"].map(function (e, i) { return '<button data-a="mood" data-v="' + (i + 1) + '" aria-pressed="' + (md === i + 1) + '">' + e + "</button>"; }).join("") + "</div></div>";
  }
  function heatCard() {
    var t = today(), end = addDays(t, 6 - dow(t)), start = addDays(end, -139), cells = "";
    for (var i = 0; i < 140; i++) { var s = addDays(start, i); cells += s > t ? '<i style="visibility:hidden"></i>' : '<i class="l' + level(s) + (s === t ? " td" : "") + '" title="' + s + '"></i>'; }
    return '<div class="pl-card"><div class="pl-ch"><h2>' + L("ನನ್ನ ಓದಿನ ಕ್ಯಾಲೆಂಡರ್", "My study calendar") + "</h2><span>" + L("ಕಳೆದ 20 ವಾರ", "Last 20 weeks") + '</span></div><div class="pl-heat">' + cells +
      '</div><div class="pl-legend">' + L("ಕಡಿಮೆ", "Less") + ' <i style="background:var(--ptr)"></i><i style="background:#C7D2FE"></i><i style="background:#818CF8"></i><i style="background:#4F46E5"></i><i style="background:#312E81"></i> ' + L("ಹೆಚ್ಚು", "More") + "</div></div>";
  }
  function weekCard() {
    var t = today(), bars = "", hrs = 0, q = 0, r = 0, pn = 0, pd = 0, mx = th();
    var days = []; for (var i = -6; i <= 0; i++) days.push(addDays(t, i));
    days.forEach(function (s) { var st = dayStats(s); if (st.hrs > mx) mx = st.hrs; });
    days.forEach(function (s) {
      var st = dayStats(s); hrs += st.hrs; q += st.q.n; r += st.q.r; pn += st.n; pd += st.done;
      var v = Math.round(st.hrs * 10) / 10;
      bars += "<div><small>" + (v ? v : "") + '</small><i class="' + (st.hrs >= th() ? "hi" : "") + '" style="height:' + Math.round(80 * st.hrs / mx) + '%"></i><small>' + esc(fmt(s, { weekday: "narrow" })) + "</small></div>";
    });
    var tip = weakTip();
    return '<div class="pl-card"><div class="pl-ch"><h2>' + L("ಈ ವಾರದ ವರದಿ", "This week") + "</h2><span>" + L("ಓದಿದ ಗಂಟೆಗಳು", "Hours studied") + '</span></div><div class="pl-wk">' + bars + '</div><p class="pl-sum">' +
      L("ಕಳೆದ 7 ದಿನ: " + Math.round(hrs * 10) / 10 + " ಗಂಟೆ ಓದು, " + q + " ಪ್ರಶ್ನೆ" + (q ? " (" + Math.round(100 * r / q) + "% ಸರಿ)" : "") + ", ಯೋಜನೆಯ " + (pn ? Math.round(100 * pd / pn) : 0) + "% ಮುಗಿದಿದೆ.",
        "Last 7 days: " + Math.round(hrs * 10) / 10 + " h of study, " + q + " questions" + (q ? " (" + Math.round(100 * r / q) + "% right)" : "") + ", " + (pn ? Math.round(100 * pd / pn) : 0) + "% of the plan done.") + "</p>" + tip + "</div>";
  }

  /* weakest book and chapter from every answer the student gave (needs 10+ answers in a book) */
  function bookStats() {
    if (!CAT) return [];
    var map = {}, byB = {};
    CAT.books.forEach(function (b) { b.ch.forEach(function (c) { if (c[5]) map[c[5]] = b; }); });
    var byCh = LN.stats().byCh;
    Object.keys(byCh).forEach(function (ch) {
      var x = byCh[ch], b = map[ch] || (ch > 300 && ch < 400 ? { s: "upsc", t: "UPSC ಪ್ರಿಲಿಮ್ಸ್ ಪತ್ರಿಕೆಗಳು", te: "UPSC Prelims papers" } : null); if (!b) return;
      var o = byB[b.s] || (byB[b.s] = { b: b, c: 0, w: 0, worst: null });
      o.c += x.c; o.w += x.w;
      var n = x.c + x.w; if (n >= 3 && map[ch]) { var a = x.c / n; if (!o.worst || a < o.worst.a) o.worst = { ch: +ch, a: a }; }
    });
    return Object.keys(byB).map(function (k) { var o = byB[k]; o.n = o.c + o.w; o.acc = o.n ? Math.round(100 * o.c / o.n) : 0; return o; })
      .filter(function (o) { return o.n >= 10; }).sort(function (a, b) { return b.acc - a.acc; });
  }
  function weakTip() {
    var bs = bookStats(); if (bs.length < 1) return "";
    var w = bs[bs.length - 1]; if (w.acc >= 80 || !w.worst) return "";
    return '<div class="pl-tip">💡 ' + L("ನಿಮ್ಮ ದುರ್ಬಲ ವಿಭಾಗ <b>" + esc(w.b.t) + "</b> (" + w.acc + "% ಸರಿ). ಅದರ ಕಡಿಮೆ ಅಂಕದ ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್ ಅನ್ನು ಮತ್ತೆ ಮಾಡಿ. ",
      "Your weakest area is <b>" + esc(w.b.te) + "</b> (" + w.acc + "% right). Retake the test of its lowest chapter. ") +
      '<button data-a="weak" data-ch="' + w.worst.ch + '">' + L("ನಾಳೆಯ ಯೋಜನೆಗೆ ಸೇರಿಸಿ", "Add it to tomorrow") + "</button></div>";
  }

  /* ---------- goals ---------- */
  var GT = { ch: ["📘", "ಅಧ್ಯಾಯಗಳು", "Chapters"], ts: ["📝", "ಟೆಸ್ಟ್‌ಗಳು", "Tests"], hr: ["⏱", "ಗಂಟೆಗಳು", "Hours"], dy: ["✅", "ದಿನಗಳು", "Days"] };
  function goalVal(g) {
    if (g.ty === "ch" && g.s) { var b = bookOf(g.s), best = get("daksha-best"), read = get("daksha-read"), n = 0; if (b) b.ch.forEach(function (c) { if (c[5] ? best["ch-" + c[5]] != null : read[c[4]]) n++; }); return n; }
    if (g.ty === "ch") return +g.v || 0;
    var n2 = 0, H = hist(); var s = g.c, t = today();
    for (var i = 0; i < 400 && s <= t; i++) { var st = g.ty === "ts" ? null : dayStats(s);
      if (g.ty === "ts") n2 += (H[s] || []).length; else if (g.ty === "hr") n2 += st.hrs; else if (st.active) n2++;
      s = addDays(s, 1); }
    return Math.round(n2 * 10) / 10;
  }
  function goalsView() {
    var ex = P.set.ex, ed = P.set.ed, left = ed ? Math.round((dObj(ed) - dObj(today())) / 864e5) : null;
    var big = '<button class="pl-big" data-a="settings">' + (ed ? '<div class="n">' + Math.max(0, left) + "</div><div><small>" + L("ನನ್ನ ಮುಖ್ಯ ಗುರಿ · ಒತ್ತಿ ಬದಲಿಸಿ", "My main goal · tap to change") + "</small><b data-noi18n>" +
      esc(ex || L("ಪರೀಕ್ಷೆ", "Exam")) + L(" ಪರೀಕ್ಷೆಗೆ ಉಳಿದ ದಿನಗಳು", ": days left") + "</b></div>"
      : '<div class="n">🎯</div><div><small>' + L("ನನ್ನ ಮುಖ್ಯ ಗುರಿ", "My main goal") + "</small><b>" + L("ನಿಮ್ಮ ಪರೀಕ್ಷೆಯ ಹೆಸರು ಮತ್ತು ದಿನಾಂಕವನ್ನು ಸೇರಿಸಿ.", "Add your exam name and date.") + "</b></div>") + "</button>";
    var gs = alive(P.g).sort(function (a, b) { return a.at - b.at; });
    var list = gs.length ? gs.map(function (g) {
      var v = goalVal(g), p = g.n ? Math.min(100, Math.round(100 * v / g.n)) : 0, b = g.s ? bookOf(g.s) : null, gt = GT[g.ty] || GT.ch;
      var by = g.by ? L(" · ಕೊನೆಯ ದಿನಾಂಕ ", " · by ") + esc(fmt(g.by, { day: "numeric", month: "short", year: "numeric" })) : "";
      return '<div class="pl-goal k-' + (g.ty === "ts" ? "test" : g.ty === "hr" ? "sub" : g.ty === "dy" ? "own" : "book") + '"><div class="ic">' + gt[0] + '</div><div class="tx"><b data-noi18n>' + esc(g.t) + "</b><small>" + v + " / " + g.n + " " + L(gt[1], gt[2].toLowerCase()) +
        (b ? " · " + esc(L(b.t, b.te)) : "") + by + (p >= 100 ? " · 🎉 " + L("ಗುರಿ ತಲುಪಿದ್ದೀರಿ!", "Goal reached!") : "") + '</small><span class="pl-bar' + (p >= 100 ? " ok" : "") + '"><i style="width:' + Math.max(2, p) + '%"></i></span></div>' +
        '<div class="pm">' + (g.ty === "ch" && !g.s ? '<button data-a="gv" data-id="' + g.id + '" data-v="-1" aria-label="-1">−</button><button data-a="gv" data-id="' + g.id + '" data-v="1" aria-label="+1">+</button>' : "") +
        '<button data-a="gdel" data-id="' + g.id + '" aria-label="' + L("ಅಳಿಸಿ", "Delete") + '">×</button></div></div>';
    }).join("") : '<div class="pl-empty"><b>' + L("ಇನ್ನೂ ಗುರಿಗಳಿಲ್ಲ.", "No goals yet.") + "</b>" + L("ಉದಾ. \"ಪ್ರಾಚೀನ ಭಾರತ ಪುಸ್ತಕ 31 ಡಿಸೆಂಬರ್ ಒಳಗೆ ಮುಗಿಸುವುದು\".", "For example: \"Finish the Ancient India book by 31 December\".") + "</div>";
    var bs = bookStats(), sw = bs.length ? '<div class="pl-rows">' + bs.map(function (o) {
      return '<div class="pl-row"><div><b>' + esc(L(o.b.t, o.b.te)) + "</b><span>" + o.acc + "% · " + o.n + L(" ಉತ್ತರ", " answers") + '</span></div><span class="pl-bar' + (o.acc >= 75 ? " ok" : o.acc < 60 ? " warm" : "") + '"><i style="width:' + o.acc + '%"></i></span></div>';
    }).join("") + "</div>" + weakTip() : '<p class="pl-empty">' + L("ಟೆಸ್ಟ್‌ಗಳನ್ನು ಮಾಡಿದಂತೆ ನಿಮ್ಮ ಬಲ ಮತ್ತು ದೌರ್ಬಲ್ಯ ಇಲ್ಲಿ ಕಾಣುತ್ತದೆ (ಒಂದು ಪುಸ್ತಕದಲ್ಲಿ ಕನಿಷ್ಠ 10 ಉತ್ತರ ಬೇಕು).", "Your strong and weak areas appear here as you take tests (at least 10 answers in a book).") + "</p>";
    return '<div class="pl-grid"><div class="pl-card">' + big + '<div class="pl-ch"><h2>' + L("ನನ್ನ ಗುರಿಗಳು", "My goals") + '</h2><button data-a="goal">+ ' + L("ಹೊಸ ಗುರಿ", "New goal") + "</button></div>" + list +
      '</div><div class="pl-side"><div class="pl-card"><div class="pl-ch"><h2>' + L("ಬಲ ಮತ್ತು ದೌರ್ಬಲ್ಯ", "Strengths and weak areas") + "</h2><span>" + L("ನಿಮ್ಮ ಟೆಸ್ಟ್‌ಗಳಿಂದ", "From your tests") + "</span></div>" + sw + "</div></div></div>";
  }

  /* ---------- ready-made routines ---------- */
  function T(t, m, k, o) { var x = { t: t, m: m, k: k }; Object.keys(o || {}).forEach(function (j) { x[j] = o[j]; }); return x; }
  var NEWS = { n: "ಪತ್ರಿಕೆ ಓದುವುದು ಮತ್ತು ಟಿಪ್ಪಣಿ ಮಾಡುವುದು", ne: "Read the newspaper and make notes" }, REV = { n: "ಇಂದಿನ ಪುನರಾವರ್ತನೆ ಮತ್ತು ಉತ್ತರ ಬರೆಯುವುದು", ne: "Revise today's topics and write answers" };
  var DAILY = { n: "ದೈನಂದಿನ ಅಭ್ಯಾಸ: ಇಂದಿನ 10 ಪ್ರಶ್ನೆ", ne: "Daily practice: today's 10 questions", u: "/tests#daily", h: "daily" };
  var MINDL = { n: "Mind Gym: ಮುಂದಿನ ಹಂತ", ne: "Mind Gym: next level", u: "/mind/#levels", mind: 1 };
  var TPL = [
    { id: "full", n: ["ಪೂರ್ಣಾವಧಿ: ದಿನಕ್ಕೆ 6 ಗಂಟೆ", "Full-time: 6 hours a day"], s: ["KPSC / KAS ತಯಾರಿಗೆ. ಕರ್ನಾಟಕ ಭೂಗೋಳ ಮತ್ತು ಪ್ರಾಚೀನ ಭಾರತದ ಮುಂದಿನ ಅಧ್ಯಾಯ, ಅವುಗಳ ಟೆಸ್ಟ್, ನಕ್ಷೆ ಮತ್ತು ಪುನರಾವರ್ತನೆ.", "For KPSC / KAS. Next chapter of Karnataka Geography and Ancient India, their tests, maps and revision."],
      it: [T("06:00", 45, "own", NEWS), T("07:00", 90, "book", { nx: "karnataka-geography-book" }), T("08:45", 30, "test", { nx: "karnataka-geography-book", nt: "test" }),
        T("10:00", 120, "sub", { n: "ಸಂವಿಧಾನ (Polity)", ne: "Polity" }), T("14:00", 90, "book", { nx: "ancient-india-book" }), T("15:45", 30, "test", { nx: "ancient-india-book", nt: "test" }),
        T("17:00", 20, "map", { n: "Daksha Map Pro: ನಕ್ಷೆ ಅಭ್ಯಾಸ", ne: "Daksha Map Pro: map practice", u: "/maps/pro/" }), T("18:30", 20, "test", DAILY), T("20:30", 60, "own", REV)] },
    { id: "work", n: ["ಉದ್ಯೋಗದಲ್ಲಿರುವವರಿಗೆ: 3 ಗಂಟೆ", "Working aspirants: 3 hours"], s: ["ಬೆಳಿಗ್ಗೆ 1 ಗಂಟೆ ಮತ್ತು ರಾತ್ರಿ 2 ಗಂಟೆ. ಒಂದು ಅಧ್ಯಾಯ, ಅದರ ಟೆಸ್ಟ್ ಮತ್ತು ದೈನಂದಿನ ಅಭ್ಯಾಸ.", "1 hour in the morning, 2 at night: one chapter, its test and daily practice."],
      it: [T("06:00", 30, "own", NEWS), T("06:30", 45, "book", { nx: "karnataka-geography-book" }), T("19:30", 20, "test", DAILY), T("20:00", 60, "sub", { n: "ಸಂವಿಧಾನ (Polity)", ne: "Polity" }),
        T("21:00", 30, "test", { nx: "karnataka-geography-book", nt: "test" }), T("21:30", 15, "mind", MINDL)] },
    { id: "ah21", n: ["ಪ್ರಾಚೀನ ಭಾರತ 21 ದಿನಗಳಲ್ಲಿ", "Ancient India in 21 days"], s: ["ಪ್ರತಿದಿನ ಮುಂದಿನ ಅಧ್ಯಾಯ ಮತ್ತು ಅದರ ಟೆಸ್ಟ್ ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ. ಟೆಸ್ಟ್ ಮುಗಿದ ಮೇಲೆ ಮರುದಿನ ಮುಂದಿನ ಅಧ್ಯಾಯ.", "Each day brings the next chapter and its test. Once the test is done, the next day moves on."],
      it: [T("07:00", 120, "book", { nx: "ancient-india-book" }), T("10:00", 30, "test", { nx: "ancient-india-book", nt: "test" }), T("19:00", 30, "own", REV)] },
    { id: "rev", n: ["ಪುನರಾವರ್ತನೆ ದಿನ", "Revision day"], s: ["ವಾರಕ್ಕೊಮ್ಮೆ: ಹಳೆಯ ತಪ್ಪುಗಳು, ಒಂದು ಪೂರ್ಣ UPSC ಪತ್ರಿಕೆ, Mind Gym ಮತ್ತು ನಕ್ಷೆ.", "Once a week: old mistakes, one full UPSC paper, Mind Gym and maps."],
      it: [T("07:00", 60, "test", { n: "ತಪ್ಪಿದ ಪ್ರಶ್ನೆಗಳ ಪುನರಾವರ್ತನೆ", ne: "Revise my mistakes", u: "/revise/" }), T("09:00", 120, "test", { n: "UPSC ಪ್ರಿಲಿಮ್ಸ್ 2025 · ಸಾಮಾನ್ಯ ಅಧ್ಯಯನ ಪತ್ರಿಕೆ I", ne: "UPSC CSE Prelims 2025 · GS Paper I", u: "/tests#ch-325", h: "ch-325" }),
        T("16:00", 20, "mind", MINDL), T("17:00", 30, "map", { n: "Pin Drop: ಸುದ್ದಿಯಲ್ಲಿನ ಸ್ಥಳಗಳು", ne: "Pin Drop: places in the news", u: "/mind/#pinnews" }), T("20:00", 60, "own", REV)] },
    { id: "kea", n: ["KEA / Group-C ಪತ್ರಿಕೆ-2", "KEA / Group-C Paper 2"], s: ["ಸಾಮಾನ್ಯ ಕನ್ನಡ, ಸಾಮಾನ್ಯ ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನದ ಮುಂದಿನ PYQ ಅಧ್ಯಾಯಗಳ ಟೆಸ್ಟ್.", "Next PYQ chapter tests of General Kannada, General English and Computer Knowledge."],
      it: [T("07:00", 45, "test", { nx: "general-kannada-pyq-book", nt: "test" }), T("09:00", 45, "test", { nx: "general-english-pyq-book", nt: "test" }), T("18:00", 45, "test", { nx: "computer-knowledge-pyq-book", nt: "test" }), T("19:00", 20, "test", DAILY)] }
  ];
  function tplItem(x) {
    var it = JSON.parse(JSON.stringify(x));
    if (x.nx) { var b = bookOf(x.nx), c = nextCh(x.nx); if (!b || !c) return null; var y = x.nt === "test" ? testOfCh(b, c) : chItem(b, c); if (!y) return null; Object.keys(y).forEach(function (k) { it[k] = y[k]; }); }
    if (it.nt === "test") delete it.nt;
    return it;
  }
  function tplView() {
    return '<p style="margin:0 0 14px;color:var(--pk2)">' + L("ಒಂದು ಸಿದ್ಧ ಯೋಜನೆಯನ್ನು ಒತ್ತಿದರೆ ಅದು ನಿಮ್ಮ ದಿನಕ್ಕೆ ಸೇರುತ್ತದೆ. ‘ಪ್ರತಿದಿನ’ ಆರಿಸಿದರೆ ಪ್ರತಿದಿನ ಮುಂದಿನ ಅಧ್ಯಾಯ ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ. ನಂತರ ಯಾವುದನ್ನೂ ಬದಲಿಸಬಹುದು.",
      "Tap a ready plan to add it to your day. Pick 'Every day' and the next chapter comes by itself each day. You can change anything later.") + '</p><div class="pl-tpls">' +
      TPL.map(function (t) {
        return '<button class="pl-tpl" data-a="tpl" data-id="' + t.id + '"><span class="bd">Daksha</span><b>' + L(t.n[0], t.n[1]) + "</b><small>" + L(t.s[0], t.s[1]) + "</small><ul>" +
          t.it.map(function (x) { var y = CAT ? tplItem(x) : null; return "<li>" + x.t + " · " + esc(y ? name(y) : x.nx ? L("ಮುಂದಿನ ಅಧ್ಯಾಯ", "Next chapter") : name(x)) + "</li>"; }).join("") + "</ul></button>";
      }).join("") + '<button class="pl-tpl" data-a="add" style="border-style:dashed"><span class="bd" style="background:var(--ps);color:var(--pk2)">' + L("ನಿಮ್ಮದು", "Yours") + "</span><b>" + L("ನನ್ನದೇ ಯೋಜನೆ", "My own plan") + "</b><small>" +
      L("ಖಾಲಿ ದಿನದಿಂದ ಪ್ರಾರಂಭಿಸಿ ನಿಮಗೆ ಬೇಕಾದ ಪುಸ್ತಕ, ವಿಷಯ ಮತ್ತು ಟೆಸ್ಟ್‌ಗಳನ್ನು ಸೇರಿಸಿ.", "Start from an empty day and add the books, subjects and tests you want.") + "</small></button></div>";
  }

  /* ---------- sheets ---------- */
  var md = null;
  function sheet(html) {
    close(); md = document.createElement("div"); md.className = "pl-md"; md.setAttribute("role", "dialog"); md.setAttribute("aria-modal", "true");
    md.innerHTML = '<div class="pl-pan">' + html + "</div>"; md.id = "pl-md";
    md.addEventListener("click", function (e) { if (e.target === md) close(); }); document.body.appendChild(md);
    var f = md.querySelector("[autofocus]"); if (f && window.innerWidth > 960) f.focus();
  }
  function close() { if (md) { md.remove(); md = null; } }

  /* add / edit an item */
  var A = null;
  var SUBS = [["ಸಂವಿಧಾನ (Polity)", "Polity"], ["ಅರ್ಥಶಾಸ್ತ್ರ", "Economy"], ["ಭಾರತದ ಭೂಗೋಳ", "Indian Geography"], ["ಕರ್ನಾಟಕದ ಭೂಗೋಳ", "Karnataka Geography"], ["ಪ್ರಾಚೀನ ಇತಿಹಾಸ", "Ancient History"],
    ["ಮಧ್ಯಕಾಲೀನ ಇತಿಹಾಸ", "Medieval History"], ["ಆಧುನಿಕ ಇತಿಹಾಸ", "Modern History"], ["ಕರ್ನಾಟಕದ ಇತಿಹಾಸ", "Karnataka History"], ["ಕಲೆ ಮತ್ತು ಸಂಸ್ಕೃತಿ", "Art and Culture"], ["ಪರಿಸರ", "Environment"],
    ["ವಿಜ್ಞಾನ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ", "Science and Technology"], ["ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ", "Current Affairs"], ["ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ", "Mental Ability"], ["ಸಾಮಾನ್ಯ ಕನ್ನಡ", "General Kannada"], ["ಸಾಮಾನ್ಯ ಇಂಗ್ಲಿಷ್", "General English"], ["ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ", "Computer Knowledge"]];
  var OWNS = [["ಪತ್ರಿಕೆ ಓದುವುದು", "Read the newspaper"], ["ಉತ್ತರ ಬರೆಯುವ ಅಭ್ಯಾಸ", "Answer writing practice"], ["ಕೋಚಿಂಗ್ ತರಗತಿ", "Coaching class"], ["ಟಿಪ್ಪಣಿ ಪುನರಾವರ್ತನೆ", "Revise my notes"], ["ಗ್ರೂಪ್ ಸ್ಟಡಿ", "Group study"]];
  var MAPS = [["Daksha Map Pro: ನಕ್ಷೆ ಅಭ್ಯಾಸ", "Daksha Map Pro: map practice", "/maps/pro/"], ["ಪುಸ್ತಕದ ನಕ್ಷೆಗಳು", "Book maps", "/maps/"], ["Pin Drop: ನಕ್ಷೆಯಲ್ಲಿ ಸ್ಥಳ ಗುರುತಿಸಿ", "Pin Drop: find the place", "/mind/#pin"],
    ["Pin Drop: ಸುದ್ದಿಯಲ್ಲಿನ ಸ್ಥಳಗಳು", "Pin Drop: places in the news", "/mind/#pinnews"]];
  var MINDS = [["Mind Gym: ಮುಂದಿನ ಹಂತ", "Mind Gym: next level", "/mind/#levels"], ["Mind Gym: ಇಂದಿನ ಅಚ್ಚರಿ ಹಂತ", "Mind Gym: today's surprise level", "/mind/"]];
  var PH = { book: L("ಬೇರೆ ಪುಸ್ತಕ ಅಥವಾ ನೋಟ್ಸ್‌ನ ಹೆಸರು", "Name of another book or your notes"), sub: L("ಹೊಸ ವಿಷಯದ ಹೆಸರು (ಉದಾ. ಕನ್ನಡ ವ್ಯಾಕರಣ)", "New subject name (e.g. Kannada grammar)"), own: L("ನಿಮ್ಮ ಕೆಲಸದ ಹೆಸರು (ಉದಾ. ಯೂಟ್ಯೂಬ್ ತರಗತಿ)", "Your task (e.g. YouTube class)") };

  function openAdd(edit) {
    A = { k: "book", bk: null, pick: null, q: "", col: null, edit: edit || null };
    if (edit) { A.k = edit.k; A.col = edit.c || null; }
    paintAdd();
  }
  function choices() {
    var out = [], q = A.q.toLowerCase(), m = function (s) { return !q || String(s).toLowerCase().indexOf(q) >= 0; };
    var mine = alive(P.my).filter(function (x) { return x.k === A.k; }).sort(function (a, b) { return b.at - a.at; });
    mine.forEach(function (x) { if (m(x.n)) out.push({ g: L("ನಾನು ಸೇರಿಸಿದವು", "Added by me"), it: { k: A.k, n: x.n, mine: 1 }, cv: "" }); });
    if (A.k === "book") {
      if (!CAT) return out;
      if (A.bk && !q) { var b = bookOf(A.bk); b.ch.forEach(function (c) { out.push({ g: L(b.t, b.te), it: chItem(b, c), sub: L("ಅಧ್ಯಾಯ ", "Chapter ") + c[0], cv: "" }); }); return out; }
      if (q) { CAT.books.forEach(function (b) { b.ch.forEach(function (c) { if (m(c[1]) || m(c[2])) out.push({ g: L(b.t, b.te), it: chItem(b, c), sub: L(b.t, b.te) + " · " + c[0] }); }); }); return out; }
      CAT.books.forEach(function (b) { if (b.ch.length) out.push({ g: L("Daksha ಪುಸ್ತಕಗಳು", "Daksha books"), book: b }); else if (b.full) out.push({ g: L("ಪೂರ್ಣ ಪುಸ್ತಕ ಮಾತ್ರ", "Full book only"), it: { k: "book", n: b.t, ne: b.te, u: b.full }, cv: b.cv }); });
      return out;
    }
    if (A.k === "sub") SUBS.forEach(function (s) { if (m(s[0]) || m(s[1])) out.push({ g: L("ವಿಷಯಗಳು", "Subjects"), it: { k: "sub", n: s[0], ne: s[1] } }); });
    if (A.k === "own") OWNS.forEach(function (s) { if (m(s[0]) || m(s[1])) out.push({ g: L("ಸಾಮಾನ್ಯ ಕೆಲಸಗಳು", "Common tasks"), it: { k: "own", n: s[0], ne: s[1] } }); });
    if (A.k === "map") MAPS.forEach(function (s) { if (m(s[0]) || m(s[1])) out.push({ g: L("ನಕ್ಷೆ", "Maps"), it: { k: "map", n: s[0], ne: s[1], u: s[2] } }); });
    if (A.k === "mind") MINDS.forEach(function (s) { if (m(s[0]) || m(s[1])) out.push({ g: "Mind Gym", it: { k: "mind", n: s[0], ne: s[1], u: s[2], mind: 1 }, sub: "⚡ " + L("ಒಂದು ಹಂತ ಗೆದ್ದರೆ ತಾನಾಗಿಯೇ ✔", "Ticks itself when you win a level") }); });
    if (A.k === "test" && CAT) {
      var GN = { d: L("ದೈನಂದಿನ", "Daily"), up: L("UPSC ಪೂರ್ಣ ಪತ್ರಿಕೆಗಳು", "UPSC full papers"), ca: L("ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ", "Current affairs") };
      out.push({ g: L("ಇತರ", "Other"), it: { k: "test", n: "ತಪ್ಪಿದ ಪ್ರಶ್ನೆಗಳ ಪುನರಾವರ್ತನೆ", ne: "Revise my mistakes", u: "/revise/" }, sub: L("ಪುನರಾವರ್ತನೆ ಪುಟ", "Revise page") });
      out.push({ g: L("ಇತರ", "Other"), it: { k: "test", n: "ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್ ಸರಣಿ", ne: "Exam-wise test series", u: "/series/" }, sub: L("ಟೆಸ್ಟ್ ಸರಣಿ", "Test series") });
      CAT.tests.forEach(function (t) {
        if (!(m(t[1]) || m(t[2]))) return;
        var b = bookOf(t[5]), g = b ? L(b.t, b.te) : GN[t[5]] || L("ಟೆಸ್ಟ್", "Tests");
        out.push({ g: g, it: { k: "test", n: t[1], ne: t[2], u: t[4], h: t[0], bs: b ? b.s : "", qn: t[3] }, sub: t[3] + L(" ಪ್ರಶ್ನೆ", " questions") + " · ⚡ " + L("ತಾನಾಗಿಯೇ ✔", "ticks itself") });
      });
      out.sort(function (a, b) { var o = function (x) { return x.g === GN.d ? 0 : x.g === L("ಇತರ", "Other") ? 1 : 2; }; return o(a) - o(b); });
    }
    return out;
  }
  function paintAdd() {
    var e = A.edit, html = "<h3>" + (e ? L("ಯೋಜನೆಯನ್ನು ಬದಲಿಸಿ", "Edit plan item") : L("ಯೋಜನೆಗೆ ಸೇರಿಸಿ", "Add to plan")) + '</h3><p class="s">' +
      (e ? esc(name(e)) : L("ಏನು ಓದುತ್ತೀರಿ ಅಥವಾ ಅಭ್ಯಾಸ ಮಾಡುತ್ತೀರಿ ಎಂದು ಆರಿಸಿ. ಟೆಸ್ಟ್ ಮುಗಿದ ತಕ್ಷಣ ಅದು ತಾನಾಗಿಯೇ ✔ ಆಗುತ್ತದೆ.", "Choose what you will study or practise. Tests tick themselves when you finish them.")) + "</p>";
    if (!e) {
      html += '<div class="pl-kinds">' + Object.keys(K).map(function (k) { return '<button class="pl-kind k-' + k + '" data-a="kind" data-k="' + k + '" aria-pressed="' + (A.k === k) + '"><span class="ic">' + ic(K[k][1]) + "</span>" + K[k][0] + "</button>"; }).join("") + "</div>";
      if (PH[A.k]) html += '<div class="pl-cust"><span>✏️ ' + L("ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲವೇ? ನೀವೇ ಬರೆದು ಸೇರಿಸಿ.", "Not in the list? Write it yourself.") + '</span><div><input class="pl-in" id="pl-cn" maxlength="80" placeholder="' + esc(PH[A.k]) + '"><button class="pl-btn pri" data-a="custom">+ ' + L("ಸೇರಿಸಿ", "Add") + "</button></div></div>";
      if (A.k !== "sub" && A.k !== "own") html += '<input class="pl-in" id="pl-q" type="search" placeholder="' + L("ಹುಡುಕಿ: ಅಧ್ಯಾಯ, ಟೆಸ್ಟ್, ನಕ್ಷೆ…", "Search: chapter, test, map…") + '" value="' + esc(A.q) + '">';
      html += '<div class="pl-pick" id="pl-pick">' + pickHtml() + "</div>";
    } else if (e.k === "sub" || e.k === "own" || e.mine) {
      html += '<label class="pl-f"><span style="font-size:.76rem;font-weight:700;color:var(--pk2)">' + L("ಹೆಸರು", "Name") + '</span><input class="pl-in" id="pl-en" maxlength="80" value="' + esc(name(e)) + '"></label>';
    }
    var t = e ? e.t : suggestTime(), m = e ? +e.m : 60;
    html += '<div class="pl-when"><label>' + L("ಸಮಯ", "Time") + '<input type="time" id="pl-t" value="' + t + '"></label><label>' + L("ಅವಧಿ", "Duration") + '<select id="pl-m">' +
      [15, 20, 30, 45, 60, 90, 120, 150, 180, 240].map(function (x) { return '<option value="' + x + '"' + (x === m ? " selected" : "") + ">" + hm(x) + "</option>"; }).join("") + "</select></label>" +
      (e ? "" : "<label>" + L("ಪುನರಾವರ್ತನೆ", "Repeat") + '<select id="pl-r"><option value="">' + L("ಈ ದಿನ ಮಾತ್ರ", "This day only") + '</option><option value="d">' + L("ಪ್ರತಿದಿನ", "Every day") + '</option><option value="6">' + L("ಸೋಮ–ಶನಿ", "Mon–Sat") +
        '</option><option value="w">' + L("ವಾರಕ್ಕೊಮ್ಮೆ (ಇದೇ ದಿನ)", "Weekly (this weekday)") + "</option></select></label>") + "</div>" +
      '<input class="pl-in" id="pl-nt" maxlength="80" placeholder="' + L("ಟಿಪ್ಪಣಿ (ಬೇಕಿದ್ದರೆ): ಉದಾ. ಪುಟ 120–150", "Note (optional): e.g. pages 120–150") + '" value="' + esc(e && e.nt || "") + '">' +
      '<div class="pl-cols"><span>' + L("ಬಣ್ಣ:", "Colour:") + "</span>" + COLS.map(function (c) { return '<button class="k-' + c + '" data-a="col" data-c="' + c + '" aria-pressed="' + (A.col === c) + '" aria-label="' + c + '"></button>'; }).join("") + "</div>" +
      '<div class="pl-mf"><small>' + L("ಗೂಗಲ್ ಸೈನ್ ಇನ್ ಮಾಡಿದರೆ ನಿಮ್ಮ ಯೋಜನೆ ಫೋನ್ ಮತ್ತು ಕಂಪ್ಯೂಟರ್ ಎರಡರಲ್ಲೂ ಸಿಗುತ್ತದೆ.", "Sign in with Google to see your plan on phone and computer.") + "</small><div>" +
      (e ? (e.rp ? '<button class="pl-btn bad" data-a="delall">' + L("ಎಲ್ಲ ದಿನಗಳಿಂದ ಅಳಿಸಿ", "Delete every day") + "</button>" : "") + '<button class="pl-btn bad" data-a="del">' + L("ಅಳಿಸಿ", "Delete") + '</button><button class="pl-btn pri" data-a="save">' + L("ಉಳಿಸಿ", "Save") + "</button>"
        : '<button class="pl-btn" data-a="close">' + L("ರದ್ದು", "Cancel") + '</button><button class="pl-btn pri" data-a="put">' + L("ಸೇರಿಸಿ", "Add") + "</button>") + "</div></div>";
    if (md && md.querySelector("#pl-q") && document.activeElement && document.activeElement.id === "pl-q") { md.querySelector("#pl-pick").innerHTML = pickHtml(); return; }
    var keep = md ? md.querySelector(".pl-pan").scrollTop : 0;
    sheet(html); md.querySelector(".pl-pan").scrollTop = keep;
  }
  function suggestTime() {
    var its = items(day); if (!its.length) return day === today() ? nowHM().slice(0, 2) + ":30" : "07:00";
    var l = its[its.length - 1], p = l.t.split(":"), m = +p[0] * 60 + +p[1] + (+l.m || 60); m = Math.min(m, 23 * 60 + 30);
    return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2);
  }
  var PICK = [];
  function pickHtml() {
    if (A.k === "book" || A.k === "test") { if (!CAT) return '<p class="pl-empty">' + L("ಪಟ್ಟಿ ತೆರೆಯುತ್ತಿದೆ…", "Loading the list…") + "</p>"; }
    PICK = choices(); var g = "", h = "";
    if (A.k === "book" && A.bk && !A.q) h += '<button class="pl-back" data-a="bk" data-s="">‹ ' + L("ಎಲ್ಲ ಪುಸ್ತಕಗಳು", "All books") + "</button>";
    PICK.forEach(function (x, i) {
      if (x.g !== g && !(A.bk && !A.q && A.k === "book")) { g = x.g; h += "<h4>" + esc(g) + "</h4>"; }
      if (x.book) { h += '<button class="pl-pi" data-a="bk" data-s="' + esc(x.book.s) + '">' + (x.book.cv ? '<img src="' + esc(x.book.cv) + '" alt="" loading="lazy">' : "") + "<span><b>" + esc(L(x.book.t, x.book.te)) + "</b><small>" + x.book.ch.length + L(" ಅಧ್ಯಾಯಗಳು", " chapters") + "</small></span>" + ic("next").replace('class="vi"', 'class="vi nx"') + "</button>"; return; }
      var it = x.it;
      h += '<button class="pl-pi k-' + it.k + '" data-a="pick" data-i="' + i + '" aria-pressed="' + (A.pick === i) + '">' + (x.cv ? '<img src="' + esc(x.cv) + '" alt="" loading="lazy">' : '<span class="ic" style="flex:none;width:38px">' + ic(K[it.k][1]) + "</span>") +
        '<span><b data-noi18n>' + esc(name(it)) + (it.mine ? ' <span class="pl-tag mine">' + L("ನನ್ನದು", "Mine") + "</span>" : "") + "</b>" + (x.sub || subOf(it) ? "<small>" + esc(x.sub || subOf(it)) + "</small>" : "") + "</span></button>";
    });
    return h || '<p class="pl-empty">' + L("ಯಾವುದೂ ಸಿಗಲಿಲ್ಲ.", "Nothing found.") + "</p>";
  }
  function readForm() { var g = function (id) { var x = md.querySelector(id); return x ? x.value : ""; }; return { t: g("#pl-t") || "07:00", m: +g("#pl-m") || 60, r: g("#pl-r"), nt: g("#pl-nt").trim(), en: g("#pl-en").trim() }; }
  function addItem(it, s, rep) {
    var f = it, now = Date.now(), o = dayOf(s), id = uid();
    f.at = now; f.d = 0;
    if (rep) {
      var rid = "r" + id, r = { id: rid, w: rep, dow: dow(s), from: s, at: now, it: JSON.parse(JSON.stringify(f)) };
      if (f.nx) { r.nx = f.nx; if (f.nt2) r.nt = "test"; }
      delete r.it.nx; delete r.it.nt2;
      Object.keys(P.d).forEach(function (k) { if (k > s && P.d[k].s) delete P.d[k].s; });   /* later days pick it up */
      P.rep[rid] = r; f.rp = rid; id = rid + "@" + s;
    }
    delete f.nx; delete f.nt2; f.id = id; o.i[id] = f; ev("plan-add");
  }

  /* ---------- goal + settings sheets ---------- */
  var G = null;
  function openGoal() {
    G = { ty: "ch", s: "" };
    var bk = CAT ? CAT.books.filter(function (b) { return b.ch.length; }) : [];
    sheet("<h3>" + L("ಹೊಸ ಗುರಿ", "New goal") + '</h3><p class="s">' + L("ನಿಮ್ಮ ಗುರಿಯನ್ನು ನೀವೇ ಬರೆಯಿರಿ. Daksha ಪುಸ್ತಕ, ಟೆಸ್ಟ್, ಗಂಟೆ ಮತ್ತು ದಿನಗಳ ಪ್ರಗತಿ ತಾನಾಗಿಯೇ ಏರುತ್ತದೆ.", "Write your own goal. Progress on Daksha books, tests, hours and days is counted for you.") + '</p><div class="pl-f">' +
      "<label>" + L("ಗುರಿಯ ಹೆಸರು", "Goal name") + '<input id="pl-gn" maxlength="80" placeholder="' + L("ಉದಾ. ಕನ್ನಡ ವ್ಯಾಕರಣ ಮುಗಿಸುವುದು", "e.g. Finish Kannada grammar") + '" autofocus></label>' +
      '<div><div style="font-size:.76rem;font-weight:700;color:var(--pk2);margin-bottom:4px">' + L("ಗುರಿಯ ಬಗೆ", "Type") + '</div><div class="pl-gt">' + Object.keys(GT).map(function (k) { return '<button data-a="gty" data-k="' + k + '" aria-pressed="' + (k === "ch") + '"><span>' + GT[k][0] + "</span>" + L(GT[k][1], GT[k][2]) + "</button>"; }).join("") + "</div></div>" +
      '<label id="pl-gbl">' + L("ಯಾವ ಪುಸ್ತಕ?", "Which book?") + '<select id="pl-gb"><option value="">' + L("ನನ್ನ ಸ್ವಂತ ಪುಸ್ತಕ / ನೋಟ್ಸ್ (ನಾನೇ ಎಣಿಸುತ್ತೇನೆ)", "My own book / notes (I count myself)") + "</option>" +
      bk.map(function (b) { return '<option value="' + esc(b.s) + '">' + esc(L(b.t, b.te)) + " (" + b.ch.length + ")</option>"; }).join("") + "</select></label>" +
      '<div class="two"><label>' + L("ಎಷ್ಟು?", "How many?") + '<input id="pl-gx" type="number" min="1" max="9999" value="10"></label><label>' + L("ಕೊನೆಯ ದಿನಾಂಕ", "By date") + '<input id="pl-gd" type="date" value="' + addDays(today(), 30) + '"></label></div></div>' +
      '<div class="pl-mf" style="margin-top:16px"><small>' + L("ಟೆಸ್ಟ್, ಗಂಟೆ ಮತ್ತು ದಿನಗಳು ಇಂದಿನಿಂದ ಎಣಿಕೆಯಾಗುತ್ತವೆ.", "Tests, hours and days are counted from today.") + '</small><div><button class="pl-btn" data-a="close">' + L("ರದ್ದು", "Cancel") + '</button><button class="pl-btn pri" data-a="gsave">' + L("ಗುರಿ ಉಳಿಸಿ", "Save goal") + "</button></div></div>");
    md.querySelector("#pl-gb").addEventListener("change", function () { var b = bookOf(this.value); if (b) { md.querySelector("#pl-gx").value = b.ch.length; if (!md.querySelector("#pl-gn").value) md.querySelector("#pl-gn").value = L(b.t, b.te).replace(/\s*\((Full Book|ಪೂರ್ಣ ಪುಸ್ತಕ)\)/, "") + L(" ಮುಗಿಸುವುದು", ": finish"); } });
  }
  function openSettings() {
    sheet("<h3>" + L("ದಿನದ ಗುರಿ ಮತ್ತು ಪರೀಕ್ಷೆ", "Daily target and exam") + '</h3><p class="s">' + L("ಪ್ರತಿದಿನ ಎಷ್ಟು ಪ್ರಶ್ನೆ ಮತ್ತು ಎಷ್ಟು ಗಂಟೆ ಓದಬೇಕು ಎಂದು ನೀವೇ ನಿರ್ಧರಿಸಿ.", "Decide how many questions and hours you want each day.") + '</p><div class="pl-f"><div class="two">' +
      "<label>" + L("ದಿನಕ್ಕೆ ಪ್ರಶ್ನೆಗಳು", "Questions a day") + '<input id="pl-sq" type="number" min="5" max="1000" value="' + tq() + '"></label><label>' + L("ದಿನಕ್ಕೆ ಗಂಟೆಗಳು", "Hours a day") + '<input id="pl-sh" type="number" min="1" max="16" step="0.5" value="' + th() + '"></label></div>' +
      '<div class="two"><label>' + L("ನನ್ನ ಪರೀಕ್ಷೆ", "My exam") + '<input id="pl-se" maxlength="40" placeholder="KPSC KAS" value="' + esc(P.set.ex || "") + '"></label><label>' + L("ಪರೀಕ್ಷೆಯ ದಿನಾಂಕ", "Exam date") + '<input id="pl-sd" type="date" value="' + esc(P.set.ed || "") + '"></label></div></div>' +
      '<div class="pl-mf" style="margin-top:16px"><small></small><div><button class="pl-btn" data-a="close">' + L("ರದ್ದು", "Cancel") + '</button><button class="pl-btn pri" data-a="ssave">' + L("ಉಳಿಸಿ", "Save") + "</button></div></div>");
  }

  /* ---------- events ---------- */
  function findItem(id) { var o = P.d[day]; return o && o.i[id]; }
  function mine(el) { return el && (root.contains(el) || (md && md.contains(el))); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-a]"); if (!b || !mine(b)) return;
    var a = b.dataset.a, id = b.dataset.id, it;
    if (a === "go") {
      it = findItem(id); if (it && it.rd) { var r = get("daksha-read"); r[it.rd] = Date.now(); put("daksha-read", r); }
      return;                                                     /* the link opens normally */
    }
    e.preventDefault();
    if (a === "tab") { view = b.dataset.v; render(); window.scrollTo(0, 0); }
    else if (a === "day") { day = b.dataset.d; render(); }
    else if (a === "tick") {
      it = findItem(id); if (!it) return;
      it.d = it.d ? 0 : Date.now(); it.au = 0; it.at = Date.now(); save(); render(); if (it.d) evTrack("plan-done");
      if (it.d) toast(items(day).every(function (x) { return x.d; }) ? L("🎉 ಅದ್ಭುತ! ಈ ದಿನದ ಸಂಪೂರ್ಣ ಯೋಜನೆ ಮುಗಿದಿದೆ.", "🎉 Brilliant! The whole plan for the day is done.") : L("✔ ಒಳ್ಳೆಯದು! ಇದನ್ನು ಮುಗಿದಿದೆ ಎಂದು ದಾಖಲಿಸಲಾಗಿದೆ.", "✔ Well done! Marked as done."));
    }
    else if (a === "edit") { it = findItem(id); if (it) openAdd(it); }
    else if (a === "add") { openAdd(); }
    else if (a === "close") close();
    else if (a === "kind") { A.k = b.dataset.k; A.pick = null; A.bk = null; A.q = ""; A.col = null; paintAdd(); }
    else if (a === "bk") { A.bk = b.dataset.s || null; A.pick = null; A.q = ""; paintAdd(); }
    else if (a === "pick") { A.pick = +b.dataset.i; md.querySelectorAll(".pl-pi").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }
    else if (a === "col") { A.col = A.col === b.dataset.c ? null : b.dataset.c; md.querySelectorAll(".pl-cols button").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.c === A.col); }); }
    else if (a === "custom") {
      var inp = md.querySelector("#pl-cn"), n = inp.value.trim(); if (!n) { inp.focus(); toast(L("ಮೊದಲು ಹೆಸರು ಬರೆಯಿರಿ.", "Write a name first.")); return; }
      var mid = "m" + uid(); P.my[mid] = { k: A.k, n: n, at: Date.now() }; save(); A.q = ""; A.bk = null; A.pick = null; paintAdd();
      PICK.forEach(function (x, i) { if (x.it && x.it.mine && x.it.n === n && A.pick == null) A.pick = i; }); paintAdd();
      toast(L("✔ “" + n + "” ನಿಮ್ಮ ಪಟ್ಟಿಗೆ ಸೇರಿದೆ. ಮುಂದಿನ ಬಾರಿಯೂ ಇರುತ್ತದೆ.", "✔ “" + n + "” is saved in your list for next time."));
    }
    else if (a === "put") {
      if (A.pick == null || !PICK[A.pick] || !PICK[A.pick].it) { toast(L("ಮೊದಲು ಪಟ್ಟಿಯಿಂದ ಒಂದನ್ನು ಆರಿಸಿ.", "Pick one from the list first.")); return; }
      var f = readForm(), x = JSON.parse(JSON.stringify(PICK[A.pick].it));
      x.t = f.t; x.m = f.m; if (f.nt) x.nt = f.nt; if (A.col) x.c = A.col;
      addItem(x, day, f.r); save(); close(); view = "day"; render(); toast(L("✔ ನಿಮ್ಮ ಯೋಜನೆಗೆ ಸೇರಿಸಲಾಗಿದೆ.", "✔ Added to your plan."));
    }
    else if (a === "save") {
      it = A.edit; var f2 = readForm(); it.t = f2.t; it.m = f2.m; it.nt = f2.nt; if (A.col) it.c = A.col; else delete it.c;
      if (f2.en && f2.en !== name(it)) { it.n = f2.en; delete it.ne; }
      it.at = Date.now(); save(); close(); render();
    }
    else if (a === "del" || a === "delall") {
      it = A.edit; it.x = 1; it.at = Date.now();
      if (a === "delall" && it.rp && P.rep[it.rp]) {
        P.rep[it.rp].x = 1; P.rep[it.rp].at = Date.now();
        Object.keys(P.d).forEach(function (s) { if (s > day && P.d[s].i) Object.keys(P.d[s].i).forEach(function (k) { var y = P.d[s].i[k]; if (y.rp === it.rp && !y.d) { y.x = 1; y.at = Date.now(); } }); });
      }
      save(); close(); render(); toast(L("ಅಳಿಸಲಾಗಿದೆ.", "Deleted."));
    }
    else if (a === "copy") {
      var from = addDays(day, -1); seed(from); var src = items(from);
      if (!src.length) { toast(L("ಹಿಂದಿನ ದಿನ ಯಾವುದೇ ಯೋಜನೆ ಇರಲಿಲ್ಲ.", "There was no plan the day before.")); return; }
      var have = {}; items(day).forEach(function (y) { have[y.t + "|" + y.n] = 1; }); var c = 0;
      src.forEach(function (y) { if (y.rp || have[y.t + "|" + y.n]) return; var z = JSON.parse(JSON.stringify(y)); delete z.sc; delete z.au; delete z.rp; addItem(z, day, ""); c++; });
      save(); render(); toast(c ? L("✔ ಹಿಂದಿನ ದಿನದ " + c + " ಕೆಲಸಗಳನ್ನು ಸೇರಿಸಲಾಗಿದೆ.", "✔ Added " + c + " tasks from the day before.") : L("ಅವು ಈಗಾಗಲೇ ಯೋಜನೆಯಲ್ಲಿವೆ.", "They are already in the plan."));
    }
    else if (a === "hab") {
      var o = dayOf(day), cur = o.h[id] && o.h[id].v; o.h[id] = { v: cur ? 0 : 1, at: Date.now() }; save(); b.setAttribute("aria-pressed", !cur); if (!cur) evTrack("plan-habit");
      HIST = null; var side = root.querySelector(".pl-side"); if (side) side.innerHTML = progressCard() + targetCard() + habitCard() + heatCard() + weekCard();
    }
    else if (a === "habadd") {
      sheet("<h3>" + L("ನನ್ನ ಅಭ್ಯಾಸ", "My habit") + '</h3><p class="s">' + L("ಪ್ರತಿದಿನ ಮಾಡಲು ಬಯಸುವ ಒಂದು ಸಣ್ಣ ಅಭ್ಯಾಸ ಬರೆಯಿರಿ.", "Write a small habit you want to do every day.") + '</p><input class="pl-in" id="pl-hn" maxlength="40" autofocus placeholder="' +
        L("ಉದಾ. ಬೆಳಿಗ್ಗೆ 5 ಗಂಟೆಗೆ ಎದ್ದೆ", "e.g. Woke up at 5 am") + '"><input class="pl-in" id="pl-he" maxlength="4" placeholder="' + L("ಎಮೋಜಿ (ಬೇಕಿದ್ದರೆ) ⭐", "Emoji (optional) ⭐") + '">' +
        '<p class="s">' + L("ಬೇಡವಾದ ಅಭ್ಯಾಸವನ್ನು ತೆಗೆಯಲು ಕೆಳಗೆ ಒತ್ತಿ:", "Tap a habit below to remove it:") + "</p><div class=\"pl-hab\" style=\"margin-bottom:14px\">" +
        habits().map(function (h) { return '<button class="pl-hb" data-a="habdel" data-id="' + esc(h.id) + '"><span class="e">' + h.e + "</span>" + esc(h.n) + " ✕</button>"; }).join("") + "</div>" +
        '<div class="pl-mf"><small></small><div><button class="pl-btn" data-a="close">' + L("ಮುಚ್ಚಿ", "Close") + '</button><button class="pl-btn pri" data-a="habsave">' + L("ಸೇರಿಸಿ", "Add") + "</button></div></div>");
    }
    else if (a === "habsave") {
      var hn = md.querySelector("#pl-hn").value.trim(); if (!hn) { md.querySelector("#pl-hn").focus(); return; }
      P.hb["h" + uid()] = { n: hn, e: md.querySelector("#pl-he").value.trim() || "⭐", at: Date.now() }; save(); close(); render(); toast(L("✔ ನಿಮ್ಮ ಹೊಸ ಅಭ್ಯಾಸ ಸೇರಿದೆ.", "✔ Your new habit is added."));
    }
    else if (a === "habdel") { var hb = P.hb[id] || {}; hb.x = 1; hb.at = Date.now(); P.hb[id] = hb; save(); b.remove(); render(); }
    else if (a === "mood") { var o2 = dayOf(day); o2.md = { v: +b.dataset.v, at: Date.now() }; save(); root.querySelectorAll(".pl-mood button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }
    else if (a === "weak") {
      var ch = +b.dataset.ch, t = null; (CAT.tests || []).forEach(function (x) { if (x[0] === "ch-" + ch) t = x; });
      if (t) { var tm = addDays(today(), 1); seed(tm); addItem({ t: "18:00", m: 30, k: "test", n: t[1], ne: t[2], u: t[4], h: t[0], bs: t[5], qn: t[3] }, tm, ""); save(); toast(L("✔ ನಾಳೆಯ ಯೋಜನೆಗೆ ಸೇರಿಸಲಾಗಿದೆ (ಸಂಜೆ 6).", "✔ Added to tomorrow (6 pm).")); }
    }
    else if (a === "tpl") {
      var tp = null; TPL.forEach(function (x) { if (x.id === b.dataset.id) tp = x; }); if (!tp) return;
      sheet("<h3>" + L(tp.n[0], tp.n[1]) + '</h3><p class="s">' + L(tp.s[0], tp.s[1]) + '</p><div class="pl-f"><label>' + L("ಯಾವ ದಿನಕ್ಕೆ?", "For which day?") + '<select id="pl-td"><option value="' + today() + '">' + L("ಇಂದು", "Today") + '</option><option value="' + addDays(today(), 1) + '">' + L("ನಾಳೆ", "Tomorrow") + "</option></select></label>" +
        "<label>" + L("ಪುನರಾವರ್ತನೆ", "Repeat") + '<select id="pl-tr"><option value="d">' + L("ಪ್ರತಿದಿನ", "Every day") + '</option><option value="6">' + L("ಸೋಮ–ಶನಿ", "Mon–Sat") + '</option><option value="w">' + L("ವಾರಕ್ಕೊಮ್ಮೆ", "Once a week") + '</option><option value="">' + L("ಆ ದಿನ ಮಾತ್ರ", "That day only") + "</option></select></label></div>" +
        '<div class="pl-mf" style="margin-top:16px"><small>' + L("ಆ ದಿನ ಈಗಾಗಲೇ ಇರುವ ಕೆಲಸಗಳು ಹಾಗೆಯೇ ಇರುತ್ತವೆ.", "Tasks already planned for that day stay.") + '</small><div><button class="pl-btn" data-a="close">' + L("ರದ್ದು", "Cancel") + '</button><button class="pl-btn pri" data-a="tplgo" data-id="' + tp.id + '">' + L("ಯೋಜನೆಗೆ ಸೇರಿಸಿ", "Add to plan") + "</button></div></div>");
    }
    else if (a === "tplgo") {
      var tp2 = null; TPL.forEach(function (x) { if (x.id === b.dataset.id) tp2 = x; });
      var sd = md.querySelector("#pl-td").value, rp = md.querySelector("#pl-tr").value, nAdd = 0; seed(sd);
      tp2.it.forEach(function (x) {
        var y = tplItem(x); if (!y) return;
        if (rp && x.nx) { y.nx = x.nx; if (x.nt === "test") y.nt2 = 1; }
        addItem(y, sd, rp); nAdd++;
      });
      save(); close(); view = "day"; day = sd; render();
      toast(nAdd ? L("✔ “" + tp2.n[0] + "” ಯೋಜನೆಗೆ ಸೇರಿದೆ.", "✔ “" + tp2.n[1] + "” added to your plan.") : L("ಈ ಪುಸ್ತಕದ ಎಲ್ಲ ಅಧ್ಯಾಯಗಳು ಮುಗಿದಿವೆ!", "You have finished every chapter of this book!"));
    }
    else if (a === "goal") openGoal();
    else if (a === "gty") { G.ty = b.dataset.k; md.querySelectorAll(".pl-gt button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); md.querySelector("#pl-gbl").hidden = G.ty !== "ch"; }
    else if (a === "gsave") {
      var gn = md.querySelector("#pl-gn").value.trim(); if (!gn) { md.querySelector("#pl-gn").focus(); toast(L("ಗುರಿಯ ಹೆಸರು ಬರೆಯಿರಿ.", "Write a goal name.")); return; }
      P.g["g" + uid()] = { t: gn, ty: G.ty, s: G.ty === "ch" ? md.querySelector("#pl-gb").value : "", n: Math.max(1, +md.querySelector("#pl-gx").value || 1), by: md.querySelector("#pl-gd").value || "", c: today(), v: 0, at: Date.now() };
      save(); close(); render(); toast(L("✔ ನಿಮ್ಮ ಹೊಸ ಗುರಿ ಉಳಿಸಲಾಗಿದೆ.", "✔ Your new goal is saved."));
    }
    else if (a === "gv") { var g = P.g[id]; g.v = Math.max(0, (+g.v || 0) + +b.dataset.v); g.at = Date.now(); save(); render(); }
    else if (a === "gdel") { if (!confirm(L("ಈ ಗುರಿಯನ್ನು ಅಳಿಸಬೇಕೇ?", "Delete this goal?"))) return; P.g[id].x = 1; P.g[id].at = Date.now(); save(); render(); }
    else if (a === "settings") openSettings();
    else if (a === "ssave") {
      P.set = { q: Math.max(5, +md.querySelector("#pl-sq").value || 50), h: Math.max(1, +md.querySelector("#pl-sh").value || 6), ex: md.querySelector("#pl-se").value.trim(), ed: md.querySelector("#pl-sd").value, at: Date.now() };
      save(); close(); render();
    }
  });
  document.addEventListener("input", function (e) {
    var t = e.target; if (!mine(t)) return;
    if (t.id === "pl-q") { A.q = t.value; A.pick = null; md.querySelector("#pl-pick").innerHTML = pickHtml(); }
    if (t.dataset.a === "hrs") { var o = dayOf(day); o.hr = { v: +t.value, at: Date.now() }; var hv = root.querySelector("#pl-hv"); if (hv) hv.textContent = t.value + L(" ಗಂಟೆ", " h"); }
  });
  root.addEventListener("change", function (e) { if (e.target.dataset.a === "hrs") { if (+e.target.value) evTrack("plan-habit"); save(); render(); } });
  document.addEventListener("keydown", function (e) {
    if (!mine(e.target)) return;
    if (e.key === "Enter" && e.target.id === "pl-cn") { e.preventDefault(); md.querySelector('[data-a="custom"]').click(); }
    if ((e.key === "Enter" || e.key === " ") && e.target.dataset.a === "edit") { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  /* back from a test or game: tick it at once */
  window.addEventListener("pageshow", function (e) { if (e.persisted) { load(); render(); } });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !md) { load(); render(); } });

  load();
  if (/^#(goals|tpl)$/.test(location.hash)) view = location.hash.slice(1);
  render();
  fetch("/data/plan-catalog.json" + (TAG ? "?v=" + TAG : "")).then(function (r) { return r.json(); }).then(function (c) {
    CAT = c; render(); if (md && A) paintAdd();
  }).catch(function () { CAT = { books: [], tests: [] }; render(); });
})();
