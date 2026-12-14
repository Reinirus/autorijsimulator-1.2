# Missie 2: overgang van startvak naar rijbaan

De vorige correctie gebruikte een startvak dat in de rijbaancontrole eindigde bij z=16. De eerste opdracht stuurt echter van x=5,2/z=20 schuin naar x=1,6/z=9. Tijdens die geleidelijke invoegmanoeuvre kon de voorkant van de auto al voorbij de korte vakgrens komen terwijl de achterkant nog naast de rijbaan stond. Bovendien was op die plek nog een doorgetekend fietspad te zien. Alleen controleren dat de hele missie afgerond kon worden, zoals de vorige browsertest deed, dekte deze foutmelding niet af.

## Herstel

Eén gedeelde definitie beschrijft nu het startvak en de aansluiting: x=3,6–6,8 en z=10–26. Zowel de 3D-weergave in missie 2 en de losse wegrijoefening als de rijbaancontrole gebruiken die definitie. De stoep/rand en fietspadmarkering zijn bij de aansluiting onderbroken. Tuinen en hekken houden deze opening vrij. De straatlantaarn staat buiten het startvak. Bij de aangrenzende huizen past een smaller voorste bloembed, zodat alle voor- en zijtuinen behouden blijven zonder in de uitrit te liggen. De oorspronkelijke startpositie x=5,2/z=20 blijft behouden.

De eerste opdracht zegt expliciet dat je links richting aangeeft en geleidelijk naar de rijbaan links naast het startvak stuurt. De rijbaancontrole verderop, het parkeren, de knipperlichten en de eerdere verbeteringen blijven behouden. Buiten het echte vak of de rijbaan blijft een waarschuwing mogelijk.

## Regressiecontrole

- Eerste meters vooruit én achteruit: geen lijnmelding binnen het startvak.
- Alle tussenposities langs de schuine uitritlijn: voldoende ruimte voor de hele auto.
- Startmanoeuvre met echte fysica en toetseninvoer: eerste routepunt gehaald zonder LANE-gebeurtenis.
- Een positie echt voorbij beide uiteinden van het vak blijft ongeldig.
- De omgeving reserveert ook het verlengde deel voor de uitrit.
- Nieuwe browsercontrole: in de avond met dimlicht, wachten op het achteropkomende verkeer, met W enkele meters vooruit rijden, remmen met S; daarna opnieuw starten en enkele meters achteruit. De test controleert uitdrukkelijk dat de rijbaanmelding en oefenlijnmelding ontbreken in het rapport en rijbeeld. Hij schrijft geen voertuigpositie of klok.
- Bestaande volledige browserrit: invoegen, rechts afslaan, vooruit en achteruit parkeren, afronden, rapport bewaren, JSON-export en herstarten.

De eindcontrole slaagt: **493 modeltests in 52 bestanden**, build en ESLint. De twee browsergevallen (complete missie en gerichte startcontrole) slagen samen in 2,7 minuten. Na verplaatsing van de lantaarn is de gerichte startcontrole opnieuw geslaagd in 1,6 minuut. Beide avondbeelden zijn bekeken: bij de gecontroleerde vooruit- en achteruitpositie is geen onterechte rijbaanmelding zichtbaar. De laatste aanpassing aan het bloembed is met de volledige modelrun gecontroleerd; de browserritten zijn na die tuinaanpassing niet opnieuw gereden. De afmetingen van de uitrit en de rijbaancontrole zijn daarbij gelijk gebleven. Browser: Chromium 156 op Debian Linux; Windows/Edge zijn niet opnieuw lokaal getest. De herstelbranch `codex/missie2-startvak-overgang-20261214` is lokaal, vanaf `de5babb`, en nog niet gepusht of gemerged.

Bewijs: [volledige browserrun](qa/missie2-startvak/volledige-browserrun.log), [gerichte browserrun](qa/missie2-startvak/gerichte-browserrun.log), [modeltests](qa/missie2-startvak/modeltests.log), [startvakcontroles](qa/missie2-startvak/startvakcontroles.log), [build](qa/missie2-startvak/build.log), [lint](qa/missie2-startvak/lint.log).

[Vooruit in het startvak](qa/missie2-startvak/startvak-D.png) · [Achteruit in het startvak](qa/missie2-startvak/startvak-R.png).
