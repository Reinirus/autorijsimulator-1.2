import {initialState,type WorldState,type VehicleState} from '../core/state';
import {overlapBodies} from '../traffic/geometry';
export type ParkingKind='parallel'|'bay';
export type ParkingState={kind:ParkingKind;completed:boolean;reverseDistance:number;dwell:number;contacts:number;contactLatched?:boolean;message:string};
export function parkingDefinition(kind:ParkingKind){return kind==='parallel'?{title:'Achteruit fileparkeren tussen twee auto’s',start:{x:1.55,z:-1,heading:0},target:{x:5.6,z:9,heading:0},bounds:{minX:4.1,maxX:7.1,minZ:5,maxZ:13},cars:[{x:5.6,z:2,heading:0},{x:5.6,z:16,heading:0}]}:{title:'Achteruit parkeren in een parkeervak',start:{x:-1.5,z:-8,heading:0},target:{x:9.5,z:0,heading:-Math.PI/2},bounds:{minX:7,maxX:12,minZ:-1.7,maxZ:1.7},cars:[{x:9.5,z:-4,heading:-Math.PI/2},{x:9.5,z:4,heading:-Math.PI/2}]};}
export function parkingState(kind:ParkingKind):WorldState {const d=parkingDefinition(kind),s=initialState();return {...s,light:'groen',actors:d.cars.map((p,i)=>({...p,kind:'auto' as const,id:'parking-car-'+i,speed:0,mode:'wachten' as const})),vehicle:{...s.vehicle,...d.start},gear:'D',parking:{kind,completed:false,reverseDistance:0,dwell:0,contacts:0,message:'Kies R bij stilstand en rijd rustig achteruit het groene vak in. Je mag vooruit corrigeren.'}};}
export function parkingInside(v:VehicleState,kind:ParkingKind){const b=parkingDefinition(kind).bounds;return [-.8,.8].every(x=>[-1.58,1.58].every(z=>{const p={x:v.x+x*Math.cos(v.heading)+z*Math.sin(v.heading),z:v.z-x*Math.sin(v.heading)+z*Math.cos(v.heading)};return p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ;}));}
export function advanceParking(before:WorldState,next:WorldState,dt:number):WorldState {
 const p={...before.parking!};next={...next,parking:p};if(p.completed)return {...next,running:false,vehicle:{...next.vehicle,speed:0}};
 const hit=next.actors.some(a=>overlapBodies(next.vehicle,a));if(hit){if(!p.contactLatched)p.contacts++;p.contactLatched=true;p.message='Je raakte een geparkeerde auto. Rijd voorzichtig vrij en probeer opnieuw.';return {...next,vehicle:{...before.vehicle,speed:0},cruise:undefined};}
 p.contactLatched=false;
 if(next.vehicle.x< -8||next.vehicle.x>14||next.vehicle.z< -24||next.vehicle.z>35){p.message='Je bent buiten het oefenterrein. Klik Opnieuw.';return {...next,vehicle:{...before.vehicle,speed:0},cruise:undefined};}
 if(next.vehicle.speed<-.01)p.reverseDistance+=Math.hypot(next.vehicle.x-before.vehicle.x,next.vehicle.z-before.vehicle.z);
 const d=parkingDefinition(p.kind),aligned=Math.abs(Math.atan2(Math.sin(next.vehicle.heading-d.target.heading),Math.cos(next.vehicle.heading-d.target.heading)))<.17,inside=parkingInside(next.vehicle,p.kind);
 p.dwell=inside&&aligned&&Math.abs(next.vehicle.speed)<.05&&p.reverseDistance>=2?p.dwell+dt:0;
 if(p.dwell>=.8){p.completed=true;p.message='Parkeren afgerond. Je staat stil en recht binnen het vak.';return {...next,running:false,vehicle:{...next.vehicle,speed:0},cruise:undefined};}
 p.message=inside?(aligned?'Rem tot stilstand en houd de auto even stil.':'Zet de auto recht in het vak.'):next.gear==='R'?'Rijd stapvoets achteruit het groene vak in. Corrigeer gerust vooruit.':'Maak ruimte en kies R bij stilstand. Parkeer achteruit in het groene vak.';
 return next;
}
