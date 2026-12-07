const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ts=require('typescript'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');

function readingComponent(){
 const source=fs.readFileSync(path.join(__dirname,'../src/features/article/components/ArticleReading.tsx'),'utf8'),module={exports:{}};
 const marker=name=>function SectionMarker(){return React.createElement('div',{'data-section':name},name)};
 const imports={
  'react/jsx-runtime':require('react/jsx-runtime'),
  './ArticleHeader':{ArticleHeader:marker('headline')},
  './ArticleEngagement':{ArticleEngagement:marker('sharing')},
  './ArticleHero':{ArticleHero:marker('hero')},
  './ArticleBody':{ArticleBody:({content})=>React.createElement('p',{'data-section':'body'},content)},
  './ArticleReadingFooter':{ArticleReadingFooter:marker('article-footer')},
 };
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module,exports:module.exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]}});
 return module.exports.ArticleReading;
}

test('reading order keeps the complete article and its footer before related recommendations',()=>{
 const ArticleReading=readingComponent(),article={id:'story',title:'Current story',content:'The complete original article body.',shareCount:0};
 const related=React.createElement('aside',{'data-section':'related','aria-label':'Baca Juga'},'Recommendations');
 const html=renderToStaticMarkup(React.createElement(ArticleReading,{article,shareUrl:'https://example.test/story',related}));
 const sections=[...html.matchAll(/data-section="([^"]+)"/g)].map(match=>match[1]);
 assert.deepEqual(sections,['headline','sharing','hero','body','article-footer','related']);
 assert.match(html,/article-reading-related/);assert.doesNotMatch(html,/article-reading-sidebar/);
 assert.match(html,/The complete original article body\./);
});

test('missing recommendations do not create a complementary region or change the article reading order',()=>{
 const ArticleReading=readingComponent(),article={id:'story',title:'Story without recommendations',content:'Still readable.',shareCount:0};
 const html=renderToStaticMarkup(React.createElement(ArticleReading,{article,shareUrl:'https://example.test/story',related:null}));
 assert.doesNotMatch(html,/<aside|article-reading-sidebar/);assert.match(html,/Still readable\./);
 assert.ok(html.indexOf('data-section="article-footer"')>html.indexOf('data-section="body"'));
});
