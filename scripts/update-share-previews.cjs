// Privileged scheduling is external; HTTP image requests never launch a browser.
const fs=require('node:fs/promises'),path=require('node:path');
const {targets}=require('./share-previews/catalog.cjs'),{WIDTH}=require('./share-previews/capture.cjs'),{captureWithRetry}=require('./share-previews/retry.cjs'),{readManifest,publish,namespace}=require('./share-previews/cache.cjs');
function settings(){
 const origin=new URL(process.env.SHARE_PREVIEW_ORIGIN||process.env.NEXT_PUBLIC_SITE_URL);
 if(origin.username||origin.password||!['https:','http:'].includes(origin.protocol))throw new Error('Invalid preview origin');
 if(origin.protocol==='http:'&&!['localhost','127.0.0.1'].includes(origin.hostname))throw new Error('Only loopback may use HTTP');
 return {origin:origin.origin,directory:path.resolve(process.env.SHARE_PREVIEW_DIR||'.share-previews'),module:process.env.SHARE_PREVIEW_BROWSER_MODULE,executablePath:process.env.SHARE_PREVIEW_BROWSER_EXECUTABLE,only:process.env.SHARE_PREVIEW_PATHS?.split(',')};
}
async function run(config){
 const {chromium}=require(config.module);const manifest=await readManifest(config.directory),allTargets=await targets(config.origin),catalog=config.only?allTargets.filter(t=>config.only.includes(t.path)):allTargets;
 const browser=await chromium.launch({executablePath:config.executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:WIDTH,height:900},deviceScaleFactor:1,serviceWorkers:'block'});let closing=false;
 await context.route('**/*',async route=>{try{
  const req=route.request(),url=new URL(req.url());
  if(!['GET','HEAD'].includes(req.method())||!['https:','http:','data:','blob:'].includes(url.protocol))return route.abort();
  if(url.pathname.startsWith('/api/')&&url.origin!==config.origin)return route.abort();
  return route.continue();
 }catch(error){if(!closing)throw error}});
 const errors=[];let changed=0,consecutive=0;
 try{for(const target of catalog){
  try{const result=await captureWithRetry(context,config.origin,target,manifest.entries[namespace(target)]);if(result){await publish(config.directory,manifest,target,result);changed++}consecutive=0;}
  catch(error){errors.push({path:target.path,message:error.message});if(++consecutive>=5)break;}
 }}finally{closing=true;await context.close();await browser.close()}
 const result={checkedAt:new Date().toISOString(),targets:catalog.length,changed,ready:Object.keys(manifest.entries).length,errors};
 await fs.writeFile(path.join(config.directory,'last-run.json'),JSON.stringify(result,null,2),{mode:0o644});
 console.log(JSON.stringify(result));if(errors.length)process.exitCode=1;
}
async function main(){
 const config=settings();await fs.mkdir(config.directory,{recursive:true,mode:0o755});const lock=path.join(config.directory,'update.lock');
 let handle;
 try{handle=await fs.open(lock,'wx')}catch(error){
  if(error.code!=='EEXIST')throw error;
  try{const held=JSON.parse(await fs.readFile(lock,'utf8'));if(!Number.isSafeInteger(held.pid)||held.pid<1)throw new SyntaxError('Invalid lock');process.kill(held.pid,0);return}catch(held){if(held.code!=='ESRCH'&&!(held instanceof SyntaxError))return;const age=Date.now()-(await fs.stat(lock)).mtimeMs;if(held instanceof SyntaxError&&age<60000)return}
  await fs.unlink(lock);try{handle=await fs.open(lock,'wx')}catch(held){if(held.code==='EEXIST')return;throw held}
 }
 await handle.writeFile(JSON.stringify({pid:process.pid}));
 try{await run(config)}finally{await handle.close();await fs.unlink(lock)}
}
main().catch(error=>{console.error(error.message);process.exitCode=1}).then(()=>process.exit(process.exitCode||0));
