import {it,expect} from 'vitest';
import {Simulation} from '../../src/core/simulation';
import {JOURNEYS,transform} from '../../src/missions/journey-course';
import {poseAt,projection,lengths} from '../../src/missions/advanced-course';
it.each(['rustig','druk'] as const)('zelfstandige rit %s: de voorligger rijdt de toerit op, versnelt en blijft doorrijden terwijl de leerling wacht',difficulty=>{
 const sim=new Simulation();sim.selectMission(10,difficulty);const c=JOURNEYS[10],h=c.parts.find(p=>p.kind==='snelweg')!,plan=c.npcs.find(n=>n.id==='m10-m8-voorligger')!,join=plan.speedChange!.at,ego=poseAt(c.path,h.start-50);Object.assign(sim.state.vehicle,{...ego,speed:0});sim.state.mission!.index=lengths(c.path).findIndex(s=>s>=h.start-50);sim.state.course!.routeS=h.start-50;sim.start();sim.step();const lead=sim.state.actors.find(a=>a.id===plan.id)!;Object.assign(lead,{...poseAt(plan.path,join-8),progress:join-8,speed:4.5});sim.start();
 for(let i=0;i<30*60;i++)sim.step();const first=sim.state.actors.find(a=>a.id===plan.id)!;expect(first.speed).toBeGreaterThan(8);expect(first.progress).toBeGreaterThan(join+220);const oldEnd=transform({x:1.55,z:-57},h.origin,h.heading);expect(Math.hypot(first.x-oldEnd.x,first.z-oldEnd.z)).toBeGreaterThan(80);expect(sim.state.mission!.events.some(e=>e.code.includes('CONTACT'))).toBe(false);
 for(let i=0;i<90*60;i++)sim.step();const after=sim.state.actors.find(a=>a.id===plan.id)!;expect(after.speed).toBeGreaterThan(8);expect(after.progress).toBeGreaterThan(first.progress!+500);expect(projection(c.path,after).s).toBeGreaterThan(h.start+200);
});
