import {it,expect} from 'vitest';
import * as THREE from 'three';
import {homes,homeWorld} from '../../src/environment/housing';
import {landscapeLayout,gardenRoadAt} from '../../src/environment/layout';
import {Atmosphere} from '../../src/world/atmosphere';
import {initialState} from '../../src/core/state';
it.each([1,2,3,4,5,6,7,8,9,10])('missie %i: tuinen bij huizen behalve snelweg, met weides, bloembakken en hemel',id=>{
 const l=landscapeLayout(id);expect(l.furniture.some(p=>p.kind==='planter')).toBe(true);expect(l.plots.filter(p=>p.kind==='pasture')).toHaveLength(4);expect(l.fences.length).toBeGreaterThan(0);
 if(id===9)expect(l.gardens).toEqual([]);else {expect(homes(id).length).toBeGreaterThan(0);expect(l.gardens).toHaveLength(homes(id).length);for(const g of l.gardens){expect(g.beds.filter(b=>b.kind==='front')).toHaveLength(1);expect(g.beds.filter(b=>b.kind==='side')).toHaveLength(2);for(const b of g.beds){expect(b.x+b.w/2<.75||b.x-b.w/2>2.15||b.z-b.d/2> -3).toBe(true);for(const x of [-.5,0,.5])for(const z of [-.5,0,.5])expect(gardenRoadAt(id,homeWorld(g.home,b.x+x*b.w,b.z+z*b.d))).toBe(false);}}}
 const sky=new Atmosphere(),scene=new THREE.Scene(),s=initialState();s.vehicle={...s.vehicle,x:1000+id*25,z:-2000-id*30};sky.update(scene,s);const clouds=sky.group.getObjectByName('sky-clouds') as THREE.InstancedMesh;expect(clouds.count).toBe(48);expect(sky.group.getObjectByName('sky-sun')!.visible).toBe(true);expect(sky.sunlight.intensity).toBeGreaterThan(2);expect(sky.group.getObjectByName('sky-sun')!.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(s.vehicle.x,0,s.vehicle.z))).toBeLessThan(150);
});
it('tankstopvariant houdt snelweg vrij van huistuinen en behoudt bloembakken en dieren',()=>{const l=landscapeLayout(9,true);expect(l.gardens).toEqual([]);expect(l.furniture.some(f=>f.kind==='planter')).toBe(true);expect(l.plots.filter(p=>p.kind==='pasture')).toHaveLength(4);});

it.each([7,8])('buitenhuis missie %i houdt de toegang vanaf de berm vrij van hekken',id=>{const l=landscapeLayout(id);for(const h of homes(id))for(let z=-30;z<=-3.5;z+=.5){const p=homeWorld(h,1.45,z);for(const f of l.fences){const dx=f.b.x-f.a.x,dz=f.b.z-f.a.z,t=Math.max(0,Math.min(1,((p.x-f.a.x)*dx+(p.z-f.a.z)*dz)/(dx*dx+dz*dz)));expect(Math.hypot(p.x-f.a.x-t*dx,p.z-f.a.z-t*dz)).toBeGreaterThan(.7);}}});
