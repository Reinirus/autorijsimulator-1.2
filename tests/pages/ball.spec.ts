import {test,expect} from '@playwright/test';
test('Bal en kinderen laden naast de tien missies op het productie-subpad',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});await page.goto('./');await expect(page.locator('#missionSelect option')).toHaveCount(11);await page.selectOption('#scenarioSelect','bal');await page.click('#start');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-traffic'))!).actors.filter((a:{child?:boolean})=>a.child).length).toBe(2);await expect(page.locator('#driveTask')).toContainText('kinderen');await expect(page.locator('.mirrors canvas')).toHaveCount(3);expect(errors).toEqual([]);
});
