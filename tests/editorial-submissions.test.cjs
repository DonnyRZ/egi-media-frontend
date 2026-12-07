const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function load(file,imports={}){const module={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});return module.exports;}
test('review list has no detail component until explicitly selected',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');let selected=null;
 const {EditorialSubmissionsView}=load('src/features/cms/components/submissions/EditorialSubmissionsView.tsx',{
  'react/jsx-runtime':require('react/jsx-runtime'),'@/features/cms/hooks/useEditorialSubmissions':{useEditorialSubmissions:()=>({selected,list:{},filters:{state:'pending'}})},
  './SubmissionList':{SubmissionList:()=>React.createElement('div',null,'The list')},'./SubmissionDetailPanel':{SubmissionDetailPanel:()=>React.createElement('aside',null,'Selected detail')},
 });
 const render=()=>renderToStaticMarkup(React.createElement(EditorialSubmissionsView));
 assert.match(render(),/The list/);assert.doesNotMatch(render(),/Selected detail|has-selection|Pilih pengajuan/);
 selected={kind:'curation',id:'request'};assert.match(render(),/Selected detail/);assert.match(render(),/has-selection/);
 selected=null;assert.doesNotMatch(render(),/Selected detail/);
});
test('editing a user omits a blank password while sending normalized email and an explicit new password',async()=>{
 const sent=[];const service=load('src/features/cms/services/cms-user.service.ts',{
  '@/shared/lib/axios-client':{axiosClient:{patch:async(path,body)=>sent.push(body)}},
  '@/shared/constants/api.constants':{API_ENDPOINTS:{userById:id=>'/users/'+id}},
  '@/features/cms/mappers/cms.mapper':{},
 });
 await service.updateUser('user',{email:' NEW@Example.COM ',password:''});assert.equal(sent[0].email,'new@example.com');assert.equal(Object.hasOwn(sent[0],'password'),false);
 await service.updateUser('user',{password:'A new password'});assert.equal(sent[1].password,'A new password');assert.equal(Object.hasOwn(sent[1],'email'),false);
});
