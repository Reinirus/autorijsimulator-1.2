import {createServer} from 'node:http';
import {URL} from 'node:url';
const {fetch,AbortSignal}=globalThis;
import {createReadStream} from 'node:fs';
import {stat,realpath} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import process from 'node:process';
const port=4173,host='0.0.0.0',health='/__home_preview_health';
if(process.argv.includes('--check')){
 try{const r=await fetch('http://127.0.0.1:'+port+health,{signal:AbortSignal.timeout(2000)});if(!r.ok||(await r.json()).app!=='autorijsimulator-m5c')process.exit(1);process.exit(0);}catch{process.exit(1);}
}
const root=await realpath(resolve('dist'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.mp4':'video/mp4','.mp3':'audio/mpeg','.pdf':'application/pdf','.zip':'application/zip'};
const server=createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname===health){res.writeHead(200,{'Content-Type':'application/json'});res.end(req.method==='HEAD'?undefined:JSON.stringify({app:'autorijsimulator-m5c'}));return;}
  if(pathname.includes('\\')||pathname.split('/').some(s=>s.startsWith('.'))){res.writeHead(404);res.end();return;}
  const file=await realpath(resolve(root,'.'+(pathname==='/'?'/index.html':pathname)));
  if(!file.startsWith(root+sep)||(await stat(file)).isDirectory()){res.writeHead(404);res.end();return;}
  const size=(await stat(file)).size;res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Content-Length':size});
  if(req.method==='HEAD')res.end();else{const stream=createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);}
 }catch{res.writeHead(404);res.end();}
});
server.listen(port,host,()=>process.stdout.write('Autorijsimulator is klaar op http://localhost:4173/\n'));
