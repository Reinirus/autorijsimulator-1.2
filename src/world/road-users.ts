import type {WorldState,Actor} from '../core/state';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makePlayerCar} from '../renderer/player-car';
function mergeStatic(group:THREE.Group){group.updateMatrixWorld(true);const sets=new Map<THREE.Material,THREE.BufferGeometry[]>();for(const o of [...group.children])if(o instanceof THREE.Mesh&&!Array.isArray(o.material)){let a=sets.get(o.material);if(!a){a=[];sets.set(o.material,a);}const geo=o.geometry.clone().applyMatrix4(o.matrix);geo.deleteAttribute('uv');a.push(geo.index?geo.toNonIndexed():geo);o.removeFromParent();o.geometry.dispose();}for(const [material,list] of sets){const geometry=mergeGeometries(list,false);if(geometry){const mesh=new THREE.Mesh(geometry,material);mesh.name=material.name;group.add(mesh);}list.forEach(g=>g.dispose());}}
export function detailedCar(color:string){const g=makePlayerCar(new THREE.MeshBasicMaterial({color:'#ddd'}),new THREE.MeshBasicMaterial({color:'#ff263b'}),color);mergeStatic(g);visibilityKit(g,'auto');return g;}
function tube(g:THREE.Group,a:number[],b:number[],radius:number,material:THREE.Material){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),delta=w.clone().sub(v),mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,delta.length(),7),material);mesh.position.copy(v.add(w).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());g.add(mesh);}
const paint=(color:string)=>new THREE.MeshLambertMaterial({color});
function face(x:number,y:number,z:number):THREE.Group {
 const g=new THREE.Group();g.name='human-face';g.position.set(x,y,z);
 const feature=(name:string,px:number,py:number,pz:number,r:number,color:string,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),paint(color));m.name=name;m.position.set(px,py,pz);m.scale.set(sx,sy,sz);g.add(m);};
 for(const side of [-1,1]){feature('eye-white',side*.059,.028,-.138,.032,'#fff5e8',1,.8,.45);feature('eye-pupil',side*.059,.027,-.152,.015,'#26343b',.8,1,.45);feature('ear',side*.153,0,0,.038,'#dca985',.5,1,.65);feature('eyebrow',side*.059,.067,-.133,.033,'#503c30',1,.2,.4);}
 feature('nose',0,-.015,-.163,.035,'#c98e6b',.7,1,1);feature('mouth',0,-.065,-.14,.043,'#854b45',1,.2,.3);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.162,12,8,0,Math.PI*2,0,Math.PI*.35),paint('#503c30'));hair.name='hair';g.add(hair);return g;
}
export function detailedPedestrian(){
 const g=new THREE.Group(),clothes=paint('#bd5269'),jeans=paint('#314a69'),skin=paint('#dca985'),shoe=paint('#30363c');
 const chest=new THREE.Mesh(new THREE.CapsuleGeometry(.18,.48,4,10),clothes);chest.position.y=1.12;g.add(chest);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),skin);head.position.set(0,1.62,-.015);g.add(head,face(0,1.62,-.015));
 for(const side of [-1,1]){
  const name=side<0?'left':'right',arm=new THREE.Group();arm.name='walking-arm-'+name;arm.userData.walkPhase=side<0?0:.5;arm.position.set(side*.18,1.33,0);tube(arm,[0,0,0],[side*.09,-.41,-.05],.065,clothes);g.add(arm);
  const leg=new THREE.Group();leg.name='walking-leg-'+name;leg.userData.walkPhase=side<0?0:.5;leg.position.set(side*.105,.995,0);tube(leg,[0,0,0],[0,-.4,0],.075,jeans);
  const knee=new THREE.Group();knee.name='walking-knee';knee.position.y=-.4;tube(knee,[0,0,0],[0,-.4,0],.07,jeans);
  const ankle=new THREE.Group();ankle.name='walking-ankle';ankle.position.y=-.4;
  const foot=new THREE.Mesh(new THREE.BoxGeometry(.14,.11,.27),shoe);foot.name='walking-foot-'+name;foot.position.set(0,-.055,-.055);ankle.add(foot);knee.add(ankle);leg.add(knee);g.add(leg);
 }
 mergeStatic(g);visibilityKit(g,'voetganger');return g;
}
export function detailedBike(scooter=false){const g=new THREE.Group(),metal=paint('#98a7af'),dark=paint('#232d33'),blue=paint('#2a678b'),skin=paint('#d9ab86');
 for(const z of [-.67,.67]){const wheel=new THREE.Group();wheel.name='rolling-wheel';wheel.position.set(0,scooter?.33:.38,z);const tyre=new THREE.Mesh(new THREE.TorusGeometry(scooter?.25:.34,scooter?.075:.038,8,20),dark);tyre.rotation.y=Math.PI/2;wheel.add(tyre);for(let i=0;i<6;i++){const a=i*Math.PI/3;tube(wheel,[0,0,0],[0,Math.sin(a)*.3,Math.cos(a)*.3],.009,metal);}mergeStatic(wheel);g.add(wheel);}
 for(const [a,b] of [[[0,.4,.67],[0,.85,.13]],[[0,.85,.13],[0,.48,0]],[[0,.48,0],[0,.4,.67]],[[0,.48,0],[0,.94,-.5]],[[0,.85,.13],[0,.94,-.5]],[[0,.94,-.5],[0,.38,-.67]],[[0,.94,-.5],[0,1.1,-.58]],[[0,1.1,-.58],[-.25,1.1,-.58]],[[0,1.1,-.58],[.25,1.1,-.58]]] as number[][][])tube(g,a,b,.032,blue);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(.25,.07,.38),dark);seat.position.set(0,.94,.18);g.add(seat);
 if(scooter){const body=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.65,4,10),blue);body.rotation.x=Math.PI/2;body.position.set(0,.5,.15);g.add(body);const shield=new THREE.Mesh(new THREE.SphereGeometry(.31,10,8),blue);shield.scale.set(1,1.6,.3);shield.position.set(0,.7,-.45);g.add(shield);const plate=new THREE.Mesh(new THREE.BoxGeometry(.18,.13,.025),paint('#f2c334'));plate.position.set(0,.5,.98);g.add(plate);}
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.4,4,10),paint(scooter?'#6a7382':'#d6a53c'));torso.position.set(0,1.27,.1);torso.rotation.x=-.25;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),skin);head.position.set(0,1.67,-.1);g.add(head,face(0,1.67,-.1));if(scooter){const helmet=new THREE.Mesh(new THREE.SphereGeometry(.18,12,10,0,Math.PI*2,0,Math.PI*.65),paint('#edf0ee'));helmet.position.copy(head.position);g.add(helmet);}
 for(const s of [-1,1]){tube(g,[s*.14,1.4,-.01],[s*.23,1.1,-.58],.05,skin);tube(g,[s*.1,1,.18],[s*.16,.67,-.12],.075,paint('#34506c'));tube(g,[s*.16,.67,-.12],[s*.16,.34,.1],.06,paint('#34506c'));}
 mergeStatic(g);visibilityKit(g,scooter?'brommer':'fietser');g.userData.groundOffset=.095;g.scale.z=scooter?.85:.8;return g;
}
export function animateRoadUser(g:THREE.Group,clock:number,speed:number,travelled?:number){
 const previous=g.userData.walkClock as number|undefined;
 if(previous!==undefined&&clock<previous)g.userData.walkDistance=0;
 g.userData.walkDistance=(g.userData.walkDistance??0)+Math.abs(speed)*Math.min(.2,Math.max(0,clock-(previous??clock)));g.userData.walkClock=clock;
 const distance=travelled??g.userData.walkDistance,amplitude=Math.min(1,Math.abs(speed)/.8),phase=distance/1.2;
 g.traverse(o=>{
  const t=((phase+(o.userData.walkPhase??0))%1+1)%1;
  if(o.name.startsWith('walking-leg-')){
   // Alternate swing and stance. Keep the existing .085 m road contact height; knees lift only the swinging foot.
   const swing=t<.5,u=swing?t*2:(t-.5)*2,z=(swing?.3*Math.cos(Math.PI*u):-.3+.6*u)*amplitude,lift=swing?.11*Math.sin(Math.PI*u)*amplitude:0;
   o.position.y=.995-.07*amplitude;const drop=o.position.y-.085-.11-lift,length=.4,d=Math.min(.799999,Math.hypot(drop,z)),bend=Math.acos(d/(2*length));
   const hip=Math.atan2(-z,drop)+bend,knee=o.getObjectByName('walking-knee')!,ankle=o.getObjectByName('walking-ankle')!;
   o.rotation.x=hip;knee.rotation.x=-2*bend;ankle.rotation.x=-(hip+knee.rotation.x);
  }
  if(o.name.startsWith('walking-arm-'))o.rotation.x=-Math.sin(t*Math.PI*2)*.3*amplitude;
  if(o.name==='rolling-wheel')o.rotation.x=clock*speed/.34;
 });
}

