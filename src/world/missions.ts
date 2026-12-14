import {START_BAY} from '../missions/start-bay';
import {buildFinishBay} from './finish-bay';
import {homes} from '../environment/housing';
import {dutchHouses} from './detail';
import {SERVICE_TRIP,SERVICE} from '../missions/service-trip';
import {buildJourneyRoad} from './journey';
import {buildAdvancedRoad} from './advanced';
import * as THREE from 'three';
import {ROUTES} from '../missions/route';
import {buildStreet} from './streets';
export function buildMissionRoad(id:number,service=false):THREE.Group {
 const points=service?SERVICE_TRIP.path:ROUTES[id].points;
 const group=new THREE.Group();const box=(x:number,z:number,w:number,d:number,color:string,y=.1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.025,d),new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);group.add(m);};
 if(id===9||id===10)group.add(buildJourneyRoad(id,service));else if(id===7||id===8)group.add(buildAdvancedRoad(id));else if(id>=3)group.add(buildStreet(ROUTES[id]));
 if(id===7||id===8)dutchHouses(group,homes(id).map(h=>({x:h.x,z:h.z,h:h.heading})));
 if(id===1)for(let z=-70;z<=40;z+=10)box(0,z,8,10,'#464e56',.075);
 if(id===2){box((START_BAY.minX+START_BAY.maxX)/2,(START_BAY.minZ+START_BAY.maxZ)/2,START_BAY.maxX-START_BAY.minX,START_BAY.maxZ-START_BAY.minZ,'#464e56',.07);box(START_BAY.maxX-.05,(START_BAY.minZ+START_BAY.maxZ)/2,.08,START_BAY.maxZ-START_BAY.minZ,'white',.11);for(const z of [START_BAY.minZ,START_BAY.maxZ])box(5.2,z,3.2,.08,'white',.11);box(25,5.2,12,3.2,'#464e56',.07);for(const z of [3.65,6.75])box(25,z,12,.08,'white');for(const x of [21,26,30])box(x,5.2,.08,3.2,'white');}
 points.forEach((p,i)=>{if(id===1&&!p.stop){const gate=new THREE.Group();gate.name='training-gate-'+(i+1);gate.position.set(p.x,0,p.z);const material=new THREE.MeshBasicMaterial({color:'#63c8ff'});for(const x of [-1.05,1.05]){const post=new THREE.Mesh(new THREE.BoxGeometry(.09,2.5,.09),material);post.position.set(x,1.3,0);gate.add(post);}const top=new THREE.Mesh(new THREE.BoxGeometry(2.2,.1,.1),material);top.position.y=2.55;gate.add(top);group.add(gate);return;}if((id===9||id===10)&&i===points.length-1){group.add(buildFinishBay(p));return;}if(service&&i===SERVICE.pumpIndex)return;if(id>=7&&!p.stop&&i%6!==0)return;const pointGroup=new THREE.Group();pointGroup.name='learning-guide';pointGroup.position.set(p.x,0,p.z);const next=points[i+1]??p,prev=points[Math.max(0,i-1)],h=p.heading??Math.atan2(next===p?p.x-prev.x:next.x-p.x,-(next===p?p.z-prev.z:next.z-p.z));pointGroup.rotation.y=-h;group.add(pointGroup);const mark=(x:number,z:number,w:number,d:number,color:string)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.025,d),new THREE.MeshLambertMaterial({color}));m.position.set(x,.13,z);pointGroup.add(m);};const color=p.reverse?'#7fe2a0':p.stop?(id===1?'#7fe2a0':'#f4cf55'):'#63c8ff';for(const x of [-1,1])mark(x,0,.1,1.2,color);if(p.stop){mark(0,-1.9,2.5,.12,color);mark(0,1.9,2.5,.12,color);}else{const cone=new THREE.Mesh(new THREE.ConeGeometry(.18,.6,8),new THREE.MeshLambertMaterial({color}));cone.position.set(p.x+1,.3,p.z);cone.name='learning-guide';group.add(cone);}});
 return group;
}
