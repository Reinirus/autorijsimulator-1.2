import {COURSES,poseAt,courseOnRoad} from '../../src/missions/advanced-course';
import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {buildStreetLamps,streetLampSites,setNightSurfaces} from '../../src/world/night-fixtures';
import {detailedCar,detailedBike,detailedPedestrian} from '../../src/world/road-users';
describe('verlichting in alle oefeningen',()=>{
 it('heeft lantaarns met fysieke posten voor alle tien missies en extra oefeningen',()=>{
 for(let id=1;id<=10;id++){const sites=streetLampSites(id);expect(sites.length).toBeGreaterThan(0);expect(sites.every(p=>Number.isFinite(p.x+p.z+p.heading))).toBe(true);}
 expect(streetLampSites(9,true).length).toBeGreaterThan(0);expect(streetLampSites(1,false,true)).toHaveLength(2);
 const g=buildStreetLamps(7);const lamp=g.getObjectByName('street-lamp-lens') as THREE.Mesh;setNightSurfaces(g,true);expect((lamp.material as THREE.MeshLambertMaterial).emissiveIntensity).toBe(1);setNightSurfaces(g,false);expect((lamp.material as THREE.MeshLambertMaterial).emissiveIntensity).toBe(0);
 });
 it('geeft elk type weggebruiker voor/achter zichtbaarheid zonder extra GPU-lampen',()=>{
 for(const actor of [detailedCar('#aaa'),detailedBike(),detailedBike(true),detailedPedestrian()]){expect(actor.getObjectByName('road-user-visibility')).toBeTruthy();let lights=0;actor.traverse(o=>{if(o instanceof THREE.Light)lights++;});expect(lights).toBe(0);}
 const bike=detailedBike();const front=new THREE.Box3().setFromObject(bike.getObjectByName('npc-headlamp')!),rear=new THREE.Box3().setFromObject(bike.getObjectByName('npc-tail-lamp')!);expect(front.max.z).toBeLessThan(0);expect(rear.min.z).toBeGreaterThan(0);expect(bike.getObjectByName('wheel-reflector')).toBeTruthy();expect(detailedPedestrian().getObjectByName('reflective-clothing')).toBeTruthy();
 });
});

it('verlicht ook de buitenwegbochten en zet de palen buiten het asfalt',()=>{
 const c=COURSES[8],sites=streetLampSites(8);expect(sites.length).toBeGreaterThan(5);for(const site of sites)expect(courseOnRoad(c,site)).toBe(false);const bend=poseAt(c.path,175);expect(sites.some(s=>Math.hypot(s.x-bend.x,s.z-bend.z)<15)).toBe(true);
});
