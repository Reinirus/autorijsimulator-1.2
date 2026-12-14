import {it,expect} from 'vitest';
import {Simulation} from '../../src/core/simulation';
import {responseLandscape} from '../../src/environment/response-landscape';
import {homeLocal} from '../../src/environment/housing';
import {plotWorld} from '../../src/environment/layout';
import {projection,poseAt} from '../../src/missions/advanced-course';
it.each([1,2,3,4,5,6,7,8,9,10])('verlengde missie %i heeft vrije huisingangen, tuinen en zichtbare dierenweides naast de rijbaan',id=>{const sim=new Simulation();sim.selectMission(id);sim.enableResponse();const r=sim.state.response!,{homes,layout,walk}=responseLandscape(r);expect(layout.gardens).toHaveLength(homes.length);expect(homes.length).toBeGreaterThan(8);for(const kind of ['tree','bench','planter','flowers','shrub'])expect(layout.furniture.some(p=>p.kind===kind)).toBe(true);expect(layout.plots.filter(p=>p.kind==='pasture').map(p=>p.animal)).toEqual(['cow','horse','goat','llama']);expect(layout.plots.some(p=>p.kind==='pond')).toBe(true);expect(layout.fences).toHaveLength(20);
 for(const fence of layout.fences)for(const p of [fence.a,fence.b,{x:(fence.a.x+fence.b.x)/2,z:(fence.a.z+fence.b.z)/2}]){expect(projection(r.path,p).distance).toBeGreaterThan(6.7);for(const h of homes){const q=homeLocal(h,p);expect(Math.abs(q.x-1.45)<2&&q.z> -8&&q.z<3).toBe(false);}}
 for(const p of layout.furniture)for(const h of homes){const q=homeLocal(h,p);expect(Math.abs(q.x-1.45)<2.2&&q.z> -8&&q.z< -2.5).toBe(false);}for(const p of layout.plots){for(const x of [-p.w/2,p.w/2])for(const z of [-p.d/2,p.d/2])expect(projection(r.path,plotWorld(p,x,z)).distance).toBeGreaterThan(6.7);}
 expect(projection(r.path,walk.a).distance).toBeCloseTo(2.8);expect(projection(r.path,walk.b).distance).toBeCloseTo(2.8);
 if(r.fire){const access=poseAt(r.path,275);for(const p of [...layout.furniture,...layout.plots])expect(Math.hypot(p.x-access.x,p.z-access.z)).toBeGreaterThan(20);}
});
