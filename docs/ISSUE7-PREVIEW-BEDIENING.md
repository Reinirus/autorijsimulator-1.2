# Issue 7 — juiste preview en aantoonbare bediening

Status: DEMO — NIET CBR-GECERTIFICEERD. Geen wijziging aan de 3D-omgeving.

## Waarom opnieuw starten onvoldoende kon zijn

De vorige startprocedure controleerde alleen of poort 4173 een simulatorserver antwoord gaf. Een server met oude bestanden slaagde ook. Er was geen vergelijking met de uitgecheckte branch, commit of bronbestanden. Daarnaast wisselt het opnieuw starten van een Codespace niet automatisch van branch.

De nieuwe procedure vergelijkt branch, volledige commit, bronvingerafdruk en basispad met het gebouwde programma. Alleen een passende build mag worden hergebruikt. Een nieuwe build wordt eerst naast de bestaande gebouwd. Alleen een aantoonbaar eigen previewproces mag daarna worden vervangen. De server controleert ook na het opstarten op bronwijzigingen. Git wordt daarvoor in een afzonderlijk proces gelezen; HTTP-verzoeken voor zijvensters en downloads wachten niet op die inspectie. Bij een andere branch of commit bouwt hij opnieuw.

Onderaan de simulator staan nu de werkelijk gebouwde branch en commit. Bij een achterhaalde build stopt het rijden. Na het bouwen verschijnt **Herlaad actuele preview**. Herladen is bewust een handeling: een lopende rit wordt niet ongemerkt weggegooid. Bij een productieversie onder een subpad wordt geen thuispreview-adres opgevraagd: die statische omgeving heeft geen beheerde broncontrole. De ingebouwde branch en commit blijven zichtbaar. Een tijdelijk mislukte broninspectie geeft een onbekende status, geen verzonnen bronwijziging. De reeds geladen rit wordt daardoor niet onterecht geblokkeerd. Zodra een afwijking aantoonbaar is, blijft herladen verplicht. De controle synchroniseert geen GitHub-code en doet geen automatische checkout of pull.

## Jouw besloten Codespace

Simulator: https://animated-tribble-4j4w696gxwr4f5qw5-4173.app.github.dev/

Editor: https://animated-tribble-4j4w696gxwr4f5qw5.github.dev/

Deze privéomgeving kon vanuit de ontwikkelomgeving niet worden geïnspecteerd: de simulator gaf zonder jouw GitHub-aanmelding HTTP 401; de Codespaces-API weigerde de integratietoegang met HTTP 403. Daardoor is niet bewezen dat jouw huidige link al deze branch draait. Een test op een andere machine bewijst dat niet.

### Eenmalig de herstelbranch kiezen — zonder terminal

1. Open de editorlink en meld je aan bij GitHub.
2. Klik linksonder op de branchnaam. Kies **codex/issue-7-preview-bediening** bij de externe branches (`origin`). Staat hij er niet, kies in het menu Broncodebeheer **Ophalen / Fetch** en probeer opnieuw. Bestaat deze branch al lokaal, kies dan in Broncodebeheer **Ophalen uit / Pull** om nieuwe commits binnen te halen. Kies niet voor samenvoegen, publiceren of synchroniseren.
3. Open https://github.com/codespaces. Kies bij **animated-tribble** via de drie puntjes **Stop codespace**. Open hem daarna opnieuw. Alleen het tabblad sluiten stopt de Codespace niet.
4. Wacht tot de preview opent. Open anders de simulatorlink hierboven. Houd poort 4173 op **Private**; maak hem niet openbaar.
5. Controleer de onderste versiebalk: de herstelbranch, de commit uit het pull-request en **Build klopt met deze Codespace**. Een rode balk betekent: nog niet testen. Kies na het bijwerken **Herlaad actuele preview**.

Bij een melding over lokale wijzigingen: niet weggooien of overschrijven. Bewaar die eerst; de codeprocedure voert geen gedwongen Git-acties uit. Werk dat nog alleen op GitHub staat komt niet vanzelf in een al geopende Codespace.

## Wat is hersteld

