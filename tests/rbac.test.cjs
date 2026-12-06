const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function load(file,imports={}){const module={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});return module.exports;}
const policy=load('src/features/cms/constants/rbac.ts');
test('three newsroom roles retain editorial access while system administration remains Super Admin only',()=>{
 for(const role of ['superadmin','editor_in_chief','author'])for(const page of ['/cms','/cms/articles','/cms/articles/new','/cms/videos','/cms/kurasi','/cms/news-feed','/cms/subscriptions','/cms/settings'])assert.equal(policy.canVisitPage(role,page),true,role+' '+page);
 for(const page of ['/cms/users','/cms/users/nested','/cms/audit-logs','/cms/media','/cms/settings/company','/cms/settings/social']){assert.equal(policy.canVisitPage('superadmin',page),true);for(const role of ['editor_in_chief','author'])assert.equal(policy.canVisitPage(role,page),false,role+' '+page)}
 for(const page of ['/cms/ads','/cms/columns','/cms/video-catalog']){assert.equal(policy.canVisitPage('editor_in_chief',page),true);assert.equal(policy.canVisitPage('author',page),false)}
 for(const role of [null,'member','visitor','admin','editor',''])assert.equal(policy.canVisitPage(role,'/cms'),false);
});
test('all sidebar pages stay discoverable for each role and restricted destinations remain real links',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),nav=load('src/features/cms/components/layout/nav.config.ts');let role;
 const {Sidebar}=load('src/features/cms/components/layout/Sidebar.tsx',{
 'react/jsx-runtime':require('react/jsx-runtime'),'next/link':{default:({href,children,...props})=>React.createElement('a',{href,...props},children)},'next/navigation':{usePathname:()=>'/cms/users'},'@/shared/lib/cn':{cn:(...v)=>v.filter(Boolean).join(' ')},
 '@/features/cms/constants/rbac':policy,'@/features/cms/components/ui/Icons':{Icons:new Proxy({},{get:()=>()=>null})},'./nav.config':nav,
 '@/features/cms/hooks/usePermissions':{usePermissions:()=>({role})},'@/features/cms/stores/cms-layout.store':{useCmsLayoutStore:fn=>fn({isSidebarOpen:true,setSidebarOpen(){}})},
 });
 const paths=[...nav.NAV_SECTIONS.flatMap(x=>x.items),...nav.SETTINGS_NAV_ITEMS].map(x=>x.href);
 for(role of ['superadmin','editor_in_chief','author']){const markup=renderToStaticMarkup(React.createElement(Sidebar));for(const href of paths)assert.ok(markup.includes('href="'+href+'"'),role+' '+href);assert.doesNotMatch(markup,/aria-disabled="true"/)}
});
test('denied page guard never mounts protected data-loading children',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');let role='author',mounted=0;const Child=()=>{mounted++;return React.createElement('span',null,'Private data')};
 const {CmsPageGuard}=load('src/features/cms/components/auth/CmsPageGuard.tsx',{'react/jsx-runtime':require('react/jsx-runtime'),'next/navigation':{usePathname:()=>'/cms/users'},'@/features/cms/hooks/useCmsAccessSession':{useCmsAccessSession:()=>({role,pending:false,error:null})},'@/features/cms/components/ui/StateViews':{LoadingState:()=>null,ErrorState:()=>null},'@/features/cms/constants/rbac':policy,'./AccessDenied':{AccessDenied:()=>React.createElement('h1',null,'Anda tidak memiliki akses ke halaman ini')}});
 assert.match(renderToStaticMarkup(React.createElement(CmsPageGuard,null,React.createElement(Child))),/tidak memiliki akses/);assert.equal(mounted,0);role='superadmin';assert.match(renderToStaticMarkup(React.createElement(CmsPageGuard,null,React.createElement(Child))),/Private data/);assert.equal(mounted,1);
});
test('permission capabilities give the chief advertisements and curation without user or system administration',()=>{
 let role;const {usePermissions}=load('src/features/cms/hooks/usePermissions.ts',{'@/features/auth/stores/auth.store':{useAuthStore:fn=>fn({user:{role}})},'@/features/cms/constants/rbac':policy});role='editor_in_chief';const chief=usePermissions();assert.equal(chief.canManageAds,true);assert.equal(chief.canCurate,true);assert.equal(chief.canApprove,true);assert.equal(chief.canManageUsers,false);assert.equal(chief.canManageTaxonomy,false);role='author';const writer=usePermissions();assert.equal(writer.canApprove,false);assert.equal(writer.canCurate,true);assert.equal(writer.canPublish,false);
});
test('approval discards a pending pre-approval search before fetching the new video status',async()=>{
 const {QueryClient,QueryObserver}=require('@tanstack/react-query');
 const client=new QueryClient({defaultOptions:{queries:{retry:false}}}),key=['cms','videos','list',{search:'new short'}];
 let finishOld,reads=0;const observer=new QueryObserver(client,{queryKey:key,queryFn:()=>++reads===1?new Promise(resolve=>{finishOld=resolve}):Promise.resolve({status:'approved',version:1})});
 const unsubscribe=observer.subscribe(()=>{});assert.equal(reads,1);
 const {ContentReviewPanel}=load('src/features/cms/components/editorial/ContentReviewPanel.tsx',{
  'react/jsx-runtime':require('react/jsx-runtime'),'react':{useState:value=>[value,()=>{}]},
  '@/shared/components/ui/LoadingIndicator':{LoadingIndicator:()=>null},
  '@tanstack/react-query':{useQueryClient:()=>client},'@/features/cms/components/ui/Button':{Button:()=>null},
  '@/features/cms/hooks/usePermissions':{usePermissions:()=>({canApprove:true,isAuthor:false})},
  '@/features/cms/services/editorial-review.service':{reviewContent:async()=>{},changeVideoStatus:async()=>{}},
 });
 const tree=ContentReviewPanel({kind:'video',id:'owned-video',status:'review',version:1});
 const find=node=>{if(!node||typeof node!=='object')return null;if(node.props?.children==='Setujui video')return node;const children=node.props?.children;for(const child of Array.isArray(children)?children:[children]){const result=Array.isArray(child)?child.map(find).find(Boolean):find(child);if(result)return result}return null};
 // JSX preserves the label as separate children when interpolated.
 const walk=node=>{if(!node||typeof node!=='object')return null;const children=node.props?.children;if(Array.isArray(children)&&children.join('')==='Setujui video')return node;for(const child of Array.isArray(children)?children:[children]){const result=Array.isArray(child)?child.map(walk).find(Boolean):walk(child);if(result)return result}return null};
 try{const approve=find(tree)||walk(tree);assert.ok(approve);approve.props.onClick();for(let i=0;i<30&&client.getQueryData(key)?.status!=='approved';i++)await new Promise(resolve=>setTimeout(resolve,5));assert.equal(reads,2);assert.equal(client.getQueryData(key).status,'approved');finishOld({status:'review',version:1});await new Promise(resolve=>setTimeout(resolve,5));assert.equal(client.getQueryData(key).status,'approved');}finally{unsubscribe();client.clear()}
});
