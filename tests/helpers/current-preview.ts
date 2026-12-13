import {expect,type Page} from '@playwright/test';
export async function openCurrentPreview(page:Page){
 await expect.poll(async()=>{const r=await page.request.get('/__home_preview_health');return r.ok()&&(await r.json()).current===true;},{timeout:60000}).toBe(true);
 await page.goto('/');await expect(page.locator('#buildVersion')).toHaveAttribute('data-current','true');if(await page.locator('#reloadPreview').isVisible())await page.reload();await expect(page.locator('#buildStatus')).toHaveText('Build klopt met deze Codespace');
}
