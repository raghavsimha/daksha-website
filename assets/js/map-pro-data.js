/* Daksha Map Pro (/maps/pro/): layers and places. Used by map-pro.js and by Pin Drop's "play this layer" (mind-pin.js, #lyr-<map>-<layer>).
   Most places come from Pin Drop (mind-pin-levels.js): a layer lists the level numbers it uses, so news levels appended there
   only need their number added to a "news" layer (levels with a difficulty tag are picked up automatically).
   EXTRA = places only Map Pro has. Place = [name kn, name en, lat, lon, fact kn, fact en]. Check with tools/website/map_pro_check.js + .py */
(function () {
  /* id, kn, en, icon, colour, Pin Drop levels */
  var LAYERS = {
    ka: [
      ["news", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news", "📰", "#C62828", "news"],
      ["hq", "ಜಿಲ್ಲಾ ಕೇಂದ್ರಗಳು", "District HQs", "🏙", "#37474F", [1, 2, 3, 4]],
      ["dams", "ಅಣೆಕಟ್ಟುಗಳು", "Dams", "🌊", "#1565C0", [5]],
      ["falls", "ಜಲಪಾತ ಮತ್ತು ಉಗಮ", "Falls & sources", "💧", "#00838F", [6]],
      ["heritage", "ಪರಂಪರೆ ತಾಣಗಳು", "Heritage sites", "🛕", "#A1560B", [7, 8]],
      ["edicts", "ಅಶೋಕನ ಶಾಸನಗಳು", "Ashokan edicts", "📜", "#7B4B94", []],
      ["wild", "ವನ್ಯಜೀವಿ ತಾಣಗಳು", "Wildlife areas", "🐅", "#2E7D32", [9]],
      ["hills", "ಬೆಟ್ಟಗಳು", "Hills & peaks", "⛰", "#6D4C41", [10]],
      ["coast", "ಕರಾವಳಿ ಮತ್ತು ದ್ವೀಪ", "Coast & islands", "🏖", "#0277BD", [11]],
      ["industry", "ಕೈಗಾರಿಕೆ ಮತ್ತು ವಿಜ್ಞಾನ", "Industry & science", "🏭", "#AD1457", [12]]
    ],
    in: [
      ["news", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news", "📰", "#C62828", "news"],
      ["caps", "ರಾಜಧಾನಿಗಳು", "Capitals", "🏛", "#37474F", [13, 14, 15]],
      ["dams", "ಅಣೆಕಟ್ಟುಗಳು", "Dams", "🌊", "#1565C0", [16]],
      ["lakes", "ಸರೋವರಗಳು", "Lakes", "💧", "#00838F", [17]],
      ["parks", "ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನಗಳು", "National parks", "🐅", "#2E7D32", [18]],
      ["heritage", "ವಿಶ್ವ ಪರಂಪರೆ", "World Heritage", "🛕", "#A1560B", [19]],
      ["indus", "ಸಿಂಧೂ ನಾಗರಿಕತೆ", "Indus sites", "🏺", "#BF360C", []],
      ["edicts", "ಅಶೋಕನ ಶಾಸನಗಳು", "Ashokan edicts", "📜", "#7B4B94", []],
      ["history", "ಯುದ್ಧ ಮತ್ತು ಸ್ವಾತಂತ್ರ್ಯ ಹೋರಾಟ", "Battles & freedom struggle", "⚔", "#8E2430", [20, 21]],
      ["peaks", "ಶಿಖರಗಳು", "Peaks", "⛰", "#6D4C41", [22]],
      ["passes", "ಕಣಿವೆ ದಾರಿಗಳು", "Mountain passes", "🏔", "#455A64", []],
      ["ports", "ಪ್ರಮುಖ ಬಂದರುಗಳು", "Major ports", "⚓", "#283593", []],
      ["science", "ಅಣು ಮತ್ತು ಬಾಹ್ಯಾಕಾಶ", "Nuclear & space", "🚀", "#AD1457", [23]],
      ["islands", "ದ್ವೀಪ ಮತ್ತು ತುದಿಗಳು", "Islands & extremes", "🏝", "#0277BD", [24]]
    ],
    w: [
      ["news", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news", "📰", "#C62828", "news"],
      ["caps", "ರಾಜಧಾನಿಗಳು", "Capitals", "🏛", "#37474F", [25, 26]],
      ["straits", "ಜಲಸಂಧಿ ಮತ್ತು ಕಾಲುವೆ", "Straits & canals", "🚢", "#283593", [27]],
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
    "in|Kavaratti": "caps", "in|Sri Vijaya Puram": "caps", "in|Sarnath": "edicts", "in|Sanchi": "edicts", "in|Lipulekh Pass": "passes",
    "in|Vadhavan Port": "ports", "in|Lonar Lake": "lakes", "in|Tso Kar Lake": "lakes", "in|Sheshnag Lake": "lakes", "in|Sukhna Wetland": "lakes",
    "in|Veeranam Lake": "lakes", "in|Bakhira Lake": "lakes", "in|Kuno National Park": "parks", "in|Sriharikota": "science",
    "ka|Bhadra Dam": "dams", "ka|Bhadra Tiger Reserve": "wild", "ka|Lakkundi": "heritage", "ka|Barakuru": "heritage"
  };

  var EXTRA = {
    ka: {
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
        ["ಕೈಬುಲ್ ಲಾಮ್ಜಾವೊ", "Keibul Lamjao", 24.50, 93.83, "ಮಣಿಪುರದ ಲೋಕ್‌ಟಕ್ ಸರೋವರದಲ್ಲಿರುವ ವಿಶ್ವದ ಏಕೈಕ ತೇಲುವ ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನ; ಸಂಗಾಯ್ ಜಿಂಕೆ.", "The world's only floating national park, on Loktak Lake, Manipur; sangai deer."]
      ],
      indus: [
        ["ರಾಖಿಗಢಿ", "Rakhigarhi", 29.29, 76.11, "ಹರಿಯಾಣದ ಹಿಸಾರ್; ಭಾರತದ ಅತಿ ದೊಡ್ಡ ಹರಪ್ಪಾ ತಾಣಗಳಲ್ಲಿ ಒಂದು; ಅಸ್ಥಿಪಂಜರದ ಡಿಎನ್‌ಎ ಅಧ್ಯಯನ.", "Hisar, Haryana; one of the largest Harappan sites; DNA study of a skeleton."],
        ["ಕಾಲಿಬಂಗಾನ್", "Kalibangan", 29.47, 74.13, "ರಾಜಸ್ಥಾನ, ಘಗ್ಗರ್ ದಡ; ಉಳುಮೆ ಮಾಡಿದ ಹೊಲದ ಗುರುತು ಮತ್ತು ಅಗ್ನಿಕುಂಡಗಳು.", "Rajasthan, on the Ghaggar; traces of a ploughed field and fire altars."],
        ["ಬನಾವಲಿ", "Banawali", 29.60, 75.39, "ಹರಿಯಾಣದ ಫತೇಹಾಬಾದ್; ಮಣ್ಣಿನ ನೇಗಿಲಿನ ಮಾದರಿ ದೊರೆತ ತಾಣ.", "Fatehabad, Haryana; a clay model of a plough was found here."],
        ["ರೋಪರ್", "Ropar (Rupnagar)", 30.97, 76.53, "ಪಂಜಾಬ್, ಸಟ್ಲೆಜ್ ದಡ; ಮನುಷ್ಯನ ಜೊತೆ ನಾಯಿಯ ಸಮಾಧಿ.", "Punjab, on the Sutlej; a dog was buried with its human here."],
        ["ಸುರ್ಕೋಟಡಾ", "Surkotada", 23.62, 70.84, "ಗುಜರಾತ್‌ನ ಕಚ್; ಕುದುರೆಯ ಮೂಳೆಗಳೆಂದು ಹೇಳಲಾದ ಅವಶೇಷಗಳಿಂದ ಚರ್ಚೆಯಲ್ಲಿರುವ ತಾಣ.", "Kutch, Gujarat; debated for bones claimed to be those of a horse."],
        ["ಆಲಂಗೀರ್‌ಪುರ", "Alamgirpur", 29.00, 77.48, "ಉತ್ತರ ಪ್ರದೇಶದ ಮೀರಠ್; ಹರಪ್ಪಾ ನಾಗರಿಕತೆಯ ಪೂರ್ವ ತುದಿಯ ತಾಣ; ಹಿಂಡನ್ ನದಿ.", "Meerut, Uttar Pradesh; the eastern limit of the Harappan civilisation; Hindon river."],
        ["ದೈಮಾಬಾದ್", "Daimabad", 19.51, 74.70, "ಮಹಾರಾಷ್ಟ್ರ; ದಕ್ಷಿಣ ತುದಿಯ ತಾಣ; ಕಂಚಿನ ರಥ ಮತ್ತು ಪ್ರಾಣಿಗಳ ಪ್ರತಿಮೆಗಳು.", "Maharashtra; the southern limit; bronze chariot and animal figures."]
      ],
      edicts: [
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
        ["ಪಾಲಕ್ಕಾಡ್ ಕಣಿವೆ", "Palakkad Gap", 10.77, 76.65, "ಪಶ್ಚಿಮ ಘಟ್ಟದ ಅಗಲವಾದ ಅಂತರ; ನೀಲಗಿರಿ ಮತ್ತು ಅಣ್ಣಾಮಲೈ ನಡುವೆ; ಕೇರಳ–ತಮಿಳುನಾಡು.", "Wide break in the Western Ghats between the Nilgiris and Anaimalai; Kerala–Tamil Nadu."]
      ],
      ports: [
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
      o.facts.push({ kn: p[4], en: p[5], lv: lv });
    }
    (window.PIN_LEVELS || []).forEach(function (lv, i) {
      if (lv[0] !== m) return;
      var home = lv[4] ? "news" : "";
      if (!home) LAYERS[m].forEach(function (l) { if (Array.isArray(l[5]) && l[5].indexOf(i + 1) >= 0) home = l[0]; });
      lv[3].forEach(function (p) { var k = m + "|" + norm(p[1]); add(p, [(!lv[4] && MOVE[k]) || home, ALSO[k]], lv[4] ? i + 1 : 0); });
    });
    Object.keys(EXTRA[m]).forEach(function (l) { EXTRA[m][l].forEach(function (p) { add(p, [l], 0); }); });
    out.forEach(function (o) { o.facts.sort(function (a, b) { return b.lv - a.lv; }); });      /* newest news first, then static facts */
    return (cache[m] = out);
  }
  function layer(m, id) { return (LAYERS[m] || []).filter(function (l) { return l[0] === id; })[0] || null; }
  /* Pin Drop deck for one layer: [[kn, en, lat, lon, fact kn, fact en]] */
  function deck(m, id) {
    return places(m).filter(function (p) { return p.layers.indexOf(id) >= 0; }).map(function (p) {
      var f = (id === "news" ? p.facts : p.facts.filter(function (x) { return !x.lv; }).concat(p.facts))[0];
      return [p.kn, p.en, p.lat, p.lon, f.kn, f.en];
    });
  }
  window.MAP_PRO = { LAYERS: LAYERS, places: places, layer: layer, deck: deck, EXTRA: EXTRA };
})();
