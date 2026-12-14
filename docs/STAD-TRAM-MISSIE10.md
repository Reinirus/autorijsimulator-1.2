# Missie 10: van snelweg naar stad en tram

Ontwikkelbranch: `codex/missie10-stad-en-tram-20261214`, vanaf `2af2ed0`. De eerste versie `ea279dc` is met toestemming gepusht; niet gemerged.

## Route en stad

De bestaande woonwijk, kruispunten, rotonde, buitenweg en snelweg blijven aan het begin van missie 10 aanwezig. Na Afrit 1 rijdt de bestuurder door naar een aangesloten stadsdeel van ongeveer 700 meter. De volledige route is na de snelwegverlenging ongeveer 4,4 kilometer. Het oude eindpunt na de afrit is geen eindstop meer; de rit eindigt in een parkeervak na de stad.

Het stadsdeel bevat:

- Een tram die op een gelijkwaardige kruising van links komt.
- Een zebrapad met een overstekende voetganger.
- Een tweede tram bij een geregelde kruising.
- Een autobus die met richtingaanwijzer een halte verlaat.
- Een kruising met een fietser van rechts en een tweede zebra.
- Een tegemoetkomende vrachtwagen en overige auto’s.
- Hoogbouw met winkelpuien, fietspaden en fietssymbolen, rails en bovenleiding.
- Bankjes, prullenbakken, boompjes, bloembakken en kleine tuinen.

In de stad geldt de aangegeven 30 km/u. De voertuigen hebben eigen modellen, verlichting en afmetingen voor contactdetectie; een tram wordt niet als een kleine auto behandeld. Vensters van de hoogbouw lichten op bij de bestaande avondkeuze. Statische aankleding is per materiaal en ruimtelijke strook gebundeld voor de weergave.

## Bediening

Kies **missie 10 – Zelfstandige oefenrit** en start de missie. Volg na de snelweg de afrit richting **Centrum**. De stadsuitbreiding hoort standaard bij missie 10; de keuze voor een verlengde rit met hulpdiensten is hiervoor niet nodig. De bestaande avondkeuze, dimlichten, richtingaanwijzers en cruisecontrol blijven beschikbaar. Je blijft zelf sturen en remmen voor het verkeer.

Open voor de vragen **Theorie & gevaarherkenning** en kies **Tram en stadsverkeer**.

## Tramregels en theorie

Nieuw onderwerp in Theorie & gevaarherkenning: **Tram en stadsverkeer**, zes vragen. Bestaande resultaten van de eerdere vragenbank blijven leesbaar. Het is geen officieel examen; de bestaande status voor menselijke validatie blijft gelden.

