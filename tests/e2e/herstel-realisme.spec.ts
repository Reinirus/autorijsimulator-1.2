import {test,expect} from '@playwright/test';
test('missie 2: R-keuze laat de rijtoetsen los; Z en omhoog schakelen automatisch',async({page})=>{
 await page.goto('/');await page.selectOption('#missionSelect','2');await page.click('#start');await page.selectOption('#missionGear','R');await expect(page.locator('#missionGear')).not.toBeFocused();
 await page.keyboard.down('w');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeLessThan(-.2);await page.keyboard.up('w');
 await page.keyboard.down('s');await expect(page.locator('#speed')).toHaveText('0');await page.keyboard.up('s');await page.keyboard.down('ArrowUp');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeGreaterThan(.2);await page.keyboard.up('ArrowUp');
 await page.keyboard.down('z');await expect(page.locator('#driveGear')).toHaveText('R');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeLessThan(-.2);await page.keyboard.up('z');await page.click('#stop');await expect(page.locator('#missionReview')).toContainText('verbeterpunten');
});
