'use strict';
const {app,BrowserWindow,Menu,dialog,shell}=require('electron');
const {spawn}=require('node:child_process');
const {createServer}=require('node:net');
const fs=require('node:fs');
const path=require('node:path');
let window,server,origin;
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{window?.show();window?.focus();});
app.setAppUserModelId('tr.ogretmenasistani.desktop');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function freePort(){return new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port));});});}
async function start(){
  const resources=app.isPackaged?process.resourcesPath:path.join(__dirname,'resources');
  const port=await freePort();
  origin='http://127.0.0.1:'+port;
  const runtime=JSON.parse(fs.readFileSync(path.join(resources,'server-runtime.json'),'utf8'));
  const env={...process.env,NODE_ENV:'production',HOSTNAME:'127.0.0.1',PORT:String(port),ELECTRON_RUN_AS_NODE:'1',NEXT_TELEMETRY_DISABLED:'1'};
  for(const key of ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']){
    if(typeof runtime[key]!=='string')throw Error('Yerel sunucu ayarları eksik.');
    env[key]=runtime[key];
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
    try { const r=await fetch(origin+'/giris',{signal:AbortSignal.timeout(1500)});if(r.ok){ready=true;break;} } catch{}
    await sleep(500);
  }
  if(!ready)throw Error('Yerel sunucuya bağlanılamadı.');
  window=new BrowserWindow({width:1440,height:960,minWidth:1000,minHeight:700,title:'Öğretmen Asistanı',show:false,backgroundColor:'#f6f8fc',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,partition:'persist:ogretmen-asistani'}});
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
    fs.writeFileSync(path.join(app.getPath('temp'),'ogretmen-asistani-startup-check.json'),JSON.stringify({version:app.getVersion(),startup:true,server:true,login:true,examRoute:true,unauthenticatedApiDenied:true,authenticatedSessionTested:false}));
    app.quit();
  }
}
app.whenReady().then(start).catch(e=>{if(process.argv.includes('--smoke-test')){fs.writeFileSync(path.join(app.getPath('temp'),'ogretmen-asistani-startup-check.json'),JSON.stringify({startup:false,error:e.message}));app.exit(1);}else{dialog.showErrorBox('Öğretmen Asistanı açılamadı',e.message);app.quit();}});
app.on('window-all-closed',()=>app.quit());
app.on('will-quit',()=>{if(server&&!server.killed)server.kill();});
