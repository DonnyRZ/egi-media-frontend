const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ts=require('typescript');

function load(file,imports={}){
  const module={exports:{}};
  const source=fs.readFileSync(path.join(__dirname,'../src/features/media',file),'utf8');
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,
    {module,exports:module.exports,require:name=>imports[name],Date});
  return module.exports;
}
const {selectVideoPage}=load('video-carousel.ts');
const videos=Array.from({length:6},(_,i)=>({id:String(i),title:'Video '+i}));
const ids=page=>Array.from(page.items,v=>v.id);

test('desktop advances one video at a time with three in view; compact shows one',()=>{
  assert.deepEqual(ids(selectVideoPage(videos,null,false)),['0','1','2']);
  assert.deepEqual(ids(selectVideoPage(videos,'1',false)),['1','2','3']);
  assert.deepEqual(ids(selectVideoPage(videos,'2',false)),['2','3','4']);
  assert.deepEqual(ids(selectVideoPage(videos,'3',false)),['3','4','5']);
  assert.deepEqual(ids(selectVideoPage(videos,'5',false)),['5','0','1']);
  assert.equal(selectVideoPage(videos,'3',false).count,6);
  for(const video of videos){const out=selectVideoPage(videos,video.id,true);assert.deepEqual(ids(out),[video.id]);assert.equal(out.count,6);}
});
test('viewport and refreshed ordering keep the anchored video visible; removed anchors use newest',()=>{
  assert.ok(ids(selectVideoPage(videos,'4',false)).includes('4'));
  assert.deepEqual(ids(selectVideoPage(videos,'4',true)),['4']);
  assert.ok(ids(selectVideoPage([{id:'new'},...videos],'4',false)).includes('4'));
  assert.deepEqual(ids(selectVideoPage(videos,'removed',false)),['0','1','2']);
});
test('short and empty catalogs contain no fillers and no unnecessary pages',()=>{
  for(const length of [0,1,2,3,4,5]){
    const input=videos.slice(0,length);const before=JSON.stringify(input);
    const count=length?(length>3?length:1):0;
    const pages=Array.from({length:count},(_,i)=>selectVideoPage(input,input[i].id,false));
    assert.deepEqual([...new Set(pages.flatMap(ids))],input.map(v=>v.id));
    assert.equal(selectVideoPage(input,null,false).count,count);
    assert.deepEqual(ids(selectVideoPage(input,'missing',false)),input.slice(0,3).map(v=>v.id));
    assert.equal(JSON.stringify(input),before);
  }
});

