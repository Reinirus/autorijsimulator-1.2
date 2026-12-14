# Missie 10: van snelweg naar stad en tram

Ontwikkelbranch: `codex/missie10-stad-en-tram-20261214`, vanaf `2af2ed0`. Niet gepusht of gemerged.

## Route en stad

De bestaande woonwijk, kruispunten, rotonde, buitenweg en snelweg blijven aan het begin van missie 10 aanwezig. Na Afrit 1 rijdt de bestuurder door naar een aangesloten stadsdeel van ongeveer 700 meter. De volledige route is ongeveer twee kilometer. Het oude eindpunt na de afrit is geen eindstop meer; de rit eindigt in een parkeervak na de stad.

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

## Controle en bewijs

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
