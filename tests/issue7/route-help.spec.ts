import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
test('Routehulp: verkeerd rijden geeft een blijvende herstelmelding en Opnieuw brengt de auto terug',async({page})=>{
 await page.goto('/');await page.selectOption('#missionSelect','7');await page.click('#start');await expect(page.locator('#driveTask')).toContainText('Onderdeel 1/6');
 await page.keyboard.down('ArrowUp');await page.keyboard.down('ArrowRight');await page.waitForTimeout(1400);await page.keyboard.up('ArrowRight');
 await expect(page.locator('#driveTask')).toHaveAttribute('data-guidance','lost',{timeout:20000});await page.keyboard.up('ArrowUp');await page.keyboard.press('e');
 await expect.poll(async()=>Math.abs(JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed)).toBe(0);await expect(page.locator('#driveTask')).toContainText('Opnieuw');await page.waitForTimeout(1000);await expect(page.locator('#driveTask')).toHaveAttribute('data-guidance','lost');
 const taskBox=await page.locator('#driveTask').boundingBox(),stopBox=await page.locator('#emergencyStatus').boundingBox();expect(taskBox!.y+taskBox!.height).toBeLessThanOrEqual(stopBox!.y);
 await writeFile(test.info().outputPath('routehulp.json'),JSON.stringify({vehicle:JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!),mission:JSON.parse((await page.locator('.screen').getAttribute('data-mission'))!),message:await page.locator('#driveTask').textContent()},null,2));await page.screenshot({path:test.info().outputPath('route-kwijt-met-duidelijk-herstel.png')});
 await page.click('#reset');await expect(page.locator('#driveTask')).toContainText('Onderdeel 1/6');await expect(page.locator('#driveTask')).toHaveAttribute('data-guidance','route');const restored=JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!);expect(restored.x).toBeCloseTo(1.55);expect(restored.z).toBe(23);await expect(page.locator('#start')).toBeEnabled();await page.screenshot({path:test.info().outputPath('terug-bij-de-start.png')});
});
