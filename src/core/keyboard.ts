import type {InputState} from './state';
import {DEFAULT_INPUT} from './state';
export const KEY_MAP:Record<string,keyof InputState>={arrowup:'throttle',w:'throttle',arrowdown:'brake',z:'brake',s:'brake',' ':'brake',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
export class Keyboard{
 private pressed=new Set<string>();private manualGear=false;
 useManualGear():void{this.manualGear=true;}
 resetGearMode():void{this.manualGear=false;}
 drivingInput(speed:number,gear:'D'|'R'):{input:InputState;gear:'D'|'R'}{
  const input=this.snapshot(),reverse=this.pressed.has('arrowdown')||this.pressed.has('z'),forward=this.pressed.has('arrowup')||this.pressed.has('w');
  if(this.pressed.has('s')||this.pressed.has(' ')||reverse&&forward)return {input:{...input,throttle:false,brake:true},gear};
  if(reverse){this.manualGear=false;return speed>.12?{input:{...input,throttle:false,brake:true},gear}:{input:{...input,throttle:true,brake:false},gear:'R'};}
  if(forward&&!this.manualGear)return speed<-.12?{input:{...input,throttle:false,brake:true},gear}:{input:{...input,throttle:true,brake:false},gear:'D'};
  return {input,gear};
 }
 key(key:string,down:boolean):void {const k=key.toLowerCase();if(!(k in KEY_MAP))return;if(down)this.pressed.add(k);else this.pressed.delete(k);}
 clear():void{this.pressed.clear();}
 snapshot():InputState {const i={...DEFAULT_INPUT};for(const k of this.pressed){i[KEY_MAP[k]]=true;}return i;}
}
