import * as THREE from 'three';
import {FINISH_BAY} from '../missions/finish-bay';
export function buildFinishBay(goal:{x:number;z:number;heading?:number}){
 const g=new THREE.Group();g.name='finish-bay';g.position.set(goal.x,0,goal.z);g.rotation.y=-(goal.heading??0);const {width:w,length:l}=FINISH_BAY;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(w-.12,l-.12),new THREE.MeshBasicMaterial({color:'#86c8a0',transparent:true,opacity:.35,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.y=.115;floor.name='finish-bay-area';g.add(floor);
 for(const x of [-w/2+.06,w/2-.06]){const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,l),new THREE.MeshBasicMaterial({color:'#f4cf55'}));m.position.set(x,.14,0);g.add(m);}for(const z of [-l/2+.06,l/2-.06]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.025,.12),new THREE.MeshBasicMaterial({color:'#f4cf55'}));m.position.set(0,.14,z);g.add(m);}
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d')!;ctx.font='bold 80px Arial';ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText('EINDVAK',256,90);const label=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false}));label.rotation.x=-Math.PI/2;label.position.set(0,.16,-2.9);g.add(label);return g;
}
