import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {COURSES,projection,poseAt,courseOnRoad} from '../../src/missions/advanced-course';
import {advancedPilot} from '../helpers/m4d-pilot';
test('Buitenweg: volledige native rit door de bochten tot de groene finish',async({page})=>{
 test.setTimeout(420000);await page.setViewportSize({width:1000,height:800});await page.goto('/');await page.selectOption('#missionSelect','8');await page.click('#start');await page.locator('.display-settings summary').click();await page.locator('#pixelRatio').fill('0.5');await page.locator('#pixelRatio').press('Tab');await page.locator('.display-settings summary').click();await page.locator('.screen').scrollIntoViewIfNeeded();await page.fill('#cruiseSpeed','10');await page.click('#cruiseToggle');
 const c=COURSES[8],held=new Set<string>(),samples:unknown[]=[];let complete=false,last=0;const start=Date.now();
 while(!complete&&Date.now()-start<390000){const s=await page.locator('.screen').evaluate(el=>({v:JSON.parse((el as HTMLElement).dataset.vehicle!),m:JSON.parse((el as HTMLElement).dataset.mission!),c:JSON.parse((el as HTMLElement).dataset.traffic!).course,cruise:document.querySelector('#cruiseToggle')!.getAttribute('aria-pressed')==='true',guidance:document.querySelector<HTMLElement>('#driveTask')!.dataset.guidance,clock:Number((el as HTMLElement).dataset.clock)}));complete=s.m.completed;if(complete)break;
  if(s.clock-last>15){last=s.clock;samples.push(s);console.log('RURAL_NATIVE',JSON.stringify(s));}
  if(courseOnRoad(c,s.v))expect(s.guidance).not.toBe('lost');
  const input=advancedPilot(c.path,s.m.index,s.v,s.c),near=projection(c.path,s.v,Math.max(0,s.m.index-3),Math.min(c.path.length-1,s.m.index+8)),goal=c.path[s.m.index],aim=goal.stop?{x:goal.x,z:goal.z-8,heading:goal.heading??0}:poseAt(c.path,near.s+3+Math.abs(s.v.speed)*.3),d=Math.hypot(aim.x+(goal.stop?0:.45*Math.cos(aim.heading??0))-s.v.x,aim.z+(goal.stop?0:.45*Math.sin(aim.heading??0))-s.v.z),alpha=Math.atan2(Math.sin(Math.atan2(aim.x+(goal.stop?0:.45*Math.cos(aim.heading??0))-s.v.x,-(aim.z+(goal.stop?0:.45*Math.sin(aim.heading??0))-s.v.z))-s.v.heading),Math.cos(Math.atan2(aim.x+(goal.stop?0:.45*Math.cos(aim.heading??0))-s.v.x,-(aim.z+(goal.stop?0:.45*Math.sin(aim.heading??0))-s.v.z))-s.v.heading)),desired=Math.atan2(5*Math.sin(alpha),Math.max(1,d));
  input.left=desired<-.06&&s.v.steering>desired+.03;input.right=desired>.06&&s.v.steering<desired-.03;if(s.cruise)input.throttle=false;if(s.v.speed>(near.s>c.lengths.at(-1)!-18?1.5:s.cruise?3.2:2.5)){input.throttle=false;input.brake=true;}
  if(goal.stop&&s.v.z-goal.z<.5){input.throttle=false;input.brake=true;}
  for(const [key,on] of Object.entries({ArrowUp:input.throttle,s:input.brake,ArrowLeft:input.left,ArrowRight:input.right})){if(on&&!held.has(key)){await page.keyboard.down(key);held.add(key);}else if(!on&&held.has(key)){await page.keyboard.up(key);held.delete(key);}}
  await page.waitForTimeout(70);
 }
 for(const k of held)await page.keyboard.up(k);await writeFile(test.info().outputPath('buitenweg-metingen.json'),JSON.stringify({complete,samples,mission:JSON.parse((await page.locator('.screen').getAttribute('data-mission'))!)},null,2));await page.locator('.screen').screenshot({path:test.info().outputPath('buitenweg-finish.png')});expect(complete).toBe(true);await expect(page.locator('#driveTask')).toContainText('Je bent klaar');
});
test('Buitenweg: cruisecontrol remt vóór de bocht en houdt de limiet apart',async({page})=>{
 await page.goto('/');await page.selectOption('#missionSelect','8');await page.click('#start');await page.fill('#cruiseSpeed','60');await page.click('#cruiseToggle');await expect(page.locator('#driveTask')).toContainText('Bochtadvies',{timeout:20000});
 const state=()=>page.locator('.screen').evaluate(el=>({v:JSON.parse((el as HTMLElement).dataset.vehicle!),c:JSON.parse((el as HTMLElement).dataset.traffic!).course}));
 await expect.poll(async()=>(await state()).c.routeS,{timeout:30000}).toBeGreaterThan(45);const s=await state();expect(s.c.limit).toBe(60);expect(s.c.bend.cruiseKmh).toBeLessThan(60);expect(s.v.speed*3.6).toBeLessThan(45);await expect(page.locator('#cruiseState')).toContainText('ingesteld 60');await expect(page.locator('#cruiseToggle')).toHaveAttribute('aria-pressed','true');await page.keyboard.press('e');await expect(page.locator('#cruiseState')).toHaveText('Uit');
});
