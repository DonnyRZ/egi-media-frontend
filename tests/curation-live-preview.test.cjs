const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),path=require('node:path');
function load(file,imports={},globals={}){const module={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module,exports:module.exports,Date,Map,Set,URL,URLSearchParams,...globals,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});return module.exports;}
const selection=load('src/features/curation/selection.ts');
const {applyMedia}=load('src/features/curation/media-selection.ts',{'./selection':selection});
test('live media projection uses the newest slots over a delayed server preview without changing layout metadata',()=>{
 const a={id:'a',title:'A',topicName:'Ekonomi'},b={id:'b',title:'B',topicName:'Keuangan'},c={id:'c',title:'C'},v=[{id:'v1'},{id:'v2'}];
 const media={media:{id:'m',slots:['fixed']},lead:a,supporting:[b],viral:[],latest:[a,b],modules:[],videos:v,exclude_ids:['a'],latest_pagination:{total:2}};
 const next=applyMedia(media,{slots:{lead:['b'],supporting:['c'],viral:['a'],videos:['v2','v1']},articles:[a,b,c],videos:v});
 assert.equal(next.lead.id,'b');assert.equal(next.lead.topicName,'Keuangan');assert.equal(next.supporting[0].id,'c');assert.equal(next.viral[0].id,'a');assert.equal(next.videos.map(x=>x.id).join(','),'v2,v1');
 for(const key of ['media','latest','modules','exclude_ids','latest_pagination'])assert.equal(next[key],media[key]);
 assert.equal(media.lead.id,'a');
 const reverted=applyMedia(next,{slots:{lead:['a'],supporting:['b'],viral:['c'],videos:['v1','v2']},articles:[a,b,c],videos:v});assert.equal(reverted.lead.id,'a');assert.equal(reverted.videos[0].id,'v1');
});
test('preview snapshot identity is stable and confined to matching same-origin child frames',()=>{
 const location={search:'?cms_preview=12345678-1234-1234-1234-123456789abc',origin:'https://example.test'},window={location,parent:{}},document={referrer:'https://example.test/cms/kurasi'};let raw;
 const api=load('src/features/curation/preview-storage.ts',{}, {window,document,location,sessionStorage:{getItem:()=>raw}});
 const write=(page,createdAt=Date.now())=>raw=JSON.stringify({page,createdAt,slots:{lead:['a']},articles:[],videos:[]});write('m');const first=api.readPreview('m');assert.ok(first);assert.equal(api.readPreview('m'),first);assert.equal(api.readPreview('other'),null);
 write('m',Date.now()-3600001);assert.equal(api.readPreview('m'),null);write('m',Date.now()+60000);assert.equal(api.readPreview('m'),null);write('m');document.referrer='https://attacker.test/cms';assert.equal(api.readPreview('m'),null);document.referrer='https://example.test/cms';window.parent=window;assert.equal(api.readPreview('m'),null);
});
test('live updates accept only the same-origin parent with the current token and page',()=>{
 let listener,notifications=0;const parent={},location={origin:'https://example.test',search:'?cms_preview=token'},window={parent,addEventListener:(type,fn)=>listener=fn,removeEventListener:()=>{listener=null}};
 const {useCurationPreview}=load('src/features/curation/useCurationPreview.ts',{'./preview-storage':{PREVIEW_MESSAGE:'update',readPreview:()=>null},react:{useCallback:fn=>fn,useSyncExternalStore:subscribe=>subscribe(()=>notifications++)}},{window,location});const dispose=useCurationPreview('home');
 const valid={origin:location.origin,source:parent,data:{type:'update',token:'token',page:'home'}};
 for(const patch of [{origin:'https://attacker.test'},{source:{}},{data:{...valid.data,page:'other'}},{data:{...valid.data,token:'old'}},{data:null}])listener({...valid,...patch});assert.equal(notifications,0);listener(valid);assert.equal(notifications,1);dispose();assert.equal(listener,null);
});
test('background validation exposes a retry action while version conflicts retain explicit review',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');let conflict=false;
 const {MainCurationView}=load('src/features/cms/components/curation/MainCurationView.tsx',{
  react:React,'react/jsx-runtime':require('react/jsx-runtime'),
  '@/features/cms/components/ui/StateViews':{LoadingState:()=>null},
  '@/features/cms/hooks/useCurationSubmission':{useCurationSubmission:()=>({isAuthor:false})},
  './CurationSubmissionDialog':{CurationSubmissionDialog:()=>null},
  './CurationSubmissionStatus':{CurationSubmissionStatus:()=>null},
  '@/features/cms/hooks/useMainCuration':{useMainCuration:()=>({page:'home',query:{},directory:{},preview:{isError:true,error:{message:'Validation unavailable'},refetch(){}},conflict})},
  '@/features/cms/components/auth/RouteGuard':{RouteGuard:({children})=>children},
  '@/features/cms/components/ui/Button':{Button:({children,variant,loading,...props})=>React.createElement('button',props,children)},
  '@/features/cms/components/ui/Modal':{Modal:()=>null},'@/features/cms/components/ui/Icons':{Icons:new Proxy({},{get:()=>()=>null})},
  './MainCurationLibrary':{MainCurationLibrary:()=>null},'./MainCurationFrame':{MainCurationFrame:()=>null},'./slot-config':{HOME_GROUPS:[],MEDIA_GROUPS:[]},
 });
 assert.match(renderToStaticMarkup(React.createElement(MainCurationView)),/Ulangi validasi pratinjau/);conflict=true;const markup=renderToStaticMarkup(React.createElement(MainCurationView));assert.doesNotMatch(markup,/Ulangi validasi pratinjau/);assert.match(markup,/Tinjau ulang draf dengan versi terbaru/);
});
