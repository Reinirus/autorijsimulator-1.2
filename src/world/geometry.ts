import {START_BAY} from '../missions/start-bay';
import {SIGNAL_HEIGHTS} from './signals';
import {homes} from '../environment/housing';
import {streetEdges,cycleLane,bicycleSymbol,dashedCentre} from './road-markings';
import {detailedCar,detailedBike,detailedPedestrian} from './road-users';
import * as THREE from 'three';
export function buildWorld(scene:THREE.Scene):void{
 scene.background=new THREE.Color('#9fd0f0');scene.fog=new THREE.Fog('#9fd0f0',70,150);
 const material=(hex:string)=>new THREE.MeshLambertMaterial({color:hex});
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(300,300),material('#779b64'));ground.rotation.x=-Math.PI/2;ground.position.y=-.03;scene.add(ground);
 function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));mesh.position.set(x,y,z);scene.add(mesh);return mesh;}
 box(0,.02,-15,8,.05,120,'#464e56');box(0,.02,0,70,.05,8,'#464e56');scene.add(streetEdges([{minX:-4,maxX:4,minZ:-75,maxZ:45},{minX:-35,maxX:35,minZ:-4,maxZ:4}]));
 scene.add(dashedCentre([{x:0,z:-75},{x:0,z:45}],0,.115,p=>Math.abs(p.z)>6),dashedCentre([{x:-35,z:0},{x:35,z:0}],0,.115,p=>Math.abs(p.x)>6));
 for(const {x,z} of homes(1)){box(x,2,z,6,4,6,['#cc977a','#e7ba84','#b1b8a4'][Math.abs(z)%3]);const roof=box(x,4.4,z,7,0.9,7,'#ad5044');roof.rotation.z=x<0?-.16:.16;box(x,1.7,z+(x<0?0:0),.15,1.8,1.8,'#3a6583');}
 const paving:{x:number;y:number;z:number;w:number;h:number;d:number;color:string}[]=[];const pave=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>paving.push({x,y,z,w,h,d,color});
 // Raised paving follows the road, with gaps at junctions and the mission-2 parking bays.
 for(const x of [-5,5])for(let z=-73;z<44;z+=2){if(Math.abs(z)<5||x>0&&z>=START_BAY.minZ-1&&z<=START_BAY.maxZ+1)continue;pave(x,.11,z,2,.18,2,'#abb0ac');pave(Math.sign(x)*4.04,.13,z,.12,.22,2,'#bcc0bd');}
 for(const z of [-5,5])for(let x=-34;x<35;x+=2){if(Math.abs(x)<5||z>0&&x>=18&&x<=32)continue;pave(x,.11,z,2,.18,2,'#abb0ac');pave(x,.13,Math.sign(z)*4.04,2,.22,.12,'#bcc0bd');}
 for(const color of ['#abb0ac','#bcc0bd']){const parts=paving.filter(p=>p.color===color),mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material(color),parts.length),matrix=new THREE.Matrix4();parts.forEach((p,i)=>{matrix.makeScale(p.w,p.h,p.d);matrix.setPosition(p.x,p.y,p.z);mesh.setMatrixAt(i,matrix);});scene.add(mesh);}
 for(const [a,b] of [[44,START_BAY.maxZ+1],[START_BAY.minZ-1,5],[-5,-73]]){scene.add(cycleLane([{x:4.7,z:a},{x:4.7,z:b}],1.2,.205));for(let z=a-7;z>b;z-=18)scene.add(bicycleSymbol(4.7,z,0,.7,.225));}
 // A1 / zone 30 teaching sign, deliberately not a generic statutory street speed.
 const signCanvas=document.createElement('canvas');signCanvas.width=256;signCanvas.height=256;const ctx=signCanvas.getContext('2d');if(ctx){ctx.fillStyle='#fff';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#d81f31';ctx.lineWidth=24;ctx.beginPath();ctx.arc(128,128,92,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#111';ctx.font='bold 100px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('30',128,135);}
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas),side:THREE.DoubleSide}));sign.name='speed-sign';sign.position.set(4.6,2.9,18);scene.add(sign);box(4.6,1.2,18,.09,2.4,.09,'#9ca2a8').name='speed-sign';
 for(const x of [-10,10])for(let z=-68;z<55;z+=19){const trunk=box(x,1,z,.45,2,.45,'#725037');const crown=new THREE.Mesh(new THREE.ConeGeometry(2,5,7),material('#2f7446'));crown.position.set(trunk.position.x,5,z);scene.add(crown);}
 const lightPost=box(5.6,SIGNAL_HEIGHTS.pole/2,3.5,.12,SIGNAL_HEIGHTS.pole,.12,'#45494c');lightPost.name='traffic-fixture';
 box(5.6,SIGNAL_HEIGHTS.housing,3.5,.7,1.5,.4,'#22282b').name='traffic-fixture';
}
export const makeCar=detailedCar;
export const makeBike=()=>detailedBike(false);
export const makePedestrian=detailedPedestrian;
