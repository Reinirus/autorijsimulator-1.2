import process from 'node:process';
import {setTimeout} from 'node:timers';
import {openSync,closeSync} from 'node:fs';
const {fetch,AbortSignal,console}=globalThis;
import {readFile,writeFile,mkdir,rename,rm,realpath} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {sourceInfo,readBuild,sameBuild} from './build-info.mjs';
const cwd=await realpath(process.cwd()),state=resolve(cwd,'.home-preview');await mkdir(state,{recursive:true});
async function health(){try{const r=await fetch('http://127.0.0.1:4173/__home_preview_health',{signal:AbortSignal.timeout(2000)});if(!r.ok)throw Error('Poort 4173 is bezet door een onbekende server.');return await r.json();}catch(e){if(e instanceof SyntaxError)throw Error('Poort 4173 is bezet door een onbekende server.');if(e.message?.includes('onbekende'))throw e;return null;}}
function run(args,env={}){return new Promise((ok,bad)=>{const p=spawn(process.execPath,args,{cwd,env:{...process.env,...env},stdio:'inherit'});p.on('error',bad);p.on('exit',code=>code===0?ok():bad(Error('Bouwen mislukt: '+args[0])));});}
async function stopKnown(h){if(!h)return;if(h.app!=='autorijsimulator-m5c')throw Error('Onbekende dienst op 4173; deze wordt niet gestopt.');let pid,owned=false;
 try{const control=JSON.parse(await readFile(resolve(state,'server.json'),'utf8'));if(control.pid===h.pid&&control.instance===h.instance&&control.cwd===cwd){pid=control.pid;owned=true;}}catch{/* A legacy server has only a PID file. */}
 if(!owned&&process.platform==='linux'){try{pid=Number((await readFile(resolve(state,'server.pid'),'utf8')).trim());const dir=await realpath('/proc/'+pid+'/cwd'),cmd=(await readFile('/proc/'+pid+'/cmdline','utf8')).split('\0');owned=dir===cwd&&cmd.some(s=>s==='scripts/home-preview.mjs'||s===resolve(cwd,'scripts/home-preview.mjs'));}catch{owned=false;}}
 if(!owned||!Number.isInteger(pid)||pid<=1)throw Error('De bestaande preview kan niet veilig als eigen server worden herkend. Geen onbekend proces gestopt.');
 process.kill(pid,'SIGTERM');for(let i=0;i<60;i++){if(!await health())return;await new Promise(r=>setTimeout(r,100));}throw Error('Oude preview is nog niet gestopt.');
}
let target=sourceInfo(cwd),h=await health();if(h?.current&&sameBuild(h.build,target)&&sameBuild(readBuild(cwd),target)){console.log('Actuele preview: '+target.branch+' @ '+target.commit.slice(0,8));process.exit(0);}
// Build beside the running build. A failed build never gets presented as current.
const stage=resolve(state,'next-build');await rm(stage,{recursive:true,force:true});
await run(['node_modules/typescript/bin/tsc','-b']);await run(['node_modules/vite/bin/vite.js','build','--outDir',stage,'--emptyOutDir'],{BASE_PATH:'/'});
const built=JSON.parse(await readFile(resolve(stage,'build-info.json'),'utf8'));target=sourceInfo(cwd);if(!sameBuild(built,target))throw Error('Bronbestanden veranderden tijdens bouwen. De vorige build wordt niet als actueel aangeboden. Probeer opnieuw.');
await stopKnown(h);const backup=resolve(state,'previous-build');await rm(backup,{recursive:true,force:true});try{await rename(resolve(cwd,'dist'),backup);}catch(e){if(e.code!=='ENOENT')throw e;}await rename(stage,resolve(cwd,'dist'));
const log=openSync(resolve(state,'server.log'),'a');
const child=spawn(process.execPath,['scripts/home-preview.mjs'],{cwd,detached:true,stdio:['ignore',log,log],env:process.env});child.unref();closeSync(log);await writeFile(resolve(state,'server.pid'),String(child.pid));
for(let i=0;i<120;i++){if(!sameBuild(target,sourceInfo(cwd)))throw Error('Bron opnieuw gewijzigd; de preview wordt opnieuw opgebouwd.');h=await health();if(h?.current&&sameBuild(h.build,target)){await rm(backup,{recursive:true,force:true});console.log('Actuele preview klaar: '+target.branch+' @ '+target.commit.slice(0,8)+' — http://localhost:4173/');process.exit(0);}await new Promise(r=>setTimeout(r,250));}throw Error('Nieuwe preview is niet gereed. Zie .home-preview/server.log.');
