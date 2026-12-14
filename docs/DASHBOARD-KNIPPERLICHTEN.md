# Dashboardknipperlichten

Ontwikkelbranch: `codex/dashboard-knipperlichten-20261214`, gemaakt vanaf `e380207e847a22f685a1997850e589c4299ee866`.

## Werking

Alle tien missies gebruiken hetzelfde dashboard. Links en rechts staat een SVG-pijl. Uit is grijs (`#788899`); een gekozen richting knippert groen (`#48f58a`) met een cyclus van 0,8 seconde, half groen en half grijs. De lampjes lezen rechtstreeks `simulator.state.indicator`. Ze hebben geen eigen richtingstand. De toegankelijke naam vermeldt links/rechts en aan/uit.

De dashboardstrook staat direct onder het wegcanvas, buiten het zicht op de weg en spiegels. Start brengt het rijbeeld na de schermupdate in beeld en houdt rekening met de hoogte van de vaste versiebalk, ook op kleine schermen. De bestaande meters en bedieningen behouden hun IDs en werking. De bestaande toetsen G/H/N, alternatieven Q/C/X en knoppen blijven werken. Stoppen en hervatten bewaart de gekozen richting. Opnieuw zet beide lampjes uit, overeenkomstig de nieuwe simulatiestand.

## Uitgevoerde controles

Modeltests: **470 geslaagd in 49 bestanden**. Build en ESLint geslaagd. Alle tien missies zijn geslaagd voor de hierboven beschreven dashboardbediening. De drie schermformaten en de bestaande richtingtoetsentest zijn eveneens geslaagd. Dit zijn 14 unieke browsergevallen, verdeeld over de eerste run en de gerichte hercontrole; er was geen volledig groene eerste run. De tests bedienen de echte browser met toetsen en knoppen; ze schrijven geen voertuigpositie of simulatieklok.

De nieuwe browsertest controleert per missie:

- Beide lampjes aanvankelijk grijs en zonder animatie.
- Links kiezen met G, daadwerkelijk vooruitrijden met W en afremmen met S.
- Groen en grijs daadwerkelijk waarnemen in de berekende CSS-kleur tijdens dezelfde actieve richtingstand; het andere lampje blijft uit.
- Rechts met H, uitschakelen met N, en de bestaande drie richtingknoppen.
- Stoppen en hervatten met rechts geselecteerd.
- Opnieuw starten vanuit zowel links als rechts: beide lampjes uit, ook na Start.
- Plaatsing onder het wegcanvas, vrij van spiegels en vaste versiebalk, en geen JavaScript-paginafouten.

Aanvullende weergavetests gebruiken 1366×900, 800×600 en 390×740 pixels. De bestaande richtingtoetsentest controleert ook alternatieve toetsen, hoofdletters, Ctrl+C en het theoriedialoogvenster.

De browsercontrole draait lokaal op Chromium 156.0.8078.79 onder Debian Linux met softwarematige WebGL. Windows, Edge, fysieke dashboards en het volledig uitrijden van alle routes zijn voor deze dashboardwijziging niet lokaal getest. De nieuwe afzonderlijke CI-job is voorbereid, maar niet op GitHub uitgevoerd: deze branch is niet gepusht, gemerged of gepubliceerd.

## Testverloop

De eerste run had tien geslaagde en drie mislukte gevallen. Eén meting in missie 9 zag alleen de groene knipperfase: losse browseraanroepen kunnen bij softwarematige WebGL steeds dezelfde fase treffen. De test leest beide kleuren nu binnen de browser via opeenvolgende animatieframes, zonder de animatie te veranderen. Twee schermtests vonden echte overlap door de vaste versiebalk bij 800×600 en 390×740. De aangepaste plaatsing bij Start reserveert daarvoor ruimte. Zie [eerste run](qa/dashboard-knipperlichten/eerste-browserrun.log).

De gerichte hercontrole slaagde voor **5 van 5 gevallen**: missie 9, alle drie schermformaten en de bestaande richtingtoetsentest. Voor de overige negen missies slaagden de controles in de eerste run. Na de eerste run wijzigde alleen het in beeld schuiven bij Start in de productcode; de richtinglampjes zelf wijzigden niet. De overige negen missies zijn na die gedeelde scrollaanpassing niet opnieuw gereden. Zie [hercontrole](qa/dashboard-knipperlichten/hercontrole.log), [modeltests](qa/dashboard-knipperlichten/modeltests.log), [build](qa/dashboard-knipperlichten/build.log) en [lint](qa/dashboard-knipperlichten/lint.log).

## Beelden

- [Desktop 1366×900](qa/dashboard-knipperlichten/dashboard-1366.png)
- [Klein scherm 800×600](qa/dashboard-knipperlichten/dashboard-800.png)
- [Mobiel 390×740](qa/dashboard-knipperlichten/dashboard-390.png)

Stilstaande beelden kunnen de grijze fase van een actief lampje tonen. Het knipperen zelf is getest door beide werkelijke CSS-kleuren te meten; een stilstaand beeld bewijst dat niet.
