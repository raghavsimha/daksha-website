/* Video Academy: privacy-enhanced YouTube embeds (loaded only on tap) + related study material. */
(function () {
  var D = window.D, esc = D.esc;
  var g = document.getElementById("v-grid"), chips = document.getElementById("v-filter"), sub = "";
  var items = [];
  D.json("/data/videos.json").then(function (d) {
    items = (d.items || []).filter(function (v) { return v && /^[\w-]{11}$/.test(v.youtube || ""); });
    var subs = []; items.forEach(function (v) { if (v.subject && subs.indexOf(v.subject) < 0) subs.push(v.subject); });
    chips.innerHTML = subs.length > 1 ? ['<button class="chip" type="button" aria-pressed="true" data-s="">ಎಲ್ಲಾ</button>'].concat(subs.map(function (s) { return '<button class="chip" type="button" aria-pressed="false" data-s="' + esc(s) + '">' + esc(s) + "</button>"; })).join("") : "";
    render();
  }).catch(function () { g.innerHTML = '<div class="empty err">ವಿಡಿಯೋ ಪಟ್ಟಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ.</div>'; });
  chips.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; sub = b.dataset.s; chips.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); render(); });
  function render() {
    var L = items.filter(function (v) { return !sub || v.subject === sub; });
    g.innerHTML = L.length ? L.map(function (v) {
      return '<article class="vcard rv"><button class="yt" type="button" data-id="' + v.youtube + '" aria-label="ಪ್ಲೇ: ' + esc(v.title) + '">' +
        '<img src="https://i.ytimg.com/vi/' + v.youtube + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="play">' + D.icon("play") + "</span></button>" +
        '<div class="vb">' + (v.series ? '<span class="badge">' + esc(v.series) + "</span> " : "") + (v.duration ? '<span class="badge g">' + esc(v.duration) + "</span>" : "") +
        '<h3 style="margin-top:8px">' + esc(v.title) + "</h3>" + (v.title_en ? '<span class="en muted" style="font-size:.8rem">' + esc(v.title_en) + "</span>" : "") +
        (v.related && v.related.length ? '<div class="rel"><b style="font-size:.8rem;color:var(--muted)">ಸಂಬಂಧಿತ ಅಧ್ಯಯನ ಸಾಮಗ್ರಿ</b>' + v.related.map(function (r) { return '<a href="' + D.safe(r.url) + '" target="_blank" rel="noopener">' + D.icon("lib") + esc(r.label) + "</a>"; }).join("") + "</div>" : "") +
        "</div></article>";
    }).join("") : '<div class="empty">ಶೀಘ್ರದಲ್ಲೇ ಹೊಸ ವಿಡಿಯೋಗಳು.</div>';
    D.reveal(g);
  }
  g.addEventListener("click", function (e) {
    var b = e.target.closest(".yt[data-id]"); if (!b) return;
    var id = b.dataset.id;
    b.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="YouTube video" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    b.removeAttribute("data-id");
  });
})();
