# Verlengde ritten met hulpdiensten

De extra woonstraten hebben nu ook [tuinen, weides, dieren, bankjes en bloemen](VERLENGDE-OMGEVING.md).

Kies een missie en vink **Verlengde rit met hulpdiensten (+400 m)** aan. Alle tien missies hebben deze keuze. De bestaande basisrit blijft verplicht; de oorspronkelijke eindstop is een tussenstop voor de extra route. Zonder het vinkje blijft de bestaande korte versie beschikbaar. De snelwegvariant met tankstop kan ook worden verlengd. De hulpdienstenvariant gebruikt leerstand.

De verlenging bevat afhankelijk van de missie politie, ambulance of brandweer als achteropkomend of tegemoetkomend voertuig, met blauw zwaailicht en een gesynthetiseerde tweetonige sirene. Geluid wordt na Start missie beschikbaar; met **Sirene aan/uit** kun je het dempen. Het geluid is geen audiobestand van een externe partij. Spiegels en zijvensters gebruiken dezelfde voertuigwereld.

Bij een hulpdienst achter je: verminder snelheid en maak veilig rechts ruimte binnen de rijbaan. Rijd niet het fietspad of het gras op. De achteropkomende hulpdienst wacht op ruimte en passeert links zodra rustig rechts ruimte maken is gemeten. Bij een tegenligger blijf je rustig rechts. De observaties beoordelen alleen gemeten positie en snelheid, geen onbewezen kijkgedrag of juridische schuld.

**Eindvak bereikt, maar nog geen afronding?** Een hulpdienstsituatie kan nog openstaan. Bij een wachtende ambulance achter je maak je stapvoets iets rechts ruimte binnen het gele vak en op het asfalt. Kies D om vooruit te corrigeren. Laat de missie lopen en wacht recht en stil tot de ambulance voorbij is; daarna volgt de afronding automatisch. De melding benoemt nu eerst dat het eindvak bereikt is en welke hulpdienst nog wacht. De misleidende combinatie met opnieuw parkeren op “Afstand 0 m” vervalt.

In missie 3 staat langs het verlengde woonwijkdeel een huis in brand. De brandweer nadert van achteren, rijdt na ruimte maken door naar het huis, parkeert op de toegang en blust. Vlammen, rook en bluswater zijn procedurele effecten. Houd de toegang vrij. De brand moet onder controle zijn voordat de verlengde rit kan worden afgerond.

In de verlengde snelwegmissie volgt politie wanneer de simulator gedurende twee seconden een snelheid boven de limiet plus 1 km/u meet. Dit is een oefendrempel, geen wettelijke meetcorrectie. Het stopteken verwijst naar de bestaande afrit en parkeer-/controleplaats. Stop niet op de snelwegrijbaan. De controleplaats heeft een breder verhard vak; veilig stilstaan naast het kleine navigatiepunt wordt ook herkend. Na stoppen verschijnt de knop **Betaal fictieve oefenboete (€ 75)**. Dit is uitsluitend een lokale oefenhandeling: geen echte betaling, geen betaalgegevens en geen officieel boetebedrag. Daarna kun je met Start missie door naar het extra traject.

Het oefenrapport bewaart de basisrit, de extra route en gemeten hulpdienstgebeurtenissen, inclusief ruimte maken, aankomst/blussen, snelheidsmeting en het afhandelen van de fictieve boete. Opnieuw wist de actuele gebeurtenissen en begint dezelfde gekozen variant opnieuw.


| Missie | Extra situatie |
|---|---|
| 1 | Politie van achteren |
| 2 | Ambulance tegemoet |
| 3 | Brandweer van achteren naar een woningbrand |
| 4 | Politie tegemoet |
| 5 | Ambulance van achteren |
| 6 | Brandweer tegemoet |
| 7 | Politie van achteren |
| 8 | Ambulance tegemoet |
| 9 | Politie en ambulance van achteren; controle na gemeten te hard rijden |
| 10 | Politie tegemoet en ambulance van achteren |

Na een basisrit die eindigt met achteruitparkeren moet je bij stilstand weer D kiezen voor de verlenging. De leerder blijft zelf sturen en remmen; de sirene is geen opdracht om zonder controle een berm of andere rijstrook op te rijden.

De modelritten door alle tien verlengingen en de veiligheids-/betaalcontroles slagen. De volledige native woonwijkrit met brandweer, gegenereerd sirenegeluid en opgeslagen rapport slaagt (5 minuten). Ook de native snelwegrit met gemeten overtreding, stoppen op de controleplaats, fictief betalen, opnieuw starten en de extra eindstop slaagt (7,2 minuten). De hieronder getoonde voertuig- en brandinspecties gebruiken een aparte camera; ze zijn geen gereden rit.

![Politie, ambulance en brandweer — voertuiginspectie](qa/hulpdiensten/politie-ambulance-brandweer.png)

![Zichtbare vlammen, rook, brandweer en bluswater — inspectiecamera](qa/hulpdiensten/woningbrand-brandweer-water.png)

![Brandweer tijdens de echte woonwijkrit](qa/hulpdiensten/brandweer-bij-woningbrand.png)

![Volledige verlengde woonwijkrit afgerond](qa/hulpdiensten/hulpdiensten-woonwijk-afgerond.png)


## Technische controle

- `npm test`: alle 432 modeltests slagen, inclusief fysiek gereden verlengingen van alle tien missies, wachten op ruimte en de lokale betaalcontrole.
- `npm run lint` en `npm run build`: geslaagd.
- `tests/issue7/emergency-drive.spec.ts`: volledige woonwijkrit via echte toetsen en cruisecontrol, brandweer laten passeren, blussen en rapport opslaan; geslaagd.
- `tests/issue7/police-stop.spec.ts`: volledige snelwegrit met echte toetsen, politiecontrole, fictief betalen, doorrijden en opgeslagen eindrapport; geslaagd.
- `tests/issue7/emergency-controls.spec.ts`: routekeuze, audio starten, sirene dempen/herstellen en terug naar de basisrit; geslaagd.
- `tests/e2e/emergency-world.spec.ts` en `emergency-appearance.spec.ts`: controles van de tien extra werelden en aparte model-/brandinspecties.

De lange brandweer- en politieproeven hebben eigen CI-jobs. De korte keuze-/sireneknopproef blijft ook in de Windows-selectie. De bestaande overige CI-problemen zijn hiermee niet als opgelost gemarkeerd; zie [de eerdere hercontrole](CI-FCBA-HERCONTROLE.md).


![Stilstand op de politiecontroleplaats, politie zichtbaar in de spiegels](qa/hulpdiensten/politiecontrole-geparkeerd.png)

![Na fictief betalen verder gereden naar het nieuwe eindvak](qa/hulpdiensten/politie-na-betalen-eindvak.png)

Hercontrole van wachten bij het eindvak: alle 15 gerichte hulpdienstenmodeltests, lint en build slagen. De twee nieuwe gevallen controleren expliciet wachten zonder ruimte en automatisch afronden na passeren bij een veilig rechts geparkeerde auto.