export function roadUserHeight(s:WorldState,a:Actor):number {
 const base=!s.mission||s.mission.id<3,bike=a.kind==='fietser'||a.kind==='brommer';
 if(base&&Math.abs(a.z)>5&&a.x>4.1&&a.x<5.3)return bike?.21:.12;
 return bike?.095:0;
}

function visibilityKit(g:THREE.Group,kind:string){
 const kit=new THREE.Group();kit.name='road-user-visibility';g.add(kit);const materials=new Map<string,THREE.MeshBasicMaterial>();
 const patch=(name:string,x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>{let material=materials.get(name+color);if(!material){material=new THREE.MeshBasicMaterial({color});material.name=name;materials.set(name+color,material);}const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.name=name;m.position.set(x,y,z);kit.add(m);};
 if(kind==='auto'){for(const side of [-1,1]){patch('npc-headlamp',side*.56,.76,-1.965,.34,.14,.035,'#fff5ce');patch('npc-tail-lamp',side*.656,.805,1.98,.2,.08,.03,'#ff263b');}}
 else {if(kind!=='voetganger'){patch('npc-headlamp',0,1.02,-.72,.12,.1,.09,'#fff5ce');patch('npc-tail-lamp',0,.78,.85,.11,.08,.06,'#ff263b');for(const z of [-.67,.67])for(const side of [-1,1])patch('wheel-reflector',side*.065,.4,z,.025,.08,.13,'#f8cb42');}
 // Front, rear and side bands, including children scaled with their parent.
 for(const z of [-.18,.27]){patch('reflective-clothing',0,1.25,z,.3,.065,.025,'#edf6c7');for(const x of [-.11,.11])patch('reflective-clothing',x,1.34,z,.035,.23,.025,'#efff75');}
 for(const side of [-1,1])patch('reflective-clothing',side*.18,1.25,.04,.025,.065,.32,'#edf6c7');}
 mergeStatic(kit);
}
