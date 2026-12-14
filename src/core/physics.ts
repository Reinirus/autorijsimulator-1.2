import type {InputState,VehicleState} from './state';
export const VEHICLE={acceleration:2.6,braking:6,emergencyBraking:9,drag:0.55,maxSpeed:18,steerRate:0.85,maxSteer:0.52,wheelBase:2.5} as const;
export function integrateVehicle(v:VehicleState,input:InputState,dt:number,gear:'D'|'R'='D',cruiseTarget?:number,maxForwardSpeed:number=VEHICLE.maxSpeed):VehicleState {
 if(!(dt>0 && dt<=0.1)) throw new Error('Ongeldige fysicastap');
 // Steering remains available for parking; lateral acceleration limits fast turns.
 const maxAngle=Math.min(VEHICLE.maxSteer,Math.atan(3.2*VEHICLE.wheelBase/Math.max(1,v.speed*v.speed)));
 const target=(Number(input.right)-Number(input.left))*maxAngle;
 const normalRate=target===0?1.15:VEHICLE.steerRate;
 const rate=Math.abs(v.speed)>8?Math.min(normalRate,maxAngle/(target===0?.25:.35)):normalRate;
 const delta=Math.max(-rate*dt,Math.min(rate*dt,target-v.steering));
 const direction=gear==='R'?-1:1;
 const magnitude=Math.abs(v.speed);
 const braking=input.brake||input.emergency||v.speed*direction<0;
 let force=(input.throttle&&!braking?VEHICLE.acceleration:0)-(braking?(input.emergency?VEHICLE.emergencyBraking:VEHICLE.braking):0)-(magnitude>0?VEHICLE.drag:0);
 if(cruiseTarget!==undefined&&gear==='D'&&!input.throttle&&!braking)force=Math.max(-VEHICLE.braking,Math.min(VEHICLE.acceleration-VEHICLE.drag,(cruiseTarget-magnitude)/dt));
 const speed=(v.speed*direction<0?Math.sign(v.speed):direction)*Math.max(0,Math.min(gear==='R'?3:maxForwardSpeed,magnitude+force*dt))||0;
 const actualMaxAngle=Math.min(maxAngle,Math.atan(3.2*VEHICLE.wheelBase/Math.max(1,speed*speed)));
 const steering=Math.max(-actualMaxAngle,Math.min(actualMaxAngle,v.steering+delta));
 const mid=(v.speed+speed)/2;
 const heading=v.heading + (mid/VEHICLE.wheelBase)*Math.tan(steering)*dt;
 return {x:v.x+Math.sin(heading)*mid*dt,z:v.z-Math.cos(heading)*mid*dt,heading,speed,steering};
}
