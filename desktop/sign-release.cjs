const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),config=require('./update-config.json'),pkg=require('./package.json');
const key=crypto.createPrivateKey(fs.readFileSync(process.argv[2]));if(crypto.createPublicKey(key).export({format:'der',type:'spki'}).subarray(-32).toString('hex')!==config.signing_public_key)throw Error('Signing key mismatch');
const name=`${config.app}-${pkg.version}-Setup-x64.exe`,file=path.join(__dirname,'dist',name),data=fs.readFileSync(file),sha256=crypto.createHash('sha256').update(data).digest('hex');
const manifest={app:config.app,name,schema:1,sha256,size:data.length,tag:config.tag_prefix+pkg.version,version:pkg.version},raw=Buffer.from(JSON.stringify(manifest)+'\n','ascii');
fs.writeFileSync(path.join(__dirname,'dist',`${config.app}-${pkg.version}-manifest.json`),raw);
fs.writeFileSync(path.join(__dirname,'dist',`${config.app}-${pkg.version}-manifest.json.sig`),crypto.sign(null,raw,key).toString('hex')+'\n');
fs.writeFileSync(file+'.sha256',`${sha256}  ${name}\n`);
console.log(JSON.stringify(manifest));
