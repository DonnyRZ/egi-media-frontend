const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
function load(file,imports) {
  const module={exports:{}};
  const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  vm.runInNewContext(source,{module,exports:module.exports,URL,require:name=>{assert.ok(name in imports,name);return imports[name];}});
  return module.exports;
}
const site={SITE_NAME:'EGI Media',SITE_ICONS:{icon:[{url:'/images/egi-media-mark.png?v=brand'}]},PLACEHOLDER_IMAGE_BASE:'https://picsum.photos/seed'};
const metadata=load('src/features/article/utils/article-metadata.ts',{
  '@/shared/config/env':{env:{siteUrl:'https://egi-media.com/'}},
  '@/shared/constants/article.constants':{PUBLIC_ARTICLE_AUTHOR_NAME:'Tim Redaksi'},
  '@/shared/constants/site.constants':site,
});
const article={id:'ab71c763-c48d-4274-a930-0ade3ed8df7a',slug:'bsi-mobile-banking',title:'Judul artikel',summary:'Ringkasan artikel',featuredImage:'https://egi-media.com/uploads/bsi.jpg',featuredImageAlt:'Ilustrasi BSI',publishedAt:'2026-12-01T06:54:24.651Z',category:{name:'Bisnis'},topics:[{name:'Keuangan & Perbankan'}]};

test('article metadata overrides generic site previews with the real headline, image and canonical share URL in all locales',()=>{
  for (const [locale,title] of [['id','Berita BSI'],['en','BSI News'],['uz','BSI yangiliklari']]) {
    const result=metadata.buildArticleMetadata({...article,title},locale,'Fallback');
    assert.equal(result.openGraph.title,title);assert.equal(result.twitter.title,title);
    assert.equal(result.openGraph.type,'article');assert.equal(result.twitter.card,'summary_large_image');
    assert.equal(result.openGraph.description,article.summary);assert.equal(result.twitter.description,article.summary);
    assert.equal(result.openGraph.images[0].url,article.featuredImage);assert.equal(result.twitter.images[0].url,article.featuredImage);
    assert.equal(result.openGraph.images[0].secureUrl,article.featuredImage);assert.equal(result.openGraph.images[0].alt,article.featuredImageAlt);
    assert.equal(result.openGraph.url,`https://egi-media.com/${locale}/articles/${article.id}`);
    assert.equal(result.alternates.canonical,metadata.getArticleShareUrl(article.id,locale));
    assert.equal(result.openGraph.publishedTime,article.publishedAt);
  }
});

test('relative uploads become absolute; missing, synthetic and invalid images use the EGI brand instead of unrelated stock',()=>{
  const relative=metadata.buildArticleMetadata({...article,featuredImage:'/uploads/cover.jpg'},'id','Fallback');
  assert.equal(relative.openGraph.images[0].url,'https://egi-media.com/uploads/cover.jpg');
  for (const featuredImage of [null,'https://picsum.photos/seed/demo/800/500','javascript:alert(1)','data:image/png;base64,AAA','https://[broken','https://secret@private.invalid/a.jpg']) {
    const result=metadata.buildArticleMetadata({...article,featuredImage,featuredImageAlt:null,summary:'  '},'en','English fallback');
    assert.equal(result.openGraph.images[0].url,'https://egi-media.com/images/egi-media-mark.png?v=brand');
    assert.equal(result.description,'English fallback');assert.equal(result.openGraph.images[0].alt,article.title);
  }
});

test('the route generates complete social metadata for both article IDs and translated slugs',async()=>{
  const calls=[];
  const route=load('src/app/[locale]/articles/[slug]/page.tsx',{
    react:{cache:fn=>fn},'react/jsx-runtime':{},'next/navigation':{},
    'next-intl/server':{getTranslations:async()=>key=>key==='siteDescription'?'Fallback':key},
    '@/features/article/components/ArticleReading':{},'@/features/article/components/ArticleLocaleShell':{},'@/features/article/components/RelatedArticles':{},
    '@/shared/lib/errors':{},
    '@/shared/repositories/article.repository':{
      getArticleById:async(key,locale)=>{calls.push(['id',key,locale]);return {...article,title:locale+' headline'};},
      getArticleBySlug:async(key,locale)=>{calls.push(['slug',key,locale]);return {...article,title:locale+' headline'};},
    },
    '@/shared/utils/article-path':{normalizeArticleSlug:decodeURIComponent,isArticleId:value=>value===article.id},
    '@/shared/utils/locale':{toContentLocale:value=>value},
    '@/features/article/utils/article-metadata':metadata,
  });
  for (const slug of [article.id,'berita%20bsi']) {
    const result=await route.generateMetadata({params:Promise.resolve({locale:'uz',slug})});
    assert.equal(result.openGraph.title,'uz headline');assert.equal(result.openGraph.images[0].url,article.featuredImage);
    assert.equal(result.openGraph.url,`https://egi-media.com/uz/articles/${article.id}`);
  }
  assert.deepEqual(calls,[['id',article.id,'uz'],['slug','berita bsi','uz']]);
});
