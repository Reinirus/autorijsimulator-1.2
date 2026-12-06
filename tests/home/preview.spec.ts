import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
test('de preview serveert de volledige productie-app, zonder projectbestanden of schrijf-API',async({request})=>{
 expect((await request.get('/__home_preview_health')).status()).toBe(200);
 for(const path of ['/package.json','/.git/config','/.env','/scripts/home-preview.mjs','/%2e%2e/package.json'])expect((await request.get(path)).status()).toBe(404);
 expect((await request.post('/__home_preview_health',{data:'geen leerlinggegevens'})).status()).toBe(405);
 expect((await request.get('/THUISTEST.html')).headers()['content-type']).toContain('text/html');
});
for(let id=1;id<=10;id++)test(`productiepreview: missie ${id} kan met echte bediening starten`,async({page})=>{
 await page.goto('/');await page.selectOption('#missionSelect',String(id));await page.click('#start');await page.keyboard.down('w');await expect.poll(async()=>Number(await page.locator('#speed').textContent())).toBeGreaterThan(1);await page.keyboard.up('w');await page.click('#stop');await expect(page.locator('.screen')).toHaveAttribute('data-mission',new RegExp('"id":'+id+'[,}]'));await expect(page.locator('#start')).toBeEnabled();
});
test('schoollaptop 1366×768: downloads gaan naar een bestand en een schone browser kan importeren',async({page,browser})=>{
 await page.setViewportSize({width:1366,height:768});await page.goto('/');await page.selectOption('#missionSelect','1');await page.click('#start');await page.keyboard.down('w');await expect.poll(async()=>Number(await page.locator('#speed').textContent())).toBeGreaterThan(2);await page.keyboard.up('w');await page.click('#stop');await page.click('#missionSave');await page.click('#progressOpen');
 const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Bewaar mijn oefenbestand (JSON)',exact:true}).click();const download=await pending;expect(download.suggestedFilename()).toBe('mijn-rijsim-oefenbestand.json');expect(await download.failure()).toBeNull();const file=await download.path();expect(file).not.toBeNull();const buffer=await readFile(file!);expect(JSON.parse(buffer.toString()).missions).toHaveLength(1);
 await page.screenshot({path:'test-results-home/overzicht-en-bestanden.png',fullPage:true});
 const clean=await browser.newContext({acceptDownloads:true,viewport:{width:1366,height:768}});const other=await clean.newPage();await other.goto('/');await other.click('#progressOpen');await expect(other.locator('#progressDialog')).toContainText('0 opgeslagen pogingen');await Promise.all([other.waitForEvent('load'),other.locator('#exerciseImport').setInputFiles({name:download.suggestedFilename(),mimeType:'application/json',buffer})]);await other.click('#progressOpen');await expect(other.locator('#progressDialog')).toContainText('1 opgeslagen pogingen');await clean.close();
});
test('handleiding, hoofdbeeld en brede modus zijn als schermafbeelding vastgelegd',async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.goto('/');await page.selectOption('#missionSelect','1');await page.click('#start');await page.click('#stop');await page.screenshot({path:'test-results-home/rijmissies.png',fullPage:true});await page.selectOption('#displayMode','span');await expect(page.locator('.screen')).toHaveAttribute('data-mode','span');await page.screenshot({path:'test-results-home/breed-beeld.png',fullPage:true});await page.goto('/THUISTEST.html');await expect(page.getByRole('heading',{name:'De autorijsimulator thuis testen'})).toBeVisible();await page.screenshot({path:'test-results-home/handleiding.png',fullPage:true});
});
