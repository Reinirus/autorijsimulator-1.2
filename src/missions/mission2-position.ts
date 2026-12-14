import {START_BAY} from './start-bay';
import type {WorldState} from '../core/state';
// Physical asphalt in the basic world: two 8-m roads and the two mission-2 parking areas.
const surfaces=[[-4,4,-75,45],[-35,35,-4,4],[START_BAY.minX,START_BAY.maxX,START_BAY.minZ,START_BAY.maxZ],[19,31,3.6,6.8]];
export function mission2RoadPosition(s:WorldState){
 const v=s.vehicle,c=Math.cos(v.heading),h=Math.sin(v.heading),points:{x:number;z:number}[]=[];
 for(let i=0;i<=16;i++){const t=i/16;for(const [x,z] of [[-.8+1.6*t,-1.58],[-.8+1.6*t,1.58],[-.8,-1.58+3.16*t],[.8,-1.58+3.16*t]])points.push({x:v.x+x*c+z*h,z:v.z+x*h-z*c});}
 // Small paint/physics tolerance; a real excursion onto grass still produces feedback.
 const onRoad=points.every(p=>surfaces.some(([minX,maxX,minZ,maxZ])=>p.x>=minX-.15&&p.x<=maxX+.15&&p.z>=minZ-.15&&p.z<=maxZ+.15));
 const wrongLane=onRoad&&(v.z>8&&v.x<3.6&&points.some(p=>p.x<-.15)||v.x>8&&points.some(p=>p.z<-.15));
 return {onRoad,wrongLane,side:!onRoad?'rechts':wrongLane?'links':'uit'} as const;
}
