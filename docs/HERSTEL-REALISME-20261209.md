# Herstel en realisme — 9 december 2026

**DEMO — NIET CBR-GECERTIFICEERD.** Dit is een oefenomgeving, geen volledige verkeersopleiding of juridisch beoordelingsinstrument.

## Uitgangspunt en behoud

Afzonderlijke branch `codex/herstel-realisme-20261209`, vanaf `b6495f23fb4e96eb4e6cee409b5f0dbea127cfd6` (`codex/m5c-thuispreview`), de nieuwste ontwikkelcommit bij aanvang. Deze bevat de broncode van `milestone-5c-rapportage` plus de bestaande thuistestvoorziening. Main blijft ongemoeid. Geen publicatie of merge.

Alle tien missies, de drie echte spiegels, drie schermmodi, theorie, bewegende gevaarherkenning, leerlingendashboard en versie-1-oefenbestanden blijven aanwezig. De vragenbanken zijn niet vervangen of uitgebreid; deze sprint gaat over rijden en de rijomgeving.

## Hersteld en veranderd

- **Missie 2:** de D/R-keuzelijst hield na bediening toetsenbordfocus vast. Na een geslaagde keuze wordt die focus vrijgegeven. Ook de losse R-knop geeft focus vrij, zodat spatie tijdens rijden de rem blijft. Handmatig R blijft werken met W/omhoog als gas. Omlaag/Z remt eerst en kiest daarna achteruit; S/spatie blijft uitsluitend remmen. Tegengestelde rijtoetsen samen geven remmen. Achteruit blijft begrensd tot 3 m/s. De volledige voertuigcontour moet nog steeds in het vak staan, na minstens twee meter achteruitrijden en stilstaan.
- **Parkeerbeelden:** de oefenmarkeringen draaien mee met de weg. De zichtbare personenauto heeft nu dezelfde afmetingen als de bestaande botsingscontour. Nieuw trottoir heeft onderbrekingen bij de beide parkeervakken en het kruispunt.
- **Missie 7 en combinatierit:** haaientanden staan per toerit in de eigen rijstrook vóór de ring. B6 staat ernaast. Het meetpunt voor voorrang ligt op dezelfde plaats; ook NPC-meetpunten zijn verplaatst. Een browserrit met vertraagde stuurinvoer vond bovendien een gemist virtueel bochtpunt dat tot rondjes rijden leidde. Dichte routepunten tellen nu ook als gepasseerd wanneer de auto vooruit binnen dezelfde corridor langs het punt rijdt. Stop- en parkeerpunten blijven ongewijzigd. Een regressietest reproduceert de oude vastloper bij tien fysicastappen per stuurinvoer en rijdt na de reparatie de hele drukke rit zonder de weg te verlaten. De ring houdt voorrang door B6 en haaientanden; een rotondebord alleen geeft geen voorrang.
- **Besturing:** stuurhoek bouwt rustiger op en keert geleidelijk terug. Bij hogere snelheid begrenst een fietsmodel de stuurhoek met een comfortabele modelwaarde voor zijdelingse versnelling. Bij parkeren blijft de volle uitslag beschikbaar. Dit simuleert geen echte bandengrip of ESP.
- **Snelweg:** een wisselvenster houdt rekening met de werkelijke afstand tot de eigen auto en het snelheidsverschil. Ook bij gelijke snelheid blijft een snelheidsafhankelijke afstandsbuffer nodig; een heel klein gat geldt niet als veilig. De oude zeer ruime blokkade voor verre achteropkomers is vervangen. Dit is een oefenmodel, geen wettelijke afstandsnorm. Verkeer op de doelstrook moet worden voorgelaten.
- **Verkeersfeedback:** contact met auto's, fietsers, brommers en voetgangers geeft direct een zichtbare melding en stopt de gemodelleerde snelheid. Gemeten snelheidsoverschrijding, bestaande roodlicht-/zebra-/voorrangdetectie en modeladviezen worden tijdens de rit getoond. Een rood kruis markeert recente meldingen; tekst benoemt de oorzaak. Na stoppen of afronden volgt een overzicht met verbeteradvies. Afwijken van de oefenlijn is advies, geen bewezen wettelijke overtreding. Er wordt geen kijkgedrag beoordeeld of juridische schuld vastgesteld.
- **Omgeving:** eigen baksteen-, dakpan-, asfalt- en bestratingstexturen en groenmaterialen; huizen met kozijnen, ramen, deuren, goten, schoorstenen en schuine daken; samengestelde boomkronen; personenauto's met afgeronde carrosserie, schuine ruiten, spiegels, velgen, verlichting en Nederlandse kentekenplaten; fietsframes met draaiende wielen, lopende voetgangers en een brommer met helm. Huizen en bomen gebruiken instancing; statische voertuigonderdelen worden per materiaal samengevoegd. Geen netwerkverzoeken voor modellen of texturen tijdens het rijden.
- **Wegen:** middenstrepen lopen niet meer door het basiskruispunt. Het snelwegdek en de geleiderail zijn begrensd tot het bedoelde wegdeel, zodat ze niet door eerdere delen van de combinatierit lopen. De aanloop van de invoegstrook ondersteunt het volledige startvoertuig.

