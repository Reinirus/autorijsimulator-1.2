import {defineConfig} from '@playwright/test';
import base from './playwright.issue7.config';
export default defineConfig(base,{testDir:'./tests/service',outputDir:'test-results-service',timeout:900000,reporter:[['list'],['json',{outputFile:'test-results-service/results.json'}]]});
