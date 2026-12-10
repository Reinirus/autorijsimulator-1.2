import test from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {mkdtemp,cp,writeFile,readFile,rm,mkdir,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {execFileSync,spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import process from 'node:process';
const {fetch,AbortSignal}=globalThis;
const root=process.cwd(),health='http://127.0.0.1:4173/__home_preview_health';
const get=async()=>{try{return await(await fetch(health,{signal:AbortSignal.timeout(1000)})).json();}catch{return null;}};
async function until(fn,ms=90000){const end=Date.now()+ms;while(Date.now()<end){const v=await fn();if(v)return v;await delay(200);}throw Error('Preview niet gereed binnen testtijd');}
function run(cmd,args,cwd){return execFileSync(cmd,args,{cwd,encoding:'utf8',env:{...process.env,npm_config_cache:process.env.npm_config_cache||'/tmp/rijsim-npm-cache'},stdio:['ignore','pipe','pipe']});}
test('oude preview wordt vervangen; branchwissel bouwt automatisch opnieuw; gezonde herstart hergebruikt exact de juiste build',{timeout:240000,skip:process.platform!=='linux'},async()=>{
 assert.equal(await get(),null,'Poort 4173 moet vrij zijn; de test stopt geen onbekende server.');
 const dir=await mkdtemp(join(tmpdir(),'rijsim-versie-'));let old;
 try{
 for(const name of ['src','public','scripts','.devcontainer','index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts','.gitignore'])await cp(join(root,name),join(dir,name),{recursive:true});
 await cp(await realpath(resolve(root,'node_modules')),join(dir,'node_modules'),{recursive:true,verbatimSymlinks:true});await writeFile(join(dir,'node_modules/.home-preview-lock'),createHash('sha256').update(await readFile(join(dir,'package-lock.json'))).digest('hex'));await mkdir(join(dir,'.home-preview'),{recursive:true});
 run('git',['init','-b','branch-a'],dir);run('git',['config','user.name','Fictieve tester'],dir);run('git',['config','user.email','fictief@example.invalid'],dir);run('git',['add','src','public','scripts','.devcontainer','index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts','.gitignore'],dir);run('git',['commit','-m','Bron A'],dir);
 // Reproduce the actual old health response and old server PID file, not a mock endpoint.
 await cp(join(root,'dist'),join(dir,'dist'),{recursive:true});await rm(join(dir,'dist','build-info.json'),{force:true});
 const repaired=await readFile(join(dir,'scripts/home-preview.mjs'),'utf8'),legacy=run('git',['show','6f14b636:scripts/home-preview.mjs'],root);
 await writeFile(join(dir,'scripts/home-preview.mjs'),legacy);old=spawn(process.execPath,['scripts/home-preview.mjs'],{cwd:dir,stdio:'ignore'});await writeFile(join(dir,'.home-preview/server.pid'),String(old.pid));await until(async()=>Boolean(await get()),10000);
 run(process.execPath,['scripts/home-preview.mjs','--check'],dir); // The old check falsely accepts this old build.
 await writeFile(join(dir,'scripts/home-preview.mjs'),repaired);
 assert.throws(()=>run(process.execPath,['scripts/home-preview.mjs','--check'],dir));
 run('bash',['.devcontainer/start-preview.sh'],dir);let h=await until(async()=>{const x=await get();return x?.current&&x.build?.branch==='branch-a'?x:null;});assert.equal(h.build.commit,run('git',['rev-parse','HEAD'],dir).trim());const a=h.build.id;
 run('git',['checkout','-b','branch-b'],dir);await writeFile(join(dir,'src/branch-test.ts'),'export const branchTest="B";\n');run('git',['add','src/branch-test.ts'],dir);run('git',['commit','-m','Bron B'],dir);const b=run('git',['rev-parse','HEAD'],dir).trim();
 h=await until(async()=>{const x=await get();return x?.current&&x.build?.commit===b?x:null;});assert.equal(h.build.branch,'branch-b');assert.notEqual(h.build.id,a);const builtAt=h.build.builtAt;
 run('bash',['.devcontainer/start-preview.sh'],dir);h=await get();assert.equal(h.build.builtAt,builtAt,'Een bewezen actuele build hoort niet onnodig opnieuw gebouwd te worden.');
 assert.equal((await fetch('http://127.0.0.1:4173/.git/config')).status,404);assert.equal((await fetch(health,{method:'POST'})).status,405);
 const sourceHash=h.build.sourceHash;await writeFile(join(dir,'src/branch-test.ts'),'export const branchTest="gewijzigd zonder commit";\n');
 h=await until(async()=>{const x=await get();return x?.current&&x.build?.sourceHash!==sourceHash?x:null;});assert.equal(h.build.commit,b);assert.equal(h.build.dirty,true);assert.equal(h.source.sourceHash,h.build.sourceHash);
 assert.ok((await readFile(join(root,'node_modules/.bin/playwright'),'utf8')).length>0,'De testfixture moet de afhankelijkheden van de echte checkout intact laten.');
 const manifest=JSON.parse(await readFile(join(dir,'dist/build-info.json'),'utf8'));assert.equal(manifest.id,h.build.id);assert.equal(manifest.branch,'branch-b');
 }finally{const h=await get();try{const c=JSON.parse(await readFile(join(dir,'.home-preview/server.json'),'utf8'));if(h?.instance===c.instance)process.kill(c.pid,'SIGTERM');}catch{/* Already stopped. */}if(old&&old.exitCode===null)try{old.kill('SIGTERM');}catch{/* Already stopped. */}await delay(500);await rm(dir,{recursive:true,force:true});}
});
test('build-identiteit reageert op branch, commit en bronbytes zonder leerlinggegevens te lezen',async()=>{const {sourceInfo,sameBuild}=await import('../../scripts/build-info.mjs');const info=sourceInfo();assert.equal(info.commit,run('git',['rev-parse','HEAD'],root).trim());assert.ok(info.branch.length>0);assert.equal(info.pr6Base,'6f14b6360461adf15e7fb83aad4e3ecf221177fc');if(run('git',['rev-list','--count','HEAD'],root).trim()!=='1')assert.equal(info.includesPR6,true);assert.equal(sameBuild(info,info),true);assert.equal(sameBuild(info,{...info,commit:'oud'}),false);assert.equal(sameBuild(info,{...info,sourceHash:'oud'}),false);assert.equal(sameBuild(info,{...info,branch:'oud'}),false);assert.equal(sameBuild(info,{...info,base:'/oud/'}),false);});
