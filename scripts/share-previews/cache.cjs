const fs=require('node:fs/promises'),path=require('node:path'),{randomUUID}=require('node:crypto');
async function readManifest(directory){
 try{const value=JSON.parse(await fs.readFile(path.join(directory,'manifest.json'),'utf8'));if(value.version!==1||!value.entries)throw new Error('Invalid manifest');return value}
 catch(error){if(error.code==='ENOENT')return {version:1,entries:{}};throw error}
}
async function atomic(file,bytes){
 const temporary=file+'.'+randomUUID()+'.tmp';
 await fs.writeFile(temporary,bytes,{mode:0o644});await fs.rename(temporary,file);
}
function namespace(target){return target.locale+'/'+target.kind+'/'+target.key}
async function publish(directory,manifest,target,result){
 const folder=path.join(directory,target.locale,target.kind,target.key);
 await fs.mkdir(folder,{recursive:true,mode:0o755});
 await atomic(path.join(folder,result.entry.hash+'.jpg'),result.bytes);
 manifest.entries[namespace(target)]=result.entry;manifest.updatedAt=new Date().toISOString();
 await atomic(path.join(directory,'manifest.json'),JSON.stringify(manifest,null,2));
}
module.exports={readManifest,publish,namespace};
