import * as THREE from 'three';
import {signalFrame,type SignalPlan} from '../traffic/signals';
export const SIGNAL_HEIGHTS={rood:2.95,oranje:2.5,groen:2.05,housing:2.5,pole:3.05} as const;
export function addSignalHeads(group:THREE.Group,plan:SignalPlan,gate:number,pedestrian:boolean):void {
 const head=(x:number,z:number,role:'ego'|'cross'|'pedestrian',rotation=0)=>{const assembly=new THREE.Group();assembly.name='traffic-signal-assembly';assembly.position.set(x,0,z);assembly.rotation.y=rotation;group.add(assembly);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,SIGNAL_HEIGHTS.pole,6),new THREE.MeshLambertMaterial({color:'#44494c'}));pole.position.y=SIGNAL_HEIGHTS.pole/2;assembly.add(pole);
 const housing=new THREE.Mesh(new THREE.BoxGeometry(.65,1.5,.4),new THREE.MeshLambertMaterial({color:'#20282b'}));housing.position.y=SIGNAL_HEIGHTS.housing;assembly.add(housing);
 for(const [color,y] of [['rood',SIGNAL_HEIGHTS.rood],['oranje',SIGNAL_HEIGHTS.oranje],['groen',SIGNAL_HEIGHTS.groen]] as const){if(role==='pedestrian'&&color==='oranje')continue;const lamp=new THREE.Mesh(new THREE.SphereGeometry(.2,10,10),new THREE.MeshBasicMaterial({color:'#33383b'}));lamp.position.set(0,y,.23);lamp.name='route-signal';lamp.userData={plan,role,color};assembly.add(lamp);}
 };head(5.6,gate-2.5,'ego');if(pedestrian){head(-5.6,10,'pedestrian',Math.PI/2);head(5.6,10,'pedestrian',-Math.PI/2);}else head(-5.6,5.6,'cross',-Math.PI/2);
}
export function updateSignalHeads(group:THREE.Object3D,clock:number):void {group.traverse(o=>{if(o.name==='route-signal'&&o instanceof THREE.Mesh){const d=o.userData,active=signalFrame(clock,d.plan as SignalPlan)[d.role as 'ego'|'cross'|'pedestrian'];(o.material as THREE.MeshBasicMaterial).color.set(active===d.color?(d.color==='rood'?'#fb2939':d.color==='oranje'?'#fcb02e':'#36e16b'):'#33383b');}});}
