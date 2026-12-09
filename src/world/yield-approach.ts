import * as THREE from 'three';
/** Fixtures are in lane coordinates at the same front-bumper measuring point as assessment. */
export function yieldApproach(p:{x:number;z:number;heading:number},round=true):THREE.Group{
 const g=new THREE.Group();g.name='yield-approach';g.position.set(p.x,0,p.z);g.rotation.y=-p.heading;g.userData={round};
 for(const x of [-.75,-.25,.25,.75]){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([x-.20,.115,-.25,x+.20,.115,-.25,x,.115,.3],3));geo.computeVertexNormals();const tooth=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:'#fff',side:THREE.DoubleSide}));tooth.name='yield-tooth';g.add(tooth);}
 const shape=new THREE.Shape();shape.moveTo(-.6,.45);shape.lineTo(.6,.45);shape.lineTo(0,-.55);shape.closePath();
 for(const [scale,color,z] of [[1,'#d51f31',1.05],[.73,'#fff',1.07]] as const){const board=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));board.scale.setScalar(scale);board.position.set(3.3,2.4,z);board.name='approach-B6';g.add(board);}
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.4,8),new THREE.MeshLambertMaterial({color:'#a0a6a8'}));pole.position.set(3.3,1.2,1.02);g.add(pole);return g;
}
