/* Daksha Map Pro (/maps/pro/): layers and places. Used by map-pro.js and by Pin Drop's "play this layer" (mind-pin.js, #lyr-<map>-<layer>).
   Most places come from Pin Drop (mind-pin-levels.js): a layer lists the level numbers it uses, so news levels appended there
   only need their number added to a "news" layer (levels with a difficulty tag are picked up automatically).
   EXTRA = places only Map Pro has. Place = [name kn, name en, lat, lon, fact kn, fact en]. Check with tools/website/map_pro_check.js + .py
   News pins of the 2026 book maps (map-pro-hbook-ca.js, site[9]) join the "news" layers when that file is loaded. */
(function () {
  /* id, kn, en, icon, colour, Pin Drop levels */
  /* order = order of the buttons: water first, then towns, news, land, history, economy */
  var LAYERS = {
    ka: [
      ["dams", "ಅಣೆಕಟ್ಟುಗಳು", "Dams", "🌊", "#1565C0", [5]],
      ["falls", "ಜಲಪಾತ ಮತ್ತು ಉಗಮ", "Falls & sources", "💧", "#00838F", [6]],
      ["coast", "ಕರಾವಳಿ ಮತ್ತು ದ್ವೀಪ", "Coast & islands", "🏖", "#0277BD", [11]],
      ["hq", "ಜಿಲ್ಲಾ ಕೇಂದ್ರಗಳು", "District HQs", "🏙", "#37474F", [1, 2, 3, 4]],
      ["news", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news", "📰", "#C62828", "news"],
      ["hills", "ಬೆಟ್ಟಗಳು", "Hills & peaks", "⛰", "#6D4C41", [10]],
      ["wild", "ವನ್ಯಜೀವಿ ತಾಣಗಳು", "Wildlife areas", "🐅", "#2E7D32", [9]],
      ["heritage", "ಪರಂಪರೆ ತಾಣಗಳು", "Heritage sites", "🛕", "#A1560B", [7, 8]],
      ["edicts", "ಅಶೋಕನ ಶಾಸನಗಳು", "Ashokan edicts", "📜", "#7B4B94", []],
      ["dynasty", "ಕರ್ನಾಟಕದ ರಾಜವಂಶಗಳು", "Karnataka dynasties", "👑", "#A0522D", []],
      ["industry", "ಕೈಗಾರಿಕೆ ಮತ್ತು ವಿಜ್ಞಾನ", "Industry & science", "🏭", "#AD1457", [12]],
      ["minerals", "ಖನಿಜಗಳು", "Minerals", "⛏", "#795548", []],
      ["energy", "ವಿದ್ಯುತ್ ಕೇಂದ್ರಗಳು", "Power stations", "⚡", "#B26A00", []],
      ["crops", "ಪ್ರಸಿದ್ಧ ಬೆಳೆಗಳು", "Famous crops", "🌱", "#558B2F", []]
    ],
    in: [
      ["lakes", "ಸರೋವರಗಳು", "Lakes", "💧", "#00838F", [17]],
      ["dams", "ಅಣೆಕಟ್ಟುಗಳು", "Dams", "🌊", "#1565C0", [16]],
      ["ports", "ಪ್ರಮುಖ ಬಂದರುಗಳು", "Major ports", "⚓", "#283593", []],
      ["islands", "ದ್ವೀಪ ಮತ್ತು ತುದಿಗಳು", "Islands & extremes", "🏝", "#0277BD", [24]],
      ["caps", "ರಾಜಧಾನಿಗಳು", "Capitals", "🏛", "#37474F", [13, 14, 15]],
      ["news", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news", "📰", "#C62828", "news"],
      ["peaks", "ಶಿಖರಗಳು", "Peaks", "⛰", "#6D4C41", [22]],
      ["passes", "ಕಣಿವೆ ದಾರಿಗಳು", "Mountain passes", "🏔", "#455A64", []],
      ["parks", "ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನಗಳು", "National parks", "🐅", "#2E7D32", [18]],
      ["links", "ಸೇತುವೆ, ರೈಲು ಮತ್ತು ವಿಮಾನ ನಿಲ್ದಾಣ", "Bridges, rail & airports", "🌉", "#00695C", []],
      ["heritage", "ವಿಶ್ವ ಪರಂಪರೆ", "World Heritage", "🛕", "#A1560B", [19]],
      ["indus", "ಸಿಂಧೂ ನಾಗರಿಕತೆ", "Indus sites", "🏺", "#BF360C", []],
      ["edicts", "ಅಶೋಕನ ಶಾಸನಗಳು", "Ashokan edicts", "📜", "#7B4B94", []],
      ["dynasty", "ಕರ್ನಾಟಕದ ರಾಜವಂಶಗಳು", "Karnataka dynasties", "👑", "#A0522D", []],
      ["history", "ಯುದ್ಧ ಮತ್ತು ಸ್ವಾತಂತ್ರ್ಯ ಹೋರಾಟ", "Battles & freedom struggle", "⚔", "#8E2430", [20, 21]],
      ["minerals", "ಖನಿಜಗಳು", "Minerals", "⛏", "#795548", []],
      ["fuel", "ಕಲ್ಲಿದ್ದಲು ಮತ್ತು ತೈಲ", "Coal & oil", "🛢", "#424242", []],
      ["industry", "ಕೈಗಾರಿಕೆಗಳು", "Industries", "🏭", "#AD1457", []],
      ["science", "ಅಣು ಮತ್ತು ಬಾಹ್ಯಾಕಾಶ", "Nuclear & space", "🚀", "#AD1457", [23]],
      ["crops", "ಪ್ರಸಿದ್ಧ ಬೆಳೆಗಳು", "Famous crops", "🌱", "#558B2F", []]
    ],
    w: [
      ["straits", "ಜಲಸಂಧಿ ಮತ್ತು ಕಾಲುವೆ", "Straits & canals", "🚢", "#283593", [27]],
      ["caps", "ರಾಜಧಾನಿಗಳು", "Capitals", "🏛", "#37474F", [25, 26]],
      ["news", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news", "📰", "#C62828", "news"],
      ["nature", "ಭೂಮಿಯ ವಿಶೇಷಗಳು", "Natural wonders", "🌋", "#2E7D32", [28, 29]],
      ["volcano", "ಜ್ವಾಲಾಮುಖಿಗಳು", "Volcanoes", "🔥", "#D84315", []],
      ["hq", "ಸಂಸ್ಥೆಗಳ ಕೇಂದ್ರ", "World bodies", "🏢", "#7B4B94", [30]]
    ]
  };

  /* a Pin Drop place that belongs to a different layer than the rest of its level */
  var MOVE = {
    "ka|Jog Falls": "falls", "in|Lothal": "indus", "in|Dholavira": "indus", "in|Kandla": "ports"
  };
  /* … or to one more layer */
  var ALSO = {
    "in|Kavaratti": "caps", "in|Sri Vijaya Puram": "caps", "in|Sarnath": "edicts", "in|Sanchi": "edicts",
    "in|Deepor Beel": "lakes", "in|Patna Bird Sanctuary": "parks", "in|Tuna Tekra": "ports", "in|Lonar Lake": "lakes", "in|Tso Kar Lake": "lakes", "in|Sheshnag Lake": "lakes", "in|Sukhna Wetland": "lakes",
    "in|Veeranam Lake": "lakes", "in|Bakhira Lake": "lakes", "in|Kuno National Park": "parks", "in|Sriharikota": "science",
    "ka|Bhadra Dam": "dams", "ka|Bhadra Tiger Reserve": "wild", "ka|Lakkundi": "heritage", "ka|Barakuru": "heritage"
  };

  var EXTRA = {
    ka: {
      dynasty: [
        ["ಬನವಾಸಿ", "Banavasi", 14.53, 75.02, "ಕದಂಬರ ರಾಜಧಾನಿ, ವರದಾ ನದಿ ದಡ; ಮಧುಕೇಶ್ವರ ದೇವಾಲಯ.", "Kadamba capital on the Varada; Madhukeshwara temple."],
        ["ತಾಳಗುಂದ", "Talagunda", 14.42, 75.25, "ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ; ಸುಮಾರು ಕ್ರಿ.ಶ. 450ರ ಸ್ತಂಭ ಶಾಸನ ಮಯೂರಶರ್ಮನ ಕಂಚಿ ಪ್ರಸಂಗವನ್ನು ಹೇಳುತ್ತದೆ.", "Shivamogga district; pillar inscription of about AD 450 telling the story of Mayurasharma at Kanchi."],
        ["ಹಲ್ಮಿಡಿ", "Halmidi", 13.24, 75.85, "ಹಾಸನ ಜಿಲ್ಲೆ; ಸುಮಾರು ಕ್ರಿ.ಶ. 450ರ ಶಾಸನ, ಕನ್ನಡದ ಅತಿ ಹಳೆಯ ಪೂರ್ಣ ಶಾಸನಗಳಲ್ಲಿ ಪ್ರಸಿದ್ಧ; ಕದಂಬರ ಕಾಲ.", "Hassan district; inscription usually dated about AD 450, famous as the earliest full-length Kannada inscription; Kadamba period."],
        ["ಹಲಸಿ", "Halasi", 15.54, 74.6, "ಬೆಳಗಾವಿ ಜಿಲ್ಲೆ; ಕದಂಬರ ಪ್ರಾದೇಶಿಕ ರಾಜಧಾನಿ; ಭೂವರಾಹ ನರಸಿಂಹ ದೇವಾಲಯ.", "Belagavi district; a regional capital of the Kadambas; Bhuvaraha Narasimha temple."],
        ["ಚಂದ್ರವಳ್ಳಿ", "Chandravalli", 14.21, 76.38, "ಚಿತ್ರದುರ್ಗದ ಬಳಿ; ಮಯೂರಶರ್ಮನ ಕಾಲದ ಕೆರೆ ಶಾಸನ.", "Near Chitradurga; reservoir inscription of Mayurasharma's time."],
        ["ಕೋಲಾರ", "Kolar", 13.14, 78.13, "ಕುವಲಾಲಪುರ: ಪಶ್ಚಿಮ ಗಂಗರ ಮೊದಲ ರಾಜಧಾನಿ (ಸುಮಾರು ಕ್ರಿ.ಶ. 350); ನಂತರ ತಲಕಾಡು.", "Kuvalala: first capital of the Western Gangas (about AD 350), before Talakadu."],
        ["ತಲಕಾಡು", "Talakadu", 12.18, 77.03, "ಕಾವೇರಿ ದಡ; ಸುಮಾರು ಕ್ರಿ.ಶ. 390ರಿಂದ ಪಶ್ಚಿಮ ಗಂಗರ ರಾಜಧಾನಿ.", "On the Kaveri; Western Ganga capital from about AD 390."],
        ["ಕಂಬದಹಳ್ಳಿ", "Kambadahalli", 12.87, 76.63, "ಮಂಡ್ಯ ಜಿಲ್ಲೆ; ಗಂಗರ ಕಾಲದ ಪಂಚಕೂಟ ಬಸದಿ.", "Mandya district; Panchakuta Basadi of the Ganga period."],
        ["ಶ್ರವಣಬೆಳಗೊಳ", "Shravanabelagola", 12.86, 76.48, "ಗಂಗರ ಮಂತ್ರಿ ಚಾವುಂಡರಾಯ ಸುಮಾರು ಕ್ರಿ.ಶ. 981ರಲ್ಲಿ ಗೊಮ್ಮಟೇಶ್ವರ ಮೂರ್ತಿ ಸ್ಥಾಪಿಸಿದ.", "The Ganga minister Chavundaraya set up the Gommateshwara statue about AD 981."],
        ["ಬಾದಾಮಿ", "Badami", 15.92, 75.68, "ವಾತಾಪಿ: ಕ್ರಿ.ಶ. 543ರಲ್ಲಿ ಮೊದಲನೇ ಪುಲಕೇಶಿ ಕೋಟೆ ಕಟ್ಟಿದ. ಮಂಗಳೇಶನ ಗುಹಾ ಶಾಸನ 578.", "Vatapi: fortified by Pulakeshin I in AD 543. Cave inscription of Mangalesha, 578."],
        ["ಐಹೊಳೆ", "Aihole", 16.02, 75.88, "ಕ್ರಿ.ಶ. 634: ರವಿಕೀರ್ತಿ ರಚಿಸಿದ ಎರಡನೇ ಪುಲಕೇಶಿಯ ಶಾಸನ (ಮೇಗುಟಿ ಜಿನಾಲಯ).", "AD 634: Ravikirti's inscription of Pulakeshin II at the Meguti Jain temple."],
        ["ಪಟ್ಟದಕಲ್ಲು", "Pattadakal", 15.95, 75.82, "ಎರಡನೇ ವಿಕ್ರಮಾದಿತ್ಯನ ರಾಣಿ ಲೋಕಮಹಾದೇವಿ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ ಕಟ್ಟಿಸಿದಳು.", "Queen Lokamahadevi of Vikramaditya II built the Virupaksha temple."],
        ["ಮಹಾಕೂಟ", "Mahakuta", 15.94, 75.72, "ಬಾದಾಮಿ ಬಳಿ; ಮಂಗಳೇಶನ ಕಾಲದ ಸ್ತಂಭ ಶಾಸನ (ಸುಮಾರು 595–602).", "Near Badami; pillar inscription of Mangalesha's time (about 595–602)."],
        ["ಮಳಖೇಡ", "Malkhed (Manyakheta)", 17.2, 77.16, "ಕಲಬುರಗಿ ಜಿಲ್ಲೆ; ರಾಷ್ಟ್ರಕೂಟರ ರಾಜಧಾನಿ; ಅಮೋಘವರ್ಷ ನೃಪತುಂಗ; 'ಕವಿರಾಜಮಾರ್ಗ'.", "Kalaburagi district; Rashtrakuta capital; Amoghavarsha Nripatunga and the Kavirajamarga."],
        ["ಬಸವಕಲ್ಯಾಣ", "Basavakalyan", 17.87, 76.95, "ಬೀದರ್ ಜಿಲ್ಲೆ; ಸುಮಾರು 1042ರಲ್ಲಿ ಮೊದಲನೇ ಸೋಮೇಶ್ವರ ರಾಜಧಾನಿಯನ್ನು ಇಲ್ಲಿಗೆ ತಂದ; ಬಸವಣ್ಣನ ಅನುಭವ ಮಂಟಪ.", "Bidar district; Someshvara I moved the Chalukya capital here about 1042; Basavanna's Anubhava Mantapa."],
        ["ಇಟಗಿ", "Itagi", 15.44, 75.96, "ಕೊಪ್ಪಳ ಜಿಲ್ಲೆ; 1112ರ ಮಹಾದೇವ ದೇವಾಲಯ, 'ದೇವಾಲಯಗಳ ಚಕ್ರವರ್ತಿ'.", "Koppal district; Mahadeva temple of 1112, 'emperor among temples'."],
        ["ಲಕ್ಕುಂಡಿ", "Lakkundi", 15.39, 75.72, "ಗದಗ ಜಿಲ್ಲೆ; ಕಲ್ಯಾಣ ಚಾಲುಕ್ಯರ ಕಾಶಿವಿಶ್ವೇಶ್ವರ ದೇವಾಲಯ ಮತ್ತು ಮೆಟ್ಟಿಲು ಬಾವಿಗಳು.", "Gadag district; Kashivishveshvara temple of the Kalyana Chalukyas, and stepwells."],
        ["ಅಣ್ಣಿಗೇರಿ", "Annigeri", 15.43, 75.43, "ಧಾರವಾಡ ಜಿಲ್ಲೆ; ಕಲ್ಯಾಣ ಚಾಲುಕ್ಯರ ಕೊನೆಯ ಕಾಲದ ರಾಜಧಾನಿ; ಅಮೃತೇಶ್ವರ ದೇವಾಲಯ.", "Dharwad district; capital in the last years of the Kalyana Chalukyas; Amruteshwara temple."],
        ["ಅಂಗಡಿ (ಸೊಸೆವೂರು)", "Angadi (Sosevuru)", 13.08, 75.66, "ಚಿಕ್ಕಮಗಳೂರು ಜಿಲ್ಲೆ; ಹೊಯ್ಸಳರ ಮೂಲ ಸ್ಥಳ ಮತ್ತು ಮೊದಲ ರಾಜಧಾನಿ.", "Chikkamagaluru district; home and first capital of the Hoysalas."],
        ["ಬೇಲೂರು", "Belur", 13.16, 75.87, "ವೇಲಾಪುರಿ: ಹೊಯ್ಸಳರ ಆರಂಭದ ರಾಜಧಾನಿ; 1117ರ ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ.", "Velapuri: early Hoysala capital; Chennakeshava temple of 1117."],
        ["ಹಳೇಬೀಡು", "Halebidu", 13.21, 75.99, "ದ್ವಾರಸಮುದ್ರ: 11ನೇ ಶತಮಾನದಿಂದ ಹೊಯ್ಸಳರ ರಾಜಧಾನಿ; 14ನೇ ಶತಮಾನದಲ್ಲಿ ದೆಹಲಿ ಸುಲ್ತಾನರ ದಾಳಿ.", "Dwarasamudra: Hoysala capital from the 11th century; raided by the Delhi Sultanate in the 14th."],
        ["ಆನೆಗೊಂದಿ", "Anegundi", 15.35, 76.49, "ಕೊಪ್ಪಳ ಜಿಲ್ಲೆ, ತುಂಗಭದ್ರೆಯ ಉತ್ತರ ದಡ; ಹಂಪಿಗೂ ಮೊದಲು ವಿಜಯನಗರದ ನೆಲೆ.", "Koppal district, north bank of the Tungabhadra; seat of Vijayanagara before Hampi."],
        ["ಹಂಪಿ", "Hampi", 15.34, 76.46, "1336ರಲ್ಲಿ ಹರಿಹರ–ಬುಕ್ಕರು ಸ್ಥಾಪಿಸಿದ ಸಾಮ್ರಾಜ್ಯದ ರಾಜಧಾನಿ; 1565ರ ತಾಳಿಕೋಟೆ ಯುದ್ಧದ ನಂತರ ನಾಶ.", "Capital of the empire founded by Harihara and Bukka in 1336; destroyed after the battle of Talikota, 1565."],
        ["ಕಲಬುರಗಿ", "Kalaburagi", 17.33, 76.83, "1347ರಲ್ಲಿ ಸ್ಥಾಪನೆಯಾದ ಬಹಮನಿ ರಾಜ್ಯದ ಮೊದಲ ರಾಜಧಾನಿ; ಕೋಟೆಯೊಳಗೆ ಜಾಮಿ ಮಸೀದಿ.", "First capital of the Bahmani kingdom founded in 1347; Jami mosque inside the fort."],
        ["ಬೀದರ್", "Bidar", 17.91, 77.52, "ಅಹ್ಮದ್ ಷಾ ವಲಿ ಬಹಮನಿ ರಾಜಧಾನಿಯನ್ನು ಇಲ್ಲಿಗೆ ತಂದ; ಮಹಮೂದ್ ಗವಾನನ ಮದರಸಾ.", "Ahmad Shah Wali moved the Bahmani capital here; madrasa of Mahmud Gawan."],
        ["ವಿಜಯಪುರ", "Vijayapura", 16.83, 75.71, "ಆದಿಲ್ ಷಾಹಿ ರಾಜಧಾನಿ; ಮೊಹಮ್ಮದ್ ಆದಿಲ್ ಷಾನ ಸಮಾಧಿ ಗೋಲಗುಮ್ಮಟ.", "Adil Shahi capital; Gol Gumbaz is the tomb of Mohammed Adil Shah."],
        ["ಕೆಳದಿ", "Keladi", 14.22, 75.02, "ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ; ಕೆಳದಿ ನಾಯಕರ ಮೊದಲ ರಾಜಧಾನಿ; ರಾಣಿ ಚೆನ್ನಮ್ಮ ಶಿವಾಜಿಯ ಮಗ ರಾಜಾರಾಮನಿಗೆ ಆಶ್ರಯ ನೀಡಿದಳು.", "Shivamogga district; first capital of the Keladi Nayakas; Queen Chennamma sheltered Shivaji's son Rajaram."]
      ],
      minerals: [
        ["ಸಂಡೂರು", "Sandur", 15.09, 76.55, "ಬಳ್ಳಾರಿ ಜಿಲ್ಲೆಯ ಕಬ್ಬಿಣ ಮತ್ತು ಮ್ಯಾಂಗನೀಸ್ ಅದಿರಿನ ಕಣಿವೆ; ಧಾರವಾಡ ಶಿಲಾ ವರ್ಗ.", "Iron and manganese ore valley in Ballari district; Dharwar rocks."],
        ["ಕುದುರೆಮುಖ", "Kudremukh", 13.13, 75.25, "ಮ್ಯಾಗ್ನೆಟೈಟ್ ಕಬ್ಬಿಣದ ಗಣಿ; ಅರಣ್ಯ ರಕ್ಷಣೆಗಾಗಿ ಸುಪ್ರೀಂ ಕೋರ್ಟ್ ಆದೇಶದಂತೆ 2005ರ ಅಂತ್ಯಕ್ಕೆ ಸ್ಥಗಿತ.", "Magnetite iron mine; stopped at the end of 2005 under a Supreme Court order to protect the forest."],
        ["ಬಾಬಾಬುಡನ್‌ಗಿರಿ", "Bababudangiri", 13.42, 75.75, "ಚಿಕ್ಕಮಗಳೂರಿನ ಬೆಟ್ಟ ಶ್ರೇಣಿ; ಕಬ್ಬಿಣದ ಅದಿರಿನ ನಿಕ್ಷೇಪ ಮತ್ತು ಭಾರತದ ಕಾಫಿಯ ತವರು.", "Hill range in Chikkamagaluru; iron ore deposits and the birthplace of Indian coffee."],
        ["ಹಟ್ಟಿ", "Hutti", 16.2, 76.65, "ರಾಯಚೂರು ಜಿಲ್ಲೆ; ಭಾರತದ ಪ್ರಮುಖ ಚಿನ್ನದ ಗಣಿ. 2024–25ರಲ್ಲಿ ದೇಶದ ಬಹುತೇಕ ಚಿನ್ನ ಹಟ್ಟಿ ಗಣಿ ಕಂಪನಿಯದು (IBM).", "Raichur district; India's main gold mine. Hutti Gold Mines produced almost all of India's mined gold in 2024-25 (IBM)."],
        ["ಕೋಲಾರ ಚಿನ್ನದ ಗಣಿ", "Kolar Gold Fields (KGF)", 12.95, 78.27, "ವಿಶ್ವದ ಅತಿ ಆಳದ ಗಣಿಗಳಲ್ಲಿ ಒಂದಾಗಿತ್ತು; 2001ರಲ್ಲಿ ಮುಚ್ಚಿತು.", "Once among the deepest mines in the world; closed in 2001."],
        ["ಇಂಗಳದಾಳ್", "Ingaldhal", 14.18, 76.42, "ಚಿತ್ರದುರ್ಗ ಬಳಿಯ ತಾಮ್ರದ ಅದಿರಿನ ಸ್ಥಳ.", "Copper ore site near Chitradurga."],
        ["ನುಗ್ಗೆಹಳ್ಳಿ", "Nuggehalli", 13.01, 76.47, "ಹಾಸನ ಜಿಲ್ಲೆಯ ಕ್ರೋಮೈಟ್ ನಿಕ್ಷೇಪ.", "Chromite deposit in Hassan district."],
        ["ಶಹಾಬಾದ್", "Shahabad", 17.13, 76.94, "ಕಲಬುರಗಿ ಜಿಲ್ಲೆ; ಸುಣ್ಣದಕಲ್ಲು ಮತ್ತು ನೆಲಹಾಸಿನ 'ಶಹಾಬಾದ್ ಕಲ್ಲು'; ಸಿಮೆಂಟ್ ಉದ್ಯಮ.", "Kalaburagi district; limestone and the 'Shahabad stone' used for floors; cement industry."],
        ["ಇಳಕಲ್", "Ilkal", 15.96, 76.11, "ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ; ಕೆಂಪು–ಗುಲಾಬಿ ಗ್ರಾನೈಟ್. GI ಮಾನ್ಯತೆಯ ಇಳಕಲ್ ಸೀರೆಗೂ ಪ್ರಸಿದ್ಧ.", "Bagalkote district; red-pink granite. Also famous for the GI-tagged Ilkal saree."],
        ["ಕುಂಸಿ", "Kumsi", 14.05, 75.4, "ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆಯ ಹಳೆಯ ಮ್ಯಾಂಗನೀಸ್ ಗಣಿ ಪ್ರದೇಶ.", "Old manganese mining area in Shivamogga district."],
        ["ಮರ್ಲಗಲ್ಲ", "Marlagalla", 12.57, 76.75, "ಮಂಡ್ಯ ಜಿಲ್ಲೆ; ಪರಮಾಣು ಖನಿಜ ನಿರ್ದೇಶನಾಲಯ (AMD) ಲಿಥಿಯಂ ಸಂಪನ್ಮೂಲ ಗುರುತಿಸಿದ ಸ್ಥಳ.", "Mandya district; lithium resources identified by the Atomic Minerals Directorate (AMD)."]
      ],
      energy: [
        ["ಶಿವನಸಮುದ್ರ", "Shivanasamudra", 12.27, 77.17, "1902: ಕಾವೇರಿಯ ಜಲವಿದ್ಯುತ್ ಕೇಂದ್ರ; ಮೊದಲು ಕೆಜಿಎಫ್ ಗಣಿಗೆ ವಿದ್ಯುತ್ ಪೂರೈಕೆ.", "1902: hydro-power station on the Kaveri; first supplied power to the KGF mines."],
        ["ಶರಾವತಿ ವಿದ್ಯುದಾಗಾರ", "Sharavathi power house", 14.23, 74.81, "ಲಿಂಗನಮಕ್ಕಿ ನೀರಿನಿಂದ ನಡೆಯುವ ಜಲವಿದ್ಯುತ್ ಯೋಜನೆ; ಜೋಗದ ಬಳಿ.", "Hydro project fed by Linganamakki, near Jog."],
        ["ನಾಗಝರಿ", "Nagjhari", 15.19, 74.57, "ಕಾಳಿ ನದಿಯ ಜಲವಿದ್ಯುತ್ ಕೇಂದ್ರ; ಉತ್ತರ ಕನ್ನಡ.", "Hydro-power station on the Kali; Uttara Kannada."],
        ["ವಾರಾಹಿ", "Varahi", 13.68, 74.95, "ಕರಾವಳಿ–ಘಟ್ಟದ ಗಡಿಯಲ್ಲಿ ಭೂಗತ ಜಲವಿದ್ಯುತ್ ಕೇಂದ್ರ.", "Underground hydro-power station where the Ghats meet the coast."],
        ["ಶಕ್ತಿನಗರ (RTPS)", "Raichur Thermal Power Station", 16.35, 77.35, "ಕೃಷ್ಣಾ ದಡದ ಕಲ್ಲಿದ್ದಲು ವಿದ್ಯುತ್ ಕೇಂದ್ರ; ರಾಜ್ಯದ ಮೊದಲ ದೊಡ್ಡ ಉಷ್ಣ ಸ್ಥಾವರ (1985).", "Coal power station on the Krishna; the state's first big thermal plant (1985)."],
        ["ಕೂಡಗಿ", "Kudgi", 16.49, 75.84, "ವಿಜಯಪುರ ಜಿಲ್ಲೆ; NTPC ಸೂಪರ್ ಥರ್ಮಲ್ ವಿದ್ಯುತ್ ಕೇಂದ್ರ.", "Vijayapura district; NTPC super thermal power station."],
        ["ಕುಡತಿನಿ (BTPS)", "Ballari Thermal Power Station", 15.19, 76.72, "ಬಳ್ಳಾರಿ ಜಿಲ್ಲೆಯ ಕಲ್ಲಿದ್ದಲು ವಿದ್ಯುತ್ ಕೇಂದ್ರ.", "Coal power station at Kudithini, Ballari district."],
        ["ಕೈಗಾ", "Kaiga", 14.86, 74.44, "ಕಾಳಿ ನದಿ ದಡದ ಅಣು ವಿದ್ಯುತ್ ಕೇಂದ್ರ; ಭಾರಜಲ (PHWR) ರಿಯಾಕ್ಟರ್‌ಗಳು.", "Nuclear power station on the Kali; heavy-water (PHWR) reactors."],
        ["ಪಾವಗಡ ಸೌರ ಪಾರ್ಕ್", "Pavagada Solar Park", 14.25, 77.45, "ತುಮಕೂರು ಜಿಲ್ಲೆ; 2,050 ಮೆಗಾವ್ಯಾಟ್; ರೈತರಿಂದ ಗುತ್ತಿಗೆಗೆ ಪಡೆದ ಜಮೀನು.", "Tumakuru district; 2,050 MW, on land leased from farmers."]
      ],
      industry: [
        ["ತೋರಣಗಲ್ಲು", "Toranagallu", 15.18, 76.66, "ಬಳ್ಳಾರಿ ಜಿಲ್ಲೆ; JSW ವಿಜಯನಗರ ಉಕ್ಕು ಕಾರ್ಖಾನೆ, ಅದಿರಿನ ಸಮೀಪದಲ್ಲೇ.", "Ballari district; JSW Vijayanagar steel plant, close to the ore."],
        ["ದಾಂಡೇಲಿ", "Dandeli", 15.25, 74.62, "ಉತ್ತರ ಕನ್ನಡ; ಕಾಳಿ ನದಿ ದಡದ ಕಾಗದ ಕಾರ್ಖಾನೆ.", "Uttara Kannada; paper mill on the Kali."],
        ["ಬಿಡದಿ", "Bidadi", 12.8, 77.39, "ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಜಿಲ್ಲೆ; ವಾಹನ ಉದ್ಯಮ (ಟೊಯೋಟಾ).", "Bengaluru South district; car industry (Toyota)."],
        ["ಗುಬ್ಬಿ", "Gubbi", 13.31, 76.94, "ತುಮಕೂರು ಜಿಲ್ಲೆ; HAL ಹೆಲಿಕಾಪ್ಟರ್ ಕಾರ್ಖಾನೆ, 2023ರಲ್ಲಿ ಉದ್ಘಾಟನೆ.", "Tumakuru district; HAL helicopter factory, opened in 2023."],
        ["ಸೇಡಂ", "Sedam", 17.18, 77.28, "ಕಲಬುರಗಿ ಜಿಲ್ಲೆ; ಸುಣ್ಣದಕಲ್ಲು ಆಧಾರಿತ ಸಿಮೆಂಟ್ ಕಾರ್ಖಾನೆಗಳು.", "Kalaburagi district; cement plants based on local limestone."],
        ["ಚನ್ನಪಟ್ಟಣ", "Channapatna", 12.65, 77.21, "'ಗೊಂಬೆಗಳ ನಗರ'; GI ಮಾನ್ಯತೆಯ ಮರದ ಅರಗಿನ ಗೊಂಬೆಗಳು.", "'Toy town'; GI-tagged lacquered wooden toys."]
      ],
      crops: [
        ["ಗಂಗಾವತಿ", "Gangavathi", 15.43, 76.53, "ಕೊಪ್ಪಳ ಜಿಲ್ಲೆ; ತುಂಗಭದ್ರಾ ನೀರಾವರಿಯ 'ಭತ್ತದ ಕಣಜ'.", "Koppal district; 'rice bowl' irrigated by the Tungabhadra."],
        ["ತಿಪಟೂರು", "Tiptur", 13.26, 76.48, "ತುಮಕೂರು ಜಿಲ್ಲೆ; ತೆಂಗು ಮತ್ತು ಕೊಬ್ಬರಿ ಮಾರುಕಟ್ಟೆ.", "Tumakuru district; coconut and copra market."],
        ["ಶ್ರೀನಿವಾಸಪುರ", "Srinivaspur", 13.34, 78.21, "ಕೋಲಾರ ಜಿಲ್ಲೆ; ಮಾವಿಗೆ ಪ್ರಸಿದ್ಧ.", "Kolar district; famous for mangoes."],
        ["ಬ್ಯಾಡಗಿ", "Byadgi", 14.68, 75.49, "ಹಾವೇರಿ ಜಿಲ್ಲೆ; ಕಡು ಕೆಂಪು ಬಣ್ಣದ GI ಮಾನ್ಯತೆಯ ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ.", "Haveri district; the deep-red, GI-tagged Byadgi chilli."],
        ["ತಿಕೋಟಾ", "Tikota", 16.84, 75.53, "ವಿಜಯಪುರ ಜಿಲ್ಲೆ; ದ್ರಾಕ್ಷಿ ಮತ್ತು ಒಣದ್ರಾಕ್ಷಿ.", "Vijayapura district; grapes and raisins."],
        ["ನಂಜನಗೂಡು", "Nanjangud", 12.12, 76.68, "ಮೈಸೂರು ಜಿಲ್ಲೆ; GI ಮಾನ್ಯತೆಯ ನಂಜನಗೂಡು ರಸಬಾಳೆ.", "Mysuru district; the GI-tagged Nanjangud rasabale banana."],
        ["ಹುಣಸೂರು", "Hunsur", 12.31, 76.29, "ಮೈಸೂರು ಜಿಲ್ಲೆ; ಹೊಗೆಸೊಪ್ಪು (ವರ್ಜೀನಿಯಾ ತಂಬಾಕು) ಪ್ರದೇಶ.", "Mysuru district; Virginia tobacco belt."],
        ["ರಾಮನಗರ", "Ramanagara", 12.72, 77.28, "ರೇಷ್ಮೆಗೂಡಿನ ದೊಡ್ಡ ಮಾರುಕಟ್ಟೆ.", "Large silk cocoon market."]
      ],
      hq: [
        ["ಬೆಂಗಳೂರು", "Bengaluru", 12.97, 77.59, "ರಾಜ್ಯದ ರಾಜಧಾನಿ ಮತ್ತು ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲೆಯ ಕೇಂದ್ರ.", "State capital and headquarters of Bengaluru Urban district."],
        ["ದೇವನಹಳ್ಳಿ", "Devanahalli", 13.25, 77.71, "ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ ಜಿಲ್ಲಾಡಳಿತ ಕಚೇರಿ ಈ ತಾಲ್ಲೂಕಿನಲ್ಲಿದೆ; ಟಿಪ್ಪು ಸುಲ್ತಾನ್ ಜನ್ಮಸ್ಥಳ; ಕೆಂಪೇಗೌಡ ವಿಮಾನ ನಿಲ್ದಾಣ.", "The Bengaluru Rural district offices are in this taluk; birthplace of Tipu Sultan; Kempegowda airport."],
        ["ರಾಮನಗರ", "Ramanagara", 12.72, 77.28, "ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಜಿಲ್ಲೆಯ ಕೇಂದ್ರ (2025ರವರೆಗೆ ರಾಮನಗರ ಜಿಲ್ಲೆ); 'ರೇಷ್ಮೆ ನಗರ'.", "Headquarters of Bengaluru South district (Ramanagara district until 2025); 'Silk City'."],
        ["ಚಿಕ್ಕಬಳ್ಳಾಪುರ", "Chikkaballapura", 13.43, 77.73, "2007ರಲ್ಲಿ ಕೋಲಾರದಿಂದ ಬೇರ್ಪಟ್ಟ ಜಿಲ್ಲೆ; ನಂದಿ ಬೆಟ್ಟ ಹತ್ತಿರ; ಸರ್ ಎಂ.ವಿ. ಜನ್ಮಸ್ಥಳ ಮುದ್ದೇನಹಳ್ಳಿ.", "District carved out of Kolar in 2007; near Nandi Hills; Muddenahalli, birthplace of Sir M.V."],
        ["ಮಂಡ್ಯ", "Mandya", 12.52, 76.90, "ಕಾವೇರಿ ನೀರಾವರಿಯ 'ಸಕ್ಕರೆ ನಾಡು'; 1939ರಲ್ಲಿ ಮೈಸೂರಿನಿಂದ ಬೇರ್ಪಟ್ಟ ಜಿಲ್ಲೆ.", "The Kaveri-irrigated 'sugar land'; district separated from Mysuru in 1939."],
        ["ಧಾರವಾಡ", "Dharwad", 15.46, 75.01, "ಕರ್ನಾಟಕ ವಿಶ್ವವಿದ್ಯಾಲಯ ಮತ್ತು ಕರ್ನಾಟಕ ವಿದ್ಯಾವರ್ಧಕ ಸಂಘದ (1890) ನೆಲೆ; ಏಕೀಕರಣ ಚಳವಳಿಯ ಕೇಂದ್ರ.", "Home of Karnatak University and the Karnataka Vidyavardhaka Sangha (1890); a centre of the unification movement."],
        ["ಬಾಗಲಕೋಟೆ", "Bagalkote", 16.18, 75.70, "ಘಟಪ್ರಭಾ ದಡ; ಆಲಮಟ್ಟಿ ಹಿನ್ನೀರಿನಿಂದ ಹಳೆಯ ನಗರ ಮುಳುಗಡೆಯಾಗಿ ನವನಗರ ನಿರ್ಮಾಣ.", "On the Ghataprabha; Navanagar was built as the old town was submerged by the Almatti backwaters."]
      ],
      dams: [
        ["ಸೂಪಾ ಅಣೆಕಟ್ಟು", "Supa Dam", 15.28, 74.53, "ಕಾಳಿ ನದಿಗೆ ಕಟ್ಟಿದ ಜಲವಿದ್ಯುತ್ ಅಣೆಕಟ್ಟು; ಉತ್ತರ ಕನ್ನಡದ ಜೋಯಿಡಾ ತಾಲ್ಲೂಕು.", "Hydro-power dam on the Kali river; Joida taluk, Uttara Kannada."],
        ["ನಾರಾಯಣಪುರ ಅಣೆಕಟ್ಟು", "Narayanapura Dam", 16.22, 76.35, "ಕೃಷ್ಣಾ ನದಿಯ ಬಸವ ಸಾಗರ ಜಲಾಶಯ; ಆಲಮಟ್ಟಿ ಜೊತೆ ಕೃಷ್ಣಾ ಮೇಲ್ದಂಡೆ ಯೋಜನೆಯ ಭಾಗ.", "Basava Sagara reservoir on the Krishna; part of the Upper Krishna Project with Almatti."],
        ["ಹೇಮಾವತಿ ಅಣೆಕಟ್ಟು", "Hemavathi Dam", 12.82, 76.05, "ಹಾಸನ ಜಿಲ್ಲೆಯ ಗೊರೂರಿನಲ್ಲಿದೆ; ಕಾವೇರಿಯ ಉಪನದಿಗೆ ಅಡ್ಡಲಾಗಿ.", "At Gorur in Hassan district, across a tributary of the Kaveri."],
        ["ಹಾರಂಗಿ ಅಣೆಕಟ್ಟು", "Harangi Dam", 12.49, 75.91, "ಕೊಡಗಿನ ಕುಶಾಲನಗರ ಬಳಿ; ಹಾರಂಗಿ ಕಾವೇರಿಯ ಉಪನದಿ.", "Near Kushalanagar in Kodagu; the Harangi is a tributary of the Kaveri."],
        ["ವಾಣಿ ವಿಲಾಸ ಸಾಗರ", "Vani Vilasa Sagara", 13.89, 76.47, "ವೇದಾವತಿ ನದಿಗೆ ಮೈಸೂರು ಒಡೆಯರ ಕಾಲದಲ್ಲಿ (1907) ಕಟ್ಟಿದ ಅಣೆಕಟ್ಟು – ಮಾರಿಕಣಿವೆ; ಹಿರಿಯೂರು, ಚಿತ್ರದುರ್ಗ.", "Marikanive: dam on the Vedavathi built under the Mysore Wadiyars (1907); Hiriyur, Chitradurga."],
        ["ಹಿಡಕಲ್ ಅಣೆಕಟ್ಟು", "Hidkal Dam", 16.15, 74.64, "ಘಟಪ್ರಭಾ ನದಿಯ ರಾಜಾ ಲಖಮಗೌಡ ಜಲಾಶಯ; ಬೆಳಗಾವಿ ಜಿಲ್ಲೆ.", "Raja Lakhamagouda reservoir on the Ghataprabha; Belagavi district."],
        ["ನವಿಲುತೀರ್ಥ ಅಣೆಕಟ್ಟು", "Navilutirtha Dam", 15.82, 75.10, "ಮಲಪ್ರಭಾ ನದಿಯ ರೇಣುಕಾ ಸಾಗರ; ಸವದತ್ತಿ ಬಳಿ, ಬೆಳಗಾವಿ ಜಿಲ್ಲೆ.", "Renuka Sagara on the Malaprabha; near Savadatti, Belagavi district."]
      ],
      edicts: [
        ["ಮಸ್ಕಿ", "Maski", 15.96, 76.64, "1915ರಲ್ಲಿ ಪತ್ತೆ; ಶಾಸನದಲ್ಲಿ 'ಅಶೋಕ' ಎಂಬ ಹೆಸರು ಸ್ಪಷ್ಟವಾಗಿ ಕಂಡ ಮೊದಲ ಶಾಸನ. ರಾಯಚೂರು ಜಿಲ್ಲೆ.", "Found in 1915; the first edict seen to carry the name 'Ashoka' itself. Raichur district."],
        ["ಬ್ರಹ್ಮಗಿರಿ", "Brahmagiri", 14.81, 76.80, "1892ರಲ್ಲಿ ಬಿ.ಎಲ್. ರೈಸ್ ಪತ್ತೆ ಹಚ್ಚಿದರು. ಸಿದ್ದಾಪುರ, ಜಟಿಂಗ ರಾಮೇಶ್ವರ ಶಾಸನಗಳೂ ಹತ್ತಿರವೇ ಇವೆ; 'ಇಸಿಲ'ದ ಮಹಾಮಾತ್ರರಿಗೆ ಆದೇಶ. ಚಿತ್ರದುರ್ಗ ಜಿಲ್ಲೆ.", "Found by B.L. Rice in 1892; the Siddapura and Jatinga Rameshwara edicts are close by. Addressed to the officers of 'Isila'. Chitradurga district."],
        ["ನಿಟ್ಟೂರು", "Nittur", 15.55, 76.83, "ಬಳ್ಳಾರಿ ಜಿಲ್ಲೆಯ ಕಿರು ಶಿಲಾ ಶಾಸನ; ಇಲ್ಲಿಯೂ 'ಅಶೋಕ' ಹೆಸರಿದೆ.", "Minor rock edict in Ballari district; it also carries the name 'Ashoka'."],
        ["ಉಡೇಗೋಳಂ", "Udegolam", 15.52, 76.83, "ಬಳ್ಳಾರಿ ಜಿಲ್ಲೆ; 'ರಾಜ ಅಶೋಕ' ಹೆಸರಿರುವ ಕಿರು ಶಿಲಾ ಶಾಸನ.", "Ballari district; minor rock edict naming 'Raja Ashoka'."],
        ["ಕೊಪ್ಪಳ (ಗವಿಮಠ, ಪಾಲ್ಕಿಗುಂಡು)", "Koppal (Gavimath, Palkigundu)", 15.34, 76.15, "ಒಂದೇ ಊರಿನ ಎರಡು ಬೆಟ್ಟಗಳಲ್ಲಿ ಎರಡು ಕಿರು ಶಿಲಾ ಶಾಸನಗಳು; ಪ್ರಾಚೀನ 'ಕೊಪಣ' ಜೈನ ಕ್ಷೇತ್ರ.", "Two minor rock edicts on two hills of the same town; ancient 'Kopana', a Jain centre."],
        ["ಸನ್ನತಿ", "Sannati", 16.83, 76.93, "ಭೀಮಾ ನದಿ ದಡ, ಕಲಬುರಗಿ ಜಿಲ್ಲೆ; ಚಂದ್ರಲಾಂಬಾ ದೇವಾಲಯದಲ್ಲಿ ಶಾಸನದ ಕಲ್ಲು ಪತ್ತೆ. ಹತ್ತಿರದ ಕನಗನಹಳ್ಳಿ ಸ್ತೂಪದಲ್ಲಿ 'ರಾಯೊ ಅಶೋಕ' ಎಂದು ಬರೆದ ಶಿಲ್ಪ.", "On the Bhima, Kalaburagi district; an edict slab was found in the Chandralamba temple. The nearby Kanaganahalli stupa has a sculpture labelled 'Rayo Asoko'."]
      ]
    },
    in: {
      dynasty: [
        ["ಬನವಾಸಿ", "Banavasi", 14.53, 75.02, "ಕದಂಬರ ರಾಜಧಾನಿ, ವರದಾ ನದಿ ದಡ; ಮಧುಕೇಶ್ವರ ದೇವಾಲಯ.", "Kadamba capital on the Varada; Madhukeshwara temple."],
        ["ತಾಳಗುಂದ", "Talagunda", 14.42, 75.25, "ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ; ಸುಮಾರು ಕ್ರಿ.ಶ. 450ರ ಸ್ತಂಭ ಶಾಸನ ಮಯೂರಶರ್ಮನ ಕಂಚಿ ಪ್ರಸಂಗವನ್ನು ಹೇಳುತ್ತದೆ.", "Shivamogga district; pillar inscription of about AD 450 telling the story of Mayurasharma at Kanchi."],
        ["ಹಲ್ಮಿಡಿ", "Halmidi", 13.24, 75.85, "ಹಾಸನ ಜಿಲ್ಲೆ; ಸುಮಾರು ಕ್ರಿ.ಶ. 450ರ ಶಾಸನ, ಕನ್ನಡದ ಅತಿ ಹಳೆಯ ಪೂರ್ಣ ಶಾಸನಗಳಲ್ಲಿ ಪ್ರಸಿದ್ಧ; ಕದಂಬರ ಕಾಲ.", "Hassan district; inscription usually dated about AD 450, famous as the earliest full-length Kannada inscription; Kadamba period."],
        ["ಹಲಸಿ", "Halasi", 15.54, 74.6, "ಬೆಳಗಾವಿ ಜಿಲ್ಲೆ; ಕದಂಬರ ಪ್ರಾದೇಶಿಕ ರಾಜಧಾನಿ; ಭೂವರಾಹ ನರಸಿಂಹ ದೇವಾಲಯ.", "Belagavi district; a regional capital of the Kadambas; Bhuvaraha Narasimha temple."],
        ["ಕೋಲಾರ", "Kolar", 13.14, 78.13, "ಕುವಲಾಲಪುರ: ಪಶ್ಚಿಮ ಗಂಗರ ಮೊದಲ ರಾಜಧಾನಿ (ಸುಮಾರು ಕ್ರಿ.ಶ. 350); ನಂತರ ತಲಕಾಡು.", "Kuvalala: first capital of the Western Gangas (about AD 350), before Talakadu."],
        ["ತಲಕಾಡು", "Talakadu", 12.18, 77.03, "ಕಾವೇರಿ ದಡ; ಸುಮಾರು ಕ್ರಿ.ಶ. 390ರಿಂದ ಪಶ್ಚಿಮ ಗಂಗರ ರಾಜಧಾನಿ.", "On the Kaveri; Western Ganga capital from about AD 390."],
        ["ಶ್ರವಣಬೆಳಗೊಳ", "Shravanabelagola", 12.86, 76.48, "ಗಂಗರ ಮಂತ್ರಿ ಚಾವುಂಡರಾಯ ಸುಮಾರು ಕ್ರಿ.ಶ. 981ರಲ್ಲಿ ಗೊಮ್ಮಟೇಶ್ವರ ಮೂರ್ತಿ ಸ್ಥಾಪಿಸಿದ.", "The Ganga minister Chavundaraya set up the Gommateshwara statue about AD 981."],
        ["ಬಾದಾಮಿ", "Badami", 15.92, 75.68, "ವಾತಾಪಿ: ಕ್ರಿ.ಶ. 543ರಲ್ಲಿ ಮೊದಲನೇ ಪುಲಕೇಶಿ ಕೋಟೆ ಕಟ್ಟಿದ. ಮಂಗಳೇಶನ ಗುಹಾ ಶಾಸನ 578.", "Vatapi: fortified by Pulakeshin I in AD 543. Cave inscription of Mangalesha, 578."],
        ["ಐಹೊಳೆ", "Aihole", 16.02, 75.88, "ಕ್ರಿ.ಶ. 634: ರವಿಕೀರ್ತಿ ರಚಿಸಿದ ಎರಡನೇ ಪುಲಕೇಶಿಯ ಶಾಸನ (ಮೇಗುಟಿ ಜಿನಾಲಯ).", "AD 634: Ravikirti's inscription of Pulakeshin II at the Meguti Jain temple."],
        ["ಪಟ್ಟದಕಲ್ಲು", "Pattadakal", 15.95, 75.82, "ಎರಡನೇ ವಿಕ್ರಮಾದಿತ್ಯನ ರಾಣಿ ಲೋಕಮಹಾದೇವಿ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ ಕಟ್ಟಿಸಿದಳು.", "Queen Lokamahadevi of Vikramaditya II built the Virupaksha temple."],
        ["ಮಳಖೇಡ", "Malkhed (Manyakheta)", 17.2, 77.16, "ಕಲಬುರಗಿ ಜಿಲ್ಲೆ; ರಾಷ್ಟ್ರಕೂಟರ ರಾಜಧಾನಿ; ಅಮೋಘವರ್ಷ ನೃಪತುಂಗ; 'ಕವಿರಾಜಮಾರ್ಗ'.", "Kalaburagi district; Rashtrakuta capital; Amoghavarsha Nripatunga and the Kavirajamarga."],
        ["ಬಸವಕಲ್ಯಾಣ", "Basavakalyan", 17.87, 76.95, "ಬೀದರ್ ಜಿಲ್ಲೆ; ಸುಮಾರು 1042ರಲ್ಲಿ ಮೊದಲನೇ ಸೋಮೇಶ್ವರ ರಾಜಧಾನಿಯನ್ನು ಇಲ್ಲಿಗೆ ತಂದ; ಬಸವಣ್ಣನ ಅನುಭವ ಮಂಟಪ.", "Bidar district; Someshvara I moved the Chalukya capital here about 1042; Basavanna's Anubhava Mantapa."],
        ["ಲಕ್ಕುಂಡಿ", "Lakkundi", 15.39, 75.72, "ಗದಗ ಜಿಲ್ಲೆ; ಕಲ್ಯಾಣ ಚಾಲುಕ್ಯರ ಕಾಶಿವಿಶ್ವೇಶ್ವರ ದೇವಾಲಯ ಮತ್ತು ಮೆಟ್ಟಿಲು ಬಾವಿಗಳು.", "Gadag district; Kashivishveshvara temple of the Kalyana Chalukyas, and stepwells."],
        ["ಇಟಗಿ", "Itagi", 15.44, 75.96, "ಕೊಪ್ಪಳ ಜಿಲ್ಲೆ; 1112ರ ಮಹಾದೇವ ದೇವಾಲಯ, 'ದೇವಾಲಯಗಳ ಚಕ್ರವರ್ತಿ'.", "Koppal district; Mahadeva temple of 1112, 'emperor among temples'."],
        ["ಅಂಗಡಿ (ಸೊಸೆವೂರು)", "Angadi (Sosevuru)", 13.08, 75.66, "ಚಿಕ್ಕಮಗಳೂರು ಜಿಲ್ಲೆ; ಹೊಯ್ಸಳರ ಮೂಲ ಸ್ಥಳ ಮತ್ತು ಮೊದಲ ರಾಜಧಾನಿ.", "Chikkamagaluru district; home and first capital of the Hoysalas."],
        ["ಬೇಲೂರು", "Belur", 13.16, 75.87, "ವೇಲಾಪುರಿ: ಹೊಯ್ಸಳರ ಆರಂಭದ ರಾಜಧಾನಿ; 1117ರ ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ.", "Velapuri: early Hoysala capital; Chennakeshava temple of 1117."],
        ["ಹಳೇಬೀಡು", "Halebidu", 13.21, 75.99, "ದ್ವಾರಸಮುದ್ರ: 11ನೇ ಶತಮಾನದಿಂದ ಹೊಯ್ಸಳರ ರಾಜಧಾನಿ; 14ನೇ ಶತಮಾನದಲ್ಲಿ ದೆಹಲಿ ಸುಲ್ತಾನರ ದಾಳಿ.", "Dwarasamudra: Hoysala capital from the 11th century; raided by the Delhi Sultanate in the 14th."],
        ["ಹಂಪಿ", "Hampi", 15.34, 76.46, "1336ರಲ್ಲಿ ಹರಿಹರ–ಬುಕ್ಕರು ಸ್ಥಾಪಿಸಿದ ಸಾಮ್ರಾಜ್ಯದ ರಾಜಧಾನಿ; 1565ರ ತಾಳಿಕೋಟೆ ಯುದ್ಧದ ನಂತರ ನಾಶ.", "Capital of the empire founded by Harihara and Bukka in 1336; destroyed after the battle of Talikota, 1565."],
        ["ಕಂಚೀಪುರಂ", "Kanchipuram", 12.83, 79.7, "ಪಲ್ಲವರ ರಾಜಧಾನಿ; ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಪ್ರತಿಸ್ಪರ್ಧಿಗಳು. ಕೈಲಾಸನಾಥ ದೇವಾಲಯದಲ್ಲಿ ಎರಡನೇ ವಿಕ್ರಮಾದಿತ್ಯನ ಕನ್ನಡ ಶಾಸನವಿದೆ.", "Pallava capital, rivals of the Badami Chalukyas. The Kailasanatha temple has a Kannada inscription of Vikramaditya II."],
        ["ಎಲ್ಲೋರಾ", "Ellora", 20.03, 75.18, "ರಾಷ್ಟ್ರಕೂಟ ಮೊದಲನೇ ಕೃಷ್ಣನ ಕಾಲದ ಏಕಶಿಲಾ ಕೈಲಾಸನಾಥ ದೇವಾಲಯ.", "Kailasanatha temple cut from a single rock under the Rashtrakuta king Krishna I."],
        ["ಕನೌಜ್", "Kannauj", 27.05, 79.92, "ಉತ್ತರ ಪ್ರದೇಶ; ಪಾಲ, ಪ್ರತಿಹಾರ ಮತ್ತು ರಾಷ್ಟ್ರಕೂಟರ 'ತ್ರಿಕೋನ ಹೋರಾಟ'ದ ಕೇಂದ್ರ.", "Uttar Pradesh; prize of the 'tripartite struggle' between the Palas, Pratiharas and Rashtrakutas."],
        ["ತಕ್ಕೋಲಂ", "Takkolam", 13.02, 79.73, "ತಮಿಳುನಾಡು; 949ರಲ್ಲಿ ರಾಷ್ಟ್ರಕೂಟ ಮೂರನೇ ಕೃಷ್ಣ ಚೋಳರನ್ನು ಸೋಲಿಸಿದ.", "Tamil Nadu; the Rashtrakuta king Krishna III defeated the Cholas here in 949."],
        ["ತಿರುವಣ್ಣಾಮಲೈ", "Tiruvannamalai", 12.23, 79.07, "ತಮಿಳುನಾಡು; ಮೂರನೇ ಬಲ್ಲಾಳನ ಕಾಲದಲ್ಲಿ ಹೊಯ್ಸಳರ ಕೊನೆಯ ರಾಜಧಾನಿ.", "Tamil Nadu; last Hoysala capital, under Ballala III."],
        ["ಪೆನುಕೊಂಡ", "Penukonda", 14.08, 77.59, "ಆಂಧ್ರ; 1565ರ ನಂತರ ವಿಜಯನಗರದ ರಾಜಧಾನಿ.", "Andhra Pradesh; Vijayanagara capital after 1565."],
        ["ಚಂದ್ರಗಿರಿ", "Chandragiri", 13.58, 79.31, "ಆಂಧ್ರ, ತಿರುಪತಿ ಬಳಿ; ಪೆನುಕೊಂಡದ ನಂತರ ವಿಜಯನಗರದ ರಾಜಧಾನಿ.", "Andhra Pradesh, near Tirupati; Vijayanagara capital after Penukonda."],
        ["ವೆಲ್ಲೂರು", "Vellore", 12.92, 79.13, "ತಮಿಳುನಾಡು; ವಿಜಯನಗರದ ಕೊನೆಯ ರಾಜಧಾನಿ. 1806ರ ಸಿಪಾಯಿ ದಂಗೆಗೂ ಪ್ರಸಿದ್ಧ.", "Tamil Nadu; last capital of Vijayanagara. Also known for the sepoy mutiny of 1806."]
      ],
      minerals: [
        ["ಬೈಲಾಡಿಲ", "Bailadila", 18.65, 81.2, "ಛತ್ತೀಸ್‌ಗಢದ ಉತ್ತಮ ದರ್ಜೆಯ ಹೆಮಟೈಟ್ ಕಬ್ಬಿಣದ ಗಣಿ (NMDC).", "High-grade haematite iron mines in Chhattisgarh (NMDC)."],
        ["ನೋವಾಮುಂಡಿ", "Noamundi", 22.16, 85.5, "ಜಾರ್ಖಂಡ್‌ನ ಸಿಂಘಭೂಮ್ ಕಬ್ಬಿಣದ ಪಟ್ಟಿ.", "Singhbhum iron belt of Jharkhand."],
        ["ದಲ್ಲಿ–ರಾಜಹರಾ", "Dalli-Rajhara", 20.58, 81.08, "ಛತ್ತೀಸ್‌ಗಢ; ಭಿಲಾಯಿ ಉಕ್ಕು ಕಾರ್ಖಾನೆಗೆ ಅದಿರು.", "Chhattisgarh; supplied ore to the Bhilai steel plant."],
        ["ಬಾಲಾಘಾಟ್", "Balaghat", 21.81, 80.19, "ಮಧ್ಯಪ್ರದೇಶದ ಮ್ಯಾಂಗನೀಸ್ ಕೇಂದ್ರ; MOIL ಗಣಿ.", "Manganese centre of Madhya Pradesh; MOIL mine."],
        ["ಪಂಚಪಟ್ಮಾಲಿ", "Panchpatmali", 18.83, 82.98, "ಒಡಿಶಾದ ಕೋರಾಪುಟ್; NALCO ಬಾಕ್ಸೈಟ್ ಗಣಿ.", "Koraput, Odisha; NALCO bauxite mine."],
        ["ಸುಕಿಂದಾ", "Sukinda", 21.03, 85.8, "ಒಡಿಶಾದ ಕ್ರೋಮೈಟ್ ಕಣಿವೆ. 2024–25ರಲ್ಲಿ ದೇಶದ ಎಲ್ಲ ಕ್ರೋಮೈಟ್ ಒಡಿಶಾದಿಂದ (IBM).", "Chromite valley in Odisha. All of India's chromite came from Odisha in 2024-25 (IBM)."],
        ["ಮಲಾಂಜ್‌ಖಂಡ್", "Malanjkhand", 22.02, 80.71, "ಮಧ್ಯಪ್ರದೇಶದ ತಾಮ್ರದ ಗಣಿ (ಹಿಂದೂಸ್ತಾನ್ ಕಾಪರ್).", "Copper mine in Madhya Pradesh (Hindustan Copper)."],
        ["ಖೇತ್ರಿ", "Khetri", 28.0, 75.79, "ರಾಜಸ್ಥಾನದ ತಾಮ್ರದ ಪಟ್ಟಿ; ಅರಾವಳಿ.", "Copper belt of Rajasthan, in the Aravallis."],
        ["ಝಾವರ್", "Zawar", 24.35, 73.7, "ಉದಯಪುರ ಬಳಿ; ಪ್ರಾಚೀನ ಕಾಲದಿಂದ ಸತುವಿನ ಗಣಿಗಾರಿಕೆ.", "Near Udaipur; zinc mined since ancient times."],
        ["ರಾಂಪುರ ಅಗುಚಾ", "Rampura Agucha", 25.83, 74.73, "ರಾಜಸ್ಥಾನದ ದೊಡ್ಡ ಸೀಸ–ಸತು ಗಣಿ. 2024–25ರಲ್ಲಿ ಸೀಸ–ಸತು ಉತ್ಪಾದಿಸಿದ ಏಕೈಕ ರಾಜ್ಯ ರಾಜಸ್ಥಾನ (IBM).", "Large lead-zinc mine in Rajasthan, the only state producing lead and zinc ore in 2024-25 (IBM)."],
        ["ಜಾದುಗೋಡ", "Jaduguda", 22.65, 86.35, "ಜಾರ್ಖಂಡ್; ಭಾರತದ ಮೊದಲ ಯುರೇನಿಯಂ ಗಣಿ.", "Jharkhand; India's first uranium mine."],
        ["ತುಮ್ಮಲಪಲ್ಲೆ", "Tummalapalle", 14.32, 78.26, "ಆಂಧ್ರದ ಯುರೇನಿಯಂ ಗಣಿ ಮತ್ತು ಸಂಸ್ಕರಣಾ ಘಟಕ.", "Uranium mine and mill in Andhra Pradesh."],
        ["ಕೊಡರ್ಮಾ", "Koderma", 24.47, 85.6, "ಜಾರ್ಖಂಡ್‌ನ ಅಭ್ರಕ (ಮೈಕಾ) ಪಟ್ಟಿ.", "Mica belt of Jharkhand."],
        ["ಪನ್ನಾ", "Panna", 24.72, 80.18, "ಮಧ್ಯಪ್ರದೇಶದ ವಜ್ರದ ಗಣಿ; ಹುಲಿ ಮೀಸಲು ಕೂಡ.", "Diamond mines of Madhya Pradesh; also a tiger reserve."],
        ["ಚವರ", "Chavara", 9.0, 76.53, "ಕೇರಳ ಕರಾವಳಿಯ ಮರಳಿನಲ್ಲಿ ಮೋನಜೈಟ್ (ಥೋರಿಯಂ), ಇಲ್ಮನೈಟ್.", "Monazite (thorium) and ilmenite in Kerala's beach sand."],
        ["ರಿಯಾಸಿ", "Reasi", 33.08, 74.83, "ಜಮ್ಮು; 2023ರಲ್ಲಿ GSI ಲಿಥಿಯಂ ಸಂಪನ್ಮೂಲ ಘೋಷಿಸಿತು.", "Jammu; lithium resources announced by the GSI in 2023."]
      ],
      fuel: [
        ["ಝರಿಯಾ", "Jharia", 23.75, 86.42, "ಜಾರ್ಖಂಡ್‌ನ ದಾಮೋದರ್ ಕಣಿವೆ; ಕೋಕಿಂಗ್ ಕಲ್ಲಿದ್ದಲು; ಭೂಗತ ಬೆಂಕಿಯ ಸಮಸ್ಯೆ.", "Damodar valley, Jharkhand; coking coal; long-burning underground fires."],
        ["ರಾಣಿಗಂಜ್", "Raniganj", 23.62, 87.13, "ಪಶ್ಚಿಮ ಬಂಗಾಳ; 1774ರಲ್ಲಿ ಭಾರತದ ಮೊದಲ ಕಲ್ಲಿದ್ದಲು ಗಣಿಗಾರಿಕೆ.", "West Bengal; India's first coal mining, 1774."],
        ["ಕೊರ್ಬಾ", "Korba", 22.35, 82.7, "ಛತ್ತೀಸ್‌ಗಢ; ಗೇವ್ರಾ ತೆರೆದ ಗಣಿ, ವಿದ್ಯುತ್ ಮತ್ತು ಅಲ್ಯೂಮಿನಿಯಂ (BALCO).", "Chhattisgarh; Gevra open-cast mine, power and aluminium (BALCO)."],
        ["ತಾಲ್ಚೇರ್", "Talcher", 20.95, 85.22, "ಒಡಿಶಾದ ಮಹಾನದಿ ಕಣಿವೆಯ ಕಲ್ಲಿದ್ದಲು.", "Coal of the Mahanadi valley, Odisha."],
        ["ಸಿಂಗ್ರೌಲಿ", "Singrauli", 24.2, 82.66, "ಮ.ಪ್ರ.–ಉ.ಪ್ರ. ಗಡಿ; ಕಲ್ಲಿದ್ದಲು ಮತ್ತು ಉಷ್ಣ ವಿದ್ಯುತ್ ಕೇಂದ್ರಗಳು.", "MP–UP border; coal and thermal power stations."],
        ["ಸಿಂಗರೇಣಿ", "Singareni", 17.55, 80.62, "ತೆಲಂಗಾಣದ ಗೋದಾವರಿ ಕಣಿವೆ; ದಕ್ಷಿಣ ಭಾರತದ ಕಲ್ಲಿದ್ದಲು.", "Godavari valley, Telangana; south India's coal."],
        ["ನೈವೇಲಿ", "Neyveli", 11.6, 79.48, "ತಮಿಳುನಾಡಿನ ಲಿಗ್ನೈಟ್ (ಕಂದು ಕಲ್ಲಿದ್ದಲು).", "Lignite (brown coal) in Tamil Nadu."],
        ["ಡಿಗ್ಬೋಯ್", "Digboi", 27.39, 95.62, "ಅಸ್ಸಾಂ; 1889ರ ತೈಲ ಬಾವಿ ಮತ್ತು 1901ರ ಸಂಸ್ಕರಣಾಗಾರ.", "Assam; oil well of 1889 and refinery of 1901."],
        ["ಮುಂಬೈ ಹೈ", "Mumbai High", 19.4, 71.3, "ಅರಬ್ಬಿ ಸಮುದ್ರದ ಕಡಲಾಚೆಯ ತೈಲ ಕ್ಷೇತ್ರ; 1974ರಲ್ಲಿ ಪತ್ತೆ.", "Offshore oil field in the Arabian Sea; found in 1974."],
        ["ಅಂಕಲೇಶ್ವರ", "Ankleshwar", 21.6, 73.0, "ಗುಜರಾತ್‌ನ ಖಂಭಾತ್ ಜಲಾನಯನದ ತೈಲ ಕ್ಷೇತ್ರ.", "Oil field of the Cambay basin, Gujarat."],
        ["ಬಾರ್ಮೇರ್", "Barmer", 25.75, 71.4, "ರಾಜಸ್ಥಾನ; 2004ರಲ್ಲಿ ಪತ್ತೆಯಾದ ಮಂಗಳಾ ತೈಲ ಕ್ಷೇತ್ರ; ಲಿಗ್ನೈಟ್ ಕೂಡ.", "Rajasthan; Mangala oil field found in 2004; lignite too."],
        ["ಜಾಮ್‌ನಗರ", "Jamnagar", 22.35, 69.85, "ಗುಜರಾತ್; ವಿಶ್ವದ ಅತಿ ದೊಡ್ಡ ತೈಲ ಸಂಸ್ಕರಣಾ ಸಂಕೀರ್ಣಗಳಲ್ಲಿ ಒಂದು.", "Gujarat; one of the world's largest refinery complexes."],
        ["ಪಾದೂರು", "Padur", 13.23, 74.78, "ಉಡುಪಿ ಜಿಲ್ಲೆ; ಭೂಗತ ತುರ್ತು ಕಚ್ಚಾ ತೈಲ ಸಂಗ್ರಹ (SPR). ಇತರ ತಾಣ: ಮಂಗಳೂರು, ವಿಶಾಖಪಟ್ಟಣಂ.", "Udupi district; underground strategic petroleum reserve. The others are Mangaluru and Visakhapatnam."]
      ],
      industry: [
        ["ಜಮ್‌ಶೆಡ್‌ಪುರ", "Jamshedpur", 22.8, 86.2, "ಜಾರ್ಖಂಡ್; 1907ರಲ್ಲಿ ಸ್ಥಾಪನೆಯಾದ ಟಾಟಾ ಉಕ್ಕು ಕಂಪನಿಯ ನಗರ.", "Jharkhand; city of the Tata steel company, founded in 1907."],
        ["ಭಿಲಾಯಿ", "Bhilai", 21.19, 81.38, "ಛತ್ತೀಸ್‌ಗಢ; ಸೋವಿಯತ್ ನೆರವಿನ ಉಕ್ಕು ಕಾರ್ಖಾನೆ (1959).", "Chhattisgarh; steel plant built with Soviet help (1959)."],
        ["ರೂರ್ಕೆಲಾ", "Rourkela", 22.23, 84.86, "ಒಡಿಶಾ; ಪಶ್ಚಿಮ ಜರ್ಮನಿ ನೆರವಿನ ಉಕ್ಕು ಕಾರ್ಖಾನೆ.", "Odisha; steel plant built with West German help."],
        ["ದುರ್ಗಾಪುರ", "Durgapur", 23.55, 87.3, "ಪಶ್ಚಿಮ ಬಂಗಾಳ; ಬ್ರಿಟನ್ ನೆರವಿನ ಉಕ್ಕು ಕಾರ್ಖಾನೆ.", "West Bengal; steel plant built with British help."],
        ["ಬೊಕಾರೊ", "Bokaro", 23.67, 86.15, "ಜಾರ್ಖಂಡ್; ಸೋವಿಯತ್ ನೆರವಿನ ಉಕ್ಕು ಕಾರ್ಖಾನೆ.", "Jharkhand; steel plant built with Soviet help."],
        ["ಸೇಲಂ", "Salem", 11.66, 78.15, "ತಮಿಳುನಾಡು; ಸ್ಟೇನ್‌ಲೆಸ್ ಉಕ್ಕು.", "Tamil Nadu; stainless steel."],
        ["ರೇಣುಕೂಟ್", "Renukoot", 24.2, 83.03, "ಉತ್ತರ ಪ್ರದೇಶ; ಹಿಂಡಾಲ್ಕೊ ಅಲ್ಯೂಮಿನಿಯಂ; ರಿಹಂದ್ ಅಣೆಕಟ್ಟಿನ ಬಳಿ.", "Uttar Pradesh; Hindalco aluminium, near the Rihand dam."],
        ["ಅಹಮದಾಬಾದ್", "Ahmedabad", 23.02, 72.57, "ಹತ್ತಿ ಜವಳಿ; 'ಭಾರತದ ಮ್ಯಾಂಚೆಸ್ಟರ್'.", "Cotton textiles; 'Manchester of India'."],
        ["ಕೊಯಮತ್ತೂರು", "Coimbatore", 11.01, 76.96, "ಹತ್ತಿ ಗಿರಣಿ, ಪಂಪ್‌ಸೆಟ್; 'ದಕ್ಷಿಣ ಭಾರತದ ಮ್ಯಾಂಚೆಸ್ಟರ್'.", "Cotton mills and pump sets; 'Manchester of South India'."],
        ["ಸೂರತ್", "Surat", 21.17, 72.83, "ಗುಜರಾತ್; ಕೃತಕ ನಾರಿನ ಬಟ್ಟೆ ಮತ್ತು ವಜ್ರ ಹೊಳಪು.", "Gujarat; synthetic textiles and diamond polishing."],
        ["ಲುಧಿಯಾನ", "Ludhiana", 30.9, 75.85, "ಪಂಜಾಬ್; ಉಣ್ಣೆ ಹೊಸೈರಿ ಮತ್ತು ಸೈಕಲ್.", "Punjab; woollen hosiery and bicycles."],
        ["ರಿಶ್ರಾ", "Rishra", 22.71, 88.35, "ಹೂಗ್ಲಿ ದಡ; 1855ರ ಸುಮಾರಿಗೆ ಭಾರತದ ಮೊದಲ ಸೆಣಬಿನ ಗಿರಣಿ.", "On the Hooghly; India's first jute mill, about 1855."],
        ["ನೇಪಾನಗರ", "Nepanagar", 21.45, 76.4, "ಮಧ್ಯಪ್ರದೇಶ; ಭಾರತದ ಮೊದಲ ನ್ಯೂಸ್‌ಪ್ರಿಂಟ್ ಕಾರ್ಖಾನೆ.", "Madhya Pradesh; India's first newsprint mill."]
      ],
      crops: [
        ["ಡಾರ್ಜಿಲಿಂಗ್", "Darjeeling", 27.04, 88.26, "ಪಶ್ಚಿಮ ಬಂಗಾಳದ ಚಹಾ; ಭಾರತದ ಮೊದಲ GI ಉತ್ಪನ್ನ (2004).", "Tea of West Bengal; India's first GI product (2004)."],
        ["ಜೋರ್ಹಾಟ್", "Jorhat", 26.75, 94.22, "ಅಸ್ಸಾಂ ಚಹಾ ಪ್ರದೇಶ; ಟೊಕ್ಲೈ ಚಹಾ ಸಂಶೋಧನಾ ಸಂಸ್ಥೆ.", "Assam tea country; Tocklai tea research institute."],
        ["ನೀಲಗಿರಿ", "Nilgiris", 11.41, 76.7, "ತಮಿಳುನಾಡಿನ ಬೆಟ್ಟದ ಚಹಾ.", "Hill tea of Tamil Nadu."],
        ["ಕೊಡಗು", "Kodagu", 12.34, 75.81, "ಕರ್ನಾಟಕದ ಕಾಫಿ; ನೆರಳಿನಲ್ಲಿ ಬೆಳೆ, ಜೊತೆಗೆ ಕಾಳುಮೆಣಸು.", "Coffee of Karnataka; shade-grown along with pepper."],
        ["ಕೊಟ್ಟಾಯಂ", "Kottayam", 9.59, 76.52, "ಕೇರಳದ ರಬ್ಬರ್; ರಬ್ಬರ್ ಮಂಡಳಿಯ ಕೇಂದ್ರ ಕಚೇರಿ.", "Kerala's rubber; headquarters of the Rubber Board."],
        ["ಇಡುಕ್ಕಿ", "Idukki", 9.85, 77.05, "ಕೇರಳದ ಏಲಕ್ಕಿ ಬೆಟ್ಟಗಳು; ಕಾಳುಮೆಣಸು.", "Cardamom Hills of Kerala; pepper."],
        ["ಪಾಂಪೋರ್", "Pampore", 34.02, 74.93, "ಕಾಶ್ಮೀರದ ಕೇಸರಿ; ಕರೇವಾ ಮಣ್ಣು; GI ಮಾನ್ಯತೆ.", "Kashmir saffron, grown on karewa soil; GI-tagged."],
        ["ಗುಂಟೂರು", "Guntur", 16.31, 80.44, "ಆಂಧ್ರದ ಮೆಣಸಿನಕಾಯಿ ಮಾರುಕಟ್ಟೆ; GI ಮಾನ್ಯತೆಯ ಸಣ್ಣಂ ಮೆಣಸಿನಕಾಯಿ.", "Chilli market of Andhra Pradesh; GI-tagged Sannam chilli."],
        ["ತಂಜಾವೂರು", "Thanjavur", 10.79, 79.14, "ಕಾವೇರಿ ಮುಖಜ ಭೂಮಿ; 'ತಮಿಳುನಾಡಿನ ಭತ್ತದ ಕಣಜ'.", "Kaveri delta; 'rice bowl of Tamil Nadu'."],
        ["ಕೊಲ್ಹಾಪುರ", "Kolhapur", 16.7, 74.24, "ಮಹಾರಾಷ್ಟ್ರದ ಕಬ್ಬು; GI ಮಾನ್ಯತೆಯ ಕೊಲ್ಹಾಪುರಿ ಬೆಲ್ಲ.", "Sugarcane of Maharashtra; GI-tagged Kolhapur jaggery."],
        ["ಯವತ್ಮಾಳ್", "Yavatmal", 20.39, 78.13, "ವಿದರ್ಭದ ಕಪ್ಪು ಮಣ್ಣಿನ ಹತ್ತಿ.", "Cotton on the black soil of Vidarbha."],
        ["ಭರತ್‌ಪುರ", "Bharatpur", 27.22, 77.49, "ರಾಜಸ್ಥಾನದ ಸಾಸಿವೆ; ಸಾಸಿವೆ ಸಂಶೋಧನಾ ಸಂಸ್ಥೆ.", "Mustard of Rajasthan; rapeseed-mustard research institute."],
        ["ಇಂದೋರ್", "Indore", 22.72, 75.86, "ಮಾಳ್ವಾ ಪ್ರಸ್ಥಭೂಮಿಯ ಸೋಯಾಬೀನ್; ಸೋಯಾಬೀನ್ ಸಂಶೋಧನಾ ಸಂಸ್ಥೆ.", "Soyabean of the Malwa plateau; soyabean research institute."]
      ],
      caps: [
        ["ನವದೆಹಲಿ", "New Delhi", 28.61, 77.21, "ಭಾರತದ ರಾಜಧಾನಿ; 1911ರಲ್ಲಿ ಕಲ್ಕತ್ತಾದಿಂದ ವರ್ಗಾವಣೆ ಘೋಷಣೆ, 1931ರಲ್ಲಿ ಉದ್ಘಾಟನೆ. ಯಮುನಾ ದಡ.", "India's capital; shift from Calcutta announced in 1911, inaugurated in 1931. On the Yamuna."],
        ["ಬೆಂಗಳೂರು", "Bengaluru", 12.97, 77.59, "ಕರ್ನಾಟಕದ ರಾಜಧಾನಿ; 1537ರಲ್ಲಿ ಕೆಂಪೇಗೌಡರು ಕಟ್ಟಿದ ನಗರ.", "Capital of Karnataka; founded by Kempegowda in 1537."],
        ["ಮುಂಬೈ", "Mumbai", 19.08, 72.88, "ಮಹಾರಾಷ್ಟ್ರದ ರಾಜಧಾನಿ; ಚಳಿಗಾಲದ ಅಧಿವೇಶನ ನಾಗಪುರದಲ್ಲಿ.", "Capital of Maharashtra; the winter session is held at Nagpur."],
        ["ಕೋಲ್ಕತ್ತಾ", "Kolkata", 22.57, 88.36, "ಪಶ್ಚಿಮ ಬಂಗಾಳದ ರಾಜಧಾನಿ; ಹೂಗ್ಲಿ ನದಿ; 1911ರವರೆಗೆ ಬ್ರಿಟಿಷ್ ಭಾರತದ ರಾಜಧಾನಿ.", "Capital of West Bengal on the Hooghly; capital of British India until 1911."],
        ["ಚೆನ್ನೈ", "Chennai", 13.08, 80.27, "ತಮಿಳುನಾಡಿನ ರಾಜಧಾನಿ; 1639ರ ಸೇಂಟ್ ಜಾರ್ಜ್ ಕೋಟೆ.", "Capital of Tamil Nadu; Fort St. George dates from 1639."],
        ["ಹೈದರಾಬಾದ್", "Hyderabad", 17.39, 78.49, "ತೆಲಂಗಾಣದ ರಾಜಧಾನಿ; ಮೂಸಿ ನದಿ; ಕುತುಬ್ ಶಾಹಿಗಳು ಕಟ್ಟಿದ ನಗರ (1591).", "Capital of Telangana on the Musi; founded by the Qutb Shahis (1591)."],
        ["ಜೈಪುರ", "Jaipur", 26.91, 75.79, "ರಾಜಸ್ಥಾನದ ರಾಜಧಾನಿ; 1727ರ 'ಗುಲಾಬಿ ನಗರ'; ಯುನೆಸ್ಕೋ ತಾಣ (2019).", "Capital of Rajasthan; the 'Pink City' of 1727; UNESCO site (2019)."],
        ["ಲಖನೌ", "Lucknow", 26.85, 80.95, "ಉತ್ತರ ಪ್ರದೇಶದ ರಾಜಧಾನಿ; ಗೋಮತಿ ನದಿ; 1916ರ ಲಖನೌ ಒಪ್ಪಂದ.", "Capital of Uttar Pradesh on the Gomti; Lucknow Pact of 1916."],
        ["ಪಣಜಿ", "Panaji", 15.50, 73.83, "ಗೋವಾದ ರಾಜಧಾನಿ; ಮಾಂಡೋವಿ (ಮಹದಾಯಿ) ನದಿ.", "Capital of Goa on the Mandovi (Mahadayi)."],
        ["ಚಂಡೀಗಢ", "Chandigarh", 30.74, 76.79, "ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ; ಪಂಜಾಬ್ ಮತ್ತು ಹರಿಯಾಣ ಎರಡಕ್ಕೂ ರಾಜಧಾನಿ; ಲೆ ಕಾರ್ಬುಸಿಯೇ ವಿನ್ಯಾಸ.", "Union Territory and capital of both Punjab and Haryana; planned by Le Corbusier."],
        ["ಶ್ರೀನಗರ", "Srinagar", 34.08, 74.80, "ಜಮ್ಮು ಮತ್ತು ಕಾಶ್ಮೀರದ ಬೇಸಿಗೆ ರಾಜಧಾನಿ; ಝೇಲಂ ನದಿ. ಚಳಿಗಾಲದ ರಾಜಧಾನಿ ಜಮ್ಮು.", "Summer capital of Jammu & Kashmir on the Jhelum; the winter capital is Jammu."],
        ["ಲೇಹ್", "Leh", 34.15, 77.58, "ಲಡಾಖ್‌ನ ಆಡಳಿತ ಕೇಂದ್ರ; ಸಿಂಧೂ ಕಣಿವೆಯ ಶೀತ ಮರುಭೂಮಿ.", "Administrative centre of Ladakh, in the cold desert of the Indus valley."],
        ["ಪುದುಚೇರಿ", "Puducherry", 11.94, 79.81, "ಹಿಂದಿನ ಫ್ರೆಂಚ್ ವಸಾಹತು; ಪುದುಚೇರಿ, ಕಾರೈಕಲ್, ಮಾಹೆ, ಯಾನಂ ಸೇರಿದ ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ.", "Former French colony; the UT has Puducherry, Karaikal, Mahe and Yanam."],
        ["ದಮನ್", "Daman", 20.40, 72.83, "ದಾದ್ರಾ ಮತ್ತು ನಗರ್ ಹವೇಲಿ ಹಾಗೂ ದಮನ್ ಮತ್ತು ದಿಯು ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶದ ರಾಜಧಾನಿ (2020ರಲ್ಲಿ ವಿಲೀನ).", "Capital of the UT of Dadra & Nagar Haveli and Daman & Diu (merged in 2020)."]
      ],
      parks: [
        ["ಕಾನ್ಹಾ", "Kanha", 22.33, 80.61, "ಮಧ್ಯಪ್ರದೇಶದ ಹುಲಿ ಮೀಸಲು; ಗಟ್ಟಿ ನೆಲದ ಬಾರಸಿಂಗಾಕ್ಕೆ ಪ್ರಸಿದ್ಧ.", "Tiger reserve in Madhya Pradesh, known for the hard-ground barasingha."],
        ["ರಣಥಂಬೋರ್", "Ranthambore", 26.02, 76.50, "ರಾಜಸ್ಥಾನದ ಹುಲಿ ಮೀಸಲು; ಉದ್ಯಾನದೊಳಗೇ ರಣಥಂಬೋರ್ ಕೋಟೆ (ಯುನೆಸ್ಕೋ).", "Tiger reserve in Rajasthan, with Ranthambore Fort (UNESCO) inside it."],
        ["ಮಾನಸ್", "Manas", 26.72, 91.00, "ಅಸ್ಸಾಂ; ಭೂತಾನ್ ಗಡಿ; ಯುನೆಸ್ಕೋ ನೈಸರ್ಗಿಕ ತಾಣ (1985).", "Assam, on the Bhutan border; UNESCO natural site (1985)."],
        ["ಪೆರಿಯಾರ್", "Periyar", 9.47, 77.17, "ಕೇರಳದ ತೇಕ್ಕಡಿ; ಆನೆ ಮತ್ತು ಹುಲಿ ಮೀಸಲು; ಮುಲ್ಲಪೆರಿಯಾರ್ ಅಣೆಕಟ್ಟಿನ ಸರೋವರ.", "Thekkady, Kerala; elephant and tiger reserve around the Mullaperiyar lake."],
        ["ಸೈಲೆಂಟ್ ವ್ಯಾಲಿ", "Silent Valley", 11.10, 76.44, "ಕೇರಳದ ಪಾಲಕ್ಕಾಡ್; ಸಿಂಹಬಾಲದ ಸಿಂಗಳೀಕ; 1970–80ರ ದಶಕದ ಪ್ರಸಿದ್ಧ ಪರಿಸರ ಚಳವಳಿ.", "Palakkad, Kerala; lion-tailed macaque; famous environmental movement of the 1970s–80s."],
        ["ನಾಮ್ದಾಫಾ", "Namdapha", 27.49, 96.39, "ಅರುಣಾಚಲ ಪ್ರದೇಶ; ಹುಲಿ, ಚಿರತೆ, ಹಿಮ ಚಿರತೆ ಮತ್ತು ಮೋಡ ಚಿರತೆ – ನಾಲ್ಕೂ ಇರುವ ಉದ್ಯಾನ.", "Arunachal Pradesh; home to tiger, leopard, snow leopard and clouded leopard."],
        ["ಸಿಮ್ಲಿಪಾಲ್", "Simlipal", 21.83, 86.33, "ಒಡಿಶಾದ ಮಯೂರ್‌ಭಂಜ್; ಕಪ್ಪು ಪಟ್ಟೆಯ (ಮೆಲನಿಸ್ಟಿಕ್) ಹುಲಿಗಳಿಗೆ ಪ್ರಸಿದ್ಧ.", "Mayurbhanj, Odisha; known for its melanistic (black) tigers."],
        ["ಕೈಬುಲ್ ಲಾಮ್ಜಾವೊ", "Keibul Lamjao", 24.50, 93.83, "ಮಣಿಪುರದ ಲೋಕ್‌ಟಕ್ ಸರೋವರದಲ್ಲಿರುವ ವಿಶ್ವದ ಏಕೈಕ ತೇಲುವ ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನ; ಸಂಗಾಯ್ ಜಿಂಕೆ.", "The world's only floating national park, on Loktak Lake, Manipur; sangai deer."],
        ["ಗಾಂಧಿ ಸಾಗರ ಅಭಯಾರಣ್ಯ", "Gandhi Sagar Sanctuary", 24.70, 75.55, "ಮಧ್ಯಪ್ರದೇಶ; ಚಂಬಲ್ ನದಿ; ಕುನೊ ನಂತರ ಚೀತಾಗಳ ಎರಡನೇ ನೆಲೆ.", "Madhya Pradesh, on the Chambal; the second home for cheetahs after Kuno."]
      ],
      islands: [
        ["ಗ್ರೇಟ್ ನಿಕೋಬಾರ್", "Great Nicobar", 7.0, 93.85, "ಅಂಡಮಾನ್ ಮತ್ತು ನಿಕೋಬಾರ್‌ನ ದಕ್ಷಿಣ ತುದಿಯ ದೊಡ್ಡ ದ್ವೀಪ; ಶೋಂಪೆನ್ (PVTG) ಸಮುದಾಯ; ಗಲಾಥಿಯಾ ಕೊಲ್ಲಿ; ಆರು ಡಿಗ್ರಿ ಕಾಲುವೆಯ ಉತ್ತರಕ್ಕೆ.", "Southernmost large island of the Andaman and Nicobar group; the Shompen (PVTG); Galathea Bay; north of the Six Degree Channel."]
      ],
      indus: [
        ["ಹರಪ್ಪಾ", "Harappa", 30.63, 72.86, "ಪಾಕಿಸ್ತಾನದ ಪಂಜಾಬ್, ರಾವಿ ನದಿ; 1921ರಲ್ಲಿ ದಯಾರಾಮ್ ಸಾಹ್ನಿ ಉತ್ಖನನ; ಕಣಜಗಳು.", "Punjab, Pakistan, on the Ravi; excavated by Daya Ram Sahni from 1921; granaries."],
        ["ಮೊಹೆಂಜೊದಾರೊ", "Mohenjo-daro", 27.33, 68.14, "ಪಾಕಿಸ್ತಾನದ ಸಿಂಧ್, ಸಿಂಧೂ ನದಿ; 1922ರಲ್ಲಿ ಆರ್.ಡಿ. ಬ್ಯಾನರ್ಜಿ; ಮಹಾ ಸ್ನಾನಗೃಹ, ನರ್ತಕಿ ಕಂಚಿನ ಮೂರ್ತಿ.", "Sindh, Pakistan, on the Indus; R.D. Banerji, 1922; Great Bath and the bronze dancing girl."],
        ["ಚನ್ಹುದಾರೊ", "Chanhudaro", 26.17, 68.32, "ಪಾಕಿಸ್ತಾನದ ಸಿಂಧ್; ಮಣಿ ತಯಾರಿಕೆಯ ಕೇಂದ್ರ; ಕೋಟೆ (citadel) ಇಲ್ಲದ ನಗರ.", "Sindh, Pakistan; bead-making centre; the town without a citadel."],
        ["ಕೋಟ್ ದಿಜಿ", "Kot Diji", 27.35, 68.71, "ಪಾಕಿಸ್ತಾನದ ಸಿಂಧ್; ಹರಪ್ಪಾಪೂರ್ವ 'ಕೋಟ್ ದಿಜಿ ಹಂತ'ಕ್ಕೆ ಹೆಸರು ಕೊಟ್ಟ ಸ್ಥಳ.", "Sindh, Pakistan; gave its name to the early 'Kot Diji phase'."],
        ["ಗನೇರಿವಾಲಾ", "Ganweriwala", 28.6, 71.15, "ಪಾಕಿಸ್ತಾನದ ಚೋಲಿಸ್ತಾನ್ ಮರುಭೂಮಿ; ಐದು ದೊಡ್ಡ ನಗರಗಳಲ್ಲಿ ಒಂದು; ಹಕ್ರಾ ಪಾತ್ರ.", "Cholistan desert, Pakistan; one of the five great cities; on the dry Hakra bed."],
        ["ಮೆಹರ್‌ಗಢ", "Mehrgarh", 29.38, 67.61, "ಪಾಕಿಸ್ತಾನದ ಬಲೂಚಿಸ್ತಾನ್, ಬೋಲನ್ ಕಣಿವೆ; ಹರಪ್ಪಾಗಿಂತ ಹಳೆಯ ನವಶಿಲಾಯುಗದ ಕೃಷಿ ಗ್ರಾಮ.", "Balochistan, Pakistan, near the Bolan Pass; Neolithic farming village older than Harappa."],
        ["ಮಾಂಡಾ", "Manda", 32.9, 74.76, "ಜಮ್ಮು, ಚೆನಾಬ್ ನದಿ; ಭಾರತದ ಅತಿ ಉತ್ತರದ ಹರಪ್ಪಾ ನೆಲೆ.", "Jammu, on the Chenab; northernmost Harappan site in India."],
        ["ಭಿರಾನಾ", "Bhirrana", 29.55, 75.55, "ಹರಿಯಾಣದ ಫತೇಹಾಬಾದ್; ಮಡಕೆಯ ಮೇಲೆ ನರ್ತಕಿಯ ಗೀಚುಚಿತ್ರ.", "Fatehabad, Haryana; a 'dancing girl' scratched on a pot."],
        ["ರಾಖಿಗಢಿ", "Rakhigarhi", 29.29, 76.11, "ಹರಿಯಾಣದ ಹಿಸಾರ್; ಭಾರತದ ಅತಿ ದೊಡ್ಡ ಹರಪ್ಪಾ ತಾಣಗಳಲ್ಲಿ ಒಂದು; ಅಸ್ಥಿಪಂಜರದ ಡಿಎನ್‌ಎ ಅಧ್ಯಯನ.", "Hisar, Haryana; one of the largest Harappan sites; DNA study of a skeleton."],
        ["ಕಾಲಿಬಂಗಾನ್", "Kalibangan", 29.47, 74.13, "ರಾಜಸ್ಥಾನ, ಘಗ್ಗರ್ ದಡ; ಉಳುಮೆ ಮಾಡಿದ ಹೊಲದ ಗುರುತು ಮತ್ತು ಅಗ್ನಿಕುಂಡಗಳು.", "Rajasthan, on the Ghaggar; traces of a ploughed field and fire altars."],
        ["ಬನಾವಲಿ", "Banawali", 29.60, 75.39, "ಹರಿಯಾಣದ ಫತೇಹಾಬಾದ್; ಮಣ್ಣಿನ ನೇಗಿಲಿನ ಮಾದರಿ ದೊರೆತ ತಾಣ.", "Fatehabad, Haryana; a clay model of a plough was found here."],
        ["ರೋಪರ್", "Ropar (Rupnagar)", 30.97, 76.53, "ಪಂಜಾಬ್, ಸಟ್ಲೆಜ್ ದಡ; ಮನುಷ್ಯನ ಜೊತೆ ನಾಯಿಯ ಸಮಾಧಿ.", "Punjab, on the Sutlej; a dog was buried with its human here."],
        ["ಸುರ್ಕೋಟಡಾ", "Surkotada", 23.62, 70.84, "ಗುಜರಾತ್‌ನ ಕಚ್; ಕುದುರೆಯ ಮೂಳೆಗಳೆಂದು ಹೇಳಲಾದ ಅವಶೇಷಗಳಿಂದ ಚರ್ಚೆಯಲ್ಲಿರುವ ತಾಣ.", "Kutch, Gujarat; debated for bones claimed to be those of a horse."],
        ["ಆಲಂಗೀರ್‌ಪುರ", "Alamgirpur", 29.00, 77.48, "ಉತ್ತರ ಪ್ರದೇಶದ ಮೀರಠ್; ಹರಪ್ಪಾ ನಾಗರಿಕತೆಯ ಪೂರ್ವ ತುದಿಯ ತಾಣ; ಹಿಂಡನ್ ನದಿ.", "Meerut, Uttar Pradesh; the eastern limit of the Harappan civilisation; Hindon river."],
        ["ದೈಮಾಬಾದ್", "Daimabad", 19.51, 74.70, "ಮಹಾರಾಷ್ಟ್ರ; ದಕ್ಷಿಣ ತುದಿಯ ತಾಣ; ಕಂಚಿನ ರಥ ಮತ್ತು ಪ್ರಾಣಿಗಳ ಪ್ರತಿಮೆಗಳು.", "Maharashtra; the southern limit; bronze chariot and animal figures."]
      ],
      edicts: [
        ["ಶಾಹಬಾಜ್‌ಗಢಿ", "Shahbazgarhi", 34.22, 72.17, "ಪಾಕಿಸ್ತಾನ; 14 ಬೃಹತ್ ಶಿಲಾ ಶಾಸನಗಳು ಖರೋಷ್ಠಿ ಲಿಪಿಯಲ್ಲಿ.", "Pakistan; the 14 major rock edicts in Kharosthi script."],
        ["ಮಾನ್ಸೆಹ್ರಾ", "Mansehra", 34.34, 73.19, "ಪಾಕಿಸ್ತಾನ; ಶಾಹಬಾಜ್‌ಗಢಿಯಂತೆ ಖರೋಷ್ಠಿ ಲಿಪಿಯ ಬೃಹತ್ ಶಿಲಾ ಶಾಸನ.", "Pakistan; major rock edicts in Kharosthi, like Shahbazgarhi."],
        ["ಲುಂಬಿನಿ (ರುಮ್ಮಿನ್‌ದೇಯಿ)", "Lumbini (Rummindei)", 27.47, 83.28, "ನೇಪಾಳ; ಬುದ್ಧನ ಜನ್ಮಸ್ಥಳದ ಸ್ತಂಭ; ತೆರಿಗೆ ವಿನಾಯಿತಿ (ಬಲಿ ರದ್ದು, ಭಾಗ 1/8) ಉಲ್ಲೇಖ.", "Nepal; pillar at the Buddha's birthplace; records tax relief (bali removed, bhaga cut to one-eighth)."],
        ["ನಿಗಲಿ ಸಾಗರ", "Nigali Sagar", 27.59, 83.1, "ನೇಪಾಳ; ಕನಕಮುನಿ ಬುದ್ಧನ ಸ್ತೂಪವನ್ನು ವಿಸ್ತರಿಸಿದ ಬಗ್ಗೆ ಸ್ತಂಭ ಶಾಸನ.", "Nepal; pillar recording the enlargement of the stupa of the Buddha Kanakamuni."],
        ["ಬೈರಾಟ್ (ಭಾಬ್ರು)", "Bairat (Bhabru)", 27.45, 76.18, "ರಾಜಸ್ಥಾನ; ಬೌದ್ಧ ಸಂಘಕ್ಕೆ ಬರೆದ ಶಾಸನ, ಓದಬೇಕಾದ ಗ್ರಂಥಗಳ ಪಟ್ಟಿ. ಈಗ ಕೋಲ್ಕತ್ತಾದಲ್ಲಿ.", "Rajasthan; edict addressed to the Buddhist sangha, listing texts to study. Now in Kolkata."],
        ["ಗುಜರ್ರಾ", "Gujarra", 25.58, 78.55, "ಮಧ್ಯಪ್ರದೇಶದ ದತಿಯಾ; 'ಅಶೋಕ' ಎಂಬ ಹೆಸರಿರುವ ಲಘು ಶಿಲಾ ಶಾಸನ.", "Datia, Madhya Pradesh; minor rock edict that carries the name 'Ashoka'."],
        ["ರೂಪನಾಥ", "Rupnath", 23.64, 80.03, "ಮಧ್ಯಪ್ರದೇಶ, ಕೈಮೂರ್ ಬೆಟ್ಟ; ಲಘು ಶಿಲಾ ಶಾಸನ.", "Kaimur hills, Madhya Pradesh; minor rock edict."],
        ["ಸಸಾರಾಮ್", "Sasaram", 24.94, 84.04, "ಬಿಹಾರದ ರೋಹ್ತಾಸ್; ಲಘು ಶಿಲಾ ಶಾಸನ. ಷೇರ್ ಷಾ ಸೂರಿಯ ಸಮಾಧಿಯೂ ಇಲ್ಲೇ.", "Rohtas, Bihar; minor rock edict. Sher Shah Suri's tomb is also here."],
        ["ಟೋಪ್ರಾ ಕಲಾನ್", "Topra Kalan", 30.13, 77.16, "ಹರಿಯಾಣ; ದೆಹಲಿ–ಟೋಪ್ರಾ ಸ್ತಂಭದ ಮೂಲ ಸ್ಥಳ. ಫಿರೋಜ್ ಷಾ ತುಘಲಕ್ 1356ರಲ್ಲಿ ದೆಹಲಿಗೆ ಸಾಗಿಸಿದ; 7ನೇ ಸ್ತಂಭ ಶಾಸನ ಇದರಲ್ಲಿ ಮಾತ್ರ.", "Haryana; original site of the Delhi-Topra pillar, moved to Delhi by Firuz Shah Tughlaq in 1356. The only pillar with the 7th pillar edict."],
        ["ಪ್ರಯಾಗರಾಜ್ ಸ್ತಂಭ", "Prayagraj Pillar", 25.43, 81.87, "ಮೂಲತಃ ಕೌಶಾಂಬಿಯದು; ರಾಣಿ ಶಾಸನ ಮತ್ತು ಸಮುದ್ರಗುಪ್ತನ ಪ್ರಶಸ್ತಿ ಎರಡೂ ಇದೇ ಸ್ತಂಭದಲ್ಲಿವೆ.", "Originally at Kaushambi; carries the Queen's Edict and also Samudragupta's prashasti."],
        ["ರಾಂಪುರ್ವಾ", "Rampurva", 27.27, 84.5, "ಬಿಹಾರದ ಚಂಪಾರಣ್; ಎರಡು ಸ್ತಂಭಗಳು. ಗೂಳಿ ಶಿಖರ ಈಗ ರಾಷ್ಟ್ರಪತಿ ಭವನದಲ್ಲಿದೆ.", "Champaran, Bihar; two pillars. The bull capital is now in Rashtrapati Bhavan."],
        ["ಬರಾಬರ್ ಗುಹೆಗಳು", "Barabar Caves", 25.01, 85.06, "ಬಿಹಾರ; ಅಶೋಕ ಆಜೀವಿಕ ಪಂಥಕ್ಕೆ ದಾನ ನೀಡಿದ ಗುಹೆಗಳು.", "Bihar; caves Ashoka donated to the Ajivika sect."],
        ["ರಾಜುಲ ಮಂದಗಿರಿ", "Rajula Mandagiri", 15.44, 77.47, "ಆಂಧ್ರದ ಕರ್ನೂಲು; ಲಘು ಶಿಲಾ ಶಾಸನ.", "Kurnool, Andhra Pradesh; minor rock edict."],
        ["ಮಸ್ಕಿ", "Maski", 15.96, 76.66, "ಕರ್ನಾಟಕದ ರಾಯಚೂರು; 'ಅಶೋಕ' ಎಂಬ ಹೆಸರು ಮೊದಲು ಸಿಕ್ಕ ಶಾಸನ (1915).", "Raichur, Karnataka; the edict where the name 'Ashoka' was first found (1915)."],
        ["ಬ್ರಹ್ಮಗಿರಿ", "Brahmagiri", 14.81, 76.8, "ಕರ್ನಾಟಕದ ಚಿತ್ರದುರ್ಗ; 'ಇಸಿಲ'ದ ಅಧಿಕಾರಿಗಳಿಗೆ ಬರೆದ ಲಘು ಶಿಲಾ ಶಾಸನ.", "Chitradurga, Karnataka; minor rock edict addressed to the officers of 'Isila'."],
        ["ಸನ್ನತಿ", "Sannati", 16.83, 76.93, "ಕರ್ನಾಟಕದ ಕಲಬುರಗಿ; ಬೃಹತ್ ಶಿಲಾ ಶಾಸನದ ಫಲಕ; ಬಳಿಯ ಕನಗನಹಳ್ಳಿ ಸ್ತೂಪ.", "Kalaburagi, Karnataka; slab with major rock edicts; Kanaganahalli stupa is nearby."],
        ["ಗಿರ್ನಾರ್", "Girnar", 21.52, 70.48, "ಗುಜರಾತ್‌ನ ಜುನಾಗಢ; 14 ಪ್ರಮುಖ ಶಿಲಾ ಶಾಸನಗಳು; ಅದೇ ಬಂಡೆಯಲ್ಲಿ ರುದ್ರದಾಮನ ಶಾಸನ.", "Junagadh, Gujarat; 14 major rock edicts; the same rock has Rudradaman's inscription."],
        ["ಧೌಲಿ", "Dhauli", 20.19, 85.84, "ಒಡಿಶಾ; 13ನೇ ಶಾಸನದ ಬದಲು ಪ್ರತ್ಯೇಕ ಕಳಿಂಗ ಶಾಸನಗಳು – 'ಎಲ್ಲ ಪ್ರಜೆಗಳೂ ನನ್ನ ಮಕ್ಕಳು'.", "Odisha; separate Kalinga edicts in place of Edict XIII: 'all people are my children'."],
        ["ಜೌಗಢ", "Jaugada", 19.52, 84.83, "ಒಡಿಶಾದ ಗಂಜಾಂ; ಧೌಲಿಯಂತೆ ಪ್ರತ್ಯೇಕ ಕಳಿಂಗ ಶಾಸನಗಳು.", "Ganjam, Odisha; has the separate Kalinga edicts, like Dhauli."],
        ["ಕಾಲ್ಸಿ", "Kalsi", 30.52, 77.85, "ಉತ್ತರಾಖಂಡದ ದೆಹ್ರಾದೂನ್ ಜಿಲ್ಲೆ; ಯಮುನಾ ದಡ; ಆನೆಯ ಚಿತ್ರ.", "Dehradun district, Uttarakhand, by the Yamuna; carved figure of an elephant."],
        ["ಸೋಪಾರಾ", "Sopara", 19.41, 72.80, "ಮಹಾರಾಷ್ಟ್ರ; ಪ್ರಾಚೀನ ಬಂದರು; ಪ್ರಮುಖ ಶಿಲಾ ಶಾಸನದ ತುಣುಕುಗಳು.", "Maharashtra; ancient port; fragments of the major rock edicts."],
        ["ಎರ್ರಗುಡಿ", "Erragudi", 15.21, 77.58, "ಆಂಧ್ರದ ಕರ್ನೂಲ್; ಪ್ರಮುಖ ಮತ್ತು ಕಿರು ಶಿಲಾ ಶಾಸನ ಎರಡೂ; ಕೆಲ ಸಾಲುಗಳು ಎಡ–ಬಲ ತಿರುಗುವ (ಬೌಸ್ಟ್ರೊಫೆಡನ್) ಶೈಲಿ.", "Kurnool, Andhra Pradesh; both major and minor edicts; some lines run in alternate directions (boustrophedon)."],
        ["ಲೌರಿಯಾ ನಂದನಗಢ", "Lauriya Nandangarh", 26.99, 84.41, "ಬಿಹಾರದ ಪಶ್ಚಿಮ ಚಂಪಾರಣ್; ಸಿಂಹ ಶಿಖರವಿರುವ ಸ್ತಂಭ ಶಾಸನ.", "West Champaran, Bihar; pillar edict topped by a lion."]
      ],
      passes: [
        ["ಖರ್ದುಂಗ್ ಲಾ", "Khardung La", 34.28, 77.60, "ಲಡಾಖ್; ಲೇಹ್ ಅನ್ನು ನುಬ್ರಾ ಕಣಿವೆಗೆ ಜೋಡಿಸುತ್ತದೆ.", "Ladakh; links Leh with the Nubra valley."],
        ["ಜೋಜಿ ಲಾ", "Zoji La", 34.28, 75.47, "ಕಾಶ್ಮೀರ ಕಣಿವೆಯನ್ನು ಲಡಾಖ್‌ನ ದ್ರಾಸ್–ಕಾರ್ಗಿಲ್‌ಗೆ ಜೋಡಿಸುತ್ತದೆ; ಜೋಜಿಲಾ ಸುರಂಗ ನಿರ್ಮಾಣ.", "Links the Kashmir valley with Drass–Kargil in Ladakh; the Zojila tunnel is being built here."],
        ["ಬನಿಹಾಲ್", "Banihal Pass", 33.51, 75.21, "ಪೀರ್ ಪಂಜಾಲ್ ಶ್ರೇಣಿ; ಜಮ್ಮುವನ್ನು ಕಾಶ್ಮೀರ ಕಣಿವೆಗೆ ಜೋಡಿಸುತ್ತದೆ; ಜವಾಹರ್ ಸುರಂಗ.", "Pir Panjal range; links Jammu with the Kashmir valley; Jawahar tunnel."],
        ["ರೋಹ್ಟಾಂಗ್", "Rohtang Pass", 32.37, 77.25, "ಹಿಮಾಚಲ; ಕುಲ್ಲು ಕಣಿವೆ – ಲಾಹೌಲ್; ಕೆಳಗೆ ಅಟಲ್ ಸುರಂಗ (2020).", "Himachal; Kullu valley to Lahaul; the Atal Tunnel (2020) runs beneath."],
        ["ಶಿಪ್ಕಿ ಲಾ", "Shipki La", 31.82, 78.73, "ಹಿಮಾಚಲದ ಕಿನ್ನೌರ್; ಸಟ್ಲೆಜ್ ನದಿ ಇಲ್ಲಿ ಟಿಬೆಟ್‌ನಿಂದ ಭಾರತಕ್ಕೆ ಪ್ರವೇಶಿಸುತ್ತದೆ.", "Kinnaur, Himachal; the Sutlej enters India from Tibet near here."],
        ["ನಾಥು ಲಾ", "Nathu La", 27.39, 88.83, "ಸಿಕ್ಕಿಂ–ಟಿಬೆಟ್; ಭಾರತ–ಚೀನಾ ಗಡಿ ವ್ಯಾಪಾರಕ್ಕೆ 2006ರಲ್ಲಿ ಮರುತೆರೆಯಿತು.", "Sikkim–Tibet; reopened for India–China border trade in 2006."],
        ["ಸೇಲಾ", "Sela Pass", 27.50, 92.10, "ಅರುಣಾಚಲ; ತವಾಂಗ್‌ಗೆ ಹೋಗುವ ದಾರಿ; ಸೇಲಾ ಸುರಂಗ (2024).", "Arunachal; on the road to Tawang; Sela tunnel (2024)."],
        ["ಬುಮ್ ಲಾ", "Bum La", 27.72, 91.89, "ಅರುಣಾಚಲದ ತವಾಂಗ್; ಭಾರತ–ಚೀನಾ ಸೇನಾಧಿಕಾರಿಗಳ ಗಡಿ ಸಭೆಯ ಸ್ಥಳ.", "Tawang, Arunachal; a border meeting point for Indian and Chinese army officers."],
        ["ಪಾಲಕ್ಕಾಡ್ ಕಣಿವೆ", "Palakkad Gap", 10.77, 76.65, "ಪಶ್ಚಿಮ ಘಟ್ಟದ ಅಗಲವಾದ ಅಂತರ; ನೀಲಗಿರಿ ಮತ್ತು ಅಣ್ಣಾಮಲೈ ನಡುವೆ; ಕೇರಳ–ತಮಿಳುನಾಡು.", "Wide break in the Western Ghats between the Nilgiris and Anaimalai; Kerala–Tamil Nadu."],
        ["ಲಿಪುಲೇಖ್ ಪಾಸ್", "Lipulekh Pass", 30.23, 81.03, "ಉತ್ತರಾಖಂಡ; ಭಾರತ, ಚೀನಾ ಮತ್ತು ನೇಪಾಳದ ಗಡಿಗಳು ಸೇರುವ ಪ್ರದೇಶದ ಬಳಿ ಇದೆ; ಕೈಲಾಸ–ಮಾನಸ ಸರೋವರ ಯಾತ್ರೆಯ ದಾರಿ.", "Uttarakhand, near the meeting point of India, China and Nepal; on the Kailash–Mansarovar Yatra route."]
      ],
      links: [
        ["ಚೆನಾಬ್ ಸೇತುವೆ", "Chenab Bridge", 33.15, 74.88, "ಜಮ್ಮು–ಕಾಶ್ಮೀರದ ರಿಯಾಸಿ ಜಿಲ್ಲೆ; ವಿಶ್ವದ ಅತಿ ಎತ್ತರದ ರೈಲ್ವೆ ಕಮಾನು ಸೇತುವೆ.", "Reasi district, Jammu & Kashmir; the world's highest railway arch bridge."],
        ["ಪಾಂಬನ್ ಸೇತುವೆ", "Pamban Bridge", 9.28, 79.21, "ತಮಿಳುನಾಡಿನ ಮುಖ್ಯ ಭೂಭಾಗವನ್ನು ರಾಮೇಶ್ವರಂ ದ್ವೀಪಕ್ಕೆ ಜೋಡಿಸುತ್ತದೆ; ಭಾರತದ ಮೊದಲ ವರ್ಟಿಕಲ್-ಲಿಫ್ಟ್ ಸಮುದ್ರ ಸೇತುವೆ.", "Links the Tamil Nadu mainland with Rameswaram island; India's first vertical-lift sea bridge."],
        ["ನವಿ ಮುಂಬೈ ವಿಮಾನ ನಿಲ್ದಾಣ", "Navi Mumbai Airport", 18.99, 73.07, "ಮಹಾರಾಷ್ಟ್ರ; ಮುಂಬೈ ಮಹಾನಗರ ಪ್ರದೇಶದ ಎರಡನೇ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣ.", "Maharashtra; the second international airport of the Mumbai region."],
        ["ಸಾಯಿರಾಂಗ್", "Sairang", 23.81, 92.65, "ಮಿಜೋರಾಂನ ಐಜ್ವಾಲ್ ಬಳಿ; ಬೈರಾಬಿ–ಸಾಯಿರಾಂಗ್ ರೈಲು ಮಾರ್ಗದ ಕೊನೆಯ ನಿಲ್ದಾಣ.", "Near Aizawl, Mizoram; the last station of the Bairabi–Sairang railway line."]
      ],
      ports: [
        ["ವಿಳಿಂಜಂ", "Vizhinjam", 8.38, 76.99, "ಕೇರಳದ ತಿರುವನಂತಪುರ ಬಳಿ; ಭಾರತದ ಮೊದಲ ಆಳ ಸಮುದ್ರ ಟ್ರಾನ್ಸ್‌ಶಿಪ್‌ಮೆಂಟ್ ಬಂದರು.", "Near Thiruvananthapuram, Kerala; India's first deep-water transshipment port."],
        ["ವಾಢವಣ್ ಬಂದರು", "Vadhavan Port", 19.93, 72.67, "ಮಹಾರಾಷ್ಟ್ರದ ಪಾಲ್ಘರ್ ಜಿಲ್ಲೆ; ನಿರ್ಮಾಣ ಹಂತದಲ್ಲಿರುವ ಆಳ ಸಮುದ್ರದ ದೊಡ್ಡ ಬಂದರು.", "Palghar district, Maharashtra; a large deep-water port under construction."],
        ["ಜವಾಹರಲಾಲ್ ನೆಹರೂ ಬಂದರು", "Jawaharlal Nehru Port (Nhava Sheva)", 18.95, 72.95, "ನವಿ ಮುಂಬೈ; ಭಾರತದ ಪ್ರಮುಖ ಕಂಟೇನರ್ ಬಂದರು.", "Navi Mumbai; one of India's leading container ports."],
        ["ಮುಂಬೈ ಬಂದರು", "Mumbai Port", 18.94, 72.85, "ನೈಸರ್ಗಿಕ ಬಂದರು; ಪಶ್ಚಿಮ ಕರಾವಳಿಯ ಹಳೆಯ ಪ್ರಮುಖ ಬಂದರು.", "Natural harbour; old major port of the west coast."],
        ["ಮರ್ಮಗೋವಾ", "Mormugao", 15.41, 73.80, "ಗೋವಾ; ಜುವಾರಿ ನದಿ ಅಳಿವೆ; ಕಬ್ಬಿಣದ ಅದಿರು ರಫ್ತಿಗೆ ಹೆಸರುವಾಸಿ.", "Goa, on the Zuari estuary; known for iron-ore exports."],
        ["ನವ ಮಂಗಳೂರು ಬಂದರು", "New Mangalore Port", 12.93, 74.81, "ಕರ್ನಾಟಕದ ಏಕೈಕ ಪ್ರಮುಖ ಬಂದರು; ಪಣಂಬೂರು, ಮಂಗಳೂರು.", "Karnataka's only major port; Panambur, Mangaluru."],
        ["ಕೊಚ್ಚಿ", "Kochi", 9.96, 76.27, "ಕೇರಳ; 'ಅರಬ್ಬಿ ಸಮುದ್ರದ ರಾಣಿ'; ವಲ್ಲಾರ್ಪಾಡಂ ಕಂಟೇನರ್ ಟರ್ಮಿನಲ್.", "Kerala; 'Queen of the Arabian Sea'; Vallarpadam container terminal."],
        ["ತೂತುಕುಡಿ", "Thoothukudi (V.O. Chidambaranar)", 8.75, 78.20, "ತಮಿಳುನಾಡು; ವಿ.ಒ. ಚಿದಂಬರನಾರ್ ಬಂದರು; ಮನ್ನಾರ್ ಕೊಲ್ಲಿ.", "Tamil Nadu; V.O. Chidambaranar Port on the Gulf of Mannar."],
        ["ಚೆನ್ನೈ ಬಂದರು", "Chennai Port", 13.09, 80.30, "ಕೋರಮಂಡಲ ಕರಾವಳಿಯ ಕೃತಕ ಬಂದರು.", "Artificial harbour on the Coromandel coast."],
        ["ಕಾಮರಾಜರ್ ಬಂದರು (ಎನ್ನೋರ್)", "Kamarajar Port (Ennore)", 13.26, 80.34, "ಚೆನ್ನೈ ಉತ್ತರಕ್ಕೆ; ಕಂಪನಿಯಾಗಿ ರೂಪಿಸಿದ ಮೊದಲ ಪ್ರಮುಖ ಬಂದರು.", "North of Chennai; the first major port set up as a company."],
        ["ವಿಶಾಖಪಟ್ಟಣಂ", "Visakhapatnam", 17.69, 83.29, "ಆಂಧ್ರ; ಡಾಲ್ಫಿನ್ಸ್ ನೋಸ್ ರಕ್ಷಿಸುವ ಭೂಆವೃತ ಬಂದರು; ಪೂರ್ವ ನೌಕಾ ಕಮಾಂಡ್ ಕೇಂದ್ರ.", "Andhra; landlocked harbour sheltered by Dolphin's Nose; HQ of the Eastern Naval Command."],
        ["ಪಾರಾದೀಪ್", "Paradip", 20.26, 86.67, "ಒಡಿಶಾ; ಮಹಾನದಿ ಮುಖದ ಬಳಿ; ಕಲ್ಲಿದ್ದಲು ಮತ್ತು ಕಬ್ಬಿಣದ ಅದಿರು.", "Odisha, near the Mahanadi mouth; coal and iron ore."],
        ["ಹಲ್ದಿಯಾ (ಕೋಲ್ಕತ್ತಾ ಬಂದರು)", "Haldia (Kolkata Port)", 22.03, 88.09, "ಶ್ಯಾಮಾ ಪ್ರಸಾದ್ ಮುಖರ್ಜಿ ಬಂದರಿನ ಭಾಗ; ಕೋಲ್ಕತ್ತಾ ಭಾರತದ ಪ್ರಮುಖ ನದಿ ಬಂದರು.", "Part of Syama Prasad Mookerjee Port; Kolkata is India's major riverine port."]
      ],
      science: [
        ["ತಾರಾಪುರ", "Tarapur", 19.83, 72.66, "ಮಹಾರಾಷ್ಟ್ರ; ಭಾರತದ ಮೊದಲ ವಾಣಿಜ್ಯ ಅಣು ವಿದ್ಯುತ್ ಸ್ಥಾವರ (1969).", "Maharashtra; India's first commercial nuclear power plant (1969)."],
        ["ರಾವತ್‌ಭಾಟಾ", "Rawatbhata", 24.87, 75.61, "ರಾಜಸ್ಥಾನದ ಅಣು ಸ್ಥಾವರ; ಚಂಬಲ್ ನದಿಯ ರಾಣಾ ಪ್ರತಾಪ್ ಸಾಗರ ಬಳಿ.", "Rajasthan's nuclear plant, by Rana Pratap Sagar on the Chambal."],
        ["ಕಾಕ್ರಾಪಾರ್", "Kakrapar", 21.24, 73.35, "ಗುಜರಾತ್; ದೇಶೀಯ 700 ಮೆಗಾವ್ಯಾಟ್ ರಿಯಾಕ್ಟರ್ ಮೊದಲು ಚಾಲನೆಗೊಂಡ ಸ್ಥಾವರ.", "Gujarat; site of the first indigenous 700 MW reactor."],
        ["ನರೋರಾ", "Narora", 28.16, 78.41, "ಉತ್ತರ ಪ್ರದೇಶ; ಗಂಗಾ ದಡದ ಅಣು ಸ್ಥಾವರ.", "Uttar Pradesh; nuclear plant on the Ganga."],
        ["ಕೈಗಾ", "Kaiga", 14.86, 74.44, "ಕರ್ನಾಟಕದ ಉತ್ತರ ಕನ್ನಡ; ಕಾಳಿ ನದಿ ದಡದ ಅಣು ಸ್ಥಾವರ.", "Uttara Kannada, Karnataka; nuclear plant on the Kali."]
      ]
    },
    w: {
      straits: [
        ["ಬಾಸ್ಫರಸ್ ಜಲಸಂಧಿ", "Bosporus", 41.12, 29.08, "ಕಪ್ಪು ಸಮುದ್ರ – ಮರ್ಮರಾ ಸಮುದ್ರ; ಇಸ್ತಾಂಬುಲ್; ಏಷ್ಯಾ ಮತ್ತು ಯುರೋಪ್ ನಡುವೆ.", "Black Sea to the Sea of Marmara; Istanbul; between Asia and Europe."],
        ["ಡಾರ್ಡನೆಲ್ಸ್ ಜಲಸಂಧಿ", "Dardanelles", 40.20, 26.40, "ಮರ್ಮರಾ ಸಮುದ್ರ – ಏಜಿಯನ್ ಸಮುದ್ರ; ಟರ್ಕಿ; ಮಾಂಟ್ರೊ ಒಪ್ಪಂದ 1936.", "Sea of Marmara to the Aegean; Türkiye; Montreux Convention 1936."],
        ["ಡೋವರ್ ಜಲಸಂಧಿ", "Strait of Dover", 51.00, 1.45, "ಬ್ರಿಟನ್–ಫ್ರಾನ್ಸ್; ಇಂಗ್ಲಿಷ್ ಕಾಲುವೆ – ಉತ್ತರ ಸಮುದ್ರ.", "Britain–France; English Channel to the North Sea."],
        ["ಬೇರಿಂಗ್ ಜಲಸಂಧಿ", "Bering Strait", 65.90, -168.90, "ರಷ್ಯಾ–ಅಲಾಸ್ಕಾ; ಪೆಸಿಫಿಕ್ – ಆರ್ಕ್ಟಿಕ್; ಅಂತರರಾಷ್ಟ್ರೀಯ ದಿನಾಂಕ ರೇಖೆ ಇಲ್ಲಿಂದ ಹಾದುಹೋಗುತ್ತದೆ.", "Russia–Alaska; Pacific to the Arctic; the International Date Line passes through it."],
        ["ಸುಂಡಾ ಜಲಸಂಧಿ", "Sunda Strait", -5.95, 105.80, "ಜಾವಾ–ಸುಮಾತ್ರಾ ನಡುವೆ; ಜಾವಾ ಸಮುದ್ರ – ಹಿಂದೂ ಮಹಾಸಾಗರ.", "Between Java and Sumatra; Java Sea to the Indian Ocean."],
        ["ಟಾರೆಸ್ ಜಲಸಂಧಿ", "Torres Strait", -9.90, 142.50, "ಆಸ್ಟ್ರೇಲಿಯಾ–ಪಪುವಾ ನ್ಯೂ ಗಿನಿ ನಡುವೆ.", "Between Australia and Papua New Guinea."],
        ["ಕೇಪ್ ಆಫ್ ಗುಡ್ ಹೋಪ್", "Cape of Good Hope", -34.36, 18.47, "ದಕ್ಷಿಣ ಆಫ್ರಿಕಾ; ಸೂಯೆಜ್ ಅಡಚಣೆಯಾದಾಗ ಹಡಗುಗಳ ಪರ್ಯಾಯ ಮಾರ್ಗ. ಆಫ್ರಿಕಾದ ದಕ್ಷಿಣ ತುದಿ ಕೇಪ್ ಅಗಲ್ಹಾಸ್.", "South Africa; the alternative route when Suez is disrupted. Africa's southernmost point is Cape Agulhas."]
      ],
      volcano: [
        ["ವೆಸುವಿಯಸ್", "Vesuvius", 40.82, 14.43, "ಇಟಲಿ; ಕ್ರಿ.ಶ. 79ರಲ್ಲಿ ಪಾಂಪೇ ನಗರವನ್ನು ಹೂತುಹಾಕಿತು.", "Italy; buried Pompeii in AD 79."],
        ["ಎಟ್ನಾ", "Mount Etna", 37.75, 14.99, "ಇಟಲಿಯ ಸಿಸಿಲಿ; ಯುರೋಪಿನ ಅತ್ಯಂತ ಸಕ್ರಿಯ ಜ್ವಾಲಾಮುಖಿಗಳಲ್ಲಿ ಒಂದು.", "Sicily, Italy; one of Europe's most active volcanoes."],
        ["ಫ್ಯೂಜಿ", "Mount Fuji", 35.36, 138.73, "ಜಪಾನಿನ ಅತಿ ಎತ್ತರದ ಶಿಖರ (3,776 ಮೀ); ಕೊನೆಯ ಸ್ಫೋಟ 1707.", "Japan's highest peak (3,776 m); last erupted in 1707."],
        ["ಕ್ರಕಟೋವಾ", "Krakatoa", -6.10, 105.42, "ಇಂಡೋನೇಷ್ಯಾದ ಸುಂಡಾ ಜಲಸಂಧಿ; 1883ರ ಭೀಕರ ಸ್ಫೋಟ.", "Sunda Strait, Indonesia; catastrophic eruption of 1883."],
        ["ಮೌನಾ ಲೋವಾ", "Mauna Loa", 19.48, -155.61, "ಹವಾಯಿ; ಬೃಹತ್ ಗುರಾಣಿ (shield) ಜ್ವಾಲಾಮುಖಿ; ಹಾಟ್‌ಸ್ಪಾಟ್ ಉದಾಹರಣೆ.", "Hawaii; huge shield volcano; a hotspot example."],
        ["ಕೊಟೊಪಾಕ್ಸಿ", "Cotopaxi", -0.68, -78.44, "ಈಕ್ವೆಡಾರ್; ಆಂಡೀಸ್‌ನ ಎತ್ತರದ ಸಕ್ರಿಯ ಜ್ವಾಲಾಮುಖಿ.", "Ecuador; a high active volcano in the Andes."]
      ]
    }
  };

  function norm(s) { return s.replace(/\s*\(.*?\)\s*/g, "").trim(); }
  var cache = {};
  /* all places of a map: [{ kn, en, lat, lon, layers: [id], facts: [{ kn, en, lv }] }]; the same place from several levels is merged */
  function places(m) {
    if (cache[m]) return cache[m];
    var by = {}, out = [];
    function add(p, layers, lv) {
      var k = norm(p[1]), o = by[k];
      if (!o) { o = by[k] = { key: k, kn: p[0], en: p[1], lat: p[2], lon: p[3], layers: [], facts: [] }; out.push(o); }
      layers.forEach(function (l) { if (l && o.layers.indexOf(l) < 0) o.layers.push(l); });
      o.facts.push({ kn: p[4], en: p[5], lv: lv, ly: layers });
    }
    (window.PIN_LEVELS || []).forEach(function (lv, i) {
      if (lv[0] !== m) return;
      var home = lv[4] ? "news" : "";
      if (!home) LAYERS[m].forEach(function (l) { if (Array.isArray(l[5]) && l[5].indexOf(i + 1) >= 0) home = l[0]; });
      lv[3].forEach(function (p) { var k = m + "|" + norm(p[1]); add(p, [(!lv[4] && MOVE[k]) || home, ALSO[k]], lv[4] ? i + 1 : 0); });
    });
    Object.keys(EXTRA[m]).forEach(function (l) { EXTRA[m][l].forEach(function (p) { add(p, [l], 0); }); });
    ((window.MAP_PRO_TOPICS || {})[m] || []).forEach(function (t) {                              /* 2026 book maps: after the Pin Drop news of the same place */
      if (t.news) t.sites.forEach(function (s) { if (s[9] && s[9].charAt(0) !== "-") add([s[2] === s[9] ? s[1] : s[9], s[9], s[3], s[4], "ಸುದ್ದಿ: " + s[5], "News: " + s[6]], ["news", ALSO[m + "|" + norm(s[9])]], .5); });
    });
    out.forEach(function (o) { o.facts.sort(function (a, b) { return b.lv - a.lv; }); });      /* newest news first, then static facts */
    return (cache[m] = out);
  }
  function layer(m, id) { return (LAYERS[m] || []).filter(function (l) { return l[0] === id; })[0] || null; }
  /* Pin Drop deck for one layer: [[kn, en, lat, lon, fact kn, fact en]] */
  function deck(m, id) {
    return places(m).filter(function (p) { return p.layers.indexOf(id) >= 0; }).map(function (p) {
      var f = (id === "news" ? p.facts : p.facts.filter(function (x) { return !x.lv && x.ly.indexOf(id) >= 0; }).concat(p.facts.filter(function (x) { return !x.lv; }), p.facts))[0];
      return [p.kn, p.en, p.lat, p.lon, f.kn, f.en];
    });
  }
  window.MAP_PRO = { LAYERS: LAYERS, places: places, layer: layer, deck: deck, EXTRA: EXTRA };
})();
