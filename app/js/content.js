// DRAFT reference windows written by Claude in its own words from general sports-science knowledge.
// Doses are starting points, not prescriptions. Cells starting with "po:", "kuf:" or "jo:" get decision colour.

export const PAGES = {
  warmup: {
    intro: 'Ngrohja ndjek strukturën RAMP: ngre temperaturën, aktivizo dhe mobilizo, pastaj potenco cilësinë që vjen në seancë.',
    cols: ['Dita', 'Rutina', 'Kohë', 'Potencimi në fund'],
    rows: [
      ['MD-4 (forcë)', 'RAMP + aktivizim gluteus/trung', '15 min', 'CMJ 2×3, akselerime 3×10 m'],
      ['MD-3 (kondicion)', 'FIFA 11+ pjesa 1 dhe 2', '15–20 min', 'Ndryshime ritmi 4×30 m'],
      ['MD-2 (shpejtësi)', 'RAMP me skipping A/B', '15 min', 'Akselerime progresive 4×20 m'],
      ['MD-1 (aktivizim)', 'RAMP i shkurtër', '10 min', 'Sprinte 3×10 m në 90%'],
      ['MD (ndeshje)', 'RAMP i plotë', '20–25 min', 'Sprinte 2–3×20 m, kërcime 2×3'],
      ['MD+1 (rikuperim)', 'Mobilitet dhe vrapim i lehtë', '10 min', 'Pa potencim'],
    ],
    sections: [
      { h: 'RAMP hap pas hapi', p: [
        '<b>Raise:</b> 4–6 min vrapim i lehtë, lëvizje anësore dhe mbrapsht, me ose pa top. Synimi: temperatura e muskujve dhe rrahjet e zemrës.',
        '<b>Activate &amp; Mobilise:</b> ija 90/90, lunge me rrotullim, ura e gluteusit, aktivizim aduktorësh. Lëvizjet që do të përdoren në seancë.',
        '<b>Potentiate:</b> intensiteti rritet deri afër maksimumit në cilësinë e ditës: kërcime para forcës, sprinte para shpejtësisë, ndryshime drejtimi para COD.',
      ] },
      { h: 'FIFA 11+ shkurt', p: [
        'Tri pjesë: vrapim me partner, forcë/ekuilibër/pliometri në tri nivele vështirësie, pastaj vrapim me ndryshime drejtimi. Programi është falas nga FIFA dhe ka ulur dëmtimet në studime me lojtarë amatorë.',
        'Për palestër: pjesa 2 (Nordic, plank, squat në një këmbë, kërcime) bëhet si qark i shkurtër.',
      ] },
    ],
    src: 'Draft nga Claude; parafrazim i RAMP (Jeffreys 2007) dhe FIFA 11+ (Soligard et al. 2008).',
  },

  strength: {
    intro: 'Katër cilësitë e forcës, me dozën bazë dhe vendin në javë. Për ushtrimet konkrete hap Bibliotekën.',
    cols: ['Cilësia', 'Seri × përs.', 'Ngarkesa', 'Pushim', 'Dita'],
    rows: [
      ['Forcë maksimale', '3–5 × 3–5', '85–90% 1RM', '3 min', 'MD-4'],
      ['Fuqi eksplozive', '3–5 × 3–5', '30–70% 1RM, shpejt', '2–3 min', 'MD-4; pak MD-2'],
      ['Forcë funksionale', '2–3 × 6–10', 'Mesme, një këmbë', '60–90 s', 'MD-4 / MD-3'],
      ['Forcë-rezistencë', '2–3 × 12–20', '50–65% 1RM', '30–60 s', 'MD-4 / MD-3'],
      ['Ekscentrik', '2–3 × 4–6', 'E lartë, e ngadaltë', '2–3 min', 'Vetëm ≥MD-4'],
      ['Izometrik', '3–5 × 20–45 s', '40–70% përpjekje', '60 s', 'Deri MD-1'],
    ],
    sections: [
      { h: 'Në palestër', p: [
        'Forca maksimale dhe eksplozive bëhen kur lojtari është i freskët: në fillim të seancës ose në seancë më vete, jo pas kondicionit të rëndë.',
        'Me një ndeshje në javë: dy seanca forcë (MD-4 e plotë, MD-2 e shkurtër eksplozive). Me dy ndeshje: vetëm mirëmbajtje, 1 seancë e shkurtër 48 orë pas ndeshjes.',
        'Sezoni përgatitor: 2–3 seanca në javë, nga forca bazë drejt fuqisë.',
      ] },
      { h: 'Në fushë', p: [
        'Sled push/pull, sprinte në pjerrësi dhe kërcime e lidhin forcën me lëvizjen e lojës.',
        'Pas forcës maksimale ose ekscentrike, SSG me indeks të lartë COD+Neuro kufizohet (shih dritaren SSG).',
      ] },
      { h: 'Rregulla', p: [
        'Ekscentriku i plotë vetëm ≥72 orë para ndeshjes; nga MD-3 vetëm izometrik, koncentrik i lehtë dhe aktivizim.',
        'Ul vëllimin 30–50% kur ACWR është mbi pragun "Kujdes" ose kur lojtari raporton muskul të ngarkuar.',
      ] },
    ],
    src: 'Draft nga Claude; parafrazim i parimeve NSCA dhe literaturës së periodizimit në futboll.',
  },

  speed: {
    intro: 'Cilësitë e kondicionit dhe shpejtësisë, me formatin bazë dhe vendin në javë.',
    cols: ['Cilësia', 'Formati bazë', 'Intensiteti', 'Pushim', 'Dita'],
    rows: [
      ['Aerobik (kapacitet)', '20–30 min vazhdueshëm', '65–75% FCmax', '—', 'MD+2 / MD-5'],
      ['Fuqi aerobike', '4×4 min ose 15-15', '90–95% FCmax', '3 min / 15 s', 'MD-3'],
      ['RSA', '2–3 × 6 × 20–30 m', 'Maksimale', '20 s / 4 min', 'MD-3 / MD-4'],
      ['Shpejtësi maksimale', '4–6 × 20 m fluturuese', 'Maksimale', '3 min', 'MD-3 / MD-4'],
      ['Akselerim', '6–8 × 10–20 m', 'Maksimale', '60–90 s', 'MD-2'],
      ['COD', '6 × 505 ose cuts', 'E lartë', '90 s', 'MD-4 / MD-3'],
    ],
    sections: [
      { h: 'Akselerim apo shpejtësi maksimale', p: [
        'Nën rreth 25 m lojtari është ende duke përshpejtuar; shpejtësia maksimale arrihet pas 25–30 m. Pragjet ndryshohen te Cilësimet dhe përdoren edhe nga dritarja SSG.',
        'Akselerimi ngarkon më pak ishiokruralët dhe mund të bëhet afër ndeshjes (MD-2). Shpejtësia maksimale ngarkon më shumë ishiokruralët: MD-3 ose më herët.',
      ] },
      { h: 'Në fushë', p: [
        'Fuqia aerobike mund të punohet me SSG të gjera (≥100 m²/lojtar) ose me intervale pa top. Me SSG kontrollo indeksin pas stimuli të rëndë.',
        'RSA dhe shpejtësia maksimale kërkojnë pushim të plotë mes serive; kur koha e sprintit bie mbi 5–7%, ndalo serinë.',
      ] },
      { h: 'Ekspozimi javor', p: [
        'Synim praktik: lojtari arrin ≥90% të shpejtësisë maksimale të paktën një herë në javë, sidomos lojtarët që luajnë pak minuta.',
      ] },
    ],
    src: 'Draft nga Claude; parafrazim i Buchheit & Laursen 2013 (HIIT), Bishop et al. 2011 (RSA), Helgerud et al. 2001.',
  },

  rtp: {
    intro: 'Fazat e kthimit pas dëmtimit. Kalimi nga një fazë në tjetrën vendoset nga stafi mjekësor; aplikacioni vetëm i rendit kriteret.',
    cols: ['Faza', 'Qëllimi', 'Kriteri i kalimit', 'Vendos'],
    rows: [
      ['1. Mbrojtje', 'Ul dhimbjen dhe ënjtjen', 'Dhimbje minimale në ecje', 'jo:Mjeku'],
      ['2. Lëvizje dhe forcë', 'Gamë e plotë, forcë bazë', 'Forcë ≥70% e anës së shëndoshë', 'kuf:Fizioterapisti'],
      ['3. Vrapim progresiv', 'Vrapim linear deri 80% shpejtësie', 'Vrapim pa dhimbje, forcë ≥80%', 'kuf:Fizio + përgatitësi'],
      ['4. Rehabilitim në fushë', 'Sprint, COD, top, GPS', 'Shpejtësi ≥95%, forcë ≥90%', 'kuf:Fizio + përgatitësi'],
      ['5. Stërvitje me ekipin', 'Kontakt dhe vendime loje', '1–2 javë stërvitje të plota', 'kuf:Trajneri + mjeku'],
      ['6. Kthim në ndeshje', 'Minuta të kufizuara, pastaj të plota', 'Ngarkesë e javës ≈ e lojtarëve të tjerë', 'po:Stafi bashkë'],
    ],
    sections: [
      { h: 'Si përdoret', p: [
        'Dhimbja e fortë ose çdo dyshim për dëmtim shkon menjëherë te stafi mjekësor. Aplikacioni nuk jep diagnozë.',
        'Kriteret janë pikënisje të zakonshme në literaturë; çdo dëmtim (ishiokruralë, aduktorë, LCA, kyç) ka kriteret e veta që i vendos stafi.',
      ] },
      { h: 'Kriteret e matshme', p: [
        'Forca: krahasim me anën e shëndoshë (LSI) ose me vlerën para dëmtimit, p.sh. Nordic ose shtrëngimi i aduktorëve me VALD.',
        'Fusha: GPS (distanca, shpejtësia maksimale, sprinte) krahasuar me profilin e lojtarit para dëmtimit.',
        'Rikthimi i ngarkesës: përdor Load Monitor që ACWR të mos kalojë pragun "Kujdes" në javët e kthimit.',
      ] },
    ],
    src: 'Draft nga Claude; parafrazim i konsensusit të Bernit për RTP (Ardern et al. 2016).',
  },

  preventionMore: {
    sections: [
      { h: 'Biomekanika e ijes', p: [
        'Ija lidh trungun me këmbën: dobësi e gluteusit të mesëm lejon gjurin të bjerë brenda në ulje dhe ndryshim drejtimi, që ngarkon LCA-në dhe tendinën patelare.',
        'Aduktorët dhe abduktorët duhet të jenë të balancuar; raporti aduktor/abduktor nën rreth 0.8 përmendet në literaturë si sinjal rreziku për dhimbje inguinale.',
        'Mobiliteti i rrotullimit të ijes (90/90) dhe forca e aduktorëve (Copenhagen) janë pjesë e parandalimit javor.',
      ] },
      { h: 'Seanca sipas lodhjes', p: [
        '<b>I freskët:</b> seanca e plotë parandaluese, përfshirë ekscentrikun nëse është MD-4 ose më herët.',
        '<b>I ngarkuar:</b> izometrik 40–50% përpjekje, mobilitet, aktivizim; pa ekscentrik dhe pa pliometri të rëndë.',
        '<b>Dhimbje e fortë:</b> pushim i zonës, vetëm punë e pjesëve të tjera të trupit, dhe stafi mjekësor.',
      ] },
    ],
    src: 'Draft nga Claude; parafrazim i Tyler et al. 2001 (raporti aduktor/abduktor) dhe Harøy et al. 2019.',
  },
};

