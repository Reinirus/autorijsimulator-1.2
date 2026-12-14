import {START_BAY} from '../missions/start-bay';
import {addCrossingSigns} from './crossing-signs';
import {SIGNAL_HEIGHTS} from './signals';
import {cycleLane,bicycleSymbol} from './road-markings';
import * as THREE from 'three';
import type {ScenarioId,ScenarioDefinition} from '../scenarios/model';
import {SCENARIOS} from '../scenarios/catalog';
export function buildScenarioRoad(id:ScenarioId,definition?:ScenarioDefinition,routeSignals=false):THREE.Group {
 const def=definition??SCENARIOS[id],group=new THREE.Group();
 const box=(x:number,z:number,w:number,d:number,color:string)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.025,d),new THREE.MeshLambertMaterial({color}));m.position.set(x,.08,z);group.add(m);return m;};
 if(id==='fietser'){for(const [a,b] of [[16,4.1],[-4.1,-24]]){group.add(cycleLane([{x:3.05,z:a},{x:3.05,z:b}],1));group.add(bicycleSymbol(3.05,(a+b)/2,0,.6));}}
 if(def.sign==='B6'){
  for(let x=.55;x<3.6;x+=.9){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x-.32,.1,4.9,x+.32,.1,4.9,x,.1,5.55],3));g.computeVertexNormals();group.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'white',side:THREE.DoubleSide})));}
  const shape=new THREE.Shape();shape.moveTo(-.75,.6);shape.lineTo(.75,.6);shape.lineTo(0,-.7);shape.closePath();
  for(const [scale,color,z] of [[1,'#d51f31',6.3],[.72,'white',6.32]] as const){const sign=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));sign.scale.setScalar(scale);sign.position.set(4.6,2.6,z);group.add(sign);}
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.6),new THREE.MeshLambertMaterial({color:'#90999e'}));pole.position.set(4.6,1.3,6.25);group.add(pole);
 }
 if(def.signal){box(2,def.gateZ,3.7,.2,'white');box(-4.5,2,.2,3.7,'white');
 if(!routeSignals){const post=new THREE.Mesh(new THREE.BoxGeometry(.12,SIGNAL_HEIGHTS.pole,.12),new THREE.MeshLambertMaterial({color:'#45494c'}));post.position.set(-5.6,SIGNAL_HEIGHTS.pole/2,5.6);group.add(post);
 const housing=new THREE.Mesh(new THREE.BoxGeometry(.4,1.5,.7),new THREE.MeshLambertMaterial({color:'#22282b'}));housing.position.set(-5.6,SIGNAL_HEIGHTS.housing,5.6);group.add(housing);
 for(const [name,y] of [['rood',SIGNAL_HEIGHTS.rood],['oranje',SIGNAL_HEIGHTS.oranje],['groen',SIGNAL_HEIGHTS.groen]] as const){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.21,12,12),new THREE.MeshBasicMaterial({color:'#33383b'}));lamp.name='cross-lamp-'+name;lamp.position.set(-5.84,y,5.6);group.add(lamp);}}
 }
 if(def.zebra)addCrossingSigns(group,{x:0,z:10},0,3.6,0,def.signal);
 if(def.zebra)for(let x=-3.5;x<4;x+=1)box(x,10,.5,2,'white').name='zebra-stripe';
 if(id==='wegrijden'){const mid=(START_BAY.minZ+START_BAY.maxZ)/2,length=START_BAY.maxZ-START_BAY.minZ;box(5.2,mid,3.2,length,'#464e56').position.y=.04;box(6.75,mid,.08,length,'white');for(const z of [START_BAY.minZ,START_BAY.maxZ])box(5.2,z,3.2,.08,'white');}
 return group;
}
export function disposeGroup(group:THREE.Group){const materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>();group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();if(o instanceof THREE.InstancedMesh)o.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);if('map' in m&&m.map instanceof THREE.Texture)textures.add(m.map);}}});for(const t of textures)t.dispose();for(const m of materials)m.dispose();group.removeFromParent();}
