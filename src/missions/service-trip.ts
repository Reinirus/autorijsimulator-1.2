import {bezier,line,lengths,projection,routePoints,poseAt} from './advanced-course';
import {JOURNEYS,type Journey} from './journey-course';
import type {WorldState} from '../core/state';

const base=JOURNEYS[9],pumpIndex=base.path.length-1;
const tail=[...line({x:20,z:-685},{x:20,z:-720},8),...bezier({x:20,z:-720},{x:20,z:-750},{x:-2.05,z:-755},{x:-2.05,z:-790},24).slice(1),...bezier({x:-2.05,z:-790},{x:-2.05,z:-815},{x:-5.65,z:-825},{x:-5.65,z:-850},20).slice(1),...line({x:-5.65,z:-850},{x:-5.65,z:-890},8).slice(1),...bezier({x:-5.65,z:-890},{x:-5.65,z:-910},{x:-2.05,z:-920},{x:-2.05,z:-940},18).slice(1),...bezier({x:-2.05,z:-940},{x:-2.05,z:-975},{x:20,z:-975},{x:20,z:-1010},24).slice(1),...line({x:20,z:-1010},{x:20,z:-1030},6).slice(1)];
const path=routePoints([...base.path,...tail.slice(1)],'Volg de snelwegroute met tankstop.'),ls=lengths(path),at=(x:number,z:number)=>projection(path,{x,z}).s;
path.forEach((p,i)=>{p.radius=1.8;p.instruction=i<pumpIndex?'Neem Afrit 1 naar het tankstation. Zoek ruimte en geef richting aan.':i<pumpIndex+8?'Volg na het tanken de borden Terug naar snelweg.':p.z> -850?'Versnel op de toerit, zoek ruimte en voeg links in.':p.z> -940?'Houd rechts en neem de afrit Parkeerplaats.':'Rijd de parkeerplaats op en stop in het gele eindvak.';if(i<pumpIndex-35){p.instruction=base.path[i].instruction;p.navigation=base.path[i].navigation;}});
Object.assign(path[pumpIndex],{stop:true,radius:1.2,heading:0,instruction:'Stop recht in het gele vak naast pomp 1. Klik daarna Tanken.'});
Object.assign(path.at(-1)!,{stop:true,radius:1,heading:0,instruction:'Parkeer in het gele eindvak en rem tot stilstand.'});
export const SERVICE_TRIP:Journey={...base,path,parts:[{...base.parts[0],end:ls.at(-1)!}],npcs:[...base.npcs,...[-5.65,-9.25].map((x,i)=>({id:'m9-return-auto-'+i,kind:'auto' as const,path:line({x,z:-700},{x,z:-5000},80),speed:i?14:11,trigger:ls[pumpIndex]+10,onlyDruk:i===1}))],gates:[...base.gates,{id:'m9-tankstop',s:ls[pumpIndex],kind:'tanken' as const},{id:'m9-opnieuw-invoegen',s:at(-3.8,-817),kind:'links' as const},{id:'m9-parkeerplaats-afrit',s:at(-2.05,-935),kind:'rechtswissel' as const}].sort((a,b)=>a.s-b.s)};
export const SERVICE={pumpIndex,pump:path[pumpIndex],pumpS:ls[pumpIndex],returnS:at(12,-750),parkingS:at(17,-995),fillSeconds:8};
export const journeyFor=(s:WorldState)=>s.course?.serviceRoute?SERVICE_TRIP:JOURNEYS[s.mission!.id as 9|10];
const corners=(s:WorldState)=>[-.8,.8].flatMap(x=>[-1.58,1.58].map(z=>({x:s.vehicle.x+x*Math.cos(s.vehicle.heading)+z*Math.sin(s.vehicle.heading),z:s.vehicle.z+x*Math.sin(s.vehicle.heading)-z*Math.cos(s.vehicle.heading)})));
export function serviceOnRoad(p:{x:number;z:number}):boolean {return p.x>=-11.05&&p.x<=-3.85&&p.z>=-1080&&p.z<=23||p.x>=12&&p.x<=38&&p.z>=-717&&p.z<=-657||p.x>=12&&p.x<=40&&p.z>=-1048&&p.z<=-1012||projection(path,p).distance<=1.8;}
export function advanceServiceProgress(s:WorldState):void {
 const m=s.mission!;if(path[m.index].stop)return;const nextStop=path.findIndex((p,i)=>i>=m.index&&p.stop),near=projection(path,s.vehicle,Math.max(0,m.index-1),Math.min(m.index+5,nextStop)),h=poseAt(path,near.s).heading,aligned=Math.abs(Math.atan2(Math.sin(s.vehicle.heading-h),Math.cos(s.vehicle.heading-h)))<.6;
 if(near.s>ls[m.index]&&near.distance<2.5&&aligned&&corners(s).every(serviceOnRoad)){m.index++;m.dwell=0;}
}
export function canRefuel(s:WorldState):boolean {const v=s.vehicle;return Boolean(s.running&&s.course?.serviceRoute&&s.course.fuel?.phase==='approach'&&s.mission?.index===pumpIndex&&Math.hypot(v.x-SERVICE.pump.x,v.z-SERVICE.pump.z)<1.2&&Math.abs(v.speed)<.01&&Math.abs(Math.atan2(Math.sin(v.heading),Math.cos(v.heading)))<.35&&corners(s).every(p=>p.x>=18&&p.x<=22&&p.z>=-688&&p.z<=-682));}
