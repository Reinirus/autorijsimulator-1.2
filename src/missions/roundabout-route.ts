import type {WorldState} from '../core/state';
import {COURSES,courseOnRoad,projection,poseAt} from './advanced-course';
export function onRoundaboutRoad(s:WorldState):boolean {return s.mission?.id===7&&courseOnRoad(COURSES[7],s.vehicle);}
// Recover nearby missed navigation points on the ring, without skipping a stop
// or jumping to the other roundabout or the finish. Traffic gates are still evaluated.
export function advanceRoundaboutProgress(s:WorldState):void {
 const m=s.mission!,c=COURSES[7],goal=c.path[m.index];if(goal.stop)return;
 const ring=c.rings.find(r=>Math.abs(Math.hypot(s.vehicle.x-r.x,s.vehicle.z-r.z)-14)<3.7||Math.abs(Math.hypot(goal.x-r.x,goal.z-r.z)-14)<.1);if(!ring)return;
 const near=projection(c.path,s.vehicle,Math.max(0,m.index-3),Math.min(c.path.length-1,m.index+12)),heading=poseAt(c.path,near.s).heading;
 if(near.distance>=3.2||Math.cos(s.vehicle.heading-heading)<.8)return;
 const v=s.vehicle;if(![-.8,.8].every(x=>[-1.58,1.58].every(z=>courseOnRoad(c,{x:v.x+x*Math.cos(v.heading)+z*Math.sin(v.heading),z:v.z+x*Math.sin(v.heading)-z*Math.cos(v.heading)}))))return;
 while(m.index<c.path.length-1&&!c.path[m.index].stop&&c.lengths[m.index]<near.s){m.index++;m.dwell=0;}
}
