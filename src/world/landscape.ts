import {projection,type Point} from '../missions/advanced-course';
import {sidewalkWalk} from '../environment/housing';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {landscapeLayout,plotLocal,type Landscape,type Plot} from '../environment/layout';
const materialCache=new Map<string,THREE.MeshLambertMaterial>();
function material(color:string){let m=materialCache.get(color);if(!m){m=new THREE.MeshLambertMaterial({color});materialCache.set(color,m);}return m;}
function box(g:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:string){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));m.position.set(x,y,z);g.add(m);return m;}
function ball(g:THREE.Object3D,x:number,y:number,z:number,rx:number,ry:number,rz:number,color:string){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),material(color));m.position.set(x,y,z);m.scale.set(rx,ry,rz);g.add(m);return m;}
function merge(g:THREE.Group,cellSize=0){g.updateMatrixWorld(true);const inverse=g.matrixWorld.clone().invert(),mergedMaterial=new THREE.MeshLambertMaterial({vertexColors:true}),sets=new Map<string,THREE.BufferGeometry[]>(),meshes:THREE.Mesh[]=[];g.traverse(o=>{if(o instanceof THREE.Mesh&&!Array.isArray(o.material)){const at=o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse),key=cellSize?Math.floor(at.x/cellSize)+':'+Math.floor(at.z/cellSize):'all';let list=sets.get(key);if(!list){list=[];sets.set(key,list);}let geo=o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld));geo.deleteAttribute('uv');if(geo.index){const flat=geo.toNonIndexed();geo.dispose();geo=flat;}const color=(o.material as THREE.MeshLambertMaterial).color,colors=[];for(let i=0;i<geo.getAttribute('position').count;i++)colors.push(color.r,color.g,color.b);geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));list.push(geo);meshes.push(o);}});meshes.forEach(o=>{o.geometry.dispose();});g.clear();for(const list of sets.values()){const geometry=mergeGeometries(list,false);if(geometry){const mesh=new THREE.Mesh(geometry,mergedMaterial);mesh.userData.keepAppearance=true;g.add(mesh);}list.forEach(g=>g.dispose());}}
function flower(g:THREE.Object3D,x:number,z:number,color:string,y=.1){box(g,x,y+.23,z,.025,.46,.025,'#427c38');for(let i=0;i<5;i++)ball(g,x+Math.cos(i*1.257)*.09,y+.5,z+Math.sin(i*1.257)*.09,.075,.035,.075,color);ball(g,x,y+.52,z,.05,.03,.05,'#e7c94d');}
function bench(g:THREE.Object3D){for(const x of [-.65,.65]){box(g,x,.24,0,.1,.48,.42,'#424b48');box(g,x,.7,.25,.08,.75,.08,'#424b48');}for(const z of [-.2,0,.2])box(g,0,.5,z,1.85,.08,.17,'#b78353');for(const y of [.8,1.04])box(g,0,y,.27,1.85,.17,.07,'#b78353');}
function tree(g:THREE.Object3D){box(g,0,.85,0,.16,1.7,.16,'#7b5940');for(const [x,y,z] of [[0,1.8,0],[-.35,1.6,.15],[.4,1.7,-.15]])ball(g,x,y,z,.65,.7,.65,'#53874b');}
function animal(kind:Plot['animal'],index:number):THREE.Group {
 const g=new THREE.Group(),body=new THREE.Group(),dog=kind==='dog',horse=kind==='horse',goat=kind==='goat',llama=kind==='llama',color=dog?'#bc8d55':horse?'#946044':goat?'#c3b39a':llama?'#dfcdb5':'#ece9dd',height=dog?.48:goat?.77:horse?1.18:llama?1.16:.98,leg=dog?.35:goat?.53:horse?.95:llama?.85:.65,length=dog?.75:goat?1.05:horse?1.8:llama?1.45:1.75;
 g.name='pasture-animal-'+kind;g.userData.animal=kind;g.userData.phase=index*Math.PI*2/3;
 const headY=height+(llama?.98:horse?.65:goat?.35:.25),headZ=-length*.48;
 ball(body,0,height,0,dog?.24:goat?.3:.46,dog?.25:goat?.31:.48,length/2,color);
 if(llama){ball(body,0,height+.5,-length*.38,.19,.63,.23,color);for(const x of [-.3,.3])for(const z of [-.4,0,.4])ball(body,x,height+.1,z,.23,.36,.25,'#eadcc7');}
 ball(body,0,headY,headZ,dog?.22:goat?.19:.27,dog?.23:llama?.27:goat?.24:.42,dog?.27:llama?.28:goat?.25:.4,color);
 ball(body,0,headY-(horse?.25:llama?.08:.15),-length*.65,dog?.17:goat?.15:.27,dog?.14:.18,dog?.2:goat?.19:.29,kind==='cow'?'#9e9c92':color);
 for(const side of [-1,1]){if(dog)ball(body,side*.19,headY+.04,headZ+.03,.09,.19,.09,'#93683e');else if(goat)ball(body,side*.22,headY+.1,headZ,.15,.065,.07,color);else ball(body,side*.23,headY+(llama?.35:horse?.33:.35),headZ,.075,llama?.25:horse?.22:.12,.08,color);ball(body,side*(dog?.16:goat?.16:.23),headY+.05,headZ-(dog?.11:llama?.15:.2),.034,.04,.025,'#202a27');if(goat){box(body,side*.1,headY+.28,headZ+.03,.045,.36,.045,'#6e655b').rotation.z=side*.22;box(body,0,headY-.26,headZ-.18,.1,.2,.08,'#766858');}}
 if(dog)ball(body,0,headY-.14,-length*.65-.18,.075,.05,.045,'#252620');
 if(kind==='cow')for(const [x,z] of [[-.35,-.3],[.37,.35],[.12,.6]])ball(body,x,height+.17,z,.18,.3,.28,'#38423c');
 if(horse)for(let j=0;j<5;j++)box(body,0,height+.5+j*.08,-length*.28-j*.04,.12,.32,.14,'#3b302b');
 box(body,0,height+.05,length*.57,.09,dog?.3:goat?.18:.55,.09,horse?'#3b302b':color).rotation.x=.7;
 merge(body);g.add(body);
 for(const side of [-1,1])for(const end of [-1,1]){const limb=new THREE.Group();limb.name='animal-leg';limb.userData.phase=side===end?0:Math.PI;limb.position.set(side*(dog?.16:goat?.2:.3),leg+.03,end*length*.33);box(limb,0,-leg/2,0,dog?.09:.13,leg,.13,color);box(limb,0,-leg+.02,-.015,dog?.11:.16,dog?.06:.1,dog?.14:.19,dog?'#6f4a2d':'#3e3933');merge(limb);g.add(limb);}return g;
}
function fence(g:THREE.Object3D,a:{x:number;z:number},b:{x:number;z:number}){const length=Math.hypot(b.x-a.x,b.z-a.z),h=Math.atan2(b.x-a.x,-(b.z-a.z)),segment=new THREE.Group();segment.position.set(a.x,0,a.z);segment.rotation.y=-h;for(let i=0;i<=Math.ceil(length/2);i++)box(segment,0,.75,-length*i/Math.ceil(length/2),.12,1.5,.12,'#92704d');for(const y of [.48,.93,1.32])box(segment,0,y,-length/2,.08,.09,length,'#b08c60');g.add(segment);}
export function buildLandscape(id=1,service=false,parking=false,clearPath?:Point[]):THREE.Group {
 // Materials are owned by this landscape; disposal must not invalidate another view.
 materialCache.clear();const original=landscapeLayout(id,service),cleared=clearPath?original.plots.filter(p=>projection(clearPath,p).distance<Math.hypot(p.w,p.d)/2+7):[],base=clearPath?{...original,plots:original.plots.filter(p=>!cleared.includes(p)),furniture:original.furniture.filter(p=>projection(clearPath,p).distance>7),fences:original.fences.filter(f=>!cleared.some(p=>[f.a,f.b].every(q=>{const v=plotLocal(p,q);return Math.abs(v.x)<=p.w/2+.01&&Math.abs(v.z)<=p.d/2+.01;}))&&[f.a,f.b,{x:(f.a.x+f.b.x)/2,z:(f.a.z+f.b.z)/2}].every(q=>projection(clearPath,q).distance>7))}:original,blocked=parking?base.plots.filter(p=>p.x+p.w/2> -10&&p.x-p.w/2<16&&p.z+p.d/2> -28&&p.z-p.d/2<38):[],layout=parking?{...base,plots:base.plots.filter(p=>!blocked.includes(p)),gardens:[],furniture:base.furniture.filter(p=>p.x< -10||p.x>16||p.z< -28||p.z>38),fences:base.fences.filter(f=>!blocked.some(p=>[f.a,f.b].every(q=>{const v=plotLocal(p,q);return Math.abs(v.x)<=p.w/2+.01&&Math.abs(v.z)<=p.d/2+.01;})))}:base;return buildLandscapeFromLayout(layout,id,parking);
}
export function buildLandscapeFromLayout(layout:Landscape,id=1,parking=false,walk:ReturnType<typeof sidewalkWalk>=parking?null:sidewalkWalk(id)):THREE.Group {
 materialCache.clear();const root=new THREE.Group(),fixed=new THREE.Group();root.name='landscape';root.userData.layout=layout;root.add(fixed);
 for(const garden of layout.gardens){const g=new THREE.Group(),h=garden.home;g.position.set(h.x,0,h.z);g.rotation.y=h.heading;fixed.add(g);
  // The door is at local x=1.45. Leave a broad paved approach clear of planting.
  box(g,1.45,.035,-4.8,1.35,.055,3.2,'#b4afa1');
  for(const bed of garden.beds){box(g,bed.x,.045,bed.z,bed.w,.09,bed.d,'#6e563d');if(bed.kind==='front'){for(const x of [-.6,.6])for(const z of [-.4,.4])flower(g,bed.x+x,bed.z+z,x<0?'#e98ba3':'#f1cb55');}
   else if(bed.x<0){for(const z of [-1,1])ball(g,bed.x,.38,bed.z+z*Math.min(1.4,bed.d*.3),Math.min(.43,bed.w*.4),.42,.55,'#50854b');}
   else {for(const z of [-1,1])flower(g,bed.x,bed.z+z*Math.min(1.4,bed.d*.3),'#b79be1');const t=new THREE.Group();t.position.set(bed.x,0,bed.z);t.scale.setScalar(Math.min(.7,bed.w*.5));tree(t);g.add(t);}}
  box(g,-2.05,.24,-3.7,.6,.48,.6,'#a96846');for(const x of [-2.2,-1.9])flower(g,x,-3.7,'#e68fac',.48);
 }
 for(const f of layout.fences.filter(f=>!parking||Math.max(f.a.x,f.b.x)<-10||Math.min(f.a.x,f.b.x)>16||Math.max(f.a.z,f.b.z)<-28||Math.min(f.a.z,f.b.z)>38))fence(fixed,f.a,f.b);
 for(const p of layout.plots){const plot=new THREE.Group();plot.name='landscape-'+p.kind;plot.position.set(p.x,0,p.z);plot.rotation.y=-p.heading;root.add(plot);
  box(fixed,p.x,-.012,p.z,p.w,.025,p.d,'#80a165').rotation.y=-p.heading;
  if(p.kind==='pasture'){if(id%3===2&&p.animal==='cow'){const dog=animal('dog',2);dog.userData.plot=p;plot.add(dog);}const count=p.animal==='cow'?3:2;for(let i=0;i<count;i++){const a=animal(p.animal,i);a.userData.plot=p;plot.add(a);}}
  else if(p.kind==='garden'){for(const x of [-5,5]){const b=new THREE.Group();b.position.set(x,0,5);b.rotation.y=x<0?-Math.PI/2:Math.PI/2;bench(b);plot.add(b);}for(const x of [-5,0,5])for(const z of [-5,0]){box(plot,x,.06,z,2.4,.12,2.2,'#70513b');for(let i=0;i<12;i++)flower(plot,x+((i%4)-1.5)*.45,z+(Math.floor(i/4)-1)*.55,['#e77da0','#f1bc45','#b38be0'][i%3]);}for(const x of [-6.5,6.5]){const t=new THREE.Group();t.position.set(x,0,-6);tree(t);plot.add(t);}}
  else {const water=new THREE.Mesh(new THREE.CircleGeometry(1,40),material('#568eaa'));water.name='garden-pond';water.rotation.x=-Math.PI/2;water.scale.set(5.2,6.2,1);water.position.y=.04;plot.add(water);for(let i=0;i<32;i++){const a=i*Math.PI/16;ball(plot,5.4*Math.cos(a),.12,6.4*Math.sin(a),.35,.18,.3,'#9b9d8d');}const bridge=new THREE.Group();bridge.name='pond-bridge';for(let x=-5.7;x<=5.7;x+=.3)box(bridge,x,.4,0,.27,.15,1.7,'#b78d59');for(const z of [-.84,.84]){for(let x=-5.5;x<=5.5;x+=1.8)box(bridge,x,.9,z,.1,1.1,.1,'#856645');box(bridge,0,1.38,z,11.8,.1,.09,'#b78d59');}plot.add(bridge);}
 }
 for(const p of layout.furniture){const g=new THREE.Group();g.name='roadside-'+p.kind;g.position.set(p.x,0,p.z);g.rotation.y=-p.heading;fixed.add(g);if(p.kind==='bench')bench(g);else if(p.kind==='tree')tree(g);else if(p.kind==='shrub')for(const x of [-.35,0,.35])ball(g,x,.45,0,.45,.5,.5,'#4e7a43');else {if(p.kind==='planter'){const pot=new THREE.Mesh(new THREE.CylinderGeometry(.36,.25,.5,8),material('#b9684b'));pot.position.y=.25;g.add(pot);}else box(g,0,.06,0,1.2,.12,1.5,'#70513b');for(let i=0;i<5;i++)flower(g,Math.cos(i*1.257)*.2,Math.sin(i*1.257)*.3,['#e8729b','#e9c446','#b094dc'][i%3],p.kind==='planter'?.5:.1);}}
 if(walk){const holder=new THREE.Group();holder.name='landscape-pasture';const dog=animal('dog',0);dog.name='sidewalk-dog';dog.userData.walk=walk;holder.add(dog);root.add(holder);}
 // Keep animated animals separate; batch the rest by material.
 const staticPlots=root.children.filter(o=>o!==fixed&&o.name!=='landscape-pasture');for(const p of staticPlots)fixed.attach(p);merge(fixed,40);for(const m of materialCache.values())m.dispose();materialCache.clear();return root;
}
export function animateLandscape(root:THREE.Group,clock:number):void {
 const layout=root.userData.layout as Landscape;if(!layout)return;
 root.traverse(o=>{if(!o.userData.animal)return;const walk=o.userData.walk as ReturnType<typeof sidewalkWalk>,kind=o.userData.animal as Plot['animal'];
  if(walk){const dx=walk.b.x-walk.a.x,dz=walk.b.z-walk.a.z,len=Math.hypot(dx,dz),t=clock*.11,along=.5+.5*Math.sin(t),across=.18*Math.cos(t);o.position.set(walk.a.x+dx*along+dz/len*across,walk.y,walk.a.z+dz*along-dx/len*across);o.rotation.y=-Math.atan2(dx*.5*Math.cos(t)-dz/len*.18*Math.sin(t),-(dz*.5*Math.cos(t)+dx/len*.18*Math.sin(t)));}
  else {const p=o.userData.plot as Plot,t=clock*(kind==='dog'?.17:kind==='horse'?.1:.075)+Number(o.userData.phase),rx=p.w*.23,rz=p.d*.23;o.position.set(Math.sin(t)*rx,.03,Math.cos(t)*rz);o.rotation.y=-Math.atan2(Math.cos(t)*rx,Math.sin(t)*rz);}
  for(const limb of o.children)if(limb.name==='animal-leg')limb.rotation.x=Math.sin(clock*(kind==='dog'?5:3)+Number(limb.userData.phase))*.2;
 });
}
