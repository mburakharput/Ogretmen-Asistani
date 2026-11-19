'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {ReadableStream}=require('node:stream/web');
const u=require('../electron/update-security.cjs');
const {publicKey,privateKey}=crypto.generateKeyPairSync('ed25519');
const publicPem=publicKey.export({type:'spki',format:'pem'});
const tag='OgretmenAsistani-v1.0.20';
const version='1.0.20';
function asset(name){return {name,browser_download_url:`https://github.com/mburakharput/uygulama-guncellemeleri/releases/download/${tag}/${encodeURIComponent(name)}`};}
function fixture(name,bytes=Buffer.from('MZ-test-installer')){
 const manifest={app:u.APP,name,schema:1,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),size:bytes.length,tag,version};
 const raw=Buffer.from(JSON.stringify(manifest)+'\n');
 const sig=Buffer.from(crypto.sign(null,raw,privateKey).toString('hex')+'\n');
 const mName=`OgretmenAsistani-${version}-manifest.json`;
 const release={tag_name:tag,draft:false,prerelease:false,assets:[asset(mName),asset(mName+'.sig'),asset(name)]};
 const fetcher=async url=>{
  if(url===u.RELEASES_API)return {ok:true,json:async()=>[release]};
  const file=url.split('/').pop();
  const body=file===mName?raw:file===mName+'.sig'?sig:file===encodeURIComponent(name)?bytes:null;
  if(!body)return {ok:false,status:404};
  return {ok:true,headers:{get:key=>key==='content-length'?String(body.length):null},arrayBuffer:async()=>body,body:ReadableStream.from?ReadableStream.from([body]):new ReadableStream({start(c){c.enqueue(body);c.close();}})};
 };
 return {manifest,raw,sig,release,fetcher,bytes};
}
for(const name of ['OgretmenAsistani-1.0.20-Setup-x64.exe','Okul-Dinleme-Kurulum (2026).exe']){
 test('same version, independently signed name is exact asset: '+name,async()=>{
  const f=fixture(name);const offer=await u.discover(f.fetcher,publicPem,'1.0.19');
  assert.equal(offer.manifest.name,name);assert.equal(offer.url,asset(name).browser_download_url);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'teacher-update-test-'));
  try{const dest=path.join(dir,name);const downloaded=await u.downloadVerified(f.fetcher,offer,dest);assert.equal(downloaded.size,f.bytes.length);assert.deepEqual(fs.readFileSync(dest),f.bytes);}finally{fs.rmSync(dir,{recursive:true,force:true});}
 });
}
test('invalid signature is rejected before interpreting fields',()=>{
 const f=fixture('Good.exe');const altered=Buffer.from(f.raw);altered[altered.indexOf('Good.exe')]='B'.charCodeAt(0);
 assert.throws(()=>u.validateManifest(altered,f.sig,publicPem,tag),/imzası doğrulanamadı/);
});
test('missing pinned key fails closed',async()=>{const f=fixture('Good.exe');await assert.rejects(()=>u.discover(f.fetcher,'','1.0.19'),/Güvenilir Ed25519/);});
test('unsafe path/URL/parent traversal filenames are rejected even when signed',()=>{
 for(const name of ['../bad.exe','folder/bad.exe','folder\\bad.exe','https://x/bad.exe','good..exe','C:good.exe','good.exe?x=1','CON.exe']){
  const f=fixture(name);assert.throws(()=>u.validateManifest(f.raw,f.sig,publicPem,tag),/güvenli olmayan|aygıt adı/);
 }
});
test('app, tag and version must match authenticated publication',()=>{
 for(const override of [{app:'Other'},{version:'1.0.21'},{tag:'OgretmenAsistani-v1.0.21'}]){
  const f=fixture('Good.exe');const raw=Buffer.from(JSON.stringify({...f.manifest,...override}));
  const sig=crypto.sign(null,raw,privateKey).toString('hex');
  assert.throws(()=>u.validateManifest(raw,sig,publicPem,tag),/uyuşmuyor/);
 }
});
test('duplicate matching installer asset rejected',()=>{const f=fixture('Good.exe');assert.throws(()=>u.exactAsset([...f.release.assets,asset('Good.exe')],'Good.exe'),/tekil değil/);});
test('incorrect installer hash rejects download and leaves no target',async()=>{
 const f=fixture('Good.exe');const offer=await u.discover(f.fetcher,publicPem,'1.0.19');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'teacher-update-test-'));
 try{
  const tampered=async url=>url===offer.url?{ok:true,headers:{get:()=>String(f.bytes.length)},body:new ReadableStream({start(c){c.enqueue(Buffer.alloc(f.bytes.length,0));c.close();}})}:f.fetcher(url);
  await assert.rejects(()=>u.downloadVerified(tampered,offer,path.join(dir,'Good.exe')),/SHA-256/);
  assert.deepEqual(fs.readdirSync(dir),[]);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('installer size mismatch rejects before writing',async()=>{
 const f=fixture('Good.exe');const offer=await u.discover(f.fetcher,publicPem,'1.0.19');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'teacher-update-test-'));
 try{
  const tampered=async url=>url===offer.url?{ok:true,headers:{get:()=>String(f.bytes.length+2)},body:new ReadableStream({start(c){c.enqueue(f.bytes);c.close();}})}:f.fetcher(url);
  await assert.rejects(()=>u.downloadVerified(tampered,offer,path.join(dir,'Good.exe')),/boyutu/);assert.deepEqual(fs.readdirSync(dir),[]);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
