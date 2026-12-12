import process from 'node:process';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {resolve,relative} from 'node:path';
export const PR6='6f14b6360461adf15e7fb83aad4e3ecf221177fc';
export function sourceInfo(cwd=process.cwd(),base='/'){
 const git=(...args)=>{try{return execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{return '';}};
 const inputs=['src','public','index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts','scripts/build-info.mjs','scripts/home-preview.mjs','scripts/preview-source.mjs','scripts/ensure-home-preview.mjs','.devcontainer/start-preview.sh'];
 const files=[];function collect(p){const full=resolve(cwd,p);if(!existsSync(full))return;const entries=readdirSafe(full);if(entries){for(const e of entries.filter(e=>!e.startsWith('.')).sort())collect(p+'/'+e);}else files.push(p);}
 function readdirSafe(p){try{return readdirSync(p);}catch{return null;}}
 inputs.forEach(collect);const hash=createHash('sha256');for(const p of files.sort()){hash.update(relative(cwd,resolve(cwd,p)).replaceAll('\\','/'));hash.update('\0');hash.update(readFileSync(resolve(cwd,p)));hash.update('\0');}
 const sourceHash=hash.digest('hex'),commit=git('rev-parse','HEAD')||'onbekend',local=git('branch','--show-current'),branch=local||process.env.GITHUB_HEAD_REF||process.env.GITHUB_REF_NAME||'losse-commit';
 const dirty=Boolean(git('status','--porcelain','--',...inputs));let includesPR6=null;if(git('cat-file','-t',PR6)==='commit'){try{execFileSync('git',['merge-base','--is-ancestor',PR6,'HEAD'],{cwd,stdio:'ignore'});includesPR6=true;}catch{includesPR6=false;}}
 const id=createHash('sha256').update(JSON.stringify([branch,commit,sourceHash,base==='./'?'/':base])).digest('hex').slice(0,20);
 return {schema:1,id,branch,commit,sourceHash,base:base==='./'?'/':base,dirty,includesPR6,pr6Base:PR6};
}
export function sameBuild(a,b){return Boolean(a&&b&&a.schema===1&&b.schema===1&&a.id===b.id&&a.sourceHash===b.sourceHash&&a.branch===b.branch&&a.commit===b.commit&&a.base===b.base);}
export function readBuild(cwd=process.cwd()){try{return JSON.parse(readFileSync(resolve(cwd,'dist/build-info.json'),'utf8'));}catch{return null;}}
