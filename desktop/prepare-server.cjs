const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),target=path.join(__dirname,'resources/server');
if(!target.startsWith(path.join(root,'desktop/resources')+path.sep))throw Error('Unsafe stage directory');
if(fs.existsSync(target))fs.rmSync(target,{recursive:true,force:true});
const filter=source=>!path.basename(source).startsWith('.env')&&!source.endsWith('.log');
fs.cpSync(path.join(root,'.next/standalone'),target,{recursive:true,filter});
fs.cpSync(path.join(root,'.next/static'),path.join(target,'.next/static'),{recursive:true,filter});
fs.cpSync(path.join(root,'public'),path.join(target,'public'),{recursive:true,filter:source=>filter(source)&&!source.includes(path.join('public','onizlemeler'))});
const privateValues=[];const runtime={};for(const line of fs.readFileSync(path.join(root,'.env.local'),'utf8').split(/\r?\n/)){const match=/^(NEXT_PUBLIC_SUPABASE_URL|NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)=(.*)$/.exec(line);if(match)runtime[match[1]]=match[2].replace(/^["']|["']$/g,'');else {const secret=/^([A-Z_][A-Z0-9_]*)=(.*)$/.exec(line);if(secret&&secret[2].length>=12)privateValues.push(secret[2].replace(/^["']|["']$/g,''));}}
if(Object.keys(runtime).length!==2)throw Error('Public Supabase configuration missing');
fs.writeFileSync(path.join(__dirname,'resources/server-runtime.json'),JSON.stringify(runtime));
let files=0,bytes=0;function audit(directory){for(const file of fs.readdirSync(directory,{withFileTypes:true})){const p=path.join(directory,file.name);if(file.isDirectory())audit(p);else{if(file.name.startsWith('.env'))throw Error('Environment file in package');if(/\.(?:js|json|html|rsc)$/.test(file.name)){const body=fs.readFileSync(p);if(privateValues.some(v=>body.includes(Buffer.from(v))))throw Error('Private configuration value found in staged application');}files++;bytes+=fs.statSync(p).size;}}}audit(target);
console.log(JSON.stringify({files,megabytes:Math.round(bytes/1024/1024),privateEnvironmentFiles:0}));
