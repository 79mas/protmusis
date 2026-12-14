# Protmūšis v0.3 — GitHub Pages / PWA

## Diegimas
1. Windows: ZIP išskleisk į atskirą katalogą `Downloads\protmusis_v0.3_PWA\`. Failai turi būti tiesiogiai jame, ne antrame to paties pavadinimo kataloge.
2. Repozitorija: https://github.com/79mas/protmusis. Projekto failai turi būti `main` šakos šaknyje. GitHub Pages Settings → Pages → Deploy from a branch → main / (root). Naudok HTTPS adresą. Viešame repozitorijoje nedėk tikrų klausimų, atsarginių kopijų ar asmeninių garso failų.
3. Android Chrome atverk puslapį, leisk jam įsikelti, nustatymuose patikrink offline pasirengimą. Chrome meniu → Įdiegti programą / Pridėti prie pagrindinio ekrano. Prieš renginį uždaryk ir atidaryk įdiegtą programą lėktuvo režimu, išbandyk laikmatį, importą, Bluetooth ir Back mygtuką.
4. Tikruosius klausimus importuok atskiru JSON failu (PAŠTYS 2023 pateikiamas atskirai). Pasiruošime pasirink komandų eilę ir taškus, peržiūrėk rinkinį. PWA pradinis rinkinys yra demonstracinis.

## Kas saugoma
Vietinė localStorage saugykla: žaidimo būsena, klausimai, biblioteka, rezultatai, navigacija, undo. IndexedDB: pasirinktas garso failas. Nėra paskyrų, debesies sinchronizavimo ar duomenų siuntimo. Naršyklės duomenų išvalymas arba OS saugyklos išmetimas gali juos pašalinti; eksportuok kopiją. Atsarginė kopija įtraukia pasirinktą garso failą iki 15 MB, didesnį išsaugok atskirai. Atkurti galima nepradėjus žaidimo. Vienu metu naudok vieną programėlės langą. Vietinio HTML ir HTTPS PWA saugyklos skiriasi: perkėlimui naudok importą/eksportą.

## Laikmatis ir išėjimas
Laikmatis veikiant tame pačiame procese skaičiuoja pagal monotonišką laiką, po proceso nutraukimo atstatoma paskutinė išsaugota reikšmė, tačiau garsas automatiškai nepaleidžiamas. PLAY visada pradeda naują atskaitą. Sistemos priverstinio uždarymo negalima užblokuoti; Back apsauga skirta netyčiniam išėjimui, jos veikimą konkrečiame telefone reikia patikrinti. Ekrano užrakinimas gali apriboti garso veikimą. Service worker neturi skipWaiting, atnaujinimas laukia kol uždaromi seni klientai; žaidimo metu neperkrauk programos diegiant naują versiją.

## Klausimų importas
`QUIZ_CONTRACT_LT.md` (v0.3, suderinamas su programėle v0.3, `schemaVersion: 1`) yra savarankiška AI instrukcija, `quiz.schema.json` – struktūrinė schema, `quiz.example.json` – pavyzdys. DOCX, MD, JSON ir apibrėžto šablono XLSX importuojami vietoje. DOC/PDF konvertuojami su AI į JSON. PWA neįkelia dokumentų į serverį. Netinkamai struktūruotas dokumentas gali būti atmestas.
