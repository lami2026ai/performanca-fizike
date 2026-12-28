# CLAUDE.md: Football Performance System

Aplikacion planifikimi për trajnerin e përgatitjes fizike në një klub futbolli.
Gjuha e punës me përdoruesin: **shqip**. Kodi, emrat e variablave dhe commit-et në anglisht, tekstet e ndërfaqes në shqip (përveç termave të pranuar si MD-N, SSG, RSA, COD, sRPE, ACWR).

## 1. Qëllimi

Mbledh në një vend: ushtrimet, rregullat e sekuencimit javor, formatet e lojërave të vogla (SSG), parandalimin e dëmtimeve, fazën përgatitore dhe monitorimin e ngarkesës.
Synimi: **vendime më të shpejta dhe më të qarta, me logjikë të shpjeguar**, jo vetëm një listë ushtrimesh.
Përdoruesi është trajneri i përgatitjes fizike; ai vendos, aplikacioni këshillon dhe shpjegon.

## 2. Burimi i së vërtetës

- **Excel v4 është burimi i të dhënave dhe i formulave** (prototipi). Hape dhe lexo para se të ndërtosh çdo dritare.
- Skedari Excel nuk ishte në bisedën ku u krijua ky dokument. **Kërkoja përdoruesit rrugën e skedarit** nëse nuk e gjen në projekt.
- **Pyet për çdo gjë të paqartë**, mos supozo rregulla futbolli ose ngarkese.
- Dokumenti burimor: `Programim - Football Performanc System.docx` (përmbledhja e idesë).

## 3. Menuja kryesore: 12 dritaret

Ekrani kryesor është një listë vertikale e thjeshtë: një rresht për dritare, me **ikonë, emër dhe shigjetë** që e hap. Rreshtat e përfunduar marrin shenjën e gjelbër (p.sh. seanca e ditës e plotësuar, testet e javës të regjistruara). Pa shumë tekst në ekranin kryesor, elemente të mëdha dhe të lehta për t'u prekur. Renditja: sipas përdorimit më të shpeshtë.

| Nr | Dritarja | Përmbajtja | Statusi |
|----|----------|------------|---------|
| 1 | Biblioteka | 127 ushtrime, 11 kategori; kartelë: zbatimi, çfarë ngarkon, kujdes, vendi në javë (MD), rikuperimi | Gati në Excel |
| 2 | Prevention | Tri gjendje muskulli (i freskët, i ngarkuar, dhimbje), biomekanika e ijes, seanca sipas lodhjes | Në plan |
| 3 | Forcë / Fuqi | Forcë maksimale, fuqi eksplozive, forcë funksionale, forcë-rezistencë; dozim dhe vendosje në javë | Në plan |
| 4 | Shpejtësi / Kondicion | Aerobik, fuqi aerobike, RSA, shpejtësi, akselerim, COD | Në plan |
| 5 | Ngrohja | Rutina (RAMP, FIFA 11+ etj.) sipas ditës dhe cilësisë që vjen | Në plan |
| 6 | Return-to-Play | Fazat e kthimit pas dëmtimit, kritere kalimi | Në plan |
| 7 | SSG dhe Përmasat | Llogaritës: lojtarë + përmasa → m²/lojtar, profil energjetik, indeks COD+Neuro, verdikt; shpjegime sipas formatit; rondo; akselerim vs shpejtësi maksimale | Gati në Excel |
| 8 | Faza Përgatitore | Qëllimi, logjika volum/intensitet (kurbë 7 javë), planifikues sRPE, plani 4-javësh, teste fillim/fund, rregulla forcë + aerobik | Gati në Excel |
| 9 | Rregullat e Sekuencimit | "Dje bëra X, sot mund të bëj Y?" nga matrica 14×14 dhe 9 rregullat | Në plan |
| 10 | Mikrocikli dhe Session Builder | Plan javor MD-N, ndërtim seance nga Biblioteka | Prototip v1, jo i bashkuar |
| 11 | Teste, GPS, VALD | Rezultate testesh, ngarkesë e jashtme, forcë e matur | Në plan |
| 12 | Load Monitor | RPE × minuta (sRPE), ACWR për lojtar, sinjale | Prototip v1, jo i bashkuar |

**Gati në Excel (v4):** Biblioteka me kartelë, Kategoritë, Faza Përgatitore, SSG dhe Përmasat (me fletën e variantëve).
**Mbetet:** Prevention, Forcë/Fuqi, Shpejtësi/Kondicion, Ngrohja, Return-to-Play, Rregullat e Sekuencimit si kërkim, Teste/GPS/VALD; bashkimi i Mikrociklit, Session Builder dhe Load Monitor me Bibliotekën.

