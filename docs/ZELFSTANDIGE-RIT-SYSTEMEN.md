# Zelfstandige oefenrit: positie, limiet en actief verkeer

De vorige wijziging liet de langzame voorligger doorrijden. Er was daarnaast een ander probleem: toekomstige verkeersdeelnemers stonden al zichtbaar en fysiek in de wereld, voordat hun verkeersmoment actief werd. Bij een achtergebleven rotondepunt bleef ook de interne routepositie achter. Daardoor kon een tegenligger op zijn toekomstige beginpositie bij de toerit blijven staan en kon de snelweg ten onrechte als 30-km/u-deel worden behandeld.

## Gedrag na de reparatie

- Missie 10 bepaalt het wegdeel en de limiet aan de hand van de werkelijke voertuigpositie over de gehele route. Woonwijk en rotonde blijven 30; buitenweg en snelweg zijn 60 tot het bestaande 30-bord bij het eindpunt. Waarschuwingen en cruisecontrol gebruiken dezelfde actuele limiet.
- Gemiste navigatiepunten worden op de echte woonwijk-, rotonde-, buitenweg- en snelweggeometrie ingehaald. Bij de niet-snelwegdelen moeten de autohoeken op de rijbaan staan. De snelweg kan een achtergebleven routepunt herstellen zonder eerst een actuele interne snelwegpositie te eisen.
- Toekomstige auto's en fietsers verschijnen pas als hun verkeersmoment geactiveerd wordt. Ze staan daarvoor niet geparkeerd op de toekomstige route en tellen niet mee als botsingsobstakel of invoegconflict. Activering is eenmalig. De bestaande voorligger blijft doorrijden over de toerit en snelweg.
- Het rapport gebruikt voor een nog niet geactiveerd verkeersmoment het geplande voertuigtype. Zo blijft de buitenwegfietser als fietser opgenomen.

De bestaande verplichte verkeersmomenten, daadwerkelijke snelheidscontrole, afstandsregeling, verkeerslichten, eindstop en tankvoorwaarden blijven gelden.

## Gerichte controle

De modelcontroles reproduceren een oude rotondepositie met de auto daadwerkelijk op de toerit: de teller wordt hersteld, de limiet wordt 60, 45 km/u veroorzaakt geen snelheidsovertreding en cruisecontrol kan op 50. Andere controles toetsen de limiet van elk wegdeel, het behoud van 30 bij het eindpunt, eenmalig activeren en bewegen van de tegenligger, buitenwegvoortgang en geen herstel via gras. De volledige fysieke modelritten van Snelweg en Zelfstandige oefenrit, rustig en druk, slagen met alle ontmoetingen en zonder contact. Ook de fysieke tankritten slagen.

Er is een afzonderlijke native browserproef toegevoegd die missie 10 vanaf de start met echte toetsen doorrijdt, de actuele limiet vergelijkt met de fysieke positie, sneller dan 30 op het snelwegdeel rijdt, alle ontmoetingen afrondt en het eindrapport opslaat. Deze lange proef heeft een eigen CI-matrixgeval, zodat hij niet dubbel in de korte selectie draait.


De volledige native Chromium-rit slaagt in 7,3 minuten. Deze start bij de normale missieknop en bedient gas, rem, stuur en richtingaanwijzers via echte browsertoetsen, zonder voertuigpositie of klok te schrijven. Alle verkeersmomenten en de eindstop zijn bereikt; er zijn geen limietafwijkingen gevonden in de fysieke positievergelijking, er is op het snelwegdeel daadwerkelijk boven 30 gereden en het opgeslagen rapport bevat geen contact- of snelheidsovertreding.

[Metingen van de native rit](qa/zelfstandige-systemen/metingen.json).

![Zelfstandige oefenrit volledig afgerond via echte browserbediening](qa/zelfstandige-systemen/zelfstandige-rit-volledig-afgerond.png)

De uiteindelijke suite van 467 modeltests, lint en productiebuild slagen. Ook gras en het verhoogde binnenste van de rotonde tellen niet mee als rijbaan voor routeherstel.
