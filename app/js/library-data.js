// DRAFT library written by Claude from general sports-science knowledge (own words, sources noted).
// Every item is a starting point for the coach to check and correct; doses are not prescriptions.

export const SEED_VERSION = 1;

// Fills only empty fields of the default categories (ids c1..c11).
export const CATEGORY_DRAFT = {
  c1:  { stimulus: 'Rekrutim maksimal i njësive motorike me ngarkesë të lartë (≥85% 1RM), pak përsëritje.', md: 'MD-4', recovery: '48–72 orë' },
  c2:  { stimulus: 'Prodhim force me shpejtësi të lartë: kërcime, hedhje, ngritje olimpike, ngarkesë e lehtë-mesme.', md: 'MD-4; doza e vogël MD-2', recovery: '48 orë' },
  c3:  { stimulus: 'Forcë në një këmbë, stabilitet trungu dhe ijeje, lëvizje me transferim në fushë.', md: 'MD-4 / MD-3', recovery: '24–48 orë' },
  c4:  { stimulus: 'Përsëritje të shumta me ngarkesë të mesme, pushim i shkurtër: tolerancë ndaj lodhjes lokale.', md: 'MD-4 / MD-3', recovery: '48 orë' },
  c5:  { stimulus: 'Fazë e zgjatur frenuese nën ngarkesë: rrit forcën ekscentrike dhe gjatësinë e fasciklave.', md: 'Vetëm MD-4 ose më herët (≥72 orë)', recovery: '72 orë' },
  c6:  { stimulus: 'Kontraksion pa lëvizje: forcë në kënd specifik, pak dëmtim muskulor.', md: 'Çdo ditë deri MD-1 (dozë e ulët)', recovery: '12–24 orë' },
  c7:  { stimulus: 'Kapacitet dhe fuqi aerobike: vrapim i vazhdueshëm ose intervale të gjata.', md: 'MD-3 (intervale); MD+2/MD-5 (vazhdueshëm)', recovery: '24–48 orë' },
  c8:  { stimulus: 'Sprinte të shkurtra të përsëritura me pushim të pakët: fuqi anaerobe dhe rikuperim mes sprinteve.', md: 'MD-3 / MD-4', recovery: '48–72 orë' },
  c9:  { stimulus: 'Akselerim (<25 m) dhe shpejtësi maksimale (≥30 m) me pushim të plotë, cilësi maksimale.', md: 'Akselerim MD-2; shpejtësi maks. MD-3 / MD-4', recovery: '48 orë' },
  c10: { stimulus: 'Frenim dhe ndryshim drejtimi: ngarkesë e lartë ekscentrike në gju dhe ije.', md: 'MD-4 / MD-3; e lehtë MD-2', recovery: '48 orë' },
  c11: { stimulus: 'Gamë lëvizjeje, aktivizim neuromuskular, përgatitje para seancës ose ndeshjes.', md: 'Çdo ditë; MD-1 si aktivizim', recovery: 'Pa nevojë' },
};

const D = 'Draft nga Claude';
const ex = (cat, name, how, load, care, md, rec, src) => ({ cat, name, how, load, care, md, rec, src: src ? `${D}; ${src}` : D });

