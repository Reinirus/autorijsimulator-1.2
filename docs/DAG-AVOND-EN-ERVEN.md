# Erven, weides en dag/avond

Onder het rijbeeld staat **Omgeving: Dag / Donkere avond**. De keuze geldt voor alle tien missies en de snelwegvariant met tankstop. Missiewisselen en Opnieuw behouden de keuze. Een nieuwe pagina begint bij dag.

**L** schakelt dimlicht aan of uit; dezelfde bediening staat als knop onder het rijbeeld. De lichtstatus blijft ook in het rijbeeld zichtbaar. In de avond is de omgeving donker en verlichten twee koplampen het wegdek vóór de auto. De lampen draaien met de auto mee. Remmen, richtingaanwijzers G/H/N, achteruitrijden en cruisecontrol blijven afzonderlijk bedienbaar. In invulvelden en dialoogvensters schakelt L de lampen niet. De spiegels en zijvensters gebruiken dezelfde omgeving en verlichting.

Overdag zijn er wolken en een zon. De avond heeft donkerdere wolken en maanlicht. Dit is een oefenweergave, geen fotometrisch gevalideerde koplamp- of zichtafstandsimulatie.

Huizen staan vrij, met meer ruimte ertussen. Er staan geen erfhekken rond de huizen. In de open tussenruimtes zijn gesloten vierkante dierenweitjes geplaatst, met koeien, paarden, geiten en lama’s. Wegen en huisingangen blijven vrij. Op de bestaande stoepen in woonwijken loopt een hond die op het trottoir blijft. Tuinen, vijvers, bruggetjes, bloemen en bankjes blijven aanwezig. Dezelfde heksegmenten worden voor het beeld en de botsingscontrole gebruikt.

Verificatie: gerichte modelcontroles voor voordeurpaden en gesloten weides in alle tien missies, bewegingsgrenzen van dieren, vrije rijroutes en koplampstand/richting. De browserproef `day-evening.spec.ts` schakelt alle tien missies tussen dag en avond, bedient L en controleert behoud na reset, met beelden van alle avondmissies.

## Actuele snelheidsmelding

De rode melding ‘Te hard’ is gekoppeld aan de actuele snelheid en de aangegeven limiet. Zodra je weer binnen de limiet rijdt, verdwijnt die melding. Een eerdere overschrijding blijft met de gemeten snelheid en het tijdstip in het ritrapport staan. Ook na een wisseling van limiet gebruikt de actuele melding het huidige maximum.

## Beelden uit de productiepagina

![Overdag: open huisingangen en zon](beelden-dag-avond/huizen-open-toegang-dag.png)

![Avond met dimlicht](beelden-dag-avond/avond-dimlicht-missie-3.png)

![Avond zonder dimlicht](beelden-dag-avond/avond-zonder-licht.png)
