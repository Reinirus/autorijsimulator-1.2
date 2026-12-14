import {streetLampSites} from '../../src/world/night-fixtures';
import {sceneryRoadAt} from '../../src/environment/layout';
import {it,expect} from 'vitest';
import {mission2RoadPosition} from '../../src/missions/mission2-position';
import {routeState,ROUTES} from '../../src/missions/route';
import {START_BAY} from '../../src/missions/start-bay';
import {Simulation} from '../../src/core/simulation';
it('de eerste meters vanuit het startvak zijn asfalt, geen afwijking',()=>{for(const gear of ['D','R'] as const)for(const z of [17,18,19,20,21,22,23]){const s=routeState(2);s.gear=gear;s.vehicle.z=z;expect(mission2RoadPosition(s)).toMatchObject({onRoad:true,wrongLane:false});}});
it('de geleidelijke uitritlijn naar opdracht 1 biedt ruimte aan de hele auto',()=>{const s=routeState(2),g=ROUTES[2].points[0],start={x:5.2,z:20};s.vehicle.heading=Math.atan2(g.x-start.x,-(g.z-start.z));for(let i=0;i<=100;i++){s.vehicle.x=start.x+(g.x-start.x)*i/100;s.vehicle.z=start.z+(g.z-start.z)*i/100;expect(mission2RoadPosition(s).side).toBe('uit');}});
it('het einde van het vak blijft een echte grens',()=>{const s=routeState(2);s.vehicle.z=START_BAY.minZ-2;expect(mission2RoadPosition(s).onRoad).toBe(false);s.vehicle.z=START_BAY.maxZ+2;expect(mission2RoadPosition(s).onRoad).toBe(false);});
it('de startmanoeuvre met echte fysica geeft geen lijnmelding',()=>{const sim=new Simulation();sim.selectMission(2);sim.start();for(let i=0;i<60*60&&sim.state.mission!.index===0;i++){const s=sim.state,v=s.vehicle,g=ROUTES[2].points[0];s.indicator='links';if(s.clock<8){sim.setInput({throttle:false,brake:true,left:false,right:false});sim.step();continue;}const d=Math.hypot(g.x-v.x,g.z-v.z),alpha=Math.atan2(Math.sin(Math.atan2(g.x-v.x,-(g.z-v.z))-v.heading),Math.cos(Math.atan2(g.x-v.x,-(g.z-v.z))-v.heading)),steer=Math.atan2(5*Math.sin(alpha),Math.max(1,d));sim.setInput({throttle:v.speed<1.92,brake:v.speed>2.08,left:steer<v.steering-.02,right:steer>v.steering+.02});sim.step();}expect(sim.state.mission!.index).toBeGreaterThan(0);expect(sim.state.mission!.events.filter(e=>e.code.includes('LANE'))).toEqual([]);});

it('de nieuwe uitrit blijft vrij van tuin- en hekplaatsing',()=>{for(const z of [10,12,14,16,20,24,26])expect(sceneryRoadAt(2,{x:5.2,z})).toBe(true);});

it('straatlichten staan buiten de vrije startvakverbinding',()=>{for(const p of streetLampSites(2))expect(p.x>START_BAY.minX-.2&&p.x<START_BAY.maxX+.2&&p.z>START_BAY.minZ-.2&&p.z<START_BAY.maxZ+.2).toBe(false);});
