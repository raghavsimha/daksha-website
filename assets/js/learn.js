/* Daksha learner data (device-only, localStorage). Shared by the website and the app.
   - Stable question id: qid(q) = hash of the question text, plus the options where several questions share one text (survives reordering / new questions; an edited wording = new id).
   - daksha-qlog  { qid: { ch, c: right, w: wrong, s: skipped, t: seconds, at } }           every answered question
   - daksha-srs   { qid: { ch, st: 1..6, base: "YYYY-MM-DD", due: "YYYY-MM-DD", first, miss, ok, done } }
       Smart Revision: a wrong answer schedules the question R1..R6 = 1, 3, 7, 15, 30, 60 days after the mistake (base).
       Correct at a due revision → next stage; correct at R6 → mastered (done). Wrong again → back to R1, miss++.
   - daksha-recent [ { k: "pdf"|"test", id, title, url, at } ]  continue learning (newest first, 20 max)
   - daksha-inprog { id, ... }  a test in progress (resume after an interruption)
   - daksha-prefs { exams: [], lang: "kn"|"en"|"bi", onboarded: bool }   onboarding choices
   - daksha-bm { qid: { ch, at } } bookmarked questions · daksha-pdfpos { file: { p, n, at } } last page read
   - daksha-pdfbm { file: [pages] } bookmarked PDF pages                                                          */
