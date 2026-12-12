# Snelweg met tankstop

**DEMO — NIET CBR-GECERTIFICEERD.** Alleen fictieve oefengegevens.

## Starten zonder terminal

1. Open je bestaande besloten Codespace-preview.
2. Klik bovenaan bij de missiekeuze op **Snelweg met tankstop**.
3. Klik **Start missie**. Volg de blauwe oefenlijn en de borden.
4. Neem Afrit 1 naar het tankstation en stop recht in het gele vak naast **pomp 1**.
5. Klik onder het rijbeeld op **Tanken**. Wacht tot de tank op **100%** staat.
6. Rijd via de toerit terug naar de snelweg. Zoek een veilige ruimte om in te voegen.
7. Volg de afrit **Parkeerplaats**, rijd het eindvak in en stop tot de groene klaar-melding verschijnt.
8. Bewaar desgewenst je oefenrapport. De tankstop staat in de verkeersmomenten en in het oefenbestand.

De knop **Standaard snelwegroute** kiest de oorspronkelijke route van missie 9. **Opnieuw** begint de tankroute opnieuw bij de toerit, met 20% brandstof. Een andere route kiezen begint een nieuwe rit.

## Toetsen

| Handeling | Toets |
| --- | --- |
| Gas | ↑ of W |
| Gewoon remmen | S |
| Noodstop | Spatie of E |
| Sturen | ← / → of A / D |
| Richting links / rechts / uit | G / H / N (ook Q / C / X) |

De richtingknoppen blijven ook beschikbaar. De sneltoetsen werken tijdens rijden; Ctrl+C, invoervelden en oefendialogen houden hun eigen bediening.

## Bij de pomp

De knop **Tanken** wordt beschikbaar bij stilstand, een rechte auto en de volledige voertuigcontour in het vier meter brede tankvak bij pomp 1. De gesimuleerde tankbeurt duurt acht simulatieseconden; de voortgang staat in beeld. Tijdens het tanken houdt het model de auto stil. Pauzeren onderbreekt ook het tanken. Na afloop kun je weer gas geven.

![Auto naast pomp 1; Tanken beschikbaar](tankstop-pomp.png)

## Parkeerfinish

De rit eindigt pas na de tankstop, opnieuw invoegen, de parkeerafrit en de eindstop. De groene melding betekent dat de route is afgerond. Verkeersmeldingen en verbeterpunten blijven in het rapport staan.

![Groene afrondmelding op de parkeerplaats](tankstop-parkeerfinish.png)

## Wat is gecontroleerd

- Volledige lokale browserrit met echte rijtoetsen en Q/C/X: afrit, pompstop, klikken op Tanken, 100%, opnieuw invoegen, parkeerfinish en rapport bewaren. Geslaagd in 8,2 minuten. Video, screenshots en meetpunten zijn vastgelegd. De automatische bestuurder rijdt bewust langzaam; dit is geen voorbeeld van foutloos rijden of een toets op normale snelwegsnelheid.
- Gerichte fysieke tests voor tankvoorwaarden, stilhouden tijdens tanken, pauzeren, reset, verplichte tankstop, volledige route, export/import en het behoud van posities na samenvoegen van wegmarkeringen.
- Begrensde voortgang van kleine routepunten: juiste rijrichting en vier autohoeken op de weg. Tank- en parkeerstop worden niet automatisch overgeslagen.
- De screenshots komen uit de geslaagde lokale rijproef. Daarna zijn uitsluitend de pompbenaming en dubbele visuele pompmarkeringen verduidelijkt.

De nieuwe rit heeft aparte GitHub-controles voor Chromium, Windows Chrome en Edge. De volledige nieuwe matrix is pas groen als de uitslagen dat bevestigen. Er blijven openstaande problemen in eerdere lange rij-/Windows-proeven; deze uitbreiding is geen algemene definitieve vrijgave. Een fysieke schoollaptop is hiermee niet getest. De tien missies, drie spiegels, theorie, bewegende gevaarherkenning, leerlingoverzicht en oefenbestanden blijven beschikbaar.

De tankstationmodellen en materialen zijn eigen procedureel werk. Geen nieuwe externe modellen, texturen of diensten. Geen merge of websitepublicatie.

Lokale eindcontrole: lint, typecheck, productiebuild en **285 unit-tests** geslaagd. De afzonderlijke Q/C/X-proef slaagt, inclusief Ctrl+C en een open theoriedialoog. De eerste subpadronde werd door een gelijktijdige lokale thuispreview-build ongeldig; die preview is gestopt en alle **16 productie-subpadtests** slagen bij de geïsoleerde herhaling.
