const {createHash}=require('node:crypto');
const WIDTH=1200,HEIGHT=700;
const SCREENSHOT_CSS='.site-top-banner,.home-sidebar-ad,.media-opening-ad{display:none!important} *,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
async function ready(page,target){
 await page.waitForFunction(({kind,publication})=>{
  if(publication&&!document.querySelector('.publication-header'))return false;
  if(kind==='home')return Boolean(document.querySelector('.home-lead-card h1'));
  if(kind==='topic')return !document.querySelector('.topic-editorial-skeleton')&&Boolean(document.querySelector('.topic-editorial-opening,.topic-editorial-empty'));
  return !document.querySelector('.media-loading')&&Boolean(document.querySelector('.media-opening,.media-latest,.category-editorial,.publication-footer'));
 },target,{timeout:20000});
 await page.evaluate(async()=>{
  await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,10000))]);
  const images=[...document.images].filter(image=>{const b=image.getBoundingClientRect();return b.top<700&&b.bottom>0});
  await Promise.race([Promise.all(images.map(image=>image.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,10000))]);
 });
}
async function fingerprint(page,target){
 const data=await page.evaluate(kind=>{
  const selector=kind==='home'?'.home-opening':kind==='topic'?'.topic-editorial':'.media-opening,.media-latest,.category-desk';
  const area=document.querySelector(selector)||document.querySelector('main');
  if(!area)throw new Error('No rendered opening to capture');
  return {text:area.innerText,images:[...area.querySelectorAll('img')].map(i=>i.getAttribute('src')),
   styles:[...document.querySelectorAll('link[rel=stylesheet]')].map(i=>i.href),title:document.title};
 },target.kind);
 return createHash('sha256').update(JSON.stringify(data)).digest('hex');
}
async function capture(context,base,target,previous){
 const page=await context.newPage();
 try{
  const response=await page.goto(new URL(target.path,base).href,{waitUntil:'domcontentloaded',timeout:30000});
  if(response.status()!==200)throw new Error('Preview target returned '+response.status());
  await page.addStyleTag({content:SCREENSHOT_CSS});await ready(page,target);
  const signature=await fingerprint(page,target);
  if(previous?.fingerprint===signature&&Date.now()-Date.parse(previous.capturedAt)<86400000)return null;
  const bytes=await page.screenshot({type:'jpeg',quality:85,clip:{x:0,y:0,width:WIDTH,height:HEIGHT},animations:'disabled'});
  return {bytes,entry:{hash:createHash('sha256').update(bytes).digest('hex'),width:WIDTH,height:HEIGHT,fingerprint:signature,capturedAt:new Date().toISOString(),path:target.path,title:target.title}};
 }finally{await page.close()}
}
module.exports={capture,WIDTH,HEIGHT};
