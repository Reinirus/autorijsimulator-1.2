import type {WorldState} from '../core/state';
import {journeyFor,serviceOnRoad} from './service-trip';
import {projection,lengths} from './advanced-course';
// Use the physical carriageway, including both lanes, rather than a navigation line.
export function onJourneyRoad(s:WorldState):boolean {
 if(s.course?.serviceRoute)return serviceOnRoad(s.vehicle);
 if(s.mission?.id!==9&&s.mission?.id!==10)return false;
 const c=journeyFor(s),part=c.parts.find(p=>p.kind==='snelweg'&&s.course!.routeS>=p.start-5);
 if(!part)return false;
 const dx=s.vehicle.x-part.origin.x,dz=s.vehicle.z-part.origin.z,x=1.55+Math.cos(part.heading)*dx+Math.sin(part.heading)*dz,z=23-Math.sin(part.heading)*dx+Math.cos(part.heading)*dz;
 return x>=-10.2&&x<=-4.65&&z<=23&&z>=-560;
}
export function advanceHighwayProgress(s:WorldState):void {
 if(s.course?.serviceRoute||!onJourneyRoad(s))return;
 const m=s.mission!,c=journeyFor(s),near=projection(c.path,s.vehicle),ls=lengths(c.path),part=c.parts.find(p=>p.kind==='snelweg')!;
 if(near.s<part.start)return;
 const aligned=Math.cos(s.vehicle.heading-part.heading)>.8;
 if(aligned)while(m.index<c.path.length-1&&!c.path[m.index].stop&&ls[m.index]<near.s)m.index++;
}
