# PROTMŪŠIS — savarankiškas klausimų importo kontraktas

**Kontrakto versija:** v0.5 · **Suderinama programėlės versija:** v0.5 · **JSON schemos versija:** `schemaVersion: 1`

Kontrakto leidimo versija visada sutampa su programėlės leidimo versija, net jei JSON struktūra nepasikeitė. `schemaVersion` žymi tik duomenų struktūros suderinamumą ir nėra programėlės ar MD dokumento versija. Į JSON papildomo versijos lauko neįrašyk.

## Užduotis AI

Gavai šį dokumentą ir protmūšio šaltinį (DOC, DOCX, PDF ar kitą skaitomą dokumentą). Be ankstesnio konteksto išanalizuok visą šaltinį, įskaitant lenteles ir tęstinius puslapius. Sukurk vieną UTF-8 koduotės `.json` failą, tinkamą tiesiogiai importuoti į Protmūšis programėlę. Jei šaltinis aiškus, neklausk papildomų klausimų ir pateik atsisiunčiamą JSON, ne vien kodą pokalbyje. Jokio Markdown ar komentarų pačiame JSON. Nekurk papildomų klausimų ir netaisyk faktų savo nuožiūra. Jei šaltinio dalis neįskaitoma, klausimo atsakymas dingęs, turas neaiškus ar prieštaringas, konkrečiai įvardyk problemą už JSON ribų; nepateik spėjimo kaip patvirtinto importo. Jei negali perskaityti DOC, paprašyk DOCX arba PDF. Aiškaus šaltinio atveju grąžink failą ir trumpą faktinę patikros suvestinę: I, II (pagal temas), III klausimų skaičiai, bendras skaičius, struktūros patikra.

## Žaidimo modelis

Trys turai: I – bendrieji klausimai eilės tvarka; II – temos, kiekvienoje klausimai imami eilės tvarka; III – bendri kapitonų klausimai. Pirmas `data` elementas – I turas, paskutinis – III, visi tarp jų – II turo temos. Masyvų eiliškumas yra autoritetingas; nerūšiuok pagal ID ar pavadinimą. Klausimai ir atsakymai yra vedėjo duomenys, ne dalyvių ekranas. Trumpas pavadinimas skirtas jau užbaigtų klausimų paieškai. Rezerviniai klausimai lieka tame pačiame sąraše; vedėjas rankiniu būdu baigia turą. Jokios atskiros anuliavimo būsenos.

## Struktūra (visi laukai privalomi, kitų laukų nėra)

| JSON kelias | Tipas ir taisyklė |
|---|---|
| `schemaVersion` | Sveikasis skaičius, tik 1. |
| `title` | Rinkinio pavadinimas, 1–160 simbolių, ne tuščias. Imk iš šaltinio antraštės; jei nėra, neutralus pavadinimas pagal dokumentą. |
| `points` | 3 skaičių masyvas I, II, III turams, kiekvienas 0–1000. Jei šaltinis nenurodo: `[1,3,5]`. Dalinis atsakymas programėlėje automatiškai pusė vertės; atskiro lauko nėra. |
| `targets` | 3 teigiamų sveikųjų skaičių masyvas I, II, III. Jei šaltinyje aiškiai nurodytas planuojamas kiekis, naudok jį; kitaip visų parengtų klausimų skaičius atitinkamame ture. II turo skaičius – visų temų suma. Niekada daugiau nei parengta. |
| `data` | 3–32 objektai: I turas, bent viena II turo tema, III turas. |
| `data[].id` | Unikalus grupės ID, 1–80 ASCII raidžių, skaitmenų, `_` arba `-`. Pvz. `g1`. |
| `data[].name` | Temos/turo pavadinimas, 1–120 simbolių. I/III naudok šaltinio pavadinimą ar „Bendrieji“/„Kapitonų mūšis“. II išsaugok tikras temas. |
| `data[].items` | 1–300 klausimų objektų kiekvienoje grupėje; bendrai ne daugiau 1000. |
| `data[].items[].id` | Visame faile unikalus ID, ta pati sintaksė kaip grupių ID. Pvz. `g1-q1`. Negali sutapti ir su grupės ID. |
| `data[].items[].shortTitle` | 1–120 simbolių. Trumpa aiški lietuviška (ar šaltinio kalbos) paieškos frazė, pvz. „Vilniaus bazilisko legenda“. Paprastai 2–7 žodžiai. Nereikalaujama slėpti atsakymo, nes būsimi pavadinimai vedimo metu užrakinami. |
| `data[].items[].qtext` | 1–12000 simbolių. Visas klausimo tekstas iš šaltinio, neprarandant sąlygų, citatų, pasirinkimų ar užuominų. |
| `data[].items[].answer` | 1–12000 simbolių. Visas atsakymas, įskaitant paaiškinimą ir priimtinas alternatyvas, jei pateikta. |

