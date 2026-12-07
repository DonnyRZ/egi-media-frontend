const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function load(file, imports = {}) {
  const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX,
  } });
  const module = { exports: {} };
  vm.runInNewContext(compiled.outputText, { module, exports: module.exports, Date, Set, Map, URL,
    require(name) { if (!(name in imports)) throw new Error("Unexpected import: " + name); return imports[name]; },
  });
  return module.exports;
}
const { selectHomepageNews, selectTrendingNews } = load("src/shared/utils/homepage-selection.ts");
test('radar health renders a truthful fallback when the source omits channel desk metadata',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
 const {RadarHealth}=load('src/features/cms/components/news-feed/RadarHealth.tsx',{
  'react/jsx-runtime':require('react/jsx-runtime'),
  '@tanstack/react-query':{useQuery:()=>({data:{enabled:true,availability:'degraded',sources:[{id:'qa',label:'QA source',reason:'Synthetic metadata',group:'QA group',active:true,channels:[{id:'unknown-desk'},{id:'known-desk',desks:['politics']}]}]}})},
  '@/features/cms/services/viral-issue.service':{fetchRadarStatus:()=>{throw Error('No network in render regression');}},
 });
 const markup=renderToStaticMarkup(React.createElement(RadarHealth,{enabled:true}));assert.match(markup,/cakupan desk belum divalidasi/);assert.match(markup.replace(/<!--.*?-->/g,''),/known-desk: politics/);assert.equal(renderToStaticMarkup(React.createElement(RadarHealth,{enabled:false})), '');
});
test('user table labels actions and prevents deleting the active account without blocking other users',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
 const {UserTable}=load('src/features/cms/components/users/UserTable.tsx',{
  '@/features/cms/constants/rbac':load('src/features/cms/constants/rbac.ts'),
  'react/jsx-runtime':require('react/jsx-runtime'),
  '@/features/cms/components/ui/Badge':{Badge:({children})=>React.createElement('span',null,children)},
  '@/features/cms/components/ui/Button':{Button:({children,size,variant,...props})=>React.createElement('button',props,children)},
  '@/features/cms/components/ui/Icons':{Icons:{edit:()=>null,trash:()=>null}},
 });
 const users=[{id:'me',fullName:'Admin aktif',email:'me@example.test',role:'superadmin'},{id:'other',fullName:'Editor lain',email:'other@example.test',role:'author'}];
 const markup=renderToStaticMarkup(React.createElement(UserTable,{users,canManageUsers:true,currentUserId:'me',onEdit(){},onDelete(){}}));
 assert.match(markup,/<button[^>]*aria-label="Hapus Admin aktif"[^>]*disabled/);assert.doesNotMatch(markup,/<button[^>]*aria-label="Hapus Editor lain"[^>]*disabled/);assert.match(markup,/aria-label="Edit Admin aktif"/);
 const readonly=renderToStaticMarkup(React.createElement(UserTable,{users,canManageUsers:false,onEdit(){},onDelete(){}}));assert.doesNotMatch(readonly,/<button/);
});
test('translation retry follows the current entity state rather than a historical failed job',()=>{
 const {canRetryTranslationJob,countRetryableTranslations}=load('src/features/cms/utils/translation-retry.ts');
 const base={entityType:'article',entityId:'a',articleStatus:'published',jobStatus:'failed',translationStatus:'failed'};
 assert.equal(canRetryTranslationJob(base),true);assert.equal(canRetryTranslationJob({...base,articleStatus:'scheduled'}),true);
 for(const translationStatus of ['none','pending','processing','ready'])assert.equal(canRetryTranslationJob({...base,translationStatus}),false);
 for(const jobStatus of ['queued','processing','succeeded'])assert.equal(canRetryTranslationJob({...base,jobStatus}),false);
 for(const articleStatus of ['draft','review','archived'])assert.equal(canRetryTranslationJob({...base,articleStatus}),false);
 assert.equal(canRetryTranslationJob({...base,entityType:'column'}),true);assert.equal(canRetryTranslationJob({...base,entityType:'column',articleStatus:'scheduled'}),false);
 assert.equal(countRetryableTranslations([base,{...base,id:'second attempt'},{...base,translationStatus:'ready'},{...base,entityType:'column'}]),2);
});
test('author dashboard loads permitted metrics without calling private ad administration',async()=>{
 const {API_ENDPOINTS}=load('src/shared/constants/api.constants.ts'),calls=[];
 const service=load('src/features/cms/services/cms-dashboard.service.ts',{
  '@/features/cms/services/cms-video.service':{fetchCmsVideos:async()=>({total:9})},
  '@/shared/constants/api.constants':{API_ENDPOINTS},
  '@/features/cms/mappers/cms.mapper':{mapCmsArticleListItem:value=>value},
  '@/shared/lib/axios-client':{axiosClient:{get:async(url)=>{calls.push(url);if(url===API_ENDPOINTS.ads)throw Error('Private ad access must not be requested');return url===API_ENDPOINTS.articlesStats?{data:{data:{total:3,draft:1,published:2,review:0,scheduled:0,archived:0,videos:9,activeAds:25}}}:{data:{meta:{total:9}}};}}},
 });
 const stats=await service.fetchDashboardStats(false);assert.equal(stats.draft,1);assert.equal(stats.published,2);assert.equal(stats.videos,9);assert.equal(calls.includes(API_ENDPOINTS.ads),false);
});
test('superadmin dashboard uses the scoped aggregate and propagates real metric failures',async()=>{
 const {API_ENDPOINTS}=load('src/shared/constants/api.constants.ts'),calls=[];let failed=false;
 const service=load('src/features/cms/services/cms-dashboard.service.ts',{
  '@/features/cms/services/cms-video.service':{fetchCmsVideos:async()=>({total:9})},
  '@/shared/constants/api.constants':{API_ENDPOINTS},
  '@/features/cms/mappers/cms.mapper':{mapCmsArticleListItem:value=>value},
  '@/shared/lib/axios-client':{axiosClient:{get:async(url,options)=>{calls.push({url,options});if(failed&&url===API_ENDPOINTS.articlesStats)throw Error('Statistics unavailable');return url===API_ENDPOINTS.articlesStats?{data:{data:{total:3,draft:1,published:2,review:0,scheduled:0,archived:0,videos:9,activeAds:25}}}:{data:{meta:{total:url===API_ENDPOINTS.ads?4:9}}};}}},
 });
 const stats=await service.fetchDashboardStats();assert.equal(stats.activeAds,25);assert.equal(calls.length,1);assert.equal(calls[0].url,API_ENDPOINTS.articlesStats);failed=true;await assert.rejects(()=>service.fetchDashboardStats(false),/Statistics unavailable/);
});
test('audit renders legacy curation publication consistently and offers its resource filter',()=>{
 const action=load('src/features/cms/utils/audit-action.ts'),resource=load('src/features/cms/utils/audit-resource.ts');
 for(const value of ['PUBLISH','PUBLISHED']){assert.equal(action.getAuditActionLabel(value),'PUBLISHED');assert.equal(action.getAuditActionTone(value),'success');}
 assert.equal(resource.resolveResourceTypeLabel(null,'cms_curation_drafts'),'Kurasi');assert.ok(resource.AUDIT_RESOURCE_TYPE_FILTER_OPTIONS.some(option=>option.value==='Kurasi'));
});
test('editorial article service forwards search and global sort with pagination to the server',async()=>{
  const {API_ENDPOINTS}=load('src/shared/constants/api.constants.ts'),calls=[];
  const service=load('src/features/cms/services/cms-article.service.ts',{
    '@/shared/constants/api.constants':{API_ENDPOINTS},
    '@/shared/lib/axios-client':{axiosClient:{get:async(url,options)=>{calls.push({url,params:options.params});return {data:{data:{items:[{id:'found'}],meta:{total:13,page:2,limit:10,total_pages:2}}}};}}},
    '@/features/cms/mappers/cms.mapper':{mapCmsArticleListItem:value=>value},
  });
  const result=await service.fetchManageArticles({page:2,limit:10,search:'outside current page',sort:'views',status:'draft'});
  assert.equal(calls[0].url,'/api/v1/articles/manage');assert.equal(calls[0].params.search,'outside current page');assert.equal(calls[0].params.sort,'views');assert.equal(calls[0].params.page,2);assert.equal(calls[0].params.status,'draft');assert.equal(result.total,13);assert.equal(result.totalPages,2);
});
test('CMS taxonomy reads private usage counts while public taxonomy contracts stay unchanged',async()=>{
  const {API_ENDPOINTS}=load('src/shared/constants/api.constants.ts'),calls=[];
  const service=load('src/features/cms/services/cms-taxonomy.service.ts',{
    '@/shared/constants/api.constants':{API_ENDPOINTS},
    '@/features/cms/mappers/cms.mapper':{mapTag:value=>value},
    '@/shared/lib/axios-client':{axiosClient:{get:async url=>{calls.push(url);return {data:{data:[{id:'used',name:'Used',article_count:7}]}};}}},
  });
  assert.equal((await service.fetchCmsCategories())[0].articleCount,7);
  assert.equal((await service.fetchCmsTopics())[0].articleCount,7);
  assert.deepEqual(calls,['/api/v1/cms/categories','/api/v1/cms/topics']);
  assert.equal(API_ENDPOINTS.categories,'/api/v1/categories');assert.equal(API_ENDPOINTS.topics,'/api/v1/topics');
});
test('CMS draft reads use the private endpoint while public reads and editorial writes retain their contracts', async () => {
  const { API_ENDPOINTS }=load('src/shared/constants/api.constants.ts');
  const calls=[];
  const axiosClient={get:async url=>{calls.push(['GET',url]);return {data:{data:{id:'draft'}}};},
    put:async url=>calls.push(['PUT',url]),delete:async url=>calls.push(['DELETE',url])};
  const service=load('src/features/cms/services/cms-article.service.ts',{
    '@/shared/constants/api.constants':{API_ENDPOINTS},'@/shared/lib/axios-client':{axiosClient},
    '@/features/cms/mappers/cms.mapper':{mapCmsArticleDetail:value=>value,mapCmsArticleListItem:value=>value},
  });
  assert.equal((await service.fetchCmsArticleById('draft')).id,'draft');
  await service.updateArticle('draft',{}); await service.deleteArticle('draft');
  assert.deepEqual(calls,[['GET','/api/v1/cms/articles/draft'],['PUT','/api/v1/articles/draft'],['DELETE','/api/v1/articles/draft']]);
  assert.equal(API_ENDPOINTS.articleById('draft'),'/api/v1/articles/draft');
});
const { selectCategoryPackage } = load("src/shared/utils/category-selection.ts");
const { extractYoutubeId } = load("src/shared/utils/format.ts");
const {articleNavigation} = load('src/features/article/utils/article-navigation.ts');
test('article navigation uses only attached, active topics from the originating publication', () => {
  const article = {category:{id:'politics',name:'Politik',slug:'politics'},topics:[
    {id:'foreign',name:'Gadget',slug:'technology-gadget'},
    {id:'retired',name:'Lama',slug:'retired'},
    {id:'parliament',name:'Parlemen',slug:'politics-parlemen'},
  ]};
  const media = {slug:'politics',display_name:'EGI Politik',topics:[
    {id:'retired',navigation_active:false},{id:'parliament',navigation_active:true},
  ]};
  const before = JSON.stringify(article);
  const result = articleNavigation(article,media);
  assert.equal(result.parent.href,'/categories/politics');
  assert.equal(result.current.href,'/topics/politics-parlemen');
  assert.deepEqual(Array.from(result.topics,topic=>topic.id),['parliament']);
  assert.equal(JSON.stringify(article),before);
});
test('legacy article payloads without topics or a category slug retain valid navigation', () => {
  assert.equal(articleNavigation({category:{id:'old-category',name:'Bisnis'}},null).current.href,'/categories/old-category');
  assert.equal(articleNavigation({category:null},null).current.href,'/');
  const media={slug:'technology',display_name:'EGI Teknologi',topics:[]};
  assert.equal(articleNavigation({category:null},media).current.href,'/categories/technology');
});
test('article presentation mapping preserves full title, HTML and original artwork while accepting optional topic links', () => {
  const {mapArticleDetailDto}=load('src/shared/mappers/article.mapper.ts',{
    '@/shared/utils/format':{calculateReadingTime:()=>2},
    '@/shared/utils/image':{resolveImageUrl:value=>value},
    '@/shared/constants/article.constants':{PUBLIC_ARTICLE_AUTHOR_NAME:'Tim Redaksi'},
  });
  const dto={id:'a',title:'Judul lengkap untuk halaman artikel dan SEO',slug:'full-title',summary:'Ringkasan asli',
    content:'<h2>Subjudul</h2><p>Teks <strong>asli</strong> dan <a href="https://example.org/source">sumber</a>.</p>',
    featured_image:'/original.jpg',featured_image_alt:'Foto asli',featured_image_caption:'Caption asli',featured_image_credit:'Redaksi',
    author:{id:'author',full_name:'Tim Redaksi'},category:{id:'desk',name:'Politik',slug:'politics'},published_at:'2026-11-01T00:00:00Z',
    topics:[{id:'p',name:'Parlemen',slug:'politics-parlemen'},{id:'old',name:'Tanpa tautan',slug:null}]};
  const before=JSON.stringify(dto);const article=mapArticleDetailDto(dto);
  assert.equal(article.title,dto.title);assert.equal(article.content,dto.content);
  assert.equal(article.featuredImage,dto.featured_image);assert.equal(article.featuredImageCaption,dto.featured_image_caption);
  assert.equal(article.featuredImageCredit,dto.featured_image_credit);
  assert.equal(article.topics.length,1);assert.equal(article.topics[0].slug,'politics-parlemen');
  assert.equal(mapArticleDetailDto({...dto,topics:undefined}).topics.length,0);
  assert.equal(JSON.stringify(dto),before);
});
const { optionalNumber } = load("src/features/cms/utils/optional-number.ts");
const {safeImageSource}=load("src/shared/utils/safe-image.ts",{"@/shared/constants/site.constants":{FALLBACK_ARTICLE_IMAGE:"/fallback.svg"}});
test("broken and unsupported image sources have a safe local fallback",()=>{
  for(const src of [null,"ftp://example.invalid/photo.png","javascript:alert(1)","not a URL","https://user:pass@example.invalid/a.png"])assert.equal(safeImageSource(src),"/fallback.svg");
  for(const src of ["/images/photo.png","https://example.invalid/a.png","http://example.invalid/a.png"])assert.equal(safeImageSource(src),src);
});
test("empty optional video fields stay null and entered numbers remain numeric", () => {
  for(const value of ["",null,undefined]) assert.equal(optionalNumber(value),null);
  assert.equal(optionalNumber("45"),45);assert.equal(optionalNumber(1),1);
});
test("category selection fills failed pins, keeps scope and never mutates the pool", () => {
  const pool=Array.from({length:20},(_,i)=>make(i,{category:{id:"desk"}}));
  const before=JSON.stringify(pool);
  const config={lead_id:"missing",supporting_ids:["missing","2","2"],editor_ids:["3","3"]};
  const selected=[make(24,{category:{id:"wrong"}}),make(25,{category:{id:"desk"},status:"draft"})];
  const out=selectCategoryPackage("desk",pool,selected,config);
  assert.equal(out.lead.id,"0");assert.equal(out.supporting.length,5);
  assert.equal(out.supporting[0].id,"2");assert.equal(out.editors.length,1);
  assert.deepEqual(out.latest.map(a=>a.id),["0","1","2","3","4","5"]);
  assert.equal(out.rest.length,14);
  assert.equal(JSON.stringify(pool),before);
});
test("frontend YouTube parser accepts supported URL forms and rejects spoofed hosts", () => {
  for(const url of ["https://youtu.be/dQw4w9WgXcQ?t=1","https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ","https://youtube.com/shorts/dQw4w9WgXcQ","https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"])assert.equal(extractYoutubeId(url),"dQw4w9WgXcQ");
  for(const url of ["https://youtube.com.evil.invalid/watch?v=dQw4w9WgXcQ","javascript:alert(1)","https://user:pass@youtube.com/watch?v=dQw4w9WgXcQ"])assert.equal(extractYoutubeId(url),null);
});
const { HOMEPAGE_LIMITS, HOMEPAGE_PLACEMENTS } = load("src/shared/constants/homepage.constants.ts");
const make = (id, extra = {}) => ({ id: String(id), title: "Story " + id,
  publishedAt: new Date(Date.UTC(2026, 0, 1) - id * 1000).toISOString(), ...extra });
