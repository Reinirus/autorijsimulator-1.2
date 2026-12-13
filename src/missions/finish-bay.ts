import type {VehicleState} from '../core/state';
export const FINISH_BAY={width:3.6,length:9,halfCarWidth:.95,halfCarLength:2};
export function finishBayPosition(v:VehicleState,goal:{x:number;z:number;heading?:number}){
 const h=goal.heading??0,dx=v.x-goal.x,dz=v.z-goal.z,side=dx*Math.cos(h)+dz*Math.sin(h),along=dx*Math.sin(h)-dz*Math.cos(h),angle=v.heading-h,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
 // Use the visible player's body envelope, not a circle around a hidden waypoint.
 const inside=Math.abs(side)+FINISH_BAY.halfCarWidth*c+FINISH_BAY.halfCarLength*s<=FINISH_BAY.width/2+.001&&Math.abs(along)+FINISH_BAY.halfCarLength*c+FINISH_BAY.halfCarWidth*s<=FINISH_BAY.length/2+.001;
 return {inside,aligned:Math.cos(angle)>Math.cos(.35),side,along};
}
