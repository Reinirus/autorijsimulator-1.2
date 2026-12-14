import {cityVehicle,animateCityVehicle} from '../world/city-vehicles';
import {ResponseView} from '../emergency/view';
import {buildStreetLamps} from '../world/night-fixtures';
import {buildParkingRoad} from '../world/parking';
import {Atmosphere} from '../world/atmosphere';
import {buildLandscape,animateLandscape} from '../world/landscape';
import {detailWorld} from '../world/detail';
import {detailedBike,animateRoadUser,roadUserHeight} from '../world/road-users';
import {makePlayerCar} from './player-car';
import {COURSES} from '../missions/advanced-course';
import {configureCourseVisibility} from '../world/advanced';
import {SIGNAL_HEIGHTS,updateSignalHeads} from '../world/signals';
import {buildMissionRoad} from '../world/missions';
import {buildScenarioRoad,disposeGroup} from '../world/scenarios';
import {SCENARIOS} from '../scenarios/catalog';
import {copyMirrorPixels} from '../displays/pixels';
import * as THREE from 'three';
import {buildWorld,makeCar,makeBike,makePedestrian} from '../world/geometry';
import {makeMirrors,updateMirrorCameras} from '../displays/mirrors';
import {DEFAULT_CALIBRATION,panels,type Calibration,type Side} from '../displays/config';
import {configureCamera} from '../displays/cameras';
import type {WorldState} from '../core/state';
export class DrivingView{
 private responseView:ResponseView|null=null;private responseKey='';
 private atmosphere=new Atmosphere();
 private lastFrameKey='';
 readonly profile={frames:0,mirrorRenderMs:0,readbackMs:0,copyMs:0,paintMs:0};
 readonly renderer:THREE.WebGLRenderer;private scene:THREE.Scene;private camera:THREE.PerspectiveCamera;
 private sideCameras={links:new THREE.PerspectiveCamera(72,1,.08,180),rechts:new THREE.PerspectiveCamera(72,1,.08,180)};
 private mirrorBuffers:Partial<Record<'links'|'rechts'|'binnen',{pixels:Uint8Array;image:ImageData}>>={};
 private mirrors=makeMirrors();private targets:Record<'links'|'rechts'|'binnen',THREE.WebGLRenderTarget>;
 private actorPool=new Map<string,THREE.Group>();private scenarioRoad:THREE.Group|null=null;private scenarioId='';private red!:THREE.Mesh;private yellow!:THREE.Mesh;private green!:THREE.Mesh;
 private continuousGround!:THREE.Mesh;
 private baseWorld=new THREE.Group();private landscape:THREE.Group|null=null;
 private playerCar:THREE.Group;
 private ball=new THREE.Group();
 private exteriorCamera=new THREE.PerspectiveCamera(56,1,.1,180);
 private reverseMaterial=new THREE.MeshBasicMaterial({color:'#696e73'});
 private brakeMaterial=new THREE.MeshBasicMaterial({color:'#861821'});
 constructor(canvas:HTMLCanvasElement){
 this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 this.scene=new THREE.Scene();buildWorld(this.scene);detailWorld(this.scene);for(const object of [...this.scene.children])this.baseWorld.add(object);this.scene.add(this.baseWorld);
 // Keep the ground near the camera: a 20-km triangle can occlude roads through depth precision loss.
 // A 600-m tile follows the car and extends beyond the 180-m camera range.
 const ground=this.continuousGround=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshLambertMaterial({color:'#80a46e'}));ground.name='continuous-ground';ground.rotation.x=-Math.PI/2;ground.position.y=-.2;this.scene.add(ground);
 this.scene.add(this.atmosphere.group);
 this.camera=new THREE.PerspectiveCamera(72,1,.08,180);
 this.playerCar=makePlayerCar(this.reverseMaterial,this.brakeMaterial);
 const ballBody=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),new THREE.MeshLambertMaterial({color:'#ff9d20'}));this.ball.add(ballBody);for(const h of [0,Math.PI/2]){const stripe=new THREE.Mesh(new THREE.TorusGeometry(.181,.012,5,20),new THREE.MeshLambertMaterial({color:'#142b58'}));stripe.rotation.y=h;this.ball.add(stripe);}this.ball.name='practice-ball';this.ball.visible=false;this.scene.add(this.ball);
 this.playerCar.visible=false;
 this.scene.add(this.playerCar);
 this.targets={links:new THREE.WebGLRenderTarget(320,190),rechts:new THREE.WebGLRenderTarget(320,190),binnen:new THREE.WebGLRenderTarget(320,190)};
 for(const [n,c] of [['rood','#fb2939'],['oranje','#fcb02e'],['groen','#36e16b']] as const){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.21,12,12),new THREE.MeshBasicMaterial({color:c}));mesh.position.set(5.6,SIGNAL_HEIGHTS[n],3.8);this.scene.add(mesh);if(n==='rood')this.red=mesh;else if(n==='oranje')this.yellow=mesh;else this.green=mesh;}

 }
 render(s:WorldState,mirrorElements:Record<'links'|'rechts'|'binnen',HTMLCanvasElement>|null,options:{mode?:'single'|'span';side?:Side;calibration?:Calibration;exterior?:boolean}={}):void {
 const {vehicle:v}=s;this.continuousGround.position.set(v.x,-.2,v.z);const config=options.calibration??DEFAULT_CALIBRATION;
 // Keep the last real image when nothing changed: pause/dialogs must not keep the GPU busy.
 const frameKey=JSON.stringify([s.response?.phase,s.response?.ticket,s.response?.units,s.parking?.kind,s.environment,s.clock,s.vehicle,s.gear,s.indicator,s.input.brake,s.light,s.scenario?.id,s.mission?.id,s.course?.serviceRoute,s.course?.seed,options,this.renderer.domElement.clientWidth,this.renderer.domElement.clientHeight]);if(frameKey===this.lastFrameKey)return;this.lastFrameKey=frameKey;
 this.playerCar.position.set(v.x,0,v.z);
 this.playerCar.rotation.y=-v.heading;
 this.reverseMaterial.color.set(s.gear==='R'?'#ffffff':'#696e73');
 this.brakeMaterial.color.set(s.input.brake?'#ff2828':'#861821');
 configureCourseVisibility(this.scene,s.mission?.id===8||s.mission?.id===10&&(s.course?.visibility??140)<140?COURSES[8]:undefined,s.course?.visibility??140);

 this.baseWorld.visible=!s.parking&&(!s.mission||s.mission.id<3);
 this.renderer.setPixelRatio(Math.min(devicePixelRatio,config.pixelRatio));
 this.camera.position.set(v.x+.35*Math.sin(v.heading),1.55,v.z-.35*Math.cos(v.heading));this.camera.rotation.order='YXZ';this.camera.rotation.set(-.03,-v.heading,0);
 updateMirrorCameras(this.mirrors,v);
 const id=s.parking?'parking-'+s.parking.kind:s.mission?'mission-'+s.mission.id+(s.course?.serviceRoute?'-service':'')+(s.response?'-response':''):s.scenario?.id??'';if(id!==this.scenarioId){if(this.scenarioRoad)disposeGroup(this.scenarioRoad);this.scenarioRoad=s.parking?buildParkingRoad(s.parking.kind):s.mission?buildMissionRoad(s.mission.id,Boolean(s.course?.serviceRoute)):id?buildScenarioRoad(s.scenario!.id):null;if(this.scenarioRoad){detailWorld(this.scenarioRoad);this.scene.add(this.scenarioRoad);}if(this.landscape)disposeGroup(this.landscape);this.landscape=buildLandscape(s.mission?.id??1,Boolean(s.course?.serviceRoute),Boolean(s.parking),s.response?.path);this.landscape.add(buildStreetLamps(s.mission?.id??1,Boolean(s.course?.serviceRoute),Boolean(s.parking)));this.scene.add(this.landscape);this.scenarioId=id;}
 if(!this.landscape){this.landscape=buildLandscape(s.mission?.id??1);this.landscape.add(buildStreetLamps(s.mission?.id??1));this.scene.add(this.landscape);}animateLandscape(this.landscape,s.clock);
 const responseKey=s.response?s.mission!.id+':'+s.response.start.x+':'+s.response.start.z:'';if(responseKey!==this.responseKey){if(this.responseView)disposeGroup(this.responseView.group);this.responseView=s.response?new ResponseView(s.response):null;if(this.responseView)this.scene.add(this.responseView.group);this.responseKey=responseKey;}if(this.responseView&&s.response)this.responseView.update(s);this.scene.traverse(o=>{if(o.name==='residential-road-end')o.visible=!s.response;});
 this.atmosphere.update(this.scene,s);
 updateSignalHeads(this.scene,s.clock);this.scene.traverse(o=>{if(o.name==='learning-guide')o.visible=s.course?.mode!=='examen';});
 const showLight=!s.parking&&(s.mission&&s.mission.id>=3?false:s.mission?Boolean(s.scenario&&SCENARIOS[s.scenario.id].signal):!s.scenario||SCENARIOS[s.scenario.id].signal);this.scene.traverse(o=>{if(o.name==='traffic-fixture')o.visible=showLight;if(o.name==='speed-sign')o.position.z=s.scenario?30:18;if(o.name.startsWith('cross-lamp-')&&o instanceof THREE.Mesh){const name=o.name.slice(11);(o.material as THREE.MeshBasicMaterial).color.set(name===s.scenario?.crossLight?(name==='rood'?'#fb2939':name==='oranje'?'#fcb02e':'#36e16b'):'#33383b');}});this.red.visible=showLight;this.yellow.visible=showLight;this.green.visible=showLight;
 const ball=s.scenario?.ball;this.ball.visible=!!ball;if(ball){this.ball.position.set(ball.x,.265,ball.z);this.ball.rotation.z=ball.distance/.18;}
 for(const mesh of this.actorPool.values())mesh.visible=false;
 s.actors.forEach((a,i)=>{const key=a.kind+':'+(a.id??i);let mesh=this.actorPool.get(key);if(!mesh){mesh=a.kind==='tram'||a.kind==='bus'||a.kind==='vrachtwagen'?cityVehicle(a.kind):a.kind==='auto'?makeCar('#cf6143'):a.kind==='fietser'?makeBike():a.kind==='brommer'?detailedBike(true):makePedestrian();this.actorPool.set(key,mesh);this.scene.add(mesh);}mesh.visible=true;mesh.scale.setScalar(a.child ? .68 : 1);mesh.position.set(a.x,roadUserHeight(s,a),a.z);mesh.rotation.y=-a.heading;animateRoadUser(mesh,s.clock,a.speed,a.progress);animateCityVehicle(mesh,a.kind,s.clock,a.progress);if(a.child){const leg=mesh.getObjectByName('walking-leg-right');const kick=s.scenario?.ball?.triggeredAt;if(leg)leg.rotation.x=kick!=null&&s.clock-kick<.5?-Math.sin((s.clock-kick)*Math.PI*2)*.7:Math.sin(s.clock*2)*.05;}});
 for(const [name,mesh] of [['rood',this.red],['oranje',this.yellow],['groen',this.green]] as const){(mesh.material as THREE.MeshBasicMaterial).color.set(name===s.light?(name==='rood'?'#fb2939':name==='oranje'?'#fcb02e':'#36e16b'):'#33383b');}
 const probe=import.meta.env.DEV?new URLSearchParams(location.search).get('mirrorProbe'):null;
 if(mirrorElements&&probe!=='off')for(const name of ['links','rechts','binnen'] as const){const stage=performance.now(),target=this.targets[name];this.renderer.setRenderTarget(target);this.renderer.render(this.scene,this.mirrors[name]);
 this.profile.mirrorRenderMs+=performance.now()-stage;
 // MVP GPU readback. X-flip approximates a real mirror; it is not optically calibrated.
 if(probe==='render')continue;const ctx=mirrorElements[name].getContext('2d');if(ctx){const w=target.width,h=target.height;const buffer=this.mirrorBuffers[name]??={pixels:new Uint8Array(w*h*4),image:ctx.createImageData(w,h)};let t=performance.now();this.renderer.readRenderTargetPixels(target,0,0,w,h,buffer.pixels);this.profile.readbackMs+=performance.now()-t;if(probe==='read')continue;t=performance.now();copyMirrorPixels(buffer.pixels,buffer.image.data,w,h);this.profile.copyMs+=performance.now()-t;if(probe==='copy')continue;t=performance.now();ctx.putImageData(buffer.image,0,0);this.profile.paintMs+=performance.now()-t;}
 }
 this.profile.frames++;this.renderer.domElement.dataset.mirrorProfile=JSON.stringify(this.profile);
 this.renderer.setRenderTarget(null);const width=this.renderer.domElement.clientWidth,height=this.renderer.domElement.clientHeight;
 if(width&&height){const ratio=Math.min(devicePixelRatio,config.pixelRatio);const w=Math.floor(width*ratio),h=Math.floor(height*ratio);if(this.renderer.domElement.width!==w||this.renderer.domElement.height!==h)this.renderer.setSize(width,height,false);
 this.renderer.setScissorTest(false);this.renderer.setViewport(0,0,width,height);this.renderer.clear();
 const views=options.mode==='span'?panels(width,config):[{side:options.side??'midden',x:0,width}];
 for(const panel of views){const camera=panel.side==='midden'?this.camera:this.sideCameras[panel.side];const gap=options.mode==='span'?Math.min(config.bezel,panel.width/4):0;const pw=Math.max(1,panel.width-gap);
 configureCamera(camera,v,panel.side,config,pw/height);
 const exterior=options.exterior===true&&panel.side==='midden';
 if(exterior){
  this.exteriorCamera.position.set(v.x-5*Math.sin(v.heading),2.9,v.z+5*Math.cos(v.heading));
  this.exteriorCamera.lookAt(v.x,.8,v.z);
  this.exteriorCamera.aspect=pw/height;
  this.exteriorCamera.updateProjectionMatrix();
 }
 this.renderer.setViewport(panel.x+gap/2,0,pw,height);
 this.renderer.setScissor(panel.x+gap/2,0,pw,height);
 this.renderer.setScissorTest(true);
 this.playerCar.visible=exterior;
 try{this.renderer.render(this.scene,exterior?this.exteriorCamera:camera);}
 finally{this.playerCar.visible=false;}
 }
 this.renderer.setScissorTest(false);this.renderer.setViewport(0,0,width,height);
 }
 }
 dispose(){this.scene.traverse(object=>{if(object instanceof THREE.Mesh){object.geometry.dispose();const materials=Array.isArray(object.material)?object.material:[object.material];for(const m of materials){if('map' in m)(m.map as THREE.Texture|null)?.dispose();m.dispose();}}});for(const t of Object.values(this.targets))t.dispose();this.renderer.dispose();}
}
