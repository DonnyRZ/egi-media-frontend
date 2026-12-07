const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function setup(){
 const calls=[],module={exports:{}},endpoints={articlesStats:'/stats',youtubeVideos:'/public-videos',ads:'/ads'};
 const imports={
  '@/shared/constants/api.constants':{API_ENDPOINTS:endpoints},
  '@/shared/lib/axios-client':{axiosClient:{get:async url=>{calls.push(url);if(url==='/stats')return {data:{data:{total:2,draft:1,published:1}}};return {data:{meta:{total:url==='/ads'?3:99}}}}}},
  '@/features/cms/services/cms-video.service':{fetchCmsVideos:async params=>{calls.push({ownedVideos:params});return {total:7,items:[]}}},
 };
 const source=fs.readFileSync(path.join(__dirname,'../src/features/cms/services/cms-dashboard.service.ts'),'utf8');
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});
 return {calls,fetch:module.exports.fetchDashboardStats};
}
test('writer dashboard video count comes from owned CMS catalog, never the public total',async()=>{
 const {calls,fetch}=setup(),stats=await fetch(false);assert.equal(stats.videos,7);assert.equal(stats.activeAds,0);assert.equal(stats.total,2);assert.equal(calls.includes('/public-videos'),false);assert.equal(calls.includes('/ads'),false);assert.equal(calls.filter(x=>typeof x==='object').length,1);
});
test('newsroom dashboard retains public published video and advertising counters',async()=>{
 const {calls,fetch}=setup(),stats=await fetch(true);assert.equal(stats.videos,99);assert.equal(stats.activeAds,3);assert.equal(calls.filter(x=>typeof x==='object').length,0);assert.equal(calls.includes('/public-videos'),true);
});
test('writer advertising card never renders a cached count, loading value or management action',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');let lead=false,pending=false,error=false;
 const imports={
  'react/jsx-runtime':require('react/jsx-runtime'),
  '@/features/cms/components/ui/Card':{Card:({children})=>React.createElement('section',null,children)},
  '@/features/cms/components/ui/Icons':{Icons:new Proxy({},{get:()=>()=>null})},
  '@/features/cms/hooks/useDashboard':{useDashboardStats:()=>({data:{activeAds:123},isLoading:pending,isError:error,refetch(){}})},
  '@/features/cms/hooks/usePermissions':{usePermissions:()=>({isAuthor:!lead,canManageAds:lead})},
 },module={exports:{}};
 const source=fs.readFileSync(path.join(__dirname,'../src/features/cms/components/dashboard/StatCards.tsx'),'utf8');
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});
 for(const state of ['ready','pending','error']){pending=state==='pending';error=state==='error';const markup=renderToStaticMarkup(React.createElement(module.exports.StatCards)),card=markup.split('<section>').find(x=>x.includes('Dikelola Super Admin dan Pemimpin Redaksi.'));assert.ok(card);assert.doesNotMatch(card,/123|cms-stat-value|<button|<a\b|animate-pulse/)}
 lead=true;pending=false;error=false;assert.match(renderToStaticMarkup(React.createElement(module.exports.StatCards)),/123/);
});
