'use strict';
const {app,BrowserWindow,Menu,dialog,shell,ipcMain}=require('electron');
const {spawn}=require('node:child_process');
const {createServer}=require('node:net');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const secureUpdates=require('./update-security.cjs');
const {trustedPublicKeyPem}=require('./update-trust.cjs');
const {registerLocalIpc}=require('./local-ipc.cjs');
const smokeMode=process.argv.includes('--smoke-test') || process.argv.includes('--ollama-smoke-test');
// Never reuse the installed application's Electron profile during acceptance tests.
const isolatedProfile=smokeMode?fs.mkdtempSync(path.join(os.tmpdir(),'teacher-acceptance-')):null;
// Acceptance reports are supplied by the test runner; never overwrite a shared fixed report.
const acceptanceReport=smokeMode ? process.env.TEACHER_ACCEPTANCE_REPORT : null;
function safeAcceptanceReportPath(){
  if(!acceptanceReport || !path.isAbsolute(acceptanceReport))throw Error('Test rapor yolu verilmedi.');
  const resolved=path.resolve(acceptanceReport);
  const temp=path.resolve(os.tmpdir())+path.sep;
  if(!resolved.startsWith(temp) || path.extname(resolved).toLowerCase()!=='.json')throw Error('Test raporu yalnız geçici klasörde oluşturulabilir.');
  return resolved;
}
if(isolatedProfile)app.setPath('userData',isolatedProfile);
let window,server,origin,localBridge;
let verifiedOffer=null;
function trustedUpdateSender(event){try{return event.sender===window?.webContents&&new URL(event.senderFrame.url).origin===origin;}catch{return false;}}
localBridge=registerLocalIpc({ipcMain,dialog,getWindow:()=>window,isTrustedSender:trustedUpdateSender,dataRoot:isolatedProfile||undefined});
ipcMain.handle('teacher-update:check',async(event)=>{
  if(!trustedUpdateSender(event))throw Error('Güncelleme isteği reddedildi.');
  verifiedOffer=null;
  const found=await secureUpdates.discover(fetch,trustedPublicKeyPem,app.getVersion());
  verifiedOffer=found;
  return found?{available:true,version:found.manifest.version,name:found.manifest.name}: {available:false};
});
ipcMain.handle('teacher-update:download',async(event)=>{
  if(!trustedUpdateSender(event))throw Error('Güncelleme isteği reddedildi.');
  if(!verifiedOffer)throw Error('Önce güncellemeleri denetleyin.');
  // Recheck signature, version, asset identity and digest on every download action.
  const fresh=await secureUpdates.discover(fetch,trustedPublicKeyPem,app.getVersion());
  if(!fresh||JSON.stringify(fresh.manifest)!==JSON.stringify(verifiedOffer.manifest)||fresh.url!==verifiedOffer.url)throw Error('Yayın değişmiş; yeniden kontrol edin.');
  const m=fresh.manifest;
  const dialogResult=await dialog.showSaveDialog(window,{title:'Doğrulanmış kurulum dosyasını kaydet',defaultPath:path.join(app.getPath('downloads'),m.name),buttonLabel:'İndir',filters:[{name:'Windows kurulum dosyası',extensions:['exe']}],properties:['showOverwriteConfirmation']});
  if(dialogResult.canceled||!dialogResult.filePath)return {cancelled:true};
  if(path.basename(dialogResult.filePath)!==m.name)throw Error('Dosya adını değiştirmeyin; doğrulanmış ad kullanılmalı.');
  const result=await secureUpdates.downloadVerified(fetch,fresh,dialogResult.filePath);
  verifiedOffer=null;
  const approval=await dialog.showMessageBox(window,{type:'question',buttons:['Şimdi kurulumu aç','Daha sonra'],defaultId:1,cancelId:1,title:'Güncelleme doğrulandı',message:`${m.name} indirildi ve imza, boyut, SHA-256 doğrulandı. Kurulumu başlatmak istiyor musunuz?`});
  if(approval.response===0){const error=await shell.openPath(result.path);if(error)throw Error('Kurulum dosyası açılamadı: '+error);}
  return {downloaded:true,name:m.name,launched:approval.response===0};
});
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{window?.show();window?.focus();});
app.setAppUserModelId('tr.ogretmenasistani.desktop');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function freePort(){return new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port));});});}
async function start(){
  const resources=app.isPackaged?process.resourcesPath:path.join(__dirname,'resources');
  const port=await freePort();
  origin='http://127.0.0.1:'+port;
  const runtimePath=path.join(resources,'server-runtime.json');
  const runtime=fs.existsSync(runtimePath)?JSON.parse(fs.readFileSync(runtimePath,'utf8')):{};
  const env={...process.env,NODE_ENV:'production',HOSTNAME:'127.0.0.1',PORT:String(port),ELECTRON_RUN_AS_NODE:'1',NEXT_TELEMETRY_DISABLED:'1',TEACHER_DESKTOP_LOCAL_AI:'1',TEACHER_DESKTOP_LOCAL_AI_HOST:'127.0.0.1:'+port};
  // Supabase artık zorunlu değil; varsa geriye dönük uyumluluk için aktarılır.
  for(const key of ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']){
    if(typeof runtime[key]==='string'&&runtime[key])env[key]=runtime[key];
  }
  const folder=path.join(resources,'server');
  const nodeBinary=path.join(resources,'node.exe');
  if(!fs.existsSync(nodeBinary))throw Error('Paket içinde Node.js çalışma zamanı bulunamadı.');
  server=spawn(nodeBinary,[path.join(folder,'server.js')],{env,cwd:folder,windowsHide:true,stdio:['ignore','pipe','pipe']});
  let stopped=false;
  let exitCode=null;
  let processError=null;
  let stderr='';
  server.stderr.on('data',chunk=>{stderr=(stderr+chunk.toString('utf8')).slice(-6000);});
  server.on('error',err=>{processError=err.code||err.name;stopped=true;});
  server.once('exit',code=>{exitCode=code;stopped=true;});
  const diagnostic=()=>{
    // Avoid exposing credentials or application data in CI logs.
    const missingModule=stderr.match(/Cannot find module ['"]([^'"]+)['"]/);
    if(missingModule)return 'Missing module: '+path.basename(missingModule[1]);
    if(/MODULE_NOT_FOUND/.test(stderr))return 'MODULE_NOT_FOUND';
    if(/EADDRINUSE/.test(stderr))return 'EADDRINUSE';
    if(/SyntaxError/.test(stderr))return 'Node.js SyntaxError';
    return 'Node process exit='+String(exitCode)+' error='+String(processError)+' stderrBytes='+String(stderr.length);
  };
  let ready=false;
  for(let i=0;i<120;i++){
    if(stopped)throw Error('Yerel uygulama sunucusu başlatılamadı. '+diagnostic());
    try { const r=await fetch(origin+'/',{signal:AbortSignal.timeout(1500)});if(r.ok){ready=true;break;} } catch{}
    await sleep(500);
  }
  if(!ready)throw Error('Yerel sunucuya bağlanılamadı.');
  window=new BrowserWindow({width:1440,height:960,minWidth:1000,minHeight:700,title:'Öğretmen Asistanı',icon:path.join(resources,'app.ico'),show:false,backgroundColor:'#f6f8fc',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,preload:path.join(__dirname,'local-preload.cjs'),partition:'persist:ogretmen-asistani'}});
  const own=url=>{try{return new URL(url).origin===origin;}catch{return false;}};
  window.webContents.on('will-navigate',(event,url)=>{if(!own(url))event.preventDefault();});
  window.webContents.setWindowOpenHandler(({url})=>{try{const u=new URL(url);if(u.protocol==='https:')void shell.openExternal(u.href);}catch{}return {action:'deny'};});
  window.webContents.session.setPermissionRequestHandler((_wc,_permission,cb)=>cb(false));
  window.webContents.session.setPermissionCheckHandler(()=>false);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'Dosya',submenu:[{label:'Ana sayfa',click:()=>window.loadURL(origin)},{role:'quit',label:'Çıkış'}]},
    {label:'Görünüm',submenu:[{role:'reload',label:'Yenile'},{role:'resetZoom',label:'Normal boyut'},{role:'zoomIn',label:'Yakınlaştır'},{role:'zoomOut',label:'Uzaklaştır'},{role:'togglefullscreen',label:'Tam ekran'}]},
    {label:'Yardım',submenu:[{label:'Hakkında',click:()=>dialog.showMessageBox(window,{message:'Öğretmen Asistanı '+app.getVersion()})}]}
  ]));
  window.once('ready-to-show',()=>window.show());
  await window.loadURL(origin);
  if(process.argv.includes('--ollama-smoke-test')){
    // Explicit opt-in; never run model inference during normal application launch.
    const report=safeAcceptanceReportPath();
    const endpoint=origin+'/api/dinleme-soru-yerel';
    const statusResponse=await fetch(endpoint,{signal:AbortSignal.timeout(10000)});
    if(!statusResponse.ok)throw Error('Yerel model durum API HTTP '+statusResponse.status);
    const status=await statusResponse.json();
    if(status.desktop!==true||status.available!==true)throw Error('Ollama modeli kullanılamıyor: '+String(status.reason||''));
    const text="Ziyâ Paşa, Adana'da sıtma hastalığının yayılmasını önlemek için çalıştı. İnsanların sağlığını korumak istiyordu. Bu nedenle bataklıkların çevresine fidanlar diktirdi. Halk, ağaç dikme çalışmalarına destek oldu. Zamanla fidanlar büyüdü ve çevre daha sağlıklı bir hâle geldi. Öğrenciler bu çalışmayı dinleme metninden öğrendi.";
    const resultResponse=await fetch(endpoint,{
      method:'POST',headers:{'content-type':'application/json','origin':origin,'sec-fetch-site':'same-origin'},
      body:JSON.stringify({text,grade:5}),signal:AbortSignal.timeout(135000)
    });
    if(!resultResponse.ok)throw Error('Beş soru üretimi HTTP '+resultResponse.status);
    const result=await resultResponse.json();
    if(!Array.isArray(result.questions)||result.questions.length!==5||
       result.questions.slice(0,4).some(q=>q.type!=='Kısa cevaplı')||
       result.questions[4]?.type!=='Sözcük anlamı'||
       result.questions[4]?.words?.length!==4){throw Error('Beklenen 4+1 soru yapısı oluşturulamadı.');}
    // Also exercise the question-stem rewrite route against a real, local Qwen3.
    // Use synthetic, non-student material. The server independently validates source and answer.
    const rewriteResponse=await fetch(origin+'/api/dinleme-soru-sadelestir',{
      method:'POST',headers:{'content-type':'application/json','origin':origin,'sec-fetch-site':'same-origin'},
      body:JSON.stringify({
        text,grade:5,
        question:'Ziyâ Paşa\'nın Adana\'da gerçekleştirmiş olduğu çalışmalar nelerdir?',
        answer:'Bataklıkların çevresine fidanlar diktirdi.',
        evidence:'Bu nedenle bataklıkların çevresine fidanlar diktirdi.'
      }),signal:AbortSignal.timeout(55000)
    });
    if(!rewriteResponse.ok){
      // Safe diagnostic: no teacher content, model text, or personal data in reports.
      throw Error('Soru kökü sadeleştirme API HTTP '+rewriteResponse.status);
    }
    const rewrite=await rewriteResponse.json();
    if(typeof rewrite.suggestion!=='string'||!rewrite.suggestion.endsWith('?')||
       rewrite.reviewRequired!==true||!Array.isArray(rewrite.checks)||rewrite.checks.length===0){
      throw Error('Soru kökü önerisi onay/kanıt biçimini karşılamadı.');
    }
    // Do not write teacher text, generated answers, cookies, keys or student records to disk.
    fs.writeFileSync(report,JSON.stringify({version:app.getVersion(),status:'passed',model:'qwen3:4b',questionCount:5,rewriteAccepted:true,portBinding:true}));
    app.quit();return;
  }
  if(process.argv.includes('--smoke-test')){
    await window.loadURL(origin+'/giris');
    const login=await window.webContents.executeJavaScript(`({
      email:!!document.querySelector('input[type="email"]'),
      password:!!document.querySelector('input[type="password"]'),
      submit:!!document.querySelector('button[type="submit"]'),
      examLink:!!document.querySelector('a[href="/sinavlar"]')
    })`);
    if(!login.email||!login.password||!login.submit||!login.examLink)throw Error('Giriş formu veya Sınav Merkezi menüsü yüklenemedi.');
    const exam=await fetch(origin+'/sinavlar',{redirect:'manual',signal:AbortSignal.timeout(10000)});
    if(exam.status!==200 && ![301,302,303,307,308].includes(exam.status))throw Error('Sınav Merkezi yönlendirmesi beklenmedik HTTP durumunda: '+exam.status);
    const privateApi=await fetch(origin+'/api/sinav-hesap-kayit',{redirect:'manual',signal:AbortSignal.timeout(10000)});
    if(privateApi.status!==401)throw Error('Oturumsuz hesap kayıtları erişimi 401 döndürmedi: '+privateApi.status);
    fs.writeFileSync(safeAcceptanceReportPath(),JSON.stringify({version:app.getVersion(),startup:true,server:true,login:true,examRoute:true,unauthenticatedApiDenied:true,authenticatedSessionTested:false}));
    app.quit();
  }
}
app.whenReady().then(start).catch(e=>{if(smokeMode){try{fs.writeFileSync(safeAcceptanceReportPath(),JSON.stringify({status:'failed',startup:false,error:String(e.message).slice(0,250)}));}catch{}app.exit(1);}else{dialog.showErrorBox('Öğretmen Asistanı açılamadı',e.message);app.quit();}});
app.on('window-all-closed',()=>app.quit());
app.on('will-quit',()=>{if(localBridge)try{localBridge.close();}catch{}if(server&&!server.killed)server.kill();if(isolatedProfile)try{fs.rmSync(isolatedProfile,{recursive:true,force:true});}catch{}});
