# Protmūšis v0.8 — GitHub Pages / PWA

## Diegimas
1. Windows: ZIP išskleisk į atskirą katalogą `Downloads\protmusis_v0.8_PWA\`. Failai turi būti tiesiogiai jame, ne antrame to paties pavadinimo kataloge.
2. Repozitorija: https://github.com/79mas/protmusis. Projekto failai turi būti `main` šakos šaknyje. GitHub Pages Settings → Pages → Deploy from a branch → main / (root). Naudok HTTPS adresą. Viešame repozitorijoje nedėk tikrų klausimų, atsarginių kopijų ar asmeninių garso failų.
3. Android Chrome atverk puslapį, leisk jam įsikelti, nustatymuose → Programėlė ir atsarginės kopijos patikrink offline pasirengimą. Chrome meniu → Įdiegti programą / Pridėti prie pagrindinio ekrano. Prieš renginį uždaryk ir atidaryk įdiegtą programą lėktuvo režimu, išbandyk laikmatį, importą, Bluetooth ir Back mygtuką.
4. Tikruosius klausimus importuok atskiru JSON failu (PAŠTYS 2023 pateikiamas atskirai). Importuok ir redaguok rinkinius bibliotekoje; pasirink Naudoti, tada pasiruošime nustatyk komandų eilę ir taškus. PWA pradinis rinkinys yra demonstracinis.

## Kas saugoma
Vietinė localStorage saugykla: žaidimo būsena, klausimai, biblioteka, rezultatai, navigacija, undo. IndexedDB: iki aštuonių pasirinktinių garso failų. Nėra paskyrų, debesies sinchronizavimo ar duomenų siuntimo. Naršyklės duomenų išvalymas arba OS saugyklos išmetimas gali juos pašalinti; eksportuok kopiją. Atsarginė kopija v2 įtraukia iki aštuonių pasirinktinių garso failų (iki 15 MB kiekvienas); v1 kopijos taip pat importuojamos. Atkurti galima nepradėjus žaidimo. Vienu metu naudok vieną programėlės langą. Vietinio HTML ir HTTPS PWA saugyklos skiriasi: perkėlimui naudok importą/eksportą.

## Laikmatis ir išėjimas
Laikmatis veikiant tame pačiame procese skaičiuoja pagal monotonišką laiką, po proceso nutraukimo atstatoma paskutinė išsaugota reikšmė, tačiau garsas automatiškai nepaleidžiamas. PLAY visada pradeda naują atskaitą. Sistemos priverstinio uždarymo negalima užblokuoti; Back apsauga skirta netyčiniam išėjimui, jos veikimą konkrečiame telefone reikia patikrinti. Ekrano užrakinimas gali apriboti garso veikimą. Service worker neturi skipWaiting, atnaujinimas laukia kol uždaromi seni klientai; žaidimo metu neperkrauk programos diegiant naują versiją.

## Klausimų importas
`QUIZ_CONTRACT_LT.md` (v0.8, suderinamas su programėle v0.8, `schemaVersion: 1`) yra savarankiška AI instrukcija, `quiz.schema.json` – struktūrinė schema, `quiz.example.json` – pavyzdys. DOCX, MD, JSON ir apibrėžto šablono XLSX importuojami vietoje. DOC/PDF konvertuojami su AI į JSON. PWA neįkelia dokumentų į serverį. Netinkamai struktūruotas dokumentas gali būti atmestas.

## v0.4
- Bibliotekoje: importas, apžvalga, kūrimas, pavadinimai, klausimų/temų redagavimas, rikiavimas, kopija, JSON eksportas. Žaidimo metu turinys užrakintas.
- Meniu: pristabdyti, tęsti, baigti ir pradėti iš naujo. Baigimas įrašo rezultatus ir istoriją į archyvą; pradėjimas iš naujo išsaugo ankstesnę sesiją pažymėtą „pradėtas iš naujo“.
- Nustatymai: komandos, taisyklės, laikmatis ir garsai. 4 nepriklausomi garsai (laikmatis, pabaiga, teisingas, neteisingas), 2 integruotos melodijos kiekvienam, pasirinktinis failas, perklausa, individualus ir bendras jungikliai. Pabaigos signalas paleidžiamas tik pasiekus 00:00.
- UNDO 200, atskiras visos sesijos įvykių registras (pozicija, laikas, veikėjas, veiksmas, rezultatas), paieška ir TXT eksportas. UNDO registruoja atšaukimą, neištrina įvykio. v0.3 įvykių, kurie nebuvo registruojami, atkurti neįmanoma. Esama v0.3 būsena migruojama iš tos pačios vietinės saugyklos.
- JSON kontrakto leidimas v0.4, schemaVersion 1 nesikeičia.

## v0.5
- v0.5 turėjo du sąsajos režimus; v0.6 paliktas vienas išplėstinis režimas.
- Pasirengimo santrauka, didesni pagrindiniai mygtukai; dalinis ir baigimas be atsakymo lieka viršuje, teisingas ir neteisingas apačioje. Pastabos vedėjui lieka atsakyme.
- Taškų korekcija per rezultatus: komanda, jau vertintas klausimas, nenulinis taškų pokytis, privaloma priežastis. Keičia tik taškus, žurnaluojama, UNDO galimas. Galutinio archyvo įrašai neredaguojami. Taisyklės dėl neigiamų taškų ir konkrečių korekcijos verčių dar nepatvirtintos, todėl leidžiama pridėti arba atimti iki 1000 taškų.
- Rankinis garso pultas: turo pradžia, pertrauka, intriga ir nugalėtojai. Subtilūs integruoti tonai, individualūs nustatymai, savo failas, bendras jungiklis. Neleidžiama paleisti rankinių garsų, kol veikia laikmatis. Jokio automatinio paleidimo.
- Rezultatų pristatymas: lygiųjų atveju bendra vieta, podiumas, visų komandų sąrašas, viso ekrano režimas ir atskiras statinis rezultatų langas tame pačiame įrenginyje. Nėra nuotolinio sinchronizavimo; atskiram ekranui reikia įrenginio/OS palaikymo. Klausimų ar atsakymų nerodoma.
- Kontraktas v0.5, JSON schemaVersion 1 nepasikeitė.

## v0.6
- Viena sąsaja: visi v0.5 įrankiai, v0.4 režimas ir jungiklis pašalinti; ta pati vietinė saugykla.
- Visuose turuose pasiekus numatytą kiekį atidaromas sprendimo dialogas. Tęsti leidžia vieną papildomą klausimą, grįžus iš rezultatų dialogas rodomas vėl. II ture pasirenkama tema. Planas nekeičiamas. Kai klausimų nebelieka, tęsti negalima. UNDO atkuria ribos būseną.
- Klausimų apžvalga ir II turo lenta: spyna, aktyvus, atsakytas, neatsakytas; III ture papildomai pateiktas ir vertinamas. Panaudoto klausimo peržiūroje visas jo klausimas, atsakymas, įvykiai ir galiojantys komandų taškai. Nepanaudotų klausimų turinys užrakintas. II turo pasirinkimą galima atšaukti UNDO.
- Taškų korekcijoje turo ir II turo temos filtrai, identifikatoriai, būsenos, pasirinktos komandos faktiniai taškai. Komanda neapriboja klausimų sąrašo.
- III turas: visiems kapitonams kartu pateikiami klausimai, po pateikimo vertinami popieriniai lapai matricoje (komandos × pateikti klausimai). Neįvertinta ≠ 0. Galimas pilnas, dalinis, neteisingas vertinimas ir jo pašalinimas; be garsų. Stulpelio antraštė atveria klausimą ir atsakymą. Σ įtraukia korekcijas. Baigti III turą galima tik įvertinus visus langelius. Papildomas klausimas prideda stulpelį. Faktiškai pateiktais laikomi klausimai, kuriems paspausta „Kitas klausimas“. Taškų vertė užfiksuojama pateikimo metu. Seni įvertinimai migruojami pagal išlikusius įrašus ir taškus; trūkstami vertinimai paliekami neįvertinti, jau archyvuotos sesijos nekeičiamos.
- JSON kontrakto leidimas v0.6, schemaVersion 1 nesikeičia.

## v0.7
- Nustatymų taisyklė „Kitos komandos klausimas“ (pagal nutylėjimą išjungta). I ir II turuose įjungus taisyklę, kitos komandos klausimo teisingas atsakymas vertas pusės bazinių taškų. Dalinis atsakymas visada pusė bazinių taškų, ne ketvirtadalis. Pirminė komanda, net jei klausimas grįžta jai, už pilną atsakymą gauna visą vertę. III turas ir rankinės korekcijos nesikeičia. Mygtukai ir istorija rodo faktinius taškus. Jau skirti taškai neperskaičiuojami. Kontraktas v0.7, schemaVersion 1.

## v0.8
- Bibliotekoje vienas rinkinys rodomas vienoje eilutėje. Paspaudus eilutę atidaromas meniu su visomis šešiomis esamomis rinkinio funkcijomis. Apsaugos nuo redagavimo žaidimo metu ir pasirinkto rinkinio pašalinimo išlieka. JSON schemaVersion 1 nesikeičia.
