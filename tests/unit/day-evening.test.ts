import {it,expect} from 'vitest';
import * as THREE from 'three';
import {homes,homeWorld} from '../../src/environment/housing';
import {landscapeLayout,plotWorld} from '../../src/environment/layout';
import {Atmosphere} from '../../src/world/atmosphere';
import {initialState} from '../../src/core/state';
it.each([1,2,3,4,5,6,7,8,9,10])('missie %i houdt de voordeurroute open en heeft vierkante koeien- en paardenweides',id=>{
 const l=landscapeLayout(id);for(const h of homes(id))for(let z=-7.5;z<=-3.3;z+=.3){const p=homeWorld(h,1.45,z);for(const f of l.fences){const dx=f.b.x-f.a.x,dz=f.b.z-f.a.z,t=Math.max(0,Math.min(1,((p.x-f.a.x)*dx+(p.z-f.a.z)*dz)/(dx*dx+dz*dz)));expect(Math.hypot(p.x-f.a.x-t*dx,p.z-f.a.z-t*dz)).toBeGreaterThan(.7);}}
 for(const kind of ['cow','horse','goat','llama']){const p=l.plots.find(p=>p.kind==='pasture'&&p.animal===kind)!;expect(p).toBeDefined();expect(p.w).toBe(p.d);const corners=[plotWorld(p,-p.w/2,-p.d/2),plotWorld(p,p.w/2,-p.d/2),plotWorld(p,p.w/2,p.d/2),plotWorld(p,-p.w/2,p.d/2)];for(let i=0;i<4;i++)expect(l.fences).toContainEqual({a:corners[i],b:corners[(i+1)%4]});}
});
it('avondlicht dimt de wereld; twee dimlichten volgen de auto en schakelen echt uit',()=>{const a=new Atmosphere(),scene=new THREE.Scene(),s=initialState();scene.add(a.group);scene.fog=new THREE.Fog('#9fd0f0',70,150);a.update(scene,s);expect(a.group.getObjectByName('sky-sun')!.visible).toBe(true);expect(a.ambient.intensity).toBe(2);s.environment={timeOfDay:'avond',headlights:false};a.update(scene,s);expect(a.ambient.intensity).toBeLessThan(.2);expect(a.group.getObjectByName('sky-sun')!.visible).toBe(false);expect(a.group.getObjectByName('sky-moon')!.visible).toBe(true);const lamps=a.group.children.filter(o=>o.name==='ego-dimlicht') as THREE.SpotLight[];expect(lamps).toHaveLength(2);expect(lamps.every(l=>!l.visible)).toBe(true);s.vehicle={...s.vehicle,x:100,z:-500,heading:Math.PI/2};s.environment.headlights=true;a.update(scene,s);for(const l of lamps){expect(l.visible).toBe(true);expect(l.target.position.x).toBeGreaterThan(l.position.x+30);expect(Math.abs(l.target.position.z-l.position.z)).toBeLessThan(2);}});
