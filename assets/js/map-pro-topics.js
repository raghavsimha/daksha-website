/* Daksha Map Pro topic maps: one coloured theme at a time, with legend, explanation and source.
   Topic: { id, ic, kn, en, src: [kn, en], cls: [{ k, c: colour, kn, en, f: [note kn, note en], r: [region names] }], v: { region: value in % } }
   A class is drawn either from zone shapes in /data/mappro-topics.json (same key k) or by colouring whole regions (r, or v with "min").
   Every figure needs a source and year here. Zones are simplified study zones from our own books. */
(function () {
  var BOOK_KA = ["ಸರಳೀಕೃತ ಅಧ್ಯಯನ ವಲಯಗಳು: ದಕ್ಷ ಕರ್ನಾಟಕ ಭೂಗೋಳ ಪುಸ್ತಕ, 2026. ಗಡಿಗಳು ಅಂದಾಜು.", "Simplified study zones: Daksha Karnataka Geography book, 2026. Boundaries are approximate."];
  var BOOK_IN = ["ಸರಳೀಕೃತ ಅಧ್ಯಯನ ವಲಯಗಳು: ದಕ್ಷ ಭಾರತದ ಭೂಗೋಳ ಪುಸ್ತಕ, 2026. ಗಡಿಗಳು ಅಂದಾಜು.", "Simplified study zones: Daksha Indian Geography book, 2026. Boundaries are approximate."];
  var IBM = ["ಮೂಲ: ಭಾರತೀಯ ಗಣಿ ಬ್ಯೂರೋ (IBM), ಖನಿಜ ಉತ್ಪಾದನೆ ಮಾಸಿಕ ಅಂಕಿಅಂಶ, ಮಾರ್ಚ್ 2025 (ಏಪ್ರಿಲ್ 2024 – ಮಾರ್ಚ್ 2025).", "Source: Indian Bureau of Mines, Monthly Statistics of Mineral Production, March 2025 (April 2024 – March 2025)."];

  /* state shares of one mineral */
  function mineral(id, ic, kn, en, cols, note, v) {
    var b = [[40, "40% ಕ್ಕಿಂತ ಹೆಚ್ಚು", "Over 40%"], [20, "20–40%", "20–40%"], [10, "10–20%", "10–20%"], [3, "3–10%", "3–10%"], [0, "3% ಕ್ಕಿಂತ ಕಡಿಮೆ", "Under 3%"]];
    var top = Math.max.apply(0, Object.keys(v).map(function (k) { return v[k]; }));
    return { id: id, ic: ic, kn: kn, en: en, src: IBM, v: v, note: note, cls: b.map(function (x, i) { return { k: "m" + i, c: cols[i], min: x[0], kn: x[1], en: x[2] }; }).filter(function (c) { return top >= c.min; }) };
  }

  /* ---- history maps: extents in /data/mappro-history.json (tools/website/map_pro_history.py), pl = sites shown (place key), info = [label kn, en, text kn, en] */
  var HSRC = ["ಅಂದಾಜು ಅಧ್ಯಯನ ಗಡಿ: ಪರಾಮರ್ಶನ ಕೃತಿಗಳ ವಿವರಣೆ ಆಧರಿಸಿ ದಕ್ಷ ರಚಿಸಿದ್ದು, 2026. ಪ್ರಾಚೀನ ರಾಜ್ಯಗಳಿಗೆ ಸ್ಥಿರ ಗಡಿ ಇರಲಿಲ್ಲ. ರಾಜ್ಯಗಳ ಹೆಸರು ಇಂದಿನವು.", "Approximate study outline drawn by Daksha from descriptions in reference works, 2026. Ancient kingdoms had no fixed borders. State names are today's."];
  function hist(id, ic, kn, en, col, when, info, zone, reach, pl, play) {
    var c = [{ k: "z", c: col[0], kn: zone[0], en: zone[1] }];
    if (reach) c.push({ k: reach[2] || "reach", c: col[1], kn: reach[0], en: reach[1] });
    return { id: id, ic: ic, kn: kn, en: en, hist: 1, when: when, src: HSRC, cls: c, pl: pl.split("|"), play: play || "dynasty",
      info: info.map(function (r, i) { return [["ರಾಜಧಾನಿ", "Capital"], ["ಸ್ಥಾಪಕ", "Founder"], ["ಉತ್ತುಂಗ", "Peak"], ["ನೆನಪಿಡಿ", "Remember"]][i].concat(r); }).filter(function (r) { return r[2]; }) };
  }
  var H = {
    indus: hist("indus", "🏺", "ಸಿಂಧೂ ನಾಗರಿಕತೆ", "Indus civilisation", ["#E3A36B"], ["ಪ್ರೌಢ ಹಂತ ಕ್ರಿ.ಪೂ. 2600–1900", "Mature phase 2600–1900 BCE"],
      [["", ""], ["", ""], ["", ""], ["ಐದು ದೊಡ್ಡ ನಗರಗಳು: ಹರಪ್ಪಾ, ಮೊಹೆಂಜೊದಾರೊ, ಗನೇರಿವಾಲಾ, ರಾಖಿಗಢಿ, ಧೋಲಾವೀರಾ. ಪಶ್ಚಿಮ ತುದಿ ಸುಟ್ಕಾಗನ್ ಡೋರ್ ಮತ್ತು ಉತ್ತರದ ಶೋರ್ತುಗೈ ಈ ನಕ್ಷೆಯ ಹೊರಗಿವೆ. ದಕ್ಷಿಣದ ದೈಮಾಬಾದ್ ಮುಖ್ಯ ಪ್ರದೇಶದಿಂದ ದೂರ.", "Five great cities: Harappa, Mohenjo-daro, Ganweriwala, Rakhigarhi, Dholavira. The western limit Sutkagan Dor and northern Shortugai lie off this map. Daimabad in the south is far from the main area."]],
      ["ಮುಖ್ಯ ವ್ಯಾಪ್ತಿ", "Main area"], null, "Harappa|Mohenjo-daro|Chanhudaro|Kot Diji|Ganweriwala|Mehrgarh|Manda|Bhirrana|Lothal|Dholavira|Rakhigarhi|Kalibangan|Banawali|Ropar|Surkotada|Alamgirpur|Daimabad", "indus"),
    ashoka: hist("ashoka", "📜", "ಅಶೋಕನ ಸಾಮ್ರಾಜ್ಯ", "Ashoka's empire", ["#C9A0D6", "#F0D9A8"], ["ಕ್ರಿ.ಪೂ. 268–232", "268–232 BCE"],
      [["ಪಾಟಲಿಪುತ್ರ (ಪಾಟ್ನಾ). ಪ್ರಾಂತ್ಯಗಳು: ತಕ್ಷಶಿಲಾ, ಉಜ್ಜಯಿನಿ, ತೋಸಲಿ, ಸುವರ್ಣಗಿರಿ.", "Pataliputra (Patna). Provincial seats: Taxila, Ujjain, Tosali, Suvarnagiri."], ["ಮೌರ್ಯ ವಂಶ: ಚಂದ್ರಗುಪ್ತ ಮೌರ್ಯ", "Maurya dynasty: Chandragupta Maurya"], ["", ""],
       ["ಬೃಹತ್ ಶಿಲಾ ಶಾಸನಗಳು ಸಾಮ್ರಾಜ್ಯದ ಅಂಚಿನಲ್ಲಿ, ಸ್ತಂಭಗಳು ಹೆಚ್ಚಾಗಿ ಗಂಗಾ ಬಯಲಿನಲ್ಲಿ. ಒಳಭಾಗದ ಎಲ್ಲೆಡೆ ನೇರ ಆಡಳಿತ ಇತ್ತೇ ಎಂಬುದು ವಿದ್ವಾಂಸರಲ್ಲಿ ಚರ್ಚೆಯಲ್ಲಿದೆ.", "Major rock edicts stand near the edges of the empire, pillars mostly in the Ganga plain. Scholars debate how far direct rule reached inside this outline."]],
      ["ಶಾಸನಗಳ ಆಧಾರದ ವ್ಯಾಪ್ತಿ", "Extent suggested by the edicts"], ["ಹೊರಗಿನ ನೆರೆ ರಾಜ್ಯಗಳು: ಚೋಳ, ಪಾಂಡ್ಯ, ಸತಿಯಪುತ್ರ, ಕೇರಳಪುತ್ರ", "Neighbours outside it: Cholas, Pandyas, Satiyaputras, Keralaputras", "friend"],
      "Patna|Shahbazgarhi|Mansehra|Lumbini|Nigali Sagar|Bairat|Gujarra|Rupnath|Sasaram|Topra Kalan|Prayagraj Pillar|Rampurva|Barabar Caves|Rajula Mandagiri|Maski|Brahmagiri|Sannati|Sanchi|Sarnath|Girnar|Dhauli|Jaugada|Kalsi|Sopara|Erragudi|Lauriya Nandangarh", "edicts"),
    kadamba: hist("kadamba", "👑", "ಕದಂಬರು", "Kadambas", ["#8DBF8B"], ["ಸು. ಕ್ರಿ.ಶ. 345–540", "c. AD 345–540"],
      [["ಬನವಾಸಿ", "Banavasi"], ["ಮಯೂರಶರ್ಮ", "Mayurasharma"], ["ಕಾಕುಸ್ಥವರ್ಮ", "Kakusthavarma"], ["ಕನ್ನಡ ನಾಡಿನ ಮೊದಲ ಸ್ಥಳೀಯ ರಾಜವಂಶ. ತಾಳಗುಂದ ಮತ್ತು ಹಲ್ಮಿಡಿ ಶಾಸನ.", "First native dynasty of the Kannada land. Talagunda and Halmidi inscriptions."]],
      ["ಉತ್ತರ ಕರ್ನಾಟಕ ಮತ್ತು ಕೊಂಕಣ", "Northern Karnataka and the Konkan"], null, "Banavasi|Talagunda|Halmidi|Halasi|Chandravalli"),
    ganga: hist("ganga", "👑", "ಪಶ್ಚಿಮ ಗಂಗರು", "Western Gangas", ["#7FB3D0", "#CDE3EE"], ["ಸು. ಕ್ರಿ.ಶ. 350–1004", "c. AD 350–1004"],
      [["ಕೋಲಾರ, ನಂತರ ತಲಕಾಡು", "Kolar, then Talakadu"], ["ಕೊಂಗುಣಿವರ್ಮ ಮಾಧವ", "Konganivarma Madhava"], ["ದುರ್ವಿನೀತ", "Durvinita"], ["ಗಂಗವಾಡಿ: ದಕ್ಷಿಣ ಕರ್ನಾಟಕ. ಚಾವುಂಡರಾಯನ ಗೊಮ್ಮಟೇಶ್ವರ. ನಂತರದ ಶತಮಾನಗಳಲ್ಲಿ ಚಾಲುಕ್ಯ, ರಾಷ್ಟ್ರಕೂಟರ ಸಾಮಂತರು.", "Gangavadi: southern Karnataka. Chavundaraya's Gommateshwara. In later centuries they served the Chalukyas and Rashtrakutas."]],
      ["ಗಂಗವಾಡಿ", "Gangavadi"], ["ಕೊಂಗುನಾಡು ಮತ್ತು ಅನಂತಪುರ ಭಾಗ", "Kongu and the Anantapur area"], "Kolar|Talakadu|Shravanabelagola|Kambadahalli"),
    badami: hist("badami", "👑", "ಬಾದಾಮಿ ಚಾಲುಕ್ಯರು", "Badami Chalukyas", ["#E2A27E"], ["ಕ್ರಿ.ಶ. 543–753", "AD 543–753"],
      [["ವಾತಾಪಿ (ಬಾದಾಮಿ)", "Vatapi (Badami)"], ["ಮೊದಲನೇ ಪುಲಕೇಶಿ", "Pulakeshin I"], ["ಎರಡನೇ ಪುಲಕೇಶಿ: ನರ್ಮದೆಯಲ್ಲಿ ಹರ್ಷನನ್ನು ತಡೆದ", "Pulakeshin II, who stopped Harsha at the Narmada"], ["ಐಹೊಳೆ ಶಾಸನ (634), ರವಿಕೀರ್ತಿ. ಪ್ರತಿಸ್ಪರ್ಧಿ: ಕಂಚಿಯ ಪಲ್ಲವರು.", "Aihole inscription (634) by Ravikirti. Rivals: the Pallavas of Kanchi."]],
      ["ನರ್ಮದೆಯಿಂದ ಕಾವೇರಿವರೆಗೆ", "From the Narmada to the Kaveri"], null, "Badami|Aihole|Pattadakal|Kanchipuram"),
    rashtra: hist("rashtra", "👑", "ರಾಷ್ಟ್ರಕೂಟರು", "Rashtrakutas", ["#D98C8C", "#F3D3D0"], ["ಕ್ರಿ.ಶ. 753–982", "AD 753–982"],
      [["ಮಾನ್ಯಖೇಟ (ಮಳಖೇಡ)", "Manyakheta (Malkhed)"], ["ದಂತಿದುರ್ಗ", "Dantidurga"], ["ಮೂರನೇ ಗೋವಿಂದ; ನಂತರ ಮೂರನೇ ಕೃಷ್ಣ", "Govinda III; later Krishna III"], ["ಎಲ್ಲೋರಾದ ಕೈಲಾಸನಾಥ (ಮೊದಲನೇ ಕೃಷ್ಣ). ಅಮೋಘವರ್ಷನ ಕಾಲದ 'ಕವಿರಾಜಮಾರ್ಗ'. ಕನೌಜ್‌ಗಾಗಿ ತ್ರಿಕೋನ ಹೋರಾಟ.", "Kailasanatha at Ellora (Krishna I). Kavirajamarga of Amoghavarsha's time. Tripartite struggle for Kannauj."]],
      ["ಮುಖ್ಯ ಪ್ರದೇಶ", "Core territory"], ["ದಂಡಯಾತ್ರೆ ತಲುಪಿದ ವ್ಯಾಪ್ತಿ: ಕನೌಜ್‌ನಿಂದ ಕನ್ಯಾಕುಮಾರಿ", "Reach of campaigns: Kannauj to Cape Comorin"], "Malkhed|Ellora|Kannauj|Takkolam|Pattadakal"),
    kalyana: hist("kalyana", "👑", "ಕಲ್ಯಾಣ ಚಾಲುಕ್ಯರು", "Kalyana Chalukyas", ["#D9B45B", "#F1E3B6"], ["ಕ್ರಿ.ಶ. 973–1189", "AD 973–1189"],
      [["ಮಾನ್ಯಖೇಟ, ನಂತರ ಕಲ್ಯಾಣ (ಬಸವಕಲ್ಯಾಣ)", "Manyakheta, then Kalyana (Basavakalyan)"], ["ಎರಡನೇ ತೈಲಪ", "Tailapa II"], ["ಆರನೇ ವಿಕ್ರಮಾದಿತ್ಯ", "Vikramaditya VI"], ["ಚಾಲುಕ್ಯ ವಿಕ್ರಮ ಶಕೆ (1076). ಬಿಲ್ಹಣನ 'ವಿಕ್ರಮಾಂಕದೇವಚರಿತ'. ಲಕ್ಕುಂಡಿ ಮತ್ತು ಇಟಗಿ ದೇವಾಲಯಗಳು.", "Chalukya Vikrama era (1076). Bilhana's Vikramankadevacharita. Temples at Lakkundi and Itagi."]],
      ["ನರ್ಮದೆಯಿಂದ ಕಾವೇರಿವರೆಗಿನ ಡೆಕ್ಕನ್", "Deccan between the Narmada and the Kaveri"], ["ವೆಂಗಿ: ಚೋಳರೊಂದಿಗೆ ವಿವಾದ", "Vengi: contested with the Cholas"], "Malkhed|Basavakalyan|Lakkundi|Itagi|Annigeri"),
    hoysala: hist("hoysala", "👑", "ಹೊಯ್ಸಳರು", "Hoysalas", ["#6FAE9E", "#CBE5DD"], ["ಸು. 11ನೇ ಶತಮಾನ – 1346", "c. 11th century – 1346"],
      [["ಸೊಸೆವೂರು, ಬೇಲೂರು, ದ್ವಾರಸಮುದ್ರ (ಹಳೇಬೀಡು)", "Sosevuru, Belur, Dwarasamudra (Halebidu)"], ["ದಂತಕಥೆಯ ಸಳ", "Sala, in legend"], ["ವಿಷ್ಣುವರ್ಧನ; ಎರಡನೇ ವೀರಬಲ್ಲಾಳ", "Vishnuvardhana; Veera Ballala II"], ["ವಿಷ್ಣುವರ್ಧನ 1117ರ ಸುಮಾರಿಗೆ ಚೋಳರಿಂದ ಗಂಗವಾಡಿ ಗೆದ್ದ. UNESCO 2023: ಬೇಲೂರು, ಹಳೇಬೀಡು, ಸೋಮನಾಥಪುರ.", "Vishnuvardhana won Gangavadi from the Cholas about 1117. UNESCO 2023: Belur, Halebidu, Somanathapura."]],
      ["ಮೂಲ ಪ್ರದೇಶ", "Heartland"], ["ಹೆಚ್ಚಿನ ವ್ಯಾಪ್ತಿ: ಕೃಷ್ಣಾದಿಂದ ಕಾವೇರಿ ಕಣಿವೆ", "Wider extent: Krishna to the Kaveri valley"], "Angadi|Belur|Halebidu|Somanathapura|Tiruvannamalai|Shravanabelagola"),
    vijaya: hist("vijaya", "👑", "ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ", "Vijayanagara Empire", ["#E0A93F"], ["ಕ್ರಿ.ಶ. 1336–1646", "AD 1336–1646"],
      [["ವಿಜಯನಗರ (ಹಂಪಿ); 1565ರ ನಂತರ ಪೆನುಕೊಂಡ, ಚಂದ್ರಗಿರಿ, ವೆಲ್ಲೂರು", "Vijayanagara (Hampi); after 1565 Penukonda, Chandragiri, Vellore"], ["ಮೊದಲನೇ ಹರಿಹರ ಮತ್ತು ಬುಕ್ಕ", "Harihara I and Bukka I"], ["ಕೃಷ್ಣದೇವರಾಯ (1509–1529)", "Krishnadevaraya (1509–1529)"], ["ನಾಲ್ಕು ವಂಶ: ಸಂಗಮ, ಸಾಳುವ, ತುಳುವ, ಅರವೀಡು. ರಾಯಚೂರು ಯುದ್ಧ 1520; ತಾಳಿಕೋಟೆ 1565.", "Four dynasties: Sangama, Saluva, Tuluva, Aravidu. Battle of Raichur 1520; Talikota 1565."]],
      ["ಕೃಷ್ಣದೇವರಾಯನ ಕಾಲ: ಕೃಷ್ಣಾ ನದಿಯ ದಕ್ಷಿಣ", "Under Krishnadevaraya: south of the Krishna"], null, "Hampi|Talikota|Penukonda|Chandragiri|Vellore")
  };

  window.MAP_PRO_TOPICS = {
    ka: [
      { id: "soils", ic: "🟤", kn: "ಮಣ್ಣಿನ ವಿಧಗಳು", en: "Soils", src: BOOK_KA, cls: [
        { k: "black", c: "#6B625C", kn: "ಕಪ್ಪು ಮಣ್ಣು", en: "Black soil", f: ["ಡೆಕ್ಕನ್ ಬಸಾಲ್ಟ್ ಶಿಲೆಯಿಂದ; ತೇವ ಹಿಡಿದಿಡುತ್ತದೆ, ಒಣಗಿದಾಗ ಬಿರುಕು ಬಿಡುತ್ತದೆ. ಹತ್ತಿ, ಜೋಳ, ತೊಗರಿ.", "From Deccan basalt; holds moisture and cracks when dry. Cotton, jowar, tur."] },
        { k: "red", c: "#DB8A62", kn: "ಕೆಂಪು ಮಣ್ಣು", en: "Red soil", f: ["ಗ್ರಾನೈಟ್ ಮತ್ತು ನೈಸ್ ಶಿಲೆಯಿಂದ; ಕಬ್ಬಿಣದ ಆಕ್ಸೈಡ್‌ನಿಂದ ಕೆಂಪು. ರಾಗಿ, ಶೇಂಗಾ.", "From granite and gneiss; red from iron oxide. Ragi, groundnut."] },
        { k: "mixed", c: "#A98570", kn: "ಕೆಂಪು–ಕಪ್ಪು ಮಿಶ್ರ", en: "Mixed red & black", f: ["ಎರಡೂ ಮಣ್ಣು ಅಕ್ಕಪಕ್ಕ ಸಿಗುವ ಮಧ್ಯ ಕರ್ನಾಟಕದ ಪಟ್ಟಿ. ಮೆಕ್ಕೆಜೋಳ, ಹತ್ತಿ.", "Central Karnataka belt where both soils lie side by side. Maize, cotton."] },
        { k: "laterite", c: "#B4553A", kn: "ಜಂಬಿಟ್ಟಿಗೆ ಮಣ್ಣು", en: "Laterite", f: ["ಹೆಚ್ಚು ಮಳೆ ಮತ್ತು ಶಾಖದಲ್ಲಿ ಸಿಲಿಕಾ ತೊಳೆದುಹೋಗಿ ಕಬ್ಬಿಣ, ಅಲ್ಯೂಮಿನಿಯಂ ಉಳಿಯುತ್ತದೆ. ಬೀದರ್ ಪ್ರಸ್ಥಭೂಮಿ.", "Heat and heavy rain wash out silica, leaving iron and aluminium. Bidar plateau."] },
        { k: "forest", c: "#8A9A55", kn: "ಘಟ್ಟದ ಅರಣ್ಯ ಮಣ್ಣು", en: "Forest soil of the Ghats", f: ["ಜೈವಿಕ ಅಂಶ ಹೆಚ್ಚಿರುವ ಕೆಂಪು–ಜಂಬಿಟ್ಟಿಗೆ ಮಣ್ಣು. ಕಾಫಿ, ಏಲಕ್ಕಿ, ಕಾಳುಮೆಣಸು.", "Red-lateritic soil rich in organic matter. Coffee, cardamom, pepper."] },
        { k: "alluvial", c: "#E2CB82", kn: "ಕರಾವಳಿ ಮೆಕ್ಕಲು", en: "Coastal alluvium", f: ["ನದಿ ಮತ್ತು ಸಮುದ್ರ ತಂದ ಮರಳು ಮಿಶ್ರಿತ ಮಣ್ಣು. ಭತ್ತ, ತೆಂಗು, ಅಡಿಕೆ.", "Sandy soil laid down by rivers and sea. Rice, coconut, arecanut."] }] },
      { id: "climate", ic: "🌤", kn: "ವಾಯುಗುಣ ವಲಯಗಳು", en: "Climate zones", src: BOOK_KA, cls: [
        { k: "coast", c: "#8FC7C9", kn: "ಕರಾವಳಿ", en: "Coast", f: ["ಉಷ್ಣ–ಆರ್ದ್ರ ಮಾನ್ಸೂನ್ ವಾಯುಗುಣ (ಕೊಪ್ಪೆನ್ Am); ಜೂನ್–ಸೆಪ್ಟೆಂಬರ್‌ನಲ್ಲಿ ಭಾರಿ ಮಳೆ.", "Hot, humid monsoon climate (Köppen Am); very heavy rain from June to September."] },
        { k: "malnad", c: "#6FA67F", kn: "ಮಲೆನಾಡು", en: "Malnad", f: ["ಪಶ್ಚಿಮ ಘಟ್ಟ ಮಾರುತವನ್ನು ತಡೆದು ಆರೋಹ ಮಳೆ ತರುತ್ತದೆ; ತಂಪು. ಆಗುಂಬೆ ಪ್ರಸಿದ್ಧ.", "The Western Ghats force the winds up and bring orographic rain; cool. Agumbe is well known."] },
        { k: "north", c: "#E8BF85", kn: "ಉತ್ತರ ಒಳನಾಡು", en: "North interior", f: ["ಮಳೆನೆರಳಿನ ಅರೆಶುಷ್ಕ ಪ್ರದೇಶ (BSh); ಬೇಸಿಗೆ ಅತಿ ಬಿಸಿ.", "Semi-arid rain-shadow region (BSh); very hot summers."] },
        { k: "south", c: "#DAD79F", kn: "ದಕ್ಷಿಣ ಒಳನಾಡು", en: "South interior", f: ["ಸವನ್ನಾ ವಾಯುಗುಣ (Aw); ಎತ್ತರದ ಕಾರಣ ಹಿತಕರ. ಎರಡೂ ಮಾನ್ಸೂನ್‌ಗಳಿಂದ ಮಳೆ.", "Savanna climate (Aw), pleasant because of height. Gets rain from both monsoons."] }] },
      { id: "rain", ic: "🌧", kn: "ವಾರ್ಷಿಕ ಮಳೆ", en: "Annual rainfall", src: ["ಜಿಲ್ಲಾ ಸರಾಸರಿಯ ವಿಶಾಲ ವರ್ಗಗಳು (ಅಂದಾಜು): ದಕ್ಷ ಕರ್ನಾಟಕ ಭೂಗೋಳ ಪುಸ್ತಕ, 2026. ಜಿಲ್ಲೆಯೊಳಗೆ ವ್ಯತ್ಯಾಸ ಹೆಚ್ಚು.", "Broad bands of district averages (approximate): Daksha Karnataka Geography book, 2026. Rainfall varies a lot within a district."], cls: [
        { k: "r3", c: "#3F87B5", kn: "2,000 ಮಿ.ಮೀ ಮೇಲೆ", en: "Over 2,000 mm", r: ["Udupi", "Dakshina Kannada", "Uttara Kannada", "Kodagu"], f: ["ನೈಋತ್ಯ ಮಾನ್ಸೂನ್ ನೇರವಾಗಿ ತಾಕುವ ಕರಾವಳಿ ಮತ್ತು ಕೊಡಗು. ಉಡುಪಿ ಅತಿ ಹೆಚ್ಚು ಮಳೆಯ ಜಿಲ್ಲೆ.", "Coast and Kodagu, hit directly by the south-west monsoon. Udupi is the wettest district."] },
        { k: "r2", c: "#8FC3DA", kn: "1,100–2,000 ಮಿ.ಮೀ", en: "1,100–2,000 mm", r: ["Shivamogga", "Chikkamagaluru"], f: ["ಘಟ್ಟದ ಪಶ್ಚಿಮ ಭಾಗದಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು, ಪೂರ್ವಕ್ಕೆ ಹೋದಂತೆ ಬೇಗ ಕಡಿಮೆ.", "Very heavy in the Ghats to the west, dropping quickly to the east."] },
        { k: "r1", c: "#CFE0B4", kn: "700–1,100 ಮಿ.ಮೀ", en: "700–1,100 mm", r: ["Hassan", "Bengaluru Urban", "Bengaluru Rural", "Bengaluru South", "Bidar", "Belagavi", "Haveri", "Mysuru", "Kalaburagi", "Dharwad", "Yadgir", "Chamarajanagara", "Kolar", "Chikkaballapura", "Mandya"], f: ["ಒಳನಾಡಿನ ಮಧ್ಯಮ ಮಳೆ; ಕೆರೆ ಮತ್ತು ಕಾಲುವೆ ನೀರಾವರಿ ಮುಖ್ಯ.", "Moderate inland rain; tank and canal irrigation matter."] },
        { k: "r0", c: "#EBCB92", kn: "ಸುಮಾರು 700 ಮಿ.ಮೀ ಅಥವಾ ಕಡಿಮೆ", en: "About 700 mm or less", r: ["Tumakuru", "Davanagere", "Gadag", "Raichur", "Ballari", "Vijayanagara", "Koppal", "Vijayapura", "Chitradurga", "Bagalkote"], f: ["ಪಶ್ಚಿಮ ಘಟ್ಟದ ಮಳೆನೆರಳು; ಬರ ಸಾಮಾನ್ಯ. ಚಿತ್ರದುರ್ಗ ಅತಿ ಕಡಿಮೆ ಮಳೆಯ ಜಿಲ್ಲೆ.", "Rain shadow of the Western Ghats; drought is common. Chitradurga is the driest district."] }] },
      { id: "agro", ic: "🧭", kn: "ಕೃಷಿ–ವಾಯುಗುಣ ವಲಯಗಳು", en: "Agro-climatic zones", src: ["ರಾಜ್ಯದ 10 ವಲಯಗಳ ಸರಳೀಕೃತ ನಕ್ಷೆ: ದಕ್ಷ ಕರ್ನಾಟಕ ಭೂಗೋಳ ಪುಸ್ತಕ, 2026. ಮೂಲ ವಲಯಗಳು ತಾಲ್ಲೂಕು ಮಟ್ಟದವು; ಇಲ್ಲಿ ಜಿಲ್ಲೆಯ ಪ್ರಧಾನ ವಲಯ ಮಾತ್ರ.", "Simplified map of the state's 10 zones: Daksha Karnataka Geography book, 2026. The real zones follow taluks; this shows each district's main zone."], cls: [
        ["z1", "#C7A7D6", "1. ಈಶಾನ್ಯ ಪರಿವರ್ತನಾ", "1. North-eastern transition"], ["z2", "#E9B98A", "2. ಈಶಾನ್ಯ ಒಣ", "2. North-eastern dry"], ["z3", "#F1D79A", "3. ಉತ್ತರ ಒಣ", "3. Northern dry"], ["z4", "#DDB49A", "4. ಮಧ್ಯ ಒಣ", "4. Central dry"], ["z5", "#CFA37A", "5. ಪೂರ್ವ ಒಣ", "5. Eastern dry"],
        ["z6", "#D6D38A", "6. ದಕ್ಷಿಣ ಒಣ", "6. Southern dry"], ["z7", "#B6D49A", "7. ದಕ್ಷಿಣ ಪರಿವರ್ತನಾ", "7. Southern transition"], ["z8", "#93C7A4", "8. ಉತ್ತರ ಪರಿವರ್ತನಾ", "8. Northern transition"], ["z9", "#5F9B70", "9. ಗುಡ್ಡಗಾಡು", "9. Hilly"], ["z10", "#8FC7D4", "10. ಕರಾವಳಿ", "10. Coastal"]
      ].map(function (z) { return { k: z[0], c: z[1], kn: z[2], en: z[3] }; }) },
      { id: "food", ic: "🌾", kn: "ಮುಖ್ಯ ಆಹಾರ ಬೆಳೆ", en: "Main food crop", src: ["ಸರಳೀಕೃತ: ಪ್ರತಿ ಜಿಲ್ಲೆಯ ಗುರುತಿನ ಆಹಾರ ಬೆಳೆ, ದಕ್ಷ ಕರ್ನಾಟಕ ಭೂಗೋಳ ಪುಸ್ತಕ, 2026. ಎಲ್ಲ ಜಿಲ್ಲೆಗಳಲ್ಲೂ ಹಲವು ಬೆಳೆಗಳಿವೆ.", "Simplified: the food crop each district is known for, Daksha Karnataka Geography book, 2026. Every district grows several crops."], cls: [
        { k: "rice", c: "#7DB386", kn: "ಭತ್ತ", en: "Rice", r: ["Udupi", "Dakshina Kannada", "Uttara Kannada", "Kodagu", "Shivamogga", "Mandya", "Raichur", "Koppal", "Mysuru"], f: ["ಹೆಚ್ಚು ಮಳೆ ಅಥವಾ ಕಾಲುವೆ ನೀರು ಬೇಕು: ಕರಾವಳಿ, ಮಲೆನಾಡು, ಕಾವೇರಿ ಮತ್ತು ತುಂಗಭದ್ರಾ ಅಚ್ಚುಕಟ್ಟು.", "Needs heavy rain or canal water: coast, Malnad, and the Kaveri and Tungabhadra command areas."] },
        { k: "ragi", c: "#CF9A6C", kn: "ರಾಗಿ", en: "Ragi", r: ["Tumakuru", "Hassan", "Bengaluru Rural", "Bengaluru Urban", "Bengaluru South", "Kolar", "Chikkaballapura", "Chamarajanagara", "Chikkamagaluru"], f: ["ಕೆಂಪು ಮಣ್ಣು ಮತ್ತು ಮಧ್ಯಮ ಮಳೆಗೆ ಹೊಂದುವ ಸಿರಿಧಾನ್ಯ; ದಕ್ಷಿಣ ಒಳನಾಡಿನ ಮುಖ್ಯ ಆಹಾರ.", "Millet suited to red soil and moderate rain; staple of the south interior."] },
        { k: "jowar", c: "#E9CF7E", kn: "ಜೋಳ", en: "Jowar", r: ["Vijayapura", "Bagalkote", "Belagavi", "Dharwad", "Gadag"], f: ["ಕಪ್ಪು ಮಣ್ಣಿನ ಒಣ ಬೇಸಾಯ; ಹಿಂಗಾರಿನ ಬಿಳಿಜೋಳ ಪ್ರಸಿದ್ಧ.", "Dry farming on black soil; known for white rabi jowar."] },
        { k: "maize", c: "#F0AE62", kn: "ಮೆಕ್ಕೆಜೋಳ", en: "Maize", r: ["Davanagere", "Haveri", "Chitradurga", "Ballari", "Vijayanagara"], f: ["ಮಧ್ಯ ಕರ್ನಾಟಕ; ಕೋಳಿ–ಪಶು ಆಹಾರ ಮತ್ತು ಪಿಷ್ಟ ಉದ್ಯಮಕ್ಕೆ ಬೇಡಿಕೆ.", "Central Karnataka; used for poultry and cattle feed and starch."] },
        { k: "tur", c: "#B79FCE", kn: "ತೊಗರಿ", en: "Tur", r: ["Kalaburagi", "Bidar", "Yadgir"], f: ["ಕಲಬುರಗಿ 'ತೊಗರಿ ಕಣಜ'; ಕಲಬುರಗಿ ತೊಗರಿಗೆ GI ಮಾನ್ಯತೆ.", "Kalaburagi is the 'tur bowl'; Kalaburagi tur has a GI tag."] }] }
    ],
    in: [
      { id: "soils", ic: "🟤", kn: "ಮಣ್ಣಿನ ವಿಧಗಳು", en: "Soils", src: BOOK_IN, cls: [
        { k: "alluvial", c: "#D9E6A8", kn: "ಮೆಕ್ಕಲು ಮಣ್ಣು", en: "Alluvial soil", f: ["ಗಂಗಾ–ಬ್ರಹ್ಮಪುತ್ರಾ ಬಯಲು, ಕರಾವಳಿ ಮತ್ತು ಮುಖಜ ಭೂಮಿ. ಹಳೆಯದು ಭಾಂಗರ್, ಹೊಸದು ಖಾದರ್. ಗೋಧಿ, ಭತ್ತ, ಕಬ್ಬು.", "Ganga–Brahmaputra plains, coasts and deltas. Old alluvium is bhangar, new is khadar. Wheat, rice, sugarcane."] },
        { k: "black", c: "#7C726A", kn: "ಕಪ್ಪು ಮಣ್ಣು (ರೇಗುರ್)", en: "Black soil (regur)", f: ["ಡೆಕ್ಕನ್ ಟ್ರ್ಯಾಪ್ ಬಸಾಲ್ಟ್‌ನಿಂದ; ತೇವ ಹಿಡಿದಿಡುವ ಜೇಡಿ. 'ಹತ್ತಿ ಮಣ್ಣು' ಎಂದೇ ಹೆಸರು.", "From Deccan Trap basalt; moisture-holding clay, also called 'cotton soil'."] },
        { k: "red", c: "#DE957F", kn: "ಕೆಂಪು ಮತ್ತು ಹಳದಿ", en: "Red & yellow soil", f: ["ಹಳೆಯ ಸ್ಫಟಿಕ ಶಿಲೆಗಳಿಂದ; ಕಬ್ಬಿಣದಿಂದ ಕೆಂಪು, ನೀರು ಸೇರಿದಾಗ ಹಳದಿ. ಸಾರಜನಕ, ರಂಜಕ ಕಡಿಮೆ.", "From old crystalline rocks; red from iron, yellow when hydrated. Low in nitrogen and phosphorus."] },
        { k: "laterite", c: "#B05A41", kn: "ಜಂಬಿಟ್ಟಿಗೆ", en: "Laterite", f: ["ಹೆಚ್ಚು ಮಳೆ–ಶಾಖದ ಸೋಸುವಿಕೆಯಿಂದ (leaching); ಇಟ್ಟಿಗೆಯಂತೆ ಗಟ್ಟಿಯಾಗುತ್ತದೆ. ಗೋಡಂಬಿ, ರಬ್ಬರ್, ಚಹಾ.", "Formed by leaching under heavy rain and heat; hardens like brick. Cashew, rubber, tea."] },
        { k: "desert", c: "#F2DF9E", kn: "ಮರುಭೂಮಿ ಮಣ್ಣು", en: "Desert soil", f: ["ಪಶ್ಚಿಮ ರಾಜಸ್ಥಾನ; ಮರಳು, ಲವಣ, ಜೈವಿಕ ಅಂಶ ಕಡಿಮೆ. ನೀರಾವರಿಯಿಂದ ಕೃಷಿ ಸಾಧ್ಯ.", "Western Rajasthan; sandy, saline and low in humus. Can be farmed with irrigation."] },
        { k: "mount", c: "#A9BF98", kn: "ಪರ್ವತ / ಅರಣ್ಯ ಮಣ್ಣು", en: "Mountain / forest soil", f: ["ಹಿಮಾಲಯ ಮತ್ತು ಈಶಾನ್ಯ ಬೆಟ್ಟಗಳು; ಎತ್ತರದೊಂದಿಗೆ ಗುಣ ಬದಲಾಗುತ್ತದೆ. ಹಣ್ಣು, ಚಹಾ.", "Himalaya and north-eastern hills; changes with height. Fruit, tea."] }] },
      { id: "rain", ic: "🌧", kn: "ವಾರ್ಷಿಕ ಮಳೆ", en: "Annual rainfall", src: ["ವಲಯಗಳು ಸರಳೀಕೃತ: ದಕ್ಷ ಭಾರತದ ಭೂಗೋಳ ಪುಸ್ತಕ, 2026. ದೇಶದ ಸರಾಸರಿ ವಾರ್ಷಿಕ ಮಳೆ 1,160.1 ಮಿ.ಮೀ (1971–2020): IMD, ಏಪ್ರಿಲ್ 2022.", "Simplified zones: Daksha Indian Geography book, 2026. All-India annual normal 1,160.1 mm (1971–2020): IMD, April 2022."], cls: [
        { k: "r3", c: "#4A90C0", kn: "200 ಸೆಂ.ಮೀ ಮೇಲೆ", en: "Over 200 cm", f: ["ಪಶ್ಚಿಮ ಘಟ್ಟದ ಗಾಳಿಮುಖ, ಮೇಘಾಲಯ ಮತ್ತು ಈಶಾನ್ಯ, ಅಂಡಮಾನ್. ಬೆಟ್ಟಗಳು ತಡೆದ ಮಾರುತದ ಆರೋಹ ಮಳೆ.", "Windward Western Ghats, Meghalaya and the north-east, Andamans. Orographic rain."] },
        { k: "r2", c: "#93CADF", kn: "100–200 ಸೆಂ.ಮೀ", en: "100–200 cm", f: ["ಪೂರ್ವ ಮತ್ತು ಮಧ್ಯ ಭಾರತ; ಭತ್ತದ ಪ್ರದೇಶ.", "Eastern and central India; rice country."] },
        { k: "r1", c: "#CBE3BE", kn: "50–100 ಸೆಂ.ಮೀ", en: "50–100 cm", f: ["ಪಶ್ಚಿಮ ಉ.ಪ್ರ.ದಿಂದ ಗುಜರಾತ್, ಡೆಕ್ಕನ್ ಮಳೆನೆರಳು. ಸಿರಿಧಾನ್ಯ, ಹತ್ತಿ; ಗೋಧಿಗೆ ನೀರಾವರಿ.", "Western UP to Gujarat, and the Deccan rain shadow. Millets, cotton; irrigated wheat."] },
        { k: "r0", c: "#F3E3B5", kn: "50 ಸೆಂ.ಮೀ ಕೆಳಗೆ", en: "Under 50 cm", f: ["ಥಾರ್: ಅರಾವಳಿ ಮಾರುತಕ್ಕೆ ಸಮಾನಾಂತರ. ಲಡಾಖ್: ಹಿಮಾಲಯದ ಮಳೆನೆರಳಿನ ಶೀತ ಮರುಭೂಮಿ.", "Thar: the Aravallis run parallel to the winds. Ladakh: cold desert in the Himalayan rain shadow."] }] },
      mineral("iron", "⛏", "ಕಬ್ಬಿಣದ ಅದಿರು ಉತ್ಪಾದನೆ", "Iron ore output", ["#8E2F16", "#B9532F", "#D98560", "#EDB99D", "#F7E2D5"],
        ["ದೇಶದ ಉತ್ಪಾದನೆ 28.94 ಕೋಟಿ ಟನ್. ಒಡಿಶಾ ಮೊದಲು, ಕರ್ನಾಟಕ ಎರಡನೆಯದು.", "India produced 289.4 million tonnes. Odisha is first, Karnataka second."],
        { "Odisha": 55, "Karnataka": 15.9, "Chhattisgarh": 15.3, "Jharkhand": 6.7, "Maharashtra": 3.9, "Madhya Pradesh": 2.4, "Rajasthan": 0.4, "Goa": 0.3, "Andhra Pradesh": 0.01 }),
      mineral("mn", "⛏", "ಮ್ಯಾಂಗನೀಸ್ ಉತ್ಪಾದನೆ", "Manganese ore output", ["#4B2E83", "#7A5BB0", "#A48ACC", "#CBBBE3", "#EAE3F4"],
        ["ದೇಶದ ಉತ್ಪಾದನೆ 38 ಲಕ್ಷ ಟನ್. ಮಹಾರಾಷ್ಟ್ರ ಮತ್ತು ಮಧ್ಯಪ್ರದೇಶ ಸೇರಿ ಅರ್ಧಕ್ಕಿಂತ ಹೆಚ್ಚು.", "India produced 3.8 million tonnes. Maharashtra and Madhya Pradesh together gave over half."],
        { "Maharashtra": 30.3, "Madhya Pradesh": 26.1, "Karnataka": 16.1, "Odisha": 16, "Andhra Pradesh": 11.3, "Telangana": 0.2, "Rajasthan": 0.1 }),
      mineral("baux", "⛏", "ಬಾಕ್ಸೈಟ್ ಉತ್ಪಾದನೆ", "Bauxite output", ["#A85A00", "#D07F1E", "#E8A650", "#F3CB93", "#FBEBD3"],
        ["ಅಲ್ಯೂಮಿನಿಯಂನ ಅದಿರು. ದೇಶದ ಉತ್ಪಾದನೆ 2.47 ಕೋಟಿ ಟನ್; ಸುಮಾರು ಮುಕ್ಕಾಲು ಭಾಗ ಒಡಿಶಾ.", "The ore of aluminium. India produced 24.7 million tonnes, nearly three-quarters of it in Odisha."],
        { "Odisha": 72.7, "Gujarat": 8.8, "Jharkhand": 7.5, "Maharashtra": 4.5, "Chhattisgarh": 4.3, "Madhya Pradesh": 2.2 }),
      mineral("lime", "⛏", "ಸುಣ್ಣದಕಲ್ಲು ಉತ್ಪಾದನೆ", "Limestone output", ["#37515F", "#56788A", "#86A5B4", "#B6CBD5", "#E1EAEE"],
        ["ಸಿಮೆಂಟ್‌ನ ಮುಖ್ಯ ಕಚ್ಚಾವಸ್ತು. ದೇಶದ ಉತ್ಪಾದನೆ ಸುಮಾರು 45 ಕೋಟಿ ಟನ್; ರಾಜಸ್ಥಾನ ಮೊದಲು.", "Main raw material for cement. India produced about 449 million tonnes; Rajasthan is first."],
        { "Rajasthan": 23.1, "Madhya Pradesh": 13.9, "Andhra Pradesh": 13.2, "Chhattisgarh": 10.9, "Karnataka": 8.9, "Tamil Nadu": 5.6, "Telangana": 5.4, "Gujarat": 5.3, "Maharashtra": 4.6, "Himachal Pradesh": 3, "Meghalaya": 2.5, "Odisha": 2, "Uttar Pradesh": 0.6, "Assam": 0.4, "Jammu and Kashmir": 0.3, "Bihar": 0.2, "Kerala": 0.1 })
    ],
    w: []
  };
  ["kadamba", "ganga", "hoysala"].forEach(function (k) { window.MAP_PRO_TOPICS.ka.push(H[k]); });
  Object.keys(H).forEach(function (k) { window.MAP_PRO_TOPICS.in.push(H[k]); });       /* in time order */
})();
