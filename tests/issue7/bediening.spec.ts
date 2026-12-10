import type * as THREE from 'three';
type InspectionView={scene:THREE.Scene;camera:THREE.PerspectiveCamera;renderer:THREE.WebGLRenderer;render(state:unknown,mirrors:null):void;dispose():void};
type InspectionWindow=Window&{__inspection:{view:InspectionView;canvas:HTMLCanvasElement}};
import {test,expect,type Page} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {writeFile,readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {COURSES} from '../../src/missions/advanced-course';
import {advancedPilot} from '../helpers/m4d-pilot';
import {JOURNEYS} from '../../src/missions/journey-course';
import {journeyPilot} from '../helpers/m4e-pilot';
const vehicle=(p:Page)=>p.locator('.screen').getAttribute('data-vehicle').then(s=>JSON.parse(s!));
async function start(p:Page,id:number,gasAtStart=false){await p.goto('/');await expect(p.locator('#buildVersion')).toBeVisible();const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();await expect(p.locator('#buildVersion')).toHaveAttribute('data-commit',commit);await expect(p.locator('#buildVersion')).toHaveAttribute('data-current','true');await p.selectOption('#missionSelect',String(id));if(gasAtStart){await p.locator('#missionSelect').blur();await p.keyboard.down('w');}await p.click('#start');}
async function shot(p:Page,name:string){if(!name.includes('in-rapport')&&!name.startsWith('10-'))await p.locator('.screen').scrollIntoViewIfNeeded();await p.screenshot({path:test.info().outputPath(name+'.png')});}
async function stopCar(p:Page){await p.keyboard.press('e');await expect.poll(async()=>Math.abs((await vehicle(p)).speed)).toBe(0);}

test('Versie zichtbaar; missie 2 rijdt werkelijk achteruit met R/W en met pijl omlaag/Z',async({page})=>{
 await start(page,2);const initial=await vehicle(page);await page.selectOption('#missionGear','R');await expect(page.locator('#missionGear')).not.toBeFocused();await page.keyboard.down('w');await expect.poll(async()=>(await vehicle(page)).z-initial.z).toBeGreaterThan(1.5);await expect(page.locator('#driveGear')).toHaveText('R');await page.keyboard.up('w');await shot(page,'01-handmatig-R-beweegt-achteruit');await stopCar(page);await page.click('#reset');await page.click('#start');const p=await vehicle(page);await page.keyboard.down('ArrowDown');await expect.poll(async()=>(await vehicle(page)).z-p.z).toBeGreaterThan(1.5);await page.keyboard.up('ArrowDown');await stopCar(page);await page.click('#reset');await page.click('#start');await page.keyboard.down('z');await expect.poll(async()=>(await vehicle(page)).speed).toBeLessThan(-.5);await page.keyboard.up('z');await stopCar(page);await shot(page,'02-Z-achteruit-en-noodstop');await page.click('#stop');
 await writeFile(test.info().outputPath('metingen.json'),JSON.stringify({initial,after:await vehicle(page),commit:await page.locator('#buildVersion').getAttribute('data-commit')}));
});

test('Noodstop: vanaf circa 50 km/u werkelijk tot nul; ook vanuit een gefocuste versnellingskeuze',async({page})=>{
 await start(page,9);await page.keyboard.down('ArrowUp');await expect.poll(async()=>(await vehicle(page)).speed*3.6,{timeout:20000,intervals:[50]}).toBeGreaterThan(50);await page.keyboard.up('ArrowUp');await page.locator('#missionGear').focus();await page.evaluate(()=>window.addEventListener('keydown',()=>{const el=document.querySelector<HTMLElement>('.screen')!;(window as unknown as {__emergencySample:unknown}).__emergencySample={...JSON.parse(el.dataset.vehicle!),clock:Number(el.dataset.clock)};const observer=new MutationObserver(()=>{const v=JSON.parse(el.dataset.vehicle!);if(Math.abs(v.speed)<.001){(window as unknown as {__stopSample:unknown}).__stopSample={...v,clock:Number(el.dataset.clock)};observer.disconnect();}});observer.observe(el,{attributes:true,attributeFilter:['data-vehicle']});},{capture:true,once:true}));const wall0=Date.now();await page.keyboard.press(' ');const before=await page.evaluate(()=>(window as unknown as {__emergencySample:{x:number;z:number;speed:number;clock:number}}).__emergencySample),clock0=before.clock;await expect(page.locator('#emergencyStatus')).toBeVisible();await expect.poll(async()=>Math.abs((await vehicle(page)).speed)).toBe(0);const after=await page.evaluate(()=>(window as unknown as {__stopSample:{x:number;z:number;clock:number}}).__stopSample),clock1=after.clock;await expect(page.locator('#emergencyStatus')).toContainText('stilstand');await expect(page.locator('#driveGear')).toHaveText('D');const distance=Math.hypot(after.x-before.x,after.z-before.z);expect(distance).toBeGreaterThan(7);expect(distance).toBeLessThan(14);expect(clock1-clock0).toBeLessThan(2);await shot(page,'03-noodstop-vanaf-50');await writeFile(test.info().outputPath('metingen.json'),JSON.stringify({before,after,distance,simulationSeconds:clock1-clock0,wallSeconds:(Date.now()-wall0)/1000},null,2));
 // The separate button is not Pause: it brakes the same moving model to zero.
 await page.keyboard.down('w');await expect.poll(async()=>(await vehicle(page)).speed).toBeGreaterThan(3);await page.keyboard.up('w');await page.click('#emergencyStop');await expect.poll(async()=>Math.abs((await vehicle(page)).speed)).toBe(0);await page.click('#stop');
});

test('Missie 5: roodlichtconflict verschijnt bovenop het rijbeeld en in het rapport',async({page})=>{
 await start(page,5,true);await expect(page.locator('#trafficAlert')).toContainText('Rood licht',{timeout:15000});const evidence=page.locator('#missionReport details').filter({hasText:'Gebeurtenis-ID: m5-licht-auto-01:GIVE_WAY'});await expect(evidence).toContainText('Regels: RED');await expect(evidence).toContainText('licht rood');await page.keyboard.up('w');await stopCar(page);await expect(page.locator('#trafficAlert')).toBeVisible();const rect=await page.locator('#trafficAlert').boundingBox(),canvas=await page.locator('#drive').boundingBox();expect(rect!.y).toBeGreaterThan(canvas!.y);expect(rect!.y+rect!.height).toBeLessThan(canvas!.y+canvas!.height);await shot(page,'04-rood-licht-op-rijbeeld');await page.click('#stop');await expect(page.locator('#missionReview')).toContainText('Rood licht');await page.locator('#missionReview').scrollIntoViewIfNeeded();await shot(page,'05-rood-licht-in-rapport');
});

test('Missie 5: een echte aanrijding geeft een zichtbare melding en een ritrapport',async({page})=>{
 await start(page,5,true);await expect(page.locator('#trafficAlert')).toContainText('Aanrijding',{timeout:15000});await page.keyboard.up('w');await stopCar(page);await expect(page.locator('#trafficAlert')).toHaveAttribute('data-code',/CONTACT/);await shot(page,'06-aanrijding-op-rijbeeld');await page.click('#stop');await expect(page.locator('#missionReview')).toContainText('Aanrijding');await page.locator('#missionReview').scrollIntoViewIfNeeded();await shot(page,'07-aanrijding-in-rapport');
});

test('Missie 3: geen voorrang geven wordt ook tijdens het rijden zichtbaar',async({page})=>{
 await start(page,3);await page.keyboard.down('w');await expect(page.locator('#trafficAlert')).toContainText('voorrang',{timeout:15000});await page.keyboard.up('w');await stopCar(page);await shot(page,'08-voorrang-op-rijbeeld');await page.click('#stop');await expect(page.locator('#missionReview')).toContainText('voorrang');
});

test('Missie 9: pijltjestoetsen bij 50 km/u geven een kleine, begrensde stuurcorrectie',async({page})=>{
 await start(page,9);await page.keyboard.down('w');await expect.poll(async()=>(await vehicle(page)).speed*3.6,{timeout:20000,intervals:[50]}).toBeGreaterThan(50);await page.keyboard.up('w');const before=await vehicle(page);await page.keyboard.down('ArrowLeft');await page.waitForTimeout(200);await page.keyboard.up('ArrowLeft');await page.waitForTimeout(200);const after=await vehicle(page),shift=Math.abs(after.x-before.x),turn=Math.abs(after.heading-before.heading);expect(shift).toBeGreaterThan(.01);expect(shift).toBeLessThan(1);expect(turn).toBeLessThan(.15);await shot(page,'08-stuurcorrectie-op-snelheid');await stopCar(page);await writeFile(test.info().outputPath('metingen.json'),JSON.stringify({before,after,lateralMetres:shift,headingRadians:turn},null,2));
});

// The page reads its own rendered state; every driving key still goes through native page.keyboard.
for(const id of [7,9] as const)test(`Missie ${id}: complete toetsenbordrit met actuele versie en zichtbare meetpunten`,async({page})=>{
 test.setTimeout(600000);await start(page,id);await page.locator('.display-settings summary').click();await page.locator('#pixelRatio').fill('0.5');await page.locator('#pixelRatio').press('Tab');await page.locator('.display-settings summary').click();await page.locator('.screen').scrollIntoViewIfNeeded();const definition=id===7?COURSES[7]:JOURNEYS[9],source=(id===7?advancedPilot:journeyPilot).toString();
 const held=new Set<string>();let indicator='uit';const key=async(k:string,on:boolean)=>{if(on===held.has(k))return;if(on){await page.keyboard.down(k);held.add(k);}else{await page.keyboard.up(k);held.delete(k);}};
 await page.exposeFunction('nativeRouteControls',async(input:{throttle:boolean;brake:boolean;left:boolean;right:boolean},direction:string)=>{if(direction!==indicator){await page.locator(direction==='links'?'#indicatorLeft':direction==='rechts'?'#indicatorRight':'#indicatorOff').click({force:true,timeout:1000});indicator=direction;}await Promise.all(Object.entries({ArrowUp:input.throttle,s:input.brake,ArrowLeft:input.left,ArrowRight:input.right}).map(([k,on])=>key(k,on)));});
 const result=await page.evaluate(async({definition,source,id})=>{
  const drive=new Function('return ('+source+')')(),native=(window as unknown as {nativeRouteControls:(input:unknown,direction:string)=>Promise<void>}).nativeRouteControls,begin=performance.now();let minX=Infinity,maxStep=0,previous={x:1.55,z:23},previousControl={x:1.55,z:23},maxControlGapMetres=0,observations=0,finished=false,lastLog=0;const samples:unknown[]=[];
  function observe(){if(finished)return;const v=JSON.parse(document.querySelector<HTMLElement>('.screen')!.dataset.vehicle!);minX=Math.min(minX,v.x);maxStep=Math.max(maxStep,Math.hypot(v.x-previous.x,v.z-previous.z));previous=v;observations++;requestAnimationFrame(observe);}requestAnimationFrame(observe);
  return await new Promise<{completed:boolean;clock:number;minX:number;maxStep:number;maxControlGapMetres:number;observations:number;samples:unknown[]}>((resolve,reject)=>{
   async function frame(){try{const el=document.querySelector<HTMLElement>('.screen')!,v=JSON.parse(el.dataset.vehicle!),m=JSON.parse(el.dataset.mission!),c=JSON.parse(el.dataset.traffic!).course,clock=Number(el.dataset.clock);maxControlGapMetres=Math.max(maxControlGapMetres,Math.hypot(v.x-previousControl.x,v.z-previousControl.z));previousControl=v;if(clock-lastLog>10){samples.push({v,m,c,clock});lastLog=clock;console.log('NATIVE_ROUTE',id,m.index,clock);}
    if(m.completed||performance.now()-begin>500000){finished=true;resolve({completed:m.completed,clock,minX,maxStep,maxControlGapMetres,observations,samples});return;}
    const g=definition.gates.find(g=>c.routeS>g.s-10&&c.routeS<g.s+8&&(g.kind==='exit'||g.kind==='links'||g.kind==='rechtswissel')),direction=g?.kind==='links'?'links':g?'rechts':'uit';const input=drive(definition.path,m.index,v,c);if(id===7&&v.speed>2){input.throttle=false;input.brake=true;}await native(input,direction);requestAnimationFrame(()=>void frame());
   }catch(e){reject(e);}}requestAnimationFrame(()=>void frame());
  });
 },{definition,source,id});
 for(const k of [...held])await key(k,false);await writeFile(test.info().outputPath('metingen.json'),JSON.stringify({...result,pixelRatio:0.5},null,2));expect(result.completed).toBe(true);expect(result.observations).toBeGreaterThan(100);expect(Number.isFinite(result.minX)).toBe(true);expect(result.maxStep).toBeGreaterThan(.01);expect(result.maxStep).toBeLessThan(2);if(id===9)expect(result.minX).toBeGreaterThan(-11.5);await shot(page,`09-volledige-missie-${id}`);
});

test('Missie 7: visuele inspectie van alle acht toeritten uit exact dezelfde productie-bundle',async({page})=>{
 await start(page,7);await page.click('#stop');const asset=(await readdir('dist/assets')).find(f=>/^sync-.*\.js$/.test(f))!;expect(asset).toBeTruthy();
 const script=await readFile(join('dist/assets',asset),'utf8');expect(script).toContain('yield-approach');
 const measurements=await page.evaluate(async asset=>{
  const mod=await import('/assets/'+asset);const View=Object.values(mod).find(v=>typeof v==='function'&&v.prototype?.render&&v.prototype?.dispose) as new(canvas:HTMLCanvasElement)=>InspectionView;if(!View)throw Error('Geen inspecteerbare productie-renderer');
  const canvas=document.createElement('canvas');canvas.id='inspection';canvas.style.cssText='width:100%;height:650px';const area=document.createElement('section');area.innerHTML='<h2>Bovenaanzichtinspectie — productiecode, geen rijrit</h2>';area.append(canvas);document.querySelector('.sim')!.prepend(area);const view=new View(canvas),s={clock:0,vehicle:{x:1.55,z:23,heading:0,speed:0,steering:0},actors:[],light:'groen',input:{},running:false,mission:{id:7},course:{seed:707,mode:'leren',visibility:140}};view.render(s,null);(window as unknown as InspectionWindow).__inspection={view,canvas};
  const fixtures:{x:number;z:number;minRadius:number}[]=[];view.scene.traverse(o=>{if(o.name==='yield-approach'&&o.userData.round){const p=o.getWorldPosition(o.position.clone()),center=p.x>50?{x:100,z:-35}:{x:0,z:-35};const vertices:number[]=[];o.traverse(m=>{if(m.name==='yield-tooth'&&'geometry' in m){const attr=(m as THREE.Mesh).geometry.getAttribute('position');for(let i=0;i<attr.count;i++){const v=p.clone().fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld);vertices.push(Math.hypot(v.x-center.x,v.z-center.z));}}});fixtures.push({x:p.x,z:p.z,minRadius:Math.min(...vertices)});}});return fixtures;
 },asset);expect(measurements).toHaveLength(8);for(const m of measurements)expect(m.minRadius).toBeGreaterThan(17.7);
 for(const x of [0,100]){await page.locator('#inspection').scrollIntoViewIfNeeded();await page.evaluate(x=>{const {view,canvas}=(window as unknown as InspectionWindow).__inspection,cam=view.camera.clone();cam.fov=75;cam.aspect=canvas.clientWidth/canvas.clientHeight;cam.position.set(x,55,-35);cam.up.set(0,0,-1);cam.lookAt(x,0,-35);cam.updateProjectionMatrix();view.renderer.setRenderTarget(null);view.renderer.setViewport(0,0,canvas.clientWidth,canvas.clientHeight);view.renderer.render(view.scene,cam);},x);await page.locator('#inspection').scrollIntoViewIfNeeded();await shot(page,'10-rotonde-'+x+'-acht-toeritten');}
 await writeFile(test.info().outputPath('meetpunten.json'),JSON.stringify(measurements,null,2));
});

