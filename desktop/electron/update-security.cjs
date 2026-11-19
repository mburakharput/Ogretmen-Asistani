'use strict';
// Offline-testable update verifier. The pinned Ed25519 key is never downloaded from GitHub.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {pipeline} = require('node:stream/promises');
const {Readable,Transform} = require('node:stream');

const APP = 'OgretmenAsistani';
const RELEASES_API = 'https://api.github.com/repos/mburakharput/uygulama-guncellemeleri/releases?per_page=100';
const MAX_MANIFEST_BYTES=16384;
const MAX_INSTALLER_BYTES=1024*1024*1024;
const VERSION=/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
const SAFE_EXE=/^[A-Za-z0-9][A-Za-z0-9._() -]{0,199}\.exe$/i;
const headers={Accept:'application/vnd.github+json','User-Agent':'Ogretmen-Asistani-Desktop-Updater'};
function fail(reason){throw new Error(reason);}
function versionParts(s){if(typeof s!=='string'||!VERSION.test(s))fail('Geçersiz yayın sürümü.');return s.split('.').map(Number);}
function newer(a,b){const A=versionParts(a),B=versionParts(b);for(let i=0;i<3;i++)if(A[i]!==B[i])return A[i]>B[i];return false;}
function safeName(name){
 if(typeof name!=='string'||!SAFE_EXE.test(name)||name==='.'||name==='..'||name.includes('..')||name.includes('/')||name.includes('\\')||name.includes(':')||name.includes('%')||name.includes('?')||name.includes('#')||name.includes('://')||name.endsWith(' ')||name.endsWith('.'))fail('Manifestte güvenli olmayan kurulum dosyası adı.');
 if(/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(name))fail('Windows aygıt adı kurulum dosyası olarak kullanılamaz.');
 return name;
}
function exactAsset(assets,name){
 if(!Array.isArray(assets))fail('Yayın dosyaları eksik.');
 const matches=assets.filter(a=>a&&a.name===name);
 if(matches.length!==1)fail('Yayında beklenen dosya tekil değil veya bulunamadı: '+name);
 const a=matches[0];
 if(typeof a.browser_download_url!=='string')fail('Yayın indirme bağlantısı eksik.');
 const u=new URL(a.browser_download_url);
 if(u.protocol!=='https:'||u.hostname!=='github.com'||!u.pathname.startsWith('/mburakharput/uygulama-guncellemeleri/releases/download/')||decodeURIComponent(u.pathname.split('/').pop())!==name||u.username||u.password||u.search||u.hash)fail('GitHub dosya bağlantısı güvenilir değil.');
 return a;
}
async function fetchBytes(fetcher,url,limit){
 const response=await fetcher(url,{headers,cache:'no-store',redirect:'follow',signal:AbortSignal.timeout(30000)});
 if(!response.ok)fail('Yayın dosyası alınamadı (HTTP '+response.status+').');
 const len=Number(response.headers?.get('content-length')||0);
 if(len>limit)fail('Yayın dosyası izin verilen boyutu aşıyor.');
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes.byteLength>limit)fail('Yayın dosyası izin verilen boyutu aşıyor.');
 return Buffer.from(bytes);
}
function validateManifest(raw,sigText,pubKey,tag){
 // Signature verification comes before JSON parsing and before trusting ANY field.
 if(!pubKey)fail('Güvenilir Ed25519 açık anahtarı uygulamada tanımlı değil; güncelleme kapalı.');
 if(!Buffer.isBuffer(raw)||raw.byteLength>MAX_MANIFEST_BYTES)fail('Manifest boyutu geçersiz.');
 const sigHex=Buffer.isBuffer(sigText)?sigText.toString('ascii').trim():String(sigText).trim();
 if(!/^[0-9a-fA-F]{128}$/.test(sigHex))fail('Manifest imzası geçersiz.');
 let key;
 try{key=crypto.createPublicKey(pubKey);if(key.asymmetricKeyType!=='ed25519')fail('Ed25519 açık anahtarı gerekli.');}catch{fail('Güvenilir açık anahtar okunamadı.');}
 if(!crypto.verify(null,raw,key,Buffer.from(sigHex,'hex')))fail('Manifest Ed25519 imzası doğrulanamadı.');
 let m;try{m=JSON.parse(raw.toString('utf8'));}catch{fail('İmzalı manifest JSON biçiminde değil.');}
 if(!m||typeof m!=='object'||Array.isArray(m)||m.schema!==1||m.app!==APP)fail('Manifest uygulama kimliği veya şeması uyuşmuyor.');
 const expected=''+APP+'-v'+m.version;
 versionParts(m.version);
 if(m.tag!==expected||m.tag!==tag)fail('İmzalı manifestin sürümü veya GitHub etiketi uyuşmuyor.');
 safeName(m.name);
 if(!Number.isSafeInteger(m.size)||m.size<1||m.size>MAX_INSTALLER_BYTES)fail('İmzalı dosya boyutu geçersiz.');
 if(typeof m.sha256!=='string'||!/^[0-9a-f]{64}$/i.test(m.sha256))fail('İmzalı SHA-256 geçersiz.');
 return Object.freeze({app:m.app,schema:m.schema,tag:m.tag,version:m.version,name:m.name,size:m.size,sha256:m.sha256.toLowerCase()});
}
async function discover(fetcher,pubKey,currentVersion){
 versionParts(currentVersion);
 const listResponse=await fetcher(RELEASES_API,{headers,cache:'no-store',signal:AbortSignal.timeout(30000)});
 if(!listResponse.ok)fail('GitHub sürüm listesi alınamadı.');
 const releases=await listResponse.json();
 if(!Array.isArray(releases))fail('GitHub sürüm yanıtı geçersiz.');
 const eligible=releases.filter(r=>r&&!r.draft&&!r.prerelease&&/^OgretmenAsistani-v\d+\.\d+\.\d+$/.test(r.tag_name||''))
 .filter(r=>newer(r.tag_name.slice((APP+'-v').length),currentVersion))
 .sort((a,b)=>newer(a.tag_name.slice((APP+'-v').length),b.tag_name.slice((APP+'-v').length))?-1:1);
 for(const release of eligible){
  const version=release.tag_name.slice((APP+'-v').length);
  // Exact historical manifest naming convention is retained.
  const manifestName=`${APP}-${version}-manifest.json`;
  const signatureName=manifestName+'.sig';
  const manifestAsset=exactAsset(release.assets,manifestName);
  const signatureAsset=exactAsset(release.assets,signatureName);
  const [raw,sig]=await Promise.all([fetchBytes(fetcher,manifestAsset.browser_download_url,MAX_MANIFEST_BYTES),fetchBytes(fetcher,signatureAsset.browser_download_url,256)]);
  const m=validateManifest(raw,sig,pubKey,release.tag_name);
  if(!newer(m.version,currentVersion))fail('İmzalı manifest sürümü güncel değil.');
  const installer=exactAsset(release.assets,m.name);
  // URL is not accepted from the manifest; asset name must exactly match.
  return {manifest:m,url:installer.browser_download_url};
 }
 return null;
}
async function downloadVerified(fetcher,offer,destination){
 const {manifest:m,url}=offer;
 safeName(m.name);
 if(path.basename(destination)!==m.name)fail('Hedef dosya adı imzalı manifestle uyuşmuyor.');
 const folder=path.dirname(destination);
 const temporary=path.join(folder,`.teacher-update-${crypto.randomUUID()}.tmp`);
 let size=0;
 const hash=crypto.createHash('sha256');
 try{
  const response=await fetcher(url,{headers,cache:'no-store',redirect:'follow',signal:AbortSignal.timeout(20*60*1000)});
  if(!response.ok||!response.body)fail('Kurulum dosyası indirilemedi.');
  const declaredSize=response.headers?.get('content-length');
  if(declaredSize!=null&&declaredSize!==''&&Number(declaredSize)!==m.size)fail('Kurulum dosyasının belirtilen boyutu imzalı manifestle uyuşmuyor.');
  const watch=new Transform({transform(chunk,enc,cb){size+=chunk.length;if(size>m.size){cb(new Error('İndirilen dosya imzalı boyutu aşıyor.'));return;}hash.update(chunk);cb(null,chunk);}});
  await pipeline(Readable.fromWeb(response.body),watch,fs.createWriteStream(temporary,{flags:'wx',mode:0o600}));
  if(size!==m.size||hash.digest('hex')!==m.sha256)fail('İndirilen dosyanın boyutu veya SHA-256 özeti uyuşmuyor.');
  // Do not overwrite an existing installer silently.
  await fs.promises.copyFile(temporary,destination,fs.constants.COPYFILE_EXCL);
  return {path:destination,size};
 }finally{
  await fs.promises.rm(temporary,{force:true}).catch(()=>{});
 }
}
module.exports={APP,RELEASES_API,versionParts,newer,safeName,exactAsset,validateManifest,discover,downloadVerified};