## 4. Stili i çdo dritareje (kërkesë e përdoruesit)

Dy shtresa:
1. **Lart: tabelë e thjeshtë** që lexohet me një shikim. Një rresht për opsion, pak kolona, **ngjyra vetëm aty ku ka vendim** (Po / Kufizuar / Jo).
2. **Poshtë: shpjegimet e detajuara**, si për fushë ashtu edhe për palestër.

Dritarja SSG shërben si shembull referues: tabela me 33 variante (Format, Përmasat m²/lojtar, Aer., Neuro, COD, RSA, Speed, Indeksi, Verdikti), dhe poshtë saj llogaritësi, përmasat nga m²/lojtar i dëshiruar, shpjegime për format (çfarë punon, çfarë rrit, çfarë rrezikon, kur në javë), rondo dhe 5v2 me tranzicion, akselerim vs shpejtësi maksimale.

## 5. Si lidhen dritaret

- **Biblioteka drejton gjithçka:** çdo ushtrim i përket një kategorie; kategoria përcakton stimulin, ditën e përshtatshme (MD-N) dhe rikuperimin minimal.
- **Dita në javë:** rregullat e sekuencimit përcaktojnë çfarë lejohet ditën pas një stimuli të caktuar.
- **Seanca:** ndërtohet nga ushtrimet e Bibliotekës; ngarkesa (RPE × minuta) shkon te Load Monitor.
- **SSG:** llogaritet nga numri i lojtarëve dhe përmasat; indeksi kontrollon nëse lejohet pas stimuli të rëndë.

## 6. Rregullat e biznesit (duhet t'i zbatojë aplikacioni)

- **Ekscentriku:** ekscentrik i plotë vetëm ≥72 orë para ndeshjes (D-4 ose më herët). Nga D-3 vetëm izometrik, koncentrik i lehtë, aktivizim.
- **SSG pas stimuli të rëndë** (ekscentrik ose eksploziv: forcë maksimale, speed, RSA):
  indeks = %COD + %Neuromuskular → **≥80 Jo**, **50–79 Kufizuar** (gjysma e vëllimit), **<50 Po**. Vlen vetëm pas stimuli të rëndë.
- **Gjendja e muskulit:** i freskët → ekscentrik i plotë; i ngarkuar → izometrik 40–50% përpjekje; dhimbje e fortë → pushim i zonës dhe stafi mjekësor.
- **Formulat SSG:**
  - sipërfaqja = gjatësi × gjerësi
  - m²/lojtar = sipërfaqja ÷ **të gjithë lojtarët (me neutralët)**
  - përmasat nga m²/lojtar i dëshiruar, me raport gjatësi:gjerësi **1.3–1.5**
- **Akselerim vs shpejtësi maksimale:** nën ~25 m = akselerim; 25–30 m e më shumë = shpejtësi maksimale. **Pragjet i ndryshon trajneri.**
- **ACWR:** <0.8 ulët; 0.8–1.3 e sigurt; 1.3–1.5 kujdes; >1.5 rrezik i lartë. Udhëzues, diskutohet në literaturë, jo e vërtetë absolute.
- **sRPE** = RPE × minuta.

Shembuj SSG nga Excel (për teste njësie): 3v3 Compact 16x13m (35 m²) indeks 94 → Jo; 3v3 Standard 20x18m (60) indeks 80 → Jo; 4v4 Standard 30x25m (94) indeks 60 → Kufizuar; 5v5 Standard 35x30m (105) indeks 45 → Po.
Shënim: `Indeksi = %COD + %Neuro`; kontrollo në Excel, p.sh. 3v3 Compact jep 52+42=94.

## 7. Kufizime dhe vrejtje nga përdoruesi (mos i shkel)

1. **Përqindjet e SSG** (aerobik, COD etj.) dhe **pragjet** janë vlerësime praktike të trajnerit, jo matje. Mbaji **të ndryshueshme** (konfigurim/të dhëna), **kurrë të ngulitura në kod**.
2. **Dozimet janë pikënisje, jo recetë.** Individualizimi mbetet te trajneri. Aplikacioni nuk jep "udhëzim mjekësor".
3. **Libra me licencë personale nuk kopjohen** në aplikacion. Përmbajtja vjen nga dokumentet e vetë trajnerit dhe nga **parafrazime me burim të shënuar**.
4. **Logjika e shpjeguar:** çdo verdikt (Po/Kufizuar/Jo) duhet të tregojë pse, jo vetëm rezultatin.
5. **Thjeshtësi:** tabelë e shkurtër lart, detaje poshtë; ngjyrë vetëm për vendim.
6. Dhimbja e fortë dhe Return-to-Play drejtojnë te **stafi mjekësor**; aplikacioni nuk zëvendëson diagnozën.