## Zelf proberen

Gebruik de bestaande besloten Codespaces-werkwijze op de herstelbranch; deze sprint publiceert geen nieuwe testlink. Kies missie 2, start, kies R en geef W gas. Probeer daarna Z en omhoog. S/spatie is de veilige rem zonder automatisch achteruit te kiezen.

In missie 7: nader rustig, stop vóór de haaientanden als verkeer op de ring nadert, rijd tegen de klok in en geef rechts richting voor de afslag. Probeer opzettelijk een fout en lees de melding; druk Stop om het overzicht te bekijken. Gebruik uitsluitend fictieve gegevens.

## Grenzen

Dit blijft een gestileerde, gedetailleerdere 3D-omgeving; geen fotografische kopie van een Nederlandse stad. Geen volledige botsingsdynamica, schadeberekening, bandensimulatie of alomvattende juridische verkeersbeoordeling. De simulator kent alleen de ingebouwde verkeersmomenten en meetpunten. Niet iedere denkbare overtreding wordt waargenomen. Een docent blijft nodig bij bespreking van situaties.

Prestaties op een echte schoollaptop en drie fysieke monitoren moeten op die apparatuur worden beoordeeld. Een headless browser op Linux kan die apparatuur niet certificeren. De drie spiegels blijven echte gerenderde achteraanzichten.

## Validatie

De codecontroles omvatten `npm run lint`, `npm run typecheck`, `npm test` (241 tests) en de productiebuild met `BASE_PATH=/autorijsimulator-1.2/`. Deze zijn daadwerkelijk geslaagd. De unit-tests bevatten volledige fysicaritten van alle tien missies, met rustige en drukke varianten voor 7–10, en controles op onderlinge verkeersbotsingen.

