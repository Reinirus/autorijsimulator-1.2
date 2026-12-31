import {test,expect} from '@playwright/test';

test('hardwarecontrole blijft alleen diagnostisch en werkt zonder controller',async({page})=>{
 await page.goto('/hardware-check.html');
 await expect(page.getByRole('heading',{name:'Stuur en pedalen controleren'})).toBeVisible();
 await expect(page.getByText('Dit scherm bestuurt de auto nog niet',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Zoek aangesloten stuur / pedalen'}).click();
 await expect(page.locator('#status')).toContainText('Nog geen apparaat gevonden');
 await expect(page.locator('#identity')).toContainText('Nog geen apparaat gekozen');
});

test('herkent onbekend merk en toont wisselende stuur-/pedaalassen en knoppen',async({page})=>{
 await page.addInitScript(()=>{
  let position=-.5;
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{
   id:'Onbekend USB-stuur (test)',index:0,connected:true,mapping:'',timestamp:0,
   get axes(){position=position===-.5?.75:-.5;return [position,-1,1]},
   buttons:[{pressed:true,touched:true,value:1},{pressed:false,touched:false,value:0}]
  }]});
 });
 await page.goto('/hardware-check.html');
 await page.getByRole('button',{name:'Zoek aangesloten stuur / pedalen'}).click();
 await expect(page.locator('#identity')).toContainText('Onbekend USB-stuur (test)');
 await expect(page.locator('#axes .item')).toHaveCount(3);
 await expect(page.locator('#buttons .item')).toHaveCount(2);
 await expect(page.locator('#buttons .item').first()).toContainText('ingedrukt');
 await expect(page.locator('#axes .item').first()).toContainText(/As 0: (-0\.500|0\.750)/);
 await expect(page.locator('#devices')).toHaveValue('0');
});