// Preseason defaults (editable in the window).
export const PRESEASON = {
  curve: [
    { week: 1, vol: 60, int: 60 }, { week: 2, vol: 75, int: 65 }, { week: 3, vol: 90, int: 75 }, { week: 4, vol: 100, int: 80 },
    { week: 5, vol: 95, int: 85 }, { week: 6, vol: 85, int: 90 }, { week: 7, vol: 75, int: 95 },
  ],
  plan4: [
    ['1', 'Bazë aerobike, teknikë force', '2× forcë bazë (3×8–10)', '2–3× aerobik vazhdueshëm', 'SSG të gjera'],
    ['2', 'Volum në rritje', '2–3× forcë (4×5–6)', '2× intervale 4×4', 'SSG standarde'],
    ['3', 'Volum maksimal', '2× forcë maks. + fuqi', '2× 15-15, 1× RSA', 'SSG të ngushta, ndeshje miqësore'],
    ['4', 'Shkarkim i pjesshëm, intensitet', '2× fuqi eksplozive', '1× fuqi aerobike, shpejtësi', 'Ndeshje miqësore'],
  ],
  tests: ['CMJ (cm)', 'Sprint 10 m (s)', 'Sprint 30 m (s)', '505 COD (s)', '30-15 IFT (km/h)', 'Nordic VALD (N)', 'Shtrëngim aduktorësh (N)'],
};
