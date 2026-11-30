const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ts=require('typescript');
const {QueryClient,QueryObserver}=require('@tanstack/query-core');

// Exercise the controller against the real query/cache observer, with only React's
// state dispatcher and the HTTP boundary simulated. No browser or database needed.
function harness(){
  const client=new QueryClient({defaultOptions:{queries:{retryDelay:0}}});
  const slots=[];let cursor=0,dirty=true,effects=[],observer,unsubscribe,lastOptions;
  const requests=[];const failed=new Set();const catalogs=new Map();
  const react={
    useState(initial){const index=cursor++;if(!slots[index])slots[index]={value:initial};return [slots[index].value,value=>{const next=typeof value==='function'?value(slots[index].value):value;if(next!==slots[index].value){slots[index].value=next;dirty=true;}}];},
    useRef(initial){const index=cursor++;return slots[index]||(slots[index]={current:initial});},
    useCallback(fn){return fn;},
    useEffect(fn,deps){const index=cursor++;const old=slots[index];if(!old||deps.some((value,i)=>!Object.is(value,old.deps[i]))){slots[index]={deps};effects.push(fn);}},
  };
  const fetchPage=async(id,lang,pagination,requested,anchor)=>{
    requests.push({id,lang,asOf:pagination.as_of,page:requested,anchor});
    if(failed.has(requested))throw new Error('offline');
    const items=catalogs.get(pagination.as_of).filter(article=>!pagination.exclude_ids.includes(article.id));
    const anchorIndex=items.findIndex(article=>article.id===anchor);
    const page=Math.max(1,Math.min(Math.ceil(items.length/pagination.page_size)||1,anchorIndex>=0?Math.floor(anchorIndex/pagination.page_size)+1:requested));
    return {items:items.slice((page-1)*pagination.page_size,page*pagination.page_size),page,page_size:pagination.page_size,total:items.length};
  };
  const imports={react,'next-intl':{useLocale:()=> 'en'},'../services/media.service':{fetchMediaLatestPage:fetchPage},
    '@tanstack/react-query':{useQueryClient:()=>client,useQuery:options=>{
      lastOptions=options;
      if(!observer){observer=new QueryObserver(client,options);unsubscribe=observer.subscribe(()=>{dirty=true;});}
      else observer.setOptions(options);
      return observer.getCurrentResult();
    }}};
  const moduleCopy={exports:{}};
  const source=fs.readFileSync(path.join(__dirname,'../src/features/media/hooks/useLatestCarousel.ts'),'utf8');
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{module:moduleCopy,exports:moduleCopy.exports,require:name=>imports[name]});
  let data,out;
  function render(){
    let attempts=0;
    do{dirty=false;cursor=0;effects=[];out=moduleCopy.exports.useLatestCarousel(data);for(const effect of effects)effect();if(++attempts>30)throw new Error('Controller did not stabilize');}while(dirty);
    return out;
  }
  return {
    requests,failed,catalogs,client,
    setData(value){data=value;dirty=true;return render();},
    render,
    async settle(){for(let i=0;i<40;i++){await new Promise(resolve=>setTimeout(resolve,0));render();if(!client.isFetching())return out;}throw new Error('Queries did not settle');},
    get options(){return lastOptions;},
    close(){unsubscribe?.();observer?.destroy();client.clear();},
  };
}

function landing(ids,asOf='2026-10-22T08:00:00.000Z',pageSize=4){
  const articles=ids.map(id=>({id}));
  return {media:{id:'technology'},latest:articles.slice(0,pageSize),latest_pagination:{total:articles.length,page_size:pageSize,as_of:asOf,exclude_ids:['hero','module']}};
}
const ids='abcdefghij'.split('');
const itemIds=out=>Array.from(out.items,article=>article.id);

test('prefetched pages replace the current package and going back uses the cache',async()=>{
  const h=harness();
  try{
    const data=landing(ids);h.catalogs.set(data.latest_pagination.as_of,ids.map(id=>({id})));
    h.setData(data);let out=await h.settle();assert.deepEqual(itemIds(out),['a','b','c','d']);assert.equal(out.count,3);
    const pageTwoRequests=()=>h.requests.filter(r=>r.page===2).length;
    assert.equal(pageTwoRequests(),1);out.goTo(2);out=await h.settle();assert.deepEqual(itemIds(out),['e','f','g','h']);assert.equal(pageTwoRequests(),1);
    out.goTo(1);out=await h.settle();assert.deepEqual(itemIds(out),['a','b','c','d']);assert.equal(h.requests.filter(r=>r.page===1).length,0);
    out.goTo(-1);out.goTo(99);assert.equal(h.render().page,1);
    out.goTo(3);out=await h.settle();assert.deepEqual(itemIds(out),['i','j']);assert.equal(out.page,3);
  }finally{h.close();}
});

test('failed page requests retain the last successful package until retry succeeds',async()=>{
  const h=harness();
  try{
    const data=landing(ids);h.catalogs.set(data.latest_pagination.as_of,ids.map(id=>({id})));h.failed.add(3);
    h.setData(data);let out=await h.settle();out.goTo(2);out=await h.settle();out.goTo(3);out=await h.settle();
    assert.equal(out.error,true);assert.deepEqual(itemIds(out),['e','f','g','h']);assert.equal(out.page,2);
    h.failed.delete(3);out.retry();out=await h.settle();assert.equal(out.error,false);assert.deepEqual(itemIds(out),['i','j']);assert.equal(out.page,3);
  }finally{h.close();}
});

test('refresh anchors the reader to the same story even when newer stories move it to another page',async()=>{
  const h=harness();
  try{
    const first=landing(ids);h.catalogs.set(first.latest_pagination.as_of,ids.map(id=>({id})));h.setData(first);
    let out=await h.settle();out.goTo(2);out=await h.settle();assert.equal(out.items[0].id,'e');
    const updated=[...Array.from({length:8},(_,i)=>'new-'+i),...ids];const next=landing(updated,'2026-10-22T08:01:00.000Z');
    h.catalogs.set(next.latest_pagination.as_of,updated.map(id=>({id})));h.setData(next);out=await h.settle();
    assert.equal(out.page,4);assert.equal(out.items[0].id,'e');assert.equal(out.count,5);assert.ok(h.requests.some(r=>r.anchor==='e'));
  }finally{h.close();}
});
