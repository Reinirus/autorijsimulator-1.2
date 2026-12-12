import type {WorldState} from './state';
export function cruiseTargetKmh(s:WorldState):number {return Math.min(s.cruise?.targetKmh??30,s.course?.limit??30,s.course?.bend?.cruiseKmh??Infinity);}
