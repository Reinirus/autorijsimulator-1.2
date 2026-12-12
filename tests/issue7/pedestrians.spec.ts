import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
test('Overstekende voetganger bij de rotonde: native rijtoetsen, stilstaan en zichtbaar doorlopen',async({page})=>{
 await page.setViewportSize({width:1366,height:960});await page.goto('/');await page.selectOption('#missionSelect','7');await page.click('#start');
 const vehicle=async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!);
 const pedestrian=async()=>JSON.parse((await page.locator('.screen').getAttribute('data-traffic'))!).actors.find((a:{id:string})=>a.id==='m7-voetganger-in');
 const before=await pedestrian();expect(before.x).toBe(5);
 await page.keyboard.down('ArrowUp');await expect.poll(async()=>(await vehicle()).z,{timeout:20000,intervals:[50]}).toBeLessThan(9);await page.keyboard.up('ArrowUp');await page.keyboard.press('e');await expect.poll(async()=>Math.abs((await vehicle()).speed)).toBe(0);
 const stopped=await vehicle();expect(stopped.z).toBeGreaterThan(-2);await page.locator('.screen').scrollIntoViewIfNeeded();
 await expect.poll(async()=>(await pedestrian()).x,{timeout:30000,intervals:[100]}).toBeLessThan(2);const walking=await pedestrian();expect(walking.speed).toBeGreaterThan(.5);
 await page.screenshot({path:test.info().outputPath('voetganger-loopt-over-de-zebra.png')});
 await expect.poll(async()=>(await pedestrian()).x,{timeout:30000,intervals:[100]}).toBeLessThan(-4.9);const after=await pedestrian();
 await writeFile(test.info().outputPath('metingen.json'),JSON.stringify({before,stopped,walking,after,commit:await page.locator('#buildVersion').getAttribute('data-commit')},null,2));await page.screenshot({path:test.info().outputPath('voetganger-heeft-overgestoken.png')});
});
