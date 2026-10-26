const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const file=process.argv[2];if(!file||!path.isAbsolute(file))throw Error('Absolute secure key path required');
if(!fs.existsSync(file)){fs.mkdirSync(path.dirname(file),{recursive:true});const {privateKey}=crypto.generateKeyPairSync('ed25519');fs.writeFileSync(file,privateKey.export({format:'pem',type:'pkcs8'}),{flag:'wx',mode:0o600});}
const key=crypto.createPrivateKey(fs.readFileSync(file)),publicKey=crypto.createPublicKey(key).export({format:'der',type:'spki'}).subarray(-32).toString('hex');
fs.writeFileSync(path.join(__dirname,'update-config.json'),JSON.stringify({app:'OgretmenAsistani',repository:'mburakharput/uygulama-guncellemeleri',tag_prefix:'OgretmenAsistani-v',signing_public_key:publicKey},null,2)+'\n');
console.log('Release public key configured. Private key stays outside the repository.');
