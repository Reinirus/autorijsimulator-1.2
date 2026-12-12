import type {WorldState} from '../core/state';
import {COURSES,courseOnRoad,projection,poseAt} from './advanced-course';
export function onRuralRoad(s:WorldState):boolean {return s.mission?.id===8&&courseOnRoad(COURSES[8],s.vehicle);}
// A nearby point passed on the actual carriageway is navigation progress.
// Keep recovery local: a shortcut across grass must not complete the route.
export function advanceRuralProgress(s:WorldState):void {
 const m=s.mission!,c=COURSES[8];if(c.path[m.index].stop)return;
 const near=projection(c.path,s.vehicle,Math.max(0,m.index-3),Math.min(c.path.length-1,m.index+12)),heading=poseAt(c.path,near.s).heading,v=s.vehicle;
 if(near.distance>5.5||Math.cos(v.heading-heading)<.8)return;
 if(![-.8,.8].every(x=>[-1.58,1.58].every(z=>courseOnRoad(c,{x:v.x+x*Math.cos(v.heading)+z*Math.sin(v.heading),z:v.z+x*Math.sin(v.heading)-z*Math.cos(v.heading)}))))return;
 while(m.index<c.path.length-1&&!c.path[m.index].stop&&c.lengths[m.index]<near.s){m.index++;m.dwell=0;}
}
export function ruralBendAdvice(s:WorldState):{speedKmh:number;cruiseKmh:number;distance:number}|undefined {
 if(s.mission?.id!==8)return;
 const c=COURSES[8],at=projection(c.path,s.vehicle).s;let speedKmh=60,cruiseKmh=60,distance=0;
 for(let ahead=0;ahead<=54;ahead+=3){const a=poseAt(c.path,Math.max(0,at+ahead-3)).heading,b=poseAt(c.path,at+ahead+3).heading,k=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))/6;if(k<.0001)continue;
  // Comfortable lateral acceleration, separate from the signed speed limit.
  const safe=Math.max(15,Math.min(60,Math.floor(Math.sqrt(2/k)*3.6/5)*5));
  if(safe<speedKmh){speedKmh=safe;distance=ahead;}
  cruiseKmh=Math.min(cruiseKmh,Math.sqrt((safe/3.6)**2+4*Math.max(0,ahead-8))*3.6);
 }
 return speedKmh<60?{speedKmh,cruiseKmh,distance}:undefined;
}
