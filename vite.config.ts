import {sourceInfo} from './scripts/build-info.mjs';
import { defineConfig } from 'vitest/config';
const buildInfo={...sourceInfo(undefined,process.env.BASE_PATH||'./'),builtAt:new Date().toISOString()};
export default defineConfig({define:{__APP_BUILD__:JSON.stringify(buildInfo)},plugins:[{name:'preview-version',generateBundle(){this.emitFile({type:'asset',fileName:'build-info.json',source:JSON.stringify(buildInfo)});}}],base:process.env.BASE_PATH || './', test:{environment:'node',include:['tests/unit/**/*.test.ts']}});
