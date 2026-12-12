import * as THREE from 'three';
import {RESIDENTIAL_ERF} from '../missions/urban';
/** Original procedural G5/G6 pictograms: house, pedestrian, playing child and car. */
function pictogram(end:boolean){const c=document.createElement('canvas');c.width=384;c.height=480;const x=c.getContext('2d')!;
 x.fillStyle='white';x.fillRect(0,0,384,480);x.fillStyle='#135caa';x.fillRect(12,12,360,456);x.fillStyle='white';x.strokeStyle='white';x.lineWidth=15;x.lineCap='round';
 // House and pitched roof.
 x.fillRect(37,111,135,118);x.beginPath();x.moveTo(24,111);x.lineTo(105,40);x.lineTo(185,111);x.closePath();x.fill();x.fillStyle='#135caa';x.fillRect(62,139,27,32);x.fillRect(116,139,27,32);x.fillRect(94,187,30,42);x.fillStyle='white';
 // Front of a car, with negative-space windscreen and wheels.
 x.fillRect(221,176,114,64);x.beginPath();x.moveTo(222,178);x.lineTo(240,131);x.lineTo(317,131);x.lineTo(334,178);x.fill();x.fillStyle='#135caa';x.fillRect(243,143,70,25);x.fillRect(239,193,78,13);x.fillStyle='white';x.fillRect(225,234,20,20);x.fillRect(310,234,20,20);
 const circle=(a:number,b:number,r:number)=>{x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fill();};const line=(a:number,b:number,d:number,e:number,w=15)=>{x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.stroke();};
 // Walking adult and child reaching toward a ball.
 circle(70,278,15);line(70,305,65,353,20);line(68,314,35,339);line(69,314,105,334);line(65,352,38,406);line(65,352,101,399);
 circle(196,313,12);line(195,338,206,369,16);line(197,344,231,358,12);line(198,344,174,365,12);line(206,368,181,403,13);line(206,368,235,397,13);circle(262,392,17);line(27,432,356,432,7);
 if(end){x.strokeStyle='#e53439';line(23,451,361,26,32);}const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
export function addErfSigns(root:THREE.Group):void{
 for(const [z,end,side] of [[RESIDENTIAL_ERF.entryZ,false,1],[RESIDENTIAL_ERF.exitZ,true,1],[RESIDENTIAL_ERF.exitZ,false,-1],[RESIDENTIAL_ERF.entryZ,true,-1]] as const){const g=new THREE.Group();g.name=end?'erf-sign-G6':'erf-sign-G5';g.position.set(side*5.6,0,z);g.rotation.y=side<0?Math.PI:0;root.add(g);const post=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.7,7),new THREE.MeshLambertMaterial({color:'#91999d'}));post.position.y=1.35;g.add(post);const board=new THREE.Mesh(new THREE.PlaneGeometry(1.12,1.4),new THREE.MeshBasicMaterial({map:pictogram(end)}));board.position.y=2.7;g.add(board);}
}
