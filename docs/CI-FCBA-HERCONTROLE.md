# Hercontrole CI op fcba33f

Gecontroleerde bron: PR #8, commit fcba33f25f5e547cbef3de20488d147fbd2c5854, run 48999209633. De vijf opgegeven jobs zijn via de geselecteerde GitHub-verbinding gelezen en de checkoutregel in ieder log bevestigt deze revisie.

De missie-6-proef bereikte alle vier ontmoetingen en het laatste routepunt, maar reed het eindvak voorbij en stuurde erna van de weg. De testbestuurder richt bij stopvakken nu voorbij het eindpunt om recht te blijven en remt op de resterende lengteafstand. De eisen voor echte voltooiing blijven staan.

De Windows-tankritten voltooiden het tanken. Chrome raakte daarna de route kwijt; Edge miste de parkeerfinish. De testbestuurder verlaagt de echte cruisecontrol nu vooraf naar 5 km/u bij bochten, het tankstation en de stopvakken. Toetsen worden vóór het wijzigen van de cruise-instelling losgelaten om de bedieningsstatus gelijk te houden. Er worden geen posities, klokken of voltooiingsvlaggen geschreven.

Vier zijvensterproeven faalden tijdens het wachten op hun eerste echte frame, met een grens van vijf seconden. Die specifieke verbindingverwachtingen gebruiken nu vijftien seconden, gelijk aan de bestaande uitgebreidere schermproeven. Kleurbeeld, frameaantal, klokverschil en herstel blijven gecontroleerd.

Vaste aankleding wordt in ruimtelijke batches van 40 meter opgebouwd. Daardoor kan de renderer onzichtbare delen buiten iedere camera overslaan. De drie spiegels, hun resolutie en hun uitleesketen blijven aanwezig. Een modelcontrole begrenst de batchomvang.

Lokale hercontroles en de nieuwe volledige Windows-CI-run moeten afzonderlijk worden beoordeeld; deze wijzigingen zijn geen verklaring dat de volledige matrix groen is.

De lokale herhaling van missie 6 op deze werkboom is nog mislukt (laatste punt 8, ontmoeting 4 actief). De aangepaste testbestuurder is dus nog niet bewezen als reparatie; de oorspronkelijke CI-fout is nog open.

Lokale browserhercontrole: de zebra-/lichtplaatsingscontrole voor alle missies en de M5B-proef met gepauzeerde/hervatte zijvensters slagen. De M4B-schermproef loopt op deze software-GPU tegen zijn totale tijdslimiet van 90 seconden bij het uitlezen van de spiegels; alleen het verruimen van de eerste verbindingsverwachting lost de CI-problemen dus niet volledig op. Acceptatie blijft open.

De M4D-schermproef slaagt lokaal, inclusief variantwissel, herstel en drie verschillende spiegelbeelden. M4C bereikt de scherm-/klokmetingen maar overschrijdt de totale 120 seconden bij terugschakelen naar één scherm. M4B en M4C zijn dus nog niet geaccepteerd.

De volledige native Chromium-tankhercontrole op 08b1211 slaagt in 8,7 minuten: afrit, tanken tot 100%, opnieuw invoegen, parkeerfinish en opgeslagen rapport met FUEL_DONE. De aangepaste testbestuurder gebruikt uitsluitend echte toetsen, cruisecontrol en de tankknop. Windows Chrome/Edge moeten nog in CI worden bevestigd.

![Native tankrit bij de pomp](qa/extra-oefeningen/tankstation-bij-de-pomp.png)

![Native tankrit met parkeerfinish](qa/extra-oefeningen/geparkeerd-na-tanken.png)