- De versnellingskeuze laat de toetsenbordfocus los en brengt tijdens het rijden het rijbeeld weer in beeld. Ook de noodstop brengt het rijbeeld terug als een keuzelijst het scherm had verschoven. W kan daarna werkelijk gas geven in R. Pijl omlaag/Z remt eerst en rijdt vervolgens achteruit; W/pijl omhoog kiest na automatisch achteruitrijden weer vooruit zodra de auto stilstaat.
- **Spatie of E** en de knop **Noodstop** remmen de rijdende auto daadwerkelijk tot nul, met een afzonderlijke sterkere modelrem. Dit is niet de pauzeknop. De noodstop werkt ook als de versnellingskeuze focus heeft. Spatie op een geselecteerde knop blijft die knop bedienen; E is tijdens rijden de noodstoptoets, zolang geen oefendialoog openstaat. Gas wordt niet bewaard om na de noodstop onverwacht weer weg te rijden. De auto springt niet direct stil.
- De noodstop toont remmen, stilstand, beginsnelheid en de in het model afgelegde afstand. Dit is geen belofte over de remweg van een echte auto.
- Gemeten aanrijdingen en regelconflicten staan in leermodus in een eigen opvallende melding bovenop het rijbeeld. De tekst staat niet alleen achter een lange navigatieopdracht. Een aanrijding verdringt een gelijktijdige roodlichtmelding niet. Alleen een geregistreerde RED-regelgebeurtenis met een gemeten rood licht mag die tekst krijgen. Een snelheidsfout bij een rood licht blijft een snelheidsfout. Het ritrapport blijft beschikbaar.
- Vanaf ongeveer 29 km/u wordt de stuurhoek rustiger opgebouwd en afgebouwd. De werkelijke stuurhoek blijft binnen de bestaande modelgrens voor zijdelingse versnelling. De rotondecorrecties uit PR #6 blijven behouden. Deze vereenvoudigde stuurhulp is geen model van één bepaald merk auto.

In examenmodus blijven verkeershints tijdens de rit verborgen en verschijnt het oordeel achteraf. Dit staat nu expliciet bij de modus. De noodstopmelding blijft zichtbaar. Alleen wat de simulator meet mag als observatie worden weergegeven; kijkgedrag wordt niet verzonnen.

## Zelf controleren — maximaal vijf stappen per proef

### Achteruit, missie 2

1. Kies missie 2 en klik Start missie.
2. Kies R bij stilstand, houd W ingedrukt: de auto rijdt achteruit.
3. Druk E en wacht op stilstand. Kies Opnieuw en Start missie.
4. Houd pijl omlaag of Z ingedrukt: de auto rijdt achteruit.
5. Laat los en druk E. Het dashboard toont nul. Voor vooruit: laat E los en druk opnieuw W.

### Noodstop

1. Start missie 9. Volg eerst de invoegroute tot je op een recht stuk van de hoofdrijbaan rijdt.
2. Rijd daar ongeveer 50 km/u waar A1 dit toelaat. Laat gas los en druk spatie of E.
3. Controleer NOODSTOP en daarna stilstand met 0 km/u.
4. Druk opnieuw W: de auto moet weer kunnen wegrijden.
5. Probeer hetzelfde met de knop Noodstop. Stop missie pauzeert de rit en is geen noodrem.

### Rotondes, missie 7

1. Kies missie 7 in leermodus en start.
2. Nader langzaam de toerit: haaientanden staan vóór de rijbaan van de rotonde.
3. Laat verkeer op de rotonde voorgaan bij B6/haaientanden. D1 alleen bepaalt geen voorrang.
4. Rijd de aangegeven route en gebruik richtingaanwijzers waar gevraagd.
5. Bekijk aan het einde het ritrapport; bij moeilijk sturen eerst gas loslaten en kleine tikjes sturen.

### Sturen op snelheid, missie 9

1. Start missie 9 en rijd op het rechte beginstuk.
2. Geef met de pijltjestoets een korte stuurcorrectie, houd hem niet langdurig vast.
3. Laat los: de stuurhoek loopt weer terug.
4. Volg de invoegroute en wissel alleen als de gemeten verkeersruimte dit toelaat.
5. Bekijk na afloop het rapport. Begrensd sturen vervangt geen veilige snelheid of afstand.

### Directe foutmelding

1. Kies missie 5 in leermodus. Houd voor deze foutmeldingstest W ingedrukt en klik Start missie.
2. Rijd uitsluitend in de demo bewust door de rode stoplijn.
3. Controleer de rode melding op het rijbeeld; rem met E.
4. Klik Stop missie en lees dezelfde observatie in het rapport.
5. Herhaal alleen in de demo met missie 3 bij een daadwerkelijke aanrijding. Dichtbij rijden alleen is geen bewezen botsing.

