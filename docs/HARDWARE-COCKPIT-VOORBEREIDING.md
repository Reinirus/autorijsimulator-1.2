# Voorbereiding hardwarecockpit — 31 december 2026

**Status: alleen diagnostiek, nog geen bestuurbare hardwareintegratie.**

## Doel
De Nederlandse Autorijsimulator moet later met een USB-stuur, gas- en rempedalen en drie fysieke monitoren werken. Het toekomstige stuurmerk is nog onbekend. Daarom wordt er **geen Logitech-, Thrustmaster- of ander merkprofiel hardcoded**.

## Wat deze branch werkelijk toevoegt
- Losse diagnostische pagina: `/hardware-check.html`. Open op dezelfde HTTPS-browserpreview als de app. Sluit het stuur per USB aan en klik *Zoek aangesloten stuur / pedalen*.
- De pagina toont de apparaten die de browser via `navigator.getGamepads()` beschikbaar stelt, hun aswaarden en knoppen. De pagina maakt geen netwerkverzoeken, slaat geen leerlinggegevens op en wijzigt de simulatorbesturing niet.
- Het bestaande éénscherm-, breedbeeld- en drievensterbeheer in `src/displays/controller.ts` blijft ongewijzigd.

## Waarom nog niet aan de rijfysica gekoppeld?
`src/core/state.ts` gebruikt voor gas/rem en sturen momenteel booleans. Een echte pedaal- en stuurset vereist **analoge** waarden, aparte bediening, gekalibreerde eindpunten, deadzones en veilige input-arbitrage. Direct een onbekende as op de auto zetten zou onveilig en onvoorspelbaar zijn. Belangrijk: dit is een educatieve demonstratie, geen gecertificeerde rijopleiding.

## Vervolgontwerp wanneer de hardware bekend is
1. Test Windows + Edge/Chrome + exacte stuurset via `/hardware-check.html`. Leg `Gamepad.id`, asnummers, centrum- en uiterste waarden en knopnummers vast. Gamepad API werkt niet noodzakelijk bij alle merken/modi. Test op HTTPS (of localhost) en met interactie op de pagina.
2. Voeg een lokaal opgeslagen **per apparaat instelbaar** profiel toe: stuur-as, links/rechtsomkering, gas-as, rem-as, min/max/rustwaarde, dode zone, gevoeligheid, knoppen voor noodstop, D/R, richtingaanwijzers en eventueel koppeling. Laat gebruiker het profiel controleren vóór rijden.
3. Breid `InputState` en `integrateVehicle` uit met analoge inputs in een aparte, goed geteste stap. Behoud toetsbediening. Eén eigenaar tegelijk voor primaire besturing om conflicterende signalen te voorkomen.
4. Veiligheid: bij apparaatverlies gas=0, rem aan, cruise uit; noodstop altijd voorrang; geen automatisch wegrijden bij aansluiten; kalibratie alleen stilstaand. Herstel apparaatkoppeling alleen na bewuste bevestiging.
5. Voeg browser- en fysieke tests toe met echte pedalen (ook gecombineerde assen), afremmen, achteruit, snelwegrijstrookwissel en disconnect. Geen merkcompatibiliteit claimen zonder meting.
6. Schermopstelling: bestaande `DisplayController` ondersteunt één scherm, breed beeld of drie vensters, met kalibratie, pop-ups en handmatig verplaatsen. Test drie **uitgebreide** Windows-monitoren en juiste beeldrichtingen, venstersynchronisatie, spiegels en FPS. Automatische plaatsing vereist ondersteuning en eventuele toestemming van de browser. Zorg voor handmatige fallback.

## Direct uit te proberen
- Open de bijbehorende browserpreview op **deze branch**.
- Open `https://<preview-adres>/hardware-check.html` (vervang alleen het pad; niet een nieuw domein).
- Sluit een bestaand stuur aan, klik op Zoeken en beweeg stuur/pedalen. Controleer of aswaarden veranderen.
- Zonder geschikte stuurset is geen compatibiliteitstest mogelijk.

## Buiten scope / openstaande controles
Geen force feedback, geen besturing van de auto met stuur/pedalen, geen leverancier-specifieke drivers, geen mobiele USB-ondersteuning en geen fysiek geteste drie-monitoropstelling. Bestaande rijproblemen blijven aparte herstelpunten; deze voorbereiding wijzigt de rijfysica niet. Geen merge of openbare publicatie.

Bronnen: MDN *Using the Gamepad API* en *Window.getScreenDetails()* (raadpleeg actuele browserdocumentatie voor ondersteuning).
