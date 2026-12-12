import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
type KeyEvent={key:string;repeat:boolean;trusted:boolean;prevented:boolean};
test('Ingedrukte rijtoetsen houden de cockpit in beeld bij sturen en achteruitrijden',async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.goto('/');
 await page.selectOption('#missionSelect','2');
 await page.evaluate(()=>{const observed:KeyEvent[]=[];(window as Window&{heldKeyEvents:KeyEvent[]}).heldKeyEvents=observed;window.addEventListener('keydown',e=>observed.push({key:e.key,repeat:e.repeat,trusted:e.isTrusted,prevented:e.defaultPrevented}));});
 const results=[];
 for(const key of ['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','z',' '] as const){
  await page.click('#reset');await page.click('#start');
  if(key!=='ArrowUp'&&key!=='ArrowDown'&&key!=='z'){await page.keyboard.down('w');await expect.poll(async()=>Number(await page.locator('#speed').textContent())).toBeGreaterThan(2);await page.keyboard.up('w');}
  // The actual Start button is disabled once running. Space must reach the driving surface.
  if(key===' '){await page.locator('#drive').click({position:{x:5,y:5}});await page.locator('.screen').evaluate(el=>el.scrollIntoView({block:'center'}));}
  const before=await page.evaluate(()=>({x:scrollX,y:scrollY,cockpitTop:document.querySelector('.screen')!.getBoundingClientRect().top,clock:Number(document.querySelector<HTMLElement>('.screen')!.dataset.clock),vehicle:JSON.parse(document.querySelector<HTMLElement>('.screen')!.dataset.vehicle!)}));
  await page.keyboard.down(key);
  for(let i=0;i<8;i++){await page.waitForTimeout(70);await page.keyboard.down(key);}
  await page.keyboard.up(key);await page.waitForTimeout(150);
  const after=await page.evaluate(()=>({x:scrollX,y:scrollY,cockpitTop:document.querySelector('.screen')!.getBoundingClientRect().top,clock:Number(document.querySelector<HTMLElement>('.screen')!.dataset.clock),vehicle:JSON.parse(document.querySelector<HTMLElement>('.screen')!.dataset.vehicle!)}));
  results.push({key,before,after});await writeFile(test.info().outputPath('metingen.json'),JSON.stringify(results,null,2));
  // Feedback rows above the cockpit can grow; compare the cockpit on screen, not document scrollY.
  expect(after.cockpitTop,`cockpit verspringt bij vasthouden ${key}`).toBeCloseTo(before.cockpitTop,0);expect(after.x).toBeCloseTo(before.x,0);
  expect(after.clock).toBeGreaterThan(before.clock);await expect(page.locator('#missionSelect')).toHaveValue('2');
  if(key==='ArrowUp')expect(after.vehicle.z).toBeLessThan(before.vehicle.z);
  if(key==='ArrowLeft')expect(after.vehicle.heading).toBeLessThan(before.vehicle.heading);
  if(key==='ArrowRight')expect(after.vehicle.heading).toBeGreaterThan(before.vehicle.heading);
  if(key==='ArrowDown'||key==='z'){expect(after.vehicle.z).toBeGreaterThan(before.vehicle.z);await expect(page.locator('#driveGear')).toHaveText('R');}
 }
 const events=await page.evaluate(()=>(window as Window&{heldKeyEvents:KeyEvent[]}).heldKeyEvents);const repeated=events.filter(e=>e.repeat);expect(repeated.length).toBeGreaterThanOrEqual(48);expect(repeated.every(e=>e.trusted&&e.prevented)).toBe(true);await writeFile(test.info().outputPath('toetsen.json'),JSON.stringify(events,null,2));await page.screenshot({path:test.info().outputPath('cockpit-na-ingedrukte-toetsen.png')});
});
