import {START_BAY} from '../missions/start-bay';
import * as THREE from 'three';
import {ROUTES} from '../missions/route';
import {COURSES,poseAt} from '../missions/advanced-course';
import {JOURNEYS} from '../missions/journey-course';
import {SERVICE_TRIP} from '../missions/service-trip';
export type LampSite={x:number;z:number;heading:number};
/** Place posts outside the carriageway, at crossings, bends, exits and stop areas. */
export function streetLampSites(id:number,service=false,parking=false):LampSite[]{
 if(parking)return [{x:-7,z:-12,heading:Math.PI},{x:14,z:12,heading:0}];
 const sites:LampSite[]=[];
 const add=(p:{x:number;z:number},heading=0,offset=6.4)=>{const q={x:p.x+offset*Math.cos(heading),z:p.z+offset*Math.sin(heading),heading};if(id===2&&q.x>START_BAY.minX-.2&&q.x<START_BAY.maxX+.2&&q.z>START_BAY.minZ-.2&&q.z<START_BAY.maxZ+.2)q.x=START_BAY.maxX+1;if(!sites.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<12))sites.push(q);};
 if(id<3){for(const z of [16,-8,-42])add({x:0,z});if(id===2){const p=ROUTES[id].points.at(-1)!;add(p,p.heading??0);}}
 else if(id<7){for(const e of ROUTES[id].encounters)add({x:e.x??0,z:e.z+Math.cos(e.heading??0)*16},e.heading??0);const p=ROUTES[id].points.at(-1)!;add(p,p.heading??0);}
 else if(id<9){const c=COURSES[id as 7|8];for(const g of c.gates){const p=poseAt(c.path,Math.max(0,g.s-8));add(p,p.heading);}if(id===8){let start=0;for(const zone of c.zones){for(const at of [(start+zone.end)/2,Math.max(start,zone.end-12)]){const p=poseAt(c.path,at);add(p,p.heading);}start=zone.end;}}add(c.path[0],poseAt(c.path,0).heading);}
 else {const trip=service?SERVICE_TRIP:JOURNEYS[id as 9|10];for(const g of trip.gates){const p=poseAt(trip.path,Math.max(0,g.s-12));add(p,p.heading,12);}const p=trip.path.at(-1)!;add(p,p.heading??0,8);if(service)add({x:35,z:-690},0,7);}
 return sites;
}
export function buildStreetLamps(id:number,service=false,parking=false):THREE.Group{
 const g=new THREE.Group();g.name='street-lighting';const pole=new THREE.MeshLambertMaterial({color:'#67767c'}),lens=new THREE.MeshLambertMaterial({color:'#fff1cd',emissive:'#ffe4a0',emissiveIntensity:0});
 for(const p of streetLampSites(id,service,parking)){const fixture=new THREE.Group();fixture.name='street-lamp';fixture.position.set(p.x,0,p.z);fixture.rotation.y=-p.heading;
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.065,.11,5.2,7),pole);post.position.y=2.6;fixture.add(post);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(1.3,.12,.14),pole);arm.position.set(-.6,5.15,0);fixture.add(arm);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.8,.12,.42),lens);head.name='street-lamp-lens';head.position.set(-1.1,5.05,0);fixture.add(head);g.add(fixture);}
 return g;
}
/** Bright surfaces in all views; only three nearby real lights to bound GPU cost. */
export function setNightSurfaces(root:THREE.Object3D,night:boolean):void{root.traverse(o=>{if(o instanceof THREE.Mesh&&(o.name==='street-lamp-lens'||o.name==='house-lit-windows')){const m=o.material as THREE.MeshLambertMaterial;m.emissiveIntensity=night?1:0;}});}