De wettelijke bron is op 14 december 2026 geraadpleegd: [RVV 1990, geldend vanaf 1 juli 2026](https://wetten.overheid.nl/BWBR0004825/2026-07-01/0).

- Artikel 15 lid 2 onder b: voorrang aan de tram op een gelijkwaardige kruising, ook van links.
- Artikel 18 lid 3: de uitzonderingen voor de afslaande tram.
- Artikel 52: passagiers gelegenheid geven in en uit te stappen bij het passeren aan de instapzijde van een stilstaande tram of autobus.
- Artikel 56: een autobus met richtingaanwijzer binnen de bebouwde kom gelegenheid geven de halte te verlaten.
- Artikelen 64 en 68: verkeerslichten en voorrangstekens afzonderlijk beoordelen; een tram heeft niet ongeacht lichten en tekens altijd voorrang.
- Artikel 70: wit tram/buslicht geldt niet als groen licht voor de personenauto op de gewone rijbaan.

De gereden geregelde kruising gebruikt het bestaande driekleurige verkeerslichtmodel. Speciale witte tram/buslichten worden in de theorie behandeld.

## Controle en bewijs van de eerste stadsuitbreiding (`ea279dc`)

De modeltests rijden met echte voertuigfysica. De volledige browsertest bedient de bestaande toetsen en leest telemetrie; hij schrijft geen voertuigpositie of klok.

Daarnaast bestaan vaste visuele testopstellingen voor dag, avond en de bushalte. Die gebruiken vaste posities om de echte renderer en verlichting te bekijken. Ze zijn geen bewijs van een uitgereden route. De aparte volledige browserrit levert dat bewijs.

Uitgevoerd op de uiteindelijke implementatie:

- 506 modeltests in 53 bestanden geslaagd, inclusief complete ritten van missie 9 en 10 bij rustig en druk verkeer, voertuigafmetingen, tramvoorrang en remproeven bij 25 en 30 km/u met één seconde reactietijd.
- Build (TypeScript en Vite) en ESLint geslaagd.
- 11 browsercontroles geslaagd: zes nieuwe theorievragen beantwoorden, bewaren en terugzien in het oefenoverzicht; bestaande theoriefuncties; dag-/avondweergave en een gerichte zebraproef.
- De gerichte zebraproef begint op een vaste testpositie met 30 km/u. Daarna rijden echte simulatietijd en toetsen: na één seconde remmen, stoppen vóór de oversteek en na de voetganger doorrijden zonder contact. Dit is afzonderlijk van de volledige rit.

Bewijs: [modeltests](qa/stad-tram/modeltests.log), [browsercontroles](qa/stad-tram/browser-theorie-en-stad.log), [stad overdag](qa/stad-tram/stad-tram-dag.png), [stad in de avond](qa/stad-tram/stad-tram-avond.png), [bushalte](qa/stad-tram/stad-bus.png), [theorie](qa/stad-tram/tramtheorie.png) en [gerichte remproef](qa/stad-tram/stadszebra-remproef.png).

Platform: Chromium 156 op Debian Linux met softwarematige WebGL. Geen nieuwe lokale Windows/Edge-run. De laatste volledige browserrit is geslaagd in 12,8 minuten: alle 17 ontmoetingen, correcte limieten, eindvak bereikt, opgeslagen rapport zonder CONTACT- of SPEED-meldingen en geen JavaScript-paginafouten. Zie [volledige browserrit](qa/stad-tram/volledige-browserrit.log), [metingen](qa/stad-tram/metingen.json) en [afgeronde rit](qa/stad-tram/zelfstandige-rit-volledig-afgerond.png).

Testhistorie: een eerdere volledige browserrit haalde alle 17 ontmoetingen en het eindvak, maar werd terecht afgekeurd op een snelheidsmelding bij 30,1 km/u na de afrit. De geautomatiseerde bestuurder remde te laat af. De eerste aanpassing daarvan hield vervolgens het gas blijvend los; die rit is afgebroken. Alleen de testbesturing is aangepast om vóór de limietovergang af te remmen en daarna weer gas te geven. De snelheidsovertredingscontrole van de simulator is niet versoepeld. De bestanden met `tweede-` tonen de eerdere afgekeurde rit.

## Herstel zebrapaden en snelheden (14 december 2026)

Beide stadszebra’s liggen nu 14 meter vóór de betreffende kruisingsas. De kruisende straat is 8 meter breed; ook de volledige 2,5 meter diepe zebra ligt dus buiten het kruisingsvlak. Borden, voetgangersroute, stopafstand en beoordeling volgen de nieuwe oversteekplek. De fietser kruist op zijn eigen kruising en rijdt niet over deze zebra.

Missie 10 heeft nu 60 km/u op de toerit, 100 km/u op de hoofdrijbaan, 60 km/u op de afrit en 30 km/u vanaf de bestaande stadsaanloop. De A1-borden en modelgrenzen zijn aangepast. Cruisecontrol laat in missie 10 maximaal 100 kiezen en gebruikt de actuele limiet van het wegdeel. De fysica kan 100 werkelijk bereiken en remt geleidelijk; er is geen sprong omlaag bij het wisselen van limiet. De bestaande achteruitlimiet blijft gelden. Andere missies behouden hun bestaande snelheidsinstellingen.

De nieuwe verificatie wordt apart opgeslagen onder `docs/qa/m10-zebra-snelheid`; de eerdere volledige browserrit hierboven is bewijs van `ea279dc`, niet van deze herstelversie.

Herstelversie gecontroleerd in Chromium 156 op Debian Linux:

- **510 modeltests (53 bestanden)** geslaagd, inclusief volledige fysieke ritten bij rustig en druk verkeer, nieuwe snelheidsgrenzen en cruisecontrol op 100 met geleidelijk afremmen naar 60.
- **Vier browsercontroles** geslaagd: dag/avond en stadsbeelden, tramtheorie, verplaatste zebra met één seconde remreactie bij 30 km/u en doorrijden na de voetganger, cruisecontrol-keuze tot 100 en terugschakelen naar missie 9.
- TypeScript/Vite-build en ESLint geslaagd.
- Gecontroleerd dat 100 op de snelweg geen snelheidsmelding geeft, 110 wel en 70 op de afrit wel; de auto wordt daarbij niet kunstmatig naar 60 begrensd.
- Geen nieuwe volledige native browserrit of Windows/Edge-run voor deze herstelversie. De volledige route is wel opnieuw in de modeltests gereden.

Bewijs: [modeltests](qa/m10-zebra-snelheid/modeltests.log), [browsercontroles](qa/m10-zebra-snelheid/browser.log), [verplaatste zebra](qa/m10-zebra-snelheid/stad-zebra.png), [remproef](qa/m10-zebra-snelheid/stadszebra-remproef.png).

## Langere snelweg en duidelijke inhaalfeedback (14 december 2026)

Het snelwegdeel van missie 10 is uitgebreid van ongeveer 711 naar 3.111 meter: drie rechte oefenstukken van elk 800 meter erbij. De totale route is ongeveer 4.380 meter. Missie 9 en de tankroute behouden hun eigen lengte. De bestaande stad met trams en het eindvak blijven na de afrit bereikbaar.

De geometrie van de rijbaan, zij- en middenstrepen, vangrail, routevoortgang, snelheidsgrenzen en hectometerbordjes volgen de langere snelweg. De portalen staan nog steeds werkelijk 300, 200 en 100 meter vóór het begin van de afslag. Het maximum blijft 100 op de hoofdrijbaan, 60 op de afrit en 30 op de stadsaanloop.

Een passage op een andere toegestane rijstrook telt nu als passage op de rijbaan. Hij krijgt geen melding over een onbekende juridische situatie doordat de bestuurder naast de blauwe navigatielijn rijdt. Bij volgen verschijnt een neutrale waarneming; de aanwijzing zegt dat links inhalen bij vrije ruimte mag. Wie al op de gekozen rijstrook rijdt, krijgt bij het navigatiepunt geen nieuwe richtingsopdracht opgelegd. Op de buitenweg is de betrouwbare geometrie voor deze beoordeling eveneens de echte rijbaan. Dit neemt de controles op snelheid, echte contacten, afstand, voorrang en een te klein wisselvenster niet weg.

Gewoon snelwegverkeer in missie 10 rijdt doorgaans ongeveer 72–97 km/u. Op drie oefenstukken verschijnt extra verkeer dat al in beweging is. Een bezette invoegpositie stelt het verschijnen uit. Het bestaande remmende verkeer blijft als afzonderlijk oefenmoment bestaan. Uitgereden snelwegauto’s worden pas buiten beeld verwijderd en keren niet bij hun startpositie terug.

De eerste volledige langere modelrit vond ophoping van computerauto’s bij het einde van hun traject buiten de oefenroute. Dit is opgelost met de bovenstaande afhandeling. De uiteindelijke volledige modelritten slagen bij rustig en druk verkeer, zonder onderlinge of eigen aanrijdingen.

Controle op de uiteindelijke herstelversie:

- **518 modeltests in 54 bestanden geslaagd**, inclusief complete ritten van missie 9 en 10 bij rustig en druk verkeer.
- Acht specifieke inhaal-/snelwegproeven: beide rijstroken, afritafstanden, rijbaanherkenning, werkelijk links inhalen en rechts terugkeren bij 100 zonder contact, snelheids- of rijlijnmelding, behoud van waarschuwing voor te kleine ruimte, uitstel van bezette startpositie en afhandeling van uitgereden verkeer.
- **Vijf browsercontroles geslaagd**: dag/avond en stad, tramtheorie, stadszebra met remreactie, cruisecontrol-keuze en vaste visuele opstellingen van de langere snelweg en afrit (100/60).
- TypeScript/Vite-build en ESLint geslaagd. Browserplatform: Chromium 156 op Debian Linux met softwarematige WebGL. Geen nieuwe Windows/Edge-run of volledige native browserrit van de langere route. De complete route is wel opnieuw in de fysieke modeltests gereden.

Bewijs: [modeltests](qa/m10-lange-snelweg/modeltests.log), [inhaalproeven](qa/m10-lange-snelweg/inhaalproeven.log), [browsercontroles](qa/m10-lange-snelweg/browser.log), [lange rijbaan](qa/m10-lange-snelweg/lange-snelweg-oefenen.png), [afrit](qa/m10-lange-snelweg/lange-snelweg-afrit.png).