function harness(initialVideos=videos,compact=false){
  const slots=[];let cursor=0,dirty=false,effects=[],tree;
  const react={
    useState(initial){const i=cursor++;if(!slots[i])slots[i]={value:initial};return[slots[i].value,value=>{const next=typeof value==='function'?value(slots[i].value):value;if(next!==slots[i].value){slots[i].value=next;dirty=true;}}];},
    useRef(initial){const i=cursor++;return slots[i]||(slots[i]={current:initial});},
    useEffect(fn,deps){const i=cursor++;if(!slots[i]||deps.some((v,j)=>!Object.is(v,slots[i].deps[j]))){slots[i]={deps};effects.push(fn);}},
  };
  const jsx=(type,props,key)=>({type,props:props||{},key});
  const {MediaVideos}=load('components/MediaVideos.tsx',{
    react,'react/jsx-runtime':{jsx,jsxs:jsx},'next-intl':{useLocale:()=> 'en',useTranslations:()=>key=>key},
    '@/i18n/navigation':{Link:'Link'},'@/features/videos/components/VideoEmbed':{VideoEmbed:'VideoEmbed'},
    '@/features/videos/components/VideoCardFrame':{VideoCardFrame:'VideoCardFrame'},
    '../hooks/useMediaTrack':{useMediaTrack:options=>{
      const goTo=next=>options.onChange(((next%options.count)+options.count)%options.count);
      return {viewportRef:{current:null},trackStyle:{},dragging:false,settling:false,goTo,
        slides:Array.from({length:options.count},(_,index)=>({index,key:index,visible:Array.from({length:Math.min(options.visible,options.count)},(_,offset)=>(options.position+offset)%options.count).includes(index)})),
        handlers:{onWheel:e=>goTo(options.position+e.direction)}};
    }},
    '@/features/homepage/hooks/useHighlightSnapshot':{useHighlightSnapshot:snapshot=>({snapshot,frameRef:{current:null},setFocused(){},gesture(){},endGesture(){}})},
    '../video-carousel':{selectVideoPage},'../copy':{mediaCopy:()=>({videos:'Technology Videos',page:'Page {current} of {total}'})},
  });
  let props={data:{media:{name:'Technology'},videos:initialVideos,latest_pagination:{as_of:'2026-10-22T00:00:00Z'}},compact};
  const render=()=>{let n=0;do{dirty=false;cursor=0;effects=[];tree=MediaVideos(props);effects.forEach(fn=>fn());if(++n>15)throw Error('Unstable render');}while(dirty);return tree;};
  const walk=node=>!node?[]:Array.isArray(node)?node.flatMap(walk):typeof node==='object'?[node,...walk(node.props?.children)]:[];
  const nodes=()=>walk(tree);
  render();
  return {render,nodes,setProps:change=>{props={...props,...change};render();},
    ids:()=>nodes().filter(n=>n.props.className==='media-video-slide'&&!n.props.inert).map(n=>n.props.children.props.media.props.video.id),
    button:label=>nodes().find(n=>n.type==='button'&&n.props['aria-label']===label)};
}
test('arrows and dots advance one video and loop without a view-all link',()=>{
  const h=harness();assert.deepEqual(h.ids(),['0','1','2']);
  assert.equal(h.button('previous').props.disabled,false);
  h.button('next').props.onClick();h.render();assert.deepEqual(h.ids(),['1','2','3']);
  h.button('next').props.onClick();h.render();assert.deepEqual(h.ids(),['2','3','4']);
  h.button('next').props.onClick();h.render();assert.deepEqual(h.ids(),['3','4','5']);
  h.button('next').props.onClick();h.render();assert.deepEqual(h.ids(),['0','4','5']);
  h.button('next').props.onClick();h.render();assert.deepEqual(h.ids(),['0','1','5']);
  h.button('next').props.onClick();h.render();assert.deepEqual(h.ids(),['0','1','2']);
  h.button('previous').props.onClick();h.render();assert.deepEqual(h.ids(),['0','1','5']);
  h.button('Page 4 of 6').props.onClick();h.render();
  h.button('previous').props.onClick();h.render();assert.deepEqual(h.ids(),['2','3','4']);
  h.button('Page 1 of 6').props.onClick();h.render();assert.deepEqual(h.ids(),['0','1','2']);
  assert.equal(h.nodes().some(n=>n.type==='Link'&&n.props.href.startsWith('/videos?')),false);
});
test('an open player holds its video package through refresh and navigation releases it',()=>{
  const h=harness();h.nodes().find(n=>n.type==='VideoCardFrame').props.media.props.onPlay();h.render();
  const nextVideos=[{id:'new',title:'New'},...videos];
  h.setProps({data:{media:{name:'Technology'},videos:nextVideos,latest_pagination:{as_of:'2026-10-22T00:01:00Z'}}});
  assert.deepEqual(h.ids(),['0','1','2']);
  h.button('next').props.onClick();h.render();assert.ok(h.ids().includes('1'));
  h.setProps({compact:true});assert.deepEqual(h.ids(),['1']);
});
test('single desktop package hides controls and mobile gestures switch one video',()=>{
  assert.equal(harness(videos.slice(0,3)).nodes().some(n=>n.type==='button'),false);
  assert.equal(harness([]).nodes().length,0);
  const h=harness(videos,true);
  h.nodes().find(n=>n.props.id==='media-video-page').props.onWheel({direction:1});h.render();
  assert.deepEqual(h.ids(),['1']);
});
test('offscreen slides stay inert and hidden from the accessibility tree',()=>{
  const h=harness();const slides=()=>h.nodes().filter(n=>n.props.className==='media-video-slide');
  assert.deepEqual(slides().map(n=>n.props.inert),[false,false,false,true,true,true]);
  assert.ok(slides().filter(n=>n.props.inert).every(n=>n.props['aria-hidden']===true));
  h.button('next').props.onClick();h.render();
  assert.deepEqual(slides().map(n=>n.props.inert),[true,false,false,false,true,true]);
});