## Wat het bewijs betekent

De aanvullende rotondeproef rijdt bewust rustig. De volledige aanvullende rijproeven gebruiken de bestaande pixelschaal 0,5 om de softwarematige test-GPU te ontlasten; de drie spiegels blijven actief. De korte bedieningstests gebruiken de standaardweergave. De aanvullende browsertests gebruiken native Playwright-toetsenbordinvoer (`page.keyboard`), de gebouwde productiepagina en opgenomen browserbeelden. De ritpiloot leest posities om toetsen te kiezen, maar schrijft geen voertuigposities, verkeersdeelnemers of voltooiingsstatus. Een apart bovenaanzicht is een duidelijk gelabelde inspectie van dezelfde productie-renderer; dit is geen bestuurdersrit.

De opstartintegratietest maakt werkelijk een tijdelijke Git-repository, start de oude server, vervangt hem via de nieuwe procedure en wisselt daarna daadwerkelijk van branch/commit. Ook een ongewijzigde herstart en een lokale bronwijziging worden getest.

Dit bewijst geen geslaagde gebruikerstest in jouw besloten Codespace, op een echte schoollaptop of met een fysiek toetsenbord. De automatische bediening loopt via de browser op de testmachine. Werkelijke schoolprestaties, browserbeleid en jouw aangemelde preview moeten daar nog worden beoordeeld. Alleen fictieve gegevens zijn gebruikt.

### Wat de rijproeven nog niet bewijzen

De lange automatische rotondeproef liep op de lokale testcomputer zonder normale videokaart vast bij een afslag. Dezelfde native toetsenbordproef voltooide de route in GitHub CI. Dat verschil is niet volledig verklaard; het automatische stuurprogramma en de invoerlatentie spelen mogelijk mee. Daarom is soepel rijden op iedere laptop niet bewezen. De korte bedieningstests zijn wel uitgevoerd. Jouw echte thuis- en schoollaptop blijven nodig voor de beoordeling van het stuurgevoel. Dit is geen definitieve vrijgave van de demo.

## Terugspringend scherm bij ingedrukte rijtoetsen

Op de thuiscomputer bleek een aanvullende fout: herhaalde toetsdrukken werden overgeslagen voordat de standaard browseractie werd tegengehouden. Daardoor konden vastgehouden pijltjestoetsen de pagina laten schuiven. De native browserproef reproduceerde op commit 5243a45c een verschuiving van 245 pixels. De afhandeling houdt nu eerst de browseractie tegen en negeert pas daarna de herhaling voor de rijbediening. Gewone bediening van keuzelijsten en invoervelden blijft beschikbaar. De regressieproef controleert vertrouwde herhaalde browsertoetsen, een stilstaande pagina, werkelijk sturen, vooruit- en achteruitrijden en de noodstop op een laptopvenster van 1366 × 768.

## Voetgangers bij de rotonde en loopanimatie

Een beennaam eindigde bij zowel links als rechts op `-1`, waardoor beide benen dezelfde fase kregen. Voetgangers hebben nu afzonderlijke boven- en onderbenen, vlakke schoenen en tegengesteld meebewegende armen. Tijdens een stap blijft één voet op de bestaande hoogte van het wegdek; de andere voet komt omhoog. De animatie volgt de afgelegde afstand. Bij stilstand stopt ook de loopbeweging.

De voetgangers wachtten bovendien op stilstand binnen een strikte afstand en op de geregistreerde routevoortgang. Een veilige stop vlak vóór de oversteek of een gemist eerder routepunt kon hen laten wachten. Overstekend verkeer wordt nu ook geactiveerd wanneer de auto fysiek in de buurt komt. Een begonnen oversteek vervalt niet doordat de auto iets gaat rollen. De fysieke botsingsbeveiliging blijft gelden: een persoon loopt niet door een auto die op de oversteek staat en hervat na het vrijmaken.

De regressieproeven controleren beide rotondeoversteken, een nog niet bereikt routepunt, een geblokkeerde oversteek en om-en-om geplaatste voeten. De aanvullende eerste-oversteekproef rijdt met native browsertoetsen naar de zebra, remt, wacht op de voetganger en legt de volledige oversteek met beelden en posities vast. De volledige native rotondeproef controleert daarnaast dat beide voetgangers hun overkant bereiken. Een proef met een veilige auto op een specifieke plaats in een unit-test is geen complete browserrit.

