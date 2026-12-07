/* Mind Gym · Memory Match (/mind/).
   Flip two cards; a pair is a fact and its match (river ↔ dam, ruler ↔ dynasty, article ↔ subject…).
   Every round takes 6 random pairs from one deck (or from all decks for "Mixed").
   Device data: daksha-mind = { d: { deckId: { b: best moves, t: best seconds, w: wins } }, w: total wins }  (synced via LEARN.KEYS) */
(function () {
  var D = window.D, esc = D.esc, APP = D.APP;
  function L(kn, en) { return APP ? en : kn; }           // app interface is English-only; the website is Kannada

  /* decks: [id, Kannada name, English name, side-A tag, side-B tag, pairs] — facts checked against the Daksha books / standard texts */
  var DECKS = [
    ["dams", "ನದಿ – ಅಣೆಕಟ್ಟು", "River – dam", "ನದಿ", "ಅಣೆಕಟ್ಟು", [
      ["ಕಾವೇರಿ", "ಕೃಷ್ಣರಾಜಸಾಗರ (KRS)"], ["ಕೃಷ್ಣಾ", "ಆಲಮಟ್ಟಿ"], ["ಶರಾವತಿ", "ಲಿಂಗನಮಕ್ಕಿ"], ["ಕಾಳಿ", "ಸೂಪಾ"],
      ["ಘಟಪ್ರಭಾ", "ಹಿಡಕಲ್"], ["ಮಲಪ್ರಭಾ", "ನವಿಲುತೀರ್ಥ"], ["ಭದ್ರಾ", "ಲಕ್ಕವಳ್ಳಿ"], ["ಕಬಿನಿ", "ಬೀಚನಹಳ್ಳಿ"],
      ["ಹೇಮಾವತಿ", "ಗೊರೂರು"], ["ತುಂಗಾ", "ಗಾಜನೂರು"]]],
    ["rulers", "ಅರಸರು – ರಾಜವಂಶ", "Ruler – dynasty", "ಅರಸ", "ರಾಜವಂಶ", [
      ["ಮಯೂರ ಶರ್ಮ", "ಕದಂಬರು"], ["ದುರ್ವಿನೀತ", "ತಲಕಾಡಿನ ಗಂಗರು"], ["ಇಮ್ಮಡಿ ಪುಲಕೇಶಿ", "ಬಾದಾಮಿ ಚಾಲುಕ್ಯರು"],
      ["ಅಮೋಘವರ್ಷ ನೃಪತುಂಗ", "ರಾಷ್ಟ್ರಕೂಟರು"], ["ಆರನೇ ವಿಕ್ರಮಾದಿತ್ಯ", "ಕಲ್ಯಾಣಿ ಚಾಲುಕ್ಯರು"], ["ವಿಷ್ಣುವರ್ಧನ", "ಹೊಯ್ಸಳರು"],
      ["ಕೃಷ್ಣದೇವರಾಯ", "ವಿಜಯನಗರ (ತುಳುವ)"], ["ಎರಡನೇ ಇಬ್ರಾಹಿಂ ಆದಿಲ್ ಶಾ", "ಆದಿಲ್ ಶಾಹಿ (ವಿಜಯಪುರ)"], ["ಶಿವಪ್ಪ ನಾಯಕ", "ಕೆಳದಿ ನಾಯಕರು"],
      ["ಕೆಂಪೇಗೌಡ", "ಯಲಹಂಕ ನಾಡಪ್ರಭುಗಳು"], ["ಮದಕರಿ ನಾಯಕ", "ಚಿತ್ರದುರ್ಗದ ನಾಯಕರು"], ["ಚಿಕ್ಕದೇವರಾಜ", "ಮೈಸೂರು ಒಡೆಯರು"], ["ರಾಣಿ ಚೆನ್ನಮ್ಮ", "ಕಿತ್ತೂರು ಸಂಸ್ಥಾನ"]]],
    ["writers", "ಕವಿ – ಕೃತಿ", "Writer – work", "ಕವಿ", "ಕೃತಿ", [
      ["ಶ್ರೀವಿಜಯ", "ಕವಿರಾಜಮಾರ್ಗ"], ["ಪಂಪ", "ವಿಕ್ರಮಾರ್ಜುನ ವಿಜಯ"], ["ಪೊನ್ನ", "ಶಾಂತಿಪುರಾಣ"], ["ರನ್ನ", "ಗದಾಯುದ್ಧ"],
      ["ಹರಿಹರ", "ಗಿರಿಜಾ ಕಲ್ಯಾಣ"], ["ರಾಘವಾಂಕ", "ಹರಿಶ್ಚಂದ್ರ ಕಾವ್ಯ"], ["ಕುಮಾರವ್ಯಾಸ", "ಕರ್ಣಾಟ ಭಾರತ ಕಥಾಮಂಜರಿ"],
      ["ಕುವೆಂಪು", "ಶ್ರೀ ರಾಮಾಯಣ ದರ್ಶನಂ"], ["ದ.ರಾ. ಬೇಂದ್ರೆ", "ನಾಕುತಂತಿ"], ["ಶಿವರಾಮ ಕಾರಂತ", "ಮೂಕಜ್ಜಿಯ ಕನಸುಗಳು"],
      ["ಮಾಸ್ತಿ", "ಚಿಕವೀರ ರಾಜೇಂದ್ರ"], ["ವಿ.ಕೃ. ಗೋಕಾಕ", "ಭಾರತ ಸಿಂಧುರಶ್ಮಿ"], ["ಯು.ಆರ್. ಅನಂತಮೂರ್ತಿ", "ಸಂಸ್ಕಾರ"],
      ["ಗಿರೀಶ ಕಾರ್ನಾಡ", "ತುಘಲಕ್"], ["ಚಂದ್ರಶೇಖರ ಕಂಬಾರ", "ಜೋಕುಮಾರಸ್ವಾಮಿ"], ["ಎಸ್.ಎಲ್. ಭೈರಪ್ಪ", "ಪರ್ವ"]]],
    ["articles", "ಸಂವಿಧಾನದ ವಿಧಿ – ವಿಷಯ", "Article – subject", "ವಿಧಿ", "ವಿಷಯ", [
      ["ವಿಧಿ 14", "ಕಾನೂನಿನ ಮುಂದೆ ಸಮಾನತೆ"], ["ವಿಧಿ 17", "ಅಸ್ಪೃಶ್ಯತೆ ನಿರ್ಮೂಲನೆ"], ["ವಿಧಿ 21", "ಜೀವ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಾತಂತ್ರ್ಯ"],
      ["ವಿಧಿ 21A", "ಶಿಕ್ಷಣದ ಹಕ್ಕು"], ["ವಿಧಿ 32", "ಸಾಂವಿಧಾನಿಕ ಪರಿಹಾರಗಳ ಹಕ್ಕು"], ["ವಿಧಿ 40", "ಗ್ರಾಮ ಪಂಚಾಯಿತಿಗಳ ಸಂಘಟನೆ"],
      ["ವಿಧಿ 44", "ಏಕರೂಪ ನಾಗರಿಕ ಸಂಹಿತೆ"], ["ವಿಧಿ 51A", "ಮೂಲಭೂತ ಕರ್ತವ್ಯಗಳು"], ["ವಿಧಿ 72", "ರಾಷ್ಟ್ರಪತಿಯ ಕ್ಷಮಾದಾನ ಅಧಿಕಾರ"],
      ["ವಿಧಿ 110", "ಹಣಕಾಸು ಮಸೂದೆಯ ವ್ಯಾಖ್ಯೆ"], ["ವಿಧಿ 280", "ಹಣಕಾಸು ಆಯೋಗ"], ["ವಿಧಿ 324", "ಚುನಾವಣಾ ಆಯೋಗ"],
      ["ವಿಧಿ 352", "ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿ"], ["ವಿಧಿ 356", "ರಾಜ್ಯಗಳಲ್ಲಿ ರಾಷ್ಟ್ರಪತಿ ಆಳ್ವಿಕೆ"], ["ವಿಧಿ 360", "ಹಣಕಾಸು ತುರ್ತು ಪರಿಸ್ಥಿತಿ"],
      ["ವಿಧಿ 368", "ಸಂವಿಧಾನ ತಿದ್ದುಪಡಿ"]]],
    ["parks", "ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನ – ರಾಜ್ಯ", "National park – state", "ಉದ್ಯಾನ", "ರಾಜ್ಯ", [
      ["ಕಾಜಿರಂಗ", "ಅಸ್ಸಾಂ"], ["ಜಿಮ್ ಕಾರ್ಬೆಟ್", "ಉತ್ತರಾಖಂಡ"], ["ಗಿರ್", "ಗುಜರಾತ್"], ["ಸುಂದರಬನ", "ಪಶ್ಚಿಮ ಬಂಗಾಳ"],
      ["ಕಾನ್ಹಾ", "ಮಧ್ಯಪ್ರದೇಶ"], ["ರಣಥಂಬೋರ್", "ರಾಜಸ್ಥಾನ"], ["ಸೈಲೆಂಟ್ ವ್ಯಾಲಿ", "ಕೇರಳ"], ["ಕೇಯ್ಬುಲ್ ಲಾಮ್ಜಾವೊ", "ಮಣಿಪುರ"],
      ["ಹೆಮಿಸ್", "ಲಡಾಖ್"], ["ಸಿಮ್ಲಿಪಾಲ್", "ಒಡಿಶಾ"], ["ಡಚಿಗಾಮ್", "ಜಮ್ಮು ಮತ್ತು ಕಾಶ್ಮೀರ"], ["ನಾಮ್‌ದಾಫಾ", "ಅರುಣಾಚಲ ಪ್ರದೇಶ"],
      ["ಬಂಡೀಪುರ", "ಕರ್ನಾಟಕ"]]],
    ["places", "ಕರ್ನಾಟಕದ ಸ್ಥಳ – ವಿಶೇಷತೆ", "Karnataka place – known for", "ಸ್ಥಳ", "ವಿಶೇಷತೆ", [
      ["ಜೋಗ", "ಶರಾವತಿ ನದಿಯ ಜಲಪಾತ"], ["ಶಿವನಸಮುದ್ರ", "ಜಲವಿದ್ಯುತ್ ಕೇಂದ್ರ (1902)"], ["ಕೈಗಾ", "ಅಣು ವಿದ್ಯುತ್ ಸ್ಥಾವರ"],
      ["ರಾಯಚೂರು", "ಉಷ್ಣ ವಿದ್ಯುತ್ ಸ್ಥಾವರ"], ["ಕೋಲಾರ (KGF)", "ಚಿನ್ನದ ಗಣಿಗಳು"], ["ಕುದುರೆಮುಖ", "ಕಬ್ಬಿಣದ ಅದಿರು"],
      ["ಭದ್ರಾವತಿ", "ಕಬ್ಬಿಣ ಮತ್ತು ಉಕ್ಕು ಕಾರ್ಖಾನೆ"], ["ಶ್ರವಣಬೆಳಗೊಳ", "ಗೊಮ್ಮಟೇಶ್ವರ ಏಕಶಿಲಾ ಮೂರ್ತಿ"], ["ಐಹೊಳೆ", "ದುರ್ಗಾ ದೇವಾಲಯ"],
      ["ಬೇಲೂರು", "ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ"], ["ವಿಜಯಪುರ", "ಗೋಲ ಗುಂಬಜ್"]]],
    ["nutrition", "ಪೋಷಕಾಂಶ – ಕೊರತೆಯ ರೋಗ", "Nutrient – deficiency", "ಪೋಷಕಾಂಶ", "ಕೊರತೆಯ ರೋಗ", [
      ["ವಿಟಮಿನ್ A", "ಇರುಳುಗುರುಡು"], ["ವಿಟಮಿನ್ B1", "ಬೆರಿಬೆರಿ"], ["ವಿಟಮಿನ್ B3", "ಪೆಲಾಗ್ರ"], ["ವಿಟಮಿನ್ B12", "ಪರ್ನಿಶಿಯಸ್ ರಕ್ತಹೀನತೆ"],
      ["ವಿಟಮಿನ್ C", "ಸ್ಕರ್ವಿ"], ["ವಿಟಮಿನ್ D", "ರಿಕೆಟ್ಸ್"], ["ವಿಟಮಿನ್ K", "ರಕ್ತ ಹೆಪ್ಪುಗಟ್ಟದಿರುವುದು"], ["ಅಯೋಡಿನ್", "ಗಳಗಂಡ (ಗಾಯಿಟರ್)"],
      ["ಪ್ರೋಟೀನ್", "ಕ್ವಾಶಿಯೋರ್ಕರ್"]]],
    ["instruments", "ಉಪಕರಣ – ಅಳೆಯುವುದು", "Instrument – measures", "ಉಪಕರಣ", "ಅಳೆಯುವುದು", [
      ["ಬ್ಯಾರೋಮೀಟರ್", "ವಾಯುಭಾರ"], ["ಹೈಗ್ರೋಮೀಟರ್", "ಆರ್ದ್ರತೆ"], ["ಸೀಸ್ಮೋಗ್ರಾಫ್", "ಭೂಕಂಪನ"], ["ಅನಿಮೋಮೀಟರ್", "ಗಾಳಿಯ ವೇಗ"],
      ["ಲ್ಯಾಕ್ಟೋಮೀಟರ್", "ಹಾಲಿನ ಶುದ್ಧತೆ"], ["ಓಡೋಮೀಟರ್", "ಕ್ರಮಿಸಿದ ದೂರ"], ["ಅಮ್ಮೀಟರ್", "ವಿದ್ಯುತ್ ಪ್ರವಾಹ"],
      ["ಪೈರೋಮೀಟರ್", "ಅತಿ ಹೆಚ್ಚಿನ ತಾಪ"], ["ಸ್ಪಿಗ್ಮೋಮ್ಯಾನೋಮೀಟರ್", "ರಕ್ತದೊತ್ತಡ"], ["ಮಳೆಮಾಪಕ", "ಮಳೆಯ ಪ್ರಮಾಣ"]]],
    ["committees", "ಸಮಿತಿ – ವಿಷಯ", "Committee – subject", "ಸಮಿತಿ", "ವಿಷಯ", [
      ["ಬಲವಂತರಾಯ್ ಮೆಹ್ತಾ (1957)", "ಮೂರು ಹಂತದ ಪಂಚಾಯತ್ ರಾಜ್"], ["ಅಶೋಕ್ ಮೆಹ್ತಾ (1977)", "ಎರಡು ಹಂತದ ಪಂಚಾಯತ್ ರಾಜ್"],
      ["ಜಿ.ವಿ.ಕೆ. ರಾವ್ (1985)", "ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಆಡಳಿತ ವ್ಯವಸ್ಥೆ"], ["ಎಲ್.ಎಂ. ಸಿಂಘ್ವಿ (1986)", "ಪಂಚಾಯತ್‌ಗಳಿಗೆ ಸಾಂವಿಧಾನಿಕ ಸ್ಥಾನ"],
      ["ಸರ್ಕಾರಿಯಾ ಆಯೋಗ", "ಕೇಂದ್ರ–ರಾಜ್ಯ ಸಂಬಂಧ"], ["ಮಂಡಲ್ ಆಯೋಗ", "ಹಿಂದುಳಿದ ವರ್ಗಗಳ ಮೀಸಲಾತಿ"], ["ಕೊಠಾರಿ ಆಯೋಗ", "ಶಿಕ್ಷಣ"],
      ["ನರಸಿಂಹಂ ಸಮಿತಿ", "ಬ್ಯಾಂಕಿಂಗ್ ಸುಧಾರಣೆ"], ["ನಂಜುಂಡಪ್ಪ ಸಮಿತಿ", "ಕರ್ನಾಟಕದ ಪ್ರಾದೇಶಿಕ ಅಸಮತೋಲನ"],
      ["ಸರೋಜಿನಿ ಮಹಿಷಿ ವರದಿ", "ಕನ್ನಡಿಗರಿಗೆ ಉದ್ಯೋಗ"]]]
  ];
  var N = 6;                                            // pairs per round → 12 cards
  var KEY = "daksha-mind";

  var root = document.getElementById("mm"), deck = "mix", cards = [], open = [], lock = false, moves = 0, found = 0, t0 = 0, tick = null, round = [];

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function deckOf(id) { return DECKS.find(function (d) { return d[0] === id; }); }
  function name(d) { return d ? L(d[1], d[2]) : L("ಮಿಶ್ರ", "Mixed"); }
  function mmss(s) { return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function store() { var o = D.get(KEY); o.d = o.d || {}; o.w = o.w || 0; return o; }

  /* pick 6 pairs: from one deck, or 1–2 from each deck for Mixed (never two pairs with the same text) */
  function pick() {
    var pool = [];
    if (deck === "mix") shuffle(DECKS.slice()).forEach(function (d) { shuffle(d[5].slice()).slice(0, 1).forEach(function (p) { pool.push({ p: p, d: d }); }); });
    else { var d = deckOf(deck); shuffle(d[5].slice()).forEach(function (p) { pool.push({ p: p, d: d }); }); }
    return pool.slice(0, N);
  }

  function chips() {
    var b = store();
    return '<div class="chips mm-decks" role="group" aria-label="' + esc(L("ವಿಷಯ ಆಯ್ಕೆ", "Choose a topic")) + '">' +
      [["mix"]].concat(DECKS).map(function (d) {
        var id = d[0], best = b.d[id];
        return '<button type="button" class="chip' + (id === deck ? " on" : "") + '" data-deck="' + id + '" aria-pressed="' + (id === deck) + '">' +
          esc(id === "mix" ? L("ಮಿಶ್ರ", "Mixed") : L(d[1], d[2])) + (best ? ' <small>★' + stars(best.b) + "</small>" : "") + "</button>";
      }).join("") + "</div>";
  }
  function stars(m) { return m <= 9 ? 3 : m <= 13 ? 2 : 1; }

  function start() {
    round = pick(); moves = 0; found = 0; open = []; lock = false; clearInterval(tick); t0 = 0;
    cards = [];
    round.forEach(function (r, i) { cards.push({ i: i, s: "a", tx: r.p[0], tag: r.d[3] }); cards.push({ i: i, s: "b", tx: r.p[1], tag: r.d[4] }); });
    shuffle(cards);
    root.innerHTML = chips() +
      '<div class="mm-bar"><span><b id="mm-mv">0</b> ' + esc(L("ಚಲನೆ", "moves")) + '</span><span><b id="mm-pf">0</b>/' + N + " " + esc(L("ಜೋಡಿ", "pairs")) +
      '</span><span>⏱ <b id="mm-tm">0:00</b></span><button type="button" class="btn btn-line btn-sm" id="mm-new">' + esc(L("ಹೊಸ ಆಟ", "New game")) + "</button></div>" +
      '<div class="mm-grid" id="mm-grid">' + cards.map(function (c, k) {
        return '<button type="button" class="mm-c" data-k="' + k + '" aria-label="' + esc(L("ಕಾರ್ಡ್ ", "Card ") + (k + 1)) + '"><span class="mm-in">' +
          '<span class="mm-b" aria-hidden="true"><img src="/assets/img/app/icon-192.png" alt="" width="34" height="34"></span>' +
          '<span class="mm-f ' + c.s + '"><i>' + esc(c.tag) + "</i><b>" + esc(c.tx) + "</b></span></span></button>";
      }).join("") + "</div>" +
      '<p class="mm-hint">' + esc(L("ಎರಡು ಕಾರ್ಡ್ ತಿರುಗಿಸಿ. ಹೊಂದುವ ಜೋಡಿ ಸಿಕ್ಕರೆ ಅವು ತೆರೆದೇ ಇರುತ್ತವೆ. ಕಡಿಮೆ ಚಲನೆಯಲ್ಲಿ ಎಲ್ಲಾ 6 ಜೋಡಿ ಹುಡುಕಿ!",
        "Flip two cards. A matching pair stays open. Find all 6 pairs in as few moves as you can!")) + "</p>";
  }

  function flip(k) {
    var c = cards[k], el = root.querySelector('.mm-c[data-k="' + k + '"]');
    if (lock || !c || c.done || open.indexOf(k) >= 0) return;
    if (!t0) { t0 = Date.now(); tick = setInterval(function () { var e = document.getElementById("mm-tm"); if (e) e.textContent = mmss(Math.floor((Date.now() - t0) / 1000)); }, 500); }
    el.classList.add("up"); el.setAttribute("aria-label", c.tag + ": " + c.tx);
    open.push(k);
    if (open.length < 2) return;
    moves++; document.getElementById("mm-mv").textContent = moves;
    var a = cards[open[0]], b = cards[open[1]], ea = root.querySelector('.mm-c[data-k="' + open[0] + '"]');
    if (a.i === b.i) {
      a.done = b.done = true; found++; open = [];
      [ea, el].forEach(function (x) { x.classList.add("ok"); x.disabled = true; });
      document.getElementById("mm-pf").textContent = found;
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
      if (found === N) setTimeout(win, 650);
    } else {
      lock = true; [ea, el].forEach(function (x) { x.classList.add("no"); });
      setTimeout(function () {
        [ea, el].forEach(function (x) { x.classList.remove("up", "no"); x.setAttribute("aria-label", L("ಕಾರ್ಡ್ ", "Card ") + (+x.dataset.k + 1)); });
        open = []; lock = false;
      }, 950);
    }
  }

  function win() {
    clearInterval(tick);
    var secs = Math.max(1, Math.round((Date.now() - t0) / 1000)), st = stars(moves), o = store(), prev = o.d[deck], rec = !prev || moves < prev.b || (moves === prev.b && secs < prev.t);
    o.d[deck] = { b: prev ? Math.min(prev.b, moves) : moves, t: prev ? (rec ? secs : prev.t) : secs, w: ((prev && prev.w) || 0) + 1 }; o.w++;
    D.put(KEY, o);
    try { if (window.ACCT && ACCT.sync) ACCT.sync(); } catch (e) {}
    D.track("mind-win", "Mind Gym · Memory Match");
    var url = location.origin + "/mind/";
    var txt = "🧠 " + L("ದಕ್ಷ ಮೈಂಡ್ ಜಿಮ್ · ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Daksha Mind Gym · Memory Match") + " (" + name(deckOf(deck)) + "): " + moves + " " + L("ಚಲನೆ", "moves") + ", " + mmss(secs) + " " + "★".repeat(st) +
      "\n" + L("ನೀವು ನನ್ನನ್ನು ಸೋಲಿಸಬಲ್ಲಿರಾ?", "Can you beat me?");
    root.innerHTML = chips() + '<div class="mm-win acard"><div class="mm-stars" aria-label="' + st + ' stars">' + "★★★".split("").map(function (s, i) { return "<span" + (i < st ? ' class="on"' : "") + ">★</span>"; }).join("") + "</div>" +
      "<h2>" + esc(L("ಅಭಿನಂದನೆಗಳು!", "Well done!")) + "</h2><p><b>" + moves + "</b> " + esc(L("ಚಲನೆ", "moves")) + " · <b>" + mmss(secs) + "</b>" +
      (rec ? ' · <span class="mm-rec">' + esc(L("ಹೊಸ ದಾಖಲೆ!", "New best!")) + "</span>" : " · " + esc(L("ಉತ್ತಮ", "Best")) + ": " + prev.b + " " + esc(L("ಚಲನೆ", "moves"))) + "</p>" +
      '<h3>' + esc(L("ಈ ಆಟದಲ್ಲಿ ನೆನಪಿಟ್ಟ ಜೋಡಿಗಳು", "Pairs you just matched")) + '</h3><ul class="mm-learn">' + round.map(function (r) {
        return "<li><b>" + esc(r.p[0]) + "</b><span>→</span>" + esc(r.p[1]) + (deck === "mix" ? " <small>" + esc(L(r.d[1], r.d[2])) + "</small>" : "") + "</li>";
      }).join("") + "</ul>" +
      '<div class="mm-act"><button type="button" class="btn btn-gold" id="mm-again">' + esc(L("ಮತ್ತೆ ಆಡಿ", "Play again")) + '</button>' +
      '<button type="button" class="btn btn-line" id="mm-next">' + esc(L("ಮುಂದಿನ ವಿಷಯ", "Next topic")) + " →</button></div>" +
      D.shareRow(L("ಸ್ನೇಹಿತರಿಗೆ ಸವಾಲು ಹಾಕಿ:", "Challenge a friend:"), txt, url) + "</div>";
    root.scrollIntoView({ block: "start" });
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.dataset.deck) { deck = t.dataset.deck; start(); return; }
    if (t.id === "mm-new" || t.id === "mm-again") { start(); return; }
    if (t.id === "mm-next") { var ids = ["mix"].concat(DECKS.map(function (d) { return d[0]; })); deck = ids[(ids.indexOf(deck) + 1) % ids.length]; start(); return; }
    if (t.classList.contains("mm-c")) flip(+t.dataset.k);
  });
  var h = location.hash.replace("#", ""); if (deckOf(h)) deck = h;
  start();
})();