Visi tekstai negali būti vien tarpai. JSON skaičiai rašomi su tašku, ne kableliu. Eilučių lūžiai tekste koduojami `\n`, dvigubos kabutės `\"`. Nenaudok `null`, papildomų laukų, komentarų, dubliuotų JSON raktų ar trailing comma. Klausimo numerį nustato masyvo vieta; numerių ir puslapių antraščių nereikia perrašyti į tekstą. Jei klausimui būtinas paveikslas, audio ar vaizdo medžiaga, kurios šis tekstinis kontraktas negali perteikti, nurodyk apribojimą ir nekonvertuok taip, tarsi klausimas būtų pilnas.

## Patikra prieš pateikiant

1. Perskaityk visą šaltinį ir suskaičiuok klausimus pagal turus/temas. Sutikrink kiekvieną klausimo–atsakymo porą, ypač lentelių perėjimus tarp puslapių.
2. Patikrink JSON sintaksę ir visus privalomus laukus; jei turi vykdymo aplinką, realiai išparsink JSON ir validuok pagal toliau nurodytas taisykles (ar `quiz.schema.json`, jei pateiktas). Nesakyk, kad automatinis testas vykdytas, jei nebuvo.
3. Patikrink globalų ID unikalumą, bendrą klausimų ribą, tikslų atitikimą šaltiniui, `targets` santykį su turų kiekiu. JSON Schema viena pati nepatikrina visų šių semantinių taisyklių; programėlės importas tikrina papildomai.
4. Pateik tikrą `.json` failą ir patikros rezultatą. Programėlėje: Pasiruošimas → importas → apžvalga → išsaugoti nustatymus. Jei pageidaujama, išsaugoti bibliotekoje.

## Pilnas galiojantis pavyzdys

```json
{
  "schemaVersion": 1,
  "title": "Demonstracinis protmūšis",
  "points": [
    1,
    3,
    5
  ],
  "targets": [
    2,
    4,
    1
  ],
  "data": [
    {
      "name": "Bendrieji",
      "items": [
        {
          "qtext": "Kiek kraštinių turi trikampis?",
          "answer": "Trys",
          "shortTitle": "Trikampis",
          "id": "g1-q1"
        },
        {
          "qtext": "Kiek minučių yra valandoje?",
          "answer": "60",
          "shortTitle": "Valandos trukmė",
          "id": "g1-q2"
        },
        {
          "qtext": "Kokia planeta arčiausiai Saulės?",
          "answer": "Merkurijus",
          "shortTitle": "Saulės sistema",
          "id": "g1-q3"
        }
      ],
      "id": "g1"
    },
    {
      "name": "Gamta",
      "items": [
        {
          "qtext": "Kiek kojų turi voras?",
          "answer": "Aštuonias",
          "shortTitle": "Voro kojos",
          "id": "g2-q1"
        },
        {
          "qtext": "Koks medis augina giles?",
          "answer": "Ąžuolas",
          "shortTitle": "Gilės",
          "id": "g2-q2"
        }
      ],
      "id": "g2"
    },
    {
      "name": "Skaičiai",
      "items": [
        {
          "qtext": "Kiek yra 7 × 8?",
          "answer": "56",
          "shortTitle": "Daugyba",
          "id": "g3-q1"
        },
        {
          "qtext": "Kiek centimetrų yra metre?",
          "answer": "100",
          "shortTitle": "Ilgio vienetai",
          "id": "g3-q2"
        }
      ],
      "id": "g3"
    },
    {
      "name": "Kapitonai",
      "items": [
        {
          "qtext": "Kiek dienų turi keliamieji metai?",
          "answer": "366",
          "shortTitle": "Keliamieji metai",
          "id": "g4-q1"
        }
      ],
      "id": "g4"
    }
  ]
}
```

## Papildomos tiesioginio importo formos

DOCX: dokumento dalies antraštė `ĮVAIRŪS / PIRMAS TURAS`, `ISTORIJA / ANTRAS TURAS`, `KAPITONŲ MŪŠIS / TREČIAS TURAS`; po kiekviena antrašte 2 stulpelių (klausimas, atsakymas) arba 3 stulpelių (numeris, klausimas, atsakymas) lentelė. Kiekviena eilutė viena pora. Ne visi savavališki DOCX maketai palaikomi. MD: antraštės analogiškai su `#`, klausimas `K: ...`, atsakymas `A: ...`. XLSX: pirmas lapas, stulpeliai A–E: `Turas`, `Tema`, `Trumpas pavadinimas`, `Klausimas`, `Atsakymas`; turas 1–3, viena eilutė viena pora, I ir III po vieną grupę, II po vieną ar daugiau. DOC/PDF tiesiogiai neskaitomi; AI konvertavimas pagal šį kontraktą yra numatytas kelias. Tiesioginiam importui, jei nėra trumpų pavadinimų, naudojama klausimo pradžia; ją galima redaguoti prieš žaidimą. JSON yra rekomenduojamas patikimas keitimosi formatas.