## Route kwijt en afronden in het eindvak

Bij missie 7 worden de 112 interne meetpunten niet meer als 112 lesopdrachten getoond. Het rijbeeld gebruikt de zes herkenbare verkeersmomenten en geeft aan waar de blauwe oefenlijn ligt. Ver buiten het verwachte routedeel verschijnt een blijvende gele melding: stop veilig en gebruik Opnieuw. Dit is routehulp, geen verzonnen verkeersovertreding.

Op de ring kunnen iets ruimere lijnen een gepasseerd meetpunt bereiken, mits de auto dezelfde richting volgt en alle vier de autohoeken op de rijbaan blijven. De ruimere marge geldt niet op de rechte weg, niet bij stopplaatsen en niet op het eiland of in het gras. Andere missies houden hun bestaande meetgrenzen.

Vlak bij het eindvak zegt de app wat nog ontbreekt: routeonderdelen volgen, tot het midden rijden, de auto rechtzetten of tot nul remmen. Een niet gereden route wordt niet voltooid door rechtstreeks het eindvak in te rijden. Wanneer de rotonderoute wel is afgereden, is correct stilstaan voldoende; een eerdere geregistreerde remactie is geen extra verborgen eis meer. Na voltooiing blijft een groene melding 'Route afgerond. Je bent klaar' in het rijbeeld staan. Dat betekent geen officiële slaagscore en wist geen verkeersobservaties.

De nieuwe unit-proeven bouwen gericht een ruimere rijlijn en eindvaksituaties op; dat zijn geen volledige browserritten. De native routehulp-proef rijdt bewust verkeerd, controleert de melding en gebruikt de echte knop Opnieuw. De volledige native rotonderit controleert de groene afrondmelding en beide overgestoken voetgangers.

Lokale controle op 11 december: 266 unit-tests, lint en typecheck slagen. De native routehulp-/Opnieuw-proef slaagt. De volledige native rotonderit op cec10fab slaagt niet: na 500 seconden staat de missie op punt 95 met encounterIndex 4. Daarom is volledige afronding in de browser voor deze update nog niet bewezen. De eindvakfixtures zijn alleen gerichte unit-proeven.

## Missie 6: na het conflict verder rijden; baloefening

Bij een bestaand geometrisch contact werd steeds opnieuw snelheid nul gezet, ook wanneer de auto van de voetganger af reed. De NPC hield eveneens stil. De gerichte controles falen op f5e25430 en slagen na herstel. Nieuwe contactbewegingen blijven geblokkeerd; van bestaand contact af bewegen kan weer. De voertuigpositie wordt bij een nieuwe botsingsstap teruggezet, zodat niet iedere gasstap de auto verder door de actor drukt. Een voetganger mag van een randcontact af bewegen; diep overlappende contouren blijven geblokkeerd. Dit is een botsingsmodel, geen juridische schuldvaststelling.

Missies 3–6 herkennen voorwaarts gepasseerde niet-stoproutepunten ook in de aansluitende corridor. De ruimere marge geldt alleen met vier autohoeken op het bestaande asfalt. Eindstops, achteruitparkeren en encountervereisten worden niet overgeslagen. Een gemist punt achter de auto geeft herstelhulp. Dit repareert twee reproduceerbare foutpaden; de precieze positie/input van de gemelde thuisrit is niet beschikbaar.

**Bal oefenen zonder terminal:** klik onder het rijbeeld op **Bal op de weg oefenen**, daarna **Start missie**. Er staan twee kinderen op de stoep. Vanaf de nadering rolt een oranje bal met donkere banden de weg over. Rem met S, of gebruik spatie/E voor de noodstop. Laat de remtoets los. Als de bal weg is, druk opnieuw ↑/W om verder te rijden. De oefening eindigt voorbij de balbaan en toont de remobservaties. Klik Opnieuw om opnieuw te oefenen. Dit is een extra losse oefening; de bestaande tien rijmissies blijven beschikbaar.

De balrol begint op een vaste fysieke naderingsafstand; geen willekeurige leerlingbeoordeling. Feedback meet tijd sinds rolstart, rem/noodstopbediening, stilstand vóór/voorbij de balbaan en geometrisch contact met bal of kind. Kinderen blijven op de stoep. Geen oordeel over onbewezen kijkgedrag en geen wettelijke reactietijdgrens. Bal en kinderfiguren gebruiken eigen procedurele geometrie/materialen; geen nieuwe externe modellen of texturen. De toestand en balpositie reizen mee naar de andere schermen en worden geïnterpoleerd.

