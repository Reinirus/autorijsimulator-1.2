import type {InputState} from './state';
import {DEFAULT_INPUT} from './state';
export const KEY_MAP:Record<string,keyof InputState>={arrowup:'throttle',w:'throttle',e:'emergency',arrowdown:'brake',z:'brake',s:'brake',' ':'brake',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
export class Keyboard{
 private pressed=new Set<string>();private manualGear=false;private emergencyLatched=false;
 useManualGear():void{this.manualGear=true;}
 resetGearMode():void{this.manualGear=false;this.emergencyLatched=false;}
 emergencyStop():void{this.emergencyLatched=true;for(const k of ['w','arrowup','arrowdown','z'])this.pressed.delete(k);}
 drivingInput(speed:number,gear:'D'|'R'):{input:InputState;gear:'D'|'R'}{
  const input=this.snapshot(),reverse=this.pressed.has('arrowdown')||this.pressed.has('z'),forward=this.pressed.has('arrowup')||this.pressed.has('w');input.emergency=Boolean(input.emergency);
  if(input.emergency||this.emergencyLatched){for(const k of ['w','arrowup','arrowdown','z'])this.pressed.delete(k);this.emergencyLatched=Math.abs(speed)>.001||Boolean(input.emergency);if(this.emergencyLatched)return {input:{...input,throttle:false,brake:true,emergency:true},gear};}
  if(this.pressed.has('s')||this.pressed.has(' ')||reverse&&forward)return {input:{...input,throttle:false,brake:true},gear};
  if(reverse){this.manualGear=false;return speed>.12?{input:{...input,throttle:false,brake:true},gear}:{input:{...input,throttle:true,brake:false},gear:'R'};}
  if(forward&&!this.manualGear)return speed<-.12?{input:{...input,throttle:false,brake:true},gear}:{input:{...input,throttle:true,brake:false},gear:'D'};
  return {input,gear};
 }
 key(key:string,down:boolean):void {const k=key.toLowerCase();if(!(k in KEY_MAP))return;if(down){if(k===' '||k==='e')this.emergencyStop();this.pressed.add(k);}else this.pressed.delete(k);}
 clear():void{this.pressed.clear();}
 snapshot():InputState {const i={...DEFAULT_INPUT};for(const k of this.pressed){i[KEY_MAP[k]]=true;}if(this.pressed.has(' '))i.emergency=true;return i;}
}
