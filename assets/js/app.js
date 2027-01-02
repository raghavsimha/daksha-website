/* Daksha app shell (/app/): Home · Study · Revise · Profile (+ Search, Downloads, Welcome).
   Everything shown comes from the same content files as the website (data/*.json, tests*.js) and from the
   student's own device data (assets/js/learn.js). No placeholder numbers: a new student sees empty states. */
(function () {
  var D = window.D, L = window.LEARN, esc = D.esc, safe = D.safe, ic = D.icon;
  var V = document.getElementById("aview");
  var EXAMS = [["upsc", "UPSC ನಾಗರಿಕ ಸೇವೆ", "UPSC Civil Services", "UPSC CSE Prelims"], ["kas", "KPSC KAS", "KPSC KAS", "KAS Prelims"],
    ["groupc", "KEA ಗ್ರೂಪ್ C", "KEA Group C"], ["fdasda", "FDA / SDA", "FDA / SDA", "KPSC FDA"], ["vao", "ಗ್ರಾಮ ಆಡಳಿತ ಅಧಿಕಾರಿ (VAO)", "VAO"],
    ["psi", "PSI / ಪೊಲೀಸ್ ಕಾನ್‌ಸ್ಟೆಬಲ್", "PSI / Police Constable", "KEA PSI"], ["forest", "ಫಾರೆಸ್ಟ್ ಗಾರ್ಡ್ ಪರೀಕ್ಷೆಗಳು", "Forest Guard exams"],
    ["ieo", "ಕೈಗಾರಿಕಾ ವಿಸ್ತರಣಾಧಿಕಾರಿ", "Industrial Extension Officer"], ["other", "ಇತರ ಸ್ಪರ್ಧಾತ್ಮಕ ಪರೀಕ್ಷೆಗಳು", "Other competitive exams"]];
  var data = {};                               // cached JSON: pdfs, maps, ca

  /* ---------- helpers ---------- */
  function P() { return L.prefs(); }
  /* App interface is English-only (owner's decision 2026-12-05); study content stays Kannada.
     Labels keep their Kannada text in the calls so a language option can come back later. */
  function T(kn, en) { return esc(en); }       // HTML label
  function Tp(kn, en) { return en; }           // plain text (attributes, titles)
  function load(name) {
    if (data[name]) return Promise.resolve(data[name]);
    return D.json("/data/" + name + ".json").then(function (d) { data[name] = d; return d; });
  }
  function fdate(d) { var x = new Date(String(d).slice(0, 10) + "T00:00:00"); return isNaN(x) ? String(d) : x.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }   // English dates in the app
  function num(n) { return n == null ? "—" : Number(n).toLocaleString("en-IN"); }
  function svg(path) { return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>"; }
  var IC = {
    book: '<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>',
    pyq: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', test: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    ca: '<path d="M4 4h12v16H6a2 2 0 0 1-2-2z"/><path d="M16 8h4v10a2 2 0 0 1-2 2"/><path d="M8 8h4M8 12h4M8 16h3"/>',
    rev: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M12 8v4l2.5 2"/>',
    dl: '<path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/>', video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    fire: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', chat: '<path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3 3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3 3 3 0 0 1-3-3"/>'
  };
  function greet() { var h = +new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" });
    return h < 12 ? ["ಶುಭೋದಯ", "Good morning"] : h < 17 ? ["ಶುಭ ಮಧ್ಯಾಹ್ನ", "Good afternoon"] : ["ಶುಭ ಸಂಜೆ", "Good evening"]; }
  function ago(ts) {
    var d = Math.floor((Date.now() - ts) / 864e5);
    return d <= 0 ? Tp("ಇಂದು", "today") : d === 1 ? Tp("ನಿನ್ನೆ", "yesterday") : d + Tp(" ದಿನಗಳ ಹಿಂದೆ", " days ago");
  }
  function head(kn, en, back) {
    return '<div class="ahead">' + (back ? '<a class="aback" href="' + back + '" aria-label="ಹಿಂದೆ · Back">' + svg(IC.back) + "</a>" : "") + "<h1>" + T(kn, en) + "</h1></div>";
  }
  function row(href, icon, kn, en, sub, extra) {
    return '<a class="arow" href="' + href + '"><span class="ai">' + svg(icon) + "</span><span class=\"at\"><b>" + T(kn, en) + "</b>" +
      (sub ? "<small>" + sub + "</small>" : "") + "</span>" + (extra || "") + svg(IC.chev) + "</a>";
  }

  /* chapter id → name, from the library data (same ids as the tests: KA 1–29, India 101–118, Land Reforms parts 201–204) */
  var CHN = {};
  function chapterNames(pdfs) {
    (pdfs.items || []).forEach(function (b) {
      if (/-english$/.test(b.slug || "")) return;          /* same chapter ids as the Kannada edition, which has both names */
      (b.chapters || []).forEach(function (c) {
        var id = +c.test || (+b.ch_offset || 0) + c.n;
        if (c.test) { if (!CHN[id]) CHN[id] = { kn: "ಭೂ ಸುಧಾರಣೆ · ಭಾಗ " + ["", "ಎ", "ಬಿ", "ಸಿ", "ಡಿ"][id - 200], en: "Land Reforms · Part " + "ABCD"[id - 201] }; }
        else CHN[id] = { kn: (id > 2200 && id < 2300 ? "ಯೋಜನೆಗಳು " + (id - 2200) : id > 2100 && id < 2200 ? "ಆರ್ಥಿಕತೆ " + (id - 2100) : id > 2000 && id < 2100 ? "Static GK · " + (id - 2000) : id > 1900 && id < 2000 ? "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ 2026 · " + (id - 1900) : id > 1700 && id < 1800 ? "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ " + (id - 1700) : id > 1500 && id < 3000 ? "ಸಾಮಾನ್ಯ ಜ್ಞಾನ " + (id - 1500) : id > 1400 ? "ರಾಜ್ಯವ್ಯವಸ್ಥೆ " + (id - 1400) : id > 1300 ? "ಕರ್ನಾಟಕ ಇತಿಹಾಸ " + (id - 1300) : id > 1200 ? "ಆಧುನಿಕ " + (id - 1200) : id > 1100 ? "ಮಧ್ಯಕಾಲೀನ " + (id - 1100) : id > 1000 ? "ಪ್ರಾಚೀನ " + (id - 1000) : id > 800 ? "ಕಂಪ್ಯೂಟರ್ " + (id - 800) : id > 700 ? "English " + (id - 700) : id > 600 ? "ಕನ್ನಡ " + (id - 600) : id > 500 ? "ಪಂಚಾಯತ್ " + (id - 500) : id > 400 ? "ವಿಜ್ಞಾನ " + (id - 400) : id > 100 ? "ಭಾರತ " + (id - 100) : id) + ". " + c.title, en: c.title_en || "" };
      });
    });
  }
  function chName(id) { if (id > 2700 && id < 2800) { var mc = CHN[id - 1000]; return "CDS / CSAT · " + (id === 2799 ? Tp("ಮಿಶ್ರ ಅಭ್ಯಾಸ", "Mixed practice") : mc ? Tp(mc.kn.replace(/^\D*/, ""), mc.en) : Tp("ಅಧ್ಯಾಯ ", "Chapter ") + (id - 2700)); } if (id > 300 && id < 400) return "UPSC " + (2000 + id % 100) + " · GS I"; if (id > 1800 && id < 1900) { var gt = (window.TESTS || []).filter(function (t) { return t.ch === id; })[0]; return Tp("ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ · ", "General Science · ") + "PCB".charAt(Math.floor((id - 1800) / 30)) + (id - 1800) % 30 + (gt ? ". " + Tp(gt.title, gt.en || gt.title) : ""); } var f = L.seriesNames[id]; if (f) return (id > 4800 ? Tp("ಮಹಿಳಾ ಮೇಲ್ವಿಚಾರಕಿ · ", "Women Supervisor · ") : id > 4500 ? "GPSTR · " : id > 4300 ? "FDA · SDA · " : id > 4100 ? "GPSTR · " : id > 4000 ? "JE Civil · " : id > 3900 ? "AO/AAO · " : id > 3700 ? "GPSTR · " : id > 3600 ? "IEO · " : Tp("ಬೀಟ್ ಫಾರೆಸ್ಟರ್ · ", "Beat Forester · ")) + Tp(f[0], f[1]); var c = CHN[id]; return c ? Tp(c.kn, c.en || c.kn) : Tp("ಅಧ್ಯಾಯ ", "Chapter ") + id; }

  /* ---------- router ---------- */
  var VIEWS = { home: home, study: study, revise: revise, profile: profile, search: search, downloads: downloads, welcome: welcome, stats: perf, saved: saved, notices: noticesView };
  function route() {
    var h = location.hash.replace(/^#/, "").split("?")[0] || "home";
    if (h === "home" && !P().onboarded) h = "welcome";
    (VIEWS[h] || home)();
    D.markTab();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  /* ---------- Home ---------- */
  function home() {
    var g = greet(), S = L.stats(), R = L.revision(), DY = window.DAILY, streak = DY ? DY.streak() : 0, dd = DY && DY.done();
    var pend = R.due.length + R.overdue.length, ex = (P().exams || []).map(function (k) { var e = EXAMS.find(function (x) { return x[0] === k; }); return e ? e[2] : ""; }).filter(Boolean);
    var html = '<section class="ahero"><p class="hi">' + T(g[0], g[1]) + "</p><h1>" + T("ಇಂದು ಏನು ಓದೋಣ?", "What shall we study today?") + "</h1>" +
      (ex.length ? '<p class="goal">' + svg(IC.target) + esc(ex.join(" · ")) + "</p>" : "") +
      '<a class="asearch" href="#search">' + ic("search") + "<span>" + Tp("ಪುಸ್ತಕ, ಅಧ್ಯಾಯ, PYQ, ನಕ್ಷೆ ಹುಡುಕಿ…", "Search books, chapters, PYQs, maps…") + "</span></a></section>";

    /* preparation summary: real device data only */
    if (S.answered || S.tests || streak) {
      html += '<section class="acard stats"><div class="srow">' +
        stat(streak, "ದಿನಗಳ ಸರಣಿ", "day streak", "🔥") + stat(S.answered, "ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆ", "answered") +
        stat(S.acc == null ? null : S.acc + "%", "ನಿಖರತೆ", "accuracy") + stat(S.tests, "ಟೆಸ್ಟ್ ಮುಗಿದಿದೆ", "tests done") +
        '</div><a class="more stlink" href="#stats">' + Tp("ಪೂರ್ಣ ವಿಶ್ಲೇಷಣೆ", "Full analysis") + " →</a>" + (pend ? '<a class="pendbar" href="#revise">' + svg(IC.rev) + "<span>" + pend + " " + Tp("ಪ್ರಶ್ನೆಗಳು ಇಂದು ಪುನರಾವರ್ತನೆಗೆ ಬಾಕಿ", "questions due for revision today") + "</span>" + svg(IC.chev) + "</a>" : "") + "</section>";
    } else {
      html += '<section class="acard empty-st"><b>' + T("ನಿಮ್ಮ ಪ್ರಯಾಣ ಇಲ್ಲಿಂದ ಆರಂಭ", "Your journey starts here") + "</b><p>" +
        T("ಮೊದಲ ಟೆಸ್ಟ್ ಬರೆದ ನಂತರ ನಿಮ್ಮ ಅಂಕ, ನಿಖರತೆ ಮತ್ತು ಪುನರಾವರ್ತನೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.", "Your score, accuracy and revision plan appear here after your first test.") +
        '</p><div class="flow3"><span>① ' + Tp("ಓದಿ", "Study") + "</span><i>→</i><span>② " + Tp("ಟೆಸ್ಟ್", "Test") + "</span><i>→</i><span>③ " + Tp("ಪುನರಾವರ್ತನೆ", "Revise") + "</span></div></section>";
    }

    html += '<div id="sgn"></div>';             // optional Google sign-in prompt (filled by account.js when sign-in is switched on)

    /* continue learning */
    var ip = L.inprog(), rec = L.recent().slice(0, 3), cont = "";
    if (ip && ip.qs) {
      var a = ip.ans.filter(function (x) { return x != null; }).length;
      cont += '<a class="cont" href="/tests#resume"><span class="ci t">' + svg(IC.test) + '</span><span class="ct"><small>' + Tp("ಅಪೂರ್ಣ ಟೆಸ್ಟ್", "Unfinished test") + "</small><b>" + esc(ip.title) +
        '</b><span class="mini"><i style="width:' + Math.round(100 * a / ip.qs.length) + '%"></i></span><small>' + a + " / " + ip.qs.length + "</small></span><span class=\"go\">" + Tp("ಮುಂದುವರಿಸಿ", "Resume") + "</span></a>";
    }
    rec.forEach(function (r) {
      cont += '<a class="cont" href="' + safe(r.url) + '"' + (r.k === "pdf" ? ' target="_blank" rel="noopener"' : "") + '><span class="ci">' + svg(r.k === "pdf" ? IC.book : IC.test) +
        '</span><span class="ct"><small>' + (r.k === "pdf" ? Tp("ಕೊನೆಯ ಬಾರಿ ಓದಿದ್ದು", "Last read") : Tp("ಕೊನೆಯ ಟೆಸ್ಟ್", "Last test")) + " · " + ago(r.at) + "</small><b>" + esc(r.title) + "</b>" +
        (r.sub ? "<small>" + esc(r.sub) + "</small>" : "") + '</span><span class="go">' + (r.k === "pdf" ? Tp("ಓದಿ", "Open") : Tp("ಮತ್ತೆ", "Again")) + "</span></a>";
    });
    if (cont) html += sec("ಮುಂದುವರಿಸಿ", "Continue learning") + '<div class="conts">' + cont + "</div>";

    /* today's challenge (same 10 questions for everyone, from daily.js) */
    if (DY) {
      html += sec("ಇಂದಿನ ಸವಾಲು", "Today's challenge") + '<a class="acard chal" href="/tests#daily"><div><small>' + DY.prettyDate(DY.today(), true) + "</small><b>" +
        T("ದೈನಂದಿನ PYQ ಟೆಸ್ಟ್", "Daily PYQ quiz") + "</b><span>" + DY.N + " " + Tp("ಪ್ರಶ್ನೆಗಳು · ಸುಮಾರು 10 ನಿಮಿಷ", "questions · about 10 min") + "</span>" + DY.weekHtml(true) + "</div>" +
        '<div class="cr">' + (dd ? '<b class="ok">✓ ' + dd.r + "/" + dd.n + "</b><span>" + Tp("ಮುಗಿದಿದೆ", "Done") + "</span>" : '<span class="btn btn-gold btn-sm">' + Tp("ಆರಂಭಿಸಿ", "Start") + " →</span>") + "</div></a>";
    }

    /* exam-wise test series (/series/) */
    html += sec("ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್ ಸರಣಿ", "Exam-wise test series") + '<a class="acard chal" href="/series/"><div><small>GPSTR · KEA</small><b>' + T("ಮಹಿಳಾ ಮೇಲ್ವಿಚಾರಕಿ 25 ಟೆಸ್ಟ್ · FDA · SDA 28 · GPSTR 125 · IEO 45 · JE ಸಿವಿಲ್ 25 · ಕೃಷಿ ಅಧಿಕಾರಿ 25", "Women Supervisor 25 tests · FDA · SDA 28 · GPSTR 125 · IEO 45 · JE Civil 25 · Agriculture Officer 25") +
      "</b><span>" + Tp("ಬಲ–ದೌರ್ಬಲ್ಯ ಗ್ರಾಫ್ ಸಹಿತ", "With strength and weakness graphs") + '</span></div><div class="cr"><span class="btn btn-gold btn-sm">' + Tp("ತೆರೆಯಿರಿ", "Open") + " →</span></div></a>";

    /* Mind Gym: a short memory game on exam facts (/mind/, assets/js/mind.js) */
    var MG = L.get("daksha-mind", {}) || {}, MGn = Object.keys(MG.L || {}).filter(function (k) { return MG.L[k] > 0; }).length;   // levels cleared
    html += sec("ಮೈಂಡ್ ಜಿಮ್", "Mind Gym") + '<a class="acard chal mind" href="/mind/"><div><small>' + Tp("700 ಹಂತಗಳು · 7 ಲೋಕಗಳು", "700 levels · 7 worlds") + "</small><b>" +
      T("ಹಂತಗಳ ಪಯಣ · ಬಾಸ್ ಸುತ್ತುಗಳು", "Level Journey · Boss rounds") + "</b><span>" + Tp("ಮಿಂಚಿನ ಸುತ್ತು, ಮೆಮೊರಿ ಮ್ಯಾಚ್ ಮತ್ತು ಇನ್ನಷ್ಟು · 2 ನಿಮಿಷ", "Rapid Fire, Memory Match and more · 2 min") + "</span></div>" +
      '<div class="cr">' + (MGn ? '<b class="ok">🧠 ' + MGn + "/700</b><span>" + Tp("ಹಂತಗಳು", "levels") + "</span>" : '<span class="btn btn-gold btn-sm">' + Tp("ಆಡಿ", "Play") + " →</span>") + "</div></a>";

    /* quick access: only sections that have real content */
    var Q = [["/library/", IC.book, "ಉಚಿತ ಪುಸ್ತಕಗಳು", "Free books"], ["/pyq/" + pyqHash(), IC.pyq, "PYQ ಬ್ಯಾಂಕ್", "PYQ bank"], ["/tests", IC.test, "ಟೆಸ್ಟ್ ಸರಣಿ", "Test series"],
      window.DUI && DUI.on ? ["/maps/pro/", IC.map, "ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ", "Daksha Map Pro"] : ["/maps/", IC.map, "ನಕ್ಷೆ ಅಕಾಡೆಮಿ", "Map Academy"], ["/current-affairs/", IC.ca, "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ", "Current affairs"], ["#revise", IC.rev, "ಸ್ಮಾರ್ಟ್ ಪುನರಾವರ್ತನೆ", "Smart Revision"],
      ["/videos/", IC.video, "ವಿಡಿಯೋ ಪಾಠಗಳು", "Video lessons"], ["/mind/", IC.brain, "ಮೈಂಡ್ ಜಿಮ್", "Mind Gym"]];   // Downloads stays in Study + Profile
    html += sec("ತ್ವರಿತ ಪ್ರವೇಶ", "Quick access") + '<div class="qgrid">' + Q.map(function (q) {
      return '<a href="' + q[0] + '"><span>' + svg(q[1]) + "</span><b>" + T(q[2], q[3]) + "</b></a>";
    }).join("") + "</div>";

    html += '<div id="ntc"></div>' + sec("ಹೊಸದಾಗಿ ಸೇರಿದ್ದು", "Recent updates") + '<div id="upd"><div class="skel" style="height:140px"></div></div>' +
      '<p class="brand-line">Study Smarter · Test Regularly · Revise Scientifically · Learn Freely</p>' +
      '<p class="muted small" style="text-align:center;margin:4px 0 0;font-size:.72rem;line-height:1.5">' +
      T("ಸ್ವತಂತ್ರ ಖಾಸಗಿ ಆ್ಯಪ್ · ಸರ್ಕಾರಿ ಆ್ಯಪ್ ಅಲ್ಲ · UPSC, KPSC, KEA ಜೊತೆ ಸಂಬಂಧವಿಲ್ಲ", "Independent private app · Not a government app · Not affiliated with UPSC, KPSC or KEA") +
      ' · <a href="/disclaimer/">' + T("ಹಕ್ಕು ನಿರಾಕರಣೆ", "Disclaimer") + "</a></p>";
    V.innerHTML = html;
    document.title = "ದಕ್ಷ ಸಿವಿಲ್ಸ್ ಪ್ರೆಪ್ · Daksha app";

    Promise.all([load("pdfs"), load("current-affairs").catch(function () { return {}; })]).then(function (r) {
      var books = (r[0].items || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 4);
      var mon = ((r[1] || {}).monthly || []).slice().sort(function (a, b) { return String(b.month).localeCompare(String(a.month)); })[0];
      var el = document.getElementById("upd"); if (!el) return;
      el.innerHTML = '<div class="hscroll">' + books.map(function (b) {
        var fresh = b.date && Date.now() - new Date(b.date) < 21 * 864e5;
        return '<a class="ucard" href="/library/#' + esc(b.slug || "") + '"><span class="uc">' + (b.cover ? '<img src="' + safe(b.cover) + '" alt="" loading="lazy" width="120" height="160">' : svg(IC.book)) +
          (fresh ? '<i class="new">' + Tp("ಹೊಸದು", "New") + "</i>" : "") + "</span><b>" + esc(b.title) + "</b><small>" + esc(b.category || "") + (b.date ? " · " + fdate(b.date) : "") + "</small></a>";
      }).join("") + "</div>" + (mon ? row("/current-affairs/", IC.ca, mon.title, mon.title, Tp("ಮಾಸಿಕ ಪ್ರಚಲಿತ PDF", "Monthly current affairs PDF") + (mon.size ? " · " + esc(mon.size) : "")) : "");
    }).catch(function () { var el = document.getElementById("upd"); if (el) el.innerHTML = offlineNote(); });
    if (!L.get("daksha-acct", null) && !(+localStorage.getItem("daksha-sgn") > Date.now()) && L.acct && navigator.onLine !== false)
      L.acct().then(function (A) { var el = document.getElementById("sgn"); if (el && A && A.nudge) A.nudge(el, T, Tp, S.answered || 0); }, function () {});
    notices().then(function (L2) {
      var el = document.getElementById("ntc"); if (!el || !L2.length) return;
      el.innerHTML = sec("ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆಗಳು", "Exam notices", '<a class="more" href="#notices">' + Tp("ಎಲ್ಲಾ", "All") + " →</a>") + L2.slice(0, 3).map(notice).join("");
    });
  }

  /* ---------- exam notices (data/notices.json, edited in /admin; nothing shows while it is empty) ---------- */
  function notices() {
    return load("notices").then(function (d) {
      return (d.items || []).filter(function (n) { return n && n.title && /^https:\/\//.test(n.link || ""); })
        .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    }).catch(function () { return []; });
  }
  function notice(n) {
    var open = n.last_date && String(n.last_date).slice(0, 10) >= L.today();
    return '<a class="acard ntc" href="' + safe(n.link) + '" target="_blank" rel="noopener" data-ext><small>' + esc(n.exam || "") + (n.date ? " · " + fdate(n.date) : "") + "</small><b>" + esc(n.title) + "</b>" +
      (n.summary ? "<p>" + esc(n.summary) + "</p>" : "") + '<span class="nd">' +
      (n.last_date ? '<i class="' + (open ? "open" : "shut") + '">' + Tp("ಕೊನೆಯ ದಿನಾಂಕ", "Last date") + ": " + fdate(n.last_date) + (open ? "" : " · " + Tp("ಮುಗಿದಿದೆ", "closed")) + "</i>" : "") +
      (n.exam_date ? "<i>" + Tp("ಪರೀಕ್ಷೆ", "Exam") + ": " + esc(n.exam_date) + "</i>" : "") + "<i>" + Tp("ಅಧಿಕೃತ ಮೂಲ", "Official source") + " ↗</i></span></a>";
  }
  function noticesView() {
    V.innerHTML = head("ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆಗಳು", "Exam notices", "#home") + '<div id="nl"><div class="skel" style="height:140px"></div></div>';
    document.title = Tp("ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆಗಳು", "Exam notices") + " · Daksha";
    notices().then(function (L2) {
      var el = document.getElementById("nl"); if (!el) return;
      el.innerHTML = L2.length ? '<p class="lede">' + T("ವಿವರಗಳಿಗೆ ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಅಧಿಸೂಚನೆಯನ್ನು ಓದಿ.", "Always read the official notification for details.") + "</p>" + L2.map(notice).join("")
        : '<div class="acard muted">' + T("ಸದ್ಯಕ್ಕೆ ಯಾವುದೇ ಅಧಿಸೂಚನೆ ಇಲ್ಲ.", "No notices right now.") + "</div>";
    });
  }
  function stat(v, kn, en, pre) { return '<div class="kv"><b>' + (pre && v ? pre + " " : "") + (v == null || v === 0 ? (v === 0 ? "0" : "—") : esc(String(v))) + "</b><span>" + T(kn, en) + "</span></div>"; }
  function sec(kn, en, more) { return '<div class="asec"><h2>' + T(kn, en) + "</h2>" + (more || "") + "</div>"; }
  function pyqHash() { var e = EXAMS.find(function (x) { return x[3] && (P().exams || []).indexOf(x[0]) >= 0; }); return e ? "#ex=" + encodeURIComponent(e[3]) : ""; }
  function offlineNote() { return '<div class="acard muted">' + T("ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ಸಂಪರ್ಕ ಬಂದಾಗ ಇದು ಕಾಣಿಸುತ್ತದೆ.", "You're offline. This appears once you're connected.") + "</div>"; }

  /* ---------- Study ---------- */
  function study() {
    V.innerHTML = head("ಅಧ್ಯಯನ", "Study") + '<p class="lede">' + T("ಓದಿ → ಟೆಸ್ಟ್ → ಪುನರಾವರ್ತನೆ. ಪ್ರತಿ ಅಧ್ಯಾಯಕ್ಕೂ PDF ಮತ್ತು ಟೆಸ್ಟ್.", "Read → test → revise. Every chapter has a PDF and a test.") + "</p>" +
      sec("ದಕ್ಷ ಡಿಜಿಟಲ್ ಗ್ರಂಥಾಲಯ", "Daksha Digital Library", '<a class="more" href="/library/">' + Tp("ಎಲ್ಲಾ", "All") + " →</a>") + '<div id="books"><div class="skel" style="height:200px"></div></div>' +
      sec("ಇನ್ನಷ್ಟು ಕಲಿಕೆ", "More to learn") + '<div class="alist">' +
      row("/maps/pro/", IC.map, "ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ", "Daksha Map Pro", Tp("ಸಂವಾದಾತ್ಮಕ ನಕ್ಷೆ · ಪದರಗಳು + ಆಟ", "Interactive maps · layers + quiz")) +
      row("/maps/", IC.map, window.DUI && DUI.on ? "ಪುಸ್ತಕದ ನಕ್ಷೆಗಳು" : "ನಕ್ಷೆ ಅಕಾಡೆಮಿ", window.DUI && DUI.on ? "Book maps" : "Map Academy", '<span id="mapsn">' + Tp("ಕರ್ನಾಟಕ, ಭಾರತ ಮತ್ತು ವಿಶ್ವ ನಕ್ಷೆಗಳು", "Karnataka, India and world maps") + "</span>") +
      row("/tests#mapq", IC.map, "ನಕ್ಷೆ ಕ್ವಿಜ್", "Map quiz", Tp("ಅಭ್ಯಾಸ ನಕ್ಷೆಯಲ್ಲಿ ಸಂಖ್ಯೆ ಗುರುತಿಸಿ · 15 ಪ್ರಶ್ನೆ", "Name the numbered places · 15 questions")) +
      row("/mind/", IC.brain, "ಮೈಂಡ್ ಜಿಮ್", "Mind Gym", Tp("700 ಹಂತಗಳು · 7 ಲೋಕಗಳು · ಪಿನ್ ಡ್ರಾಪ್", "700 levels · 7 worlds · Pin Drop")) +
      row("/pyq/" + pyqHash(), IC.pyq, "PYQ ಬ್ಯಾಂಕ್", "PYQ bank", Tp("ಪರೀಕ್ಷೆ, ವರ್ಷ, ಅಧ್ಯಾಯವಾರು", "By exam, year and chapter")) +
      row("/current-affairs/", IC.ca, "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ", "Current affairs", Tp("ಕರ್ನಾಟಕ ಮತ್ತು ರಾಷ್ಟ್ರೀಯ", "Karnataka and national")) +
      row("/videos/", IC.video, "ವಿಡಿಯೋ ಪಾಠಗಳು", "Video lessons", "YouTube") +
      row("#downloads", IC.dl, "ಡೌನ್‌ಲೋಡ್‌ಗಳು", "Downloads", Tp("ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಲಭ್ಯವಿರುವ PDFಗಳು", "PDFs available offline")) + "</div>";
    document.title = Tp("ಅಧ್ಯಯನ", "Study") + " · Daksha";
    load("pdfs").then(function (d) {
      var el = document.getElementById("books"); if (!el) return;
      var items = (d.items || []).slice().sort(function (a, b) { return (b.chapters ? 1 : 0) - (a.chapters ? 1 : 0) || String(b.date).localeCompare(String(a.date)); });
      el.innerHTML = '<div class="bgrid">' + items.map(function (b) {
        var meta = b.chapters ? b.chapters.length + " " + Tp("ಅಧ್ಯಾಯ", "chapters") : (b.size || "PDF");
        return '<a class="bcard" href="/library/#' + esc(b.slug || "") + '"><span class="bc">' + (b.cover ? '<img src="' + safe(b.cover) + '" alt="" loading="lazy" width="150" height="200">' : svg(IC.book)) +
          "</span><b>" + esc(b.title) + "</b><small>" + esc(b.category || "") + " · " + meta + "</small></a>";
      }).join("") + "</div>";
    }).catch(function () { var el = document.getElementById("books"); if (el) el.innerHTML = offlineNote(); });
    load("maps").then(function (m) {
      var I = (m.items || []).filter(function (x) { return x && x.image; }), el = document.getElementById("mapsn");
      var c = function (r) { return I.filter(function (x) { return x.region === r; }).length; }, n = I.length, ka = c("karnataka"), ind = c("india"), w = c("world");
      if (el && n) el.textContent = Tp(n + " ನಕ್ಷೆಗಳು · ಕರ್ನಾಟಕ " + ka + " · ಭಾರತ " + ind + " · ವಿಶ್ವ " + w, n + " maps · Karnataka " + ka + " · India " + ind + " · World " + w);
    }).catch(function () {});
  }

  /* ---------- Revise (Smart Revision R1–R6) ---------- */
  function revise() {
    var R = L.revision(), S = L.stats(), pend = R.due.length + R.overdue.length;
    var html = head("ಸ್ಮಾರ್ಟ್ ಪುನರಾವರ್ತನೆ", "Smart Revision") +
      '<p class="lede">' + T("ತಪ್ಪಾದ ಪ್ರತಿಯೊಂದು ಪ್ರಶ್ನೆ ನಿಮ್ಮ ದೋಷ ಪುಸ್ತಕಕ್ಕೆ ಸೇರುತ್ತದೆ ಮತ್ತು 1, 3, 7, 15, 30, 60ನೇ ದಿನ ಮತ್ತೆ ಬರುತ್ತದೆ.",
        "Every wrong answer goes into your error notebook and comes back on day 1, 3, 7, 15, 30 and 60.") + "</p>";
    if (!R.all) {
      V.innerHTML = html + '<div class="acard empty-st"><b>' + T("ದೋಷ ಪುಸ್ತಕ ಖಾಲಿ ಇದೆ", "Your error notebook is empty") + "</b><p>" +
        T("ಟೆಸ್ಟ್ ಬರೆಯಿರಿ. ತಪ್ಪಾದ ಪ್ರಶ್ನೆಗಳು ಇಲ್ಲಿ ತಾನಾಗಿಯೇ ಸೇರಿ, ಸರಿಯಾದ ದಿನ ಪುನರಾವರ್ತನೆಗೆ ಬರುತ್ತವೆ.", "Take a test. Questions you get wrong are added here automatically and scheduled for revision.") +
        '</p><a class="btn btn-gold" href="/tests">' + Tp("ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Take a test") + " →</a></div>";
      document.title = "Smart Revision · Daksha"; return;
    }
    html += '<section class="acard revnow"><div class="rn"><b>' + pend + "</b><span>" + T("ಇಂದು ಬಾಕಿ", "due today") + (R.overdue.length ? " · " + R.overdue.length + " " + Tp("ತಡವಾಗಿದೆ", "overdue") : "") + "</span></div>" +
      (pend ? '<a class="btn btn-gold" href="/tests#srs">' + Tp("ಪುನರಾವರ್ತನೆ ಟೆಸ್ಟ್ ಆರಂಭಿಸಿ", "Start revision test") + " →</a>"
        : '<span class="okmsg">✓ ' + Tp("ಇಂದಿನ ಪುನರಾವರ್ತನೆ ಮುಗಿದಿದೆ", "All caught up for today") + "</span>") + "</section>";

    /* next 7 days */
    var days = [], t = R.today;
    for (var i = 1; i <= 7; i++) { var dte = L.addDays(t, i); days.push({ d: dte, n: R.later.filter(function (s) { return s.due === dte; }).length }); }
    var mx = Math.max.apply(null, days.map(function (x) { return x.n; }).concat([1]));
    html += sec("ಮುಂದಿನ 7 ದಿನ", "Next 7 days") + '<div class="acard week7">' + days.map(function (x) {
      return '<div><i style="height:' + Math.round(6 + 54 * x.n / mx) + 'px"></i><b>' + (x.n || "") + "</b><small>" + x.d.slice(8) + "</small></div>";
    }).join("") + "</div>";

    /* stage distribution */
    var st = [0, 0, 0, 0, 0, 0, 0]; R.due.concat(R.overdue, R.later).forEach(function (s) { st[s.st]++; });
    html += sec("ಹಂತಗಳು", "Revision stages") + '<div class="stages">' + [1, 2, 3, 4, 5, 6].map(function (k) {
      return '<div><b>' + st[k] + "</b><small>R" + k + " · " + L.DAYS[k] + Tp(" ದಿನ", "d") + "</small></div>";
    }).join("") + '<div class="m"><b>' + R.mastered.length + "</b><small>" + Tp("ಕರಗತ", "Mastered") + "</small></div></div>";

    /* error notebook by chapter + weak chapters */
    var by = {}; R.due.concat(R.overdue, R.later).forEach(function (s) { (by[s.ch] = by[s.ch] || { n: 0, miss: 0 }).n++; by[s.ch].miss += s.miss || 1; });
    var chs = Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; });
    var weak = Object.keys(S.byCh).filter(function (c) { var b = S.byCh[c]; return b.c + b.w >= 10 && b.c / (b.c + b.w) < (S.acc || 0) / 100 - 0.1; });
    html += '<div id="nb"><div class="skel" style="height:120px"></div></div>';
    V.innerHTML = html;
    document.title = "Smart Revision · Daksha";
    load("pdfs").then(chapterNames).catch(function () {}).then(function () {
      var el = document.getElementById("nb"); if (!el) return;
      var h = sec("ದೋಷ ಪುಸ್ತಕ", "Error notebook") + '<div class="alist">' + chs.map(function (c) {
        return row("/tests#srs-" + c, IC.rev, chName(c), chName(c), by[c].n + " " + Tp("ಪ್ರಶ್ನೆಗಳು", "questions") + (by[c].miss > by[c].n ? " · " + (by[c].miss - by[c].n) + " " + Tp("ಬಾರಿ ಮತ್ತೆ ತಪ್ಪು", "repeat mistakes") : ""));
      }).join("") + "</div>";
      if (weak.length) h += sec("ದುರ್ಬಲ ಅಧ್ಯಾಯಗಳು", "Weak chapters") + '<div class="acard tip">' + T("ಈ ಅಧ್ಯಾಯಗಳಲ್ಲಿ ನಿಮ್ಮ ನಿಖರತೆ ಒಟ್ಟು ಸರಾಸರಿ (" + S.acc + "%)ಗಿಂತ ಕಡಿಮೆ. ಮುಂದಿನ ಟೆಸ್ಟ್‌ಗೂ ಮೊದಲು ಮತ್ತೆ ಓದಿ.",
        "Your accuracy here is below your overall average (" + S.acc + "%). Re-read these before your next test.") + "</div>" +
        '<div class="alist">' + weak.map(function (c) { var b = S.byCh[c]; return row("/tests#rev-" + c, IC.book, chName(c), chName(c), Math.round(100 * b.c / (b.c + b.w)) + "% · " + (b.c + b.w) + " " + Tp("ಉತ್ತರ", "answers")); }).join("") + "</div>";
      h += sec("ಇನ್ನಷ್ಟು", "More") + '<div class="alist">' + row("#saved", IC.star, "ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು", "Saved questions", Object.keys(L.get("daksha-bm")).length + Tp(" ಪ್ರಶ್ನೆಗಳು", " questions")) +
        row("#stats", IC.chart, "ಸಾಧನೆಯ ವಿಶ್ಲೇಷಣೆ", "Performance analysis", Tp("ದುರ್ಬಲ ಅಧ್ಯಾಯಗಳು ಮತ್ತು ಪ್ರಗತಿ", "Weak chapters and progress")) + "</div>";
      if (R.mastered.length) h += '<p class="muted small">✓ ' + R.mastered.length + " " + Tp("ಪ್ರಶ್ನೆಗಳನ್ನು R6ವರೆಗೆ ಸರಿಯಾಗಿ ಉತ್ತರಿಸಿ ಕರಗತ ಮಾಡಿಕೊಂಡಿದ್ದೀರಿ.", "questions mastered (correct through R6).") + "</p>";
      el.innerHTML = h;
    });
  }

  /* ---------- Profile ---------- */
  function profile() {
    var p = P(), S = L.stats(), theme = localStorage.getItem("daksha-theme") || "system";
    var exs = (p.exams || []).map(function (k) { var e = EXAMS.find(function (x) { return x[0] === k; }); return e ? Tp(e[1], e[2]) : ""; }).filter(Boolean);
    V.innerHTML = head("ನನ್ನ ಪ್ರೊಫೈಲ್", "My profile") +
      '<section class="acard me"><span class="av">' + svg(IC.target) + "</span><div><b>" + (exs.length ? esc(exs.join(" · ")) : T("ಗುರಿ ಪರೀಕ್ಷೆ ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ", "No target exam chosen")) + "</b><small>" +
      (L.get("daksha-acct", null) ? T("Google ಖಾತೆಯೊಂದಿಗೆ ಸಿಂಕ್ ಆಗುತ್ತಿದೆ", "Synced with your Google account") : T("ಲಾಗಿನ್ ಇಲ್ಲ · ನಿಮ್ಮ ಡೇಟಾ ಈ ಫೋನ್‌ನಲ್ಲೇ", "No login · your data stays on this phone")) + "</small></div></section>" +
      '<div id="acct"></div>' +
      sec("ಸಾಧನೆ", "Performance") + '<div class="acard stats"><div class="srow">' + stat(S.answered, "ಉತ್ತರ", "answered") + stat(S.right, "ಸರಿ", "correct") +
      stat(S.wrong, "ತಪ್ಪು", "wrong") + stat(S.acc == null ? null : S.acc + "%", "ನಿಖರತೆ", "accuracy") + "</div>" +
      (S.avgSecs ? '<p class="muted small" style="margin:10px 0 0">' + Tp("ಸರಾಸರಿ ಸಮಯ", "Average time") + ": " + S.avgSecs + Tp(" ಸೆ/ಪ್ರಶ್ನೆ", " s per question") + "</p>" : "") + "</div>" +
      '<div class="alist">' + row("#stats", IC.chart, "ವಿವರವಾದ ವಿಶ್ಲೇಷಣೆ", "Detailed analysis", Tp("ದಿನವಾರು, ಪುಸ್ತಕವಾರು, ಪರೀಕ್ಷಾವಾರು, ಅಧ್ಯಾಯವಾರು", "By day, book, exam and chapter")) +
      row("#saved", IC.star, "ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು", "Saved questions", Object.keys(L.get("daksha-bm")).length + Tp(" ಪ್ರಶ್ನೆಗಳು", " questions")) + row("/progress/", IC.chart, "ಅಧ್ಯಾಯವಾರು ಪ್ರಗತಿ ಮತ್ತು ಬ್ಯಾಕಪ್ ಕೋಡ್", "Chapter progress & backup code", Tp("ಬೇರೆ ಫೋನ್‌ಗೆ ಪ್ರಗತಿ ವರ್ಗಾಯಿಸಿ", "Move your progress to another phone")) + "</div>" +
      sec("ಆದ್ಯತೆಗಳು", "Preferences") + '<div class="alist">' +
      row("#welcome", IC.target, "ಗುರಿ ಪರೀಕ್ಷೆ", "Target exams") + "</div>" +
      '<div class="acard"><b class="lbl">' + svg(IC.moon) + T("ಥೀಮ್", "Theme") + '</b><div class="seg" role="radiogroup">' +
      [["system", "ಸಿಸ್ಟಮ್", "System"], ["light", "ಬೆಳಕು", "Light"], ["dark", "ಕತ್ತಲು", "Dark"]].map(function (o) {
        return '<button type="button" role="radio" aria-checked="' + (theme === o[0]) + '" data-theme-set="' + o[0] + '">' + T(o[1], o[2]) + "</button>";
      }).join("") + "</div></div>" +
      sec("ಇನ್ನಷ್ಟು", "More") + '<div class="alist">' +
      row("#downloads", IC.dl, "ಡೌನ್‌ಲೋಡ್‌ಗಳು ಮತ್ತು ಸಂಗ್ರಹ", "Downloads & storage") +
      row(D.SOC.telegram, IC.chat, "ಪ್ರತಿಕ್ರಿಯೆ / ಸಮಸ್ಯೆ ತಿಳಿಸಿ", "Feedback / report a problem", "Telegram") +
      row("/about/", IC.info, "ಸಂಸ್ಥಾಪಕರ ಬಗ್ಗೆ", "About the founder") +
      row("/privacy/", IC.shield, "ಗೌಪ್ಯತಾ ನೀತಿ", "Privacy policy") +
      row("/disclaimer/", IC.info, "ಹಕ್ಕು ನಿರಾಕರಣೆ", "Disclaimer", Tp("ಸರ್ಕಾರಿ ಆ್ಯಪ್ ಅಲ್ಲ · ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ಗಳು", "Not a government app · official websites")) + "</div>" +
      '<div class="acard disc"><b>' + T("ಹಕ್ಕು ನಿರಾಕರಣೆ", "Disclaimer") + "</b><p class=\"muted small\" style=\"margin:6px 0 0;line-height:1.6\">" +
      T("ದಕ್ಷ ಸಿವಿಲ್ಸ್ ಪ್ರೆಪ್ ಸ್ವತಂತ್ರ ಖಾಸಗಿ ಶೈಕ್ಷಣಿಕ ಆ್ಯಪ್. ಇದು ಸರ್ಕಾರಿ ಆ್ಯಪ್ ಅಲ್ಲ; UPSC, KPSC, KEA ಅಥವಾ ಯಾವುದೇ ಸರ್ಕಾರಿ ಸಂಸ್ಥೆಯನ್ನು ಪ್ರತಿನಿಧಿಸುವುದಿಲ್ಲ. PYQಗಳು ಸಾರ್ವಜನಿಕವಾಗಿ ಪ್ರಕಟವಾದ ಪ್ರಶ್ನೆಪತ್ರಿಕೆಗಳಿಂದ; ಉತ್ತರಗಳು ನಮ್ಮವು. ಅಧಿಕೃತ ಮಾಹಿತಿಗೆ:",
        "Daksha Civils Prep is an independent, private education app. It is not a government app and does not represent UPSC, KPSC, KEA or any government body. PYQs come from publicly released question papers; answers are our own. For official information:") +
      ' <a href="https://kpsc.karnataka.gov.in" target="_blank" rel="noopener">kpsc.karnataka.gov.in</a> · <a href="https://cetonline.karnataka.gov.in/kea" target="_blank" rel="noopener">KEA</a></p></div>' +
      '<p class="brand-line">Study Smarter · Test Regularly · Revise Scientifically · Learn Freely<br><small>Daksha Civils Prep · ' + Tp("ಸಂಪೂರ್ಣ ಉಚಿತ ಉಪಕ್ರಮ", "a completely free initiative") + "</small></p>";
    V.querySelectorAll("[data-theme-set]").forEach(function (b) { b.onclick = function () { setTheme(b.dataset.themeSet); profile(); }; });
    V.querySelector('a[href="' + D.SOC.telegram + '"]').setAttribute("target", "_blank");
    document.title = Tp("ಪ್ರೊಫೈಲ್", "Profile") + " · Daksha";
    if (L.acct && navigator.onLine !== false) L.acct().then(function (A) { var el = document.getElementById("acct"); if (el && A) A.render(el, T, Tp); }, function () {});
  }
  // after a sync brought data from another phone, redraw the current view
  window.addEventListener("daksha-synced", function () { if (location.hash !== "#welcome") route(); });
  function setTheme(v) {
    try { localStorage.setItem("daksha-theme", v); } catch (e) {}
    var t = v === "system" ? (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : v;
    document.documentElement.setAttribute("data-theme", t);
  }
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { if ((localStorage.getItem("daksha-theme") || "system") === "system") setTheme("system"); });

  /* ---------- Welcome / onboarding (skippable, editable later) ---------- */
  function welcome() {
    var p = P(), sel = (p.exams || []).slice();
    V.innerHTML = '<section class="welcome"><img src="/assets/img/app/icon-192.png" alt="" width="72" height="72"><h1>Welcome to Daksha</h1>' +
      "<p>Free books, tests, PYQs and Smart Revision.</p>" +
      "<h2>Which exams are you preparing for?<small>Choose any</small></h2><div class=\"chipset\" id=\"exs\">" +
      EXAMS.map(function (e) { return '<button type="button" class="ochip" aria-pressed="' + (sel.indexOf(e[0]) >= 0) + '" data-ex="' + e[0] + '">' + esc(e[2]) + "</button>"; }).join("") + "</div>" +
      '<div class="wact"><button type="button" class="btn btn-line" id="skip">Skip</button><button type="button" class="btn btn-gold" id="go">Continue →</button></div>' +
      '<p class="muted small" style="margin:18px 0 0;font-size:.74rem;line-height:1.55">Daksha Civils Prep is an independent, private education app. It is not a government app and is not affiliated with UPSC, KPSC, KEA or any government body. <a href="/disclaimer/">Disclaimer &amp; official websites</a></p></section>';
    V.querySelectorAll("[data-ex]").forEach(function (b) { b.onclick = function () {
      var k = b.dataset.ex, i = sel.indexOf(k); if (i >= 0) sel.splice(i, 1); else sel.push(k); b.setAttribute("aria-pressed", i < 0); }; });
    document.getElementById("go").onclick = function () { L.prefs({ exams: sel, onboarded: true }); D.track("app-onboarded", "ಆ್ಯಪ್ ಆನ್‌ಬೋರ್ಡಿಂಗ್"); location.replace("/app/#home"); };
    document.getElementById("skip").onclick = function () { L.prefs({ onboarded: true }); location.replace("/app/#home"); };
    document.title = "Welcome · Daksha";
  }

  /* ---------- Global search (Kannada + English). Books, chapters, maps and current affairs are searched at once;
     questions only when asked, so the 680-question bank is not loaded for every search. ---------- */
  var IDX = null, QIDX = null;
  function buildIndex() {
    if (IDX) return Promise.resolve(IDX);
    return Promise.all([load("pdfs"), load("maps").catch(function () { return {}; }), load("current-affairs").catch(function () { return {}; })]).then(function (r) {
      var out = [];
      (r[0].items || []).forEach(function (b) {
        out.push({ k: "book", t: b.title, s: (b.title_en || "") + " · " + (b.category || ""), u: "/library/#" + (b.slug || ""), x: [b.title, b.title_en, b.category, b.description].join(" ") });
        (b.chapters || []).forEach(function (c) {
          out.push({ k: "ch", t: c.n + ". " + c.title, s: b.title + (c.title_en ? " · " + c.title_en : ""), u: c.file, pdf: 1, x: [c.title, c.title_en].join(" ") });
        });
      });
      ((r[1] || {}).items || []).forEach(function (m) { out.push({ k: "map", t: m.title, s: m.title_en || m.source || "", u: "/maps/#" + (m.region === "india" ? "india" : "karnataka"), x: [m.title, m.title_en, m.caption].join(" ") }); });
      ((r[2] || {}).items || []).forEach(function (c) { out.push({ k: "ca", t: c.title, s: (c.category || "") + " · " + (c.date || ""), u: "/current-affairs/", x: [c.title, c.summary, (c.tags || []).join(" ")].join(" ") }); });
      out.forEach(function (o) { o.x = String(o.x).toLowerCase(); });
      return (IDX = out);
    });
  }
  var testsP = null;
  function loadTests() {                       // the question bank (tests*.js), loaded once and only when needed
    if (testsP) return testsP;
    var v = (document.querySelector('script[src*="app.js"]').src.split("?v=")[1] || "");
    return (testsP = ["tests.js", "tests-india.js", "tests-lr.js", "tests-upsc.js", "tests-sci.js", "tests-pr.js", "tests-ah.js", "tests-md.js", "tests-mo.js", "tests-kh.js", "tests-po.js", "tests-gk.js", "tests-ma.js", "tests-gs.js", "tests-ca.js", "tests-sg.js", "tests-ec.js", "tests-sch.js", "tests-comm.js", "tests-mx.js"].reduce(function (pr, f) {
      return pr.then(function () { return window.DQ_ENP && !/^tests-(comm|mx)\./.test(f) ? DQ_ENP(f.slice(0, -3)) : 0; }).then(function () { return new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = "/assets/js/" + f + "?v=" + v; s.onload = ok; s.onerror = bad; document.body.appendChild(s); }); });
    }, Promise.resolve()).catch(function (e) { testsP = null; throw e; }));
  }
  function loadQuestions() {
    if (QIDX) return Promise.resolve(QIDX);
    return loadTests().then(function () { return Promise.all(COMM.secs.map(COMM.load)); }).then(function () {      // + the Paper-2 books and CDS / CSAT
      QIDX = [];
      (window.TESTS || []).forEach(function (t) { t.qs.concat(t.gr || []).forEach(function (q) {
        var tx = q.m || q.h ? q.q.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, "") : window.LEARN && LEARN.flat ? LEARN.flat(q.q) : q.q;
        QIDX.push({ k: q.pyq ? "pyq" : "q", t: tx, s: (q.pyq ? "PYQ · " + q.pyq : "") , ch: t.ch, b: t.sec || "", id: q.qid, x: (tx + " " + (q.h ? ((q.q_en || "") + " " + q.o.join(" ")).replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, "") : (q.q_en || "") + " " + q.o.join(" "))).toLowerCase() });
      }); });
      return QIDX;
    });
  }
  var KIND = { book: ["ಪುಸ್ತಕ", "Book", IC.book], ch: ["ಅಧ್ಯಾಯ", "Chapter", IC.book], map: ["ನಕ್ಷೆ", "Map", IC.map], ca: ["ಪ್ರಚಲಿತ", "Current affairs", IC.ca],
    pyq: ["PYQ", "PYQ", IC.pyq], q: ["ಪ್ರಶ್ನೆ", "Question", IC.test] };
  function search() {
    var recent = L.get("daksha-srch", []); if (!Array.isArray(recent)) recent = [];
    var q0 = decodeURIComponent((location.hash.split("?q=")[1] || ""));
    V.innerHTML = head("ಹುಡುಕಿ", "Search", "/app/") + '<div class="sbox">' + ic("search") + '<input id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="' +
      esc(Tp("ಉದಾ: ಕಾವೇರಿ, Western Ghats, KAS 2024", "e.g. Kaveri, ಪಶ್ಚಿಮ ಘಟ್ಟ, KAS 2024")) + '" value="' + esc(q0) + '"></div><div id="sr"></div>';
    var inp = document.getElementById("sq"), out = document.getElementById("sr"), timer;
    function showRecent() {
      out.innerHTML = recent.length ? sec("ಇತ್ತೀಚಿನ ಹುಡುಕಾಟಗಳು", "Recent searches") + '<div class="chipset">' + recent.map(function (r) { return '<button type="button" class="ochip" data-r="' + esc(r) + '">' + esc(r) + "</button>"; }).join("") + "</div>"
        : '<p class="muted small">' + T("ಪುಸ್ತಕ, ಅಧ್ಯಾಯ, ನಕ್ಷೆ, ಪ್ರಚಲಿತ ವಿಷಯ ಮತ್ತು PYQ ಪ್ರಶ್ನೆಗಳನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹುಡುಕಿ.", "Search books, chapters, maps, current affairs and PYQs in Kannada or English.") + "</p>";
      out.querySelectorAll("[data-r]").forEach(function (b) { b.onclick = function () { inp.value = b.dataset.r; run(); }; });
    }
    function remember(s) { recent = [s].concat(recent.filter(function (r) { return r !== s; })).slice(0, 8); L.put("daksha-srch", recent); }
    function run() {
      var s = inp.value.trim().toLowerCase();
      if (s.length < 2) return showRecent();
      buildIndex().then(function (idx) {
        var words = s.split(/\s+/), hit = idx.filter(function (o) { return words.every(function (w) { return o.x.indexOf(w) >= 0; }); });
        var groups = {}; hit.forEach(function (o) { (groups[o.k] = groups[o.k] || []).push(o); });
        var h = "";
        ["book", "ch", "map", "ca"].forEach(function (k) {
          if (!groups[k]) return;
          h += sec(KIND[k][0] + " · " + groups[k].length, KIND[k][1] + " · " + groups[k].length) + '<div class="alist">' + groups[k].slice(0, 6).map(function (o) {
            return '<a class="arow" href="' + safe(o.u) + '"' + (o.pdf ? ' target="_blank" rel="noopener" data-pdf="1"' : "") + '><span class="ai">' + svg(KIND[k][2]) + '</span><span class="at"><b>' + esc(o.t) + "</b><small>" + esc(o.s) + "</small></span>" + svg(IC.chev) + "</a>";
          }).join("") + "</div>";
        });
        h += '<div id="qres">' + (QIDX ? "" : '<button type="button" class="btn btn-line wide" id="qs">' + svg(IC.pyq) + Tp("ಪ್ರಶ್ನೆಗಳಲ್ಲೂ ಹುಡುಕಿ (PYQ + ಟೆಸ್ಟ್)", "Also search questions (PYQs + tests)") + "</button>") + "</div>";
        out.innerHTML = h || '<p class="muted">' + T("ಏನೂ ಸಿಗಲಿಲ್ಲ.", "No results.") + "</p>";
        var b = document.getElementById("qs"); if (b) b.onclick = function () { b.disabled = true; b.textContent = "…"; loadQuestions().then(qrun).catch(function () { b.disabled = false; b.textContent = Tp("ಇಂಟರ್ನೆಟ್ ಬೇಕು", "Needs internet"); }); };
        if (QIDX) qrun();
        out.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { remember(inp.value.trim()); }); });
      }).catch(function () { out.innerHTML = offlineNote(); });
      function qrun() {
        var words = s.split(/\s+/), hit = QIDX.filter(function (o) { return words.every(function (w) { return o.x.indexOf(w) >= 0; }); });
        var el = document.getElementById("qres"); if (!el) return;
        /* one block per bank; a Paper-2 result opens that very question, with its answer, in the PYQ bank */
        el.innerHTML = [["", "ಪ್ರಶ್ನೆಗಳು", "Questions"], ["kn", "ಸಾಮಾನ್ಯ ಕನ್ನಡ", "General Kannada"], ["en", "ಸಾಮಾನ್ಯ ಇಂಗ್ಲಿಷ್", "General English"], ["cs", "ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ", "Computer knowledge"], ["mx", "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · CDS / CSAT ಉನ್ನತ ಹಂತ", "Mental Ability · CDS / CSAT Advanced"]].map(function (g) {
          var H = hit.filter(function (o) { return o.b === g[0]; }); if (!H.length && (g[0] || hit.length)) return "";
          return sec(g[1] + " · " + H.length, g[2] + " · " + H.length, H.some(function (o) { return o.k === "pyq"; }) ? '<a class="more" href="/pyq/#' + (g[0] ? "bk=" + g[0] + "&" : "") + "t=" + encodeURIComponent(s) + '">PYQ ' + Tp("ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ", "bank") + " →</a>" : "") +
          '<div class="alist">' + H.slice(0, g[0] ? 5 : 8).map(function (o) {
            return '<a class="arow" href="' + (o.b ? "/pyq/#bk=" + o.b + "&id=" + encodeURIComponent(o.id) : "/tests#ch-" + o.ch) + '"><span class="ai">' + svg(KIND[o.k][2]) + '</span><span class="at"><b class="clamp">' + esc(o.t) + "</b><small>" + esc(o.s || chName(o.ch)) + "</small></span>" + svg(IC.chev) + "</a>";
          }).join("") + "</div>";
        }).join("");
        el.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { remember(inp.value.trim()); }); });
      }
    }
    inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 220); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { remember(inp.value.trim()); inp.blur(); } });
    load("pdfs").then(chapterNames).catch(function () {});
    if (q0) run(); else showRecent();
    setTimeout(function () { inp.focus(); }, 60);
    document.title = Tp("ಹುಡುಕಿ", "Search") + " · Daksha";
  }

  /* ---------- Performance hub: everything from this phone's own answers (daksha-qlog, daksha-hist) ---------- */
  function dayOf(ts) { try { return new Date(ts).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); } catch (e) { return new Date(ts + 5.5 * 3600e3).toISOString().slice(0, 10); } }
  function hbar(label, sub, c, n, href) {
    var pc = n ? Math.round(100 * c / n) : 0, cls = pc < 50 ? "low" : pc < 75 ? "mid" : "";
    var lab = "<span>" + label + (sub ? "<small>" + sub + "</small>" : "") + "</span>";
    return '<div class="hbar">' + (href ? '<a href="' + href + '">' + lab + "</a>" : lab) + '<div class="bar"><i class="' + cls + '" style="width:' + pc + '%"></i></div><b>' + pc + "%</b></div>";
  }
  function perf() {
    var S = L.stats(), R = L.revision(), log = L.get("daksha-qlog"), hist = L.get("daksha-hist").list || [], DY = window.DAILY;
    var html = head("ಸಾಧನೆಯ ವಿಶ್ಲೇಷಣೆ", "Performance", "/app/#profile");
    document.title = Tp("ಸಾಧನೆ", "Performance") + " · Daksha";
    if (!S.answered) {
      V.innerHTML = html + '<div class="acard empty-st"><b>' + T("ಇನ್ನೂ ಡೇಟಾ ಇಲ್ಲ", "No data yet") + "</b><p>" + T("ಮೊದಲ ಟೆಸ್ಟ್ ಬರೆದ ನಂತರ ಇಲ್ಲಿ ನಿಮ್ಮ ಅಧ್ಯಾಯವಾರು, ಪರೀಕ್ಷಾವಾರು ಮತ್ತು ದಿನವಾರು ವಿಶ್ಲೇಷಣೆ ಕಾಣಿಸುತ್ತದೆ.",
        "After your first test you'll see chapter-wise, exam-wise and day-wise analysis here.") + '</p><a class="btn btn-gold" href="/tests">' + Tp("ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Take a test") + " →</a></div>";
      return;
    }
    html += '<section class="acard stats"><div class="srow">' + stat(S.answered, "ಉತ್ತರಿಸಿದ್ದು", "answered") + stat(S.acc + "%", "ನಿಖರತೆ", "accuracy") +
      stat(S.avgSecs ? S.avgSecs + Tp(" ಸೆ", "s") : null, "ಸರಾಸರಿ ಸಮಯ", "per question") + stat(S.tests, "ಟೆಸ್ಟ್", "tests") + '</div><div class="srow" style="margin-top:14px">' +
      stat(S.unique, "ಬೇರೆ ಬೇರೆ ಪ್ರಶ್ನೆ", "unique Qs") + stat(R.all - R.mastered.length, "ದೋಷ ಪುಸ್ತಕದಲ್ಲಿ", "in notebook") + stat(R.mastered.length, "ಕರಗತ", "mastered") +
      stat(DY ? DY.streak() : 0, "ದಿನಗಳ ಸರಣಿ", "day streak") + "</div></section>";

    /* last 14 days (questions answered per day, from the test history) */
    var t = L.today(), days = [];
    for (var i = 13; i >= 0; i--) days.push({ d: L.addDays(t, -i), q: 0, r: 0 });
    hist.forEach(function (h) {
      var d = days.find(function (x) { return x.d === dayOf(h.at); }); if (!d) return;
      var q = h.r != null ? h.r + h.w : (h.n && h.pct != null ? h.n : 0); d.q += q; d.r += h.r != null ? h.r : Math.round((h.pct || 0) * (h.n || 0) / 100);
    });
    var mx = Math.max.apply(null, days.map(function (x) { return x.q; }).concat([1]));
    var wk = days.slice(7).reduce(function (s, x) { return s + x.q; }, 0), pw = days.slice(0, 7).reduce(function (s, x) { return s + x.q; }, 0);
    html += sec("ಕಳೆದ 14 ದಿನ", "Last 14 days") + '<div class="acard"><div class="bars14" role="img" aria-label="' + Tp("ದಿನವಾರು ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು", "Questions answered per day") + '">' + days.map(function (x) {
      return '<div title="' + x.d + ": " + x.q + '"><b>' + (x.q || "") + '</b><i class="' + (x.q ? "" : "z") + '" style="height:' + Math.round(100 * x.q / mx) + '%"></i><small>' + x.d.slice(8) + "</small></div>";
    }).join("") + '</div><p class="legend2">' + Tp("ಈ ವಾರ ", "This week ") + wk + Tp(" ಪ್ರಶ್ನೆ · ಹಿಂದಿನ ವಾರ ", " questions · previous week ") + pw +
      (wk && pw ? " · " + (wk >= pw ? "▲ " : "▼ ") + Math.abs(Math.round(100 * (wk - pw) / pw)) + "%" : "") + "</p></div>";

    /* by book */
    var BKS = [["ka", "ಕರ್ನಾಟಕ ಭೂಗೋಳ", "Karnataka geography"], ["in", "ಭಾರತದ ಭೂಗೋಳ", "Indian geography"], ["sc", "ವಿಜ್ಞಾನ-ತಂತ್ರಜ್ಞಾನ", "Science & Technology"], ["pr", "ಪಂಚಾಯತ್ ರಾಜ್", "Panchayat Raj"], ["ah", "ಪ್ರಾಚೀನ ಭಾರತ", "Ancient India"], ["md", "ಮಧ್ಯಕಾಲೀನ ಭಾರತ", "Medieval India"], ["mo", "ಆಧುನಿಕ ಭಾರತ", "Modern India"], ["kh", "ಕರ್ನಾಟಕ ಇತಿಹಾಸ", "Karnataka History"], ["po", "ಭಾರತದ ರಾಜ್ಯವ್ಯವಸ್ಥೆ", "Indian Polity"], ["gk", "ದಕ್ಷ ಸಾಮಾನ್ಯ ಜ್ಞಾನ", "Daksha General Knowledge"], ["sg", "ದಕ್ಷ ಸ್ಥಿರ ಸಾಮಾನ್ಯ ಜ್ಞಾನ", "Daksha Static GK"], ["ec", "ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕದ ಆರ್ಥಿಕತೆ", "Indian and Karnataka Economy"], ["sch", "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ", "Government Schemes: India and Karnataka"], ["ma", "ದಕ್ಷ ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ", "Daksha Mental Ability"], ["mx", "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · CDS / CSAT ಉನ್ನತ ಹಂತ", "Mental Ability · CDS / CSAT Advanced"], ["gs", "ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ PYQ", "General Science PYQ"], ["ca", "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ 2026", "Current Affairs 2026"], ["kn", "ಸಾಮಾನ್ಯ ಕನ್ನಡ", "General Kannada"], ["en", "ಸಾಮಾನ್ಯ ಇಂಗ್ಲಿಷ್", "General English"], ["cs", "ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ", "Computer knowledge"], ["lr", "ಭೂ ಸುಧಾರಣೆ", "Land reforms"], ["bf", "ಬೀಟ್ ಫಾರೆಸ್ಟರ್ ಸರಣಿ", "Beat Forester series"], ["ie", "IEO ಪತ್ರಿಕೆ-2 ಸರಣಿ", "IEO Paper-2 series"], ["ws", "ಮಹಿಳಾ ಮೇಲ್ವಿಚಾರಕಿ ಸರಣಿ", "Women Supervisor series"], ["gp", "GPSTR ಟೆಸ್ಟ್ ಸರಣಿ", "GPSTR test series"], ["ao", "ಕೃಷಿ ಅಧಿಕಾರಿ (AO/AAO) ಸರಣಿ", "Agriculture Officer (AO/AAO) series"], ["je", "ಜೂನಿಯರ್ ಎಂಜಿನಿಯರ್ (ಸಿವಿಲ್) ಸರಣಿ", "Junior Engineer (Civil) series"], ["up", "UPSC ಪ್ರಿಲಿಮ್ಸ್", "UPSC Prelims papers"], ["x", "ಇತರ ಟೆಸ್ಟ್‌ಗಳು", "Other tests"]];
    var bb = {}; Object.keys(S.byCh).forEach(function (c) { var n = +c, k = !n ? "x" : n > 4800 ? "ws" : n > 4500 ? "gp" : n > 4300 ? "fd" : n > 4100 ? "gp" : n > 4000 ? "je" : n > 3900 ? "ao" : n > 3700 ? "gp" : n > 3600 ? "ie" : n > 3000 ? "bf" : n > 2700 && n < 2800 ? "mx" : n > 2200 && n < 2300 ? "sch" : n > 2100 && n < 2200 ? "ec" : n > 2000 && n < 2100 ? "sg" : n > 1900 && n < 2000 ? "ca" : n > 1800 && n < 1900 ? "gs" : n > 1700 && n < 1800 ? "ma" : n > 1500 ? "gk" : n > 1400 ? "po" : n > 1300 ? "kh" : n > 1200 ? "mo" : n > 1100 ? "md" : n > 1000 ? "ah" : n > 800 ? "cs" : n > 700 ? "en" : n > 600 ? "kn" : n > 500 ? "pr" : n > 400 ? "sc" : n > 300 ? "up" : n > 200 ? "lr" : n > 100 ? "in" : "ka", b = S.byCh[c]; bb[k] = bb[k] || { c: 0, n: 0 }; bb[k].c += b.c; bb[k].n += b.c + b.w; });
    html += sec("ಪುಸ್ತಕವಾರು", "By book") + '<div class="acard">' + BKS.filter(function (b) { return bb[b[0]] && bb[b[0]].n; }).map(function (b) {
      return hbar(T(b[1], b[2]), bb[b[0]].n + " " + Tp("ಉತ್ತರ", "answers"), bb[b[0]].c, bb[b[0]].n);
    }).join("") + "</div>";

    /* by source: Daksha book questions vs each exam's PYQs (answers recorded from this version on) */
    var src = {}, old = 0;
    Object.keys(log).forEach(function (k) { var x = log[k]; if (x.p == null) { old += x.c + x.w; return; } var s = x.p || "book"; src[s] = src[s] || { c: 0, n: 0 }; src[s].c += x.c; src[s].n += x.c + x.w; });
    var sk = Object.keys(src).filter(function (k) { return src[k].n; }).sort(function (a, b) { return src[b].n - src[a].n; });
    if (sk.length) html += sec("ಮೂಲವಾರು", "By source") + '<div class="acard">' + sk.map(function (k) {
      return hbar(k === "book" ? T("ದಕ್ಷ ಪುಸ್ತಕದ ಪ್ರಶ್ನೆಗಳು", "Daksha book questions") : esc(k) + " PYQ", src[k].n + " " + Tp("ಉತ್ತರ", "answers"), src[k].c, src[k].n);
    }).join("") + (old ? '<p class="legend2">' + Tp(old + " ಹಳೆಯ ಉತ್ತರಗಳಿಗೆ ಮೂಲ ದಾಖಲಾಗಿಲ್ಲ.", "Source wasn't recorded for " + old + " older answers.") + "</p>" : "") + "</div>";

    /* exam-mode attempts */
    var ex = hist.filter(function (h) { return h.exam; }).slice(-5).reverse();
    var exHtml = function () { return !ex.length ? "" : sec("ಪರೀಕ್ಷಾ ಮೋಡ್ ಫಲಿತಾಂಶ", "Exam-mode results") + '<div class="alist">' + ex.map(function (h) {
      return '<div class="arow"><span class="ai">' + svg(IC.test) + '</span><span class="at"><b>' + (h.net != null ? h.net : h.r) + " / " + h.n + (h.neg ? " · " + Tp("ಋಣಾತ್ಮಕ ", "negative ") + "−" + (Math.round(h.neg * 100) / 100) : "") +
        "</b><small>" + esc(testLabel(h.id)) + " · " + fdate(dayOf(h.at)) + " · " + h.r + Tp(" ಸರಿ, ", " right, ") + h.w + Tp(" ತಪ್ಪು", " wrong") + "</small></span></div>";
    }).join("") + "</div>"; };

    html += '<div id="chs"><div class="skel" style="height:160px"></div></div>';
    V.innerHTML = html;
    load("pdfs").then(chapterNames).catch(function () {}).then(function () {
      var el = document.getElementById("chs"); if (!el) return;
      var cs = Object.keys(S.byCh).filter(function (c) { return +c && S.byCh[c].c + S.byCh[c].w; });
      var acc = function (c) { var b = S.byCh[c]; return b.c / (b.c + b.w); };
      var focus = cs.filter(function (c) { var b = S.byCh[c]; return b.c + b.w >= 10 && acc(c) < 0.6; }).sort(function (a, b) { return acc(a) - acc(b); });
      var h = exHtml();
      if (focus.length) h += sec("ಮುಂದೆ ಗಮನ ಕೊಡಿ", "Focus next") + '<div class="acard tip">' + T("ಕನಿಷ್ಠ 10 ಉತ್ತರಗಳಲ್ಲಿ ನಿಖರತೆ 60%ಕ್ಕಿಂತ ಕಡಿಮೆ ಇರುವ ಅಧ್ಯಾಯಗಳು. ಮತ್ತೆ ಓದಿ, ನಂತರ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.",
        "Chapters below 60% accuracy over at least 10 answers. Re-read, then retest.") + "</div>" + '<div class="alist">' + focus.slice(0, 5).map(function (c) {
        var b = S.byCh[c]; return row("/tests#rev-" + c, IC.target, chName(c), chName(c), Math.round(100 * acc(c)) + "% · " + (b.c + b.w) + " " + Tp("ಉತ್ತರ", "answers"));
      }).join("") + "</div>";
      h += sec("ಅಧ್ಯಾಯವಾರು", "By chapter") + '<div class="acard">' + cs.sort(function (a, b) { return acc(a) - acc(b); }).map(function (c) {
        var b = S.byCh[c]; return hbar(esc(chName(c)), (b.c + b.w) + " " + Tp("ಉತ್ತರ", "answers") + " · " + b.q + Tp(" ಪ್ರಶ್ನೆ", " questions"), b.c, b.c + b.w, "/tests#ch-" + c);
      }).join("") + '<p class="legend2">' + Tp("ಕಡಿಮೆ ನಿಖರತೆಯ ಅಧ್ಯಾಯಗಳು ಮೊದಲು. ಅಧ್ಯಾಯ ಒತ್ತಿದರೆ ಟೆಸ್ಟ್ ತೆರೆಯುತ್ತದೆ.", "Weakest chapters first. Tap a chapter to take its test.") + "</p></div>";
      el.innerHTML = h;
    });
  }
  function testLabel(id) {
    var m;
    if ((m = /^ch-(\d+)(?:-(\d+))?$/.exec(id))) return chName(+m[1]) + (m[2] ? Tp(" · ಸೆಟ್ ", " · Set ") + m[2] : "");
    if ((m = /^s-kea-gc-comm-(\d+)-(\w+)$/.exec(id))) return Tp("KEA ಸಂವಹನ · ಟೆಸ್ಟ್ ", "KEA Communication · Test ") + m[1] + ({ kn: Tp(" · ಕನ್ನಡ", " · Kannada"), en: Tp(" · ಇಂಗ್ಲಿಷ್", " · English"), cs: Tp(" · ಕಂಪ್ಯೂಟರ್", " · Computer") }[m[2]] || "");
    if ((m = /^s-kea-fda-sda-(\d)-(\d+)-(\w+)$/.exec(id))) return Tp("FDA · SDA ಪತ್ರಿಕೆ ", "FDA · SDA Paper ") + m[1] + Tp(" · ಟೆಸ್ಟ್ ", " · Test ") + m[2];
    if ((m = /^s-gpstr-eng-(\d+)-(\w+)$/.exec(id))) return Tp("GPSTR English · ಟೆಸ್ಟ್ ", "GPSTR English · Test ") + m[1] + ({ qa: " · Reading", qb: " · Vocabulary", qc: Tp(" · ವ್ಯಾಕರಣ", " · Grammar"), qd: Tp(" · ಬರವಣಿಗೆ", " · Writing"), qe: Tp(" · ಬೋಧನೆ", " · Pedagogy") }[m[2]] || "");
    if ((m = /^s-gpstr-cst-(\d+)-(\w+)$/.exec(id))) return Tp("GPSTR Computer Science · ಟೆಸ್ಟ್ ", "GPSTR Computer Science · Test ") + m[1] + ({ xa: Tp(" · ಮೂಲಾಂಶ", " · Basics"), xb: " · Discrete", xc: " · Architecture", xd: " · Programming", xe: " · DBMS", xf: " · OS", xg: " · Software Engg.", xh: " · Algorithms", xi: " · Networks", xj: " · AI" }[m[2]] || "");
    if ((m = /^s-gpstr-kannada-(\d+)-(\w+)$/.exec(id))) return Tp("GPSTR ಕನ್ನಡ · ಟೆಸ್ಟ್ ", "GPSTR Kannada · Test ") + m[1] + ({ kl: Tp(" · ಸಾಹಿತ್ಯ", " · Literature"), kp: Tp(" · ಕಾವ್ಯಮೀಮಾಂಸೆ", " · Poetics"), kg: Tp(" · ವ್ಯಾಕರಣ", " · Grammar"), kc: Tp(" · ಛಂದಸ್ಸು", " · Prosody"), kt: Tp(" · ಭಾಷಾ ಬೋಧನೆ", " · Teaching") }[m[2]] || "");
    if ((m = /^s-kea-women-supervisor-(\d+)-(\w+)$/.exec(id))) return Tp("ಮಹಿಳಾ ಮೇಲ್ವಿಚಾರಕಿ · ಟೆಸ್ಟ್ ", "Women Supervisor · Test ") + m[1] + ({ wa: " · ICDS", wb: Tp(" · ಆಡಳಿತ", " · Administration"), wc: Tp(" · ತರಬೇತಿ", " · Training"), wd: Tp(" · ಮಗುವಿನ ವಿಕಾಸ", " · Child development"), we: Tp(" · ಪೋಷಣೆ", " · Nutrition"), wf: Tp(" · ಆರೋಗ್ಯ", " · Health"), wg: Tp(" · ಸಂವಹನ", " · Communication"), wh: Tp(" · ಉಸ್ತುವಾರಿ", " · Monitoring"), wi: Tp(" · ಕಾನೂನು, ಯೋಜನೆ", " · Laws, schemes") }[m[2]] || "");
    if ((m = /^s-kea-je-civil-(\d+)-(\w+)$/.exec(id))) return Tp("JE ಸಿವಿಲ್ · ಟೆಸ್ಟ್ ", "JE Civil · Test ") + m[1] + ({ ja: Tp(" · ಸಾಮಗ್ರಿ", " · Materials"), jb: " · Surveying", jc: " · Strength", jd: Tp(" · ನಿರ್ಮಾಣ", " · Construction"), jw: Tp(" · ನೀರು ಪೂರೈಕೆ", " · Water supply"), jh: " · Hydraulics", ji: Tp(" · ನೀರಾವರಿ", " · Irrigation"), jx: " · RCC, Steel", jt: Tp(" · ರಸ್ತೆ, Estimation", " · Transport") }[m[2]] || "");
    if ((m = /^s-kea-aao-(\d+)-(\w+)$/.exec(id))) return Tp("ಕೃಷಿ ಅಧಿಕಾರಿ · ಟೆಸ್ಟ್ ", "Agriculture Officer · Test ") + m[1] + ({ ag: " · Agronomy", sl: Tp(" · ಮಣ್ಣು", " · Soil"), bt: Tp(" · ತಳಿ, ಬೀಜ", " · Breeding"), mb: " · Physiology", pp: Tp(" · ಕೀಟ, ರೋಗ", " · Pests"), hf: Tp(" · ತೋಟಗಾರಿಕೆ", " · Horticulture"), ex: Tp(" · ಅರ್ಥಶಾಸ್ತ್ರ", " · Economics"), an: " · Engineering" }[m[2]] || "");
    if ((m = /^s-gpstr-(\d)-(\d+)-(\w+)$/.exec(id))) return Tp("GPSTR ಪತ್ರಿಕೆ ", "GPSTR Paper ") + m[1] + Tp(" · ಟೆಸ್ಟ್ ", " · Test ") + m[2] + ({ gk: Tp(" · ಸಾಮಾನ್ಯ ಜ್ಞಾನ", " · General Knowledge"), ca: Tp(" · ಪ್ರಚಲಿತ", " · Current Affairs"), kn: Tp(" · ಕನ್ನಡ", " · Kannada"), en: Tp(" · ಇಂಗ್ಲಿಷ್", " · English"), py: Tp(" · ಮನೋವಿಜ್ಞಾನ", " · Psychology"), cs: Tp(" · ಕಂಪ್ಯೂಟರ್", " · Computer"), va: Tp(" · ಮೌಲ್ಯ ಶಿಕ್ಷಣ", " · Value Education"), he: Tp(" · ಆರೋಗ್ಯ", " · Health"), ma: Tp(" · ಗಣಿತ", " · Mathematics"), mp: Tp(" · ಗಣಿತ ಬೋಧನೆ", " · Maths Pedagogy"), ph: Tp(" · ಭೌತಶಾಸ್ತ್ರ", " · Physics"), sp: Tp(" · ವಿಜ್ಞಾನ ಬೋಧನೆ", " · Science Pedagogy") }[m[3]] || "");
    if ((m = /^s-kea-ieo-hard-(\d+)-all$/.exec(id))) return Tp("IEO ಅಧ್ಯಾಯವಾರು ಕಠಿಣ ಟೆಸ್ಟ್ ", "IEO hard chapter test ") + m[1];
    if ((m = /^s-kea-ieo-(\d+)-(\w+)$/.exec(id))) return Tp("IEO ಪತ್ರಿಕೆ-2 · ಟೆಸ್ಟ್ ", "IEO Paper-2 · Test ") + m[1] + ({ po: Tp(" · ಸಂವಿಧಾನ", " · Polity"), mg: Tp(" · ನಿರ್ವಹಣೆ", " · Management"), ep: Tp(" · ಉದ್ಯಮಶೀಲತೆ", " · Entrepreneurship"), cm: Tp(" · ಸಂವಹನ", " · Communication"), bp: Tp(" · ವ್ಯವಹಾರ ಯೋಜನೆ", " · Business plan"), ms: Tp(" · MSME", " · MSME"), ac: Tp(" · ಕಾಯಿದೆಗಳು", " · Acts") }[m[2]] || "");
    if ((m = /^s-kea-beat-forester-(\d+)-(\w+)$/.exec(id))) return Tp("ಬೀಟ್ ಫಾರೆಸ್ಟರ್ · ಟೆಸ್ಟ್ ", "Beat Forester · Test ") + m[1] + ({ ma: Tp(" · ಗಣಿತ", " · Maths"), hi: Tp(" · ಇತಿಹಾಸ", " · History"), gs: Tp(" · ಭೂಗೋಳ", " · Geography"), pe: Tp(" · ಸಂವಿಧಾನ", " · Polity"), sc: Tp(" · ವಿಜ್ಞಾನ", " · Science") }[m[2]] || "");
    return { "mix": Tp("ಮಿಶ್ರ ಮಾಕ್ · ಕರ್ನಾಟಕ", "Mock · Karnataka"), "mix-in": Tp("ಮಿಶ್ರ ಮಾಕ್ · ಭಾರತ", "Mock · India"), "mix-lr": Tp("ಮಿಶ್ರ ಮಾಕ್ · ಭೂ ಸುಧಾರಣೆ", "Mock · Land reforms"), "mix-sc": Tp("ಮಿಶ್ರ ಮಾಕ್ · ವಿಜ್ಞಾನ", "Mock · Science"), "mix-kn": Tp("ಮಿಶ್ರ ಮಾಕ್ · ಕನ್ನಡ", "Mock · General Kannada"), "mix-en": Tp("ಮಿಶ್ರ ಮಾಕ್ · ಇಂಗ್ಲಿಷ್", "Mock · General English"), "mix-cs": Tp("ಮಿಶ್ರ ಮಾಕ್ · ಕಂಪ್ಯೂಟರ್", "Mock · Computer"), "mix-mx": Tp("ಮಿಶ್ರ ಮಾಕ್ · CDS / CSAT", "Mock · CDS / CSAT"), pyq: Tp("PYQ ಅಭ್ಯಾಸ", "PYQ practice") }[id] || id;
  }

  /* ---------- Saved (bookmarked) questions ---------- */
  function saved() {
    var bm = L.get("daksha-bm"), ids = Object.keys(bm).sort(function (a, b) { return bm[b].at - bm[a].at; });
    var html = head("ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು", "Saved questions", "/app/#revise");
    document.title = Tp("ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು", "Saved questions") + " · Daksha";
    if (!ids.length) {
      V.innerHTML = html + '<div class="acard empty-st"><b>' + T("ಇನ್ನೂ ಏನೂ ಉಳಿಸಿಲ್ಲ", "Nothing saved yet") + "</b><p>" + T("ಟೆಸ್ಟ್ ಬರೆಯುವಾಗ ಅಥವಾ ಉತ್ತರ ನೋಡುವಾಗ ☆ ಉಳಿಸಿ ಒತ್ತಿ. ಮುಖ್ಯ ಪ್ರಶ್ನೆಗಳು ಇಲ್ಲಿ ಸೇರುತ್ತವೆ.",
        "Tap ☆ Save while taking a test or reviewing answers. Important questions collect here.") + '</p><a class="btn btn-gold" href="/tests">' + Tp("ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Take a test") + " →</a></div>";
      return;
    }
    V.innerHTML = html + '<p class="lede">' + T(ids.length + " ಪ್ರಶ್ನೆಗಳು. ಉತ್ತರ ನೋಡಲು ಒತ್ತಿ.", ids.length + " questions. Tap to see the answer.") + '</p><a class="btn btn-gold wide" href="/tests#bm">' +
      Tp("ಇವುಗಳ ಅಭ್ಯಾಸ ಟೆಸ್ಟ್", "Practice these as a test") + ' →</a><div id="svl" style="margin-top:14px"><div class="skel" style="height:200px"></div></div>';
    var p2 = ["kn", "en", "cs", "mx"].filter(function (s) { return ids.some(function (id) { return id.indexOf(s + "-") === 0; }); });      // Paper-2 books with a saved question
    Promise.all([loadTests().then(function () { return Promise.all(p2.map(COMM.load)); }), load("pdfs").then(chapterNames).catch(function () {}), L.seriesQs(ids)]).then(function (got) {
      var M = got[2], K = ["ಅ", "ಆ", "ಇ", "ಈ"];
      (window.TESTS || []).forEach(function (t) { t.qs.forEach(function (q) { var id = L.qid(q); if (!M[id]) M[id] = Object.assign({ ch: t.ch }, q); }); });
      var el = document.getElementById("svl"); if (!el) return;
      var miss = 0;
      el.innerHTML = ids.map(function (id) {
        var q = M[id]; if (!q) { miss++; return ""; }
        return '<div class="svq"><div class="top"><small>' + esc(chName(q.ch)) + (q.pyq ? " · PYQ " + esc(q.pyq) : "") + '</small><button type="button" class="x" data-rm="' + id + '" aria-label="' + Tp("ತೆಗೆಯಿರಿ", "Remove") + '">' + svg(IC.trash) + "</button></div>" +
          L.passage(q, true) + L.para(q, q.q) + "<details><summary>" + Tp("ಉತ್ತರ ನೋಡಿ", "Show answer") + "</summary><ol>" + q.o.map(function (o, k) { return '<li class="' + (L.ok(q, k) ? "ok" : "") + '">' + K[k] + ") " + L.rich(q, o) + "</li>"; }).join("") + "</ol>" +
          (q.x ? '<div class="expl" style="margin-top:8px"><b>' + Tp("ವಿವರಣೆ", "Explanation") + ":</b> " + L.rich(q, q.x) + "</div>" : "") + "</details></div>";
      }).join("") + (miss ? '<p class="muted small">' + Tp(miss + " ಪ್ರಶ್ನೆಗಳು ಹೆಚ್ಚುವರಿ ಟೆಸ್ಟ್‌ಗಳಿಂದ; ಅಭ್ಯಾಸ ಟೆಸ್ಟ್‌ನಲ್ಲಿ ಸಿಗುತ್ತವೆ.", miss + " questions are from extra tests; they appear in the practice test.") + "</p>" : "");
      el.querySelectorAll("[data-rm]").forEach(function (b) { b.onclick = function () {
        var o = L.get("daksha-bm"); delete o[b.dataset.rm]; L.put("daksha-bm", o); D.toast(Tp("ತೆಗೆಯಲಾಗಿದೆ", "Removed")); saved();
      }; });
    }).catch(function () { var el = document.getElementById("svl"); if (el) el.innerHTML = offlineNote(); });
  }

  /* ---------- Downloads: PDFs kept on this phone by the offline service worker ---------- */
  function downloads() {
    V.innerHTML = head("ಡೌನ್‌ಲೋಡ್‌ಗಳು", "Downloads", "/app/#profile") + '<p class="lede">' + T("ನೀವು ತೆರೆದ PDFಗಳು ಈ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿದು ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ತೆರೆಯುತ್ತವೆ. ಜಾಗ ಬೇಕಾದರೆ ಇಲ್ಲಿ ಅಳಿಸಿ.",
      "PDFs you open are kept on this phone and open without internet. Delete them here to free space.") + '</p><div id="dl"><div class="skel" style="height:120px"></div></div>';
    document.title = Tp("ಡೌನ್‌ಲೋಡ್‌ಗಳು", "Downloads") + " · Daksha";
    if (!("caches" in window)) { document.getElementById("dl").innerHTML = '<p class="muted">' + T("ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಆಫ್‌ಲೈನ್ ಸಂಗ್ರಹ ಲಭ್ಯವಿಲ್ಲ.", "Offline storage isn't available in this browser.") + "</p>"; return; }
    var names = {};
    load("pdfs").then(function (d) { (d.items || []).forEach(function (b) { if (b.file) names[b.file] = b.title; (b.chapters || []).forEach(function (c) { names[c.file] = c.n + ". " + c.title + " · " + b.title; }); }); }).catch(function () {})
      .then(function () { return caches.keys(); })
      .then(function (ks) {
        return Promise.all(ks.filter(function (k) { return /^daksha-/.test(k); }).map(function (k) {
          return caches.open(k).then(function (c) { return c.keys().then(function (rs) {
            return Promise.all(rs.filter(function (r) { return /\.pdf(\?|#|$)/i.test(r.url); }).map(function (r) {
              return c.match(r).then(function (res) {
                var len = +(res && res.headers.get("content-length")) || 0;
                return (len ? Promise.resolve(len) : res.clone().blob().then(function (b) { return b.size; })).then(function (sz) { return { cache: k, req: r, size: sz }; });
              });
            }));
          }); });
        }));
      })
      .then(function (lists) {
        var all = [].concat.apply([], lists), total = all.reduce(function (s, x) { return s + x.size; }, 0), el = document.getElementById("dl"); if (!el) return;
        var mb = function (b) { return (b / 1048576).toFixed(1) + " MB"; };
        var h = '<div class="acard stats"><div class="srow">' + stat(all.length, "ಆಫ್‌ಲೈನ್ PDF", "offline PDFs") + stat(mb(total), "ಬಳಸಿದ ಜಾಗ", "space used") + '<div class="kv" id="quota"></div></div></div>';
        h += all.length ? '<div class="alist">' + all.map(function (x, i) {
          var path = new URL(x.req.url).pathname;
          return '<div class="arow"><span class="ai">' + svg(IC.book) + '</span><a class="at" href="' + safe(path) + '" target="_blank" rel="noopener"><b>' + esc(names[path] || decodeURIComponent(path.split("/").pop())) + "</b><small>" + mb(x.size) + " · " + Tp("ಆಫ್‌ಲೈನ್ ಲಭ್ಯ", "available offline") +
            '</small></a><button type="button" class="icon-btn" data-del="' + i + '" aria-label="' + Tp("ಅಳಿಸಿ", "Delete") + '">' + svg(IC.trash) + "</button></div>";
        }).join("") + "</div>" : '<div class="acard empty-st"><b>' + T("ಇನ್ನೂ ಯಾವುದೇ PDF ಉಳಿಸಿಲ್ಲ", "No PDFs saved yet") + "</b><p>" + T("ಗ್ರಂಥಾಲಯದಲ್ಲಿ ಅಧ್ಯಾಯ ತೆರೆಯಿರಿ; ಅದು ಇಲ್ಲಿ ಆಫ್‌ಲೈನ್‌ಗಾಗಿ ಉಳಿಯುತ್ತದೆ.", "Open a chapter in the library and it is kept here for offline reading.") + '</p><a class="btn btn-gold" href="#study">' + Tp("ಅಧ್ಯಯನ", "Study") + " →</a></div>";
        el.innerHTML = h;
        el.querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { var x = all[+b.dataset.del]; caches.open(x.cache).then(function (c) { return c.delete(x.req); }).then(downloads); }; });
        if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { var q = document.getElementById("quota"); if (q && e.quota) q.innerHTML = "<b>" + mb(e.quota - e.usage) + "</b><span>" + T("ಲಭ್ಯ ಜಾಗ", "space free") + "</span>"; });
      }).catch(function () { var el = document.getElementById("dl"); if (el) el.innerHTML = offlineNote(); });
  }

  D.track("app-home", "ಆ್ಯಪ್ ಮುಖಪುಟ");
  route();
})();