Lokale functionele browserproeven: de volledige missie-6-rit slaagt met native toetsen, alle vier ontmoetingen, eindstop en groene klaar-melding (3,6 minuten). Deze rit bevat route-adviesmeldingen en is geen voorbeeld van foutloos rijden. De balproef slaagt met echte noodstop, stilstand vóór de balbaan, wachten, opnieuw gas geven en afronding (29,2 seconden, vóór de laatste knoptoevoeging). Screenshots, video's en metingen zijn vastgelegd. De unit-fixtures voor bestaand contact plaatsen bewust situaties; die zijn geen browserritten.

**DEMO — NIET CBR-GECERTIFICEERD.**

Laatste lokale eindcontrole: lint, typecheck, 274 unit-tests, productiebuild en alle 15 productie-subpadtests slagen. Ook de balproef via de nieuwe knop slaagt (22,4 seconden). De Windows-matrix neemt beide nieuwe native proeven mee. De native CI-job krijgt 30 minuten wegens de extra complete missie-6-rit; de individuele bewijseisen zijn niet versoepeld. De volledige nieuwe GitHub-matrix is nog niet als geslaagd bevestigd. De eerdere volledige rotondeproef had wisselende uitkomsten; deze wijziging bewijst geen algehele definitieve vrijgave.

## Oude missiemeldingen bij de baloefening

Bij het verlaten van een rijmissie bleven de vorige verbeterpunten, het missierapport en de navigatietekst in de DOM staan. Dat was zichtbaar naast de nieuwe balwaarnemingen. Deactiveren én de weergave zonder actieve missie ruimen nu uitsluitend die missieteksten en hun renderkenmerken op. Opgeslagen rapporten en de actuele scenario-observaties worden niet verwijderd. De bovenste status vertelt nu ook of de baloefening klaar is, loopt of gepauzeerd is.

De native browserproef slaagt na herstel (16,7 seconden): missie 6 starten/pauzeren, rapport bewaren, baloefening kiezen, remmen, alleen actuele waarnemingen controleren, opnieuw starten, bewaard resultaat vergelijken en via de missie-keuze naar een andere losse oefening gaan. De oude versie faalt op het zichtbaar achterblijvende missierapport. Lint, typecheck en productiebuild slagen. De balproef voor noodstop en afronding slaagt eveneens (21,7 seconden). De nieuwe overstapproef draait ook mee in de Windows-matrix.

Bekende CI-beperking op 31ab8856: de volledige native missie-6-rit faalde op Linux en in beide Windows-browsers; daarnaast faalden een M7-druk-regressie en een roodlichtproef. Deze UI-reparatie lost die rij-/bewijsproblemen niet op en maakt geen aanspraak op een volledig groene testmatrix. De lokale geslaagde missie-6-rit blijft een lokale uitvoerbaarheidscontrole.

## Snelweg met tankstop

Een extra route bij missie 9: snelweg, afrit, verplichte tankstop bij pomp 1, terug naar de snelweg en parkeerfinish. [Starten, toetsen en geteste werking](SNELWEG-TANKSTOP.md). De nieuwe route gebruikt aparte volledige browserproeven voor Chromium en Windows Chrome/Edge. De bestaande volledige rijtestproblemen zijn daarmee niet als opgelost verklaard.

### Rotonderoute: onterechte melding hersteld

Een gemist blauw tussenpunt kon op de rotonderijbaan een afstand van enkele meters en ‘Route kwijt’ opleveren. De melding gebruikt nu de fysieke rijbaan en de volledige oefenroute. Nabije gemiste punten op de ring worden ingehaald als de auto in de juiste richting rijdt en de voertuigcontour op de weg blijft. Dit slaat geen stop over en geeft geen vrijbrief om rechtstreeks naar het eindvak te rijden. De controles voor voorrang en overstekend verkeer blijven actief.

Gecontroleerd met 320 unit-tests, waaronder beide rotondes, ruime lijnen, tegenrichting, gras en de eindstop. Twee native browsertests bevestigen het oversteken van de voetganger en de herstelmelding bij werkelijk verkeerd rijden. Er is voor deze reparatie geen nieuwe volledige native rotonderit uitgevoerd.
