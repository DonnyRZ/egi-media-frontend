// Backend manifest is authoritative; the generated frontend contract is checked in.
const fs=require('node:fs');const path=require('node:path');
const source=path.resolve(__dirname,'../../backend/src/config/ad-profiles.json');
const target=path.resolve(__dirname,'../src/shared/contracts/ad-profiles.json');
if(fs.existsSync(source)){fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);console.log('Advertisement profiles synchronized');}
else if(!fs.existsSync(target))throw new Error('Advertisement profile contract is missing');
