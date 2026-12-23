/* Daksha website in English. boot.js loads this file (after i18n-en.js) only when the visitor chose English
   (localStorage "daksha-lang" = "en") on the website; the app is untouched.
   The pages keep their Kannada source. This file swaps the interface words for English as the page is built:
   - a text node or attribute that is a whole entry of the table becomes its English text;
   - otherwise the node is read left to right as a chain of table entries, numbers and punctuation;
     if every Kannada part is covered it is replaced, else it is left in Kannada (questions, book text, game facts).
   Table: assets/js/i18n-en.js, built by tools/website/i18n_build.py. Put data-noi18n on an element to keep it as it is. */
(function () {
  var T = window.I18N_EN || {}, KN = /[ಀ-೿]/, ATTRS = ["title", "aria-label", "placeholder", "alt"];
  var byFirst = {}, cache = Object.create(null);
  Object.keys(T).forEach(function (k) {
    if (k.length < 3 || !KN.test(k)) return;                     /* "ಅ", "ಎ": whole-node matches only */
    var c = k.charAt(0); (byFirst[c] || (byFirst[c] = [])).push(k);
  });
  Object.keys(byFirst).forEach(function (c) { byFirst[c].sort(function (a, b) { return b.length - a.length; }); });

  function norm(s) { return s.replace(/\s+/g, " ").trim(); }
  function chain(s) {
    var out = "", i = 0, n = s.length;
    while (i < n) {
      var ch = s.charAt(i), kn = KN.test(ch), list = byFirst[ch], hit = null;
      /* entries may start with English ("KEA ಗ್ರೂಪ್-ಸಿ …", "PYQ ಬ್ಯಾಂಕ್"): only at the start of a word */
      if (list && (kn || !/[A-Za-z0-9]/.test(s.charAt(i - 1) || "")))
        for (var j = 0; j < list.length; j++) { if (s.substr(i, list[j].length) === list[j]) { hit = list[j]; break; } }
      if (!hit && !kn) { out += ch; i++; continue; }
      if (!hit) return null;                                    /* an unknown Kannada word: leave the whole node */
      var en = T[hit];
      /* keep a space between an English word and what follows ("Chapter" + "5") */
      if (out && /[A-Za-z)]$/.test(out) && /^[A-Za-z(]/.test(en)) out += " ";   /* not after a digit: "5ನೇ" = "5th" */
      out += en; i += hit.length;
      if (i < n && /^[A-Za-z0-9]/.test(s.charAt(i)) && /[A-Za-z.!?)]$/.test(en)) out += " ";
    }
    return out.replace(/ {2,}/g, " ");
  }
  /* Kannada keeps the noun singular after a number ("10 ಪ್ರಶ್ನೆ"); English does not */
  var NOUN = "question|minute|day|page|chapter|test|level|place|star|move|pair|second|set|map|book|part|paper|issue|section|infographic|mark|hour";
  var PL = new RegExp("\\b(\\d[\\d,]*|\\d+\\+) (" + NOUN + ")\\b(?!s)", "gi"), SG = new RegExp("(^|[^\\d.,])1 (" + NOUN + ")s\\b", "gi");
  function plural(s) { return s.replace(PL, function (m, n, w) { return n === "1" ? m : n + " " + w + "s"; }).replace(SG, "$11 $2"); }
  function tr(s) {
    if (!s || !KN.test(s)) return null;
    if (s in cache) return cache[s];
    var k = norm(s), r = null;
    if (k in T) r = T[k];
    else if (k.length < 400) r = chain(k);
    if (r != null && /\d/.test(r)) r = plural(r);
    if (r != null) {
      /* "ಕನ್ನಡ ಹೆಸರು · English name" ends up as "Name · Name": keep one */
      var parts = r.split(" · "); if (parts.length > 1) r = parts.filter(function (p, i) { return i === 0 || p.trim().toLowerCase() !== parts[i - 1].trim().toLowerCase(); }).join(" · ");
      if (KN.test(s.charAt(0)) && /^[a-z]/.test(r)) r = r.charAt(0).toUpperCase() + r.slice(1);   /* a label that starts its node, not " ಪ್ರಶ್ನೆಗಳು" after <b>5</b> */
    }
    if (r != null) { var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0]; r = lead + r + tail; }
    return (cache[s] = r);
  }
  window.DT = function (s) { var r = tr(s); return r == null ? s : r; };   /* for scripts: DT("ಕನ್ನಡ") */

  function skip(el) { return el && el.closest && el.closest("script,style,textarea,[data-noi18n]"); }
  function doText(t) { if (skip(t.parentNode)) return; var r = tr(t.nodeValue); if (r != null && r !== t.nodeValue) t.nodeValue = r; }
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]); if (v && KN.test(v)) { var r = tr(v); if (r != null) el.setAttribute(ATTRS[i], r); }
    }
    if (el.tagName === "INPUT" && (el.type === "button" || el.type === "submit")) { var r2 = tr(el.value); if (r2 != null) el.value = r2; }
  }
  function walk(node) {
    if (node.nodeType === 3) return doText(node);
    if (node.nodeType !== 1 || (node.closest && node.closest("[data-noi18n]"))) return;
    doAttrs(node);                                               /* a textarea's placeholder too */
    var w = document.createTreeWalker(node, 5, null), n;          /* elements + text */
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) doText(n);                           /* doText skips script/style/textarea text */
      else if (!(n.closest && n.closest("[data-noi18n]"))) doAttrs(n);
    }
  }
  var mo = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") { if (!(m.target.closest && m.target.closest("[data-noi18n]"))) doAttrs(m.target); }
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  walk(document.documentElement);
  document.addEventListener("DOMContentLoaded", function () { walk(document.documentElement); });

  /* questions: show the English version the test files already carry (q_en, o_en; Science explanations "ಕನ್ನಡ · English").
     The Kannada stays in q_kn / o_kn / x_kn (ids, the "In Kannada" fold-out). Questions without q_en stay Kannada. */
  /* Kannada-only questions: English in window.QEN (key = LEARN.qid of the Kannada question; questions with the same text but
     different options: that key + "." + okey). It must be there before the questions. The PYQ bank gets all of it (tests-en.js), the home
     page its three books; every other page loads only what it opens: DQ_ENP(file) before a question file, q/en/<ch>.js in banks.js.
     The parts are made by tools/website/tests_split.js. */
  var me = document.currentScript, vt = me && me.src.match(/\?v=[\w-]+/);
  if (document.readyState === "loading") (/^\/pyq\//.test(location.pathname) ? ["tests-en"] : /^\/(index\.html)?$/.test(location.pathname) ? ["en/tests", "en/tests-india", "en/tests-lr"] : []).forEach(function (f) {
    document.write('<script src="/assets/js/' + f + ".js" + (vt ? vt[0] : "") + '"><\/script>');
  });
  var ENP = {};
  window.DQ_ENP = function (f) {
    return ENP[f] = ENP[f] || new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "/assets/js/en/" + f + ".js" + (vt ? vt[0] : "");
      s.onload = ok; s.onerror = function () { delete ENP[f]; s.remove(); no(); }; document.head.appendChild(s);
    });
  };
  function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function hash(s) {
    for (var i = 0, h = 5381; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + s.length.toString(36);
  }
  function qkey(q) { return q.qid || "q" + hash(norm(q.q)); }
  function okey(q) { return hash((q.o || []).map(norm).join("|")); }      /* same as okey in tools/website/qen_extract.py */
  /* QEN[key] = [question|null, options|null, explanation?] */
  function enQ(q) {
    if (!q) return q;
    if (q.q_kn == null && window.QEN) {
      var k = qkey(q), e = window.QEN[k + "." + okey(q)] || window.QEN[k];
      if (e) {
        if (!q.q_en && e[0] && e[1] && q.o && e[1].length === q.o.length) { q.q_en = e[0]; q.o_en = e[1]; }
        if (e[2] && !q.x_en) q.x_en = e[2];
      }
    }
    if (q.q_kn == null && q.q_en) {
      q.q_kn = q.q; q.q = q.q_en;
      if (q.o_en && q.o && q.o_en.length === q.o.length) { q.o_kn = q.o; q.o = q.o_en; }
    }
    if (q.pas_en && q.pas_kn == null) { q.pas_kn = q.pas; q.pas = q.pas_en; }
    if (q.x && q.x_kn == null) {
      if (q.x_en) { q.x_kn = q.x; q.x = q.x_en; }
      else { var p = String(q.x).split(" · "), t = p[p.length - 1]; if (p.length > 1 && !KN.test(t) && t.length > 20) { q.x_kn = q.x; q.x = t; } }
    }
    return q;
  }
  function enT(list) { if (list && list.forEach) list.forEach(function (t) { if (t && t.qs) t.qs.forEach(enQ); if (t && t.gr) t.gr.forEach(enQ); }); return list; }
  window.DQ_EN = enQ;
  var TS; Object.defineProperty(window, "TESTS", { configurable: true, get: function () { return TS; }, set: function (v) { TS = enT(v); } });
  var CMv; Object.defineProperty(window, "COMM", { configurable: true, get: function () { return CMv; }, set: function (v) {
    CMv = v;
    if (v && v.put && !v.put._en) { var put = v.put; v.put = function (sec, d) { var r = put.apply(this, arguments); enT(v.T); return r; }; v.put._en = 1; }
  } });

  /* dialogs built by the scripts */
  ["alert", "confirm"].forEach(function (f) { var o = window[f]; window[f] = function (m) { return o.call(window, window.DT(String(m == null ? "" : m))); }; });
  var op = window.prompt; window.prompt = function (m, d) { return op.call(window, window.DT(String(m == null ? "" : m)), d); };
})();