De Windows-controles op codecommit `dd3cf95a725e5c5278566a023fbf05d62911ce55` zijn geslaagd: **25 tests in Google Chrome en 25 in Microsoft Edge**, inclusief echte downloads, import in een schone browser, dashboard en schermmodi. [Actions-bewijs](https://github.com/Reinirus/autorijsimulator-1.2/actions/runs/48299483092).

De volledige browserreeks bevat 68 tests, waaronder complete ritten via echte toetsenbordgebeurtenissen. De productie-subpadreeks bevat 14 tests. De definitieve uitslagen en bijbehorende commit staan in de concept-PR en in [GitHub Actions op de herstelbranch](https://github.com/Reinirus/autorijsimulator-1.2/actions?query=branch%3Acodex%2Fherstel-realisme-20261209). Een gestart, afgebroken of mislukt proces telt niet als geslaagd. De concept-PR wordt pas gemaakt nadat de controles zijn geslaagd.

Bij de eerste uitvoering zijn een onveilige nieuwe NPC-start en de te zware doorlopende pauzerendering gevonden en hersteld. De bijbehorende mislukte of afgebroken proefruns worden niet als positief bewijs gebruikt. Het eerste 3D-zijvenster heeft in de test 15 seconden opstartbudget voor koude software-rendering; controles op daadwerkelijke verbinding, synchronisatie en herstel blijven actief. Lokale software-rendering gebruikt een ruimere, expliciete wachttijd; de functionele verwachtingen blijven gelijk. De complete browserpiloten gebruiken nu S als uitsluitend remmen, omdat omlaag/Z bewust ook achteruit kan kiezen.

Niet werkelijk getest: rijden op een fysieke schoollaptop, drie fysieke monitoren, juridische beoordeling door een verkeersdeskundige of alle mogelijke verkeerssituaties buiten de ingebouwde scenario's.

### Wat kan de beoordeling meten?

| Onderdeel | Bereik | Betekenis |
| --- | --- | --- |
| Contact met verkeersdeelnemer | Alle rijmissies | Overlap van gemodelleerde contouren; geen schuldvaststelling |
| Snelheid | Alle rijmissies, met bekende routepositie | Gemeten snelheid tegenover het in die wereld aangegeven maximum |
| Rood/geel licht | Ingebouwde lichtkruispunten, vooral 5 en 10 | Passeren van het meetpunt tijdens de bekende lichtfase; geel gebruikt een remmodel |
| Zebra en overstekend verkeer | Ingebouwde oversteekmomenten in 3, 6 en 7 | Conflict bij de gesimuleerde oversteek; geen beoordeling van willekeurige oversteken |
| Voorrang | Ingebouwde kruispunten/toeritten in 2–7 en 10 | Bekende positie, verkeersdeelnemer en voorrangsregeling |
| Rijstrookwissel/invoegen | 9 en 10 | Modelwaarschuwing op basis van positie en snelheidsverschil |
| Afwijken van oefenlijn | Alle rijmissies | Stuuradvies; de oefenlijn is geen wettelijke rijstrookgrens |
| Kijkgedrag, intentie, schuld | Geen | Wordt niet gemeten en niet als bewezen fout aangemerkt |

Een waarschuwing bewijst dus niet dat de simulator alle regels in alle denkbare situaties controleert. Gebruik de ingebouwde situaties met hun uitleg en bespreek twijfels met de docent.

### Beeldvergelijking

Dezelfde startplek in missie 2, met de echte drie spiegelbeelden. Verkeer kan op het moment van vastleggen iets verschillen.

| Voor deze sprint | Nieuwe omgeving |
| --- | --- |
| ![Oorspronkelijke startplek](qa-herstel-20261209/missie2-voor.png) | ![Nieuwe huizen, groen, bestrating en wegmaterialen](qa-herstel-20261209/missie2-na.png) |

### Prestaties en pauze

De eerste uitvoering wees op vertraging van de bediening en het oefenoverzicht door continu opnieuw tekenen van een stilstaand 3D-beeld. De renderer hergebruikt nu het laatste echte beeld wanneer wereld, camera, raamgrootte en instellingen niet wijzigen. Klok, synchronisatie en bediening blijven actief. Rijden, D/R, buitenbeeld en formaatwijzigingen verversen het beeld en de echte spiegels wel; dit is afzonderlijk in de browser gecontroleerd.

Gevelonderdelen zonder benodigde diepte gebruiken minder geometrie. Een vaste meting met vooruitzicht plus drie spiegels ging van 62.184 naar 41.896 driehoeken binnen deze sprint. De nieuwe omgeving vraagt nog steeds meer grafische capaciteit dan de oorspronkelijke blokmodellen. Bij lage prestaties: open de kalibratie onder Beeldschermen en zet **Max. pixelschaal** op **0,5**. Er is geen minimum-FPS op een echte schoollaptop aangetoond.
