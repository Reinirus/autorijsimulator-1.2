import {highwayZ} from './highway-layout';
import type {WorldState} from '../core/state';
import {journeyFor,serviceOnRoad} from './service-trip';
import {projection,lengths,poseAt,type Point} from './advanced-course';
import {highwayPath} from './journey-course';
const roadPlans=[false,true].map(extended=>{const hw=highwayPath(extended),z=(v:number)=>highwayZ(v,extended);return {end:z(-685),mainEnd:z(-560),ramps:[hw.filter(p=>p.z>=z(-130)),hw.filter(p=>p.z<=z(-540)),[{x:-2.05,z:z(-85)},{x:-2.05,z:z(-170)}],[{x:-2.05,z:z(-480)},{x:-2.05,z:z(-570)}],[{x:20,z:z(-675)},{x:20,z:z(-693)}]]};});
function localPoint(s:WorldState,p:Point){const part=journeyFor(s).parts.find(p=>p.kind==='snelweg')!;const dx=p.x-part.origin.x,dz=p.z-part.origin.z;return {x:1.55+Math.cos(part.heading)*dx+Math.sin(part.heading)*dz,z:23-Math.sin(part.heading)*dx+Math.cos(part.heading)*dz};}
function onHighwayPoint(s:WorldState,p:Point):boolean{const q=localPoint(s,p),plan=roadPlans[s.mission?.id===10?1:0];return q.x>=-11.05&&q.x<=-3.85&&q.z<=23&&q.z>=plan.end||plan.ramps.some(path=>projection(path,q).distance<=1.8);}
// Use the physical carriageway, including both lanes, rather than a navigation line.
export function onJourneyRoad(s:WorldState):boolean {
 if(s.course?.serviceRoute)return serviceOnRoad(s.vehicle);
 if(s.mission?.id!==9&&s.mission?.id!==10)return false;
 const c=journeyFor(s),part=c.parts.find(p=>p.kind==='snelweg');
 if(!part)return false;
 return onHighwayPoint(s,s.vehicle);
}
export function advanceHighwayProgress(s:WorldState):void {
 if(s.course?.serviceRoute||!onJourneyRoad(s))return;
 const m=s.mission!,c=journeyFor(s),near=projection(c.path,s.vehicle),ls=lengths(c.path),part=c.parts.find(p=>p.kind==='snelweg')!;
 if(near.s<part.start)return;
 const q=localPoint(s,s.vehicle),onMain=q.x>=-10.2&&q.x<=-4.65&&q.z>=roadPlans[s.mission?.id===10?1:0].mainEnd,heading=onMain?part.heading:poseAt(c.path,near.s).heading;
 // A missed curve sample may be recovered on the ramp, never by cutting over grass.
 const v=s.vehicle,inside=onMain||near.distance<1.8&&[-.8,.8].every(x=>[-1.58,1.58].every(z=>onHighwayPoint(s,{x:v.x+x*Math.cos(v.heading)+z*Math.sin(v.heading),z:v.z+x*Math.sin(v.heading)-z*Math.cos(v.heading)})));
 const aligned=inside&&Math.cos(s.vehicle.heading-heading)>.8;
 if(aligned)while(m.index<c.path.length-1&&!c.path[m.index].stop&&ls[m.index]<near.s)m.index++;
}
