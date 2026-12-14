import {test,expect} from '@playwright/test';
test('Wegmarkeringen, fietsers en bermborden gebruiken dezelfde geometrie in alle missies',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
  const {buildMissionRoad}=await import('/src/world/missions.ts');const {buildWorld}=await import('/src/world/geometry.ts');const THREE=await import('/node_modules/three/build/three.module.js');
  const all=[];for(let id=1;id<=10;id++){const root=new THREE.Scene();if(id<3)buildWorld(root);root.add(buildMissionRoad(id));let edges=0,symbols=0;root.traverse(o=>{if(o.name==='white-road-edge')edges++;if(o.name==='bicycle-road-symbol')symbols++;});all.push({id,edges,symbols});}
  const service=buildMissionRoad(9,true),signs=[];service.updateMatrixWorld(true);service.traverse(o=>{if(o.name.startsWith('journey-sign-')&&!o.name.includes('post')){const p=o.getWorldPosition(new THREE.Vector3());signs.push({name:o.name,x:p.x,z:p.z});}});return {all,signs};
 });
 expect(result.all.every(r=>r.edges>0)).toBe(true);expect(result.all.find(r=>r.id===7)!.symbols).toBeGreaterThan(0);expect(result.all.find(r=>r.id===6)!.symbols).toBeGreaterThan(0);
 const entry=result.signs.find(s=>s.name==='journey-sign-G1'&&s.z>0)!;expect(entry.x).toBe(6);const back=result.signs.find(s=>s.name==='journey-sign-G1'&&s.z< -700)!;expect(back.x).toBe(25);expect(result.signs.find(s=>s.name==='journey-sign-G2'&&s.z< -900)!.x).toBe(26);
});
test('Wegbeeld: gezichten, fietsgedeelten en snelwegberm zichtbaar',async({page},info)=>{
 await page.goto('/');
 await page.evaluate(async()=>{
  const THREE=await import('/node_modules/three/build/three.module.js');const {detailedBike,detailedPedestrian,animateRoadUser}=await import('/src/world/road-users.ts');const {buildMissionRoad}=await import('/src/world/missions.ts');const {detailWorld}=await import('/src/world/detail.ts');
  (document.querySelector('#app') as HTMLElement).style.display='none';const canvas=document.createElement('canvas');canvas.id='assetProof';document.body.append(canvas);const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setSize(1000,700);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#9fd0f0');scene.add(new THREE.HemisphereLight('#fff','#69815a',2.5));const light=new THREE.DirectionalLight('#fff',2);light.position.set(6,10,10);scene.add(light);
  const models=new THREE.Group(),bike=detailedBike(),person=detailedPedestrian();bike.position.set(-.85,.095,0);bike.rotation.y=.35;person.position.set(.9,0,0);person.rotation.y=-.3;animateRoadUser(person,0,0);const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshLambertMaterial({color:'#48515a'}));floor.rotation.x=-Math.PI/2;floor.position.y=.08;models.add(bike,person,floor);scene.add(models);
  const camera=new THREE.PerspectiveCamera(42,1000/700,.05,1600);camera.position.set(0,2.1,-4.8);camera.lookAt(0,1.05,0);renderer.render(scene,camera);
  (window as unknown as {proof:(id:number)=>void}).proof=(id:number)=>{scene.remove(models);for(const child of [...scene.children])if(child.userData.road)scene.remove(child);const road=buildMissionRoad(id,id===9);road.userData.road=true;detailWorld(road);scene.add(road);if(id===9){camera.position.set(1.55,2.3,25);camera.lookAt(-.5,1.7,-45);}else if(id===7){camera.position.set(14,32,28);camera.lookAt(0,0,-12);}else {camera.position.set(15,28,-42);camera.lookAt(0,0,-70);}renderer.render(scene,camera);};
 });
 await page.locator('#assetProof').screenshot({path:info.outputPath('gezichten-en-fietshoogte.png')});
 for(const [id,name] of [[6,'woonwijk-fietsstrook'],[7,'rotonde-fietspad'],[9,'snelweg-bord-in-berm']] as const){await page.evaluate(id=>(window as unknown as {proof:(id:number)=>void}).proof(id),id);await page.locator('#assetProof').screenshot({path:info.outputPath(name+'.png')});}
 expect(await page.locator('#assetProof').count()).toBe(1);
});
