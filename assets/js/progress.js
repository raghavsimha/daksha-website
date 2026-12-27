/* Optional progress tracking — stored only on this device; backup code lets a learner move it to another device. */
(function () {
  var D = window.D, esc = D.esc, T = window.TESTS || [];
  var KEYS = (window.LEARN && window.LEARN.KEYS) || ["daksha-read", "daksha-last", "daksha-best", "daksha-rev", "daksha-hist", "daksha-daily", "daksha-qotd"];
  var app = document.getElementById("pr-app");
  function nm(t) { return (t.ch === 2799 ? "CDS / CSAT · " : t.ch > 2700 && t.ch < 2800 ? "CDS / CSAT " + (t.ch - 2700) + ". " : t.ch > 2200 && t.ch < 2300 ? "ಯೋಜನೆಗಳು · " + (t.ch - 2200) + ". " : t.ch > 2100 && t.ch < 2200 ? "ಆರ್ಥಿಕತೆ · " + (t.ch - 2100) + ". " : t.ch > 2000 && t.ch < 2100 ? "Static GK · " + (t.ch - 2000) + ". " : t.ch > 1900 && t.ch < 2000 ? "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ 2026 · " + (t.ch - 1900) + ". " : t.ch > 1800 && t.ch < 1900 ? "ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ " + "PCB".charAt(Math.floor((t.ch - 1800) / 30)) + (t.ch - 1800) % 30 + ". " : t.ch > 1700 && t.ch < 1800 ? "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ " + (t.ch - 1700) + ". " : t.ch > 1500 && t.ch < 3000 ? "ಸಾಮಾನ್ಯ ಜ್ಞಾನ " + (t.ch - 1500) + ". " : t.ch > 1400 ? "ರಾಜ್ಯವ್ಯವಸ್ಥೆ " + (t.ch - 1400) + ". " : t.ch > 1300 ? "ಕರ್ನಾಟಕ ಇತಿಹಾಸ " + (t.ch - 1300) + ". " : t.ch > 1200 ? "ಆಧುನಿಕ " + (t.ch - 1200) + ". " : t.ch > 1100 ? "ಮಧ್ಯಕಾಲೀನ " + (t.ch - 1100) + ". " : t.ch > 1000 ? "ಪ್ರಾಚೀನ " + (t.ch - 1000) + ". " : t.ch > 800 ? "ಕಂಪ್ಯೂಟರ್ " + (t.ch - 800) + ". " : t.ch > 700 ? "English " + (t.ch - 700) + ". " : t.ch > 600 ? "ಕನ್ನಡ " + (t.ch - 600) + ". " : t.ch > 500 ? "ಪಂಚಾಯತ್ " + (t.ch - 500) + ". " : t.ch > 400 ? "ವಿಜ್ಞಾನ " + (t.ch - 400) + ". " : t.ch > 300 ? "" : t.ch > 200 ? "ಭೂ ಸುಧಾರಣೆ · " : t.ch > 100 ? "ಭಾರತ " + (t.ch - 100) + ". " : t.ch + ". ") + esc(t.title); }
  function bk(n) { return n > 2700 && n < 2800 ? "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · CDS / CSAT ಉನ್ನತ ಹಂತ" : n > 2200 && n < 2300 ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ" : n > 2100 && n < 2200 ? "ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕದ ಆರ್ಥಿಕತೆ" : n > 2000 && n < 2100 ? "ದಕ್ಷ ಸ್ಥಿರ ಸಾಮಾನ್ಯ ಜ್ಞಾನ" : n > 1900 && n < 2000 ? "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ 2026" : n > 1800 && n < 1900 ? "ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ PYQ" : n > 1700 && n < 1800 ? "ದಕ್ಷ ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ" : n > 1500 && n < 3000 ? "ದಕ್ಷ ಸಾಮಾನ್ಯ ಜ್ಞಾನ" : n > 1400 ? "ಭಾರತದ ರಾಜ್ಯವ್ಯವಸ್ಥೆ" : n > 1300 ? "ಕರ್ನಾಟಕ ಇತಿಹಾಸ" : n > 1200 ? "ಆಧುನಿಕ ಭಾರತದ ಇತಿಹಾಸ" : n > 1100 ? "ಮಧ್ಯಕಾಲೀನ ಭಾರತದ ಇತಿಹಾಸ" : n > 1000 ? "ಪ್ರಾಚೀನ ಭಾರತದ ಇತಿಹಾಸ" : n > 800 ? "ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ" : n > 700 ? "ಸಾಮಾನ್ಯ ಇಂಗ್ಲಿಷ್" : n > 600 ? "ಸಾಮಾನ್ಯ ಕನ್ನಡ" : n > 500 ? "ಪಂಚಾಯತ್ ರಾಜ್" : n > 400 ? "ವಿಜ್ಞಾನ-ತಂತ್ರಜ್ಞಾನ" : n > 300 ? "UPSC ಪ್ರಿಲಿಮ್ಸ್" : n > 200 ? "ಭೂ ಸುಧಾರಣೆ" : n > 100 ? "ಭಾರತದ ಭೂಗೋಳ" : "ಕರ್ನಾಟಕ ಭೂಗೋಳ"; }
  function render() {
    var read = D.get("daksha-read"), last = D.get("daksha-last"), best = D.get("daksha-best"), rev = D.get("daksha-rev"), hist = D.get("daksha-hist");
    var nRead = T.filter(function (t) { return read[t.ch]; }).length;
    var nTest = T.filter(function (t) { return last["ch-" + t.ch]; }).length;
    var nRev = T.filter(function (t) { return rev[t.ch]; }).length;
    var scores = T.map(function (t) { return best["ch-" + t.ch]; }).filter(function (v) { return v != null; });
    var avg = scores.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length) : null;
    var attempts = (hist.list || []).length;
    var weak = T.filter(function (t) { var b = best["ch-" + t.ch]; return b != null && b < 60; });
    var html = '<div class="pgrid"><div><b>' + nRead + "/" + T.length + "</b><span>ಓದಿದ ಅಧ್ಯಾಯಗಳು</span></div><div><b>" + nTest + "/" + T.length + "</b><span>ಬರೆದ ಟೆಸ್ಟ್‌ಗಳು</span></div>" +
      "<div><b>" + (avg == null ? "—" : avg + "%") + "</b><span>ಸರಾಸರಿ ಉತ್ತಮ ಅಂಕ</span></div><div><b>" + (attempts || nTest) + "</b><span>ಒಟ್ಟು ಪ್ರಯತ್ನಗಳು</span></div></div>";
    if (!nRead && !nTest) html += '<div class="empty" style="margin-bottom:24px">ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಗತಿ ದಾಖಲಾಗಿಲ್ಲ. <a href="/tests">ಮೊದಲ ಅಧ್ಯಾಯದಿಂದ ಆರಂಭಿಸಿ →</a></div>';
    if (weak.length) html += '<div class="kn-note" style="margin-bottom:22px"><b>ಮತ್ತೆ ಓದಬೇಕಾದ ಅಧ್ಯಾಯಗಳು (60%ಕ್ಕಿಂತ ಕಡಿಮೆ):</b> ' + weak.map(function (t) { return '<a href="/tests#rev-' + t.ch + '">' + nm(t) + "</a>"; }).join(" · ") + "</div>";
    html += '<div style="overflow-x:auto"><table class="ptable"><thead><tr><th>ಅಧ್ಯಾಯ</th><th>① ಓದು</th><th>② ಕೊನೆಯ ಅಂಕ</th><th>ಉತ್ತಮ</th><th>③ ಪುನರಾವರ್ತನೆ</th></tr></thead><tbody>' +
      T.map(function (t, i) {
        var l = last["ch-" + t.ch], b = best["ch-" + t.ch];
        var head = !i || bk(t.ch) !== bk(T[i - 1].ch) ? '<tr><th colspan="5" style="text-align:left;padding-top:16px">' + bk(t.ch) + "</th></tr>" : "";
        return head + '<tr><td><a href="/tests#ch-' + t.ch + '">' + nm(t) + "</a></td><td>" + (read[t.ch] ? "✓" : "—") + "</td><td>" + (l ? l.pct + "%" : "—") + "</td><td>" + (b != null ? b + "%" : "—") + "</td><td>" + (rev[t.ch] ? "✓" : l ? '<a href="/tests#rev-' + t.ch + '">ಮಾಡಿ</a>' : "—") + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<div class="card" style="padding:22px;margin-top:28px"><h3>ಬೇರೆ ಸಾಧನಕ್ಕೆ ಪ್ರಗತಿ ವರ್ಗಾಯಿಸಿ</h3><p class="muted" style="font-size:.9rem">ನೋಂದಣಿ ಇಲ್ಲದೆ ನಿಮ್ಮ ಪ್ರಗತಿ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ. ಬ್ಯಾಕಪ್ ಕೋಡ್ ನಕಲಿಸಿ, ಇನ್ನೊಂದು ಸಾಧನದಲ್ಲಿ ಇಲ್ಲಿ ಅಂಟಿಸಿ “ಮರುಸ್ಥಾಪಿಸಿ” ಒತ್ತಿ.</p>' +
      '<textarea class="code" id="code" aria-label="ಬ್ಯಾಕಪ್ ಕೋಡ್" placeholder="ಬ್ಯಾಕಪ್ ಕೋಡ್ ಇಲ್ಲಿ"></textarea><div class="p-nav"><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-navy" id="exp" type="button">ಬ್ಯಾಕಪ್ ಕೋಡ್ ಪಡೆಯಿರಿ</button><button class="btn btn-line" id="imp" type="button">ಮರುಸ್ಥಾಪಿಸಿ</button></div><button class="btn btn-line" id="clr" type="button" style="color:var(--red)">ಪ್ರಗತಿ ಅಳಿಸಿ</button></div></div>';
    app.innerHTML = html;
    document.getElementById("exp").onclick = function () {
      var o = {}; KEYS.forEach(function (k) { o[k] = D.get(k); });
      var c = document.getElementById("code"); c.value = btoa(unescape(encodeURIComponent(JSON.stringify(o)))); c.select();
      if (navigator.clipboard) navigator.clipboard.writeText(c.value).then(function () { D.toast("ಬ್ಯಾಕಪ್ ಕೋಡ್ ನಕಲಿಸಲಾಗಿದೆ"); }, function () {});
    };
    document.getElementById("imp").onclick = function () {
      try {
        var o = JSON.parse(decodeURIComponent(escape(atob(document.getElementById("code").value.trim()))));
        KEYS.forEach(function (k) { if (o[k] && typeof o[k] === "object") D.put(k, o[k]); });   // old codes simply lack the newer keys
        D.toast("ಪ್ರಗತಿ ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ ✓"); render();
      } catch (e) { D.toast("ಕೋಡ್ ಸರಿಯಾಗಿಲ್ಲ"); }
    };
    document.getElementById("clr").onclick = function () {
      if (!confirm("ಈ ಸಾಧನದಲ್ಲಿರುವ ನಿಮ್ಮ ಎಲ್ಲ ಪ್ರಗತಿ ಅಳಿಸಲಾಗುವುದು. ಮುಂದುವರಿಯಬೇಕೇ?")) return;
      KEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); render();
    };
  }
  render();
})();