const select = (extra = {}) => selectHomepageNews({ heroes: [], headlines: [], latest: [], pool: [], ...extra });
const openingPackage = (result) => [result.hero.featured, ...result.hero.headlines, ...result.hero.latest].filter(Boolean);

for (const count of [0, 1, 2, 3, 5, 20]) {
  test("fallback with " + count + " published articles keeps the opening package unique and fills Latest News", () => {
    const pool = Array.from({ length: count }, (_, i) => make(i));
    const before = JSON.stringify(pool);
    const result = select({ pool });
    const opening = openingPackage(result);
    assert.equal(new Set(opening.map(a => a.id)).size, opening.length);
    assert.equal(opening.length, Math.min(count, 12));
    assert.equal(result.latest.length, Math.min(count, 6));
    assert.equal(new Set(result.latest.map(a => a.id)).size, result.latest.length);
    if (count) assert.equal(result.latest[0].id, result.hero.featured.id);
    assert.ok(result.hero.headlines.length <= 5);
    assert.ok(result.hero.latest.length <= 6);
    if (count >= 3) assert.ok(result.hero.headlines.length && result.hero.latest.length);
    assert.equal(JSON.stringify(pool), before);
  });
}
test("editorial Hero and Headline order win while Latest News stays chronological", () => {
  const oldHero = make(100);
  const newHero = make(50);
  const first = make(80, { headlinePosition: 1 });
  const second = make(81, { headlinePosition: 2 });
  const result = select({ heroes: [oldHero, newHero], headlines: [second, newHero, first],
    latest: [first, second, newHero, make(90)], pool: Array.from({ length: 20 }, (_, i) => make(i)) });
  assert.equal(result.hero.featured.id, newHero.id);
  assert.equal(result.hero.headlines[0].id, first.id);
  assert.equal(result.hero.headlines[1].id, second.id);
  assert.equal(result.hero.latest[0].id, "90");
  assert.equal(result.latest.map(a => a.id).join(","), "0,1,2,3,4,5");
  assert.equal(new Set(openingPackage(result).map(a => a.id)).size, openingPackage(result).length);
});
test("non-published, missing dates and future dates never enter fallback", () => {
  const invalid = ["draft", "review", "scheduled", "archived"].map((status, i) => make(i, { status }));
  invalid.push(make(5, { publishedAt: null }), make(6, { publishedAt: "bad-date" }),
    make(7, { publishedAt: new Date(Date.now() + 100000).toISOString() }));
  const result = select({ pool: invalid });
  assert.equal(openingPackage(result).length, 0);
  assert.equal(result.latest.length, 0);
});

