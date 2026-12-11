import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {ROUTES} from '../../src/missions/route';
import {pilotInput} from '../helpers/m4c-pilot';

test('Bal en kinderen: echte noodstop, vrij pad en verder rijden tot afronding',async({page})=>{
 await page.goto('/');await page.click('#ballPractice');await expect(page.locator('#scenarioSelect')).toHaveValue('bal');await page.click('#start');await page.locator('.screen').scrollIntoViewIfNeeded();
 await page.keyboard.down('ArrowUp');await expect.poll(async()=>Boolean(JSON.parse((await page.locator('.screen').getAttribute('data-traffic'))!).ball?.triggeredAt!=null),{timeout:15000}).toBe(true);await page.keyboard.up('ArrowUp');await page.keyboard.press('e');
 await expect(page.locator('#emergencyStatus')).toContainText('stilstand',{timeout:10000});const stopped=JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!);expect(stopped.z).toBeGreaterThan(11.58);await expect(page.locator('#events')).toContainText('Remreactie');await expect(page.locator('#events')).toContainText('vóór de baan');await page.screenshot({path:test.info().outputPath('bal-noodstop.png')});
 await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-traffic'))!).ball.cleared).toBe(true);await page.keyboard.down('ArrowUp');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).z,{timeout:15000}).toBeLessThan(0);await page.keyboard.up('ArrowUp');await expect(page.locator('#driveTask')).toContainText('Oefening afgerond');await expect(page.locator('#stop')).toBeDisabled();
 const traffic=JSON.parse((await page.locator('.screen').getAttribute('data-traffic'))!);expect(traffic.ball.contact).toBe(false);expect(traffic.actors.every((a:{child:boolean;x:number})=>a.child&&a.x>4.5)).toBe(true);await writeFile(test.info().outputPath('bal-metingen.json'),JSON.stringify({stopped,traffic},null,2));await page.screenshot({path:test.info().outputPath('bal-oefening-afgerond.png')});
});

test('Missie 6: complete native rit rijdt na alle vier conflicten verder en stopt in het eindvak',async({page})=>{
 test.setTimeout(300000);await page.goto('/');await page.selectOption('#missionSelect','6');await page.click('#start');await page.locator('.display-settings summary').click();await page.locator('#pixelRatio').fill('0.5');await page.locator('#pixelRatio').press('Tab');await page.locator('.display-settings summary').click();await page.locator('.screen').scrollIntoViewIfNeeded();
 const keys=new Set<string>();let index=0,complete=false;const samples:unknown[]=[];const begin=Date.now();
 while(!complete&&Date.now()-begin<260000){const state=await page.locator('.screen').evaluate(el=>({v:JSON.parse((el as HTMLElement).dataset.vehicle!),m:JSON.parse((el as HTMLElement).dataset.mission!),t:JSON.parse((el as HTMLElement).dataset.traffic!),clock:Number((el as HTMLElement).dataset.clock)}));complete=state.m.completed;if(complete)break;
  if(state.m.index!==index){index=state.m.index;samples.push(state);}
  const input=pilotInput(ROUTES[6],state.m.index,state.m.encounterIndex,state.v,state.t);for(const [key,on] of Object.entries({ArrowUp:input.throttle,s:input.brake,ArrowLeft:input.left,ArrowRight:input.right})){if(on&&!keys.has(key)){await page.keyboard.down(key);keys.add(key);}else if(!on&&keys.has(key)){await page.keyboard.up(key);keys.delete(key);}}
  await page.waitForTimeout(70);
 }
 for(const key of keys)await page.keyboard.up(key);await writeFile(test.info().outputPath('missie6-metingen.json'),JSON.stringify({complete,samples,last:await page.locator('.screen').getAttribute('data-mission')},null,2));expect(complete).toBe(true);await expect(page.locator('#driveTask')).toContainText('Je bent klaar');await expect(page.locator('#missionProgress')).toContainText('Verkeersmomenten 4/4');await page.screenshot({path:test.info().outputPath('missie6-afgerond.png')});
});
