/** Extra straight practice sections in mission 10; the short mission 9 stays intact. */
const STRETCHES=[[-190,-245,800],[-305,-355,800],[-415,-480,800]] as const;
export const HIGHWAY_EXTRA=2400;
export function highwayZ(z:number,extended=false):number {
 if(!extended)return z;
 let extra=0;for(const [start,end,length] of STRETCHES)extra+=Math.max(0,Math.min(1,(start-z)/(start-end)))*length;
 return z-extra;
}
