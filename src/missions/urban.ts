import type {WorldState} from '../core/state';
export const RESIDENTIAL_ERF={entryZ:-25,exitZ:-115};
export function inResidentialErf(s:WorldState):boolean{return s.mission?.id===3&&s.vehicle.z<=RESIDENTIAL_ERF.entryZ&&s.vehicle.z>RESIDENTIAL_ERF.exitZ;}
export function roadSpeedLimit(s:WorldState):number{return s.course?.limit??(inResidentialErf(s)?15:30);}
