import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {SERVICE,SERVICE_TRIP} from '../../src/missions/service-trip';
import {projection,poseAt,lengths} from '../../src/missions/advanced-course';
import {journeyPilot} from '../helpers/m4e-pilot';

test('Tankstation: complete native snelwegrit, tanken, opnieuw invoegen en parkeren',async({page})=>{
 test.setTimeout(900000);await page.setViewportSize({width:1000,height:800});await page.goto('/');await page.click('#serviceRoute');await expect(page.locator('#missionSelect')).toHaveValue('9');await expect(page.locator('#refuel')).toBeDisabled();await page.click('#start');await page.locator('.display-settings summary').click();await page.locator('#pixelRatio').fill('0.5');await page.locator('#pixelRatio').press('Tab');await page.locator('.display-settings summary').click();await page.locator('.screen').scrollIntoViewIfNeeded();
 await page.fill('#cruiseSpeed','10');await page.click('#cruiseToggle');
 const held=new Set<string>(),samples:unknown[]=[];let complete=false,filled=false,pumpShot=false,indicator='uit',lastIndex=-1,lastLog=0,setSpeed=10;const begin=Date.now();
 while(!complete&&Date.now()-begin<850000){const s=await page.locator('.screen').evaluate(el=>({v:JSON.parse((el as HTMLElement).dataset.vehicle!),m:JSON.parse((el as HTMLElement).dataset.mission!),c:JSON.parse((el as HTMLElement).dataset.traffic!).course,cruise:document.querySelector('#cruiseToggle')!.getAttribute('aria-pressed')==='true',clock:Number((el as HTMLElement).dataset.clock)}));complete=s.m.completed;if(complete)break;
  if(s.clock-lastLog>15){lastLog=s.clock;console.log('SERVICE_STATE',JSON.stringify(s));}
  if(s.m.index!==lastIndex){lastIndex=s.m.index;samples.push(s);console.log('SERVICE_NATIVE',s.m.index,s.clock,s.c.fuel.phase);}
  if(s.m.index===SERVICE.pumpIndex&&Math.abs(s.v.speed)<.01&&await page.locator('#refuel').isEnabled()){
   for(const k of held)await page.keyboard.up(k);held.clear();await page.click('#exteriorView');await page.locator('.screen').screenshot({path:test.info().outputPath('tankstation-bij-de-pomp.png')});await page.click('#exteriorView');await page.click('#refuel');await expect(page.locator('#driveTask')).toContainText('Tanken:');await expect(page.locator('#refuel')).toBeDisabled();await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-traffic'))!).course.fuel.phase,{timeout:20000}).toBe('filled');filled=true;pumpShot=true;continue;
  }
  const gate=SERVICE_TRIP.gates.find(g=>s.c.routeS>g.s-20&&s.c.routeS<g.s+8&&(g.kind==='links'||g.kind==='rechtswissel')),direction=gate?.kind==='links'?'links':gate?'rechts':'uit';if(direction!==indicator){await page.keyboard.press(direction==='links'?'q':direction==='rechts'?'c':'x');indicator=direction;}
  const input=journeyPilot(SERVICE_TRIP.path,s.m.index,s.v,s.c);const near=projection(SERVICE_TRIP.path,s.v,Math.max(0,s.m.index-2),Math.min(s.m.index+8,SERVICE_TRIP.path.length-1)),g=SERVICE_TRIP.path[s.m.index],aim=g.stop?{x:g.x+8*Math.sin(g.heading??0),z:g.z-8*Math.cos(g.heading??0)}:poseAt(SERVICE_TRIP.path,near.s+5+Math.abs(s.v.speed)),d=Math.hypot(aim.x-s.v.x,aim.z-s.v.z),alpha=Math.atan2(Math.sin(Math.atan2(aim.x-s.v.x,-(aim.z-s.v.z))-s.v.heading),Math.cos(Math.atan2(aim.x-s.v.x,-(aim.z-s.v.z))-s.v.heading)),desired=Math.atan2(5*Math.sin(alpha),Math.max(1,d));
  const ahead=poseAt(SERVICE_TRIP.path,near.s+20),here=poseAt(SERVICE_TRIP.path,near.s),turn=Math.abs(Math.atan2(Math.sin(ahead.heading-here.heading),Math.cos(ahead.heading-here.heading))),remainingStop=(s.c.fuel.phase==='approach'?SERVICE.pumpS:lengths(SERVICE_TRIP.path).at(-1)!)-near.s,target=turn>.1||s.c.limit===10||remainingStop<25?5:10;
  if(setSpeed!==target){for(const k of held)await page.keyboard.up(k);held.clear();await page.fill('#cruiseSpeed',String(target));await page.locator('#cruiseSpeed').press('Tab');setSpeed=target;continue;}
  // Releasing a key already returns the wheel to centre. Do not countersteer just to reduce an overshoot.
  input.left=desired<-.06&&s.v.steering>desired+.03;input.right=desired>.06&&s.v.steering<desired-.03;if(s.cruise)input.throttle=false;if(s.v.speed>(s.c.limit===10?2:4)){input.throttle=false;input.brake=true;}
  // Aim beyond a stop bay to stay aligned; chasing the point after passing it causes a U-turn.
  if(g.stop&&(g.x-s.v.x)*Math.sin(g.heading??0)-(g.z-s.v.z)*Math.cos(g.heading??0)<.5){input.throttle=false;input.brake=true;}
  for(const [key,on] of Object.entries({ArrowUp:input.throttle,s:input.brake,ArrowLeft:input.left,ArrowRight:input.right})){if(on&&!held.has(key)){await page.keyboard.down(key);held.add(key);}else if(!on&&held.has(key)){await page.keyboard.up(key);held.delete(key);}}
  // Resume the same real cruise control after a traffic stop or refuelling; never override a brake request.
  if(!s.cruise&&!input.brake&&input.throttle&&!g.stop&&s.c.stopDistance===null){
   if(held.has('ArrowUp')){await page.keyboard.up('ArrowUp');held.delete('ArrowUp');}
   await page.click('#cruiseToggle');
  }
  await page.waitForTimeout(60);
 }
 for(const k of held)await page.keyboard.up(k);await writeFile(test.info().outputPath('tankrit-metingen.json'),JSON.stringify({complete,filled,pumpShot,samples,finalVehicle:JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!),last:await page.locator('.screen').getAttribute('data-mission')},null,2));expect({complete,filled,pumpShot}).toEqual({complete:true,filled:true,pumpShot:true});await expect(page.locator('#driveTask')).toContainText('Je bent klaar');await page.locator('.screen').screenshot({path:test.info().outputPath('geparkeerd-na-tanken.png')});
 await page.click('#missionSave');const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('nederlandse-autorijsimulator-m4-anoniem-v1')!).at(-1));expect(saved.completed).toBe(true);expect(saved.observations).toContain('Routevariant: snelweg met tankstop en parkeerplaats');expect(saved.trafficEvents.some((e:{eventId:string})=>e.eventId==='m9-tankstop:FUEL_DONE')).toBe(true);
});