test('Versiecontract: achterhaalde build pauzeert de rit en houdt herladen beschikbaar na herstel',async({page})=>{
 await start(page,9);await page.keyboard.down('w');await expect.poll(async()=>(await vehicle(page)).speed).toBeGreaterThan(1);await page.keyboard.up('w');
 const current=await(await page.request.get('/__home_preview_health')).json();let stale=true;
 // Only this UI contract uses a simulated response. Actual server branch switches are tested in test:startup.
 await page.route('**/__home_preview_health',route=>route.fulfill({json:stale?{...current,current:false,build:{...current.build,id:'contract-test-andere-build'}}:current}));
 await expect(page.locator('#buildVersion')).toHaveClass(/outdated/);await expect(page.locator('#reloadPreview')).toBeVisible();const clock=await page.locator('.screen').getAttribute('data-clock');await page.waitForTimeout(300);expect(await page.locator('.screen').getAttribute('data-clock')).toBe(clock);
 stale=false;await expect(page.locator('#buildStatus')).toContainText('Herlaad');await page.waitForTimeout(3500);await expect(page.locator('#reloadPreview')).toBeVisible();await page.unroute('**/__home_preview_health');await page.click('#reloadPreview');await expect(page.locator('#buildVersion')).toHaveAttribute('data-current','true');await expect(page.locator('#start')).toBeEnabled();
});
