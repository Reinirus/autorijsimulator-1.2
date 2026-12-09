# Herstel en realisme — 9 december 2026

**DEMO — NIET CBR-GECERTIFICEERD.** Dit is een oefenomgeving, geen volledige verkeersopleiding of juridisch beoordelingsinstrument.

## Uitgangspunt en behoud

Afzonderlijke branch `codex/herstel-realisme-20261209`, vanaf `b6495f23fb4e96eb4e6cee409b5f0dbea127cfd6` (`codex/m5c-thuispreview`), de nieuwste ontwikkelcommit bij aanvang. Deze bevat de broncode van `milestone-5c-rapportage` plus de bestaande thuistestvoorziening. Main blijft ongemoeid. Geen publicatie of merge.

Alle tien missies, de drie echte spiegels, drie schermmodi, theorie, bewegende gevaarherkenning, leerlingendashboard en versie-1-oefenbestanden blijven aanwezig. De vragenbanken zijn niet vervangen of uitgebreid; deze sprint gaat over rijden en de rijomgeving.

## Hersteld en veranderd

- **Missie 2:** de D/R-keuzelijst hield na bediening toetsenbordfocus vast. Na een geslaagde keuze wordt die focus vrijgegeven. Handmatig R blijft werken met W/omhoog als gas. Omlaag/Z remt eerst en kiest daarna achteruit; S/spatie blijft uitsluitend remmen. Tegengestelde rijtoetsen samen geven remmen. Achteruit blijft begrensd tot 3 m/s. De volledige voertuigcontour moet nog steeds in het vak staan, na minstens twee meter achteruitrijden en stilstaan.
- **Parkeerbeelden:** de oefenmarkeringen draaien mee met de weg. De zichtbare personenauto heeft nu dezelfde afmetingen als de bestaande botsingscontour. Nieuw trottoir heeft onderbrekingen bij de beide parkeervakken en het kruispunt.
- **Missie 7 en combinatierit:** haaientanden staan per toerit in de eigen rijstrook vóór de ring. B6 staat ernaast. Het meetpunt voor voorrang ligt op dezelfde plaats; ook NPC-meetpunten zijn verplaatst. De ring houdt voorrang door B6 en haaientanden; een rotondebord alleen geeft geen voorrang.
- **Besturing:** stuurhoek bouwt rustiger op en keert geleidelijk terug. Bij hogere snelheid begrenst een fietsmodel de stuurhoek met een comfortabele modelwaarde voor zijdelingse versnelling. Bij parkeren blijft de volle uitslag beschikbaar. Dit simuleert geen echte bandengrip of ESP.
- **Snelweg:** een wisselvenster houdt rekening met de werkelijke afstand tot de eigen auto en het snelheidsverschil. De oude zeer ruime blokkade voor verre achteropkomers is vervangen. Dit is een oefenmodel, geen wettelijke afstandsnorm. Verkeer op de doelstrook moet worden voorgelaten.
- **Verkeersfeedback:** contact met auto's, fietsers, brommers en voetgangers geeft direct een zichtbare melding en stopt de gemodelleerde snelheid. Gemeten snelheidsoverschrijding, bestaande roodlicht-/zebra-/voorrangdetectie en modeladviezen worden tijdens de rit getoond. Een rood kruis markeert recente meldingen; tekst benoemt de oorzaak. Na stoppen of afronden volgt een overzicht met verbeteradvies. Afwijken van de oefenlijn is advies, geen bewezen wettelijke overtreding. Er wordt geen kijkgedrag beoordeeld of juridische schuld vastgesteld.
- **Omgeving:** eigen baksteen-, dakpan-, asfalt-, groen- en bestratingstexturen; huizen met kozijnen, ramen, deuren, goten, schoorstenen en schuine daken; samengestelde boomkronen; personenauto's met afgeronde carrosserie, schuine ruiten, spiegels, velgen, verlichting en Nederlandse kentekenplaten; fietsframes met draaiende wielen, lopende voetgangers en een brommer met helm. Huizen en bomen gebruiken instancing; statische voertuigonderdelen worden per materiaal samengevoegd. Geen netwerkverzoeken voor modellen of texturen tijdens het rijden.
- **Wegen:** middenstrepen lopen niet meer door het basiskruispunt. Het snelwegdek en de geleiderail zijn begrensd tot het bedoelde wegdeel, zodat ze niet door eerdere delen van de combinatierit lopen. De aanloop van de invoegstrook ondersteunt het volledige startvoertuig.

## Zelf proberen

Gebruik de bestaande besloten Codespaces-werkwijze op de herstelbranch; deze sprint publiceert geen nieuwe testlink. Kies missie 2, start, kies R en geef W gas. Probeer daarna Z en omhoog. S/spatie is de veilige rem zonder automatisch achteruit te kiezen.

In missie 7: nader rustig, stop vóór de haaientanden als verkeer op de ring nadert, rijd tegen de klok in en geef rechts richting voor de afslag. Probeer opzettelijk een fout en lees de melding; druk Stop om het overzicht te bekijken. Gebruik uitsluitend fictieve gegevens.

## Grenzen

Dit blijft een gestileerde, gedetailleerdere 3D-omgeving; geen fotografische kopie van een Nederlandse stad. Geen volledige botsingsdynamica, schadeberekening, bandensimulatie of alomvattende juridische verkeersbeoordeling. De simulator kent alleen de ingebouwde verkeersmomenten en meetpunten. Niet iedere denkbare overtreding wordt waargenomen. Een docent blijft nodig bij bespreking van situaties.

Prestaties op een echte schoollaptop en drie fysieke monitoren moeten op die apparatuur worden beoordeeld. Een headless browser op Linux kan die apparatuur niet certificeren. De drie spiegels blijven echte gerenderde achteraanzichten.

## Validatie

De definitieve commandouitslagen en schermafbeeldingen worden na afronding van de controles aan dit verslag toegevoegd. Een test geldt alleen als geslaagd na een daadwerkelijke groene uitvoering; een gestart of afgebroken proces telt niet mee.
