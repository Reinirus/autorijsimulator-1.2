import {cityOnRoad} from './city-course';
import type {WorldState} from '../core/state';
import {JOURNEYS,type JourneyPart} from './journey-course';
import {COURSES,courseOnRoad,lengths,poseAt,projection,trip,type Point} from './advanced-course';
const ringPaths=Array.from({length:4},(_,i)=>trip({x:0,z:-35},i*Math.PI/2,1).path);
const ringStrips=ringPaths.map(path=>{const ls=lengths(path),edge=path.map((p,i)=>{const h=poseAt(path,ls[i]).heading;return [-4.95,1.85].map(off=>({x:p.x+off*Math.cos(h),z:p.z+off*Math.sin(h)}));});return edge.slice(1).flatMap((b,i)=>[[edge[i][0],edge[i][1],b[0]],[edge[i][1],b[1],b[0]]]);}).flat();
function contains(part:JourneyPart,p:Point):boolean{const dx=p.x-part.origin.x,dz=p.z-part.origin.z,q={x:1.55+dx*Math.cos(part.heading)+dz*Math.sin(part.heading),z:23-dx*Math.sin(part.heading)+dz*Math.cos(part.heading)};
 if(part.kind==='stad')return cityOnRoad(q);
 if(part.kind==='woonwijk')return Math.abs(q.x)<=3.6&&q.z>=-147&&q.z<=40||[0,-60,-115].some(z=>Math.abs(q.z-z)<=3.6&&q.x>=-60&&q.x<=80);
 if(part.kind==='buitenweg')return courseOnRoad(COURSES[8],q);
 if(part.kind==='rotonde'){const radius=Math.hypot(q.x,q.z+35);if(radius<10.3)return false;return radius<=17.7||ringStrips.some(t=>{const sides=t.map((a,i)=>{const b=t[(i+1)%3];return (b.x-a.x)*(q.z-a.z)-(b.z-a.z)*(q.x-a.x);});return sides.every(n=>n>=-.00001)||sides.every(n=>n<=.00001);});}return false;
}
export function onCombinationRoad(s:WorldState):boolean{if(s.mission?.id!==10)return false;const c=JOURNEYS[10],near=projection(c.path,s.vehicle),part=c.parts.find(p=>near.s<=p.end)!;return contains(part,s.vehicle);}
export function advanceCombinationProgress(s:WorldState):void{if(s.mission?.id!==10)return;const m=s.mission,c=JOURNEYS[10],v=s.vehicle,near=projection(c.path,v),part=c.parts.find(p=>near.s<=p.end)!,h=poseAt(c.path,near.s).heading;if(part.kind==='snelweg'||near.distance>3||Math.cos(v.heading-h)<.8)return;
 if(![-.8,.8].every(x=>[-1.58,1.58].every(z=>contains(part,{x:v.x+x*Math.cos(v.heading)+z*Math.sin(v.heading),z:v.z+x*Math.sin(v.heading)-z*Math.cos(v.heading)}))))return;
 const ls=lengths(c.path);while(m.index<c.path.length-1&&!c.path[m.index].stop&&ls[m.index]<near.s){m.index++;m.dwell=0;}
}
