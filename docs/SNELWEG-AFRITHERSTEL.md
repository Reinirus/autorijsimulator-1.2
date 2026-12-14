# Snelweg: voortgang op de afrit en het eindvak

Een bestuurder kon bij het gele eindvak staan terwijl de teller op 165/198 bleef staan en de opdracht nog naar Afrit 1 verwees. De snelweg haalde gepasseerde navigatiepunten alleen in op de doorgaande rijstroken, niet op de afrit. Wie een dicht op elkaar gelegen bochtpunt miste, kon daardoor alle volgende punten achter zich laten.

De herkenning omvat nu ook de getekende toerit, afrit, verbindingsstroken en eindvaktoegang, zowel in missie 9 als het gedraaide snelwegdeel van missie 10. Op de afrit moeten de autohoeken op verhard terrein staan en de auto in de richting van de weg wijzen. Het eindvak blijft een verplichte stilstand met correcte uitlijning; de verkeersmomenten blijven vereist. Een aparte eerdere rempedaalmeting is voor deze eindstop niet meer nodig. Ook uitrollen tot stilstand telt.

Bij het laatste vak toont de instructie nu de resterende afstand, uitlijning en stilstand. Als het vak vóór de auto ligt terwijl R gekozen is, verschijnt de aanwijzing om D te kiezen. De tankstop gebruikt zijn eigen bestaande voortgangs- en tankcontrole. De optionele hulpdienstenrit kan na de oorspronkelijke eindstop doorgaan.

## Controle

Tien gerichte modeltests controleren het gemiste punt bij het eindvak (ook stilstand in R), de verplichting tot verkeersmomenten, gras en verkeerde rijrichting, het fysiek rijden van beide afritten met zijdelingse ruimte en bewust achtergebleven navigatiepunt, en de aanwijzing om D te kiezen. Alle tien slagen. Ook de volledige suite van 442 modeltests, lint en productiebuild slagen. De browserinspectie slaagt eveneens.

De browserinspectie hieronder zet een afzonderlijke simulator bij de gemelde eindsituatie met een achtergebleven routepunt, stapt de echte simulatie en rendert de herstelde eindtoestand. Dit is een inspectie met ingestelde beginpositie, geen volledige native snelwegrit.

![Inspectie: eindvak herkend en route afgerond](qa/snelweg-afrit/snelweg-eindvak-routehersteld.png)


## Eindvak: de hele auto herkennen

Na het herstel van de afrit kon de rit nog onterecht openblijven wanneer de bestuurder binnen de zichtbare markering stopte. De stopherkenning vroeg het middelpunt op minder dan één meter te benaderen. Het getekende vak en het aanvaarde parkeergebied waren daardoor niet hetzelfde.

De eindvakken van Snelweg, Combinatierit en de snelweg met tankstop hebben nu een volledige gele omtrek van 3,6 bij 9 meter, een groen gemarkeerde ondergrond en het woord EINDVAK. Dezelfde afmetingen bepalen de herkenning: de gehele zichtbare autocontour moet binnen het vak vallen, met correcte richting en stilstand. Dit geldt ook voor het extra eindvak van de hulpdienstenvarianten van missie 9 en 10. De tankpomp houdt zijn eigen stop-/tankvoorwaarden.

De instructie vraagt geen beweging meer naar een onzichtbaar middelpunt zodra de hele auto in het vak staat. Staat de auto over een zijlijn, dan vraagt de melding om de zijdelingse positie te corrigeren. In stand R heet de rijrichtingsknop onder het rijbeeld nu **Vooruit (D) · druk R**. Die knop schakelt dezelfde handmatige automaat terug naar D; R blijft de wisseltoets.

Zeven aanvullende modeltests controleren het volledige voertuig, de 2-meterpositie vóór het midden, beide wegrichtingen, overschrijding van zij- en koplijnen, drie ritvarianten en afronden zonder het middelpunt te raken. De bovenstaande browserinspectie staat nu bewust 2 meter vóór het midden met een kleine stuurhoek en toont vanuit Buitenbeeld de geparkeerde auto en de afronding. Het blijft een inspectie met ingestelde beginpositie. Een afzonderlijke native bedieningsproef schakelt via de echte knop R → D, rijdt met W vooruit en remt met S.

Alle 449 modeltests, lint en productiebuild slagen. De bijgewerkte browserinspectie en de native R/D-bedieningsproef slagen eveneens. Die korte bedieningsproef is ook aan de Windows-selectie toegevoegd.
