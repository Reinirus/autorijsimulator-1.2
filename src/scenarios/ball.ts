import {overlapBodies} from '../traffic/geometry';
import type {WorldState} from '../core/state';
import type {ScenarioDefinition,TrafficEvidence} from './model';

// Own deterministic training exercise. Children remain on the pavement.
export function ballState(base:WorldState,def:ScenarioDefinition):WorldState {
 return {...base,vehicle:{...base.vehicle,...def.spawn},light:'groen',actors:[
  {id:'bal-kind-1',kind:'voetganger',child:true,x:5.2,z:10,heading:-Math.PI/2,speed:0},
  {id:'bal-kind-2',kind:'voetganger',child:true,x:5.8,z:12,heading:0,speed:0}],
  scenario:{id:'bal',phase:'naderen',events:[],decision:{action:'doorgaan',ruleIds:[],reason:'Nader de spelende kinderen rustig.'},startedActors:false,crossed:false,contacts:[],ball:{x:5,z:10,distance:0,triggeredAt:null,brakedAt:null,stopAt:null,contact:false,cleared:false}}};
}
export function advanceBall(previous:WorldState,next:WorldState,dt:number):WorldState {
 const old=previous.scenario!,ball={...old.ball!},runtime={...old,ball,events:[...old.events]};next={...next,scenario:runtime,light:'groen'};
 const emit=(code:string,message:string,facts:string[],alternative:string,category:TrafficEvidence['category']='waarneming')=>{if(!runtime.events.some(e=>e.code===code))runtime.events.push({time:next.clock,scenarioId:'bal',code,category,ruleIds:[],message,facts,alternative});};
 if(ball.triggeredAt===null&&next.vehicle.z<=25){ball.triggeredAt=next.clock;runtime.startedActors=true;emit('BALL_REVEAL','Een bal rolt vanaf de spelende kinderen de weg op.',[`snelheid ${(next.vehicle.speed*3.6).toFixed(1)} km/u`,`afstand tot balbaan ${(next.vehicle.z-1.58-10).toFixed(2)} m`],'Laat gas los en rem wanneer nodig. Houd rekening met een kind dat de bal kan volgen.');}
 if(ball.triggeredAt!==null){
  ball.distance=Math.min(10,ball.distance+2*dt);ball.x=5-ball.distance;ball.cleared=ball.distance>=10;
  if(ball.brakedAt===null&&(next.input.brake||next.input.emergency)){ball.brakedAt=next.clock;emit('BALL_BRAKE','Remreactie op de rollende bal gemeten.',[`reactietijd ${(next.clock-ball.triggeredAt).toFixed(2)} s`,`bediening ${next.input.emergency?'noodstop':'rem'}`],'Dit meet alleen rembediening, geen kijkgedrag.');}
  const dx=ball.x-next.vehicle.x,dz=ball.z-next.vehicle.z,c=Math.cos(next.vehicle.heading),s=Math.sin(next.vehicle.heading);
  if(!ball.contact&&Math.abs(dx*c+dz*s)<.98&&Math.abs(dx*s-dz*c)<1.76){ball.contact=true;emit('BALL_CONTACT','De gemodelleerde auto raakte de bal.',[`bal x=${ball.x.toFixed(2)} m, z=${ball.z.toFixed(2)} m`],'Verminder eerder snelheid en houd ruimte om te stoppen. De kinderen staan op de stoep; dit is geen botsing met een kind.','advies');}
  if(ball.stopAt===null&&Math.abs(next.vehicle.speed)<.01){ball.stopAt=next.clock;const before=next.vehicle.z-1.58*Math.cos(next.vehicle.heading)>10;emit('BALL_STOP',before?'Stilstand vóór de baan van de bal geregistreerd.':'Stilstand voorbij de baan van de bal geregistreerd.',[`tijd sinds bal ${(next.clock-ball.triggeredAt).toFixed(2)} s`,`voertuig z=${next.vehicle.z.toFixed(2)} m`],'Controleer of de weg vrij is voordat je verder rijdt.');}
  runtime.phase=ball.cleared?'oversteken':'wachten';runtime.decision={action:ball.cleared?'doorgaan':'stop',ruleIds:[],reason:ball.cleared?'De bal is van de weg. Controleer de kinderen en rijd rustig verder.':'Bal op de weg — laat gas los en rem. Noodstop: spatie of E.'};
  if(next.vehicle.z<0){runtime.phase='afgerond';runtime.decision.reason='Oefening afgerond. Bekijk de gemeten remreactie bij de observaties.';next.running=false;next.vehicle={...next.vehicle,speed:0};}
 }
 for(const actor of next.actors){if(overlapBodies(next.vehicle,actor)){emit('CHILD_CONTACT_'+actor.id,'De gemodelleerde auto raakte de contour van een kind op de stoep.',[`voertuig x=${next.vehicle.x.toFixed(2)} m, z=${next.vehicle.z.toFixed(2)} m`],'Stop veilig en houd de auto op de rijbaan. Dit is geometrische oefenfeedback, geen schuldvaststelling.','advies');const wasTouching=overlapBodies(previous.vehicle,actor),before=Math.hypot(previous.vehicle.x-actor.x,previous.vehicle.z-actor.z),after=Math.hypot(next.vehicle.x-actor.x,next.vehicle.z-actor.z);if(!wasTouching||after<=before)next.vehicle={...previous.vehicle,speed:0};}}
 return next;
}
