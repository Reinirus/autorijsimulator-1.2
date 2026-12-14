import {highwayZ} from '../missions/highway-layout';
import {SERVICE_TRIP} from '../missions/service-trip';
export type Gantry={z:number;distance:number;exit:string;destination:string;rightPost:number};
export function highwaySignagePlan(service=false,city=false){
 const portals:Gantry[]=[300,200,100,0].map(distance=>({z:highwayZ(-480,city)+distance,distance,exit:'1',destination:city?'Centrum':service?'Tankstation':'Eindpunt',rightPost:5.4}));
 if(service)for(const z of [-790,-890]){const crossing=SERVICE_TRIP.path.slice(1).flatMap((b,i)=>{const a=SERVICE_TRIP.path[i];return (z-a.z)*(z-b.z)<=0&&Math.abs(b.z-a.z)>.001?[a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z)]:[];});portals.push({z,distance:Math.max(0,890+z),exit:'P',destination:'Parkeerplaats',rightPost:Math.max(5.4,...crossing.map(x=>x+3))});}
 const markers=[];for(let z=-70;z>=(service?-1070:highwayZ(-670,city));z-=100){const km=10+(-z-70)/1000;markers.push({x:-11.65,z,km,direction:'Re' as const,heading:0},{x:-22.1,z,km,direction:'Li' as const,heading:Math.PI});}return {portals,markers,road:'A12'};
}
