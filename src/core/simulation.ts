import {responseState,enterResponseExtension,updateResponse,advanceResponseTrip,payPracticeTicket} from '../emergency/runtime';
import {residentialBoundary} from '../missions/residential-progress';
import {parkingState,advanceParking,type ParkingKind} from '../missions/parking';
import {constrainLandscape} from '../environment/collision';
import {cruiseTargetKmh} from './cruise';
import {canRefuel} from '../missions/service-trip';
import type {Difficulty} from '../missions/advanced-course';
import {scenarioState,advanceScenario} from '../scenarios/runtime';
import {routeState,advanceRoute,activeRoute,encounterCount} from '../missions/route';
import type {ScenarioId} from '../scenarios/model';
import {initialState,type WorldState,type InputState,DEFAULT_INPUT} from './state';
import {integrateVehicle} from './physics';
import {advanceTraffic} from '../traffic/engine';
export const FIXED_DT=1/60;
export class Simulation{
 state:WorldState=initialState();private accumulator=0;
 selectParking(kind:ParkingKind):void{this.state=parkingState(kind);this.accumulator=0;}
 enableResponse():void{if(this.state.mission){this.state.response=responseState(activeRoute(this.state));this.state.response.requiredEncounters=encounterCount(this.state.mission.id,Boolean(this.state.course?.serviceRoute));if(this.state.course)this.state.course.mode='leren';}}
 payTicket():boolean{return payPracticeTicket(this.state);}
 start():void {if(this.state.response?.phase==='boete')return;if(!this.state.course?.ended&&!this.state.parking?.completed)this.state.running=true;}
 setCruise(targetKmh:number):boolean {if(!this.state.running||this.state.input.brake||this.state.input.emergency||this.state.gear==='R'||this.state.course?.fuel?.phase==='filling'||!Number.isFinite(targetKmh))return false;this.state.cruise={enabled:true,targetKmh:Math.max(5,Math.min(this.state.mission?.id===10?100:60,targetKmh))};return true;}
 cancelCruise():void {if(this.state.cruise)this.state.cruise={...this.state.cruise,enabled:false};}
 stop():void {this.cancelCruise();this.state.running=false;this.state.input={...DEFAULT_INPUT};this.accumulator=0;}
 reset():void {const mode=this.state.course?.mode,response=Boolean(this.state.response);this.state=this.state.parking?parkingState(this.state.parking.kind):this.state.mission?routeState(this.state.mission.id,this.state.course?.difficulty,this.state.course?.serviceRoute):this.state.scenario?scenarioState(this.state.scenario.id):initialState();if(this.state.course)this.state.course.mode=mode;if(response)this.enableResponse();this.accumulator=0;}
 selectMission(id:number,difficulty:Difficulty='rustig',service=false):void {this.state=routeState(id,difficulty,service);this.accumulator=0;}
 refuel():boolean{if(!canRefuel(this.state))return false;this.cancelCruise();this.state.course!.fuel!.phase='filling';this.state.input={...DEFAULT_INPUT,brake:true};this.state.mission!.events.push({time:this.state.clock,scenarioId:'snelweg',encounterId:'m9-tankstop',code:'m9-tankstop:FUEL_START',category:'waarneming',ruleIds:[],message:'Tanken gestart terwijl de auto stilstaat naast de pomp.',facts:['brandstof 20%','gesimuleerde tanktijd 8 s'],alternative:'Wacht tot het tanken klaar is.'});return true;}
 setGear(gear:'D'|'R'):boolean {if(Math.abs(this.state.vehicle.speed)>.12)return false;if(gear==='R')this.cancelCruise();this.state.gear=gear;return true;}
 selectScenario(id:ScenarioId|'demo'):void {this.state=id==='demo'?initialState():scenarioState(id);this.accumulator=0;}
 setInput(input:Partial<InputState>):void {this.state.input={...this.state.input,...input};if(input.brake||input.emergency)this.cancelCruise();}
 private move(s:WorldState,dt:number,target?:number):WorldState {const moved=integrateVehicle(s.vehicle,s.input,dt,s.gear,target,s.mission?.id===10?120/3.6:undefined),boundary=s.response?.phase==='verlenging'?{vehicle:moved,hit:false}:residentialBoundary(s,moved),result=s.parking||s.response?.phase==='verlenging'?{vehicle:moved,hit:false}:constrainLandscape(s,boundary.vehicle);return {...s,clock:s.clock+dt,vehicle:result.vehicle,cruise:(result.hit||boundary.hit)&&s.cruise?{...s.cruise,enabled:false}:s.cruise,sceneryContact:result.hit?{clock:s.clock+dt}:s.sceneryContact};}
 step(dt=FIXED_DT):void {if(!this.state.running)return;if(this.state.input.brake||this.state.input.emergency||this.state.gear==='R'||this.state.course?.fuel?.phase==='filling')this.cancelCruise();const target=this.state.cruise?.enabled?cruiseTargetKmh(this.state)/3.6:undefined;if(this.state.parking){const before=this.state;this.state=advanceParking(before,this.move(before,dt,target),dt);return;}if(this.state.response?.phase==='verlenging'){const before=this.state;this.state=advanceResponseTrip(before,this.move(before,dt,target),dt);return;}if(this.state.mission){const before=this.state.course?.fuel?.phase==='filling'?{...this.state,input:{...DEFAULT_INPUT,brake:true}}:this.state;this.state=advanceRoute(before,this.move(before,dt,target),dt);if(this.state.response){if(this.state.mission!.completed)enterResponseExtension(this.state);else this.state=updateResponse(before,this.state,dt);}if(!this.state.running||this.state.mission!.events.slice(before.mission!.events.length).some(e=>e.code.includes('CONTACT')))this.cancelCruise();return;}if(this.state.scenario){const before=this.state;this.state=advanceScenario(before,this.move(before,dt,target),dt);return;}this.state=this.move(this.state,dt,target);Object.assign(this.state,advanceTraffic(this.state,dt));}
 tick(elapsed:number):void {if(!this.state.running)return;this.accumulator+=Math.min(Math.max(elapsed,0),.15);let count=0;while(this.accumulator>=FIXED_DT&&count<10){this.step();this.accumulator-=FIXED_DT;count++;}}
}
