const fs=require('node:fs'),path=require('node:path');
module.exports=async context=>{
 const from=path.join(__dirname,'resources/server/node_modules'),to=path.join(context.appOutDir,'resources/server/node_modules');
 fs.cpSync(from,to,{recursive:true,dereference:true});
 if(!fs.existsSync(path.join(to,'next/dist/server/next.js')))throw Error('Standalone Next.js runtime missing from package');
 console.log('Verified bundled local server runtime.');
};
