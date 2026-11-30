const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
function load(file,imports={}){
  const module={exports:{}};
  const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  vm.runInNewContext(source,{module,exports:module.exports,require:name=>{assert.ok(name in imports,name);return imports[name];}});
  return module.exports;
}
test('public lists keep media, author, locale and ordering in the request and query key',()=>{
  let options;
  const calls=[];
  const {useColumnsPage}=load('src/features/columns/hooks/useColumnsPage.ts',{
    'next-intl':{useLocale:()=> 'uz'},'next/navigation':{useSearchParams:()=>new URLSearchParams('author_id=writer&sort=oldest')},
    '@/features/columns/services/column.service':{fetchColumns:value=>calls.push(value)},
    '@tanstack/react-query':{useQuery:value=>{options=value;return value;}},
    '@/shared/constants/homepage.constants':{QUERY_STALE_TIME:{homepage:100},QUERY_GC_TIME:{homepage:200}},
    '@/shared/constants/query-keys.constants':{QUERY_KEYS:{columns:{list:value=>['columns',value]}}},
    '@/shared/utils/locale':{toContentLocale:value=>value},
  });
  useColumnsPage(2,'politics');options.queryFn();
  assert.equal(calls[0].category_id,'politics');assert.equal(calls[0].lang,'uz');assert.equal(calls[0].author_id,'writer');assert.equal(calls[0].sort,'oldest');
  assert.equal(options.queryKey[1].categoryId,'politics');
  useColumnsPage(1);assert.equal(options.enabled,false);
});
test('column paths preserve media context and legacy paths without interpolating path segments',()=>{
  const {publicationColumnsPath,columnPath}=load('src/features/columns/utils/column-paths.ts');
  assert.equal(publicationColumnsPath('politics'),'/categories/politics/kolom');
  assert.equal(columnPath('a/b','business'),'/categories/business/kolom/a%2Fb');
  assert.equal(columnPath('legacy'),'/kolom/legacy');
});
test('login returns only to a local path and rejects open redirects',()=>{
  const {safeReturnPath}=load('src/shared/utils/safe-return-path.ts');
  assert.equal(safeReturnPath('/categories/business/kolom/tulis'),'/categories/business/kolom/tulis');
  for(const path of ['https://example.invalid','//example.invalid','/\\example.invalid','/\nexample.invalid',null])assert.equal(safeReturnPath(path),'/');
});
test('all public column UI labels exist in Indonesian, English and Uzbek',()=>{
  const messages=['id','en','uz'].map(lang=>JSON.parse(fs.readFileSync(`messages/${lang}.json`,'utf8')).publicationColumns);
  const keys=Object.keys(messages[0]).sort();
  for(const copy of messages){assert.deepEqual(Object.keys(copy).sort(),keys);for(const key of keys)assert.ok(copy[key].trim());}
  assert.equal(messages[0].label,'Kolom');assert.equal(messages[1].label,'Columns');assert.equal(messages[2].label,'Rubrika');
});
test('column mapping preserves the originating media and does not invent an image for text-only opinions',()=>{
  const {mapColumnListItemDto}=load('src/features/columns/mappers/column.mapper.ts',{'@/shared/utils/image':{resolveImageUrl:value=>value}});
  const item=mapColumnListItemDto({id:'a',title:'An opinion',slug:'opinion',category_id:'politics',summary:null,featured_image:null,status:'published',created_at:'2026-01-01',author:{id:'writer',full_name:'Writer'}});
  assert.equal(item.categoryId,'politics');assert.equal(item.featuredImage,null);
});
