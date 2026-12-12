import {COURSES,poseAt,projection} from '../missions/advanced-course';
import {ROUTES} from '../missions/route';
import {JOURNEYS} from '../missions/journey-course';
export type Home={x:number;z:number;heading:number};
// Shared house sites: the renderer and landscape use the same detached housing layout.
const detached=(sites:Home[])=>sites.filter((_,i)=>Math.floor(i/2)%2===0);
export function neighborhoodHomes():Home[]{const sites:Home[]=[];for(let z=30;z>-145;z-=12)if(![0,-60,-115].some(at=>Math.abs(at-z)<9))for(const x of [-10,10])sites.push({x,z,heading:0});return detached(sites);}
export function homes(id:number):Home[]{
 const sites:Home[]=[];const add=(x:number,z:number,heading=0)=>sites.push({x,z,heading});
 if(id<3){for(let z=-65;z<50;z+=13)if(Math.abs(z)>=8)for(const x of [-11,11])add(x,z);}
 else if(id===4){for(let z=32;z> -125;z-=12)if(![0,-70,-110].some(at=>Math.abs(z-at)<12))for(const x of [-10,10])add(x,z);for(let x=22;x<193;x+=12)if(![70,140].some(at=>Math.abs(x-at)<12))for(const z of [-121,-99])add(x,z,Math.PI/2);}
 else if(id<6){for(let z=32;z>ROUTES[id].points.at(-1)!.z-25;z-=12)if(!ROUTES[id].encounters.some(e=>Math.abs(z-e.z)<9))for(const x of [-10,10])add(x,z);}
 else if(id===6){for(let z=32;z>-105;z-=12)if(Math.abs(z)>10&&Math.abs(z+70)>10)for(const x of [-10,10])add(x,z);for(let x=22;x<193;x+=12)for(const z of [-81,-59])add(x,z,Math.PI/2);}
 else if(id===7||id===8){const c=COURSES[id],total=c.lengths.at(-1)!;for(let i=0;i<24&&sites.length<4;i++){const at=poseAt(c.path,total*(.08+(i%12)*.075)),side=i%2?1:-1,q={x:at.x+side*24*Math.cos(at.heading),z:at.z+side*24*Math.sin(at.heading)};const clear=id===8?projection(c.road,q).distance>16:!c.rings.some(r=>Math.hypot(q.x-r.x,q.z-r.z)<30||Math.abs(q.x-r.x)<13&&Math.abs(q.z-r.z)<155||Math.abs(q.z-r.z)<13&&Math.abs(q.x-r.x)<80);if(clear&&!sites.some(h=>Math.hypot(h.x-q.x,h.z-q.z)<32))add(q.x,q.z,Math.PI/2-at.heading+(side<0?Math.PI:0));}return sites;}
 else if(id>=9){for(const part of JOURNEYS[id as 9|10].parts)if(part.kind==='woonwijk')for(const p of neighborhoodHomes()){const dx=p.x-1.55,dz=p.z-23;add(part.origin.x+dx*Math.cos(part.heading)-dz*Math.sin(part.heading),part.origin.z+dx*Math.sin(part.heading)+dz*Math.cos(part.heading),-part.heading);}return sites;}
 return detached(sites);
}
export function homeLocal(h:Home,p:{x:number;z:number}){const x=p.x-h.x,z=p.z-h.z;return {x:x*Math.cos(h.heading)-z*Math.sin(h.heading),z:x*Math.sin(h.heading)+z*Math.cos(h.heading)};}
export function homeWorld(h:Home,x:number,z:number){return {x:h.x+x*Math.cos(h.heading)+z*Math.sin(h.heading),z:h.z-x*Math.sin(h.heading)+z*Math.cos(h.heading)};}
export function sidewalkWalk(id:number):{a:{x:number;z:number};b:{x:number;z:number};y:number}|null{
 if(id>=1&&id<=6)return {a:{x:id<3?-5:-4.5,z:8},b:{x:id<3?-5:-4.5,z:20},y:id<3?.22:.1};
 if(id===10){const p=JOURNEYS[10].parts.find(p=>p.kind==='woonwijk');if(p){const transform=(z:number)=>({x:p.origin.x-6.05*Math.cos(p.heading)-(z-23)*Math.sin(p.heading),z:p.origin.z-6.05*Math.sin(p.heading)+(z-23)*Math.cos(p.heading)});return {a:transform(8),b:transform(20),y:.1};}}
 return null;
}
