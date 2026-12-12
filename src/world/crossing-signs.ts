import * as THREE from 'three';
/** Original procedural L2 pictogram: blue square, white triangle, pedestrian and crossing. */
export function addCrossingSigns(group:THREE.Group,p:{x:number;z:number},heading=0,halfWidth=3.6,offset=0,regulated=false):void {
 const white=new THREE.MeshBasicMaterial({color:'#fff'}),blue=new THREE.MeshBasicMaterial({color:'#1764b0'}),black=new THREE.MeshBasicMaterial({color:'#17212a'});
 for(const side of [-1,1]){const sign=new THREE.Group(),lateral=offset+side*(halfWidth+(regulated?3.2:1.9)),along=-side*(regulated?4:1.6);sign.name='crossing-sign-L2';sign.userData={crossing:{...p},heading,side};sign.position.set(p.x+lateral*Math.cos(heading)+along*Math.sin(heading),0,p.z+lateral*Math.sin(heading)-along*Math.cos(heading));sign.rotation.y=-heading+(side<0?Math.PI:0);group.add(sign);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.65,7),new THREE.MeshLambertMaterial({color:'#929b9f'}));post.position.y=1.325;sign.add(post);
  const board=new THREE.Group();board.position.y=2.65;sign.add(board);const backing=new THREE.Mesh(new THREE.BoxGeometry(1,1,.065),new THREE.MeshLambertMaterial({color:'#a9afb1'}));board.add(backing);
  const border=new THREE.Mesh(new THREE.PlaneGeometry(.99,.99),white);border.position.z=.036;board.add(border);const face=new THREE.Mesh(new THREE.PlaneGeometry(.92,.92),blue);face.position.z=.04;board.add(face);
  const shape=new THREE.Shape();shape.moveTo(-.4,-.36);shape.lineTo(.4,-.36);shape.lineTo(0,.39);shape.closePath();const triangle=new THREE.Mesh(new THREE.ShapeGeometry(shape),white);triangle.position.z=.044;board.add(triangle);
  const head=new THREE.Mesh(new THREE.CircleGeometry(.052,12),black);head.position.set(.015,.17,.05);board.add(head);
  const line=(x:number,y:number,a:number,b:number,w=.04)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(a-x,b-y),w),black);m.position.set((x+a)/2,(y+b)/2,.05);m.rotation.z=Math.atan2(b-y,a-x);board.add(m);};
  line(.01,.1,-.025,-.065,.055);line(0,.08,-.13,-.025);line(0,.08,.13,.025);line(-.025,-.065,-.17,-.22);line(-.025,-.065,.12,-.22);for(const x of [-.25,-.09,.07,.23])line(x-.055,-.285,x+.055,-.285,.026);
 }
}
