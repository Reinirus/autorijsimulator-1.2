import {defineConfig} from '@playwright/test';
const channel=process.env.HOME_BROWSER_CHANNEL==='msedge'?'msedge':process.env.HOME_BROWSER_CHANNEL==='chrome'?'chrome':undefined;
export default defineConfig({
 workers:1,testDir:'./tests',testMatch:['home/**/*.spec.ts','e2e/progress.spec.ts','e2e/displays.spec.ts','e2e/theory.spec.ts','e2e/hazards.spec.ts'],outputDir:'test-results-home',
 reporter:[['list'],['json',{outputFile:'test-results-home/results.json'}]],
 use:{baseURL:'http://127.0.0.1:4173/',headless:true,acceptDownloads:true,channel,launchOptions:{...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']},screenshot:'only-on-failure'},
 webServer:{command:'npm run preview:home',url:'http://127.0.0.1:4173/__home_preview_health',reuseExistingServer:!process.env.CI,timeout:30000}
});
