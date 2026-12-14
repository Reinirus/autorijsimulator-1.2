import type {WorldState,VehicleState} from '../core/state';
import {ROUTES} from './route';
import {onStreet} from './roads';
export function advanceResidentialProgress(s:WorldState):void{
 const m=s.mission;if(m?.id!==3||Math.cos(s.vehicle.heading)<.8)return;const v=s.vehicle,r=ROUTES[3];
 if(![-.8,.8].every(x=>[-1.58,1.58].every(z=>onStreet(r,v.x+x*Math.cos(v.heading)+z*Math.sin(v.heading),v.z-x*Math.sin(v.heading)+z*Math.cos(v.heading)))))return;
 while(m.index<r.points.length-1&&!r.points[m.index].stop&&v.z<r.points[m.index].z-.5){m.index++;m.dwell=0;}
}
export function residentialBoundary(s:WorldState,v:VehicleState):{vehicle:VehicleState;hit:boolean}{
 if(s.mission?.id!==3)return {vehicle:v,hit:false};const end=ROUTES[3].points.at(-1)!;
 const hit=v.z<end.z-12||v.z>35||Math.abs(v.x)>24;return {vehicle:hit?{...s.vehicle,speed:0}:v,hit};
}
