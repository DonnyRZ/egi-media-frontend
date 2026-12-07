const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ts=require('typescript'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const sharp=require('sharp');
const assets=['bookmark','copy-link','whatsapp','facebook','x','telegram'];

test('all six article action assets have genuine transparent canvas and opaque glyphs',async()=>{
 for(const name of assets){
  const file=path.join(__dirname,'../public/images/article-actions/v2',name+'.png');
  const metadata=await sharp(file).metadata(),stats=await sharp(file).stats();
  assert.equal(metadata.hasAlpha,true,name+' must retain generated transparency');
  const alpha=stats.channels.at(-1);assert.equal(alpha.min,0,name);assert.equal(alpha.max,255,name);
  assert.ok(alpha.mean>15&&alpha.mean<180,name+' must be a glyph, not an opaque tile');
 }
});

test('each action uses its optimized generated raster mask, including legacy outline callers',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../src/features/article/components/ArticleActionIcon.tsx'),'utf8');
 const module={exports:{}},imports={
  'react/jsx-runtime':require('react/jsx-runtime'),'next/image':require('next/image'),
  '@/shared/lib/cn':{cn:(...values)=>values.filter(Boolean).join(' ')},
 };
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{
  module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]},
 });
 const names=['bookmark','copy_link','whatsapp','facebook','twitter','telegram'];
 for(const[index,name]of names.entries())for(const outline of [false,true]){
  const markup=renderToStaticMarkup(React.createElement(module.exports.ArticleActionIcon,{name,outline}));
  assert.match(markup,new RegExp('data-article-action="'+name+'"'));
  assert.match(markup,/aria-hidden="true"/);assert.match(markup,/mask-image:url/);
  assert.match(markup,new RegExp('%2Fv2%2F'+assets[index]+'\\.png'));
  assert.match(markup,/w=64/);assert.doesNotMatch(markup,/<svg|icon-sprite/);
 }
});
