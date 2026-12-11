/* Current affairs = the monthly Daksha magazine. Flow: read the issue -> take its 50-question test -> see the score, re-read, retake.
   Issue facts (sections, sample questions, next issue) live in data/current-affairs.json "issues"/"next";
   the PDF, cover and size come from the library entry with the same slug (data/pdfs.json), the questions from data/extra-tests.json.
   The older dated topic summaries ("items") stay in the JSON but are not shown here for now (owner's choice, 2026-12-11). */
(function () {
  var D = window.D, esc = D.esc, root = document.getElementById("cmag");
  var NUM = ["1", "2", "3"];

  Promise.all([D.json("/data/current-affairs.json"), D.json("/data/pdfs.json"), D.json("/data/extra-tests.json").catch(function () { return {}; })]).then(function (r) {
    var ca = r[0] || {}, lib = (r[1] && r[1].items) || [], xt = (r[2] && r[2].tests) || [];
    var issues = (ca.issues || []).map(function (s) {
      var b = lib.find(function (x) { return x.slug === s.slug; }) || {};
      var t = xt.find(function (x) { return x.id === s.test; });
      return Object.assign({ title: b.title, url: b.file || b.link, cover: b.cover, size: b.size, qs: t ? t.qs : [] }, s);
    }).filter(function (s) { return s.url; });
    if (!issues.length) { root.innerHTML = '<div class="empty">ಮೊದಲ ಸಂಚಿಕೆ ಶೀಘ್ರದಲ್ಲೇ. Telegram ಸೇರಿ, ಪ್ರಕಟವಾದಾಗ ತಿಳಿಸುತ್ತೇವೆ.</div>'; return; }
    draw(issues, ca.next);
  }).catch(function () { root.innerHTML = '<div class="empty err">ಮ್ಯಾಗಜಿನ್ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.</div>'; });

  function draw(issues, next) {
    var s = issues[0];
    root.innerHTML = hero(s) + '<div class="cmag-grid"><div class="cmag-main">' + path(s) + tryIt(s) + inside(s) + "</div>" +
      '<aside class="cmag-side">' + nextBox(next) + howTo() + past(issues.slice(1)) + "</aside></div>";
    bind(s);
  }

  function hero(s) {
    var stats = [[s.pages, "ಪುಟಗಳು"], [s.maps, "ನಕ್ಷೆಗಳು"], [s.infographics, "ಇನ್ಫೋಗ್ರಾಫಿಕ್ಸ್"], [s.questions, "ಪ್ರಶ್ನೆಗಳು"]].filter(function (x) { return x[0]; });
    return '<div class="cmag-hero">' +
      '<a class="cmag-cover" href="' + D.safe(s.url) + '" data-read="1" aria-label="ಮ್ಯಾಗಜಿನ್ ಓದಿ"><img src="' + D.safe(s.cover) + '" alt="' + esc(s.title || "") + ' ಮುಖಪುಟ" width="300" height="425"></a>' +
      '<div class="cmag-copy"><span class="cmag-new">ಹೊಸ ಸಂಚಿಕೆ · ಉಚಿತ</span>' +
      "<h2>" + esc(s.issue) + " ಸಂಚಿಕೆ</h2><p class=\"cmag-news\">" + esc(s.news) + "</p>" +
      '<div class="cmag-stats">' + stats.map(function (x) { return "<span><b>" + x[0] + "</b>" + x[1] + "</span>"; }).join("") + "</div>" +
      (s.cover_story && s.cover_story.length ? '<ul class="cmag-cs">' + s.cover_story.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="cmag-btns"><a class="btn btn-gold" href="' + D.safe(s.url) + '" data-read="1">' + D.icon("eye") + "ಮ್ಯಾಗಜಿನ್ ಓದಿ</a>" +
      '<a class="btn btn-line" href="/tests#t-' + esc(s.test) + '" data-go="test">' + D.icon("clock") + s.questions + " ಪ್ರಶ್ನೆಗಳ ಟೆಸ್ಟ್</a>" +
      '<a class="btn btn-line" href="' + D.safe(s.url) + '" download data-go="dl">' + D.icon("dl") + "ಡೌನ್‌ಲೋಡ್" + (s.size ? " · " + esc(s.size) : "") + "</a>" +
      '<button class="icon-btn" type="button" data-share="1" aria-label="ಹಂಚಿಕೊಳ್ಳಿ">' + D.icon("share") + "</button></div></div></div>";
  }

  /* ① read ② test ③ score: ticks come from this device's own records */
  function path(s) {
    var read = (D.get("daksha-read") || {})[s.slug], last = (D.get("daksha-last") || {})["t-" + s.test], best = (D.get("daksha-best") || {})["t-" + s.test];
    var done = [!!read, last != null, best != null && best >= 80];
    var nx = done.indexOf(false);
    var st = [
      ["ಮ್ಯಾಗಜಿನ್ ಓದಿ", read ? "ಓದಲು ಆರಂಭಿಸಿದ್ದೀರಿ · ಪೂರ್ತಿ ಮುಗಿಸಿ" : "ಮೊದಲು ಸಂಚಿಕೆಯನ್ನು ಪೂರ್ತಿ ಓದಿ. ನಕ್ಷೆ, ಇನ್ಫೋಗ್ರಾಫಿಕ್ಸ್ ಮತ್ತು ಪ್ರಮುಖ ಅಂಶಗಳನ್ನು ಗಮನಿಸಿ.", '<a href="' + D.safe(s.url) + '" data-read="1">ಓದಿ →</a>'],
      [s.questions + " ಪ್ರಶ್ನೆಗಳ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", last != null ? "ಕೊನೆಯ ಅಂಕ " + last.pct + "%" + (last.w ? " · " + last.w + " ತಪ್ಪು" : "") : "ಓದಿದ್ದನ್ನು ಈಗಲೇ ಪರೀಕ್ಷಿಸಿ. ಪ್ರತಿ ಉತ್ತರಕ್ಕೂ ವಿವರಣೆ ಇದೆ.", '<a href="/tests#t-' + esc(s.test) + '" data-go="test">' + (last != null ? "ಮತ್ತೆ ಬರೆಯಿರಿ →" : "ಟೆಸ್ಟ್ ಆರಂಭಿಸಿ →") + "</a>"],
      ["80% ಗುರಿ ತಲುಪಿ", best != null ? "ಉತ್ತಮ ಅಂಕ " + best + "%" + (best >= 80 ? " · ಗುರಿ ತಲುಪಿದ್ದೀರಿ!" : " · ತಪ್ಪಾದ ವಿಷಯಗಳನ್ನು ಮತ್ತೆ ಓದಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ") : "ತಪ್ಪಾದ ಪ್ರಶ್ನೆಗಳ ವಿಷಯವನ್ನು ಮ್ಯಾಗಜಿನ್‌ನಲ್ಲಿ ಮತ್ತೆ ಓದಿ, ಟೆಸ್ಟ್ ಮತ್ತೆ ಬರೆಯಿರಿ.", ""]
    ];
    var n = done.filter(Boolean).length;
    return '<section class="cmag-card cmag-path"><div class="cmag-h"><h3>ಓದು → ಟೆಸ್ಟ್ → ಅಂಕ</h3><span class="cmag-pill">' + n + "/3 ಪೂರ್ಣ</span></div>" +
      '<div class="cmag-bar"><i style="width:' + Math.round(n * 100 / 3) + '%"></i></div><ol>' +
      st.map(function (x, i) {
        return '<li class="' + (done[i] ? "ok" : i === nx ? "now" : "") + '"><span class="cmag-n">' + (done[i] ? "✓" : NUM[i]) + "</span><div><b>" + x[0] + "</b><small>" + x[1] + "</small></div>" + (x[2] ? '<span class="cmag-a">' + x[2] + "</span>" : "") + "</li>";
      }).join("") + "</ol></section>";
  }

  /* three questions from the issue's own test, answered right here */
  function tryIt(s) {
    var Q = (s.samples || []).map(function (i) { return s.qs[i]; }).filter(Boolean);
    if (!Q.length) return "";
    return '<section class="cmag-card cmag-try" id="cmag-try"><div class="cmag-h"><h3>ನೀವು ಎಷ್ಟು ತಿಳಿದಿದ್ದೀರಿ?</h3><span class="cmag-pill">ಈ ಸಂಚಿಕೆಯ ' + Q.length + " ಪ್ರಶ್ನೆ</span></div>" +
      Q.map(function (q, k) {
        return '<div class="cmag-q" data-a="' + q.a + '"><p><b>' + (k + 1) + ".</b> " + q.q + "</p>" +   /* q/o/x come from our own test file and may hold <br> */
          '<div class="cmag-o">' + q.o.map(function (o, j) { return '<button type="button" data-j="' + j + '">' + o + "</button>"; }).join("") + "</div>" +
          '<p class="cmag-x" hidden>' + (q.x || "") + "</p></div>";
      }).join("") +
      '<div class="cmag-res" hidden></div></section>';
  }

  function inside(s) {
    return '<section class="cmag-card"><div class="cmag-h"><h3>ಈ ಸಂಚಿಕೆಯಲ್ಲಿ ಏನಿದೆ?</h3><span class="cmag-pill">' + (s.sections || []).length + " ವಿಭಾಗಗಳು</span></div>" +
      '<div class="cmag-sec">' + (s.sections || []).map(function (x, i) {
        return '<a href="' + D.safe(s.url) + "#page=" + x[2] + '" target="_blank" rel="noopener" data-sec="1"><span class="cmag-sn">' + (i + 1) + "</span><span><b>" + esc(x[0]) + "</b><small>" + esc(x[1]) + "</small></span><em>ಪುಟ " + x[2] + "</em></a>";
      }).join("") + "</div></section>";
  }

  function nextBox(n) {
    if (!n) return "";
    var days = Math.ceil((new Date(n.date + "T00:00:00+05:30") - Date.now()) / 864e5);
    return '<div class="cmag-card cmag-next"><span class="cmag-k">ಮುಂದಿನ ಸಂಚಿಕೆ</span><h3>' + esc(n.issue) + "</h3><p>" + esc(n.news) + " · " + D.date(n.date) + "ರಂದು ಪ್ರಕಟ</p>" +
      (days > 0 ? '<div class="cmag-days"><b>' + days + "</b> ದಿನ ಬಾಕಿ</div>" : "") +
      '<a class="btn btn-gold btn-sm" href="https://t.me/dakshacivilsprep" target="_blank" rel="noopener">Telegram ನಲ್ಲಿ ತಿಳಿಯಿರಿ</a></div>';
  }

  function howTo() {
    return '<div class="cmag-card cmag-how"><h3>ಹೀಗೆ ಬಳಸಿ</h3><ul>' +
      "<li>ವಾರಕ್ಕೆ 2–3 ವಿಭಾಗ ಓದಿ; ತಿಂಗಳ ಕೊನೆಗೆ ಸಂಪೂರ್ಣ ಸಂಚಿಕೆ ಮುಗಿಯುತ್ತದೆ.</li>" +
      "<li>ನಕ್ಷೆ ಮತ್ತು ಇನ್ಫೋಗ್ರಾಫಿಕ್ಸ್ ಅನ್ನು ಮೊದಲು ನೋಡಿ; ನಂತರ ವಿವರ ಓದಿ.</li>" +
      "<li>ಟೆಸ್ಟ್‌ನಲ್ಲಿ ತಪ್ಪಾದ ಪ್ರಶ್ನೆಯ ವಿಷಯವನ್ನು ಮ್ಯಾಗಜಿನ್‌ನಲ್ಲಿ ಹುಡುಕಿ ಮತ್ತೆ ಓದಿ.</li>" +
      "<li>ಪರೀಕ್ಷೆಗೆ ಮುನ್ನ ಎಲ್ಲ ಸಂಚಿಕೆಗಳ ಟೆಸ್ಟ್ ಮತ್ತೆ ಬರೆಯಿರಿ.</li></ul></div>";
  }

  function past(list) {
    if (!list.length) return "";
    return '<div class="cmag-card cmag-past"><h3>ಹಿಂದಿನ ಸಂಚಿಕೆಗಳು</h3>' + list.map(function (s) {
      return '<div class="cmag-pi"><img src="' + D.safe(s.cover) + '" alt="" loading="lazy" width="54" height="76"><div><b>' + esc(s.issue) + "</b><small>" + esc(s.news) + '</small><span><a href="' + D.safe(s.url) + '" data-read="' + esc(s.slug) + '">ಓದಿ</a> · <a href="/tests#t-' + esc(s.test) + '">ಟೆಸ್ಟ್</a></span></div></div>';
    }).join("") + "</div>";
  }

  function bind(s) {
    root.addEventListener("click", function (e) {
      var rd = e.target.closest("[data-read]"), sh = e.target.closest("[data-share]"), go = e.target.closest("[data-go]"), sec = e.target.closest("[data-sec]");
      if (rd) {
        e.preventDefault();
        var slug = rd.dataset.read === "1" ? s.slug : rd.dataset.read, url = rd.getAttribute("href");
        try { var r = D.get("daksha-read") || {}; r[slug] = Date.now(); D.put("daksha-read", r); } catch (er) {}
        if (window.LEARN && LEARN.recent) LEARN.recent({ k: "pdf", id: url, title: s.title, sub: "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ", url: url });
        D.track("ca-mag-read"); D.preview(s.title, url, true);
        refreshPath(s);
      } else if (sh) {
        D.share(s.title + " · ಉಚಿತ ಮ್ಯಾಗಜಿನ್ + " + s.questions + " ಪ್ರಶ್ನೆಗಳ ಟೆಸ್ಟ್", "/current-affairs/");
      } else if (go) {
        D.track(go.dataset.go === "test" ? "ca-mag-test" : "ca-mag-download");
        if (go.dataset.go === "dl") { try { var r2 = D.get("daksha-read") || {}; r2[s.slug] = Date.now(); D.put("daksha-read", r2); } catch (er) {} }
      } else if (sec) {
        try { var r3 = D.get("daksha-read") || {}; r3[s.slug] = Date.now(); D.put("daksha-read", r3); } catch (er) {}
        D.track("ca-mag-section"); setTimeout(function () { refreshPath(s); }, 0);
      }
      var b = e.target.closest(".cmag-o button"); if (b) answer(b, s);
    });
  }

  function refreshPath(s) { var p = root.querySelector(".cmag-path"); if (p) p.outerHTML = path(s); }

  function answer(b, s) {
    var box = b.closest(".cmag-q"); if (box.classList.contains("done")) return;
    var a = +box.dataset.a, j = +b.dataset.j, btns = box.querySelectorAll("button");
    box.classList.add("done", j === a ? "right" : "wrong");
    btns.forEach(function (x, i) { x.disabled = true; if (i === a) x.classList.add("ok"); else if (i === j) x.classList.add("no"); });
    box.querySelector(".cmag-x").hidden = false;
    var all = root.querySelectorAll(".cmag-q"), done = root.querySelectorAll(".cmag-q.done"), right = root.querySelectorAll(".cmag-q.right").length;
    if (done.length === all.length) {
      var res = root.querySelector(".cmag-res"), left = (s.questions || 50) - all.length;
      res.innerHTML = "<b>" + right + "/" + all.length + " ಸರಿ.</b> " + (right === all.length ? "ಅದ್ಭುತ! ಉಳಿದ " + left + " ಪ್ರಶ್ನೆಗಳಲ್ಲೂ ಇದೇ ಅಂಕ ಪಡೆಯಬಹುದೇ?" : "ಇಂತಹ ಇನ್ನೂ " + left + " ಪ್ರಶ್ನೆಗಳು ಟೆಸ್ಟ್‌ನಲ್ಲಿವೆ. ಮೊದಲು ಮ್ಯಾಗಜಿನ್ ಓದಿ, ನಂತರ ಬರೆಯಿರಿ.") +
        '<div class="cmag-btns"><a class="btn btn-gold btn-sm" href="/tests#t-' + esc(s.test) + '" data-go="test">ಪೂರ್ಣ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ →</a><a class="btn btn-line btn-sm" href="' + D.safe(s.url) + '" data-read="1">ಮ್ಯಾಗಜಿನ್ ಓದಿ</a></div>';
      res.hidden = false; D.track("ca-mag-try");
    }
  }
})();
