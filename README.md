# Protmūšis v0.4 — GitHub Pages / PWA

## Diegimas
1. Windows: ZIP išskleisk į atskirą katalogą `Downloads\protmusis_v0.4_PWA\`. Failai turi būti tiesiogiai jame, ne antrame to paties pavadinimo kataloge.
2. Repozitorija: https://github.com/79mas/protmusis. Projekto failai turi būti `main` šakos šaknyje. GitHub Pages Settings → Pages → Deploy from a branch → main / (root). Naudok HTTPS adresą. Viešame repozitorijoje nedėk tikrų klausimų, atsarginių kopijų ar asmeninių garso failų.
3. Android Chrome atverk puslapį, leisk jam įsikelti, nustatymuose → Programėlė ir atsarginės kopijos patikrink offline pasirengimą. Chrome meniu → Įdiegti programą / Pridėti prie pagrindinio ekrano. Prieš renginį uždaryk ir atidaryk įdiegtą programą lėktuvo režimu, išbandyk laikmatį, importą, Bluetooth ir Back mygtuką.
4. Tikruosius klausimus importuok atskiru JSON failu (PAŠTYS 2023 pateikiamas atskirai). Importuok ir redaguok rinkinius bibliotekoje; pasirink Naudoti, tada pasiruošime nustatyk komandų eilę ir taškus. PWA pradinis rinkinys yra demonstracinis.

## Kas saugoma
Vietinė localStorage saugykla: žaidimo būsena, klausimai, biblioteka, rezultatai, navigacija, undo. IndexedDB: keturi pasirinktiniai garso failai. Nėra paskyrų, debesies sinchronizavimo ar duomenų siuntimo. Naršyklės duomenų išvalymas arba OS saugyklos išmetimas gali juos pašalinti; eksportuok kopiją. Atsarginė kopija v2 įtraukia keturis pasirinktinius garso failus (iki 15 MB kiekvienas); v1 kopijos taip pat importuojamos. Atkurti galima nepradėjus žaidimo. Vienu metu naudok vieną programėlės langą. Vietinio HTML ir HTTPS PWA saugyklos skiriasi: perkėlimui naudok importą/eksportą.

## Laikmatis ir išėjimas
Laikmatis veikiant tame pačiame procese skaičiuoja pagal monotonišką laiką, po proceso nutraukimo atstatoma paskutinė išsaugota reikšmė, tačiau garsas automatiškai nepaleidžiamas. PLAY visada pradeda naują atskaitą. Sistemos priverstinio uždarymo negalima užblokuoti; Back apsauga skirta netyčiniam išėjimui, jos veikimą konkrečiame telefone reikia patikrinti. Ekrano užrakinimas gali apriboti garso veikimą. Service worker neturi skipWaiting, atnaujinimas laukia kol uždaromi seni klientai; žaidimo metu neperkrauk programos diegiant naują versiją.

## Klausimų importas
`QUIZ_CONTRACT_LT.md` (v0.4, suderinamas su programėle v0.4, `schemaVersion: 1`) yra savarankiška AI instrukcija, `quiz.schema.json` – struktūrinė schema, `quiz.example.json` – pavyzdys. DOCX, MD, JSON ir apibrėžto šablono XLSX importuojami vietoje. DOC/PDF konvertuojami su AI į JSON. PWA neįkelia dokumentų į serverį. Netinkamai struktūruotas dokumentas gali būti atmestas.

## v0.4
- Bibliotekoje: importas, apžvalga, kūrimas, pavadinimai, klausimų/temų redagavimas, rikiavimas, kopija, JSON eksportas. Žaidimo metu turinys užrakintas.
- Meniu: pristabdyti, tęsti, baigti ir pradėti iš naujo. Baigimas įrašo rezultatus ir istoriją į archyvą; pradėjimas iš naujo išsaugo ankstesnę sesiją pažymėtą „pradėtas iš naujo“.
- Nustatymai: komandos, taisyklės, laikmatis ir garsai. 4 nepriklausomi garsai (laikmatis, pabaiga, teisingas, neteisingas), 2 integruotos melodijos kiekvienam, pasirinktinis failas, perklausa, individualus ir bendras jungikliai. Pabaigos signalas paleidžiamas tik pasiekus 00:00.
- UNDO 200, atskiras visos sesijos įvykių registras (pozicija, laikas, veikėjas, veiksmas, rezultatas), paieška ir TXT eksportas. UNDO registruoja atšaukimą, neištrina įvykio. v0.3 įvykių, kurie nebuvo registruojami, atkurti neįmanoma. Esama v0.3 būsena migruojama iš tos pačios vietinės saugyklos.
- JSON kontrakto leidimas v0.4, schemaVersion 1 nesikeičia.
