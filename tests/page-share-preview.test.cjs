const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),fsp=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),ts=require('typescript');
function load(file,imports){const module={exports:{}},source=ts.transpileModule(fs.readFileSync(path.join(__dirname,'../',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;vm.runInNewContext(source,{module,exports:module.exports,URL,Response,Uint8Array,process,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});return module.exports}
const hash='a'.repeat(64),uuid='00000000-0000-4000-8000-000000000031';
test('every page kind and language emits localized metadata with a real screenshot and distinct canonical URL',async()=>{
 const calls=[],metadata=load('src/features/share-preview/server/metadata.ts',{
  '@/shared/config/env':{env:{siteUrl:'https://egi-media.com'}},'@/shared/constants/site.constants':{SITE_NAME:'EGI Media'},
  '@/features/share-preview/server/store':{readPagePreview:async(...args)=>{calls.push(args);return{hash,width:1200,height:700}}},
 });
 for(const locale of ['id','en','uz'])for(const kind of ['home','category','topic']){
  const key=kind==='home'?'index':uuid,title=locale+' page',description=locale+' description';
  const result=await metadata.pageShareMetadata({locale,kind,key,slug:'economy',title,description});
  assert.equal(result.openGraph.title,title);assert.equal(result.twitter.description,description);
  assert.equal(result.openGraph.locale,{id:'id_ID',en:'en_US',uz:'uz_UZ'}[locale]);
  const canonical='https://egi-media.com/'+locale+(kind==='home'?'':'/'+(kind==='category'?'categories':'topics')+'/economy');
  assert.equal(result.openGraph.url,canonical);assert.equal(result.alternates.canonical,canonical);
  assert.ok(result.openGraph.images[0].url.includes('/'+locale+'/'+kind+'/'+key+'/'+hash+'.jpg'));assert.equal(result.openGraph.images[0].width,1200);
 }
 assert.equal(calls.length,9);
});
test('a missing screenshot keeps page metadata truthful without fabricating a logo or article photograph',async()=>{
 const metadata=load('src/features/share-preview/server/metadata.ts',{'@/shared/config/env':{env:{siteUrl:'https://egi-media.com'}},'@/shared/constants/site.constants':{SITE_NAME:'EGI Media'},'@/features/share-preview/server/store':{readPagePreview:async()=>null}});
 const result=await metadata.pageShareMetadata({locale:'en',kind:'topic',key:uuid,slug:'economy',title:'Economy',description:'Topic'});assert.equal(result.openGraph.images.length,0);assert.equal(result.openGraph.title,'Economy');
});
test('image reads are cached bytes only, reject traversal and unknown locales, and support conditional requests',async()=>{
 const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'egi-page-preview-'));
 const store=load('src/features/share-preview/server/store.ts',{'server-only':{},'node:fs/promises':fsp,'node:path':path});
 const route=load('src/app/share-previews/[locale]/[kind]/[key]/[image]/route.ts',{'node:fs/promises':fsp,'node:path':path,'@/features/share-preview/server/store':{...store,previewDirectory:()=>dir}});
 try{
  const folder=path.join(dir,'en','home','index');await fsp.mkdir(folder,{recursive:true});await fsp.writeFile(path.join(folder,hash+'.jpg'),Buffer.from([255,216,255,217]));
  const params={locale:'en',kind:'home',key:'index',image:hash+'.jpg'},request=new Request('https://egi-media.com/image');
  const result=await route.GET(request,{params:Promise.resolve(params)});assert.equal(result.status,200);assert.equal(result.headers.get('content-type'),'image/jpeg');assert.match(result.headers.get('cache-control'),/immutable/);
  const unchanged=await route.GET(new Request(request,{headers:{'if-none-match':'"'+hash+'"'}}),{params:Promise.resolve(params)});assert.equal(unchanged.status,304);
  for(const extra of [{locale:'fr'},{kind:'cms'},{key:'..'},{image:'../../.env'},{image:'wrong.jpg'}])assert.equal((await route.GET(request,{params:Promise.resolve({...params,...extra})})).status,404);
 }finally{await fsp.rm(dir,{recursive:true,force:true})}
});
test('atomic screenshot replacement retains the prior image for previously shared versioned URLs',async()=>{
 const {readManifest,publish,namespace}=require('../scripts/share-previews/cache.cjs');const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'egi-page-cache-'));
 try{
  const target={locale:'en',kind:'topic',key:uuid},manifest=await readManifest(dir);
  await publish(dir,manifest,target,{entry:{hash},bytes:Buffer.from('first')});const next='b'.repeat(64);
  await publish(dir,manifest,target,{entry:{hash:next},bytes:Buffer.from('second')});
  assert.equal((await readManifest(dir)).entries[namespace(target)].hash,next);assert.equal(await fsp.readFile(path.join(dir,'en','topic',uuid,hash+'.jpg'),'utf8'),'first');
 }finally{await fsp.rm(dir,{recursive:true,force:true})}
});
test('catalogue targets use only public fixed route kinds and encoded slugs',()=>{
 const {entityTarget}=require('../scripts/share-previews/catalog.cjs');const result=entityTarget({id:uuid,slug:'finance & banking',name:'Finance'},'en','topic');
 assert.equal(result.path,'/en/topics/finance%20%26%20banking');assert.throws(()=>entityTarget({id:'../cms',slug:'users'},'en','topic'),/Invalid/);
});

test('a transient capture failure is retried once with the same target and previous image',async()=>{
 const {captureWithRetry}=require('../scripts/share-previews/retry.cjs');let attempts=0,pauses=0;
 const target={locale:'uz',kind:'topic',key:uuid},previous={hash},context={},result={entry:{hash:'b'.repeat(64)}};
 const attempt=async(...args)=>{assert.deepEqual(args,[context,'https://egi-media.com',target,previous]);if(++attempts===1)throw Error('Navigation timeout');return result};
 assert.equal(await captureWithRetry(context,'https://egi-media.com',target,previous,attempt,async()=>{pauses++}),result);assert.equal(attempts,2);assert.equal(pauses,1);
});

test('unchanged captures are not retried and persistent failures stop after two attempts',async()=>{
 const {captureWithRetry}=require('../scripts/share-previews/retry.cjs');let attempts=0;
 assert.equal(await captureWithRetry({},'',{},null,async()=>{attempts++;return null}),null);assert.equal(attempts,1);attempts=0;
 await assert.rejects(captureWithRetry({},'',{},null,async()=>{attempts++;throw Error('Unavailable')},async()=>{}),/Unavailable/);assert.equal(attempts,2);
});
