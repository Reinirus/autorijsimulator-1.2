import {RESIDENTIAL_ERF,roadSpeedLimit} from '../missions/urban';
import type {WorldState} from './state';
export function cruiseTargetKmh(s:WorldState):number {if(s.response?.phase==='verlenging')return Math.min(s.cruise?.targetKmh??30,30);return Math.min(s.cruise?.targetKmh??30,roadSpeedLimit(s),s.course?.bend?.cruiseKmh??Infinity,s.mission?.id===3&&s.vehicle.z<=RESIDENTIAL_ERF.entryZ+12&&s.vehicle.z>RESIDENTIAL_ERF.entryZ?15:Infinity);}
