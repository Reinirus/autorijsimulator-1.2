import type {WorldState} from '../core/state';
export class SirenAudio{
 private context:AudioContext|null=null;private tone:OscillatorNode|null=null;private gain:GainNode|null=null;private focused=true;enabled=true;audible=false;get state(){return this.context?.state??'niet gestart';}
 unlock(){if(!this.context){this.context=new AudioContext();this.tone=this.context.createOscillator();this.tone.type='sine';this.gain=this.context.createGain();this.gain.gain.value=0;this.tone.connect(this.gain);this.gain.connect(this.context.destination);this.tone.start();}void this.context.resume().catch(()=>{});}
 update(s:WorldState){if(!this.context||!this.gain||!this.tone)return;const distance=Math.min(Infinity,...(s.response?.units??[]).filter(u=>u.siren&&u.lights).map(u=>Math.hypot(u.x-s.vehicle.x,u.z-s.vehicle.z))),on=this.enabled&&this.focused&&s.running&&!document.hidden&&distance<100;this.audible=on;this.gain.gain.setTargetAtTime(on?.08*Math.max(.1,1-distance/120):0,this.context.currentTime,.08);this.tone.frequency.setTargetAtTime(Math.floor(s.clock*2)%2?660:880,this.context.currentTime,.03);}
 setFocused(focused:boolean){this.focused=focused;if(!focused)this.mute();}
 mute(){this.audible=false;if(this.context&&this.gain)this.gain.gain.setTargetAtTime(0,this.context.currentTime,.03);}
}
