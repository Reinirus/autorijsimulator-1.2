import {it,expect} from 'vitest';
import {routeState,ROUTES} from '../../src/missions/route';
import {mission2RoadPosition} from '../../src/missions/mission2-position';
import {monitorDriving,liveFeedback,routePosition} from '../../src/missions/driving-feedback';
function pose(x:number,z:number,heading=0){const s=routeState(2);s.actors=[];s.vehicle={...s.vehicle,x,z,heading,speed:1};return s;}
it.each([[5.2,20,0],[1.55,9,0],[2,2,Math.PI/4],[4,1.7,Math.PI/2],[12,3,Math.PI/2],[27,5.2,Math.PI/2],[23.5,5.2,Math.PI/2]])('missie 2 gebruikt het echte wegdek bij %s,%s',(x,z,h)=>{const s=pose(x,z,h);s.mission!.index=3;expect(mission2RoadPosition(s).side).toBe('uit');const before=structuredClone(s);monitorDriving(before,s,ROUTES[2]);expect(s.mission!.events.filter(e=>e.code.includes('LANE'))).toEqual([]);});
it('gras en het trottoir buiten de bocht blijven een echte afwijking',()=>{expect(mission2RoadPosition(pose(6,7,Math.PI/4)).onRoad).toBe(false);expect(mission2RoadPosition(pose(12,5.7,Math.PI/2)).onRoad).toBe(false);});
it('de tegenstrook blijft bewaakt buiten het kruispunt',()=>{expect(mission2RoadPosition(pose(-1.6,12)).wrongLane).toBe(true);expect(mission2RoadPosition(pose(12,-1.6,Math.PI/2)).wrongLane).toBe(true);});
it('een oude lijnmelding verdwijnt uit het rijbeeld zodra de positie hersteld is, maar blijft in het rapport',()=>{const before=pose(12,5.7,Math.PI/2),s=structuredClone(before);monitorDriving(before,s,ROUTES[2]);expect(s.mission!.events).toHaveLength(1);const events=s.mission!.events;expect(liveFeedback(events,s.clock,{speedKmh:3.6,limit:30,laneActive:true})).toHaveLength(1);expect(liveFeedback(events,s.clock,{speedKmh:3.6,limit:30,laneActive:false})).toEqual([]);expect(events).toHaveLength(1);});

it('meer dan 1,25 m van de blauwe lijn mag zolang de auto op de eigen rijbaan blijft',()=>{const s=pose(12,3,Math.PI/2);s.mission!.index=3;expect(Math.abs(routePosition(s,ROUTES[2]).offset)).toBeGreaterThan(1.25);expect(mission2RoadPosition(s)).toMatchObject({onRoad:true,wrongLane:false});const before=structuredClone(s);monitorDriving(before,s,ROUTES[2]);expect(s.mission!.events).toEqual([]);});
