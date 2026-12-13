# Snelweg: voortgang op de afrit en het eindvak

Een bestuurder kon bij het gele eindvak staan terwijl de teller op 165/198 bleef staan en de opdracht nog naar Afrit 1 verwees. De snelweg haalde gepasseerde navigatiepunten alleen in op de doorgaande rijstroken, niet op de afrit. Wie een dicht op elkaar gelegen bochtpunt miste, kon daardoor alle volgende punten achter zich laten.

De herkenning omvat nu ook de getekende toerit, afrit, verbindingsstroken en eindvaktoegang, zowel in missie 9 als het gedraaide snelwegdeel van missie 10. Op de afrit moeten de autohoeken op verhard terrein staan en de auto in de richting van de weg wijzen. Het eindvak blijft een verplichte stilstand met correcte uitlijning; de verkeersmomenten blijven vereist. Een aparte eerdere rempedaalmeting is voor deze eindstop niet meer nodig. Ook uitrollen tot stilstand telt.

Bij het laatste vak toont de instructie nu de resterende afstand, uitlijning en stilstand. Als het vak vóór de auto ligt terwijl R gekozen is, verschijnt de aanwijzing om D te kiezen. De tankstop gebruikt zijn eigen bestaande voortgangs- en tankcontrole. De optionele hulpdienstenrit kan na de oorspronkelijke eindstop doorgaan.

## Controle

Tien gerichte modeltests controleren het gemiste punt bij het eindvak (ook stilstand in R), de verplichting tot verkeersmomenten, gras en verkeerde rijrichting, het fysiek rijden van beide afritten met zijdelingse ruimte en bewust achtergebleven navigatiepunt, en de aanwijzing om D te kiezen. Alle tien slagen. Ook de volledige suite van 442 modeltests, lint en productiebuild slagen. De browserinspectie slaagt eveneens.

De browserinspectie hieronder zet een afzonderlijke simulator bij de gemelde eindsituatie met een achtergebleven routepunt, stapt de echte simulatie en rendert de herstelde eindtoestand. Dit is een inspectie met ingestelde beginpositie, geen volledige native snelwegrit.

![Inspectie: eindvak herkend en route afgerond](qa/snelweg-afrit/snelweg-eindvak-routehersteld.png)
