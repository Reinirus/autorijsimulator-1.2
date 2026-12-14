import {setInterval,clearInterval,setTimeout} from 'node:timers';
import {createServer} from 'node:http';
import {URL} from 'node:url';
const {fetch,AbortSignal}=globalThis;
import {createReadStream} from 'node:fs';
import {sourceInfo,readBuild,sameBuild} from './build-info.mjs';
import {randomUUID} from 'node:crypto';
import {spawn,execFile} from 'node:child_process';
import {openSync,closeSync} from 'node:fs';
import {stat,realpath,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import process from 'node:process';
const port=4173,host='0.0.0.0',health='/__home_preview_health';
if(process.argv.includes('--check')){
 try{const r=await fetch('http://127.0.0.1:'+port+health,{signal:AbortSignal.timeout(2000)});const h=await r.json();if(!r.ok||h.app!=='autorijsimulator-m5c'||!h.current||!sameBuild(h.build,sourceInfo())||!sameBuild(h.build,readBuild()))process.exit(1);process.exit(0);}catch{process.exit(1);}
}
const root=await realpath(resolve('dist')),build=readBuild(),instance=randomUUID();
await mkdir('.home-preview',{recursive:true});
let source=sourceInfo();
function versionHealth(){return {app:'autorijsimulator-m5c',pid:process.pid,instance,build,source,current:!sameBuild(build,readBuild())?false:source?sameBuild(build,source):null};}
let updating=false,checking=false;const watch=setInterval(async()=>{if(checking)return;checking=true;try{source=await new Promise((ok,bad)=>execFile(process.execPath,['scripts/preview-source.mjs'],{timeout:20000},(error,out)=>{if(error)bad(error);else try{ok(JSON.parse(out));}catch(e){bad(e);}}));}catch{source=null;}finally{checking=false;}if(updating||versionHealth().current||!source)return;updating=true;const log=openSync('.home-preview/update.log','a');const child=spawn('bash',['.devcontainer/start-preview.sh'],{detached:true,stdio:['ignore',log,log],env:process.env});child.on('error',()=>{updating=false;});child.on('exit',()=>{updating=false;});child.unref();closeSync(log);},Number(process.env.HOME_PREVIEW_WATCH_MS??3000));watch.unref();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.mp4':'video/mp4','.mp3':'audio/mpeg','.pdf':'application/pdf','.zip':'application/zip'};
const server=createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname===health){res.writeHead(200,{'Content-Type':'application/json'});res.end(req.method==='HEAD'?undefined:JSON.stringify(versionHealth()));return;}
  if(pathname.includes('\\')||pathname.split('/').some(s=>s.startsWith('.'))){res.writeHead(404);res.end();return;}
  const file=await realpath(resolve(root,'.'+(pathname==='/'?'/index.html':pathname)));
  if(!file.startsWith(root+sep)||(await stat(file)).isDirectory()){res.writeHead(404);res.end();return;}
  const size=(await stat(file)).size;res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Content-Length':size});
  if(req.method==='HEAD')res.end();else{const stream=createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);}
 }catch{res.writeHead(404);res.end();}
});
server.listen(port,host,async()=>{await writeFile('.home-preview/server.json',JSON.stringify({pid:process.pid,instance,cwd:await realpath(process.cwd())}),{mode:0o600});process.stdout.write('Autorijsimulator is klaar op http://localhost:4173/\n');});

process.on('SIGTERM',()=>{clearInterval(watch);server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),1000).unref();});
