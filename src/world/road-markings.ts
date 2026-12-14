import * as THREE from 'three';
import type {RoadRectangle} from '../missions/roads';
type Point={x:number;z:number};
// One geometry per set of markings keeps mirrors and long routes inexpensive.
export function paintLines(lines:Point[][],y=.105,width=.12):THREE.Mesh {
 const vertices:number[]=[];
 for(const path of lines)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(d<.001)continue;const x=-(b.z-a.z)/d*width/2,z=(b.x-a.x)/d*width/2;
 vertices.push(a.x+x,y,a.z+z,a.x-x,y,a.z-z,b.x+x,y,b.z+z,a.x-x,y,a.z-z,b.x-x,y,b.z-z,b.x+x,y,b.z+z);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:'white',side:THREE.DoubleSide}));mesh.name='white-road-edge';return mesh;
}
export function roadEdges(path:Point[],width:number,offset=0,y=.105,keep?:(p:Point)=>boolean):THREE.Mesh {
 const lines=[-1,1].map(side=>path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],d=Math.hypot(b.x-a.x,b.z-a.z)||1,n=offset+side*(width/2-.09);return {x:p.x-(b.z-a.z)/d*n,z:p.z+(b.x-a.x)/d*n};}));return paintLines(keep?lines.flatMap(line=>line.slice(1).flatMap((p,i)=>keep(path[i])&&keep(path[i+1])?[[line[i],p]]:[])):lines,y);
}
export function streetEdges(rectangles:RoadRectangle[]):THREE.Mesh {
 const lines:Point[][]=[];
 for(const r of rectangles)for(const vertical of [true,false])for(const side of [-1,1]){
  const edge=vertical?(side<0?r.minX:r.maxX):(side<0?r.minZ:r.maxZ),lo=vertical?r.minZ:r.minX,hi=vertical?r.maxZ:r.maxX;
  const cuts=[lo,hi,...rectangles.flatMap(b=>vertical?[b.minZ,b.maxZ]:[b.minX,b.maxX]).filter(n=>n>lo&&n<hi)].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){const mid=(cuts[i]+cuts[i-1])/2,x=vertical?edge+side*.01:mid,z=vertical?mid:edge+side*.01;if(rectangles.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ))continue;
   const n=edge-side*.09;lines.push(vertical?[{x:n,z:cuts[i-1]},{x:n,z:cuts[i]}]:[{x:cuts[i-1],z:n},{x:cuts[i],z:n}]);}
 }return paintLines(lines);
}
export function bicycleSymbol(x:number,z:number,heading=0,scale=1,y=.12):THREE.Group {
 const group=new THREE.Group();group.name='bicycle-road-symbol';group.position.set(x,y,z);group.rotation.y=-heading;group.scale.setScalar(scale);
 const circle=(cx:number,cz:number,r:number)=>Array.from({length:25},(_,i)=>({x:cx+r*Math.cos(i*Math.PI/12),z:cz+r*Math.sin(i*Math.PI/12)}));
 const lines=[circle(-.4,.3,.28),circle(.4,.3,.28),[{x:-.4,z:.3},{x:-.15,z:-.18},{x:.1,z:.3},{x:-.4,z:.3}],[{x:.1,z:.3},{x:.3,z:-.22},{x:.4,z:.3}],[{x:-.15,z:-.18},{x:.3,z:-.22},{x:.34,z:-.4},{x:.51,z:-.4}],[{x:-.26,z:-.24},{x:-.05,z:-.24}],[{x:-.15,z:-.18},{x:-.26,z:-.5},{x:.02,z:-.65},{x:.3,z:-.3}],circle(-.1,-.85,.115)];
 const stencil=paintLines(lines,0,.045);stencil.name='bicycle-stencil';group.add(stencil);return group;
}
export function cycleLane(path:Point[],width:number,y=.096):THREE.Group {
 const g=new THREE.Group();g.name='cycle-lane';const vertices:number[]=[];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],d=Math.hypot(b.x-a.x,b.z-a.z)||1,x=-(b.z-a.z)/d*width/2,z=(b.x-a.x)/d*width/2;vertices.push(a.x+x,y,a.z+z,a.x-x,y,a.z-z,b.x+x,y,b.z+z,a.x-x,y,a.z-z,b.x-x,y,b.z-z,b.x+x,y,b.z+z);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();g.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:'#a6574e',side:THREE.DoubleSide})),roadEdges(path,width,0,y+.016));return g;
}
export function roundaboutEdges(center:Point):THREE.Mesh {
 const lines:Point[][]=[];for(const radius of [10.55,17.45]){let part:Point[]=[];for(let i=0;i<=192;i++){const a=i*Math.PI/96,x=Math.cos(a)*radius,z=Math.sin(a)*radius;const open=radius>15&&(Math.abs(x)<3.8||Math.abs(z)<3.8);if(open){if(part.length>1)lines.push(part);part=[];}else part.push({x:center.x+x,z:center.z+z});}if(part.length>1)lines.push(part);}return paintLines(lines,.11);
}
// White dashed centre/lane lines follow the actual curved road, in one draw call.
export function dashedCentre(path:Point[],offset=0,y=.115,keep?:(p:Point)=>boolean,dash=3,gap=5):THREE.Mesh {
 const ls:number[]=[0];for(let i=1;i<path.length;i++)ls.push(ls[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z));const total=ls.at(-1)??0;
 const at=(s:number)=>{let i=1;while(i<path.length-1&&ls[i]<s)i++;const a=path[i-1],b=path[i],d=ls[i]-ls[i-1]||1,t=Math.min(1,(s-ls[i-1])/d),nx=-(b.z-a.z)/d,nz=(b.x-a.x)/d;return {x:a.x+(b.x-a.x)*t+nx*offset,z:a.z+(b.z-a.z)*t+nz*offset};};
 const lines:Point[][]=[];if(path.length>1)for(let s=0;s<total;s+=dash+gap){const line:Point[]=[];for(let t=s;t<Math.min(s+dash,total);t+=.75)line.push(at(t));line.push(at(Math.min(s+dash,total)));if(line.every(p=>!keep||keep(p)))lines.push(line);}
 const mesh=paintLines(lines,y,.15);mesh.name='white-road-centre';mesh.userData.pattern={dash,gap};return mesh;
}
