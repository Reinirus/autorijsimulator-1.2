# Herkomst van de nieuwe 3D-onderdelen

De onderdelen van deze herstelsprint zijn oorspronkelijke procedurele code binnen dit project en vallen onder de MIT-licentie in [LICENSE](../LICENSE). Er zijn geen foto's, modellen, voertuigmerken, beeldmerken of texturen van externe websites overgenomen.

| Onderdeel | Bronbestand | Werkwijze |
| --- | --- | --- |
| Baksteen, dakpannen, asfalt, gras, bestrating | `src/world/detail.ts` | Deterministisch getekende canvastexturen, 256 × 256 pixels |
| Huizen, daken, ramen, deuren, bomen | `src/world/detail.ts` | Eigen geometrie, gebundeld met instancing |
| Auto | `src/renderer/player-car.ts` | Bestaand eigen model, uitgebreid en geschaald op de botsingscontour |
| Fiets, brommer, voetganger | `src/world/road-users.ts` | Eigen samengestelde geometrie en eenvoudige animatie |
| B6 en haaientanden | `src/world/yield-approach.ts` | Eigen geometrische weergave van Nederlandse verkeerstekens |

Three.js en BufferGeometryUtils worden als bestaande MIT-afhankelijkheid gebruikt. Geen nieuwe externe assetafhankelijkheden of betaalde diensten.
