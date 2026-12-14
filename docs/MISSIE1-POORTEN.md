# Missie 1: poorten en route-uitleg

De oude melding vergeleek de auto met een smalle oefenlijn naar nabije routepunten. Op de zichtbare rijbaan kon daardoor een afwijkingsmelding ontstaan. Missie 1 gebruikt nu de volledige voertuigbreedte (inclusief oriëntatie) tegenover de middenstreep x=0 en rechter witte rand x=4. Andere missies houden hun bestaande beoordeling.

De lage blauwe markeringen zijn voor missie 1 vervangen door twee 2,5 meter hoge blauwe poorten die ook 's avonds zichtbaar zijn. Het eindvak is groen, overeenkomstig de instructie. De tweede poort ligt verder van de middenstreep en verder van de eerste poort, zodat er meer ruimte is om terug te sturen. De weg onder dit oefentraject heeft aanvullende korte asfaltstukken. De zeer grote ondergrond is vervangen door een tegel van 600 meter die de auto volgt, ruim buiten het camerabereik van 180 meter. Daarmee blijft de weg in de gecontroleerde dag- en avondbeelden zichtbaar in plaats van door groen te worden bedekt. Deze gedeelde tekenaanpassing geldt ook voor andere missies; hun volledige routes zijn hiervoor niet opnieuw in de browser uitgereden.

De HUD vermeldt afzonderlijk de huidige stap en het aantal voltooide stappen. Er zijn drie doelen: door poort 1, door poort 2, remmen en stilstaan in het groene vak. Bij de poorten hoeft de bestuurder niet te stoppen. De detectie registreert ook een vooruitpassage tussen twee simulatiestappen. Bij achteruitstand verschijnt uitleg om D te kiezen. Een gemiste poort en verlaten oefenomgeving krijgen een aanwijzing om opnieuw te beginnen.

Het getoonde gebruikersbeeld had R geselecteerd en 79 m afstand tot de eerste poort. De eerste poort ligt vanaf de oorspronkelijke start 9 m vooruit. Uit een stilstaand beeld kan niet worden vastgesteld wanneer de eerdere lijnwaarschuwing precies ontstond.

## Controle

De definitieve modelrun slaagt: **476 tests in 50 bestanden**. Build en ESLint slagen. Een eerdere parallelle modelrun had één timeout bij de bestaande missie-10-oprittest; die test slaagde daarna afzonderlijk en ook in de volledige definitieve run. De browserbeelden bij de start zijn in dag en avond gemaakt en visueel beoordeeld: weg, witte strepen en blauwe poorten zijn zichtbaar. De browsertest rijdt met toetsenbordevenementen en leest voertuigtelemetrie; hij schrijft geen voertuigpositie of klok. Hij controleert afronding, bewaren, JSON-export en opnieuw starten in de avond met dimlicht. De eenvoudige automatische stuurder kan daadwerkelijk over de middenstreep komen; een foutloze rijstijl wordt hiermee niet bewezen.

De wijziging staat op de aparte lokale branch `codex/missie1-duidelijke-poorten-20261214`, vanaf de gepushte dashboardbranch `e87ed77`. Deze herstelbranch is niet gepusht of gemerged.

## Uitleg voor de bestuurder

Kies Opnieuw en laat de automaat in D. Rijd ongeveer 5–10 km/u door de eerste blauwe poort, stuur daarna rustig terug naar de tweede en rem met S in het groene eindvak. Blijf daar even staan. Je hoeft bij de twee poorten niet te stoppen. De HUD telt de voltooide doelen apart, zodat “stap 1 van 3” niet als “één doel gehaald” wordt gelezen.

[Start overdag](qa/missie1-poorten/missie1-dag.png) · [Start in de avond](qa/missie1-poorten/missie1-avond.png).

De definitieve volledige browserrit slaagde in **1,6 minuut** in Chromium 156 op Debian Linux: beide poorten, remmen en afronden in het groene vak, rapport bewaren, JSON-export en Opnieuw met klok op nul. Geen JavaScript-paginafouten. Daarnaast slaagde de aparte dag-/avondbeeldtest. Windows/Edge en alle andere volledige missies zijn voor deze herstelwijziging niet opnieuw in de browser getest.

Bewijs: [browserrit](qa/missie1-poorten/browserrit.log), [dag/avond](qa/missie1-poorten/dag-avond.log), [modeltests](qa/missie1-poorten/modeltests.log), [geplande poortlijn binnen rijstrook](qa/missie1-poorten/poortlijn.log), [build](qa/missie1-poorten/build.log), [lint](qa/missie1-poorten/lint.log).
