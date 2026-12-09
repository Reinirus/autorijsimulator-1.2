import type {Actor,VehicleState} from '../core/state';
/** Conservative teaching window, not a statutory distance or a gaze assessment. */
export function laneChangeConflict(vehicle:VehicleState,actors:Actor[],heading:number,target:{x:number;z:number}):boolean{
 return actors.some(a=>{const along=(a.x-vehicle.x)*Math.sin(heading)-(a.z-vehicle.z)*Math.cos(heading),side=(a.x-target.x)*Math.cos(heading)+(a.z-target.z)*Math.sin(heading),closing=along<0?Math.max(0,a.speed-Math.abs(vehicle.speed)):Math.max(0,Math.abs(vehicle.speed)-a.speed),direction=Math.atan2(Math.sin(a.heading-heading),Math.cos(a.heading-heading));return Math.abs(direction)<.6&&Math.abs(side)<1.8&&Math.abs(along)<4+1.5*(along<0?a.speed:Math.abs(vehicle.speed))+closing*2;});
}
