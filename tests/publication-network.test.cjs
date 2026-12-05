const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript'),React=require('react');const {renderToStaticMarkup}=require('react-dom/server');
test('publication footer respects activation changes while preserving the network order returned by the API',()=>{
 let network=[{id:'hidden',slug:'hidden',name:'Hidden media',is_enabled:false},{id:'first',slug:'first',name:'First media',is_enabled:true},{id:'last',slug:'last',name:'Last media',is_enabled:true}];
 const profile={id:'first',slug:'first',name:'First media',display_name:'First publication',accent_color:'#315d88',is_enabled:true};
 const imports={
  'react/jsx-runtime':require('react/jsx-runtime'),
  'next-intl':{useLocale:()=> 'id',useTranslations:()=> key=>key},
  '@/i18n/navigation':{Link:({href,children,...props})=>React.createElement('a',{...props,href},children)},
  '../hooks/useMedia':{useRouteMedia:()=>({data:profile,isLoading:false}),useMediaNetwork:()=>({data:network}),PublicationContext:React.createContext(null)},
  '../copy':{mediaCopy:()=>({network:'Network',editorial:'Editorial',information:'Information'})},
  './PublicationHeader':{PublicationHeader:()=>null},
 };
 const source=fs.readFileSync(path.join(__dirname,'../src/features/media/components/PublicationChrome.tsx'),'utf8');const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}});const module={exports:{}};
 vm.runInNewContext(outputText,{module,exports:module.exports,require:name=>{assert.ok(name in imports,name);return imports[name];},Date,parseInt,Math});
 const render=()=>renderToStaticMarkup(React.createElement(module.exports.PublicationBoundary,{fallback:'Fallback'},'Content'));
 let html=render();assert.ok(!html.includes('href="/categories/hidden"'));assert.ok(html.indexOf('href="/categories/first"')<html.indexOf('href="/categories/last"'));
 network=network.map(item=>item.id==='first'?{...item,is_enabled:false}:item);html=render();assert.ok(!html.includes('href="/categories/first"'));assert.ok(html.includes('href="/categories/last"'));assert.ok(html.includes('First publication'));
});
