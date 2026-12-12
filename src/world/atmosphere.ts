import {setNightSurfaces} from './night-fixtures';
import * as THREE from 'three';
import type {WorldState} from '../core/state';
export class Atmosphere{
 readonly group=new THREE.Group();readonly ambient=new THREE.HemisphereLight('#f4f7ff','#52663e',2);readonly sunlight=new THREE.DirectionalLight('#fff6e8',2.5);
 private roadLamps:THREE.PointLight[]=[];
 private sky=new THREE.Group();private clouds=new THREE.Group();private sun:THREE.Mesh;private moon:THREE.Mesh;private lamps:THREE.SpotLight[]=[];
 constructor(){
 for(let i=0;i<3;i++){const light=new THREE.PointLight('#ffe3a3',18,18,1);light.name='nearby-street-light';this.roadLamps.push(light);this.group.add(light);}
 this.group.name='day-evening-lighting';this.sunlight.position.set(8,18,20);this.group.add(this.ambient,this.sunlight,this.sky);this.sky.add(this.clouds);
 const cloudMaterial=new THREE.MeshBasicMaterial({color:'#fff4e6',fog:false});
 const clouds=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),cloudMaterial,48),matrix=new THREE.Matrix4();for(let i=0;i<12;i++){const a=i*Math.PI/6;for(let j=0;j<4;j++){matrix.makeScale(6,2.1+j%2,3.8);matrix.setPosition(Math.sin(a)*110+j*4,32+i%3*9,Math.cos(a)*110);clouds.setMatrixAt(i*4+j,matrix);}}clouds.name='sky-clouds';this.clouds.add(clouds);
 this.sun=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),new THREE.MeshBasicMaterial({color:'#ffe49a',fog:false}));this.sun.position.set(45,25,-110);this.sun.name='sky-sun';this.sky.add(this.sun);
 this.moon=new THREE.Mesh(new THREE.SphereGeometry(3,12,10),new THREE.MeshBasicMaterial({color:'#dce4ef',fog:false}));this.moon.position.set(-45,25,-110);this.moon.name='sky-moon';this.sky.add(this.moon);
 for(const side of [-1,1]){const l=new THREE.SpotLight('#fff0cb',14,60,.23,.65,0);l.name='ego-dimlicht';l.userData.side=side;this.group.add(l,l.target);this.lamps.push(l);}
 }
 update(scene:THREE.Scene,s:WorldState){const night=s.environment?.timeOfDay==='avond',on=Boolean(s.environment?.headlights),v=s.vehicle;this.sky.position.set(v.x,0,v.z);this.sun.visible=!night;this.moon.visible=night;this.ambient.intensity=night?.11:2;this.sunlight.intensity=night?.08:2.5;
 setNightSurfaces(scene,night);const nearby:THREE.Vector3[]=[];if(night)scene.traverse(o=>{if(o.name==='street-lamp-lens'&&o.visible)nearby.push(o.getWorldPosition(new THREE.Vector3()));});nearby.sort((a,b)=>a.distanceToSquared(new THREE.Vector3(v.x,0,v.z))-b.distanceToSquared(new THREE.Vector3(v.x,0,v.z)));this.roadLamps.forEach((l,i)=>{const p=nearby[i];l.visible=night&&!!p&&Math.hypot(p.x-v.x,p.z-v.z)<55;if(p)l.position.copy(p).y-=.2;});
 this.clouds.children.forEach(c=>((c as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(night?'#273044':'#fff4e6'));
 if(night){scene.background=new THREE.Color('#0a1024');if(scene.fog instanceof THREE.Fog){scene.fog.color.set('#0a1024');scene.fog.near=20;scene.fog.far=Math.min(scene.fog.far,110);}}
 for(const l of this.lamps){const x=Number(l.userData.side)*.58;l.visible=on;l.position.set(v.x+x*Math.cos(v.heading)+1.4*Math.sin(v.heading),.72,v.z+x*Math.sin(v.heading)-1.4*Math.cos(v.heading));l.target.position.set(v.x+38*Math.sin(v.heading)+x*Math.cos(v.heading),.05,v.z-38*Math.cos(v.heading)+x*Math.sin(v.heading));}
 }
}
