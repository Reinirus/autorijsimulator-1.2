import * as THREE from 'three';
/** All meshes and textures in this module are original procedural work (repository license). */
const textures=new Map<string,THREE.CanvasTexture>();
function texture(kind:string){let t=textures.get(kind);if(t)return t;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;let seed=47;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 x.fillStyle=kind==='brick'?'#9b5948':kind==='roof'?'#9f4d36':kind==='grass'?'#88a46b':kind==='paving'?'#b8bab6':'#b8bdc1';x.fillRect(0,0,256,256);
 for(let i=0;i<6500;i++){const a=rand(),v=Math.floor(110+rand()*140);x.fillStyle=kind==='grass'?`rgba(46,80,30,${a*.23})`:`rgba(${v},${v},${v},${a*.18})`;x.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand()*2);}
 if(kind==='brick'||kind==='roof'||kind==='paving'){x.strokeStyle=kind==='brick'?'#c5b2a1':'#747a76';x.lineWidth=kind==='brick'?1.5:.7;const h=kind==='brick'?16:kind==='roof'?32:64,w=kind==='brick'?48:kind==='roof'?32:64;for(let row=0;row<256/h;row++){x.beginPath();x.moveTo(0,row*h);x.lineTo(256,row*h);for(let col=-1;col<256/w+1;col++){const a=col*w+(row%2)*w/2;x.moveTo(a,row*h);x.lineTo(a,(row+1)*h);}x.stroke();}}
 t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;textures.set(kind,t);return t;
}
const mat=(color:string,map?:string)=>new THREE.MeshLambertMaterial({color,map:map?texture(map):null});
function roofGeometry(){const p=[-2.7,3.8,-3.2,0,5.5,-3.2,2.7,3.8,-3.2,-2.7,3.8,3.2,0,5.5,3.2,2.7,3.8,3.2],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex([0,3,1,1,3,4,1,4,2,2,4,5,0,1,2,3,5,4]);g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,.5,1,1,0,0,2,.5,3,1,2],2));g.computeVertexNormals();return g;}
type Site={x:number;z:number;h:number};
export function dutchHouses(root:THREE.Object3D,sites:Site[]){if(!sites.length)return;const unit=new THREE.BoxGeometry(1,1,1),matrix=new THREE.Matrix4(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3(),position=new THREE.Vector3();
 const batches=new Map<string,{material:THREE.Material;parts:{x:number;y:number;z:number;w:number;h:number;d:number}[]}>();
 const box=(key:string,color:string,x:number,y:number,z:number,w:number,h:number,d:number,map?:string)=>{let b=batches.get(key);if(!b){b={material:mat(color,map),parts:[]};batches.set(key,b);}b.parts.push({x,y,z,w,h,d});};
 box('brick','#ffffff',0,1.9,0,5,3.8,6,'brick');box('foundation','#777c7d',0,.17,0,5.05,.32,6.05);
 box('door','#e7e5df',1.45,1.12,-3.06,1.1,2.24,.12);box('doorpaint','#264c52',1.45,1.09,-3.14,.91,2.12,.06);box('glass','#557989',1.45,1.5,-3.18,.52,.65,.025);
 for(const y of [1.35,2.95])for(const x of [-1.6,-.15,1.45]){if(y<2&&x>1)continue;box('frames','#eeeae2',x,y,-3.07,1.05,1.24,.12);box('glass','#567d91',x,y,-3.15,.88,1.07,.04);box('frames','#eeeae2',x,y,-3.19,.035,1.07,.025);box('frames','#eeeae2',x,y,-3.19,.88,.035,.025);}
 for(const side of [-1,1])box('trim','#d9d8d1',side*2.6,3.77,0,.14,.15,6.4);box('chimney','#9a7361',1.5,5.15,.8,.55,1.5,.65,'brick');box('trim','#d9d8d1',0,3.65,-3.12,5.1,.12,.15);
 for(const [key,b] of batches){const mesh=new THREE.InstancedMesh(unit,b.material,sites.length*b.parts.length);mesh.name='dutch-house-'+key;let n=0;for(const s of sites)for(const p of b.parts){rotation.setFromAxisAngle(new THREE.Vector3(0,1,0),s.h);position.set(p.x,p.y,p.z).applyQuaternion(rotation).add(new THREE.Vector3(s.x,0,s.z));scale.set(p.w,p.h,p.d);matrix.compose(position,rotation,scale);mesh.setMatrixAt(n++,matrix);}root.add(mesh);}
 const roof=new THREE.InstancedMesh(roofGeometry(),mat('#fff','roof'),sites.length);roof.name='dutch-house-pitched-roof';sites.forEach((s,i)=>{matrix.makeRotationY(s.h);matrix.setPosition(s.x,0,s.z);roof.setMatrixAt(i,matrix);});root.add(roof);
}
export function leafyTrees(root:THREE.Object3D,sites:{x:number;z:number}[]){if(!sites.length)return;const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.27,3.5,7),mat('#6a5140'),sites.length),crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),mat('#fff'),sites.length*4),m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3();trunks.name='tree-trunks';crowns.name='tree-leafy-crowns';sites.forEach((s,i)=>{trunks.setMatrixAt(i,m.makeTranslation(s.x,1.75,s.z));for(let j=0;j<4;j++){v.set(s.x+Math.sin(j*2.4)*.85,3.4+(j%2)*1.1,s.z+Math.cos(j*2.4)*.75);m.compose(v,q,new THREE.Vector3(1.7+(i%3)*.14,1.5+j*.08,1.7));crowns.setMatrixAt(i*4+j,m);crowns.setColorAt(i*4+j,new THREE.Color(['#3d7041','#527c3e','#65904d','#467547'][(i+j)%4]));}});root.add(trunks,crowns);}
export function detailWorld(root:THREE.Object3D){root.updateMatrixWorld(true);const houses:Site[]=[],trees:{x:number;z:number}[]=[],remove:THREE.Object3D[]=[],matrix=new THREE.Matrix4(),inverse=new THREE.Matrix4().copy(root.matrixWorld).invert(),v=new THREE.Vector3();
 root.traverse(o=>{if(!(o instanceof THREE.Mesh))return;const material=Array.isArray(o.material)?o.material[0]:o.material;const color='color' in material?(material.color as THREE.Color).getHexString():'';const g=o.geometry;
  const collect=(target:{x:number;z:number;h?:number}[])=>{const n=o instanceof THREE.InstancedMesh?o.count:1;for(let i=0;i<n;i++){if(o instanceof THREE.InstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);}else matrix.copy(o.matrixWorld);matrix.premultiply(inverse);v.setFromMatrixPosition(matrix);target.push({x:v.x,z:v.z,h:(v.x>0?Math.PI/2:-Math.PI/2)});}};
  if(g instanceof THREE.BoxGeometry&&g.parameters.height>=3&&g.parameters.width>=4&&g.parameters.depth>=4){collect(houses);remove.push(o);return;}
  if(g instanceof THREE.ConeGeometry&&g.parameters.radius===4.3||g instanceof THREE.BoxGeometry&&g.parameters.height===.9&&color==='ad5044'||['356780','3a6583'].includes(color)){remove.push(o);return;}
  if(g instanceof THREE.ConeGeometry&&['315b36','2f7446'].includes(color)){collect(trees);remove.push(o);return;}
  if(color==='725037'){remove.push(o);return;}
  const kind=['48515a','464e56'].includes(color)?'asphalt':['abb0ac','bcc0bd','b2b5af'].includes(color)?'paving':['779b64','80a46e','81975e','6b9252','668356'].includes(color)?'grass':null;
  if(kind){const original=material as THREE.MeshLambertMaterial;o.material=original.clone();(o.material as THREE.MeshLambertMaterial).map=texture(kind);const pos=g.getAttribute('position'),uv=[];for(let i=0;i<pos.count;i++)uv.push(pos.getX(i)/(kind==='paving'?2:5),(g instanceof THREE.PlaneGeometry?pos.getY(i):pos.getZ(i))/(kind==='paving'?2:5));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}
 });
 remove.forEach(o=>{o.removeFromParent();if(o instanceof THREE.Mesh){o.geometry.dispose();if(o instanceof THREE.InstancedMesh)o.dispose();}});dutchHouses(root,houses);leafyTrees(root,trees);
}
