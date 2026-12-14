import {mission2RoadPosition} from './mission2-position';
import {onCombinationRoad} from './combination-road';
import {roadSpeedLimit} from './urban';
import {onRuralRoad} from './rural-route';
import {onRoundaboutRoad} from './roundabout-route';
import {onJourneyRoad} from './highway-road';
import type {WorldState} from '../core/state';
import type {MissionRoute} from './route';
import type {TrafficEvidence} from '../scenarios/model';
import {overlapBodies} from '../traffic/geometry';
export type DriveMonitor={contacts:string[];over:boolean;sequence:number;lane:'links'|'rechts'|'uit';lastLaneAt:number};
export function routePosition(s:WorldState,r:MissionRoute){const path=[r.id===2?{x:5.2,z:20}:{x:1.55,z:23},...r.points],index=s.mission?.index??0;let distance=Infinity,offset=0;
 for(let i=Math.max(0,index-3);i<Math.min(path.length-1,index+4);i++){const a=path[i],b=path[i+1],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;if(l<1e-8)continue;const t=Math.max(0,Math.min(1,((s.vehicle.x-a.x)*dx+(s.vehicle.z-a.z)*dz)/l)),x=s.vehicle.x-a.x-t*dx,z=s.vehicle.z-a.z-t*dz,d=Math.hypot(x,z);if(d<distance){distance=d;offset=(x*(-dz)+z*dx)/Math.sqrt(l)*(r.points[Math.min(i,r.points.length-1)].reverse?-1:1);}}
 return {distance,offset};
}
export function monitorDriving(before:WorldState,s:WorldState,r:MissionRoute){const m=s.mission!,old=before.mission!.monitor,monitor:DriveMonitor=old?{...old,contacts:[...old.contacts]}:{contacts:[],over:false,sequence:0,lane:'uit',lastLaneAt:-10};m.monitor=monitor;
 const emit=(code:string,category:TrafficEvidence['category'],message:string,advice:string,rules:string[]=[])=>m.events.push({time:s.clock,scenarioId:m.id===7?'rotonde':m.id===8?'buitenweg':m.id===9?'snelweg':m.id===10?'combinatie':'wegrijden',encounterId:m.encounterId||'route',code:'DRIVE:'+code,category,message,alternative:advice,ruleIds:rules,facts:[`positie x=${s.vehicle.x.toFixed(2)}, z=${s.vehicle.z.toFixed(2)} m`,`snelheid ${(Math.abs(s.vehicle.speed)*3.6).toFixed(1)} km/u`]});
 for(const a of s.actors)if(overlapBodies(s.vehicle,a)){const id=a.id??a.kind;if(!monitor.contacts.includes(id)){monitor.contacts.push(id);if(!m.events.some(e=>/CONTACT/.test(e.code)&&s.clock-e.time<.1))emit('CONTACT:'+id,'advies','Aanrijding: contact met '+(a.kind==='tram'?'een tram':a.kind==='bus'?'een bus':a.kind==='vrachtwagen'?'een vrachtwagen':a.kind==='auto'?'een auto':a.kind==='fietser'?'een fietser':a.kind==='brommer'?'een brommer':'een voetganger')+'.','Stop veilig en begin opnieuw. De simulator stelt geen juridische schuld vast.');}s.vehicle={...s.vehicle,speed:0};}
 const {distance,offset}=routePosition(s,r),halfWidth=.8*Math.abs(Math.cos(s.vehicle.heading))+1.58*Math.abs(Math.sin(s.vehicle.heading)),side=m.id===2?mission2RoadPosition(s).side:m.id===1?(s.vehicle.x+halfWidth>4?'rechts':s.vehicle.x-halfWidth<0?'links':'uit'):(offset>1.25?'rechts':offset< -1.25?'links':'uit');
 if(m.id===2?side==='uit':Math.abs(offset)<.65)monitor.lane='uit';
 if(!onCombinationRoad(s)&&!onRuralRoad(s)&&!onRoundaboutRoad(s)&&!onJourneyRoad(s)&&side!=='uit'&&side!==monitor.lane&&Math.abs(s.vehicle.speed)>.2&&s.clock-monitor.lastLaneAt>3){emit('LANE:'+monitor.sequence++,'advies',m.id===2?(side==='rechts'?'Je auto komt buiten de rijbaan of het parkeervak.':'Je auto komt over de middenstreep op de tegenstrook.'):m.id===1?(side==='rechts'?'Je auto komt over de rechter witte wegrand.':'Je auto komt over de middenstreep.'):'Je wijkt te ver naar '+side+' af van de oefenlijn.',m.id===2?'Verminder snelheid en stuur rustig terug binnen de witte wegmarkeringen. De blauwe streepjes zijn alleen routehulp.':'Verminder snelheid en stuur rustig terug. De oefenlijn is geen wettelijke rijstrookgrens.');monitor.lane=side;monitor.lastLaneAt=s.clock;}
 const limit=roadSpeedLimit(s),over=Math.abs(s.vehicle.speed)*3.6>limit+.05;
 if(over&&!monitor.over&&(distance<3.2||onJourneyRoad(s)||onRuralRoad(s))&&!m.events.slice(before.mission!.events.length).some(e=>e.code.includes('SPEED')))emit('SPEED:'+monitor.sequence++,'regel','Te hard: hier geldt maximaal '+limit+' km/u.','Laat gas los en rem rustig. Pas verder aan zicht en verkeer aan.',['SPEED']);monitor.over=over;
}
export function important(e:TrafficEvidence){return /CONTACT/.test(e.code)||e.category==='regel'||e.category==='advies'&&!/BEGIN|COMPLETE|END|LIGHT_|YELLOW_MODEL/.test(e.code);}
function isRedViolation(e:TrafficEvidence){return e.category==='regel'&&e.ruleIds.includes('RED')&&e.facts.some(f=>f==='licht rood'||f.startsWith('licht rood;'));}
export function shortFeedback(e:TrafficEvidence,limit?:number){if(limit!==undefined&&e.ruleIds.includes('SPEED'))return 'Te hard: hier geldt maximaal '+limit+' km/u.';if(/CONTACT/.test(e.code))return 'Aanrijding: je auto raakte een verkeersdeelnemer. Stop veilig.';if(isRedViolation(e))return 'Rood licht: je reed door waar je moest stoppen. Stop veilig.';if(e.code.includes('GIVE_WAY'))return e.ruleIds.includes('RED')?'Je reed door waar je voor het verkeerslicht moest stoppen.':'Je reed door terwijl je voorrang moest geven.';return e.message;}

export function liveFeedback(events:TrafficEvidence[],clock:number,current?:{speedKmh:number;limit:number;laneActive?:boolean}):TrafficEvidence[]{
 const recent=[...events].reverse().filter(e=>important(e)&&(!e.code.includes('LANE')||current?.laneActive!==false)&&(e.ruleIds.includes('SPEED')&&current?current.speedKmh>current.limit+.05:clock-e.time<8)),contact=recent.find(e=>e.code.includes('CONTACT')),red=recent.find(isRedViolation),priority=recent.find(e=>e.category==='regel'&&e.code.includes('GIVE_WAY')),rule=recent.find(e=>e.category==='regel');
 const selected=[...new Set([contact,red,priority,rule].filter((e):e is TrafficEvidence=>Boolean(e)))];
 return selected.length?selected:recent.slice(0,1);
}
