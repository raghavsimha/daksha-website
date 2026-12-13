/* Daksha 2.0 Mind Gym: a game lobby above the existing games. mind.js and mind-pin.js still run every game, score and star. */
(function () {
  var UI = window.DUI, D = window.D, L = UI.L, ic = UI.icon, hero = document.querySelector(".phero"), PIN = (window.PIN_LEVELS || []).length;
  document.body.classList.add("v-mind");
  var API = window.MIND_API || {}, TOT = API.total || 100, NW = API.worlds || 1;
  var G = [["levels", "steps", "lav", TOT + " ಹಂತಗಳ ಪಯಣ", TOT + "-Level Journey", NW + " ಲೋಕಗಳು, ಬಾಸ್ ಸುತ್ತು ಮತ್ತು ಬ್ಯಾಡ್ಜ್‌ಗಳು", NW + " worlds, boss rounds and badges", "6 ಆಟದ ಮಾದರಿ", "6 game types"],
    ["pin", "pin", "rose", "ಪಿನ್ ಡ್ರಾಪ್", "Pin Drop", "ಸ್ಥಳವನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ", "Find the place on the map", "3 ಕಠಿಣತೆ", "3 difficulties"],
    ["match", "cards", "mint", "ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Memory Match", "ಹೊಂದುವ 6 ಜೋಡಿ ಹುಡುಕಿ", "Find the 6 matching pairs", "2 ನಿಮಿಷ", "2 min"],
    ["order", "time", "peach", "ಕಾಲಾನುಕ್ರಮ", "Chronology", "5 ಘಟನೆಗಳನ್ನು ಕ್ರಮವಾಗಿ ಜೋಡಿಸಿ", "Put 5 events in order", "1 ನಿಮಿಷ", "1 min"]];
  function won(o) { return Object.keys(o || {}).filter(function (k) { return o[k] > 0; }).length; }
  function stars(o) { return Object.keys(o || {}).reduce(function (s, k) { return s + (o[k] || 0); }, 0); }
  function draw() {
    var h = location.hash.slice(1) || "levels", M = D.get("daksha-mind"), a = won(M.L), b = won(M.P), P = { levels: [a, TOT], pin: [b, PIN] }, play = !/^(levels|pin)$/.test(h);
    document.body.classList.toggle("v-play", play);
    var cur = /^(P\d|pin|lyr)/.test(h) ? "pin" : h === "match" || h === "order" ? h : "levels";
    hero.className = "v-wrap vg";
    hero.innerHTML = '<header class="v-ph"><div><h1>' + L("ಮೈಂಡ್ ಜಿಮ್", "Mind Gym") + "</h1><p>" + L("ಆಟವಾಡುತ್ತಲೇ ಪರೀಕ್ಷೆಯ ಸಂಗತಿಗಳನ್ನು ನೆನಪಿಡಿ.", "Remember exam facts while you play.") + '</p></div><div class="vg-st"><span>' + ic("star") + "<b>" + (stars(M.L) + stars(M.P)) + "</b> " + L("ನಕ್ಷತ್ರ", "stars") + "</span><span>" + ic("check") + "<b>" + (a + b) + "</b> " + L("ಹಂತ ಪೂರ್ಣ", "levels cleared") + "</span></div></header>" +
      '<nav class="vg-cards" aria-label="' + L("ಆಟಗಳು", "Games") + '">' + G.map(function (g) {
        var p = P[g[0]];
        return '<a class="vg-card ' + g[2] + '" href="#' + g[0] + '"' + (g[0] === cur ? ' aria-current="true"' : "") + "><i>" + ic(g[1]) + "</i><b>" + L(g[3], g[4]) + "</b><span>" + L(g[5], g[6]) + "</span><small>" + (p ? p[0] + "/" + p[1] : L("ತ್ವರಿತ ಆಟ", "Quick play")) + " · " + L(g[7], g[8]) + "</small>" + (p ? UI.bar(100 * p[0] / p[1]) : "") + "</a>";
      }).join("") + "</nav>";
    var k = document.querySelector("#mg .lv-legend"); if (k && h === "levels") k.innerHTML = "<i></i>" + L("ಮೆಮೊರಿ ಮ್ಯಾಚ್", "Memory Match") + '<i class="o"></i>' + L("ಕಾಲಾನುಕ್ರಮ", "Chronology");
  }
  draw(); window.addEventListener("hashchange", draw); UI.ready();
})();
