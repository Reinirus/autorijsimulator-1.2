# Wegmarkeringen en snelwegbewegwijzering

Alle tien missies hebben witte zijlijnen en duidelijkere witte midden- of rijstrookstrepen. Gebogen strepen volgen de echte rijbaan. Kruisingen, zebra’s en voorrangsmarkeringen blijven vrij. Binnen het G5-woonerf blijft de middenstreep achterwege; buiten het erf heeft ook missie 3 middenstrepen. Op de enkelstrooks rotonde blijven de middenstrepen op de aansluitende wegen. De extra hulpdienstenstraten gebruiken dezelfde witte markeringen.

De snelweg heeft een onderbroken rijstrookscheiding met een patroon van 9 meter streep en 3 meter tussenruimte. De afzonderlijke toerit en afrit houden zijlijnen en de bestaande brede invoeg-/uitvoegmarkering. De middenberm blijft de rijrichtingen scheiden.

## Snelweg

Missie 9 en het snelwegdeel van missie 10 gebruiken dezelfde Nederlandse stijl van bewegwijzering: blauwe portaalborden met witte bestemmingen en richtingpijlen, een rood A12-routenummer en afritnummer. De pijlen worden getekend als vormen, zodat ze niet afhankelijk zijn van lettertekens in een geïnstalleerd lettertype. Het betreft een oefenroute met oefenbestemmingen, geen reconstructie van de werkelijke A12.

De eerste afrit wordt aangekondigd op 300, 200 en 100 meter voor het begin van de uitvoegstrook, met een richtingsbord bij de strook zelf. Doorgaand verkeer volgt Centrum; de afrit verwijst naar Eindpunt of, in de tankroute, Tankstation. Na de tankstop staan ook portaalborden richting Parkeerplaats. De portaalsteunen staan buiten het asfalt en de vrije hoogte onder de borden is minimaal 5,2 meter.

Groene hectometerbordjes met rood routenummer, Re/Li en kilometerwaarde staan om de 100 meter langs beide rijrichtingen. Ze staan buiten de rijbanen; de tankroute krijgt bordjes over het langere snelwegdeel.

De borden veranderen geen snelheidslimieten of route-opdrachten. De bestaande snelheidsborden, tankvoorwaarden en eindstop blijven behouden.

## Controle

De drie modelcontroles toetsen aankondigingsafstand, bestemmingen, hectometerafstand en het vrijhouden van rijbanen voor steunen en bordjes. De browserinspectie controleert witte midden- en zijstrepen in alle tien missies en geen middenstreep in het woonerf, plus de portaalborden en hectometerbordjes. Onderstaand beeld gebruikt een ingestelde inspectiepositie en is geen gereden rit.

![Portaalborden en witte markeringen op de oefensnelweg](qa/wegmarkering-borden/snelweg-portaal-afrit-300m.png)


De native toeritproef rijdt via echte toetsen vanaf de normale start naar de vooraankondiging en slaagt in 1,7 minuut. Het voertuig wordt tijdens deze proef niet verplaatst via testcode. De automatische testbestuurder gebruikt een lage snelheid en werkt de toetsen per browserframe bij. De volledige suite van 470 modeltests, lint en productiebuild slagen eveneens.

![Portaal zichtbaar na rijden met echte browsertoetsen](qa/wegmarkering-borden/native-snelweg-markeringen-portaal.png)

[Metingen van de native toeritrit](qa/wegmarkering-borden/native-metingen.json).
