/* Daksha 2.0 library: one card per subject set (study book + PYQ book + tests), with Kannada and English editions inside.
   Books come from data/pdfs.json (through LIB), the grouping from data/library-sets.json (its "_how" line explains the rules).
   Old links (/library/#<book slug>) keep working: they open the book's set with that edition chosen.
   Stored here: daksha-lib-lang (filter), daksha-lib-ed (edition last chosen), daksha-lib-want (books this device asked for in English).
   The app still uses lib-page.js. Every word here goes through L(kn, en), so #main is marked data-noi18n. */
(function () {
  var UI = window.DUI, D = window.D, LN = window.LEARN, L = UI.L, ic = UI.icon, esc = D.esc, safe = D.safe, main = document.getElementById("main");
  var T = window.DT || function (s) { return s; };                /* book descriptions: English from the site's table */
  var books = [], sets = [], shelves = [], vote = [], shelf = "", lang = str("daksha-lib-lang"), want = D.get("daksha-lib-want"), cur = null, pick = {}, from = "";
  if (lang !== "kn" && lang !== "en") lang = "";
  function str(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function keep(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var KN = '<em class="vs-p k">ಕನ್ನಡ</em>', EN = '<em class="vs-p e">English</em>', BI = '<em class="vs-p b">' + L("ದ್ವಿಭಾಷೆ", "Bilingual") + "</em>", SOON = '<em class="vs-p s">' + L("English ಶೀಘ್ರ", "English soon") + "</em>";
  var READ = L("ಓದಿ", "Read");
  var NAMES = { read: READ, study: L("ಅಧ್ಯಯನ ಪುಸ್ತಕ", "Study book"), pyq: L("PYQ ಪುಸ್ತಕ", "PYQ book"), mag: L("ಮಾಸಿಕ", "Magazine") };
  var LINES = { study: L("ಪೂರ್ಣ ಪಾಠಗಳು: ನಕ್ಷೆ, ಚಿತ್ರ ಮತ್ತು ವಿವರಣೆ ಸಹಿತ.", "Full lessons with maps, pictures and explanations."), pyq: L("ಹಿಂದಿನ ಪರೀಕ್ಷೆಗಳ ಪ್ರಶ್ನೆ, ಉತ್ತರ ಮತ್ತು ವಿವರಣೆ.", "Past exam questions with answers and explanations."), mag: L("ತಿಂಗಳ ಪ್ರಮುಖ ವಿದ್ಯಮಾನಗಳು ಒಂದೇ ಕಡೆ.", "The month's important events in one place.") };

  main.setAttribute("data-noi18n", "");
  main.innerHTML = '<div class="v-wrap vs"><header class="v-ph"><div><h1>' + L("ಗ್ರಂಥಾಲಯ", "Library") + "</h1><p>" + L("ಎಲ್ಲ ಪುಸ್ತಕಗಳು ಉಚಿತ. ಲಾಗಿನ್ ಇಲ್ಲದೆ ಓದಿ, ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.", "Every book is free. Read or download without a login.") + "</p></div>" +
    '<label class="v-search">' + ic("search") + '<span class="sr">' + L("ಹುಡುಕಿ", "Search") + '</span><input id="vs-q" type="search" autocomplete="off" placeholder="' + L("ಪುಸ್ತಕ ಅಥವಾ ಅಧ್ಯಾಯ ಹುಡುಕಿ", "Search books or chapters") + '"></label></header>' +
    '<div class="vs-top" id="vs-top"><span class="skel"></span></div>' +
    '<div class="vs-filt"><div class="vs-seg" id="vs-lang" role="group" aria-label="' + L("ಪುಸ್ತಕದ ಭಾಷೆ", "Book language") + '"></div><div class="v-chips" id="vs-cats" role="group" aria-label="' + L("ವಿಷಯ", "Subject") + '"></div></div>' +
    '<div class="vs-grid" id="vs-grid" aria-live="polite"><span class="skel"></span><span class="skel"></span><span class="skel"></span><span class="skel"></span></div></div>' +
    '<div class="vs-pan" id="vs-pan" role="dialog" aria-modal="true" aria-labelledby="vs-h" hidden><div class="bg" data-close></div><div class="box" id="vs-body"></div></div>';
  function $(id) { return document.getElementById(id); }
  var grid = $("vs-grid"), top = $("vs-top"), q = $("vs-q"), segs = $("vs-lang"), cats = $("vs-cats"), pan = $("vs-pan"), body = $("vs-body");
  UI.ready();

  /* ---------- data ---------- */
  function slug(b) { return LIB.slugOf(b); }
  function url(b) { return b.file ? encodeURI(b.file) : b.link; }
  function fresh(b) { return b.date && Date.now() - new Date(b.date) < 21 * 864e5; }
  function testId(b, c) { return +c.test || (+b.ch_offset || 0) + c.n; }
  function size(b) { return parseFloat(b.size) || 0; }
  function group(conf) {
    var by = {}, used = {};
    books.forEach(function (b) { by[slug(b)] = b; });
    function make(kind, s, o) {                                    /* one book of a set, with its editions */
      var kn = by[s], en = by[s + "-english"], both = (o.both || []).indexOf(kind) >= 0; if (!kn && !en) return null;
      if (kn) used[s] = 1; if (en) used[s + "-english"] = 1;
      return { kind: kind, kn: kn, en: en, both: both, soon: !en && !both && (o.soon || []).indexOf(kind) >= 0 };
    }
    shelves = conf.shelves || []; vote = conf.vote || [];
    sets = (conf.sets || []).map(function (o) {
      var s = Object.assign({}, o); s.parts = [o.study && make("study", o.study, o), o.pyq && make("pyq", o.pyq, o)].filter(Boolean); return s;
    });
    books.forEach(function (b) {                                  /* a new book nobody has put in a set yet */
      var s = slug(b), base = s.replace(/-english$/, ""); if (used[s]) return;
      if (base !== s && by[base]) return;                         /* waits for its Kannada edition's turn in this loop */
      var sh = shelves.filter(function (x) { return (x.cats || []).indexOf(b.category) >= 0; })[0], ca = sh && sh.id === "ca", kind = ca ? "mag" : b.category === "PYQ" ? "pyq" : "study";
      var p = make(kind, base, {}), kn = b.title, en = b.title_en || b.title;
      if (ca) { kn = kn.split(" · ").pop(); en = en.split(" · ").pop().replace(/\s*\([^)]*\)$/, ""); }
      else en = en.replace(/\s*\((Full Book|English Edition)\)$/, "");
      sets.push({ id: "set-" + base, shelf: sh ? sh.id : "more", kn: kn, en: en, tone: ca ? "rose" : "lav", dark: ca ? "#5E1424" : "#272361", tl: ca ? "kn" : "", noen: ca, parts: [p] });
    });
    sets = sets.filter(function (s) { return s.parts.length; });
    function born(s) { var b = s.parts[0].kn || s.parts[0].en; return fresh(b) ? b.date : ""; }
    sets.slice().sort(function (a, b) { return born(b).localeCompare(born(a)); }).slice(0, 3).forEach(function (s) { s.isnew = !!born(s); });   /* "New" on the three latest only */
    sets.forEach(function (s) {                                   /* tests and chapters belong to the first book that has them */
      if (s.series) { s.tb = s.parts[0].kn || s.parts[0].en; s.tn = s.series.n; s.turl = s.series.url; return; }   /* full tests on the series page */
      s.parts.forEach(function (p) {
        var b = p.kn || p.en; if (b.no_tests && b.chapters && !s.cb) s.cb = b;   /* cb: chapters to read, but no online tests */
        if (s.tb || b.no_tests || !(b.tests || b.chapters)) return;
        s.tb = b; s.tn = {}; (b.chapters || []).forEach(function (c) { if (!c.no_test) s.tn[testId(b, c)] = 1; }); s.tn = Object.keys(s.tn).length || +b.ntests || 0;   /* ntests: a book with tests but no chapter PDFs */
        s.turl = "/tests" + (b.tests || (+b.ch_offset ? "#in" : ""));
      });
    });
  }
  function has(p, l) { return p.both || !!p[l]; }                 /* can this book be read in that language? */
  function setHas(s, l) { return !l || s.parts.some(function (p) { return has(p, l); }); }
  function siteLang() { return UI.site_en ? "en" : UI.lang === "kn" ? "kn" : str("daksha-lang"); }              /* the address decides: / = English edition first, /kn/ = Kannada first */
  function edition(p, l) { l = l || lang || str("daksha-lib-ed") || siteLang() || "kn"; return p[l] || p.kn || p.en; }
  function chBook(s, set) {                                       /* chapters to read: the chosen edition when it has its own, else the first book that has them. Same test ids in both. */
    var b = s.tb || s.cb, p = b && s.parts.filter(function (x) { return x.kn === b || x.en === b; })[0], e = p && edition(p, set && pick[p.kind]);
    return e && (e.chapters || []).length ? e : b;
  }
  function name(s) { return L(s.kn, s.en); }
  function part(s, p) { return (p.kind === "study" && s.what_en && L(s.what_kn, s.what_en)) || NAMES[p.kind]; }
  function other(s) { return L(s.en, s.kn); }
  function pills(p) { return p.both ? BI : (p.kn ? KN : "") + (p.en ? EN : p.soon ? SOON : ""); }
  function testPills(s) { return (s.tl !== "en" ? KN : "") + (s.tl !== "kn" ? EN : ""); }
  function testName(s) { return s.tn ? s.tn + " " + L("ಟೆಸ್ಟ್", s.tn === 1 ? "test" : "tests") : L("ಟೆಸ್ಟ್", "Test"); }
  function cover(b, w) { return '<img src="' + safe(b.cover || "/assets/covers/book.webp") + '" alt="" loading="lazy" width="' + (w || 300) + '" height="' + Math.round((w || 300) * 1.4167) + '">'; }
  function readOf(b) { var r = D.get("daksha-read"); return (b.chapters || []).filter(function (c) { return r[testId(b, c)]; }).length; }
  function setOf(s) { return sets.filter(function (x) { return x.parts.some(function (p) { return (p.kn && slug(p.kn) === s) || (p.en && slug(p.en) === s); }); })[0]; }

  /* ---------- top: newest book + continue reading ---------- */
  function next() {                                               /* the chapter after the one read last */
    var r = D.get("daksha-read"), best = null;
    sets.forEach(function (s) { var b = chBook(s); if (b) (b.chapters || []).forEach(function (c, i) { var at = +r[testId(b, c)] || 0; if (at && (!best || at > best.at)) best = { at: at, s: s, b: b, i: i }; }); });
    if (!best) return null;
    var ch = best.b.chapters, n = ch.slice(best.i + 1).concat(ch.slice(0, best.i)).filter(function (c) { return c.file && !r[testId(best.b, c)]; })[0];
    return n ? Object.assign(best, { c: n }) : null;
  }
  function drawTop() {
    var s = sets.slice().filter(function (x) { return x.parts[0].kind !== "mag"; }).sort(function (a, b) {
      function k(x) { return x.parts.map(function (p) { var b = p.kn || p.en; return (b.date || "") + (b.chapters ? "b" : "a"); }).sort().pop(); }
      return k(b).localeCompare(k(a));
    })[0], n = next(), h = "";
    if (s) {
      var p = s.parts[0], b = edition(p, lang || str("daksha-lib-ed") || UI.lang), two = s.parts[1] && edition(s.parts[1], "en"), N = (b.chapters || []).length;
      h = '<section class="vs-hero" style="--dk:' + esc(s.dark) + '"><div><span class="nw">' + (fresh(b) ? L("ಹೊಸ ಪುಸ್ತಕ", "New book") : L("ಇತ್ತೀಚಿನ ಪುಸ್ತಕ", "Latest book")) + "</span><h2>" + esc(name(s)) + "</h2><p>" +
        esc(L(s.blurb_kn, s.blurb_en) || (N ? N + " " + L("ಅಧ್ಯಾಯ · ", "chapters · ") : "") + (b.size || "PDF")) + '</p><div class="bt"><button type="button" class="vs-b w" data-set="' + esc(s.id) + '" data-to="' + (N ? "chapters" : "") + '" data-open="' + (b === p.en ? "en" : "kn") + '">' + ic("book") + (p.both ? L("ಓದಿ", "Read") : L((b === p.en ? "English" : "ಕನ್ನಡ") + "ದಲ್ಲಿ ಓದಿ", "Read in " + (b === p.en ? "English" : "ಕನ್ನಡ"))) + "</button>" +
        '<button type="button" class="vs-b g" data-set="' + esc(s.id) + '" data-open="' + (b === p.en ? "en" : "kn") + '">' + L("ಪೂರ್ಣ ಸೆಟ್ ನೋಡಿ", "See the full set") + '</button></div></div><div class="cv" aria-hidden="true">' + (two ? cover(two) : "") + cover(b) + "</div></section>";
      if (b === p.en) h = h.replace("Englishದಲ್ಲಿ", "English ನಲ್ಲಿ");
    }
    if (n) {
      var d = readOf(n.b), tot = n.b.chapters.length;
      h += '<section class="v-card vs-cont"><h2>' + L("ಓದು ಮುಂದುವರಿಸಿ", "Continue reading") + '</h2><div class="r">' + cover(n.b, 82) + "<div><b>" + esc(name(n.s)) + "</b>" + UI.bar(100 * d / tot) + "<small>" + L(tot + " ಅಧ್ಯಾಯಗಳಲ್ಲಿ " + d + " ಓದಿದ್ದೀರಿ", d + " of " + tot + " chapters read") + '</small></div></div><div class="nx"><small>' + L("ಮುಂದಿನ ಅಧ್ಯಾಯ", "Next chapter") + "</small><b>" + n.c.n + ". " + esc(L(n.c.title, n.c.title_en || n.c.title)) + "</b></div>" +
        chLink(n.s, n.b, n.c, "vs-b", L("ಮುಂದುವರಿಸಿ", "Continue")) + "</section>";
    }
    top.className = "vs-top" + (n && s ? " two" : ""); top.innerHTML = h;
  }
  function chLink(s, b, c, cls, label) { return '<a class="' + cls + '" href="' + safe(encodeURI(c.file || "")) + '" data-ch="' + testId(b, c) + '" data-t="' + esc(c.n + ". " + L(c.title, c.title_en || c.title)) + '" data-s="' + esc(name(s)) + '">' + label + "</a>"; }

  /* ---------- shelves ---------- */
  function row(a, b) { return '<span class="ln"><span>' + a + '</span><span class="pl">' + b + "</span></span>"; }
  function card(s) {
    var a = edition(s.parts[0]), b = s.parts[1] && edition(s.parts[1], lang || "en");
    if (s.parts.length === 1 && s.parts[0].kn && s.parts[0].en) b = a === s.parts[0].kn ? s.parts[0].en : s.parts[0].kn;
    if (b && (lang || str("daksha-lib-ed") || siteLang()) === "en" && !s.parts[0].en && !s.parts[0].both && s.parts[1] && b === s.parts[1].en) { var t = a; a = b; b = t; }   /* only its PYQ book is in English: that cover in front */
    return '<button type="button" class="vs-card" data-set="' + esc(s.id) + '"><span class="sg ' + esc(s.tone || "lav") + (b ? " two" : "") + '">' + (s.isnew ? '<em class="nw">' + L("ಹೊಸದು", "New") + "</em>" : "") + cover(a) + (b ? cover(b) : "") +
      '</span><span class="tx"><b>' + esc(name(s)) + "</b><small>" + esc(other(s)) + "</small>" + s.parts.map(function (p) { return row(part(s, p), pills(p)); }).join("") + (s.tb ? row(testName(s), testPills(s)) : "") + "</span></button>";
  }
  function askable() { return vote.map(function (id) { return sets.filter(function (s) { return s.id === id; })[0]; }).filter(function (s) { return s && !has(s.parts[0], "en"); }); }
  function wantBtn(s, cls) { var on = want[s.id]; return '<button type="button" class="' + cls + (on ? " on" : "") + '" data-want="' + esc(s.id) + '" aria-pressed="' + !!on + '">' + (on ? ic("check") + L("ಕೇಳಿದ್ದೀರಿ", "Requested") : L("ನನಗೆ ಬೇಕು", "I want this")) + "</button>"; }
  function voteBox() {
    var a = askable(); if (!a.length) return "";
    return '<section class="vs-sh n2 vote"><h2>' + L("ನಿಮ್ಮ ಆಯ್ಕೆ", "Your choice") + '</h2><div class="vs-vote"><h3>' + L("ಮುಂದೆ ಯಾವ ಪುಸ್ತಕ English ನಲ್ಲಿ ಬೇಕು?", "Which book do you want in English next?") + "</h3><p>" + L("ಒಮ್ಮೆ ಒತ್ತಿ. ಹೆಚ್ಚು ಜನ ಕೇಳಿದ ಪುಸ್ತಕವನ್ನು ಮೊದಲು ಅನುವಾದಿಸುತ್ತೇವೆ.", "Tap once. We translate the most requested book first.") + "</p>" +
      a.map(function (s) { return '<div class="o"><span>' + esc(name(s)) + "</span>" + wantBtn(s, "w") + "</div>"; }).join("") + "</div></section>";
  }
  function render() {
    var s = q.value.trim().toLowerCase(), hits = "", h = "";
    function hit(x) { return String(x || "").toLowerCase().indexOf(s) >= 0; }
    var list = sets.filter(function (x) {
      return (!shelf || x.shelf === shelf) && setHas(x, lang) && (!s || hit(x.kn) || hit(x.en) || x.parts.some(function (p) { return [p.kn, p.en].some(function (b) { return b && (hit(b.title) || hit(b.title_en) || hit(b.category)); }); }));
    });
    shelves.forEach(function (sh) {
      var l = list.filter(function (x) { return x.shelf === sh.id; }); if (!l.length) return;
      h += '<section class="vs-sh n' + Math.min(4, l.length) + '"><h2>' + esc(L(sh.kn, sh.en)) + (sh.note_en ? "<small>" + esc(L(sh.note_kn, sh.note_en)) + "</small>" : "") + '</h2><div class="rw">' + l.map(card).join("") + "</div></section>";
    });
    if (s) sets.forEach(function (x) {
      var tb = x.tb || x.cb; if (!tb || (shelf && x.shelf !== shelf) || !setHas(x, lang)) return;
      (tb.chapters || []).forEach(function (c) { if (hit(c.title) || hit(c.title_en)) hits += '<button type="button" class="v-row" data-set="' + esc(x.id) + '" data-c="' + c.n + '"><img src="' + safe(c.cover || tb.cover) + '" alt="" loading="lazy" width="38" height="52"><span><b>' + c.n + ". " + esc(L(c.title, c.title_en || c.title)) + "</b><small>" + esc(name(x)) + "</small></span>" + ic("next") + "</button>"; });
    });
    if (hits) h += '<section class="v-card vs-hits"><h2>' + L("ಅಧ್ಯಾಯಗಳು", "Chapters") + '</h2><div class="v-list">' + hits + "</div></section>";
    if (!h) h = '<p class="v-empty">' + (s ? L("“" + esc(q.value) + "” ಸಿಗಲಿಲ್ಲ. ಚಿಕ್ಕ ಪದ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಹೆಸರಿನಿಂದ ಹುಡುಕಿ.", "No match for “" + esc(q.value) + "”. Try a shorter word.") : L("ಈ ವಿಷಯದಲ್ಲಿ English ಪುಸ್ತಕ ಇನ್ನೂ ಇಲ್ಲ.", "No " + (lang === "kn" ? "Kannada" : "English") + " book in this subject yet.")) + "</p>";
    grid.innerHTML = h + (s || lang === "kn" || shelf ? "" : voteBox());
    top.hidden = !!(s || shelf || lang);                           /* searching or filtering: results first */
  }
  function filters() {
    segs.innerHTML = [["", L("ಎಲ್ಲಾ", "All")], ["kn", "ಕನ್ನಡ"], ["en", "English"]].map(function (x) { return '<button type="button" data-l="' + x[0] + '" aria-pressed="' + (x[0] === lang) + '">' + x[1] + "</button>"; }).join("");
    cats.innerHTML = [{ id: "", kn: "ಎಲ್ಲ ವಿಷಯ", en: "All subjects" }].concat(shelves.filter(function (x) { return sets.some(function (s) { return s.shelf === x.id; }); })).map(function (x) { return '<button type="button" data-c="' + esc(x.id) + '" aria-pressed="' + (x.id === shelf) + '">' + esc(L(x.kn, x.en)) + "</button>"; }).join("");
  }

  /* ---------- inside a set ---------- */
  function edRow(p, l) {
    var b = p[l], on = edition(p, pick[p.kind]) === b && !!b, t = l === "kn" ? "ಕನ್ನಡ ಆವೃತ್ತಿ" : "English Edition";
    if (b) { var pg = String(b.description || "").match(/(\d[\d,]*) (?:pages|ಪುಟ)/); return '<button type="button" class="ed" role="radio" aria-checked="' + on + '" data-ed="' + l + '" data-k="' + p.kind + '"><span><b>' + (p.both ? "ಕನ್ನಡ + English" : t) + "</b><small>" + (pg ? pg[1] + " " + L("ಪುಟ", "pages") + " · " : "") + esc(b.size || "PDF") + "</small></span><i></i></button>"; }
    if (l === "kn" || p.both || cur.noen) return "";
    return '<div class="ed off"><span><b>' + t + "</b><small>" + (p.soon ? L("ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ", "Coming soon") : L("ಇನ್ನೂ ಬಂದಿಲ್ಲ", "Not available yet")) + "</small></span>" + (p.soon ? '<em class="vs-p s">' + L("ಶೀಘ್ರ", "Soon") + "</em>" : wantBtn(cur, "wb")) + "</div>";
  }
  function partHTML(p) {
    var b = edition(p, pick[p.kind]), chs = (cur.tb || cur.cb) && b === chBook(cur, 1) && (b.chapters || []).some(function (c) { return c.file; }), d = T(b.description || "");
    return '<article class="pt" data-part="' + p.kind + '"><div class="im">' + cover(b, 176) + '</div><div class="inf"><h3>' + part(cur, p) + '</h3><p class="d">' + (cur.line_en ? esc(L(cur.line_kn, cur.line_en)) : LINES[p.kind]) + '</p><div class="eds" role="radiogroup" aria-label="' + L("ಆವೃತ್ತಿ", "Edition") + '">' + edRow(p, "kn") + edRow(p, "en") + '</div><div class="ac">' +
      (b.file ? '<button type="button" class="vs-b" data-read="' + esc(slug(b)) + '">' + ic("book") + L("ಓದಿ", "Read") + "</button>" : chs ? '<button type="button" class="vs-b" data-to="chapters">' + ic("book") + NAMES.read + "</button>" : "") +
      '<a class="vs-b o" href="' + safe(url(b)) + '"' + (b.file ? " download" : ' target="_blank" rel="noopener"') + ' data-dl="' + esc(slug(b)) + '">' + ic("dl") + L("ಡೌನ್‌ಲೋಡ್", "Download") + '</a><button type="button" class="vs-b o sq" data-share="' + esc(slug(b)) + '" aria-label="' + L("ಹಂಚಿಕೊಳ್ಳಿ", "Share") + '" title="' + L("ಹಂಚಿಕೊಳ್ಳಿ", "Share") + '">' + ic("send") + "</button></div>" +
      (d ? "<details><summary>" + L("ಈ ಪುಸ್ತಕದಲ್ಲಿ ಏನಿದೆ", "What is in this book") + "</summary><p>" + esc(d) + "</p></details>" : "") + "</div></article>";
  }
  var all = false;
  function chapters(s) {
    var b = chBook(s, 1), r = D.get("daksha-read"), ch = (b && b.chapters) || [], p = b && s.parts.filter(function (x) { return x.kn === b || x.en === b; })[0]; if (!ch.length) return "";
    var first = all || ch.length <= 8 ? ch : ch.slice(0, 6), tag = p.both ? BI : p.en === b ? "English" : "ಕನ್ನಡ";
    return '<section class="chs" id="vs-ch"><h3>' + L("ಅಧ್ಯಾಯಗಳು", "Chapters") + "<small>" + L(ch.length + " ರಲ್ಲಿ " + readOf(b) + " ಓದಿದ್ದೀರಿ", readOf(b) + " of " + ch.length + " read") + "</small></h3>" + first.map(function (c) {
      var id = testId(b, c), done = r[id];
      return '<div class="c' + (done ? " done" : "") + '" data-n="' + c.n + '"><span class="n">' + (done ? ic("check") : c.n) + '</span><span class="m"><b>' + c.n + ". " + esc(L(c.title, c.title_en || c.title)) + "</b><small>" + [c.size && esc(c.size), p.both ? L("ದ್ವಿಭಾಷೆ", "Bilingual") : tag].filter(Boolean).join(" · ") + '</small></span><span class="a">' +
        (c.file ? chLink(s, b, c, "", L("ಓದಿ", "Read")) : "") + (b.no_tests || c.no_test ? "" : '<a class="t" href="/tests#ch-' + id + '">' + L("ಟೆಸ್ಟ್", "Test") + "</a>") + "</span></div>";
    }).join("") + (first.length < ch.length ? '<button type="button" class="more" data-all>' + L("ಎಲ್ಲ " + ch.length + " ಅಧ್ಯಾಯ ತೋರಿಸಿ", "Show all " + ch.length + " chapters") + "</button>" : "") + "</section>";
  }
  function side(s) {
    if (!s.tb) return "";
    return '<aside class="sd"><h3>' + (s.series ? L("ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ", "Free test series") : s.tn ? L("ಅಧ್ಯಾಯವಾರು ಟೆಸ್ಟ್", "Chapter tests") : L("ಟೆಸ್ಟ್", "Test")) + "</h3><p>" + (s.series ? esc(L(s.series.note_kn, s.series.note_en)) : s.tl === "kn" ? L("ಪ್ರಶ್ನೆಗಳು ಕನ್ನಡದಲ್ಲಿವೆ.", "Questions in Kannada.") : s.tl === "en" ? L("ಪ್ರಶ್ನೆಗಳು English ನಲ್ಲಿವೆ.", "Questions in English.") : L("ಪ್ರಶ್ನೆಗಳು ಕನ್ನಡ ಮತ್ತು English ಎರಡರಲ್ಲೂ ಇವೆ.", "Questions in both Kannada and English.")) + "</p>" +
      (s.tn ? '<div class="nm"><span><strong>' + s.tn + "</strong>" + L("ಟೆಸ್ಟ್", "tests") + "</span>" + (s.q ? "<span><strong>" + s.q.toLocaleString("en-IN") + "</strong>" + L("ಪ್ರಶ್ನೆ", "questions") + "</span>" : "") + "</div>" : "") +
      '<a class="vs-b" href="' + safe(s.turl) + '">' + L("ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Start a test") + "</a>" + (s.more ? "<hr><b>" + esc(L(s.more.kn, s.more.en)) + "</b><p>" + L("ಪುಸ್ತಕದಲ್ಲಿ ಇಲ್ಲದ ಇನ್ನೂ " + s.more.q.toLocaleString("en-IN") + " ಪ್ರಶ್ನೆಗಳು, ಹಂತ ಹಂತದ ಪರಿಹಾರ ಸಹಿತ.", s.more.q.toLocaleString("en-IN") + " more questions that are not in the book, with step-by-step solutions.") + '</p><a class="vs-b o" href="' + safe(s.more.url) + '">' + L("ಈ ಟೆಸ್ಟ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ", "Open these tests") + "</a>" : "") + (s.tn && !s.series ? "<hr><b>" + L("ನಿಮ್ಮ ಪ್ರಗತಿ ಹಾಗೆಯೇ ಇರುತ್ತದೆ", "Your progress stays") + "</b><p>" + L("ಭಾಷೆ ಬದಲಿಸಿದರೂ ಓದಿದ ಅಧ್ಯಾಯ ಮತ್ತು ಅಂಕಗಳು ಬದಲಾಗುವುದಿಲ್ಲ.", "Change the language at any time. Chapters you have read and your scores stay the same.") + "</p>" : "") + "</aside>";
  }
  function headSeg(s) {                                           /* the set-wide switch, only where a book has two editions */
    if (!s.parts.some(function (p) { return p.kn && p.en; })) return "";
    var l = s.parts.filter(function (p) { return p.kn && p.en; }).map(function (p) { return edition(p, pick[p.kind]) === p.en ? "en" : "kn"; }), same = l.every(function (x) { return x === l[0]; });
    return '<div class="vs-seg" role="group" aria-label="' + L("ಪುಸ್ತಕದ ಭಾಷೆ", "Book language") + '">' + [["kn", "ಕನ್ನಡ"], ["en", "English"]].map(function (x) { return '<button type="button" data-edall="' + x[0] + '" aria-pressed="' + (same && l[0] === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>";
  }
  function draw() {
    var s = cur, y = pan.scrollTop, bits = s.parts.map(function (p) { return part(s, p); }).concat(s.tb ? [testName(s)] : []);
    body.innerHTML = '<header class="hd" style="--dk:' + esc(s.dark) + '"><div><h2 id="vs-h">' + esc(name(s)) + "</h2><p>" + esc(other(s)) + " · " + bits.join(" · ") + "</p></div>" + headSeg(s) + '<button type="button" class="cl" data-close aria-label="' + L("ಮುಚ್ಚಿ", "Close") + '">' + ic("x") + '</button></header><div class="bks' + (s.parts.length > 1 ? " two" : "") + '">' + s.parts.map(partHTML).join("") + "</div>" +
      (s.tb || s.cb ? '<div class="low' + (!s.tb || (s.tb.chapters || []).length ? "" : " one") + '"' + (s.tb ? "" : ' style="grid-template-columns:1fr"') + ">" + chapters(s) + side(s) + "</div>" : "") + setPrint(s);
    pan.scrollTop = y;
  }
  function to(el, hit) { if (!el) return; el.scrollIntoView({ block: hit ? "center" : "start" }); if (hit) el.classList.add("hit"); }
  function open(key, o) {                                         /* key = set id or book slug; o.old: the address already names it (page load, Forward) */
    o = o || {}; var s = sets.filter(function (x) { return x.id === key; })[0], book = !s && setOf(key); if (!s) s = book; if (!s) return;
    var was = !pan.hidden; cur = s; pick = {}; if (o.ed && s.parts[0][o.ed]) pick[s.parts[0].kind] = o.ed; all = !!(o.ch && o.ch > 6); from = s.id;
    if (book) s.parts.forEach(function (p) { if (p.en && slug(p.en) === key) pick[p.kind] = "en"; else if (p.kn && slug(p.kn) === key) pick[p.kind] = "kn"; });
    pan.hidden = false; document.body.style.overflow = "hidden"; pan.scrollTop = 0; draw(); body.querySelector(".cl").focus({ preventScroll: true });
    if (!o.old && !was) history.pushState({ book: 1 }, "", "#" + key);   /* so the phone's Back closes the set, not the library */
    if (o.ch) to(body.querySelector('[data-n="' + o.ch + '"]'), 1); else if (o.to) to($("vs-ch"));
    else if (book) { var k = Object.keys(pick)[0], el = k && s.parts.length > 1 && body.querySelector('[data-part="' + k + '"]'); if (el) { el.classList.add("hit"); if (el.getBoundingClientRect().bottom > innerHeight) to(el, 1); } }
  }
  /* Daksha Print Edition: one quiet link at the end of a book that has a printed edition on sale. No price here: the Library stays free. */
  var STORE = null;
  fetch("/data/store.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) { STORE = s; }, function () {});
  function setPrint(s) {                                          /* first book of the set that has a printed edition on sale */
    if (s.print) return printStrip("", s);                         /* free tests: the printed book of the same exam */
    var h = ""; s.parts.forEach(function (p) { [p.kn, p.en].forEach(function (b) { if (b && !h) h = printStrip(slug(b)); }); }); return h;
  }
  function printStrip(slug, s) {
    var o = s && s.print, id = o && (edition(s.parts[0], pick[s.parts[0].kind]) === s.parts[0].en ? o.en : o.kn);
    var it = STORE && (STORE.items || []).filter(function (i) { return (o ? i.id === id : i.pdf === slug) && i.status === "available"; })[0];
    if (!it) return "";
    return '<a data-noi18n href="/store/#b/' + esc(it.id) + '" style="display:flex;align-items:center;gap:12px;margin:18px 0 4px;background:#17142A;color:#E9DDB0;border-radius:14px;padding:12px 14px;text-decoration:none;font-size:.8rem;line-height:1.4">' +
      '<span style="font-size:.56rem;font-weight:800;letter-spacing:.08em;border:1px solid #C9A84C;color:#E3C66E;border-radius:7px;padding:5px 6px;text-align:center;line-height:1.2">PRINT<br>EDITION</span>' +
      '<span style="flex:1"><b style="color:#fff;font-size:.86rem">' + (o ? esc(L(o.t_kn, o.t_en)) : L("ಕಾಗದದಲ್ಲಿ ಬೇಕೇ?", "Want it on paper?")) + "</b><br>" + (o ? esc(L(o.s_kn, o.s_en)) : L("ಪ್ರತ್ಯೇಕ, ನವೀಕರಿಸಿದ ಪ್ರೀಮಿಯಂ ಮುದ್ರಿತ ಆವೃತ್ತಿ", "A separate, updated, premium printed edition")) + '</span><span style="font-weight:800">›</span></a>';
  }
  function close() {
    if (pan.hidden) return;
    if (history.state && history.state.book) history.back(); else { history.replaceState(null, "", location.pathname + location.search); shut(); }
  }
  function shut() {
    if (pan.hidden) return; pan.hidden = true; body.innerHTML = ""; cur = null; document.body.style.overflow = ""; drawTop(); render();
    var f = grid.querySelector('[data-set="' + from + '"]'); if (f) f.focus({ preventScroll: true });
  }
  if (window.LOOP) LOOP.tests = function (s) { var x = setOf(s); return x && x.tb ? x.turl : ""; };       /* study loop (loop.js): the tests of a full book, also for its PYQ book */
  function find(s) { return books.filter(function (b) { return slug(b) === s; })[0]; }
  function title(b) { return L(b.title, b.title_en || b.title); }

  /* ---------- events ---------- */
  main.addEventListener("click", function (e) {
    var t = e.target, x;
    if ((x = t.closest("[data-want]"))) {
      var id = x.dataset.want, ws = sets.filter(function (s) { return s.id === id; })[0]; if (want[id] || !ws) return;
      want[id] = 1; D.put("daksha-lib-want", want); D.track("want-english-" + id, "English edition wanted: " + ws.en);
      var tmp = document.createElement("div"); main.querySelectorAll('[data-want="' + id + '"]').forEach(function (b) { tmp.innerHTML = wantBtn(ws, b.className); b.replaceWith(tmp.firstChild); });
      D.toast(L("ಧನ್ಯವಾದ! ನಿಮ್ಮ ಕೋರಿಕೆ ದಾಖಲಾಗಿದೆ.", "Thank you! Your request is counted.")); return;
    }
    if ((x = t.closest("[data-ch]"))) {                            /* a chapter: remember it, mark it read, open it */
      var h = x.getAttribute("href"), r = D.get("daksha-read"); r[x.dataset.ch] = Date.now(); D.put("daksha-read", r);
      LN.recent({ k: "pdf", id: h, title: x.dataset.t, sub: x.dataset.s, url: h });
      if (!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) { e.preventDefault(); D.preview(x.dataset.t, h, true); if (window.LOOP) LOOP.preview(); }
      if (cur) draw(); else drawTop(); return;
    }
    if (t.closest("[data-close]")) return close();
    if ((x = t.closest("[data-edall]"))) { cur.parts.forEach(function (p) { pick[p.kind] = x.dataset.edall; }); keep("daksha-lib-ed", x.dataset.edall); draw(); return refocus('[data-edall="' + x.dataset.edall + '"]'); }
    if ((x = t.closest("[data-ed]"))) { pick[x.dataset.k] = x.dataset.ed; keep("daksha-lib-ed", x.dataset.ed); draw(); return refocus('[data-ed="' + x.dataset.ed + '"][data-k="' + x.dataset.k + '"]'); }
    if (t.closest("[data-all]")) { all = true; draw(); return refocus('[data-n="7"] a'); }
    if ((x = t.closest("[data-read]"))) { var b = find(x.dataset.read); LN.recent({ k: "pdf", id: url(b), title: title(b), sub: "", url: url(b) }); D.preview(title(b), url(b), true); if (window.LOOP) LOOP.preview(); return; }
    if ((x = t.closest("[data-share]"))) { var sb = find(x.dataset.share); return D.share(title(sb), "/library/#" + slug(sb)); }
    if ((x = t.closest("[data-set]"))) return open(x.dataset.set, { ch: +x.dataset.c || 0, to: x.dataset.to, ed: x.dataset.open });
    if (t.closest("[data-to]")) return to($("vs-ch"));
    if ((x = t.closest("[data-l]"))) { lang = x.dataset.l; keep("daksha-lib-lang", lang); keep("daksha-lib-ed", lang || str("daksha-lib-ed")); filters(); render(); return segs.querySelector('[data-l="' + lang + '"]').focus(); }
    if ((x = t.closest("#vs-cats [data-c]"))) { shelf = x.dataset.c; filters(); render(); x = cats.querySelector('[data-c="' + shelf + '"]'); x.focus(); }
  });
  function refocus(sel) { var f = body.querySelector(sel); if (f) f.focus({ preventScroll: true }); }
  window.addEventListener("popstate", function () { var h = decodeURIComponent(location.hash.slice(1)); if (h) open(h, { old: 1 }); else shut(); });
  document.addEventListener("keydown", function (e) {              /* capture: before layout.js closes an open PDF preview with the same key */
    var m = document.getElementById("modal"); if (pan.hidden || (m && m.classList.contains("open"))) return;
    if (e.key === "Escape") close();
    else if (e.key === "Tab") {                                  /* keep the keyboard inside the open set */
      var f = [].filter.call(body.querySelectorAll("a[href],button,summary"), function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }, true);
  q.addEventListener("input", render);

  Promise.all([LIB.load(), D.json("/data/library-sets.json").catch(function () { return { shelves: [{ id: "more", kn: "ಪುಸ್ತಕಗಳು", en: "Books" }] }; })]).then(function (r) {
    books = r[0]; group(r[1]); filters(); drawTop(); render();
    var h = decodeURIComponent(location.hash.slice(1)); if (h) open(h, { old: 1 });
  }).catch(function () { top.innerHTML = ""; grid.innerHTML = '<p class="v-empty">' + L("ಪುಸ್ತಕಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಪುಟ ಮತ್ತೆ ತೆರೆಯಿರಿ.", "The books did not load. Check your internet and reload.") + "</p>"; });
})();
