import {it,expect} from 'vitest';
import {Simulation} from '../../src/core/simulation';
import {ROUTES} from '../../src/missions/route';
import {roadSpeedLimit,inResidentialErf} from '../../src/missions/urban';
import {cruiseTargetKmh} from '../../src/core/cruise';
it('woonwijk heeft een G5-erf met 15; kruispunten heeft een eigen gebogen route en vier kruisingen',()=>{
 expect(ROUTES[3].encounters.map(e=>e.scenario)).toContain('zebra');expect(ROUTES[4].encounters).toHaveLength(4);expect(ROUTES[4].encounters.some(e=>e.scenario==='zebra')).toBe(false);expect(ROUTES[3].points.every(p=>p.x<3)).toBe(true);expect(ROUTES[4].points.at(-1)!.x).toBeGreaterThan(150);expect(ROUTES[4].encounters.filter(e=>e.heading===Math.PI/2)).toHaveLength(2);
 const sim=new Simulation();sim.selectMission(3);for(const [z,limit]of [[0,30],[-24,30],[-25,15],[-70,15],[-114,15],[-115,30],[-140,30]]){sim.state.vehicle.z=z;expect(roadSpeedLimit(sim.state)).toBe(limit);expect(inResidentialErf(sim.state)).toBe(limit===15);}sim.selectMission(4);sim.state.vehicle.z=-70;expect(roadSpeedLimit(sim.state)).toBe(30);
});
it('cruise remt al voor G5 af en houdt het erf op maximaal 15',()=>{
 const sim=new Simulation();sim.selectMission(3);sim.state.vehicle.z=-10;sim.state.vehicle.speed=30/3.6;sim.start();sim.setCruise(30);let entered=false;for(let i=0;i<20*60;i++){sim.step();if(inResidentialErf(sim.state)){entered=true;expect(sim.state.vehicle.speed*3.6).toBeLessThanOrEqual(15.01);expect(cruiseTargetKmh(sim.state)).toBe(15);}}expect(entered).toBe(true);
});
