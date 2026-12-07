/* Mind Gym · Chronology Sort (/mind/#order).
   Tap 5 events from the earliest to the latest, then check: every event shows its year and whether it was in the right place.
   Device data: daksha-mind.o = { deckId: { b: best score out of 5, w: perfect rounds, n: rounds } }  (same synced key as Memory Match) */
(function () {
  var D = window.D, esc = D.esc, APP = D.APP;
  function L(kn, en) { return APP ? en : kn; }

  /* [id, Kannada name, English name, [ [event, year shown, sort value] ] ] — years checked against standard texts / the Daksha books */
  var DECKS = [
    ["karnataka", "ಕರ್ನಾಟಕ ಇತಿಹಾಸ", "Karnataka history", [
      ["ಮಯೂರ ಶರ್ಮನಿಂದ ಕದಂಬ ರಾಜ್ಯ ಸ್ಥಾಪನೆ", "ಸು. ಕ್ರಿ.ಶ. 345", 345], ["ಹಲ್ಮಿಡಿ ಶಾಸನ (ಮೊದಲ ಕನ್ನಡ ಶಾಸನ)", "ಸು. ಕ್ರಿ.ಶ. 450", 450],
      ["ರವಿಕೀರ್ತಿಯ ಐಹೊಳೆ ಶಾಸನ", "ಕ್ರಿ.ಶ. 634", 634], ["ಕವಿರಾಜಮಾರ್ಗ ರಚನೆ", "ಸು. ಕ್ರಿ.ಶ. 850", 850],
      ["ಪಂಪನ ವಿಕ್ರಮಾರ್ಜುನ ವಿಜಯ", "ಕ್ರಿ.ಶ. 941", 941], ["ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ", "ಕ್ರಿ.ಶ. 1117", 1117],
      ["ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ ಸ್ಥಾಪನೆ", "1336", 1336], ["ತಾಳಿಕೋಟೆ (ರಕ್ಕಸ–ತಂಗಡಿ) ಕದನ", "1565", 1565],
      ["ಗೋಲ ಗುಂಬಜ್ ನಿರ್ಮಾಣ ಪೂರ್ಣ", "1656", 1656], ["ಶ್ರೀರಂಗಪಟ್ಟಣ ಪತನ, ಟಿಪ್ಪು ಸುಲ್ತಾನ್ ಮರಣ", "1799", 1799],
      ["ಕಿತ್ತೂರು ರಾಣಿ ಚೆನ್ನಮ್ಮನ ಹೋರಾಟ", "1824", 1824], ["ಮೈಸೂರು ಮರುಹಸ್ತಾಂತರ (Rendition)", "1881", 1881],
      ["ವಿಶಾಲ ಮೈಸೂರು ರಾಜ್ಯ ರಚನೆ (ಏಕೀಕರಣ)", "1956", 1956], ["ಮೈಸೂರು ರಾಜ್ಯಕ್ಕೆ ‘ಕರ್ನಾಟಕ’ ಎಂದು ಮರುನಾಮಕರಣ", "1973", 1973]]],
    ["freedom", "ಸ್ವಾತಂತ್ರ್ಯ ಹೋರಾಟ", "Freedom struggle", [
      ["1857ರ ದಂಗೆ (ಮೊದಲ ಸ್ವಾತಂತ್ರ್ಯ ಸಂಗ್ರಾಮ)", "1857", 1857], ["ಭಾರತೀಯ ರಾಷ್ಟ್ರೀಯ ಕಾಂಗ್ರೆಸ್ ಸ್ಥಾಪನೆ", "1885", 1885],
      ["ಬಂಗಾಳ ವಿಭಜನೆ", "1905", 1905], ["ಮುಸ್ಲಿಂ ಲೀಗ್ ಸ್ಥಾಪನೆ", "1906", 1906], ["ಜಲಿಯನ್‌ವಾಲಾ ಬಾಗ್ ಹತ್ಯಾಕಾಂಡ", "1919", 1919],
      ["ಅಸಹಕಾರ ಚಳವಳಿ ಆರಂಭ", "1920", 1920], ["ಚೌರಿ ಚೌರಾ ಘಟನೆ", "1922", 1922], ["ಬೆಳಗಾವಿ ಕಾಂಗ್ರೆಸ್ ಅಧಿವೇಶನ (ಗಾಂಧೀಜಿ ಅಧ್ಯಕ್ಷತೆ)", "1924", 1924],
      ["ಸೈಮನ್ ಆಯೋಗ ಭಾರತಕ್ಕೆ ಆಗಮನ", "1928", 1928], ["ದಂಡಿ ಉಪ್ಪಿನ ಸತ್ಯಾಗ್ರಹ", "1930", 1930], ["ಪೂನಾ ಒಪ್ಪಂದ", "1932", 1932],
      ["ಶಿವಪುರ ಧ್ವಜ ಸತ್ಯಾಗ್ರಹ", "1938", 1938], ["ಭಾರತ ಬಿಟ್ಟು ತೊಲಗಿ ಚಳವಳಿ", "1942", 1942], ["ಕ್ಯಾಬಿನೆಟ್ ಮಿಷನ್", "1946", 1946],
      ["ಭಾರತಕ್ಕೆ ಸ್ವಾತಂತ್ರ್ಯ", "1947", 1947]]],
    ["polity", "ಸಂವಿಧಾನ ಮತ್ತು ರಾಜಕೀಯ", "Constitution & polity", [
      ["ಸಂವಿಧಾನ ಸಭೆಯ ಮೊದಲ ಸಭೆ", "1946", 1946], ["ಸಂವಿಧಾನ ಜಾರಿ (ಗಣರಾಜ್ಯ)", "1950", 1950], ["ಮೊದಲ ಸಾರ್ವತ್ರಿಕ ಚುನಾವಣೆ ಆರಂಭ", "1951", 1951],
      ["ರಾಜ್ಯ ಪುನರ್ವಿಂಗಡಣಾ ಕಾಯ್ದೆ", "1956", 1956], ["ಕೇಶವಾನಂದ ಭಾರತಿ ತೀರ್ಪು (ಮೂಲ ರಚನೆ)", "1973", 1973],
      ["ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿ ಘೋಷಣೆ", "1975", 1975], ["42ನೇ ತಿದ್ದುಪಡಿ (ಮಿನಿ ಸಂವಿಧಾನ)", "1976", 1976],
      ["44ನೇ ತಿದ್ದುಪಡಿ (ಆಸ್ತಿ ಹಕ್ಕು ಮೂಲಭೂತ ಹಕ್ಕಲ್ಲ)", "1978", 1978], ["52ನೇ ತಿದ್ದುಪಡಿ (ಪಕ್ಷಾಂತರ ನಿಷೇಧ)", "1985", 1985],
      ["61ನೇ ತಿದ್ದುಪಡಿ (ಮತದಾನ ವಯಸ್ಸು 18)", "1988", 1988], ["73ನೇ ತಿದ್ದುಪಡಿ ಕಾಯ್ದೆ (ಪಂಚಾಯತ್ ರಾಜ್)", "1992", 1992],
      ["ಕರ್ನಾಟಕ ಪಂಚಾಯತ್ ರಾಜ್ ಕಾಯ್ದೆ", "1993", 1993], ["86ನೇ ತಿದ್ದುಪಡಿ (ಶಿಕ್ಷಣದ ಹಕ್ಕು)", "2002", 2002],
      ["ಮಾಹಿತಿ ಹಕ್ಕು ಕಾಯ್ದೆ", "2005", 2005], ["GST ಜಾರಿ", "2017", 2017]]],
    ["economy", "ಆರ್ಥಿಕತೆ ಮತ್ತು ಯೋಜನೆ", "Economy & planning", [
      ["RBI ಸ್ಥಾಪನೆ", "1935", 1935], ["RBI ರಾಷ್ಟ್ರೀಕರಣ", "1949", 1949], ["ಯೋಜನಾ ಆಯೋಗ ರಚನೆ", "1950", 1950],
      ["ಮೊದಲ ಪಂಚವಾರ್ಷಿಕ ಯೋಜನೆ ಆರಂಭ", "1951", 1951], ["ಸ್ಟೇಟ್ ಬ್ಯಾಂಕ್ ಆಫ್ ಇಂಡಿಯಾ ರಚನೆ", "1955", 1955],
      ["14 ಬ್ಯಾಂಕುಗಳ ರಾಷ್ಟ್ರೀಕರಣ", "1969", 1969], ["6 ಬ್ಯಾಂಕುಗಳ ರಾಷ್ಟ್ರೀಕರಣ", "1980", 1980], ["ನಬಾರ್ಡ್ ಸ್ಥಾಪನೆ", "1982", 1982],
      ["ಹೊಸ ಆರ್ಥಿಕ ನೀತಿ (LPG ಸುಧಾರಣೆ)", "1991", 1991], ["ಉದ್ಯೋಗ ಖಾತರಿ ಕಾಯ್ದೆ (MGNREGA)", "2005", 2005],
      ["ನೀತಿ ಆಯೋಗ ರಚನೆ", "2015", 2015], ["₹500, ₹1000 ನೋಟು ಅಮಾನ್ಯೀಕರಣ", "2016", 2016]]],
    ["science", "ವಿಜ್ಞಾನ ಮತ್ತು ಬಾಹ್ಯಾಕಾಶ", "Science & space", [
      ["ಸಿ.ವಿ. ರಾಮನ್‌ಗೆ ನೊಬೆಲ್ ಪ್ರಶಸ್ತಿ", "1930", 1930], ["ISRO ಸ್ಥಾಪನೆ", "1969", 1969], ["ಪೋಖರಣ್-I ಅಣು ಪರೀಕ್ಷೆ", "1974", 1974],
      ["ಆರ್ಯಭಟ ಉಪಗ್ರಹ ಉಡಾವಣೆ", "1975", 1975], ["ರಾಕೇಶ್ ಶರ್ಮಾ ಬಾಹ್ಯಾಕಾಶ ಯಾನ", "1984", 1984], ["ಪೋಖರಣ್-II ಅಣು ಪರೀಕ್ಷೆ", "1998", 1998],
      ["ಚಂದ್ರಯಾನ-1 ಉಡಾವಣೆ", "2008", 2008], ["ಮಂಗಳಯಾನ (MOM) ಉಡಾವಣೆ", "2013", 2013], ["ಚಂದ್ರಯಾನ-3 ಚಂದ್ರನ ದಕ್ಷಿಣ ಧ್ರುವದ ಬಳಿ ಇಳಿಕೆ", "2023", 2023]]]
  ];
  var N = 5, root = document.getElementById("mo"), deck = "mix", round = [], picked = [], checked = false;

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function deckOf(id) { return DECKS.find(function (d) { return d[0] === id; }); }
  function store() { var o = D.get("daksha-mind"); o.o = o.o || {}; return o; }

  /* 5 events with 5 different years (Mixed: from all decks) */
  function pick() {
    var pool = [];
    (deck === "mix" ? DECKS : [deckOf(deck)]).forEach(function (d) { d[3].forEach(function (e) { pool.push({ e: e, d: d }); }); });
    var out = [], yrs = {};
    shuffle(pool).forEach(function (x) { if (out.length < N && !yrs[x.e[2]]) { yrs[x.e[2]] = 1; out.push(x); } });
    return out;
  }
  function chips() {
    var b = store().o;
    return '<div class="chips mm-decks" role="group" aria-label="' + esc(L("ವಿಷಯ ಆಯ್ಕೆ", "Choose a topic")) + '">' +
      [["mix"]].concat(DECKS).map(function (d) {
        var id = d[0], best = b[id];
        return '<button type="button" class="chip' + (id === deck ? " on" : "") + '" data-odeck="' + id + '" aria-pressed="' + (id === deck) + '">' +
          esc(id === "mix" ? L("ಮಿಶ್ರ", "Mixed") : L(d[1], d[2])) + (best && best.b ? " <small>" + best.b + "/5</small>" : "") + "</button>";
      }).join("") + "</div>";
  }

  function start() { round = pick(); picked = []; checked = false; draw(); }
  function draw() {
    var left = round.map(function (x, i) { return i; }).filter(function (i) { return picked.indexOf(i) < 0; });
    var right = round.map(function (x, i) { return i; }).sort(function (a, b) { return round[a].e[2] - round[b].e[2]; });
    var res = checked ? result(right) : "";             // saves the score first, so the topic chip shows the new best
    var html = chips() + '<p class="mo-q">' + esc(L("ಈ ಘಟನೆಗಳನ್ನು ಹಳೆಯದರಿಂದ ಹೊಸದರ ಕ್ರಮದಲ್ಲಿ ತಟ್ಟಿ.", "Tap these events from the earliest to the latest.")) + "</p>";
    if (!checked) {
      html += '<div class="mo-pool">' + (left.length ? left.map(function (i) {
        return '<button type="button" class="mo-ev" data-i="' + i + '">' + esc(round[i].e[0]) + (deck === "mix" ? "<small>" + esc(L(round[i].d[1], round[i].d[2])) + "</small>" : "") + "</button>";
      }).join("") : '<p class="mo-done">' + esc(L("ಎಲ್ಲ ಘಟನೆಗಳನ್ನು ಜೋಡಿಸಿದ್ದೀರಿ. ಈಗ ಪರಿಶೀಲಿಸಿ.", "All events placed. Now check your order.")) + "</p>") + "</div>";
    }
    html += '<h3 class="mo-h">' + esc(L("ನಿಮ್ಮ ಕಾಲಾನುಕ್ರಮ", "Your timeline")) + ' <small>' + esc(L("ಹಳೆಯದು ↓ ಹೊಸದು", "earliest ↓ latest")) + "</small></h3><ol class=\"mo-line\">";
    for (var k = 0; k < N; k++) {
      var i = picked[k];
      if (i == null) { html += '<li class="mo-slot"><span>' + (k + 1) + "</span></li>"; continue; }
      var ok = checked && right[k] === i;
      html += '<li class="mo-it' + (checked ? (ok ? " ok" : " no") : "") + '"><span>' + (k + 1) + "</span><b>" + esc(round[i].e[0]) + "</b>" +
        (checked ? '<i class="mo-yr">' + esc(round[i].e[1]) + "</i>" : '<button type="button" class="mo-x" data-k="' + k + '" aria-label="' + esc(L("ತೆಗೆಯಿರಿ", "Remove")) + '">×</button>') + "</li>";
    }
    html += "</ol>";
    if (!checked) html += '<div class="mm-act"><button type="button" class="btn btn-gold" id="mo-check"' + (picked.length < N ? " disabled" : "") + ">" + esc(L("ಪರಿಶೀಲಿಸಿ", "Check order")) + "</button>" +
      '<button type="button" class="btn btn-line" id="mo-new">' + esc(L("ಹೊಸ ಘಟನೆಗಳು", "New events")) + "</button></div>";
    else html += res;
    root.innerHTML = html;
  }
  function result(right) {
    var score = 0; for (var k = 0; k < N; k++) if (picked[k] === right[k]) score++;
    var o = store(), prev = o.o[deck];
    o.o[deck] = { b: Math.max(score, prev ? prev.b : 0), w: ((prev && prev.w) || 0) + (score === N ? 1 : 0), n: ((prev && prev.n) || 0) + 1 };
    D.put("daksha-mind", o);
    try { if (window.ACCT && ACCT.sync) ACCT.sync(); } catch (e) {}
    D.track("mind-order", "Mind Gym · Chronology Sort");
    var txt = "🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್ · ಕಾಲಾನುಕ್ರಮ", "Daksha Mind Gym · Chronology Sort") + ": " + score + "/5 " + L("ಸರಿಯಾದ ಸ್ಥಾನದಲ್ಲಿ", "in the right place") + "\n" + L("ನೀವು 5/5 ಮಾಡಬಲ್ಲಿರಾ?", "Can you get 5/5?");
    var msg = score === N ? L("ಅದ್ಭುತ! ಪೂರ್ಣ ಸರಿಯಾದ ಕ್ರಮ.", "Perfect! Every event in place.") : score >= 3 ? L("ಚೆನ್ನಾಗಿದೆ! ಕೆಂಪು ಗುರುತಿನ ವರ್ಷಗಳನ್ನು ಗಮನಿಸಿ.", "Good! Note the years marked in red.") : L("ವರ್ಷಗಳನ್ನು ಓದಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "Read the years and try again.");
    return '<div class="mo-res acard"><b class="mo-sc">' + score + "/5</b><p>" + esc(msg) + "</p>" +
      (score < N ? '<p class="mo-fix">' + esc(L("ಸರಿಯಾದ ಕ್ರಮ:", "Correct order:")) + '</p><ol class="mo-key">' + right.map(function (i) { return "<li><i>" + esc(round[i].e[1]) + "</i>" + esc(round[i].e[0]) + "</li>"; }).join("") + "</ol>" : "") +
      '<div class="mm-act"><button type="button" class="btn btn-gold" id="mo-new">' + esc(L("ಮುಂದಿನ ಸುತ್ತು", "Next round")) + " →</button></div>" +
      D.shareRow(L("ಸ್ನೇಹಿತರಿಗೆ ಸವಾಲು ಹಾಕಿ:", "Challenge a friend:"), txt, location.origin + "/mind/#order") + "</div>";
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t || t.disabled) return;
    if (t.dataset.odeck) { deck = t.dataset.odeck; start(); return; }
    if (t.id === "mo-new") { start(); return; }
    if (t.id === "mo-check") { checked = true; draw(); return; }
    if (t.classList.contains("mo-ev")) { picked.push(+t.dataset.i); draw(); return; }
    if (t.classList.contains("mo-x")) { picked.splice(+t.dataset.k, 1); draw(); return; }
  });

  /* game switcher on /mind/: #match (default) · #order */
  function show() {
    var g = location.hash === "#order" ? "order" : "match";
    document.getElementById("mm").hidden = g !== "match"; root.hidden = g !== "order";
    document.querySelectorAll(".mg-tabs a").forEach(function (a) { var on = a.dataset.g === g; a.classList.toggle("on", on); a.setAttribute("aria-selected", on); });
    if (g === "order" && !round.length) start();
  }
  window.addEventListener("hashchange", show);
  show();
})();
