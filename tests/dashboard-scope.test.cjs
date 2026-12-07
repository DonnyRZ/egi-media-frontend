const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function setup(data){
 const calls=[],module={exports:{}};
 const imports={
  '@/shared/constants/api.constants':{API_ENDPOINTS:{articlesStats:'/stats'}},
  '@/shared/lib/axios-client':{axiosClient:{get:async url=>{calls.push(url);return {data:{data}}}}},
 };
 const source=fs.readFileSync(path.join(__dirname,'../src/features/cms/services/cms-dashboard.service.ts'),'utf8');
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});
 return {calls,fetch:module.exports.fetchDashboardStats};
}
const counts={total:26,draft:0,published:25,review:1,scheduled:0,archived:0,videos:49};
test('writer dashboard uses the owned snapshot and never calls global video or private ads lists',async()=>{
 const {calls,fetch}=setup({...counts,videos:7}),stats=await fetch(false);
 assert.equal(stats.videos,7);assert.equal(stats.activeAds,0);assert.deepEqual(calls,['/stats']);
});
test('newsroom dashboard uses one snapshot for published videos and all current active ad slots',async()=>{
 const {calls,fetch}=setup({...counts,activeAds:25}),stats=await fetch(true);
 assert.equal(stats.videos,49);assert.equal(stats.activeAds,25);assert.equal(stats.published,25);assert.deepEqual(calls,['/stats']);
});
test('missing, negative or invalid counters produce an error instead of a misleading zero',async()=>{
 for(const data of [undefined,{...counts},{...counts,activeAds:-1},{...counts,activeAds:2,videos:null},{...counts,activeAds:2,draft:0.5}]){
  await assert.rejects(()=>setup(data).fetch(true),/Statistik dashboard/);
 }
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

test('saving an ad invalidates dashboard counters as well as both ad caches',async()=>{
 const calls=[],module={exports:{}},imports={
  '@tanstack/react-query':{useMutation:options=>options,useQuery(){},useQueryClient:()=>({invalidateQueries:async options=>calls.push(options.queryKey)})},
  '@/features/cms/constants/cms.constants':{CMS_QUERY_KEYS:{ads:{all:['cms','ads']},dashboard:{all:['cms','dashboard']}}},
  '@/shared/constants/query-keys.constants':{QUERY_KEYS:{ads:{all:['ads']}}},
  '@/features/cms/services/cms-ads.service':{fetchCmsAds(){},updateCmsAd(){}},
 };
 const source=fs.readFileSync(path.join(__dirname,'../src/features/cms/hooks/useCmsAds.ts'),'utf8');
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});
 await module.exports.useAdMutations().update.onSuccess();assert.deepEqual(calls,[['cms','ads'],['cms','dashboard'],['ads']]);
});
