# Missie 2: ruimte op kruispunt, rijbaan en parkeervak

De vorige controle waarschuwde op meer dan 1,25 meter afstand tot een polyline door de oefenpunten. Die lijn is smaller dan het asfalt en houdt geen rekening met de volle ruimte op een kruispunt of naast een parkeervak. Bovendien kon een eerdere melding nog acht seconden blijven staan nadat de positie was hersteld.

## Aanpassing

Voor missie 2 wordt de volledige voertuigomtrek bemonsterd tegen de zichtbare asfaltvlakken: twee wegen van acht meter breed, het startvak en het parkeerterrein. Het kruispunt mag binnen het asfalt worden benut bij de bocht. Buiten het kruispunt blijft de tegenstrook bewaakt. Er is een kleine tolerantie van 15 cm voor wegmarkering en numerieke grensgevallen. Een echte uitstap op gras of trottoir blijft een afwijking; de controle gebruikt de blauwe routehulp niet meer als grens.

Een oude lijnmelding wordt niet langer als actueel getoond zodra de positie is hersteld. De gebeurtenis blijft wel in het rapport. Andere meldingen (snelheid, aanrijding, voorrang) behouden hun bestaande werking. Missie 1, de knipperlichtlampjes, de routepunten en alle parkeerbedieningen blijven behouden.

De nieuwe branch is `codex/missie2-ruimte-in-bocht-20261214`, vanaf `71a7814`. Niet gepusht of gemerged.

## Gerichte regressiecontroles

- Startvak, wegrijden, diagonale bocht op het kruispunt, uitrijden en beide parkeervakken: geen lijnmelding bij geldige posities.
- Positie x=12, z=3, auto naar rechts gericht: meer dan 1,25 meter van de oude routehulp, maar met de hele auto op de eigen rijbaan; geen waarschuwing.
- Gras/trottoir naast de bocht en naast de weg blijven ongeldig.
- De tegenstrook voor en na de kruising blijft ongeldig.
- De actuele waarschuwing verdwijnt na herstel, terwijl de historische rapportregel blijft bestaan.

De gerichte modeltests gebruiken vastgelegde posities om grensgevallen te reproduceren. De volledige browsertest gebruikt echte toetsenbordevenementen en leest telemetrie; hij schrijft geen voertuigpositie of klok. Een geslaagde rit bewijst niet dat de automatische stuurder foutloos rijdt.

De browsercontrole draait op Chromium 156 onder Debian Linux. Windows en Edge zijn hiervoor niet lokaal opnieuw getest. De volledige modelrun slaagt: **487 tests in 51 bestanden**. Build en ESLint slagen. De volledige browserrit overdag slaagt in 1,0 minuut: wegrijden, rechts afslaan, vooruit het voorvak in, achteruit parkeren, afronden, rapport bewaren, JSON-export en opnieuw starten. Geen JavaScript-paginafouten. Het beeld bij opdracht 4/7 is visueel gecontroleerd en toont geen lijnwaarschuwing op de rijbaan. Er is voor deze wijziging geen volledige avondrit gereden.

Bewijs: [rijbaancontroles](qa/missie2-ruimte/rijbaancontroles.log), [modeltests](qa/missie2-ruimte/modeltests.log), [browserrit](qa/missie2-ruimte/browserrit.log), [build](qa/missie2-ruimte/build.log), [lint](qa/missie2-ruimte/lint.log).

[Na de bocht, opdracht 4/7](qa/missie2-ruimte/missie2-bocht.png) · [Afgerond na parkeren](qa/missie2-ruimte/missie2-afgerond.png).