function repository(fetchArticles, fetchCategories = async () => ({ items: [] })) {
  return load("src/shared/repositories/homepage.repository.ts", {
    "@/shared/constants/homepage.constants": { HOMEPAGE_LIMITS, HOMEPAGE_PLACEMENTS },
    "@/shared/services/article.service": { fetchArticles },
    "@/shared/services/category.service": { fetchCategories },
    "@/shared/services/topic.service": { fetchTopics: async () => ({ items: [] }) },
    "@/shared/utils/unique-articles": { takeUniqueArticles: (items) => items },
    "@/shared/utils/homepage-selection": { selectHomepageNews, selectTrendingNews },
    "@/features/curation/service": { fetchCuration: async () => ({ slots: null, articles: [], videos: [] }) },
    "@/features/curation/selection": { applyHome: data => data },
  });
}
test("partial API failures retain fallback and expose retry, without writes", async () => {
  const calls = [];
  const { getHomepageNews } = repository(async (params) => {
    calls.push(params);
    if (params.placement) throw new Error("offline");
    return { items: Array.from({ length: 20 }, (_, i) => make(i)), total: 20 };
  }, async () => { throw new Error("taxonomy offline"); });
  const result = await getHomepageNews("uz");
  assert.ok(result.hero.featured);
  assert.ok(result.failedSections.includes("hero"));
  assert.ok(result.failedSections.includes("latest"));
  assert.ok(result.failedSections.includes("categories"));
  assert.ok(calls.every(call => call.lang === "uz"));
  assert.ok(calls.some(call => !call.placement && call.sort === "latest" && call.limit === 20));
});
test("complete article API outage is distinguishable from an empty catalog", async () => {
  const failed = await repository(async () => { throw new Error("offline"); }).getHomepageNews();
  const empty = await repository(async () => ({ items: [], total: 0 })).getHomepageNews();
  assert.equal(failed.hero.featured, null);
  assert.ok(failed.failedSections.length);
  assert.equal(empty.failedSections.length, 0);
});
test("Trending is manual, chronological, unique and excludes non-published stories", async () => {
  const tagged = [make(8), make(2), make(2), make(1, { status: "draft" }), make(4)];
  const before = JSON.stringify(tagged);
  assert.equal(selectTrendingNews(tagged).map(a => a.id).join(","), "2,4,8");
  assert.equal(JSON.stringify(tagged), before);
  const calls = [];
  const result = await repository(async params => {
    calls.push(params);
    return { items: params.placement === "trending" ? tagged : [make(0)], total: 1 };
  }).getHomepageNews();
  assert.equal(result.breaking.map(a => a.id).join(","), "2,4,8");
  assert.ok(!calls.some(params => params.sort === "popular"));
});
test("empty Trending never borrows from latest published articles", async () => {
  const result = await repository(async params => ({
    items: params.placement === "trending" ? [] : [make(0)], total: 1,
  })).getHomepageNews();
  assert.equal(result.breaking.length, 0);
  assert.equal(result.latest.length, 1);
});
test("video mounts as a poster; iframe is created only for requested playback", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { VideoPoster } = load("src/features/videos/components/VideoPoster.tsx", {
    "@/features/videos/components/VideoPlayOverlay":{VideoPlayOverlay:()=>React.createElement('span',null,'Play')},
    react: React, "react/jsx-runtime": require("react/jsx-runtime"),
    "next/image": { default: (props) => React.createElement("img", { src: props.src, alt: props.alt }) },
    "@/shared/constants/site.constants": { FALLBACK_VIDEO_THUMBNAIL: "/images/fallback-video.svg" },
    "@/features/videos/components/VideoThumbnail": { VideoThumbnail: ({ video, alt }) => React.createElement("img", { src: video.thumbnailUrl || "/images/fallback-video.svg", alt }) },
    "@/shared/lib/cn": { cn: (...values) => values.filter(Boolean).join(" ") },
  });
  const { VideoEmbed } = load("src/features/videos/components/VideoEmbed.tsx", {
    react: React, "react/jsx-runtime": require("react/jsx-runtime"),
    "next-intl": { useTranslations: () => key => key },
    "@/features/videos/components/VideoPoster": { VideoPoster },
    "@/shared/utils/format": { getYoutubeEmbedUrl: () => "https://www.youtube.com/embed/test" },
    "@/shared/lib/cn": { cn: (...values) => values.filter(Boolean).join(" ") },
  });
  const video = { id: "v1", title: "Video", url: "https://www.youtube.com/watch?v=test", thumbnailUrl: null };
  const poster = renderToStaticMarkup(React.createElement(VideoEmbed, { video }));
  assert.match(poster, /<button/);
  assert.doesNotMatch(poster, /<iframe/);
  const playing = renderToStaticMarkup(React.createElement(VideoEmbed, { video, autoplay: true }));
  assert.match(playing, /<iframe/);
  assert.match(playing, /autoplay=1/);
});
