import {ROUTES} from '../missions/route';
import {JOURNEYS} from '../missions/journey-course';
export type Home={x:number;z:number;heading:number};
// Same sites as the procedural residential roads, plus space for the front-door approach.
export function homes(id:number):Home[]{
 const sites:Home[]=[];const add=(x:number,z:number,heading=0)=>sites.push({x,z,heading});
 if(id<3){for(let z=-65;z<50;z+=13)if(Math.abs(z)>=8)for(const x of [-11,11])add(x,z);}
 else if(id<6){for(let z=32;z>ROUTES[id].points.at(-1)!.z-25;z-=12)if(!ROUTES[id].encounters.some(e=>Math.abs(z-e.z)<9))for(const x of [-10,10])add(x,z);}
 else if(id===6){for(let z=32;z>-105;z-=12)if(Math.abs(z)>10&&Math.abs(z+70)>10)for(const x of [-10,10])add(x,z);for(let x=22;x<193;x+=12)for(const z of [-81,-59])add(x,z,Math.PI/2);}
 else if(id>=9)for(const part of JOURNEYS[id as 9|10].parts)if(part.kind==='woonwijk')for(let z=30;z>-145;z-=12)if(![0,-60,-115].some(at=>Math.abs(at-z)<9))for(const x of [-10,10]){const dx=x-1.55,dz=z-23;add(part.origin.x+dx*Math.cos(part.heading)-dz*Math.sin(part.heading),part.origin.z+dx*Math.sin(part.heading)+dz*Math.cos(part.heading),-part.heading);}
 return sites;
}
export function homeLocal(h:Home,p:{x:number;z:number}){const x=p.x-h.x,z=p.z-h.z;return {x:x*Math.cos(h.heading)-z*Math.sin(h.heading),z:x*Math.sin(h.heading)+z*Math.cos(h.heading)};}
export function homeWorld(h:Home,x:number,z:number){return {x:h.x+x*Math.cos(h.heading)+z*Math.sin(h.heading),z:h.z-x*Math.sin(h.heading)+z*Math.cos(h.heading)};}
