import {test,expect} from '@playwright/test';
test('missie 2: R-keuze laat de rijtoetsen los; Z en omhoog schakelen automatisch',async({page})=>{
 await page.goto('/');await page.selectOption('#missionSelect','2');await page.click('#start');await page.selectOption('#missionGear','R');await expect(page.locator('#missionGear')).not.toBeFocused();
 await page.keyboard.down('w');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeLessThan(-.2);await page.keyboard.up('w');
 await page.keyboard.down('s');await expect(page.locator('#speed')).toHaveText('0');await page.keyboard.up('s');await expect(page.locator('#driveGear')).toHaveText('R');await page.keyboard.down('z');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeLessThan(-.2);await page.keyboard.up('z');await page.keyboard.down('ArrowUp');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeGreaterThan(.2);await page.keyboard.up('ArrowUp');
 await page.keyboard.down('z');await expect(page.locator('#driveGear')).toHaveText('R');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeLessThan(-.2);await page.keyboard.up('z');await page.click('#stop');await expect(page.locator('#missionReview')).toContainText('verbeterpunten');
});
test('stilstaand pauzebeeld wordt hergebruikt; rijden, R en kalibratie verversen echte spiegels',async({page})=>{
 await page.goto('/');
 const counts=await page.evaluate(async()=>{
  const {DrivingView}=await import('/src/renderer/scene.ts'),{initialState}=await import('/src/core/state.ts');
  const canvas=document.createElement('canvas');canvas.style.cssText='width:320px;height:200px';document.body.append(canvas);const view=new DrivingView(canvas),s=initialState(),mirrors={links:document.createElement('canvas'),rechts:document.createElement('canvas'),binnen:document.createElement('canvas')};for(const c of Object.values(mirrors)){c.width=320;c.height=190;}
  const count=()=>view.profile.frames,out:number[]=[];view.render(s,mirrors);out.push(count());view.render(s,mirrors);out.push(count());s.clock+=1/60;view.render(s,mirrors);out.push(count());s.gear='R';view.render(s,mirrors);out.push(count());view.render(s,mirrors,{exterior:true});out.push(count());canvas.style.width='360px';view.render(s,mirrors,{exterior:true});out.push(count());view.dispose();canvas.remove();return out;
 });expect(counts).toEqual([1,1,2,3,4,5]);
});

test('R-knop laat spatie vrij als rem tijdens achteruitrijden',async({page})=>{await page.goto('/');await page.selectOption('#missionSelect','2');await page.click('#start');await page.click('#reverseGear');await expect(page.locator('#reverseGear')).not.toBeFocused();await page.keyboard.down('w');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBeLessThan(-.2);await page.keyboard.up('w');await page.keyboard.down(' ');await expect.poll(async()=>JSON.parse((await page.locator('.screen').getAttribute('data-vehicle'))!).speed).toBe(0);await page.keyboard.up(' ');await expect(page.locator('#driveGear')).toHaveText('R');});
