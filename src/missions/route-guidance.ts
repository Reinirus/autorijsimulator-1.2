import {onRuralRoad} from './rural-route';
import {onRoundaboutRoad} from './roundabout-route';
import type {WorldState} from '../core/state';
import {COURSES,projection} from './advanced-course';
import {routePosition} from './driving-feedback';
import {SERVICE,canRefuel,serviceOnRoad} from './service-trip';
import {activeRoute,ROUTES,encounterCount} from './route';
export type RouteGuidance={kind:'route'|'lost'|'finish'|'complete';text:string};
export function routeGuidance(s:WorldState):RouteGuidance|null{
 const m=s.mission;if(!m)return null;
 if(m.completed)return {kind:'complete',text:'✓ Route afgerond. Je bent klaar. Bekijk je rapport en verbeterpunten.'};
 if(s.response&&s.response.phase!=='basis')return {kind:s.response.phase==='boete'?'finish':'route',text:s.response.notice+' '+s.response.route.points[m.index].instruction+' Afstand '+Math.hypot(s.vehicle.x-s.response.route.points[m.index].x,s.vehicle.z-s.response.route.points[m.index].z).toFixed(0)+' m.'};
 if(s.response?.ticket==='volgen')return {kind:'finish',text:s.response.notice+' '+activeRoute(s).points[m.index].instruction+' Afstand '+Math.hypot(s.vehicle.x-activeRoute(s).points[m.index].x,s.vehicle.z-activeRoute(s).points[m.index].z).toFixed(0)+' m.'};
 if(s.response?.phase==='basis'&&m.index===activeRoute(s).points.length-1)return {kind:'finish',text:'Tussenstop: '+activeRoute(s).points[m.index].instruction+' Daarna volgen 400 meter met hulpdiensten.'};
 if(s.course?.serviceRoute){const fuel=s.course.fuel;if(fuel?.phase==='filling')return {kind:'finish',text:`Tanken: ${Math.round(fuel.level)}%. Wacht nog ${Math.ceil(SERVICE.fillSeconds-fuel.seconds)} seconden.`};if(m.index===SERVICE.pumpIndex)return {kind:'finish',text:canRefuel(s)?'Je staat naast pomp 1. Klik onder het rijbeeld op Tanken.':'Tankstation: stop recht in het gele vak naast pomp 1. Druk daarna op Tanken.'};const definition=activeRoute(s),g=definition.points[m.index];if(!serviceOnRoad(s.vehicle)&&routePosition(s,definition).distance>8)return {kind:'lost',text:'Je bent van de tankstationroute af. Stop veilig. Klik Opnieuw om bij de toerit te beginnen.'};return {kind:'route',text:g.instruction+' Afstand '+Math.hypot(s.vehicle.x-g.x,s.vehicle.z-g.z).toFixed(0)+' m.'};}
 if(m.id===8){const c=COURSES[8],end=c.path.at(-1)!,distance=Math.hypot(s.vehicle.x-end.x,s.vehicle.z-end.z),position=projection(c.path,s.vehicle),zone=c.zones[m.encounterIndex];
  if(distance<8){if(m.index<c.path.length-4||m.encounterIndex<c.zones.length)return {kind:'finish',text:'Je bent bij het eindvak, maar een eerder bochtdeel is nog niet geregistreerd. De rit is nog niet afgerond. Kies Opnieuw om de buitenweg vanaf de start te volgen.'};if(distance>=end.radius)return {kind:'finish',text:'Eindvak: rijd rustig tot het midden van het gele vak. Nog '+distance.toFixed(0)+' m.'};if(Math.abs(Math.atan2(Math.sin(s.vehicle.heading-(end.heading??0)),Math.cos(s.vehicle.heading-(end.heading??0))))>=.35)return {kind:'finish',text:'Eindvak: zet de auto recht in het gele vak.'};return {kind:'finish',text:Math.abs(s.vehicle.speed)>=.12?'Eindvak: rem tot 0 km/u en blijf stilstaan.':'Houd de auto even stil. De buitenwegrit wordt afgerond.'};}
  if(!onRuralRoad(s)&&position.distance>5)return {kind:'lost',text:'Je bent naast de buitenweg terechtgekomen. Stop veilig. Volg de rijbaan door de bochten; kies Opnieuw als je de route kwijt bent.'};
  return {kind:'route',text:(zone?'Onderdeel '+(m.encounterIndex+1)+'/4: '+zone.title+'. '+zone.instruction:'Rijd naar het gele eindvak en stop.')+(s.course?.bend?' Bochtadvies '+s.course.bend.speedKmh+' km/u'+(s.course.bend.distance>3?' over '+s.course.bend.distance+' m':'')+' (maximum blijft 60 km/u).':'')+' Volg de rijbaan door de bochten. Nog '+Math.max(0,c.lengths.at(-1)!-position.s).toFixed(0)+' m tot het eindvak.'};
 }
 if(m.id===3){const end=ROUTES[3].points.at(-1)!;if(s.vehicle.z<end.z-2)return {kind:'finish',text:'Je bent het eindvak voorbij. De weg eindigt hier. Rijd voorzichtig achteruit naar het gele eindvak of kies Opnieuw.'};if(Math.abs(s.vehicle.x)>23||s.vehicle.z>33)return {kind:'lost',text:'Hier eindigt de oefenomgeving. Stop veilig en rijd terug naar de woonwijkroute, of kies Opnieuw.'};if(Math.hypot(s.vehicle.x-end.x,s.vehicle.z-end.z)<12){if(m.encounterIndex<encounterCount(3))return {kind:'finish',text:'Je bent bij het eindvak, maar nog niet alle verkeersmomenten zijn afgerond. Kies Opnieuw als je de route kwijt bent.'};return {kind:'finish',text:Math.abs(s.vehicle.speed)>.12?'Eindvak: rem tot 0 km/u in het gele vak.':'Zet de auto recht in het gele eindvak en houd hem even stil.'};}}
 if(m.id!==7){if(m.id>=3&&m.id<=6){const g=ROUTES[m.id].points[m.index],dx=g.x-s.vehicle.x,dz=g.z-s.vehicle.z,ahead=dx*Math.sin(s.vehicle.heading)-dz*Math.cos(s.vehicle.heading);if(ahead< -4)return {kind:'lost',text:'Je bent een routepunt voorbijgereden. Stop veilig. Klik Opnieuw om de route vanaf de start te volgen.'};}return null;}
 const route=ROUTES[7],goal=route.points[m.index],end=route.points.at(-1)!,remaining=COURSES[7].zones[m.encounterIndex];
 const endDistance=Math.hypot(s.vehicle.x-end.x,s.vehicle.z-end.z);
 if(endDistance<6){
  if(m.encounterIndex<encounterCount(7)||m.index<route.points.length-4)return {kind:'finish',text:'Je bent bij het eindvak, maar de route is nog niet klaar. Nog te doen: '+(remaining?.title??'volg de blauwe oefenlijn')+'. Klik Opnieuw als je de route kwijt bent.'};
  if(m.index<route.points.length-1||endDistance>=end.radius)return {kind:'finish',text:'Eindvak: rijd rustig tot het midden van het gele vak.'};
  if(Math.abs(Math.atan2(Math.sin(s.vehicle.heading-(end.heading??0)),Math.cos(s.vehicle.heading-(end.heading??0))))>=.35)return {kind:'finish',text:'Eindvak: zet de auto recht in het gele vak.'};
  return {kind:'finish',text:Math.abs(s.vehicle.speed)>=.12?'Eindvak: rem tot 0 km/u en blijf stilstaan.':'Houd de auto even stil. De oefening wordt afgerond.'};
 }
 const d=Math.hypot(goal.x-s.vehicle.x,goal.z-s.vehicle.z),bearing=Math.atan2(Math.sin(Math.atan2(goal.x-s.vehicle.x,-(goal.z-s.vehicle.z))-s.vehicle.heading),Math.cos(Math.atan2(goal.x-s.vehicle.x,-(goal.z-s.vehicle.z))-s.vehicle.heading)),position=projection(COURSES[7].path,s.vehicle);
 if(!onRoundaboutRoad(s)&&(position.distance>8||(d>6&&Math.abs(bearing)>2.4&&position.distance>3.2)))return {kind:'lost',text:'Route kwijt. Je bent '+position.distance.toFixed(0)+' meter van de oefenroute. Stop veilig. Klik onder het rijbeeld op Opnieuw om bij de start te beginnen.'};
 const direction=Math.abs(bearing)<.5?'recht voor je':Math.abs(bearing)>2.4?'achter je':bearing>0?'rechtsvoor':'linksvoor';
 return {kind:'route',text:(remaining?'Onderdeel '+(m.encounterIndex+1)+'/'+COURSES[7].zones.length+': '+remaining.title+'. '+remaining.instruction:'Rijd naar het gele eindvak en stop.')+' Blauwe oefenlijn: '+direction+'.'};
}