(function () {
  var DAYS = [0, 1, 3, 7, 15, 30, 60];
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? (d === undefined ? {} : d) : v; } catch (e) { return d === undefined ? {} : d; } }
  function put(k, v) { v = move(k, v); try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function today() {
    try { return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); }
    catch (e) { return new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); }
  }
  function addDays(date, k) { var p = date.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) + k * 864e5).toISOString().slice(0, 10); }
  function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function hash(s) { for (var i = 0, h = 5381; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + s.length.toString(36); }
  /* Questions with the same text but different options ("the correct pair:" in many chapters): their id also has the options hash.
     SAME = { id from the text: { chapter: options hash, 0: the first question's } }, written by tools/website/qid_same.js (run it when tests are added). */
  var SAME = {"q10s470xr":{"0":"78mcgay","10":"78mcgay","110":"mj98u915"},"q1gjbmlkl":{"0":"1y3x307j","11":"1y3x307j","111":"1wge2aml"},"qgfhz9cc":{"0":"10lnp6q1y","13":"10lnp6q1y","14":"wau3rs21","15":"zppiz227","16":"1v8g58v29","17":"j9gi2n2f","18":"1ga98ll1p","19":"1nph00q24","20":"1ld6wwh1u","21":"9eanaf1u","22":"rpc8v62w","23":"85j42x1m","24":"1ib5yqw31","25":"1oh8drt2h","26":"1xvp08h21","27":"xxhnor2q","28":"1hgnwwa2s","29":"n39lhs2z"},"qn0ntsew":{"0":"1b9an3ex","22":"1b9an3ex","117":"rfhkpct"},"qphv22et":{"0":"1p8lyo4w","114":"1p8lyo4w","402":"1gy395xx"},"qij0w1kt":{"0":"19vys9fw","115":"19vys9fw","428":"nvjkqy10"},"q12dqt60p":{"0":"b55vfj","118":"b55vfj","202":"gxu6qtj"},"q1exmmg32f":{"0":"fxt3p527","326":"fxt3p527","1008":"1wijwa021"},"q11i3sp53c":{"0":"1u01ql648","325":"1u01ql648","1216":"1fln89i45"},"qn06v0vx":{"0":"mcn5224y","325":"mcn5224y","1117":"7ao3pm4n"},"q1cru19g2g":{"0":"1ig8u1e1j","324":"1ig8u1e1j","1111":"f8ki501j","1307":"f8ki501j"},"q1wb3hvgv":{"0":"ta4tb11r","401":"ta4tb11r","418":"jrz0ao1o"},"q1atwq6xt":{"0":"ysfuq2l","501":"ysfuq2l","511":"1nso12lm"},"q1h3uvz8r":{"0":"8wriih13","501":"8wriih13","531":"12gwx6116"},"qlzs92o1e":{"0":"12fjrcnv","506":"12fjrcnv","515":"1iwonen1b"},"q1t9a53j13":{"0":"1xgxey1u","506":"1xgxey1u","513":"uoij7or"},"q10knnl919":{"0":"1kg1p8j1v","1004":"1kg1p8j1v","1019":"1yblg8g37"},"q11rvncmu":{"0":"vhkgui4j","1011":"vhkgui4j","1737":"a8i1nb2b"},"q11xhvmpz":{"0":"vycbqz1f","1110":"vycbqz1f","1308":"125ev161h"},"qnjipmzx":{"0":"77v1he36","1111":"77v1he36","1307":"5okczu36"},"q1383ge0x":{"0":"1krx2rh1b","1114":"1krx2rh1b","1118":"5om39y1m"},"q1lxeb3yj":{"0":"rgb13w1i","1302":"rgb13w1i","2025":"1pdk2g3v"},"q1ulfnt6s":{"0":"1484ys4x","1306":"1484ys4x","2010":"3luum9v"},"q1lyusq218":{"0":"1f8pj8g1a","1307":"1f8pj8g1a","2010":"1n0c9l414"},"q1g8xj0h1w":{"0":"1ffp39429","1403":"1ffp39429","2022":"1l2j3fw1z"},"q1r8rxkf1n":{"0":"1et83fi1v","1404":"1et83fi1v","2022":"1k7qh0f1v"},"q1kzr35zx":{"0":"12noa5l5p","1416":"12noa5l5p","2009":"h1rvgd67"},"qlcpnqpq":{"0":"gokitv8h","1419":"gokitv8h","1705":"1iz1gnf5l"},"q2taarp14":{"0":"1844jmf1s","1423":"1844jmf1s","2128":"1ogchb71w"},"q5iu8a41a":{"0":"16scyqks","1544":"16scyqks","2002":"190ztpr"},"quvb62o12":{"0":"bofcfvr","1544":"bofcfvr","2002":"15sdm7ls"},"q1qvh4bqq":{"0":"uqw7kd6c","1550":"uqw7kd6c","2006":"14xaoxl3n"},"qc4eff61y":{"0":"1j5z1vmu","1566":"1j5z1vmu","2028":"qdrfxqz"},"qirwt2519":{"0":"ucu2xc4c","1576":"ucu2xc4c","2228":"1ldic9o53"},"qmsjn03v":{"0":"1iqosty1v","1605":"1iqosty1v","2014":"1v8aiii1u"},"qx5euii1e":{"0":"dsjpt318","1607":"dsjpt318","2013":"l5ieh517"},"qzex3nt2a":{"0":"z3l10f1f","1607":"z3l10f1f","2013":"9e0m4e1g"},"qbx643u19":{"0":"i7gie437","1607":"i7gie437","2013":"u06mwn39"},"q1jcub9u1b":{"0":"gwyix7y","1611":"gwyix7y","2021":"1a3k43py"},"q1e9py7q1m":{"0":"145k3bsv","1615":"145k3bsv","2027":"1refjrqv"},"q1o8tygy2h":{"0":"1nrwuc1o","1728":"1nrwuc1o"},"q17equy42z":{"0":"1geyr3x11","1728":"1geyr3x11"},"qbzv4vx3u":{"0":"1pujuf3i","1732":"1pujuf3i"},"q3nbjh8g":{"0":"1ps86wu4d","1744":"1ps86wu4d"},"qx5295q25":{"0":"8gus0r6p","1744":"8gus0r6p"},"qbhhdvs3a":{"0":"1drfpz67n","1744":"1drfpz67n"},"q17e9ehm2b":{"0":"1sdizss8e","1744":"1sdizss8e"},"q5av9vw2b":{"0":"1bqri1j8k","1744":"1bqri1j8k"},"q1d1wnvl23":{"0":"1u7emxe8v","1744":"1u7emxe8v"},"q1439bzb1h":{"0":"v71bmuaa","1802":"v71bmuaa","1804":"y8z1qn60","1805":"1oyu8e68b","1807":"di748t8b","1808":"nddjku6e","1809":"1vptcg28d","1810":"r7wmwvcz","1811":"1w9zs76a3","1812":"181geba88","1816":"1rx9s139w","1831":"1s7j1t884","1832":"e9e83o76","1836":"1mqzxug5v","1840":"1y161ac4n","1842":"1so9x1udl","1874":"1ph0one90"},"q12gxpxv1g":{"0":"1o56xyja1","1804":"1o56xyja1","1806":"1gawkku59","1864":"1vg4rs25o"},"qxm3x501k":{"0":"1ljtscz7l","1805":"1ljtscz7l","1818":"rrlpy58s","1840":"kp44xf7f","1867":"1d0nk7w43"},"q1mytjsm1d":{"0":"ql4kkq8v","1805":"ql4kkq8v","1811":"82719hcb","1831":"1mhn4966q","1832":"ml7roq7t","1833":"8xcphn4a","1834":"1eetx5j58","1836":"v4j5h7a9","1839":"pjoytk4u","1861":"19g7uab5c","1863":"6ti3qg66","1866":"ridetb6x"},"qj6t4sn1h":{"0":"1qoqkzh8e","1806":"1qoqkzh8e","1807":"c4nq4hde","1809":"1c1temz8a","1813":"1rh7sx55v","1834":"1cf3p2j6f","1844":"o3mkha76","1862":"sl08c75w"},"qrk5m3z17":{"0":"11ndy4j5z","1806":"11ndy4j5z","1872":"1yp2nsf8i"},"qj3qjs51d":{"0":"9o3hjbah","1808":"9o3hjbah","1873":"m48kjh9p"},"q7q53zx18":{"0":"icrfg3r","1811":"icrfg3r","1838":"18fcudk3p"},"q1jwqxcv16":{"0":"x7v5v351","1811":"x7v5v351","1815":"ac339x5j"},"q1bb3d7a1p":{"0":"1m5w02033","1832":"1m5w02033","1866":"xiku8v2u"},"q1a8c1og1k":{"0":"n90hp62z","1834":"n90hp62z"},"q1tghfgj10":{"0":"8f9cae2m","1839":"8f9cae2m","1876":"qwu9xx5a"},"qpefenw1b":{"0":"1uh21psi","1843":"1uh21psi"},"qg6rlift":{"0":"lx28lq4a","1870":"lx28lq4a","1876":"k9oh2r2s"},"q1el57b81a":{"0":"1ne995g35","1874":"1ne995g35","1875":"1nhajf04k"},"q1jt5oydv":{"0":"1f2js0l3o","2025":"1f2js0l3o"},"quoxw7tq":{"0":"kd114k4g","2105":"kd114k4g","2106":"1268nq92j"},"qz2gas2j":{"0":"1jndjbz4f","2111":"1jndjbz4f","2117":"l1tg5i3z","2142":"13s4g6o3b","2144":"1az0gor3c","2205":"zva9fc57","2226":"15fb4t53b","2236":"m95ryw1s"},"qy210y4z":{"0":"jfwf1k3s","2206":"jfwf1k3s","2209":"bwa8gt2n","2210":"16k28qn4r"},"q1jy7teom":{"0":"h4bq294v","2224":"h4bq294v","2235":"1s7y9nl31"}};
  function qid(q) {
    if (q && q.qid) return q.qid;                      // Paper-2 PYQs carry their own id (many share one stem: "Choose the synonym")
    var e = q && q.eid;                                          // eid: General Science, first published in English only; its ids stay those of the English text
    var id = "q" + hash(norm(q && (e ? q.q_en : q.q_kn || q.q || q.q_en)));   // q_kn: the Kannada text when English mode shows q_en
    return SAME[id] ? id + "." + hash((e ? q.o_en : q.o_kn || q.o || []).map(norm).sort().join("|")) : id;
  }
  /* Data saved before these ids existed (also from another phone or a backup): its chapter tells which question it was */
  function move(k, v) {
    if (!/^daksha-(srs|bm|qlog)$/.test(k) || !v || typeof v !== "object") return v;
    Object.keys(SAME).forEach(function (id) {
      var a = v[id], m = SAME[id]; if (!a) return;
      var to = id + "." + (m[a.ch] || m[0]), b = v[to];
      function n(x) { return k === "daksha-srs" ? (x.miss || 0) + (x.ok || 0) : x.at || 0; }      // both there: keep the longer history / the newer one
      if (!b || n(a) > n(b)) v[to] = a;
      delete v[id];
    });
    return v;
  }
  ["daksha-srs", "daksha-bm", "daksha-qlog"].forEach(function (k) {
    var v = get(k); if (Object.keys(SAME).some(function (id) { return v[id]; })) put(k, v);
  });

  function ok(q, a) { return a != null && (a === q.a || !!(q.also && q.also.indexOf(a) >= 0)); }   // also = other options that are right too
  /* escaped text; only questions marked m keep their underline / line breaks */
  /* "Match the lists" questions taken from book tables come row by row: <b>(a)</b>X <b>(i)</b>Y <b>(b)</b>... Show list I, then list II: (a) X (b) ... ‖ (i) Y ...
     Only the shown text changes: the stored question text is the key for saved mistakes and for the English version. */
  function flat(s) {
    s = String(s == null ? "" : s);
    var p = s.split(/<b>([^<]{1,6})<\/b>/), A = [], B = [], h = "";
    if (p.length < 9) return s;
    function kind(l) { return /^\W*[A-Ea-e]\W*$/.test(l) ? 1 : /\d/.test(l) ? 2 : 3; }      // a b c / 1 2 3 / i ii iii
    for (var i = 1, first = kind(p[1]); i < p.length; i += 2) {
      var t = p[i + 1].replace(/[\s.;:,—–-]*(ಪಟ್ಟಿ\s*-?\s*(?:II|2|೨)[^:<]*:)\s*$/, function (_, x) { h = x + " "; return ""; }).replace(/;\s*([^;]+?)\s*—\s*$/, function (_, x) { h = x + " — "; return ""; }).replace(/[\s;,]+$/, "").trim();
      (kind(p[i]) === first ? A : B).push(p[i].trim() + " " + t);
    }
    return B.length ? p[0] + A.join(" ") + " ‖ " + h + B.join(" ") : s;
  }
  /* Question-paper layout for a question's text: list items written on one line ("a. Canada b. Japan …", "1. … 2. …",
     "(a) … (d) … (i) … (iv)") are shown one under the other, two lists side by side as List I / List II, and the closing
     "Which of the above …?" on its own line. Display only: the stored text (the key for saved mistakes / English) is unchanged. */
  var ROM = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 }, KV = "ಅಆಇಈಉಊ", KC = "ಕಖಗಘ";
  var MK = /(^|[\s:;?,.—–‖|\/])(\((?:[a-hA-H]|[1-9]\d?|(?:i|I){1,3}|iv|IV|vi{0,3}|VI{0,3}|ix|IX|x|X|[ಅಆಇಈಉಊಕಖಗಘ])\)|(?:[a-hA-H]|[1-9]\d?|(?:i|I){1,3}|iv|IV|vi{0,3}|VI{0,3}|ix|IX|x|X|[ಅಆಇಈಉಊಕಖಗಘ])[.)])(?=\s)/g;
  var TAIL = /^(?:ಇವುಗಳಲ್ಲಿ|ಇವುಗಳ ಪೈಕಿ|ಈ ಮೇಲಿನ|ಮೇಲಿನ|ಮೇಲ್ಕಂಡ|ಮೇಲೆ ನೀಡ|ಮೇಲೆ ಕೊಟ್ಟ|ಕೆಳಗೆ ನೀಡ|ಕೆಳಗಿನ ಸಂಕೇತ|ಕೆಳಗೆ ಕೊಟ್ಟ|ಸಂಕೇತ|ಸರಿಯಾದ (?:ಉತ್ತರ|ಸಂಕೇತ|ಜೋಡಿ|ಹೇಳಿಕೆ)|ಯಾವ|ಎಷ್ಟು|Which|How many|Select|Choose|Of the above|Codes?\b|Pick|Identify the|In the above)/;
  function mark(m) {
    var t = m.replace(/[().]/g, ""), br = m.charAt(0) === "(" ? "p" : m.slice(-1) === ")" ? "c" : "d";
    if (/^\d+$/.test(t)) return { f: "n" + br, k: +t - 1 };
    if (ROM[t]) return { f: "r" + br, k: ROM[t] - 1 };
    if (ROM[t.toLowerCase()]) return { f: "R" + br, k: ROM[t.toLowerCase()] - 1 };
    if (/^[a-h]$/.test(t)) return { f: "a" + br, k: t.charCodeAt(0) - 97 };
    if (/^[A-H]$/.test(t)) return { f: "A" + br, k: t.charCodeAt(0) - 65 };
    if (KV.indexOf(t) >= 0) return { f: "v" + br, k: KV.indexOf(t) };
    return { f: "c" + br, k: KC.indexOf(t) };
  }
  function tail(t) {                                   // split the closing question off the last item
    var r = /[.?!:]\s+(?=\S)/g, m;
    while ((m = r.exec(t))) { var x = t.slice(m.index + m[0].length); if (/\?\s*$/.test(x) || TAIL.test(x)) return [t.slice(0, m.index + 1), x]; }
    r = /\s(?=\S)/g;
    while ((m = r.exec(t))) { x = t.slice(m.index + 1); if (TAIL.test(x) && (/[?:]\s*$/.test(x) || /^[A-Z]/.test(x)) && x.length < t.length - 2) return [t.slice(0, m.index), x]; }
    return [t, ""];
  }
  function trim(x) { return x.replace(/(?:[\s;,—–‖\/]|\s\|+)+$/, "").trim() || x.trim(); }      // separators after an item; |b| and an item that is itself a sign stay
  function paper(q, s, H, whole) {      // whole: the closing question is known, the last item stays as it is
    if (!s || /[⟦⟪\n]|<br|&lt;br/.test(s)) return null;
    /* error spotting: "part (1) / part (2) / … No error (4)" → one part per line */
    if (/\((?:1|a|A)\)\s*\/[\s\S]*\((?:2|b|B)\)/.test(s)) {
      var ps = s.replace(/(\((?:\d|[a-eA-E])\))\s*\/\s*/g, "$1\u0001").split("\u0001"), ld = "";
      if (ps.length < 3) return null;
      ps[0] = ps[0].replace(/^([^:]{4,140}:)\s+/, function (_, x) { ld = x; return ""; });
      return (ld ? '<span class="qp-lead">' + H(ld) + "</span>" : "") + ps.map(function (p) { return '<span class="qp-e">' + H(p) + "</span>"; }).join("");
    }
    var C = [], m;
    MK.lastIndex = 0;
    while ((m = MK.exec(s))) {
      var at = m.index + m[1].length, e = at + m[2].length;
      if (/^\s*[A-Za-z]\.\s*[A-Za-z]?\.?\s/.test(s.slice(e, e + 6)) && /[A-Z]/.test(m[2])) continue;   // name initials "A. P. J."
      var c = mark(m[2]); c.at = at; c.e = e; c.m = m[2]; C.push(c);
      MK.lastIndex = e;
    }
    var S = [];                                         // runs of markers in order: a b c …, 1 2 3 …
    C.forEach(function (c, i) {
      if (c.k !== 0) return;
      var run = [c];
      for (var j = i + 1; j < C.length; j++) if (C[j].f === c.f && C[j].k === run[run.length - 1].k + 1) run.push(C[j]);
      if (run.length >= 2) S.push(run);
    });
    if (!S.length) return null;
    S.sort(function (x, y) { return y.length - x.length || x[0].at - y[0].at; });
    var pick = [S[0]];
    for (var i = 1; i < S.length && pick.length < 2; i++) {
      var a = S[i], ok2 = pick.every(function (b) { return a[0].at > b[b.length - 1].at || b[0].at > a[a.length - 1].at; });
      if (ok2) pick.push(a);
    }
    pick.sort(function (x, y) { return x[0].at - y[0].at; });
    var lead = s.slice(0, pick[0][0].at), cols = [], hd = [], end = "", trail = 0;
    pick.forEach(function (run, r) {
      var stop = r + 1 < pick.length ? pick[r + 1][0].at : s.length, items = [];
      run.forEach(function (c, k) { items.push([c.m, s.slice(c.e, k + 1 < run.length ? run[k + 1].at : stop)]); });
      var last = items[items.length - 1];
      var nx = run.length, f = run[0].f.charAt(0), RL = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi"];
      nx = f === "a" ? String.fromCharCode(97 + nx) : f === "A" ? String.fromCharCode(65 + nx) : f === "n" ? String(nx + 1) : f === "r" ? RL[nx] : f === "R" ? RL[nx].toUpperCase() : "";
      if (nx && new RegExp("\\s\\(?" + nx + "[.)]['\"‘’“”.)\\s]*$").test(last[1])) trail = 1;   // "The bad (A) habits (B) … (D)." labels after words
      if (r + 1 < pick.length) {                          // "… (d) X — List-II:" → item X, header of the next list
        var sp = last[1].match(/^([\s\S]*?)\s*(?:[—‖]\s*|\s\|+\s*|\s(?=(?:List|ಪಟ್ಟಿ)))([^—‖|]*)$/);
        if (sp) { last[1] = sp[1]; hd[r + 1] = sp[2].trim(); }
        if (!hd[r + 1]) {                                 // "… Achievement. ಲೇಖಕರು:" / "… ರೋಸ್; ವಶಪಡಿಸಿಕೊಂಡ ಸ್ಥಳ"
          sp = last[1].match(/^([\s\S]*?)[.;]\s+([^.;:—‖|()]{1,30}:)\s*$/) || last[1].match(/^([\s\S]*?);\s+([^.;:—‖|()]{1,30}?)\s*$/);
          if (sp) { last[1] = sp[1]; hd[r + 1] = sp[2].trim(); }
        }
      } else if (!whole) { var tl = tail(last[1]); last[1] = tl[0]; end = tl[1]; }
      cols.push(items);
    });
    if (trail) return null;
    if (pick.length === 2) {                            // header of list I: "List-I:" at the end of the lead
      var lh = lead.match(/(?:^|[\s.:;?])((?:List|ಪಟ್ಟಿ)\s*[-–]?\s*(?:I|1|೧)(?![I\w])\s*(?:\([^()]{1,25}\))?\s*:?)\s*$/) ||
        (hd[1] ? lead.match(/[.:?]\s+([^.:?()—–]{1,30}?:?)\s*[—–]?\s*$/) : null);
      if (lh) { lead = lead.slice(0, lead.lastIndexOf(lh[1])); hd[0] = lh[1].trim(); }
      else if (!hd[1]) {                                 // "ಲೇಖಕ : ಕೃತಿ —" / "Site : feature —" → the two column heads
        var ab = lead.match(/^(?:([\s\S]*?)\s*[–—-]\s+)?([^:–—()\s][^:–—()]{0,29}?)\s*:\s*([^:–—()\s][^:–—()]{0,29}?)\s*[—–]?\s*$/);
        if (ab) { lead = ab[1] || ""; hd[0] = ab[2]; hd[1] = ab[3]; }
      }
      lead = lead.replace(/\s*[—–:]\s*$/, function (x) { return /:/.test(x) ? ":" : ""; });
    }
    function it(x) { return '<span class="qp-i"><b>' + H(x[0]) + "</b><span>" + H(trim(x[1])) + "</span></span>"; }
    var out = lead.trim() ? '<span class="qp-lead">' + H(lead.trim()) + "</span>" : "";
    if (pick.length === 1) out += '<span class="qp-l">' + cols[0].map(it).join("") + "</span>";
    else {
      var n = Math.max(cols[0].length, cols[1].length), g = "";
      if (hd[0] || hd[1]) g += '<span class="qp-h">' + H((hd[0] || "").replace(/[\s:–-]+$/, "")) + '</span><span class="qp-h">' + H((hd[1] || "").replace(/[\s:–-]+$/, "")) + "</span>";
      for (var k = 0; k < n; k++) g += (cols[0][k] ? it(cols[0][k]) : "<span></span>") + (cols[1][k] ? it(cols[1][k]) : "<span></span>");
      out += qpGrid(g);
    }
    return out + (end.trim() ? '<span class="qp-t">' + H(end.trim()) + "</span>" : "");
  }
  /* stems with line breaks, and "Statement I: … Statement II: …" / "Assertion (A): … Reason (R): …": every statement on its own line,
     "(a) X (i) Y" lines as two columns, a list written on one line one under the other. null = shown as it is written */
  var SW = /(^|\n|[.:?!;,'"’”)]\s+)((?:ಹೇಳಿಕೆ|ತೀರ್ಮಾನ|Statement|Conclusion|ಪ್ರತಿಪಾದನೆ|ಸಮರ್ಥನೆ|Assertion|ಕಾರಣ|Reason)(?:\s?[-–]?\s?(?:\((?:[A-Z]|[IV]{1,3}|\d)\)|[IV]{1,3}|\d|[A-E]))?\s?[:–-])(?=\s)/g;
  function qpGrid(g) {
    var W = [1, 1], i = 0;
    g.replace(/<span class="qp-i">[\s\S]*?<\/b><span>([\s\S]*?)<\/span><\/span>|<span><\/span>/g, function (_, t) {
      var x = (t || "").replace(/<[^>]+>/g, "").replace(/&[^;\s]+;/g, "x").replace(/[\u200b-\u200d]|\p{M}/gu, "").replace(/[\u0c80-\u0cff]{2}/g, "$&x"), k = i++ % 2;
      W[k] = Math.max(W[k], 1.6 * Math.sqrt(x.length), Math.max.apply(null, x.split(/[\s\/-]+/).map(function (y) { return y.length; })));
    });
    var a = Math.min(2, Math.max(.5, (W[0] + 4) / (W[1] + 4)));
    return '<span class="qp-m" style="--qa:' + a.toFixed(2) + 'fr">' + g + "</span>";
  }
  function stack(q, s, H) {
    if (!s || /[⟦⟪]|<(?:table|svg|div)/.test(s)) return null;
    if (q && q.m) s = s.replace(/<br\s*\/?>/g, "\n");
    var n = 0, lead = function (t) { return '<span class="qp-lead">' + H(t) + "</span>"; }, end = function (t) { return '<span class="qp-t">' + H(t) + "</span>"; };
    var z = s.replace(SW, function (_, a, b) { n++; return a + "\u0003" + b + "\u0004"; });
    if (n >= 2) {
      var P = z.split("\u0003"), out = P[0].split("\n").filter(function (x) { return x.trim(); }).map(function (x) { return lead(x.trim()); }).join("");
      P.slice(1).forEach(function (x, i) {
        var y = x.split("\u0004"), b = y[1].trim(), e = "", k = b.indexOf("\n");
        if (i === P.length - 2) { if (k >= 0) { e = b.slice(k + 1).trim(); b = b.slice(0, k); } else { k = tail(b); b = k[0]; e = k[1]; } }
        out += '<span class="qp-s"><b>' + H(y[0].trim()) + "</b> " + H(b.trim()) + "</span>" + (e ? end(e) : "");
      });
      return out;
    }
    if (s.indexOf("\n") < 0) return null;
    var L = s.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    function marks(x) { var A = [], m; MK.lastIndex = 0; while ((m = MK.exec(x))) { var c = mark(m[2]); c.at = m.index + m[1].length; c.e = c.at + m[2].length; c.m = m[2]; A.push(c); MK.lastIndex = c.e; } return A; }
    var M = L.map(marks), a = -1, z1 = -1;
    M.forEach(function (c, i) { if (c.length && (c[0].at === 0 || c.length > 1 && c[0].k === 0 && c[1].k === 1)) { if (a < 0) a = i; z1 = i; } });
    if (a < 0) return null;
    var T = L.slice(z1 + 1).join("\n"), bold = /<\/?b>/g, two = 0;
    for (var i = a; i <= z1; i++) if (M[i].length === 2 && M[i][0].at === 0 && M[i][0].f !== M[i][1].f && M[i][0].k === i - a && M[i][1].k === i - a) two++;
    for (var x2 = z1; two > 1 && x2 > a && M[x2].length === 1 && M[x2][0].at === 0 && M[x2][0].f === M[a][1].f; x2--);      // list II is longer than list I
    var more = two > 1 && two === x2 - a + 1 && M.slice(x2 + 1, z1 + 1).every(function (c, i) { return c[0].k === two + i; }) ? z1 - x2 : 0;
    var top = L.slice(0, a), h = top[top.length - 1] || "", LH = /^(?:<b>)?(?:ಪಟ್ಟಿ|List)\s*[-–]?\s*(?:I|1|A)(?!\w)/;
    if (two > 1 && two + more === z1 - a + 1) {
      var hd = h.match(/^((?:<b>)?(?:ಪಟ್ಟಿ|List)\s*[-–]?\s*(?:I|1|A)(?!\w)[\s\S]*?)\s+((?:<b>)?(?:ಪಟ್ಟಿ|List)\s*[-–]?\s*(?:II|2|B)(?!\w)[^\n]*)$/), g = "";
      if (hd && top.length > 1) { top.pop(); g = '<span class="qp-h">' + H(hd[1].replace(bold, "").replace(/[\s:–|]+$/, "")) + '</span><span class="qp-h">' + H(hd[2].replace(bold, "").replace(/[\s:]+$/, "")) + "</span>"; }
      for (i = a; i <= z1; i++) g += (M[i].length < 2 ? "<span></span>" : "") + (M[i].length < 2 ? [L[i].slice(M[i][0].e)] : [L[i].slice(M[i][0].e, M[i][1].at), L[i].slice(M[i][1].e)]).map(function (x, k) { return '<span class="qp-i"><b>' + H(M[i][k].m) + "</b><span>" + H(trim(x)) + "</span></span>"; }).join("");
      return top.map(lead).join("") + qpGrid(g) + (T ? end(T) : "");
    }
    for (i = a + 1; i < z1; i++) if (!M[i].length && L[i].length > 30 && /[?.:]\s*(?:<\/b>)?$/.test(L[i])) return null;      // two lists with a question between them: not a match table
    if (top.length > 1 && LH.test(h)) a--;
    var B = paper(null, L.slice(a, z1 + 1).join(" ").replace(/<b>((?:ಪಟ್ಟಿ|List)[^<]*)<\/b>/g, "$1"), H, !!T);
    return B && L.slice(0, a).map(lead).join("") + B + (T ? end(T) : "");
  }
  function mcss() {      // styles of fractions, roots and tables: the maths test files bring them, a series page has none of those files
    if (document.getElementById("ma-css")) return;
    var l = document.createElement("link"); l.id = "ma-css"; l.rel = "stylesheet"; l.href = "/assets/css/maths.css"; document.head.appendChild(l);
  }
  function rich(q, s) { return q && /^g[ke]\d/.test(q.qid) ? '<span data-noi18n>' + rich1(q, s) + "</span>" : rich1(q, s); }      // GPSTR Paper 2 Kannada: a language paper, never translated in English mode
  /* GPSTR Computer Science (gc ids): ``` lines hold a block of code, `x` is code in a line, <ov>A</ov> is A with a bar; code is shown as typed, tags in it never work */
  function code(s) {
    var K = [], esc = function (t) { return t.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    function keep(h) { K.push(h); return "\u0001" + (K.length - 1) + "\u0002"; }
    s = String(s == null ? "" : s).replace(/\n?```\n([\s\S]*?)\n```\n?/g, function (_, t) { return keep('<code class="cb" data-noi18n>' + esc(t) + "</code>"); })
      .replace(/`([^`\n]+)`/g, function (_, t) { return keep('<code class="ci" data-noi18n>' + esc(t) + "</code>"); });
    s = esc(s);
    for (var i = 0; i < 3; i++) s = s.replace(/&lt;(b|i|u|sub|sup)&gt;((?:(?!&lt;\1&gt;).)*?)&lt;\/\1&gt;/g, "<$1>$2</$1>").replace(/&lt;ov&gt;((?:(?!&lt;ov&gt;).)*?)&lt;\/ov&gt;/g, '<span class="ov">$1</span>');
    return s.replace(/\u0001(\d+)\u0002/g, function (_, n) { return K[n]; });
  }
  function rich1(q, s) {
    if (q && /^gc\d/.test(q.qid)) return code(s);
    if (q && q.h && typeof s === "string" && s.indexOf('<span class="mah">') === 0) { mcss(); return s; }   // Mental Ability book: figures, tables, maths (tests-ma.js)
    if (q && s != null && (s === q.q || s === q.q_en || s === q.q_kn)) {
      try { var f = flat(s), F = function (t) { return rich0(q, t); }, p = stack(q, f, F) || paper(q, f, F); if (p) return p; } catch (e) {}
    }
    return rich0(q, s);
  }
  function rich0(q, s) {
    s = flat(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
    if (/[⟦⟪]/.test(s)) s = s.replace(/([⟦⟪])([^⟧⟫]*)[⟧⟫]/g, function (_, k, t) {     // ⟦1 2; 3 4⟧ matrix, ⟪1 2; 3 4⟫ determinant
      var rows = t.split(";").map(function (r) { return r.trim().split(/\s+/); });
      return '<span class="mx' + (k === "⟪" ? " det" : "") + '" style="--c:' + rows[0].length + '">' + rows.map(function (r) { return r.map(function (x) { return "<i>" + x + "</i>"; }).join(""); }).join("") + "</span>";
    });
    if (!(q && q.qid) || q.h || /^(g[abke]|ao|je|ws|f[ab])\d/.test(q.qid)) s = s.replace(/&lt;(b|i|u|sub|sup)&gt;(.*?)&lt;\/\1&gt;/g, "<$1>$2</$1>");      // simple bold etc. in the books' explanations (the computer bank, which asks about HTML tags, has qids)
    return q && q.m ? s.replace(/&lt;(\/?)u&gt;/g, "<$1u>").replace(/&lt;br&gt;/g, "<br>") : s;
  }
  /* the other-language question in a fold-out: the English original in Kannada mode, the Kannada in English mode */
  function para(q, t) { return q.h ? '<div style="white-space:pre-line;margin:8px 0">' + rich(q, t) + "</div>" : "<p>" + rich(q, t) + "</p>"; }      // tables cannot stand in a <p>
  function other(q) {
    var t = q.q_kn != null ? q.q_kn : q.q_en, o = q.q_kn != null ? q.o_kn : q.o_en;
    if (!t || t === q.q) return "";
    return '<details class="en-q" data-noi18n><summary>' + (q.q_kn != null ? "ಕನ್ನಡದಲ್ಲಿ · In Kannada" : q.h ? "ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ · In English" : "English · ಮೂಲ ಪ್ರಶ್ನೆ") + "</summary>" + para(q, t) +
      (o ? '<ol type="a">' + o.map(function (x) { return "<li>" + rich(q, x) + "</li>"; }).join("") + "</ol>" : "") + "</details>";
  }
  function passage(q, shut) {
    if (!q.pas) return "";
    var name = q.pt || (/[ಀ-೿]/.test(q.pas) ? "ಗದ್ಯಭಾಗ · Passage" : "Passage"), out = "", txt = [], rows = [];      // lines with " | " between the cells are a table (GPSTR English tests)
    function flush() {
      if (txt.length && txt.join("").trim()) out += "<p>" + rich(null, txt.join("\n").replace(/^\n+|\n+$/g, "")) + "</p>"; txt = [];
      if (rows.length) out += '<div class="pas-t"><table>' + rows.map(function (r, i) { var t = i ? "td" : "th"; return "<tr>" + r.split(" | ").map(function (c) { return "<" + t + ">" + rich(null, c.trim()) + "</" + t + ">"; }).join("") + "</tr>"; }).join("") + "</table></div>"; rows = [];
    }
    if (!q.pt || q.pas.indexOf(" | ") < 0) out = "<p>" + rich(null, q.pas) + "</p>";
    else { q.pas.split("\n").forEach(function (l) { if (l.indexOf(" | ") > 0) { if (txt.length) flush(); rows.push(l); } else { if (rows.length) flush(); txt.push(l); } }); flush(); }
    return '<details class="pas"' + (q.pt ? " data-noi18n" : "") + (shut ? "" : " open") + "><summary>" + name + "</summary>" + out + "</details>";
  }

  /* Test series questions: Beat Forester (/series/#kea-beat-forester) topic ids 3001-3405, question ids bf<test>-<no>;
     KEA IEO Paper-2 (/series/#kea-ieo) topic ids 3601-3636, question ids ie<test>-<no>; its 25 short tests (/series/#kea-ieo-hard) use the same topics, question ids ih<test>-<no>;
     GPSTR (/series/#gpstr) topic ids 3711-3785 and 3801-3843, question ids ga<test>-<no> (Paper 1), gb<test>-<no> (Paper 2);
     KEA AO/AAO (/series/#kea-aao) topic ids 3901-3949, question ids ao<test>-<no>;
     KEA JE Civil (/series/#kea-je-civil) topic ids 4001-4047, question ids je<test>-<no>;
     GPSTR Paper 2 Kannada (/series/#gpstr-kannada) topic ids 4101-4139, question ids gk<test>-<no>;
     GPSTR Paper 2 Computer Science (/series/#gpstr-cst) topic ids 4201-4249, question ids gc<test>-<no>;
     GPSTR Paper 2 English (/series/#gpstr-eng) topic ids 4501-4550, question ids ge<test>-<no>;
     KEA Women Supervisor (/series/#kea-women-supervisor) topic ids 4801-4838, question ids ws<test>-<no>;
     KEA FDA + SDA 2027 (/series/#fdasda) topic ids 4301-4383, question ids fa<test>-<no> (Paper 1) and 4401-4452, fb<test>-<no> (Paper 2). These questions are not in the test banks,
     so Smart Revision and saved questions get them from the series files. Names = the topics in series-data.js (tools/website/bfo_series.py) */
  var SN = {"3001":["ಗಣ, ಸಂಬಂಧ ಮತ್ತು ಫಲನ","Sets, relations and functions"],"3002":["ತ್ರಿಕೋನಮಿತಿ","Trigonometry"],"3003":["ಬೀಜಗಣಿತ","Algebra"],"3004":["ಶ್ರೇಢಿಗಳು","Sequences and series"],"3005":["ಕ್ರಮಯೋಜನೆ, ವಿಕಲ್ಪ ಮತ್ತು ದ್ವಿಪದ ಪ್ರಮೇಯ","Permutations, combinations and binomial theorem"],"3006":["ಮಾತೃಕೆ ಮತ್ತು ನಿರ್ಧಾರಕ","Matrices and determinants"],"3007":["ರೇಖೆಗಳು ಮತ್ತು ಶಂಕುಜಗಳು","Straight lines and conics"],"3008":["ಸದಿಶ ಮತ್ತು 3D ಜ್ಯಾಮಿತಿ","Vectors and 3D geometry"],"3009":["ಮಿತಿ ಮತ್ತು ಅವಕಲನ","Limits and derivatives"],"3010":["ಅವಕಲನದ ಅನ್ವಯ ಮತ್ತು LPP","Uses of derivatives and LPP"],"3011":["ಅನುಕಲನ ಮತ್ತು ಅವಕಲ ಸಮೀಕರಣ","Integrals and differential equations"],"3012":["ಸಂಖ್ಯಾಶಾಸ್ತ್ರ ಮತ್ತು ಸಂಭವನೀಯತೆ","Statistics and probability"],"3013":["ಅಂಕಗಣಿತ ಮತ್ತು ಕ್ಷೇತ್ರಗಣಿತ","Arithmetic and mensuration"],"3101":["ಪ್ರಾಚೀನ ಭಾರತ","Ancient India"],"3102":["ಮಧ್ಯಕಾಲೀನ ಭಾರತ","Medieval India"],"3103":["ಆಧುನಿಕ ಭಾರತ","Modern India"],"3104":["ಕರ್ನಾಟಕ ಇತಿಹಾಸ","Karnataka history"],"3105":["ಕಲೆ ಮತ್ತು ಸಂಸ್ಕೃತಿ","Art and culture"],"3201":["ಕರ್ನಾಟಕ ಭೂಗೋಳ","Karnataka geography"],"3202":["ಭಾರತ ಮತ್ತು ವಿಶ್ವ ಭೂಗೋಳ","Indian and world geography"],"3203":["ಪರಿಸರ","Environment"],"3301":["ಸಂವಿಧಾನ ಮತ್ತು ಆಡಳಿತ","Constitution and governance"],"3302":["ಪಂಚಾಯತ್ ರಾಜ್","Panchayat Raj"],"3303":["ಆರ್ಥಿಕತೆ","Economy"],"3304":["ಭೂ ಸುಧಾರಣೆ","Land reforms"],"3305":["ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಮತ್ತು ಸಹಕಾರ","Rural development and cooperation"],"3401":["ಭೌತ ಮತ್ತು ರಸಾಯನ ವಿಜ್ಞಾನ","Physics and chemistry"],"3402":["ಜೀವಶಾಸ್ತ್ರ ಮತ್ತು ಆರೋಗ್ಯ","Biology and health"],"3403":["ಬಾಹ್ಯಾಕಾಶ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ","Space and technology"],"3404":["ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ","Current affairs"],"3405":["ಸಾಮಾನ್ಯ ಜ್ಞಾನ","General knowledge"],"3601":["ಸಂವಿಧಾನದ ರಚನೆ ಮತ್ತು ಪ್ರಸ್ತಾವನೆ","Making of the Constitution: Preamble and its Scope"],"3602":["ಮೂಲಭೂತ ಹಕ್ಕುಗಳು, ನಿರ್ದೇಶಕ ತತ್ವಗಳು ಮತ್ತು ಮೂಲಭೂತ ಕರ್ತವ್ಯಗಳು","Fundamental Rights: Directive Principles: Fundamental Duties"],"3603":["ಸಂಸತ್ತು ಮತ್ತು ರಾಜ್ಯ ಶಾಸಕಾಂಗ","Parliament and State Legislature"],"3604":["ರಾಷ್ಟ್ರಪತಿ, ಉಪರಾಷ್ಟ್ರಪತಿ, ಪ್ರಧಾನ ಮಂತ್ರಿ ಮತ್ತು ಮಂತ್ರಿಮಂಡಲ","President: Vice-President: Prime Minister: Council of Ministers"],"3605":["ರಾಜ್ಯಪಾಲ, ಮುಖ್ಯಮಂತ್ರಿ ಮತ್ತು ರಾಜ್ಯ ಮಂತ್ರಿಮಂಡಲ","Governor: Chief Minister: State Council of Ministers"],"3606":["ಚುನಾವಣಾ ಆಯೋಗ, ಲೋಕಸೇವಾ ಆಯೋಗಗಳು, ಹಣಕಾಸು ಆಯೋಗ ಮತ್ತು ಮಹಾಲೇಖಪಾಲ","Election Commission: UPSC & KPSC: Finance Commission: CAG"],"3607":["ಪಂಚಾಯತ್ ರಾಜ್ ಸಂಸ್ಥೆಗಳು ಮತ್ತು ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಗಳು","Panchayat Raj Institutions: Urban Local Bodies"],"3608":["ತನ್ನನ್ನು ಮತ್ತು ಇತರರನ್ನು ನಿರ್ವಹಿಸುವುದು","Managing Self and Others"],"3609":["ನಾಯಕತ್ವ ಮತ್ತು ತಂಡ ನಿರ್ವಹಣೆ","Leadership and Team Management"],"3610":["ನಿರ್ಧಾರ, ಸಮಸ್ಯೆ ಪರಿಹಾರ, ಚಿಂತನೆ ಮತ್ತು ಸಂಧಾನ","Decision Making: Problem Solving: Critical Thinking: Negotiation"],"3611":["ಯೋಜನಾ ನಿರ್ವಹಣೆ: ವಿಧಗಳು, ಜೀವನ ಚಕ್ರ, ಆಯ್ಕೆ ಮತ್ತು ಕಾರ್ಯಸಾಧ್ಯತಾ ಅಧ್ಯಯನ","Project Management: Types: Life Cycle: Selection: Feasibility"],"3612":["ಯೋಜನೆ ಮೌಲ್ಯಮಾಪನ ವಿಧಾನಗಳು","Project Evaluation: ROI: Payback: NPV: IRR"],"3613":["ಉದ್ಯಮಶೀಲತೆ ಒಂದು ವೃತ್ತಿಯಾಗಿ: ಪರಿಕಲ್ಪನೆಗಳು ಮತ್ತು ಉದ್ಯಮಿಗಳ ವಿಧಗಳು","Entrepreneurship as a Career: Concepts: Types of Entrepreneurs"],"3614":["ಉದ್ಯಮಿಯ ವ್ಯಕ್ತಿಚಿತ್ರ ಮತ್ತು ಉದ್ಯಮಶೀಲ ಪ್ರೇರಣೆ","Entrepreneur's Profile: Entrepreneurial Motivation"],"3615":["ಉದ್ಯಮಿಯನ್ನು ರೂಪಿಸುವುದು","Making of an Entrepreneur"],"3616":["ಸಂವಹನ: ಅರ್ಥ, ಸ್ವರೂಪ, ಪ್ರಕ್ರಿಯೆ ಮತ್ತು ವಿಧಗಳು","Communication: Meaning, Nature, Process, Types"],"3617":["ಪರಿಣಾಮಕಾರಿ ಸಂವಹನ: 7 Cs, ತಂತ್ರಗಳು ಮತ್ತು ಅಡೆತಡೆಗಳು","Effective Communication: 7 Cs, Techniques, Barriers"],"3618":["ಸಂಸ್ಥೆಯಲ್ಲಿ ಸಂವಹನ ಜಾಲಗಳು","Communication Networks in an Organisation"],"3619":["ಉದ್ಯಮ ಆರಂಭ: ವ್ಯವಹಾರ ಯೋಜನೆ ಮತ್ತು ಗುರಿ ನಿರ್ಧಾರ","Starting a Business: the Business Plan and Goal Setting"],"3620":["ಉದ್ಯಮದ ಸೋಲು ಮತ್ತು ಯಶಸ್ಸು: ಯೋಜನೆಯ ಅಗತ್ಯ ಅಂಶಗಳು","Why Businesses Fail, How to Succeed, and Plan Essentials"],"3621":["ವ್ಯವಹಾರ ಯೋಜನೆ ತಯಾರಿಕೆ: ಒಂದು ಸಂಪೂರ್ಣ ಮಾದರಿ","Preparing the Plan: a Complete Sample Business Plan"],"3622":["ಯೋಜನೆಯ ರೂಪಣೆ ಮತ್ತು ಪುನರ್‌ರೂಪಣೆ: ಪ್ರವರ್ತಕರು, ಸಂಘಟನಾ ರೂಪ, ಕಾನೂನು ಅನುಸರಣೆ","Formulating and Reformulating: Promoters, Forms of Constitution and Statutory Compliances"],"3623":["ಗ್ರಾಮೀಣ ಕೈಗಾರಿಕೀಕರಣ: ಅರ್ಥ, ಮಹತ್ವ, ಪಾತ್ರ, ಲಕ್ಷಣ ಮತ್ತು ಬಗೆಗಳು","Rural Industrialisation: Meaning, Significance, Role, Features and Types"],"3624":["ಗ್ರಾಮೀಣ ಕೈಗಾರಿಕೆಗಳ ಸವಾಲುಗಳು ಮತ್ತು ಉತ್ತೇಜನದ ಕ್ರಮಗಳು","Challenges of Rural Industries and Measures to Promote Them"],"3625":["MSME ವ್ಯಾಖ್ಯೆ ಮತ್ತು Udyam ನೋಂದಣಿ","MSME Definition: 2006 → 2020 → 2025: Udyam Registration"],"3626":["ಹೊಸ ಉದ್ಯಮದ ಯೋಜನೆ ಮತ್ತು ಸಂಸ್ಥೆಗಳ ರಚನೆ","Planning a New Enterprise and Constitution of Firms"],"3627":["ಹಣಕಾಸು ಸಂಸ್ಥೆಗಳು","Finance Institutions for Small and Rural Enterprises"],"3628":["ಉದ್ಯಮ ಪ್ರೋತ್ಸಾಹ ಯೋಜನೆಗಳು","Schemes for Small and Rural Enterprises"],"3629":["ಕಂಪನಿಗಳ ಕಾಯಿದೆ 2013","The Companies Act, 2013"],"3630":["ಕೇಂದ್ರ ಸರಕು ಮತ್ತು ಸೇವಾ ತೆರಿಗೆ ಕಾಯಿದೆ 2017","The Central Goods and Services Tax Act, 2017"],"3631":["ಸೂಕ್ಷ್ಮ, ಸಣ್ಣ ಮತ್ತು ಮಧ್ಯಮ ಉದ್ಯಮಗಳ ಅಭಿವೃದ್ಧಿ ಕಾಯಿದೆ 2006","The Micro, Small and Medium Enterprises Development Act, 2006"],"3632":["ಖಾದಿ ಮತ್ತು ಗ್ರಾಮೋದ್ಯೋಗ ಆಯೋಗ ಕಾಯಿದೆ 1956","The Khadi and Village Industries Commission Act, 1956"],"3633":["ಕರ್ನಾಟಕ ಕೈಗಾರಿಕೆಗಳ (ಸುಗಮೀಕರಣ) ಕಾಯಿದೆ 2002","The Karnataka Industries (Facilitation) Act, 2002"],"3634":["ಮಾಹಿತಿ ಹಕ್ಕು ಕಾಯಿದೆ 2005","The Right to Information Act, 2005"],"3635":["ಕರ್ನಾಟಕ ಸಾರ್ವಜನಿಕ ಸಂಗ್ರಹಣೆಗಳಲ್ಲಿ ಪಾರದರ್ಶಕತೆ ಕಾಯಿದೆ 1999 ಮತ್ತು ನಿಯಮಗಳು 2000","The KTPP Act, 1999 and the KTPP Rules, 2000"],"3636":["ಕರ್ನಾಟಕ ಕೈಗಾರಿಕಾ ನೀತಿ 2020-25","Karnataka Industrial Policy 2020-25 (with the 2025-30 update)"],"3711":["Books, Authors and Awards","Books, Authors and Awards"],"3712":["Inventions and Basic Science","Inventions and Basic Science"],"3713":["Karnataka: History, Art and Culture","Karnataka: History, Art and Culture"],"3714":["Indian History and Culture","Indian History and Culture"],"3715":["World History: Key Dates","World History: Key Dates"],"3716":["Geography, People and Resources","Geography, People and Resources"],"3717":["Indian Economy and Industries","Indian Economy and Industries"],"3718":["Indian Constitution","Indian Constitution"],"3721":["National and Karnataka Affairs","National and Karnataka Affairs"],"3722":["International Affairs","International Affairs"],"3723":["United Nations and World Bodies","United Nations and World Bodies"],"3724":["Education Initiatives in India","Education Initiatives in India"],"3725":["Films, Sports and People","Films, Sports and People"],"3726":["Fact Tables for Quick Marks","Fact Tables for Quick Marks"],"3731":["ವರ್ಣಮಾಲೆ ಮತ್ತು ಪದಸಂಪತ್ತು","ವರ್ಣಮಾಲೆ ಮತ್ತು ಪದಸಂಪತ್ತು"],"3732":["ನಾಮಪದ, ಲಿಂಗ, ವಚನ ಮತ್ತು ವಿಭಕ್ತಿ","ನಾಮಪದ, ಲಿಂಗ, ವಚನ ಮತ್ತು ವಿಭಕ್ತಿ"],"3733":["ಕ್ರಿಯಾಪದ ಮತ್ತು ಕಾಲಗಳು","ಕ್ರಿಯಾಪದ ಮತ್ತು ಕಾಲಗಳು"],"3734":["ಸಂಧಿಗಳು","ಸಂಧಿಗಳು"],"3735":["ಸಮಾಸಗಳು","ಸಮಾಸಗಳು"],"3736":["ಕೃದಂತ, ತದ್ಧಿತಾಂತ, ಅವ್ಯಯ ಮತ್ತು ದ್ವಿರುಕ್ತಿ","ಕೃದಂತ, ತದ್ಧಿತಾಂತ, ಅವ್ಯಯ ಮತ್ತು ದ್ವಿರುಕ್ತಿ"],"3737":["ವಾಕ್ಯರಚನೆ ಮತ್ತು ಲೇಖನ ಚಿಹ್ನೆಗಳು","ವಾಕ್ಯರಚನೆ ಮತ್ತು ಲೇಖನ ಚಿಹ್ನೆಗಳು"],"3738":["ಛಂದಸ್ಸು ಮತ್ತು ಅಲಂಕಾರ","ಛಂದಸ್ಸು ಮತ್ತು ಅಲಂಕಾರ"],"3739":["ಕನ್ನಡ ಸಾಹಿತ್ಯ ಚರಿತ್ರೆ","ಕನ್ನಡ ಸಾಹಿತ್ಯ ಚರಿತ್ರೆ"],"3741":["Parts of Speech","Parts of Speech"],"3742":["Tenses, Auxiliaries and Modals","Tenses, Auxiliaries and Modals"],"3743":["Phonology: Vowels, Consonants and Stress","Phonology: Vowels, Consonants and Stress"],"3744":["Transformation of Sentences","Transformation of Sentences"],"3745":["Phrasal Verbs, Idioms and Punctuation","Phrasal Verbs, Idioms and Punctuation"],"3746":["Comprehension and Letter Writing","Comprehension and Letter Writing"],"3751":["Meaning, Scope and Methods","Meaning, Scope and Methods"],"3752":["Growth, Childhood and Adolescence","Growth, Childhood and Adolescence"],"3753":["Intelligence and Special Children","Intelligence and Special Children"],"3754":["Learning and the Factors that Affect It","Learning and the Factors that Affect It"],"3755":["Theories of Learning","Theories of Learning"],"3756":["Transfer, Domains and Learning Skills","Transfer, Domains and Learning Skills"],"3757":["Personality and Mental Health","Personality and Mental Health"],"3761":["Computer Basics","Computer Basics"],"3762":["Operating Systems and Windows","Operating Systems and Windows"],"3763":["MS Office, Paint and Google Tools","MS Office, Paint and Google Tools"],"3764":["Internet and Email","Internet and Email"],"3765":["Nudi and Baraha","Nudi and Baraha"],"3766":["AI, Cyber Security and Cyber Law","AI, Cyber Security and Cyber Law"],"3771":["Values: Meaning and Classification","Values: Meaning and Classification"],"3772":["Teaching Values in School","Teaching Values in School"],"3773":["Theories of Goodness and Behaviour","Theories of Goodness and Behaviour"],"3774":["Emotions, Character and Personality","Emotions, Character and Personality"],"3781":["Health Education, Hygiene and Social Health","Health Education, Hygiene and Social Health"],"3782":["Infectious and Lifestyle Diseases","Infectious and Lifestyle Diseases"],"3783":["Mental and Reproductive Health","Mental and Reproductive Health"],"3784":["Food and Nutrition","Food and Nutrition"],"3785":["First Aid, Exercise and Yoga","First Aid, Exercise and Yoga"],"3801":["Number System, HCF and LCM","Number System, HCF and LCM"],"3802":["Fractions, Decimals, Roots and Exponents","Fractions, Decimals, Roots and Exponents"],"3803":["Ratio and Proportion","Ratio and Proportion"],"3804":["Percentage, Profit, Interest and GST","Percentage, Profit, Interest and GST"],"3805":["Algebra, Factorisation and Polynomials","Algebra, Factorisation and Polynomials"],"3806":["Linear and Quadratic Equations","Linear and Quadratic Equations"],"3807":["Linear Inequalities and Linear Programming","Linear Inequalities and Linear Programming"],"3808":["Progressions","Progressions"],"3809":["Euclid, Lines, Angles and Constructions","Euclid, Lines, Angles and Constructions"],"3810":["Triangles","Triangles"],"3811":["Quadrilaterals","Quadrilaterals"],"3812":["Circles","Circles"],"3813":["Symmetry, Solid Shapes and Fractals","Symmetry, Solid Shapes and Fractals"],"3814":["Mensuration","Mensuration"],"3815":["Data Handling and Probability","Data Handling and Probability"],"3816":["Coordinate Geometry, Lines and Conics","Coordinate Geometry, Lines and Conics"],"3817":["Trigonometry","Trigonometry"],"3818":["Sets, Functions, Permutations and Binomial Theorem","Sets, Functions, Permutations and Binomial Theorem"],"3819":["Matrices, Determinants and Vectors","Matrices, Determinants and Vectors"],"3821":["Nature, Aims and Objectives of Mathematics","Nature, Aims and Objectives of Mathematics"],"3822":["Approaches, Planning and Evaluation","Approaches, Planning and Evaluation"],"3823":["Resources, Clubs and the Mathematics Teacher","Resources, Clubs and the Mathematics Teacher"],"3831":["Units, Formulas and Scientists","Units, Formulas and Scientists"],"3832":["Motion and Timekeeping","Motion and Timekeeping"],"3833":["Forces, Friction and Laws of Motion","Forces, Friction and Laws of Motion"],"3834":["Gravitation and Planets","Gravitation and Planets"],"3835":["Work, Energy, Power and Rotation","Work, Energy, Power and Rotation"],"3836":["Matter, Pressure and Fluids","Matter, Pressure and Fluids"],"3837":["Heat and Thermodynamics","Heat and Thermodynamics"],"3838":["Oscillations, Waves and Sound","Oscillations, Waves and Sound"],"3839":["Electricity and Magnetism","Electricity and Magnetism"],"3840":["Light, Modern Physics and Semiconductors","Light, Modern Physics and Semiconductors"],"3841":["Nature of Science, Aims and Taxonomy","Nature of Science, Aims and Taxonomy"],"3842":["Methods, Process Skills and the 5E Model","Methods, Process Skills and the 5E Model"],"3843":["Evaluation, Validity, NCF and NEP","Evaluation, Validity, NCF and NEP"],"3901":["Crop Production, Weather and Climate","Crop Production, Weather and Climate"],"3902":["Irrigation and Water Management","Irrigation and Water Management"],"3903":["Weeds and Herbicides","Weeds and Herbicides"],"3904":["Cereals and Millets","Cereals and Millets"],"3905":["Pulses, Oilseeds and Forage Crops","Pulses, Oilseeds and Forage Crops"],"3906":["Commercial Crops and Bio-fuels","Commercial Crops and Bio-fuels"],"3907":["Rainfed Farming, Soil Conservation and Watersheds","Rainfed Farming, Soil Conservation and Watersheds"],"3908":["Cropping Systems and Organic Farming","Cropping Systems and Organic Farming"],"3909":["Precision Farming, Remote Sensing and GIS","Precision Farming, Remote Sensing and GIS"],"3910":["Rocks, Minerals and Soil Formation","Rocks, Minerals and Soil Formation"],"3911":["Soil Physical Properties, Water and Air","Soil Physical Properties, Water and Air"],"3912":["Soil Chemistry and Problem Soils","Soil Chemistry and Problem Soils"],"3913":["Manures, Fertilizers and the Fertilizer Control Order","Manures, Fertilizers and the Fertilizer Control Order"],"3914":["Plant Nutrients and Soil Fertility","Plant Nutrients and Soil Fertility"],"3915":["Cell Division, Mendelism and Linkage","Cell Division, Mendelism and Linkage"],"3916":["DNA, Gene Action and Mutation","DNA, Gene Action and Mutation"],"3917":["Plant Breeding Methods","Plant Breeding Methods"],"3918":["Breeding of Field Crops and Plant Variety Protection","Breeding of Field Crops and Plant Variety Protection"],"3919":["Tissue Culture and Genetic Engineering","Tissue Culture and Genetic Engineering"],"3920":["Molecular Markers and Genomics","Molecular Markers and Genomics"],"3921":["Seed Production","Seed Production"],"3922":["Seed Certification, Testing and Seed Law","Seed Certification, Testing and Seed Law"],"3923":["Water Relations, Photosynthesis and Respiration","Water Relations, Photosynthesis and Respiration"],"3924":["Growth, Hormones, Ripening and Stress","Growth, Hormones, Ripening and Stress"],"3925":["Agricultural Microbiology","Agricultural Microbiology"],"3926":["Insect Structure and Classification","Insect Structure and Classification"],"3927":["Insect Ecology, IPM and Insecticides","Insect Ecology, IPM and Insecticides"],"3928":["Pests of Field Crops and Stored Grain","Pests of Field Crops and Stored Grain"],"3929":["Pests of Horticultural Crops","Pests of Horticultural Crops"],"3930":["Plant Pathogens and the History of Plant Pathology","Plant Pathogens and the History of Plant Pathology"],"3931":["Epidemics, Disease Management and Fungicides","Epidemics, Disease Management and Fungicides"],"3932":["Diseases of Field Crops","Diseases of Field Crops"],"3933":["Diseases of Horticultural Crops","Diseases of Horticultural Crops"],"3934":["Orchards, Propagation and Protected Cultivation","Orchards, Propagation and Protected Cultivation"],"3935":["Fruit Crops","Fruit Crops"],"3936":["Vegetable Crops","Vegetable Crops"],"3937":["Flowers, Lawns and Landscape","Flowers, Lawns and Landscape"],"3938":["Plantation, Spice, Medicinal and Aromatic Crops","Plantation, Spice, Medicinal and Aromatic Crops"],"3939":["Post-harvest, Food Science and Nutrition","Post-harvest, Food Science and Nutrition"],"3940":["Principles of Economics","Principles of Economics"],"3941":["Farm Management, Credit and Crop Insurance","Farm Management, Credit and Crop Insurance"],"3942":["Agricultural Marketing, Trade and Co-operation","Agricultural Marketing, Trade and Co-operation"],"3943":["Agricultural Extension","Agricultural Extension"],"3944":["Agricultural Statistics","Agricultural Statistics"],"3945":["Farm Power, Engines and Machinery","Farm Power, Engines and Machinery"],"3946":["Surveying, Wells, Energy and Process Engineering","Surveying, Wells, Energy and Process Engineering"],"3947":["Livestock and Poultry","Livestock and Poultry"],"3948":["Apiculture and Sericulture","Apiculture and Sericulture"],"3949":["Forestry and Environment","Forestry and Environment"],"4001":["Stones, Bricks and Refractories","Stones, Bricks and Refractories"],"4002":["Cement: Manufacture, Compounds and Tests","Cement: Manufacture, Compounds and Tests"],"4003":["Timber, Metals, Paints and Varnishes","Timber, Metals, Paints and Varnishes"],"4004":["Principles, Chain and Compass Surveying","Principles, Chain and Compass Surveying"],"4005":["Levelling and Contouring","Levelling and Contouring"],"4006":["Theodolite, Traversing and Triangulation","Theodolite, Traversing and Triangulation"],"4007":["Trigonometric Levelling, Tacheometry and Curves","Trigonometric Levelling, Tacheometry and Curves"],"4008":["Areas, Volumes, GIS, GPS and Remote Sensing","Areas, Volumes, GIS, GPS and Remote Sensing"],"4009":["Forces, Moments and Centre of Gravity","Forces, Moments and Centre of Gravity"],"4010":["Moment of Inertia","Moment of Inertia"],"4011":["Stress, Strain and Elastic Constants","Stress, Strain and Elastic Constants"],"4012":["Shear Force and Bending Moment","Shear Force and Bending Moment"],"4013":["Bending and Shear Stresses in Beams","Bending and Shear Stresses in Beams"],"4014":["Slope and Deflection","Slope and Deflection"],"4015":["Columns and Struts","Columns and Struts"],"4016":["Foundations and Bearing Capacity","Foundations and Bearing Capacity"],"4017":["Masonry, DPC, Lintels and Arches","Masonry, DPC, Lintels and Arches"],"4018":["Doors, Windows, Stairs and Ventilation","Doors, Windows, Stairs and Ventilation"],"4019":["Roofs, Floors, Finishes and Temporary Works","Roofs, Floors, Finishes and Temporary Works"],"4020":["Sources, Demand and Quality of Water","Sources, Demand and Quality of Water"],"4021":["Water Treatment and Distribution","Water Treatment and Distribution"],"4022":["Sewage, Sewers and Treatment","Sewage, Sewers and Treatment"],"4023":["Solid Waste, Air and Noise Pollution","Solid Waste, Air and Noise Pollution"],"4024":["Fluid Properties and Hydrostatics","Fluid Properties and Hydrostatics"],"4025":["Flow, Bernoulli, Orifices, Notches and Weirs","Flow, Bernoulli, Orifices, Notches and Weirs"],"4026":["Pipe Flow and Open Channel Flow","Pipe Flow and Open Channel Flow"],"4027":["Hydrology and Runoff","Hydrology and Runoff"],"4028":["Irrigation, Duty and Delta","Irrigation, Duty and Delta"],"4029":["Reservoirs, Dams and Spillways","Reservoirs, Dams and Spillways"],"4030":["Canals, Headworks and Cross Drainage","Canals, Headworks and Cross Drainage"],"4031":["Groundwater","Groundwater"],"4032":["Concrete Ingredients and Fresh Concrete","Concrete Ingredients and Fresh Concrete"],"4033":["Hardened Concrete, Mix Design and Prestressing","Hardened Concrete, Mix Design and Prestressing"],"4034":["Limit State Design and Flexure","Limit State Design and Flexure"],"4035":["Shear, Bond, Lintels and T-Beams","Shear, Bond, Lintels and T-Beams"],"4036":["Slabs and Stairs","Slabs and Stairs"],"4037":["RCC Columns and Footings","RCC Columns and Footings"],"4038":["Bolted and Welded Connections","Bolted and Welded Connections"],"4039":["Steel Beams, Struts and Column Bases","Steel Beams, Struts and Column Bases"],"4040":["Roads: Classification and Geometric Design","Roads: Classification and Geometric Design"],"4041":["Pavements, Drainage and Traffic","Pavements, Drainage and Traffic"],"4042":["Railways","Railways"],"4043":["Bridges","Bridges"],"4044":["Planning: Bar Chart, CPM and PERT","Planning: Bar Chart, CPM and PERT"],"4045":["PWD, Contracts, Tenders, Stores and Safety","PWD, Contracts, Tenders, Stores and Safety"],"4046":["Estimates, Specifications and Rate Analysis","Estimates, Specifications and Rate Analysis"],"4047":["Earthwork, Valuation and Rent","Earthwork, Valuation and Rent"],"4101":["ಶಾಸನಗಳು ಮತ್ತು ಸಾಹಿತ್ಯದ ಪೂರ್ವ ಪೀಠಿಕೆ","Inscriptions and Early Literature"],"4102":["ಪಂಪಪೂರ್ವ ಯುಗ: ಕವಿರಾಜಮಾರ್ಗ, ವಡ್ಡಾರಾಧನೆ","Before Pampa: Kavirajamarga, Vaddaradhane"],"4103":["ಪಂಪ ಯುಗ: ರತ್ನತ್ರಯರು, ಚಂಪೂ ಕವಿಗಳು, ನಾಗಚಂದ್ರ","Age of Pampa"],"4104":["ಬಸವ ಯುಗ 1: ವಚನಕಾರರು","Age of Basava: Vachanakaras"],"4105":["ಬಸವ ಯುಗ 2: ಹರಿಹರ, ರಾಘವಾಂಕ, ಜನ್ನ, ನೇಮಿಚಂದ್ರ","Harihara, Raghavanka, Janna, Nemichandra"],"4106":["ಕುಮಾರವ್ಯಾಸ ಯುಗ: ಷಟ್ಪದಿ ಮತ್ತು ಸಾಂಗತ್ಯ ಕವಿಗಳು","Age of Kumaravyasa"],"4107":["ದಾಸ ಸಾಹಿತ್ಯ","Dasa Sahitya"],"4108":["ಆಧುನಿಕ ಯುಗ 1: ಆರಂಭಕಾಲ, ನವೋದಯ","Modern Age: Beginnings and Navodaya"],"4109":["ಆಧುನಿಕ ಯುಗ 2: ಪ್ರಗತಿಶೀಲ, ನವ್ಯ, ದಲಿತ-ಬಂಡಾಯ","Pragatishila, Navya, Dalita-Bandaya"],"4110":["ಆಲಂಕಾರಿಕರು, ಕೃತಿಗಳು, ಭರತನ ನಾಟ್ಯಶಾಸ್ತ್ರ","Alankarikas and Bharata's Natyashastra"],"4111":["ರಸ","Rasa"],"4112":["ಅಲಂಕಾರ ಪ್ರಸ್ಥಾನ ಮತ್ತು ಕಾವ್ಯ ಲಕ್ಷಣ","Alankara School and Kavya Lakshana"],"4113":["ರೀತಿ ಪ್ರಸ್ಥಾನ: ಗುಣ ಮತ್ತು ದೋಷ","Riti, Guna and Dosha"],"4114":["ಧ್ವನಿ ಪ್ರಸ್ಥಾನ, ವ್ಯಂಜನೆ, ಗುಣೀಭೂತವ್ಯಂಗ್ಯ","Dhvani and Vyanjana"],"4115":["ವಕ್ರೋಕ್ತಿ ಮತ್ತು ಔಚಿತ್ಯ","Vakrokti and Auchitya"],"4116":["ಕವಿ-ಕಾವ್ಯ-ಸಹೃದಯ, ಕಾವ್ಯ ಪ್ರಯೋಜನ","Poet, Poem and Sahridaya"],"4117":["ವರ್ಣಮಾಲೆ, ಗುಣಿತಾಕ್ಷರ, ಸಂಯುಕ್ತಾಕ್ಷರ","Letters of the Alphabet"],"4118":["ನಾಮಪದ, ಸರ್ವನಾಮ, ಲಿಂಗ, ವಚನ","Nouns, Pronouns, Gender, Number"],"4119":["ವಿಭಕ್ತಿ ಮತ್ತು ಕಾರಕ: ಹಳಗನ್ನಡ, ಹೊಸಗನ್ನಡ","Vibhakti and Karaka"],"4120":["ಕ್ರಿಯಾಪದ, ಕಾಲ, ಆಖ್ಯಾತ ಪ್ರತ್ಯಯ","Verbs and Tense"],"4121":["ಸಂಧಿ","Sandhi"],"4122":["ಸಮಾಸ","Samasa"],"4123":["ಕೃದಂತ, ತದ್ಧಿತಾಂತ, ಅವ್ಯಯ","Kridanta, Taddhitanta, Avyaya"],"4124":["ವಾಕ್ಯ, ಲೇಖನ ಚಿಹ್ನೆ, ದ್ವಿರುಕ್ತಿ, ಜೋಡುನುಡಿ","Sentences and Punctuation"],"4125":["ಪದಸಂಪತ್ತು: ಅರ್ಥ, ತತ್ಸಮ-ತದ್ಭವ, ಅನ್ಯದೇಶ್ಯ, ಶುದ್ಧರೂಪ, ನುಡಿಗಟ್ಟು","Vocabulary"],"4126":["ಗಣ, ಪ್ರಾಸ, ಯತಿ ಮತ್ತು ಛಂದೋಗ್ರಂಥಗಳು","Gana, Prasa, Yati"],"4127":["ವರ್ಣವೃತ್ತಗಳು","Varnavritta"],"4128":["ಮಾತ್ರಾಗಣ: ಕಂದ, ಷಟ್ಪದಿ, ರಗಳೆ","Matragana: Kanda, Shatpadi, Ragale"],"4129":["ಅಂಶಗಣ: ತ್ರಿಪದಿ, ಸಾಂಗತ್ಯ, ಏಳೆ, ಅಕ್ಕರಿಕೆ","Amshagana: Tripadi, Sangatya"],"4130":["ಶಬ್ದಾಲಂಕಾರ","Shabdalankara"],"4131":["ಅರ್ಥಾಲಂಕಾರ","Arthalankara"],"4132":["ಭಾಷೆಯ ಅರ್ಥ, ಉಗಮ ಸಿದ್ಧಾಂತಗಳು, ಸ್ವರೂಪ","Language: Meaning, Origin, Nature"],"4133":["ಆಲಿಸುವಿಕೆ ಮತ್ತು ಮಾತುಗಾರಿಕೆ","Listening and Speaking"],"4134":["ಓದುಗಾರಿಕೆ ಮತ್ತು ಬರವಣಿಗೆ","Reading and Writing"],"4135":["ಭಾಷಾ ಕಲಿಕೆಯ ಮನೋವಿಜ್ಞಾನ, ಗುರಿ ಮತ್ತು ಉದ್ದೇಶ","Psychology and Aims of Language Learning"],"4136":["ಬೋಧನಾ ಪದ್ಧತಿಗಳು: ಗದ್ಯ, ಪದ್ಯ, ವ್ಯಾಕರಣ, ಪ್ರಬಂಧ","Teaching Methods"],"4137":["ಪಠ್ಯಪುಸ್ತಕ, ಭಾಷಾ ಶಿಕ್ಷಕ, ತರಗತಿ ನಿರ್ವಹಣೆ, ಅಧ್ಯಯನ ಕೌಶಲ","Textbook, Teacher, Classroom"],"4138":["ಬೋಧನೋಪಕರಣ, ಭಾಷಾ ಪ್ರಯೋಗಾಲಯ, ಚಟುವಟಿಕೆ, ಸಂವಹನ","Teaching Aids and Activities"],"4139":["ಮೌಲ್ಯಮಾಪನ (CCE) ಮತ್ತು ಕ್ರಿಯಾಸಂಶೋಧನೆ","Evaluation (CCE) and Action Research"],"4201":["Computers: Units, Generations and Classes","Computers: Units, Generations and Classes"],"4202":["Input, Output and Memory Devices","Input, Output and Memory Devices"],"4203":["Motherboard, Power Supply and Assembly","Motherboard, Power Supply and Assembly"],"4204":["Software, Problem Solving and Office Tools","Software, Problem Solving and Office Tools"],"4205":["Mathematical Logic","Mathematical Logic"],"4206":["Sets, Relations and Partial Orders","Sets, Relations and Partial Orders"],"4207":["Counting, Induction and Probability","Counting, Induction and Probability"],"4208":["Graph Theory and Trees","Graph Theory and Trees"],"4209":["Boolean Algebra","Boolean Algebra"],"4210":["Logic Gates and Digital Circuits","Logic Gates and Digital Circuits"],"4211":["Number Systems and Data Representation","Number Systems and Data Representation"],"4212":["Basic Computer Organization and Programming","Basic Computer Organization and Programming"],"4213":["The CPU, Addressing Modes, RISC and CISC","The CPU, Addressing Modes, RISC and CISC"],"4214":["Input-Output and Memory Hierarchy","Input-Output and Memory Hierarchy"],"4215":["Language Concepts, Automata and Grammars","Language Concepts, Automata and Grammars"],"4216":["C: Tokens, Operators and Control","C: Tokens, Operators and Control"],"4217":["C: Arrays, Pointers, Structures and Files","C: Arrays, Pointers, Structures and Files"],"4218":["Object-Oriented Programming and C++ Classes","Object-Oriented Programming and C++ Classes"],"4219":["C++: Inheritance, Virtual Functions and Templates","C++: Inheritance, Virtual Functions and Templates"],"4220":["Web Programming","Web Programming"],"4221":["Database Concepts and the ER Model","Database Concepts and the ER Model"],"4222":["Relational Model, Algebra and Calculus","Relational Model, Algebra and Calculus"],"4223":["SQL","SQL"],"4224":["Functional Dependencies and Normalization","Functional Dependencies and Normalization"],"4225":["Transactions, Concurrency and Recovery","Transactions, Concurrency and Recovery"],"4226":["Data Warehousing and Data Mining","Data Warehousing and Data Mining"],"4227":["System Software","System Software"],"4228":["Operating System Basics, Processes and Synchronization","Operating System Basics, Processes and Synchronization"],"4229":["CPU Scheduling and Threads","CPU Scheduling and Threads"],"4230":["Deadlocks","Deadlocks"],"4231":["Memory Management","Memory Management"],"4232":["Disks, Files and Input-Output","Disks, Files and Input-Output"],"4233":["OS Security, Linux and Windows","OS Security, Linux and Windows"],"4234":["Software Process and Agile Models","Software Process and Agile Models"],"4235":["Requirements and Software Design","Requirements and Software Design"],"4236":["Software Testing","Software Testing"],"4237":["Arrays, Stacks, Queues, Lists and Hashing","Arrays, Stacks, Queues, Lists and Hashing"],"4238":["Trees and Heaps","Trees and Heaps"],"4239":["Complexity, Searching and Sorting","Complexity, Searching and Sorting"],"4240":["Algorithm Design, Graph Algorithms and NP","Algorithm Design, Graph Algorithms and NP"],"4241":["Data Communication","Data Communication"],"4242":["Networks, OSI and TCP/IP","Networks, OSI and TCP/IP"],"4243":["Data Link Layer and Multiple Access","Data Link Layer and Multiple Access"],"4244":["IP Addressing, Routing and Transport","IP Addressing, Routing and Transport"],"4245":["World Wide Web and Network Security","World Wide Web and Network Security"],"4246":["Mobile Technology, Cloud and IoT","Mobile Technology, Cloud and IoT"],"4247":["AI Search and Game Playing","AI Search and Game Playing"],"4248":["Knowledge Representation and Expert Systems","Knowledge Representation and Expert Systems"],"4249":["Language Processing and Neural Networks","Language Processing and Neural Networks"],"4301":["ಪ್ರಾಚೀನ ಭಾರತ","Ancient India"],"4302":["ಮಧ್ಯಕಾಲೀನ ಭಾರತ","Medieval India"],"4303":["ಬ್ರಿಟಿಷ್ ಆಳ್ವಿಕೆ ಮತ್ತು ಸಮಾಜ ಸುಧಾರಣೆ","British Rule & Social Reform"],"4304":["ಸ್ವಾತಂತ್ರ್ಯ ಚಳವಳಿ","Freedom Struggle"],"4305":["ಕರ್ನಾಟಕದ ರಾಜವಂಶಗಳು","Dynasties of Karnataka"],"4306":["ಮೈಸೂರು, ಸ್ವಾತಂತ್ರ್ಯ ಚಳವಳಿ ಮತ್ತು ಏಕೀಕರಣ","Mysore, Freedom Struggle in Karnataka & Unification"],"4307":["ಕಲೆ, ಸಾಹಿತ್ಯ ಮತ್ತು ಸಂಸ್ಕೃತಿ","Art, Literature & Culture"],"4311":["ಕರ್ನಾಟಕದ ಭೂಗೋಳ","Geography of Karnataka"],"4312":["ಭಾರತದ ಭೂಗೋಳ","Geography of India"],"4313":["ವಿಶ್ವ ಮತ್ತು ಭೌತಿಕ ಭೂಗೋಳ","World & Physical Geography"],"4321":["ಭೌತಶಾಸ್ತ್ರ","Physics"],"4322":["ರಸಾಯನಶಾಸ್ತ್ರ","Chemistry"],"4323":["ಜೀವಶಾಸ್ತ್ರ ಮತ್ತು ಆರೋಗ್ಯ","Biology & Health"],"4324":["ಬಾಹ್ಯಾಕಾಶ, ರಕ್ಷಣೆ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ","Space, Defence & Technology"],"4331":["ಸಂವಿಧಾನ, ಹಕ್ಕು ಮತ್ತು ಕರ್ತವ್ಯಗಳು","Constitution, Rights & Duties"],"4332":["ಕೇಂದ್ರ, ರಾಜ್ಯ ಮತ್ತು ನ್ಯಾಯಾಂಗ","Union, States & Judiciary"],"4333":["ಸಾಂವಿಧಾನಿಕ ಸಂಸ್ಥೆಗಳು, ಚುನಾವಣೆ ಮತ್ತು ಆಡಳಿತ","Constitutional Bodies, Elections & Administration"],"4334":["ಪಂಚಾಯತ್ ರಾಜ್ ಮತ್ತು ನಗರಾಡಳಿತ","Panchayat Raj & Urban Bodies"],"4341":["ಆರ್ಥಿಕತೆ, ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ತೆರಿಗೆ","Economy, Banking & Taxes"],"4342":["ಕೃಷಿ, ಭೂ ಸುಧಾರಣೆ ಮತ್ತು ಸಹಕಾರ","Agriculture, Land Reforms & Co-operation"],"4343":["ಕರ್ನಾಟಕದ ಆರ್ಥಿಕತೆ ಮತ್ತು ಯೋಜನೆಗಳು","Economy & Schemes of Karnataka"],"4344":["ಕೇಂದ್ರ ಸರ್ಕಾರದ ಯೋಜನೆಗಳು","Schemes of the Union Government"],"4351":["ಜೀವವೈವಿಧ್ಯ ಮತ್ತು ಅರಣ್ಯ","Biodiversity & Forests"],"4352":["ಮಾಲಿನ್ಯ, ಹವಾಮಾನ ಮತ್ತು ಕಾನೂನುಗಳು","Pollution, Climate & Laws"],"4361":["ಕರ್ನಾಟಕ: ಪ್ರಚಲಿತ","Karnataka in the News"],"4362":["ರಾಷ್ಟ್ರೀಯ: ಪ್ರಚಲಿತ","India in the News"],"4363":["ವಿಶ್ವ, ವಿಜ್ಞಾನ ಮತ್ತು ಪರಿಸರ: ಪ್ರಚಲಿತ","World, Science & Environment in the News"],"4364":["ಪ್ರಶಸ್ತಿ, ಕ್ರೀಡೆ ಮತ್ತು ವ್ಯಕ್ತಿಗಳು: ಪ್ರಚಲಿತ","Awards, Sports & People in the News"],"4371":["ಸ್ಥಿರ ಸಾಮಾನ್ಯ ಜ್ಞಾನ","Static GK"],"4381":["ಅಂಕಗಣಿತ","Arithmetic"],"4382":["ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ","Reasoning"],"4383":["ಕ್ಷೇತ್ರಗಣಿತ, ಜ್ಯಾಮಿತಿ ಮತ್ತು ದತ್ತಾಂಶ","Mensuration, Geometry & Data"],"4401":["ವರ್ಣಮಾಲೆ","Alphabet, Letters & Sounds"],"4402":["ಸಂಧಿ","Sandhi"],"4403":["ಸಮಾಸ","Samasa (Compound Words)"],"4404":["ನಾಮಪದ: ಲಿಂಗ, ವಚನ, ವಿಭಕ್ತಿ","Nouns: Gender, Number & Case"],"4405":["ಸರ್ವನಾಮ, ಕ್ರಿಯಾಪದ ಮತ್ತು ಅವ್ಯಯ","Pronouns, Verbs, Derivatives & Indeclinables"],"4406":["ತತ್ಸಮ, ತದ್ಭವ ಮತ್ತು ಅನ್ಯದೇಶ್ಯ","Word Origins"],"4407":["ಪದಸಂಪತ್ತು","Vocabulary"],"4408":["ವಾಕ್ಯ","Sentences"],"4409":["ಲೇಖನ ಚಿಹ್ನೆಗಳು","Punctuation"],"4410":["ಶುದ್ಧ ರೂಪ","Correct Forms & Spelling"],"4411":["ಗಾದೆ ಮತ್ತು ನುಡಿಗಟ್ಟು","Idioms, Proverbs & Riddles"],"4412":["ಛಂದಸ್ಸು","Prosody"],"4413":["ಅಲಂಕಾರ","Figures of Speech"],"4414":["ಹಳಗನ್ನಡ ಮತ್ತು ನಡುಗನ್ನಡ ಸಾಹಿತ್ಯ","Old & Medieval Literature"],"4415":["ಆಧುನಿಕ ಸಾಹಿತ್ಯ","Modern Literature"],"4416":["ಪ್ರಶಸ್ತಿ, ಸಂಸ್ಥೆ ಮತ್ತು ಶಾಸನ","Awards, Institutions & Inscriptions"],"4417":["ಗದ್ಯ ಗ್ರಹಿಕೆ ಮತ್ತು ಆಡಳಿತ ಕನ್ನಡ","Comprehension & Official Kannada"],"4421":["Parts of Speech, Nouns & Degrees","Parts of Speech, Nouns & Degrees"],"4422":["Articles & Determiners","Articles & Determiners"],"4423":["Prepositions","Prepositions"],"4424":["Tenses & Subject–Verb Agreement","Tenses & Subject–Verb Agreement"],"4425":["Active & Passive Voice","Active & Passive Voice"],"4426":["Direct & Indirect Speech, Punctuation","Direct & Indirect Speech, Punctuation"],"4427":["Spotting Errors & Sentence Correction","Spotting Errors & Sentence Correction"],"4428":["Fill in the Blanks & Sentence Completion","Fill in the Blanks & Sentence Completion"],"4429":["Synonyms, Antonyms & Word Pairs","Synonyms, Antonyms & Word Pairs"],"4430":["One-word Substitution","One-word Substitution"],"4431":["Idioms, Proverbs & Phrasal Verbs","Idioms, Proverbs & Phrasal Verbs"],"4432":["Spelling, Prefixes & Confusable Words","Spelling, Prefixes & Confusable Words"],"4433":["Question Tags, Transformation, Figures of Speech & PQRS","Question Tags, Transformation, Figures of Speech & PQRS"],"4434":["Reading Comprehension & Cloze","Reading Comprehension & Cloze"],"4441":["Computer Fundamentals, History & Generations","Computer Fundamentals, History & Generations"],"4442":["Hardware: CPU, Input & Output Devices","Hardware: CPU, Input & Output Devices"],"4443":["Memory & Storage Devices","Memory & Storage Devices"],"4444":["Number Systems, Codes & Logic Gates","Number Systems, Codes & Logic Gates"],"4445":["Software, Operating System, Windows & Nudi","Software, Operating System, Windows & Nudi"],"4446":["MS Word: Word Processing","MS Word: Word Processing"],"4447":["MS Excel: Spreadsheets","MS Excel: Spreadsheets"],"4448":["MS PowerPoint: Presentations","MS PowerPoint: Presentations"],"4449":["Networks, Internet & E-mail","Networks, Internet & E-mail"],"4450":["Cyber Security & Cyber Law","Cyber Security & Cyber Law"],"4451":["Abbreviations & Common Shortcut Keys","Abbreviations & Common Shortcut Keys"],"4452":["Programming, Algorithms & Databases","Programming, Algorithms & Databases"],"4501":["Prose Passages","Prose Passages"],"4502":["Poems","Poems"],"4503":["Conversations and Dialogues","Conversations and Dialogues"],"4504":["Essays, Articles and Reports","Essays, Articles and Reports"],"4505":["Charts, Pictures and Signs","Charts, Pictures and Signs"],"4506":["Spelling, Sounds and Syllables","Spelling, Sounds and Syllables"],"4507":["Synonyms and Antonyms","Synonyms and Antonyms"],"4508":["Number and Gender","Number and Gender"],"4509":["One-Word Substitution","One-Word Substitution"],"4510":["Homonyms and Homophones","Homonyms and Homophones"],"4511":["Idioms, Phrases and Proverbs","Idioms, Phrases and Proverbs"],"4512":["Collocations and Compound Words","Collocations and Compound Words"],"4513":["Prefixes, Suffixes and Word Families","Prefixes, Suffixes and Word Families"],"4514":["Parts of Speech: One Word, Many Jobs","Parts of Speech: One Word, Many Jobs"],"4515":["Nouns and Pronouns","Nouns and Pronouns"],"4516":["Adjectives, Adverbs and Comparison","Adjectives, Adverbs and Comparison"],"4517":["Articles and Determiners","Articles and Determiners"],"4518":["Prepositions","Prepositions"],"4519":["Conjunctions and Cohesive Devices","Conjunctions and Cohesive Devices"],"4520":["Time and Tense","Time and Tense"],"4521":["Auxiliaries and Modals","Auxiliaries and Modals"],"4522":["Finite and Non-Finite Verbs","Finite and Non-Finite Verbs"],"4523":["Phrasal Verbs","Phrasal Verbs"],"4524":["Subject-Verb Agreement","Subject-Verb Agreement"],"4525":["Sentences, Questions and Question Tags","Sentences, Questions and Question Tags"],"4526":["Clauses: Simple, Compound, Complex","Clauses: Simple, Compound, Complex"],"4527":["Conditional Sentences","Conditional Sentences"],"4528":["Active and Passive Voice","Active and Passive Voice"],"4529":["Direct and Reported Speech","Direct and Reported Speech"],"4530":["Transformation of Sentences","Transformation of Sentences"],"4531":["Punctuation","Punctuation"],"4532":["Error Correction and Sentence Order","Error Correction and Sentence Order"],"4533":["Figures of Speech and Literary Forms","Figures of Speech and Literary Forms"],"4534":["The Sounds of English","The Sounds of English"],"4535":["Stress, Intonation and Transcription","Stress, Intonation and Transcription"],"4536":["Paragraphs, Stories and Essays","Paragraphs, Stories and Essays"],"4537":["Letters and E-mail","Letters and E-mail"],"4538":["Notice, Message, Slogan, Placard and Advertisement","Notice, Message, Slogan, Placard and Advertisement"],"4539":["Diary, Article, Profile and Report","Diary, Article, Profile and Report"],"4540":["Language: History and Functions","Language: History and Functions"],"4541":["Language Learning and Acquisition","Language Learning and Acquisition"],"4542":["Teaching Listening and Speaking","Teaching Listening and Speaking"],"4543":["Teaching Reading and Writing","Teaching Reading and Writing"],"4544":["Teaching Grammar and Vocabulary","Teaching Grammar and Vocabulary"],"4545":["Approaches and Methods","Approaches and Methods"],"4546":["Lesson Plans, Learning Outcomes, Classroom","Lesson Plans, Learning Outcomes, Classroom"],"4547":["Materials, Technology, Reference Skills, Games","Materials, Technology, Reference Skills, Games"],"4548":["The Multilingual Classroom and the Adolescent","The Multilingual Classroom and the Adolescent"],"4549":["Inclusive Classrooms and Learning Disabilities","Inclusive Classrooms and Learning Disabilities"],"4550":["Assessment and Remedial Teaching","Assessment and Remedial Teaching"],"4801":["ICDS: ಹುಟ್ಟು, ಉದ್ದೇಶ ಮತ್ತು ಆರು ಸೇವೆಗಳು","ICDS: Origin, Aims and Six Services"],"4802":["ICDS ತಂಡ ಮತ್ತು ಮೇಲ್ವಿಚಾರಕಿಯ 27 ಕರ್ತವ್ಯಗಳು","The ICDS Team and the 27 Duties of a Supervisor"],"4803":["ICDS ಸಿಬ್ಬಂದಿಯ ತರಬೇತಿ","Training of ICDS Workers"],"4804":["ICDS ಕೆಲಸದ ಮುಖ್ಯ ತತ್ವಗಳು","Key Elements of ICDS Work"],"4805":["ಅಂಗನವಾಡಿ ಕೆಲಸದ ಯೋಜನೆ","Planning Anganwadi Work"],"4806":["ಉಪಕರಣ, ಆಹಾರ, ಔಷಧ ಮತ್ತು ದಾಸ್ತಾನು","Equipment, Food, Medicine and Stores"],"4807":["ವಹಿಗಳು, ವರದಿಗಳು ಮತ್ತು ಪೋಷಣ್ ಟ್ರ್ಯಾಕರ್","Registers, Reports and Poshan Tracker"],"4808":["ಸಭೆ, ಹಾಜರಾತಿ ಮತ್ತು ಸಿಬ್ಬಂದಿಯ ಸಮಸ್ಯೆಗಳು","Meetings, Attendance and Staff Problems"],"4809":["ಮೇಲ್ವಿಚಾರಣೆ: ವಿಧಾನ, ಭೇಟಿ ಮತ್ತು ಪರಿಶೀಲನಾ ಪಟ್ಟಿ","Supervision: Methods, Visits and Checklists"],"4810":["ಕೆಲಸದ ಜಾಗದಲ್ಲೇ ಮಾರ್ಗದರ್ಶನ","On-the-job Guidance"],"4811":["ತರಬೇತಿ ಕಾರ್ಯಕ್ರಮದ ಯೋಜನೆ ಮತ್ತು ನಿರ್ವಹಣೆ","Planning and Running a Training Programme"],"4812":["ಬೆಳವಣಿಗೆ ಮತ್ತು ವಿಕಾಸ: ತತ್ವಗಳು, ಜನನದ ಮೊದಲು","Growth, Development and Life before Birth"],"4813":["ಹುಟ್ಟಿನಿಂದ ಮೂರು ವರ್ಷ","Birth to Three Years"],"4814":["ಮೂರರಿಂದ ಆರು ವರ್ಷ ಮತ್ತು ಮೈಲಿಗಲ್ಲುಗಳು","Three to Six Years and Milestones"],"4815":["ಮಗುವಿನ ವಿಕಾಸದ ಸಿದ್ಧಾಂತಗಳು","Theories of Child Development"],"4816":["ಆರಂಭಿಕ ಬಾಲ್ಯದ ಆರೈಕೆ ಮತ್ತು ಶಿಕ್ಷಣ","Early Childhood Care and Education"],"4817":["ಆನಂದದ ಕಲಿಕೆ: ಆಟ, ಕಥೆ ಮತ್ತು ಸಾಮಗ್ರಿ","Joyful Learning: Play, Stories and Materials"],"4818":["ಪಾಲನೆ ಮತ್ತು ಒಳ್ಳೆಯ ಸಾಂಪ್ರದಾಯಿಕ ಆರೈಕೆ","Parenting and Good Traditional Care"],"4819":["ಪೋಷಕಾಂಶಗಳು ಮತ್ತು ಸಮತೋಲಿತ ಆಹಾರ","Nutrients and Balanced Diet"],"4820":["ಕೊರತೆಯ ಕಾಯಿಲೆಗಳು","Deficiency Diseases"],"4821":["ತಾಯಂದಿರ ಮತ್ತು ಹದಿಹರೆಯದ ಹುಡುಗಿಯರ ಆಹಾರ","Food for Mothers and Adolescent Girls"],"4822":["ಎದೆಹಾಲು ಮತ್ತು 6 ತಿಂಗಳ ನಂತರದ ಆಹಾರ","Breastfeeding and Complementary Feeding"],"4823":["ಪೂರಕ ಪೌಷ್ಟಿಕ ಆಹಾರ: ಪ್ರಮಾಣ, ಗುಣಮಟ್ಟ, ಸಂಗ್ರಹಣೆ","Supplementary Nutrition: Norms, Quality and Storage"],"4824":["ಬೆಳವಣಿಗೆಯ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ಅಪೌಷ್ಟಿಕತೆ","Growth Monitoring and Malnutrition"],"4825":["ಗರ್ಭಿಣಿ, ಹೆರಿಗೆ ಮತ್ತು ನವಜಾತ ಶಿಶುವಿನ ಆರೈಕೆ","Care in Pregnancy, Birth and the Newborn"],"4826":["ಲಸಿಕೆಗಳು","Immunisation"],"4827":["ಮಕ್ಕಳ ಸಾಮಾನ್ಯ ಕಾಯಿಲೆಗಳು","Childhood Illnesses"],"4828":["ಶಿಫಾರಸು ಸೇವೆಗಳು","Referral Services"],"4829":["ಅಂಗವೈಕಲ್ಯ: ತಡೆ ಮತ್ತು ಬೇಗ ಪತ್ತೆ","Disabilities: Prevention and Early Detection"],"4830":["ನೈರ್ಮಲ್ಯ, ಸುರಕ್ಷಿತ ನೀರು ಮತ್ತು ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ","Hygiene, Safe Water and First Aid"],"4831":["ಸಂವಹನ ಮತ್ತು ಆಪ್ತ ಸಮಾಲೋಚನೆ","Communication and Counselling"],"4832":["ವರ್ತನೆಯ ಬದಲಾವಣೆ, ಸಮುದಾಯ ಮತ್ತು Advocacy","Behaviour Change, Community Work and Advocacy"],"4833":["ಅಂಗನವಾಡಿಗಳ ಉಸ್ತುವಾರಿ ಮತ್ತು ಮೌಲ್ಯಮಾಪನ","Monitoring and Evaluating Anganwadis"],"4834":["ಅಂಕಿಅಂಶ ಓದುವುದು, ಕೊರತೆ ಮತ್ತು ವರದಿ","Reading Data, Shortfalls and Reports"],"4835":["ಇತರ ಇಲಾಖೆಗಳೊಂದಿಗೆ ಸಮನ್ವಯ","Working with Other Departments"],"4836":["ಮಕ್ಕಳ ಹಕ್ಕುಗಳು ಮತ್ತು ಕಾನೂನುಗಳು","Child Rights and Child Laws"],"4837":["ಮಹಿಳೆಯರ ಹಕ್ಕುಗಳು ಮತ್ತು ಕಾನೂನುಗಳು","Women's Rights and Laws"],"4838":["ಮಹಿಳೆಯರ ಮತ್ತು ಮಕ್ಕಳ ಯೋಜನೆಗಳು: ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ","Schemes for Women and Children"]}, SF = {};
  function seriesQs(ids) {                              // → { id: question } for the bf ids in the list
    var F = {}; ids.forEach(function (id) { var m = /^(bf|ie|ih|ga|gb|gk|gc|ge|ao|je|fa|fb|ws)(\d\d)-\d+$/.exec(id); if (m) F[m[1] + m[2]] = 1; });
    return Promise.all(Object.keys(F).map(function (n) {
      return SF[n] = SF[n] || window.D.json("/data/series/" + { ie: "kea-ieo/", ih: "kea-ieo-hard/", bf: "kea-beat-forester/", ga: "gpstr-1/", gb: "gpstr-2/", ao: "kea-aao/", je: "kea-je-civil/", ws: "kea-women-supervisor/", gk: "gpstr-kannada/", gc: "gpstr-cst/", ge: "gpstr-eng/", fa: "kea-fda-sda-1/", fb: "kea-fda-sda-2/" }[n.slice(0, 2)] + n.slice(2) + ".json").then(function (d) { if (window.DQ_EN) d.qs.forEach(window.DQ_EN); return d.qs; }).catch(function (e) { delete SF[n]; throw e; });
    })).then(function (L) { var m = {}; L.forEach(function (Q) { Q.forEach(function (q) { m[q.qid] = q; }); }); return m; });
  }

  /* "KAS Prelims 2023 (Paper I)" → "KAS Prelims" (same rule as the PYQ bank filters) */
  function examOf(p) { return String(p).replace(/\s*\(.*\)$/, "").replace(/\s*\d{4}(\s*\(.*)?$/, "").replace(/\s+\d{4}.*/, "").trim(); }

  /* bookmarked questions: daksha-bm { qid: { ch, at } } */
  function bm(q, ch) {
    var b = get("daksha-bm"), id = qid(q);
    if (b[id]) delete b[id]; else b[id] = { ch: q.ch || ch || 0, at: Date.now() };
    put("daksha-bm", b); return !!b[id];
  }
  function isBm(q) { return !!get("daksha-bm")[qid(q)]; }

  /* record one test's answers: qs[i] question, ans[i] chosen index or null, ch fallback chapter, spent[i] seconds */
  function recordTest(qs, ans, spent, ch) {
    var log = get("daksha-qlog"), srs = get("daksha-srs"), t = today(), now = Date.now();
    qs.forEach(function (q, i) {
      var id = qid(q), a = ans[i], c = q.ch || ch || 0, L = log[id] || (log[id] = { ch: c, c: 0, w: 0, s: 0, t: 0 });
      L.ch = c; L.at = now; L.t = Math.round((L.t || 0) + (spent && spent[i] || 0));
      L.p = q.pyq ? examOf(q.pyq) : "";          // source: exam name for PYQs, "" = Daksha book question (absent on pre-2026-12 entries)
      if (a == null) { L.s++; return; }
      var S = srs[id];
      if (ok(q, a)) {
        L.c++;
        if (S && !S.done && S.due <= t) {           // a revision that was due (or overdue) and is now right → next stage
          S.ok = (S.ok || 0) + 1;
          if (S.st >= 6) { S.done = now; } else { S.st++; S.due = addDays(S.base, DAYS[S.st]); }
        }
      } else {
        L.w++;
        if (!S) srs[id] = { ch: c, st: 1, base: t, due: addDays(t, DAYS[1]), first: now, miss: 1, ok: 0 };
        else { S.st = 1; S.base = t; S.due = addDays(t, DAYS[1]); S.miss = (S.miss || 0) + 1; delete S.done; }
      }
    });
    put("daksha-qlog", log); put("daksha-srs", srs);
  }

  function stats() {
    var log = get("daksha-qlog"), n = 0, c = 0, w = 0, s = 0, secs = 0, byCh = {};
    Object.keys(log).forEach(function (k) {
      var L = log[k]; c += L.c; w += L.w; s += L.s; secs += L.t || 0;
      var b = byCh[L.ch] || (byCh[L.ch] = { c: 0, w: 0, q: 0 }); b.c += L.c; b.w += L.w; b.q++;
    });
    n = c + w;
    var hist = get("daksha-hist").list || [];
    return { answered: n, right: c, wrong: w, skipped: s, acc: n ? Math.round(100 * c / n) : null, unique: Object.keys(log).length,
      avgSecs: n ? Math.round(secs / (n + s)) : null, tests: hist.length, byCh: byCh };
  }
  function revision() {
    var srs = get("daksha-srs"), t = today(), due = [], overdue = [], later = [], done = [];
    Object.keys(srs).forEach(function (id) {
      var S = srs[id]; S.id = id;
      if (S.done) done.push(S); else if (S.due < t) overdue.push(S); else if (S.due === t) due.push(S); else later.push(S);
    });
    later.sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    done.sort(function (a, b) { return b.done - a.done; });
    return { today: t, due: due, overdue: overdue, later: later, mastered: done, all: Object.keys(srs).length };
  }
  function recent(item) {
    var r = get("daksha-recent", []);
    if (!Array.isArray(r)) r = [];
    if (item) {
      r = r.filter(function (x) { return !(x.k === item.k && x.id === item.id); });
      item.at = Date.now(); r.unshift(item); put("daksha-recent", r.slice(0, 20));
    }
    return r;
  }
  var KEYS = ["daksha-read", "daksha-last", "daksha-best", "daksha-rev", "daksha-hist", "daksha-daily", "daksha-qotd",
    "daksha-qlog", "daksha-srs", "daksha-recent", "daksha-prefs", "daksha-pref", "daksha-bm", "daksha-pdfpos", "daksha-pdfbm", "daksha-mind", "daksha-series", "daksha-game", "daksha-plan"];

  /* optional account / sync / alerts code (assets/js/account.js): loaded on every page only for signed-in students, else on demand */
  var VER = ((document.currentScript && document.currentScript.src) || "").split("?v=")[1] || "", acctP = null;
  function acct() {
    if (window.ACCT) return Promise.resolve(window.ACCT);
    if (!acctP) acctP = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "/assets/js/account.js" + (VER ? "?v=" + VER : ""); s.async = true;
      s.onload = function () { ok(window.ACCT); }; s.onerror = function () { acctP = null; no(); }; document.head.appendChild(s);
    });
    return acctP;
  }
  try { if (localStorage.getItem("daksha-acct")) acct().catch(function () {}); } catch (e) {}

  window.LEARN = { seriesNames: SN, seriesQs: seriesQs, acct: acct, qid: qid, ok: ok, rich: rich, para: para, flat: flat, paper: paper, other: other, passage: passage, recordTest: recordTest, examOf: examOf, bm: bm, isBm: isBm, stats: stats, revision: revision, recent: recent, today: today, addDays: addDays,
    get: get, put: put, DAYS: DAYS, KEYS: KEYS,
    prefs: function (p) { var o = get("daksha-prefs"); if (p) { Object.keys(p).forEach(function (k) { o[k] = p[k]; }); put("daksha-prefs", o); } return o; },
    inprog: function (v) { if (v === null) { try { localStorage.removeItem("daksha-inprog"); } catch (e) {} return null; } if (v) put("daksha-inprog", v); return get("daksha-inprog", null); } };
})();
