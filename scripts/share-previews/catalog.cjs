const LOCALES=['id','en','uz'];
const validId=value=>typeof value==='string'&&/^[a-f0-9-]{36}$/i.test(value);
async function json(base,pathname){
 const res=await fetch(new URL(pathname,base),{signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw new Error('Preview catalogue unavailable: '+res.status);
 return res.json();
}
async function list(base,kind,locale){
 const items=[];
 for(let page=1;page<=50;page++){
  const body=await json(base,'/api/v1/'+kind+'?lang='+locale+'&page='+page+'&limit=100');
  if(!Array.isArray(body.data))throw new Error('Invalid preview catalogue');
  items.push(...body.data);
  if(items.length>=(body.meta?.total??body.data.length)||body.data.length<100)return items;
 }
 throw new Error('Preview catalogue exceeds bounded pagination');
}
function entityTarget(item,locale,kind){
 if(!validId(item.id)||typeof item.slug!=='string'||!item.slug||item.slug.length>160)throw new Error('Invalid public preview target');
 const segment=kind==='category'?'categories':'topics';
 return {locale,kind,key:item.id,path:'/'+locale+'/'+segment+'/'+encodeURIComponent(item.slug),title:item.name};
}
async function targets(base){
 const result=[];
 for(const locale of LOCALES){
  result.push({locale,kind:'home',key:'index',path:'/'+locale,title:'EGI Media'});
  const [categories,topics,media]=await Promise.all([list(base,'categories',locale),list(base,'topics',locale),json(base,'/api/v1/media?lang='+locale)]);
  const enabled=new Set(media.data.filter(item=>item.is_enabled).map(item=>item.id));
  result.push(...categories.map(item=>({...entityTarget(item,locale,'category'),publication:enabled.has(item.id)})),...topics.map(item=>({...entityTarget(item,locale,'topic'),publication:enabled.has(item.category_id)})));
 }
 return result;
}
module.exports={targets,entityTarget,list,LOCALES};
