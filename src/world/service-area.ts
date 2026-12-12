import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function batchServiceRoad(g:THREE.Group):void {
 g.updateMatrixWorld(true);const sets=new Map<string,{material:THREE.Material;parts:THREE.BufferGeometry[]}>();
 for(const mesh of [...g.children]){if(!(mesh instanceof THREE.Mesh)||!(mesh.material instanceof THREE.MeshLambertMaterial)||mesh.material.map)continue;const key=mesh.material.color.getHexString()+':'+mesh.material.side;let set=sets.get(key);if(!set){set={material:mesh.material.clone(),parts:[]};sets.set(key,set);}let geometry=mesh.geometry.clone().applyMatrix4(mesh.matrix);geometry.deleteAttribute('uv');if(geometry.index){const flat=geometry.toNonIndexed();geometry.dispose();geometry=flat;}set.parts.push(geometry);mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();}
 for(const set of sets.values()){const geometry=mergeGeometries(set.parts,false);if(geometry){const mesh=new THREE.Mesh(geometry,set.material);mesh.name='batched-service-road';g.add(mesh);}else set.material.dispose();set.parts.forEach(p=>p.dispose());}
}
// Original procedural service station and parking area; no external assets.
export function serviceArea():THREE.Group {
 const g=new THREE.Group();g.name='service-area';
 const materials=new Map<string,THREE.MeshLambertMaterial>();
 const material=(color:string)=>{let m=materials.get(color);if(!m){m=new THREE.MeshLambertMaterial({color});materials.set(color,m);}return m;};
 const box=(name:string,x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));m.name=name;m.position.set(x,y,z);g.add(m);return m;};
 const label=(text:string,x:number,y:number,z:number,w:number,h:number,bg='#096b92',heading=0)=>{const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d')!;c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle='white';c.font='bold 54px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,64,490);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=heading;g.add(m);};
 box('station-forecourt',25,.065,-687,26,.05,60,'#727a80');
 box('station-canopy',25,4.2,-685,18,.3,25,'#e7ebed');box('station-canopy-band',25,4.03,-672.4,18,.42,.16,'#096b92');
 label('TANKSTATION',25,4.05,-672.29,12,.55);
 for(const x of [16.5,33.5])for(const z of [-674,-696])box('canopy-column',x,2,z,.24,4,.24,'#c7cdd0');
 for(const [x,z,n] of [[23,-685,1],[29,-685,2],[29,-699,3]]){
  box('pump-island',x,.18,z,1.9,.25,3.2,'#bfc4c6');box('fuel-pump-'+n,x,.9,z,.8,1.25,.65,'#edf2f2');box('pump-blue-base',x,.47,z,.83,.5,.68,'#096b92');box('pump-display',x,1.15,z+.34,.62,.3,.025,'#15393c');label(String(n)+'  E10 / B7',x,1.58,z+.36,1.15,.28);
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x+.4,1.45,z),new THREE.Vector3(x+.95,.8,z),new THREE.Vector3(x+.75,.32,z),new THREE.Vector3(x+.58,1.1,z+.2)]);const hose=new THREE.Mesh(new THREE.TubeGeometry(curve,12,.035,5,false),material('#20292d'));g.add(hose);box('pump-nozzle',x+.58,1.13,z+.2,.08,.28,.1,'#193d2d');
 }
 box('station-shop',35,1.8,-710,9,3.6,8,'#d7dcdf');box('shop-roof',35,3.7,-710,10,.25,9,'#096b92');for(const x of [32,34,36,38])box('shop-window',x,1.8,-705.97,1.5,1.8,.06,'#537d8e');label('WINKEL',35,3.15,-705.9,6,.45);
 for(const z of [-682,-688])box('fuel-bay',20,.12,z,4,.03,.12,'#f5d652');for(const x of [18,22])box('fuel-bay',x,.12,-685,.12,.03,6,'#f5d652');
 label('Terug naar snelweg',26,2.4,-718,5,.65,'#1667b6');box('return-sign-post',26,1.2,-718,.08,2.4,.08,'#a4a9ac');
 box('finish-parking',26,.065,-1030,28,.05,36,'#727a80');
 for(const x of [18.4,21.6,25,28.4,31.8,35.2])box('parking-line',x,.12,-1030,.1,.03,6,'white');box('parking-back',26.8,.12,-1033,17,.03,.12,'white');label('P  EINDE',24,2.7,-1016,4,.9,'#1667b6');box('parking-sign-post',24,1.3,-1016,.08,2.6,.08,'#a4a9ac');
 g.traverse(o=>{o.userData.keepAppearance=true;});return g;
}