export const EXERCISE_DRAFT = [
  // c1 Forcë maksimale
  ex('c1', 'Squat me shtangë (back squat)', '3–5 seri × 3–5 përs., 85–90% 1RM, pushim 3 min.', 'Kuadricepsi, gluteusi, trungu.', 'Teknikë e pastër para ngarkesës; shpina neutrale.', 'MD-4', '72 orë', 'parafrazim NSCA'),
  ex('c1', 'Trap-bar deadlift', '3–4 × 3–5, 85% 1RM, pushim 3 min.', 'Zinxhiri i pasmë, gluteusi, kuadricepsi.', 'Më i sigurt për shpinën se deadlift-i klasik.', 'MD-4', '72 orë', ''),
  ex('c1', 'Split squat bullgar me ngarkesë', '3–4 × 4–6 për këmbë, ngarkesë e rëndë.', 'Kuadricepsi dhe gluteusi në një këmbë.', 'Gjuri ndjek gishtat; mos e lër të bjerë brenda.', 'MD-4', '48–72 orë', ''),
  ex('c1', 'Hip thrust me shtangë', '3–4 × 5–6, ngarkesë e rëndë, pauzë 1 s lart.', 'Gluteusi maksimal.', 'Mos e harko shpinën në fund të lëvizjes.', 'MD-4', '48 orë', ''),
  ex('c1', 'Bench press', '3–4 × 3–5, 85% 1RM.', 'Gjoksi, tricepsi, supi i përparmë.', 'Me ndihmës kur ngarkesa është maksimale.', 'MD-4', '48 orë', ''),
  ex('c1', 'Tërheqje në shufër me peshë (weighted pull-up)', '3–4 × 3–5.', 'Latissimus, bicepsi, kapja.', 'Lëvizje e plotë, pa lëkundje.', 'MD-4 / MD-3', '48 orë', ''),

  // c2 Fuqi eksplozive
  ex('c2', 'Countermovement jump (CMJ)', '3–4 × 5 kërcime, pushim 2 min, përpjekje maksimale.', 'Zgjatësit e këmbës, cikli zgjatje-shkurtim.', 'Ulje e butë mbi dy këmbë.', 'MD-4; 1×3 MD-2', '48 orë', ''),
  ex('c2', 'Jump squat me ngarkesë të lehtë', '3–4 × 4–5, 20–30% 1RM.', 'Fuqia e këmbëve.', 'Ulje e kontrolluar; ndalo kur bie shpejtësia.', 'MD-4', '48 orë', ''),
  ex('c2', 'Hang power clean', '4 × 3, 70–80% 1RM.', 'Shtrirje e trefishtë (kyç, gju, ije).', 'Vetëm me teknikë të mësuar mirë.', 'MD-4', '48 orë', 'parafrazim NSCA'),
  ex('c2', 'Hedhje e topit medicinal përpara (chest pass)', '3 × 6, top 3–5 kg.', 'Fuqia e pjesës së sipërme dhe e trungut.', 'Mur ose partner i sigurt.', 'MD-4 / MD-2', '24 orë', ''),
  ex('c2', 'Kërcime të njëpasnjëshme horizontale (bounding)', '3–4 × 20–30 m.', 'Elasticiteti i këmbës, fuqia horizontale.', 'Volum i ulët në fillim; sipërfaqe e butë.', 'MD-4', '48–72 orë', ''),
  ex('c2', 'Drop jump nga kuti e ulët', '3 × 5, kuti 30–40 cm, kontakt i shkurtër.', 'Reaktiviteti, ngurtësia e kyçit.', 'Vetëm me bazë të mirë force.', 'MD-4', '72 orë', ''),

  // c3 Forcë funksionale
  ex('c3', 'Deadlift romanian në një këmbë', '3 × 8 për këmbë, ngarkesë e mesme.', 'Ishiokruralët, gluteusi, ekuilibri.', 'Ija drejt, pa rrotullim të legenit.', 'MD-4 / MD-3', '48 orë', ''),
  ex('c3', 'Step-up në kuti', '3 × 8 për këmbë.', 'Kuadricepsi, gluteusi, stabiliteti i gjurit.', 'Shtyj me këmbën lart, jo me atë poshtë.', 'MD-3', '24–48 orë', ''),
  ex('c3', 'Copenhagen plank', '2–3 × 20–30 s për anë (nivel sipas lojtarit).', 'Aduktorët, trungu anësor.', 'Fillo me gjurin në stol; progresion i ngadaltë.', 'MD-4 / MD-3', '48 orë', 'parafrazim Harøy et al. 2019'),
  ex('c3', 'Pallof press', '3 × 10 për anë, llastik ose kabllo.', 'Anti-rrotullim i trungut.', 'Legeni dhe shpatullat të palëvizura.', 'Çdo ditë deri MD-2', '24 orë', ''),
  ex('c3', 'Ecje me pesha (farmer carry)', '3 × 30 m, pesha të rënda.', 'Kapja, trungu, qëndrimi.', 'Shpatullat poshtë, hapa të shkurtër.', 'MD-3', '24 orë', ''),
  ex('c3', 'Lateral lunge', '3 × 8 për anë.', 'Aduktorët, gluteusi i mesëm, mobiliteti i ijes.', 'Thembra në tokë, gjuri mbi gishtat.', 'MD-3', '24–48 orë', ''),

  // c4 Forcë-rezistencë
  ex('c4', 'Qark me peshën e trupit', '3 xhiro × 6 ushtrime × 30 s, pushim 15 s.', 'Toleranca ndaj lodhjes, gjithë trupi.', 'Teknika para shpejtësisë.', 'MD-4 / MD-3', '48 orë', ''),
  ex('c4', 'Goblet squat me përsëritje të larta', '3 × 15–20, pushim 45 s.', 'Kuadricepsi, gluteusi.', 'Ngarkesë e mesme, pa ra teknika.', 'MD-4', '48 orë', ''),
  ex('c4', 'Sled push i gjatë', '4–6 × 20–30 m, ngarkesë e mesme.', 'Këmbët, kapaciteti anaerobik.', 'Trungu i fortë, hapa të vazhdueshëm.', 'MD-4', '48 orë', ''),
  ex('c4', 'Push-up me pauza', '3 × 15, 1 s poshtë.', 'Gjoksi, tricepsi, trungu.', 'Trupi në një vijë.', 'MD-3', '24 orë', ''),
  ex('c4', 'Lunge në ecje me pesha', '3 × 20 hapa.', 'Këmbët dhe ekuilibri.', 'Gjuri prapa nuk përplaset në tokë.', 'MD-4', '48 orë', ''),

  // c5 Ekscentrik
  ex('c5', 'Nordic hamstring curl', '2–3 × 4–6, progresion javor.', 'Ishiokruralët në zgjatje.', 'Vetëm ≥72 orë para ndeshjes; dhimbje muskulore në javët e para.', 'MD-4 ose më herët', '72 orë', 'parafrazim van der Horst et al. 2015'),
  ex('c5', 'Squat ekscentrik i ngadaltë (4 s poshtë)', '3 × 5, 70–75% 1RM.', 'Kuadricepsi në frenim.', 'Kontroll i plotë në fazën poshtë.', 'MD-4', '72 orë', ''),
  ex('c5', 'Flywheel squat', '3–4 × 6–8 pas 2 përs. ngrohjeje.', 'Mbingarkesë ekscentrike e kuadricepsit dhe gluteusit.', 'Mëso ritmin para intensitetit.', 'MD-4', '72 orë', ''),
  ex('c5', 'Razor curl', '2–3 × 5.', 'Ishiokruralët, ija dhe gjuri bashkë.', 'Alternativë e Nordic-ut për fillestarët.', 'MD-4', '72 orë', ''),
  ex('c5', 'Ulje ekscentrike e pulpës në shkallë', '3 × 10–15, ngadalë.', 'Gastroknemiusi, soleusi, tendina e Akilit.', 'Ngjitu me dy këmbë, zbrit me një.', 'MD-4', '48–72 orë', ''),
  ex('c5', 'Ulje ekscentrike në stol (Spanish squat ekscentrik)', '3 × 8, 4 s poshtë.', 'Kuadricepsi dhe tendina patelare.', 'Ndalo nëse ka dhimbje patelare.', 'MD-4', '72 orë', ''),

  // c6 Izometrik
  ex('c6', 'Ura e ishiokruralëve izometrike', '3–5 × 20–30 s, 40–70% përpjekje.', 'Ishiokruralët pa dëmtim muskulor.', 'Përpjekja ulet kur muskuli është i ngarkuar (40–50%).', 'Deri MD-1', '12–24 orë', ''),
  ex('c6', 'Spanish squat izometrik', '4–5 × 30–45 s.', 'Kuadricepsi, tendina patelare.', 'Mirë për tendinopati patelare; shtrëngim i qetë.', 'Deri MD-2', '24 orë', ''),
  ex('c6', 'Shtrëngim aduktorësh me top', '3–5 × 5 s maksimale ose 30 s mesatare.', 'Aduktorët.', 'Kontroll i shpejtë i aduktorëve para seancës.', 'Çdo ditë', '12 orë', ''),
  ex('c6', 'Ngritje e pulpës izometrike', '3–4 × 30 s.', 'Pulpa dhe tendina e Akilit.', 'Gjuri i drejtë dhe i përkulur për të dy muskujt.', 'Deri MD-1', '12–24 orë', ''),
  ex('c6', 'Isometric mid-thigh pull', '3–5 × 3–5 s maksimale.', 'Forca maksimale pa lëvizje; edhe si test.', 'Pozicion i saktë i ijes dhe shpinës.', 'MD-4 / MD-3', '24–48 orë', ''),
  ex('c6', 'Plank anësor', '3 × 30–45 s për anë.', 'Trungu anësor, gluteusi i mesëm.', 'Trupi në një vijë.', 'Çdo ditë', '12 orë', ''),

  // c7 Aerobik
  ex('c7', 'Vrapim i vazhdueshëm i lehtë', '20–30 min, 65–75% FCmax.', 'Kapaciteti aerobik, rikuperimi.', 'Për lojtarët që nuk luajtën ose për rikuperim.', 'MD+2 / MD-5', '24 orë', ''),
  ex('c7', 'Intervale 4×4 min', '4 × 4 min në 90–95% FCmax, 3 min rikuperim aktiv.', 'Fuqia aerobike (VO2max).', 'Kërkon pulsometër ose RPE 8–9.', 'MD-3', '48 orë', 'parafrazim Helgerud et al. 2001'),
  ex('c7', 'Intervale 15-15', '2–3 seri × 8 min (15 s vrap / 15 s pushim), 90–100% VIFT.', 'Fuqia aerobike me ngarkesë të ulët neuromuskulare.', 'Distanca llogaritet nga testi 30-15 IFT.', 'MD-3', '48 orë', 'parafrazim Buchheit & Laursen 2013'),
  ex('c7', 'Tempo runs në gjatësi të fushës', '8–12 × 100 m në ~70% shpejtësie, ecje 30–45 s.', 'Kapaciteti aerobik dhe teknika e vrapit.', 'Jo sprint; ritëm i kontrolluar.', 'MD-3 / MD+2', '24 orë', ''),
  ex('c7', 'SSG e gjerë aerobike (5v5 deri 8v8)', '3–4 × 6–8 min, ≥100 m²/lojtar.', 'Aerobik me topin, pak COD.', 'Kontrollo indeksin te dritarja SSG.', 'MD-3', '24–48 orë', ''),

  // c8 RSA
  ex('c8', 'RSA 6 × 30 m', '6 × 30 m, nisje çdo 20 s; 2–3 seri, 4 min mes serive.', 'Fuqia anaerobe dhe rikuperimi mes sprinteve.', 'Ndalo serinë kur koha bie >5–7%.', 'MD-3 / MD-4', '48–72 orë', 'parafrazim Bishop et al. 2011'),
  ex('c8', 'Shuttle RSA 6 × (20+20 m)', '6 përsëritje, nisje çdo 25 s.', 'RSA me frenim dhe COD.', 'Ngarkesë e lartë në frenim: pas saj mos vendos SSG me indeks të lartë.', 'MD-4', '72 orë', ''),
  ex('c8', 'Sprinte të përsëritura me top', '2 × 6 × 20 m me topin në fund, pushim 20 s.', 'RSA me kontekst loje.', 'Ruaj cilësinë e sprintit.', 'MD-3', '48 orë', ''),
  ex('c8', 'Sprinte reaktive në sinjal', '8–10 × 10–15 m në sinjal, pushim 30 s.', 'Reagim dhe akselerim i përsëritur.', 'Sinjale vizuale ose zanore, jo të parashikueshme.', 'MD-3 / MD-2', '48 orë', ''),

  // c9 Shpejtësi / Akselerim
  ex('c9', 'Akselerime 10–20 m', '6–8 × 10–20 m, pushim 60–90 s, përpjekje maksimale.', 'Akselerim, forcë horizontale.', 'Pushim i plotë: cilësia, jo lodhja.', 'MD-2', '24–48 orë', ''),
  ex('c9', 'Shpejtësi maksimale me nisje fluturuese', '4–6 × 20 m maksimale pas 20 m nisje, pushim 3 min.', 'Shpejtësia maksimale (≥30 m gjithsej).', 'Ishiokruralët e ngrohur mirë; jo në lodhje.', 'MD-3 / MD-4', '48 orë', ''),
  ex('c9', 'Sled sprint i rëndë', '6 × 10–15 m, ngarkesë që ul shpejtësinë 30–50%.', 'Forca horizontale në akselerim.', 'Pozicion i përkulur, shtyj nga toka.', 'MD-4 / MD-3', '48 orë', ''),
  ex('c9', 'Nisje nga pozicione të ndryshme', '6–8 × 10 m nga shtrirë, ulur, mbrapsht.', 'Akselerim dhe reagim.', 'Pushim 60 s.', 'MD-2', '24 orë', ''),
  ex('c9', 'Hill sprints', '6–8 × 15–20 m në pjerrësi 5–10%.', 'Akselerim, fuqia e këmbës.', 'Zbritje duke ecur.', 'MD-4', '48 orë', ''),

  // c10 COD
  ex('c10', 'Test/stërvitje 505', '6 × 505 (kthim 180°), pushim 90 s.', 'Frenim dhe rinisje.', 'Ngarkesë e lartë ekscentrike në gju.', 'MD-4 / MD-3', '48 orë', ''),
  ex('c10', 'Kthesa 45° dhe 90° (cuts)', '3 × 6 për anë.', 'Teknika e ndryshimit të drejtimit, frenim i pjesshëm.', 'Gjuri mbi gishtat, trungu i ulët.', 'MD-3; e lehtë MD-2', '48 orë', ''),
  ex('c10', 'Slalom me kone', '6–8 përsëritje, 15–20 m.', 'Lëvizje laterale, ritmi i këmbëve.', 'Kone në distanca të ndryshme.', 'MD-3', '24–48 orë', ''),
  ex('c10', 'COD reaktiv në sinjal (mirror drill)', '6 × 6–8 s, pushim 45 s.', 'Reagim dhe COD.', 'Në çifte: njëri drejton, tjetri ndjek.', 'MD-3', '48 orë', ''),
  ex('c10', 'Frenime deceleracioni', '4–6 × 15 m sprint + ndalim në 3 hapa.', 'Forca e frenimit, mbrojtja e gjurit.', 'Mëso frenimin para COD të shpejtë.', 'MD-4', '48 orë', ''),

  // c11 Mobilitet / Aktivizim
  ex('c11', 'Mobilitet i ijes 90/90', '2 × 6–8 për anë.', 'Rrotullimi i brendshëm dhe i jashtëm i ijes.', 'Lëvizje e kontrolluar, pa dhimbje.', 'Çdo ditë', 'Pa nevojë', ''),
  ex('c11', 'World\'s greatest stretch', '2 × 5 për anë.', 'Ija, kraharori, ishiokruralët.', 'Pjesë e ngrohjes.', 'Çdo ditë', 'Pa nevojë', ''),
  ex('c11', 'Aktivizim i gluteusit me llastik', '2 × 12 ecje anësore + 12 ura.', 'Gluteusi i mesëm dhe maksimal.', 'Para seancave të forcës dhe MD-1.', 'Çdo ditë; MD-1', 'Pa nevojë', ''),
  ex('c11', 'Mobilitet i kyçit të këmbës (knee to wall)', '2 × 10 për anë.', 'Dorsifleksioni i kyçit.', 'Thembra në tokë.', 'Çdo ditë', 'Pa nevojë', ''),
  ex('c11', 'Skipping A dhe B', '2–3 × 20 m secila.', 'Teknika e vrapit, aktivizim neuromuskular.', 'Para punës së shpejtësisë.', 'Çdo ditë; MD-1', 'Pa nevojë', ''),
  ex('c11', 'Aktivizim MD-1: sprinte të shkurtra', '3–4 × 10 m në 90%, pushim i plotë.', 'Aktivizim neuromuskular pa lodhje.', 'Volum shumë i ulët.', 'MD-1', 'Pa nevojë', ''),
];
