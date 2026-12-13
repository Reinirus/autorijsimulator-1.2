import {finishBayPosition} from '../missions/finish-bay';
import type {WorldState,Actor} from '../core/state';
import type {MissionRoute,RoutePoint} from '../missions/route';
import {lengths,line,poseAt,projection,type Point} from '../missions/advanced-course';
import {roadSpeedLimit} from '../missions/urban';
import {overlapBodies} from '../traffic/geometry';
export type EmergencyKind='politie'|'ambulance'|'brandweer';
export type EmergencyUnit=Actor&{service:EmergencyKind;lights:boolean;siren:boolean};
export type ResponseEvent={kind:EmergencyKind;approach:'achter'|'tegenligger';trigger:number;stage:'wacht'|'nadert'|'passeert'|'klaar';s:number;offset:number;yielded:boolean;contact:boolean};
export type ResponseState={phase:'basis'|'verlenging'|'boete'|'klaar';controlDwell:number;requiredEncounters:number;baseInstructions:string[];basePath:Point[];path:Point[];route:MissionRoute;start:{x:number;z:number;heading:number};events:ResponseEvent[];units:EmergencyUnit[];notice:string;overspeedSeconds:number;measuredKmh:number;measuredLimit:number;ticket:'geen'|'volgen'|'betalen'|'betaald';fire?:{x:number;z:number;heading:number;arrivedAt:number|null;outAt:number|null};};
export const RESPONSE_LENGTH=400;
export function responseState(base:MissionRoute):ResponseState{
 const p=base.points.at(-1)!,prev=base.points.at(-2)!,h=p.heading??Math.atan2(p.x-prev.x,-(p.z-prev.z)),start={x:p.x,z:p.z,heading:h},at=(distance:number)=>({x:p.x+distance*Math.sin(h),z:p.z-distance*Math.cos(h)}),path=line(at(-60),at(RESPONSE_LENGTH+100),4);
 const points:RoutePoint[]=[40,80,120,160,200,260,320,400].map(d=>({...at(d),heading:h,radius:d===400?1:3,stop:d===400,instruction:d===400?'Parkeer in het gele eindvak na de hulpdienstsituaties en stop.':'Verlengde rit: volg de weg en blijf letten op hulpdiensten.'}));
 const first:EmergencyKind=base.id===3?'brandweer':base.id===9?'politie':base.id%3===1?'politie':base.id%3===2?'ambulance':'brandweer';
 const events:ResponseEvent[]=[{kind:first,approach:base.id===3||base.id%2?'achter':'tegenligger',trigger:55,stage:'wacht',s:0,offset:0,yielded:false,contact:false}];
 if(base.id===9||base.id===10)events.push({kind:'ambulance',approach:'achter',trigger:240,stage:'wacht',s:0,offset:0,yielded:false,contact:false});
 return {phase:'basis',controlDwell:0,requiredEncounters:base.encounters.length,baseInstructions:base.points.map(p=>p.instruction),basePath:[{x:1.55,z:23},...base.points].filter((p,i,a)=>!i||p.x!==a[i-1].x||p.z!==a[i-1].z).map(({x,z})=>({x,z})),start,path,route:{id:base.id,points,encounters:base.encounters},events,units:[],notice:'Verlengde rit gekozen. Voltooi eerst de bestaande oefening; daarna volgen 400 meter en hulpdiensten.',overspeedSeconds:0,measuredKmh:0,measuredLimit:0,ticket:'geen',...(base.id===3?{fire:{x:at(215).x+10*Math.cos(h),z:at(215).z+10*Math.sin(h),heading:Math.PI/2-h,arrivedAt:null,outAt:null}}:{})};
}
function record(s:WorldState,code:string,message:string,facts:string[]=[]){const m=s.mission!;if(m.events.some(e=>e.code==='HULP:'+code))return;m.events.push({time:s.clock,scenarioId:m.id===9?'snelweg':'wegrijden',encounterId:'hulpdiensten',code:'HULP:'+code,category:'waarneming',message,facts,ruleIds:[],alternative:'Maak rustig en veilig ruimte. Blijf op verhard terrein en let op ander verkeer. Dit is oefenfeedback.'});}
export function enterResponseExtension(s:WorldState):void{const r=s.response!;s.mission!.completed=false;s.mission!.index=0;s.mission!.dwell=0;s.mission!.finishClock=null;s.scenario=undefined;s.actors=[];s.cruise=undefined;s.input={throttle:false,brake:false,left:false,right:false};if(r.ticket==='volgen'){r.phase='boete';r.ticket='betalen';s.running=false;r.units.forEach(u=>{u.siren=false;u.speed=0;});r.notice='Politiecontrole: je staat op de controleplaats. Bekijk de gemeten snelheid en betaal de fictieve oefenboete om door te gaan.';record(s,'CONTROLE','Politiecontrole op de parkeerplaats.',[`gemeten ${r.measuredKmh.toFixed(1)} km/u`,`limiet ${r.measuredLimit} km/u`]);}else{r.phase='verlenging';s.running=true;r.notice='Bestaande oefening voltooid. Volg nu de verlengde route. Let op sirenes; kies D als je nog in R staat.';record(s,'START','Verlengde rit met hulpdiensten gestart.');}}
export function payPracticeTicket(s:WorldState):boolean{const r=s.response;if(!r||r.phase!=='boete'||r.ticket!=='betalen'||Math.abs(s.vehicle.speed)>.01)return false;r.ticket='betaald';r.phase='verlenging';r.units=[];r.notice='Fictieve oefenboete afgehandeld. Klik Start missie en vervolg de rit. Er is niets echt betaald.';record(s,'BETAALD','Fictieve oefenboete van € 75 afgehandeld; geen echte betaling.',[`gemeten ${r.measuredKmh.toFixed(1)} km/u`,`limiet ${r.measuredLimit} km/u`]);return true;}
export function updateResponse(before:WorldState,s:WorldState,dt:number):WorldState{
 const r=s.response;if(!r||r.phase==='klaar')return s;r.units=[];
 if(r.phase==='basis'){
  const highway=s.mission!.id===9&&s.course?.limit===60;if(!highway&&r.ticket==='geen')r.overspeedSeconds=0;
  if(highway&&r.ticket==='geen'){const kmh=Math.abs(s.vehicle.speed)*3.6;r.overspeedSeconds=kmh>roadSpeedLimit(s)+1?r.overspeedSeconds+dt:0;if(r.overspeedSeconds>=2){r.ticket='volgen';r.measuredKmh=kmh;r.measuredLimit=roadSpeedLimit(s);record(s,'SNELHEID','Politie heeft een snelheidsovertreding in de oefening gemeten.',[`snelheid ${kmh.toFixed(1)} km/u`,`limiet ${r.measuredLimit} km/u`]);}}
  if(r.ticket==='volgen'){r.notice='Politie volgt met een stopteken. Blijf rustig, volg de afrit naar de aangegeven parkeer-/controleplaats en stop daar. Stop niet op de snelwegrijbaan.';const v=s.vehicle,p=poseAt(r.basePath,Math.max(0,projection(r.basePath,v).s-Math.max(12,Math.abs(v.speed)*2.5)));r.units=[{id:'politie-controle',kind:'auto',service:'politie',x:p.x,z:p.z,heading:p.heading,speed:v.speed,lights:true,siren:true}];}
  if(r.ticket==='volgen'){const dx=s.vehicle.x-r.start.x,dz=s.vehicle.z-r.start.z,side=dx*Math.cos(r.start.heading)+dz*Math.sin(r.start.heading),along=dx*Math.sin(r.start.heading)-dz*Math.cos(r.start.heading),safe=Math.abs(side)<3&&Math.abs(along)<3.2&&Math.cos(s.vehicle.heading-r.start.heading)>.94&&Math.abs(s.vehicle.speed)<.08&&s.mission!.encounterIndex>=r.requiredEncounters&&s.mission!.index>=r.baseInstructions.length-3;r.controlDwell=safe?r.controlDwell+dt:0;if(r.controlDwell>.8)enterResponseExtension(s);}
  return s;
 }
 if(r.phase==='boete'){r.units=[{id:'politie-controle',kind:'auto',service:'politie',x:s.vehicle.x-8*Math.sin(s.vehicle.heading),z:s.vehicle.z+8*Math.cos(s.vehicle.heading),heading:s.vehicle.heading,speed:0,lights:true,siren:false}];return s;}
 if(r.phase!=='verlenging')return s;
 const v=s.vehicle,near=projection(r.path,v),progress=near.s-60,here=poseAt(r.path,near.s),side=(v.x-here.x)*Math.cos(here.heading)+(v.z-here.z)*Math.sin(here.heading),space=side>.35&&side<1.3&&Math.abs(v.speed)<3;
 r.notice='Volg de verlengde route en houd de weg vrij voor hulpdiensten.';
 for(const [i,e]of r.events.entries()){
  if(e.stage==='wacht'&&progress>=e.trigger){e.stage='nadert';e.s=near.s+(e.approach==='achter'?-30:75);e.offset=e.approach==='achter'?0:-2.7;record(s,'NADEREN-'+i,`${e.kind} nadert ${e.approach==='achter'?'van achteren':'als tegenligger'} met blauw licht en sirene.`);}
  if(e.stage==='wacht')continue;if(e.stage==='klaar'){if(r.fire&&e.kind==='brandweer'&&r.fire.arrivedAt!==null){const p=poseAt(r.path,275);r.units.push({id:'hulpdienst-'+i,kind:'auto',service:'brandweer',x:p.x+3.8*Math.cos(p.heading),z:p.z+3.8*Math.sin(p.heading),heading:p.heading,speed:0,lights:true,siren:false});}else{e.s+=(e.approach==='achter'?Math.max(9,Math.abs(v.speed)+2):-9)*dt;if(e.s>0&&e.s<lengths(r.path).at(-1)!&&Math.abs(e.s-near.s)<120){const p=poseAt(r.path,e.s);r.units.push({id:'hulpdienst-'+i,kind:'auto',service:e.kind,x:p.x+e.offset*Math.cos(p.heading),z:p.z+e.offset*Math.sin(p.heading),heading:p.heading+(e.approach==='tegenligger'?Math.PI:0),speed:9,lights:true,siren:true});}}continue;}
  if(space&&!e.yielded){e.yielded=true;record(s,'RUIMTE-'+i,'Veilig rechts ruimte maken voor '+e.kind+' geregistreerd.');}
  if(e.approach==='achter'){
   if(e.yielded)e.stage='passeert';const target=e.stage==='passeert'?-2.7:0;e.offset+=Math.max(-1*dt,Math.min(dt,target-e.offset));const speed=e.stage==='passeert'?7:Math.max(0,Math.min(7,(near.s-e.s-14)*.6));e.s+=speed*dt;
   r.notice=e.stage==='nadert'?`${e.kind.toUpperCase()} achter je: verminder snelheid en maak veilig rechts ruimte binnen de rijbaan. Rijd niet het fietspad of gras op.`:`${e.kind.toUpperCase()} passeert links. Houd rustig rechts en blijf ruimte geven.`;
  }else{e.s-=7*dt;r.notice=`${e.kind.toUpperCase()} met sirene tegemoet: verminder snelheid en houd veilig rechts.`;}
  const fire=e.kind==='brandweer'?r.fire:undefined;if(fire&&e.s>=275){e.s=275;e.offset+=Math.min(dt,Math.max(0,3.8-e.offset));if(fire.arrivedAt===null){fire.arrivedAt=s.clock;record(s,'BRANDWEER','Brandweer bij het brandende huis aangekomen.');}if(s.clock-fire.arrivedAt>15&&fire.outAt===null){fire.outAt=s.clock;record(s,'GEBLUST','Brand onder controle; wacht buiten de werkruimte en rijd rustig verder.');}if(fire.outAt!==null){e.stage='klaar';r.notice='Brandweer heeft de brand onder controle. Houd de toegang vrij en vervolg de route.';}}
  const p=poseAt(r.path,e.s),heading=p.heading+(e.approach==='tegenligger'?Math.PI:0),unit:EmergencyUnit={id:'hulpdienst-'+i,kind:'auto',service:e.kind,x:p.x+e.offset*Math.cos(p.heading),z:p.z+e.offset*Math.sin(p.heading),heading,speed:fire&&fire.arrivedAt!==null?0:7,lights:true,siren:!(fire&&fire.arrivedAt!==null)};r.units.push(unit);
  if(overlapBodies(v,unit)){if(!e.contact){record(s,'CONTACT-'+i,'Contact met een hulpdienst; stop veilig. Geen automatische schuldvaststelling.');e.contact=true;}s.vehicle={...before.vehicle,speed:0};s.cruise=undefined;}
  if(!fire&&(e.approach==='achter'?e.s>near.s+25:e.s<near.s-25)){e.stage='klaar';record(s,'VOORBIJ-'+i,e.kind+' is voorbij.',[e.yielded?'ruimte gemaakt':'geen ruimte-maakhandeling gemeten']);}
 }
 if(r.fire?.arrivedAt!==null&&r.fire?.arrivedAt!==undefined&&r.fire.outAt===null)r.notice='Woningbrand: brandweer werkt bij het huis. Houd afstand en blokkeer de toegang niet.';
 return s;
}
export function advanceResponseTrip(before:WorldState,s:WorldState,dt:number):WorldState{
 const r=s.response!,m=s.mission!,v=s.vehicle;if(s.course){s.course.limit=30;s.course.stopReason='Verlengde hulpdienstenrit';s.course.bend=undefined;}m.distance+=Math.hypot(v.x-before.vehicle.x,v.z-before.vehicle.z);m.maxKmh=Math.max(m.maxKmh,Math.abs(v.speed)*3.6);if(s.input.brake&&Math.abs(before.vehicle.speed)>.1)m.braked=true;
 const goal=r.route.points[m.index],near=projection(r.path,v),gs=projection(r.path,goal).s,inside=Math.abs((v.x-goal.x)*Math.cos(r.start.heading)+(v.z-goal.z)*Math.sin(r.start.heading))<2.8;
 const at=inside&&(!goal.stop||Math.cos(v.heading-r.start.heading)>.97)&&(((m.id===9||m.id===10)&&goal.stop?finishBayPosition(v,goal).inside:Math.hypot(v.x-goal.x,v.z-goal.z)<goal.radius)||!goal.stop&&near.s>gs);m.dwell=at&&Math.abs(v.speed)<.08?m.dwell+dt:0;
 if(at&&(!goal.stop||m.dwell>.8&&r.events.every(e=>e.stage==='klaar'))){if(m.index<r.route.points.length-1){m.index++;m.dwell=0;}else{m.completed=true;m.finishClock=s.clock;r.phase='klaar';r.notice='Verlengde rit afgerond. Bekijk de hulpdienstobservaties in je rapport.';s.running=false;s.vehicle={...v,speed:0};s.cruise=undefined;}}
 if(goal.stop&&m.dwell>.8&&!r.events.every(e=>e.stage==='klaar'))r.notice='Eindvak bereikt, maar een hulpdienstsituatie is nog niet afgerond. Maak veilig rechts ruimte voor de wachtende hulpdienst.';
 if(Math.abs((v.x-r.start.x)*Math.cos(r.start.heading)+(v.z-r.start.z)*Math.sin(r.start.heading))>6||near.s>lengths(r.path).at(-1)!-5){s.vehicle={...before.vehicle,speed:0};s.cruise=undefined;r.notice='Je bent aan de rand van de verlengde route. Rijd voorzichtig terug of kies Opnieuw.';}
 return updateResponse(before,s,dt);
}