## 8. Rendi i propozuar i punës

1. Lexo Excel v4 dhe bëj inventar: fletët, formulat, kolonat; raporto mospërputhjet me këtë dokument.
2. Zgjidh stack-un (pyet përdoruesin: web/PWA apo mobile; offline? një përdorues apo shumë?). Mos supozo.
3. Modeli i të dhënave: Ushtrim, Kategori, Format SSG, Rregull sekuencimi (matrica 14×14), Seancë, Lojtar, Ngarkesë, Test.
4. Ekrani kryesor (lista me ikonë/emër/shigjetë/status) + dritaret e gatshme: **Biblioteka, SSG, Faza Përgatitore**.
5. Bashko Mikrociklin, Session Builder dhe Load Monitor me Bibliotekën.
6. Dritaret e mbetura: Rregullat e Sekuencimit, Prevention, Forcë/Fuqi, Shpejtësi/Kondicion, Ngrohja, Return-to-Play, Teste/GPS/VALD.
7. Teste njësie për formulat (SSG, ACWR, sRPE, rregulla ekscentrik/72 orë) kundrejt vlerave në Excel.

## 9. Hapa që mungojnë (për t'u plotësuar me përdoruesin)

- Matrica e plotë 14×14 dhe teksti i 9 rregullave të sekuencimit (në Excel, jo në dokument).
- Lista e 11 kategorive dhe 127 ushtrimeve (në Excel).
- Platforma, perdoruesit, ruajtja e të dhënave të lojtarëve (privatësia/GDPR për të dhëna shëndetësore).
- Importimi i të dhënave GPS/VALD: formati, burimi.

## 9b. Vendime (2026-12-20)

- Excel v4 nuk u gjet askund; aplikacioni nis nga rregullat dhe shembujt e këtij dokumenti, përmbajtja shtohet brenda aplikacionit.
- Platforma: web që instalohet në telefon (PWA), punon offline, një përdorues, të dhënat në pajisje (localStorage) me kopje rezervë JSON.
- Kodi: dosja `app/` (HTML/CSS/JS pa build). Formulat në `app/js/logic.js`, vlerat fillestare në `app/js/defaults.js`, testet në `app/tests.html`.
- ACWR: mesatare rrëshqitëse, akute 7 ditë / kronike 28 ditë (e ndryshueshme te Cilësimet).
- Hostimi: GitHub Pages, repo publike `lami2026ai/performanca-fizike`, adresa https://lami2026ai.github.io/performanca-fizike/. Çdo push në `main` publikon dosjen `app/` (workflow `pages.yml`). Offline në telefon u konfirmua nga përdoruesi.
- APK Android: workflow `android.yml` (Capacitor) ndërton dhe publikon APK-në te Releases pas çdo push-i që prek `app/`. Çelësi i nënshkrimit është jashtë projektit.
- 2026-12-28: tri dritare të reja, të frymëzuara nga funksionet e coach-desk.net (kodi, pamja dhe tekstet janë tonat; mos kopjo ushtrimet apo tekstet e tyre):
  - **Tabela Taktike** (`#board`): `js/board.js` modeli, animacioni dhe vizatimi SVG (pa DOM); `js/board-ui.js` redaktori; `js/media.js` figurë, GIF, video dhe PDF pa librari.
  - **Seancat dhe Prezenca** (`#session/<data>`) dhe **Skuadra** (`#squad/<id>`): `js/team-ui.js`. Seancat janë të njëjtat të dhëna me Mikrociklin (`week.days`).
  - Ngarkesa e seancës nuk regjistrohet për lojtarët e shënuar mungon, me leje ose i lënduar.
  - Lënë jashtë me qëllim: 12 sportet, disa ekipe, kompeticionet, llogaritë online.
- Kur ndryshon një skedar të aplikacionit, rrit `CACHE` te `app/sw.js` dhe shtoje skedarin e ri te `SHELL`.

## 10. Historiku i bisedave

Ky skedar u ndërtua nga dokumenti Word dhe nga një bisedë e vetme. Kërkesat dhe vrejtjet nga biseda të tjera nuk ishin të aksesueshme. Përdoruesi i shton këtu (seksioni 7) ose i dikton Claude Code-it.
