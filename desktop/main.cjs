const {app,BrowserWindow,Menu,dialog,shell,session}=require('electron');
const {spawn}=require('node:child_process'),path=require('node:path'),fs=require('node:fs'),net=require('node:net');
const updates=require('./updater.cjs');
let server,window,origin,available,installing=false;
const lock=app.requestSingleInstanceLock();if(!lock)app.quit();
app.on('second-instance',()=>{window?.show();window?.focus();});
app.setAppUserModelId('tr.ogretmenasistani.desktop');
async function freePort(){return new Promise((resolve,reject)=>{const s=net.createServer();s.once('error',reject);s.listen(32184,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port));});});}
async function check(){try{available=await updates.check(app.getVersion());dialog.showMessageBox(window,{type:'info',message:available?`Yeni sürüm: ${available.version}`:'Uygulamanız güncel.',detail:available?'Güncellemeler menüsündeki Güncelleştir seçeneğiyle yükleyebilirsiniz.':'Bu uygulamaya ait yayımlanmış sürümler kontrol edildi.'});}catch(e){dialog.showMessageBox(window,{type:'warning',message:'Güncellemeler kontrol edilemedi.',detail:e.message});}}
async function install(){if(installing)return;if(!available){await check();return;}const result=await dialog.showMessageBox(window,{type:'question',buttons:['Vazgeç','Güncelleştir'],defaultId:0,cancelId:0,message:`${available.version} sürümü yüklensin mi?`,detail:'Paket geliştirici imzası ve SHA-256 ile doğrulanır. Kaydedilmemiş çalışmalarınızı önce kaydedin. Kurulum Windows yönetici onayı isteyebilir.'});if(result.response!==1)return;installing=true;try{const file=await updates.download(available,app.getPath('temp'));window.once('closed',()=>updates.launchInstaller(file));window.close();}catch(e){dialog.showErrorBox('Güncelleme tamamlanamadı',e.message);}finally{installing=false;}}
async function start(){
 const resources=app.isPackaged?process.resourcesPath:path.join(__dirname,'resources');
 const port=await freePort();origin=`http://127.0.0.1:${port}`;
 const runtime=JSON.parse(fs.readFileSync(path.join(resources,'server-runtime.json'),'utf8'));
 const env={...process.env,NODE_ENV:'production',HOSTNAME:'127.0.0.1',PORT:String(port),ELECTRON_RUN_AS_NODE:'1',NEXT_TELEMETRY_DISABLED:'1'};
 for(const key of ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']){if(typeof runtime[key]!=='string')throw Error('Yerel sunucu ayarları eksik.');env[key]=runtime[key];}
 server=spawn(process.execPath,[path.join(resources,'server/server.js')],{env,cwd:path.join(resources,'server'),windowsHide:true,stdio:'ignore'});
 let exited=false;server.once('exit',()=>{exited=true;});
 for(let i=0;i<180;i++){if(exited)throw Error('Yerel uygulama sunucusu başlatılamadı.');try{const response=await fetch(origin+'/giris',{signal:AbortSignal.timeout(1500)});if(response.ok)break;}catch{}if(i===179)throw Error('Yerel sunucuya bağlanılamadı.');await new Promise(r=>setTimeout(r,500));}
 window=new BrowserWindow({width:1440,height:960,minWidth:1000,minHeight:700,title:'Öğretmen Asistanı',icon:path.join(__dirname,'assets/icon.png'),backgroundColor:'#f6f8fc',show:false,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,partition:'persist:ogretmen-asistani'}});
 const own=url=>{try{return new URL(url).origin===origin;}catch{return false;}};
 window.webContents.on('will-navigate',(event,url)=>{if(!own(url))event.preventDefault();});
 window.webContents.setWindowOpenHandler(({url})=>{try{const u=new URL(url);if(u.protocol==='https:')void shell.openExternal(u.href);}catch{}return {action:'deny'};});
 window.webContents.session.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
 window.webContents.session.setPermissionCheckHandler(()=>false);
 window.webContents.on('will-prevent-unload',event=>{if(dialog.showMessageBoxSync(window,{type:'question',buttons:['Uygulamada kal','Kaydetmeden çık'],defaultId:0,cancelId:0,message:'Kaydedilmemiş değişiklikler var. Çıkılsın mı?'})===1)event.preventDefault();});
 Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Dosya',submenu:[{label:'Ana sayfa',click:()=>window.loadURL(origin)},{label:'Dinleme sınavı',click:()=>window.loadURL(origin+'/sinavlar/dinleme')},{type:'separator'},{role:'quit',label:'Çıkış'}]},{label:'Görünüm',submenu:[{role:'reload',label:'Yenile'},{role:'resetZoom',label:'Normal boyut'},{role:'zoomIn',label:'Yakınlaştır'},{role:'zoomOut',label:'Uzaklaştır'},{role:'togglefullscreen',label:'Tam ekran'}]},{label:'Güncellemeler',submenu:[{label:'Güncellemeleri kontrol et',click:check},{label:'Güncelleştir',click:install}]},{label:'Yardım',submenu:[{label:'Hakkında',click:()=>dialog.showMessageBox(window,{message:`Öğretmen Asistanı ${app.getVersion()}`,detail:'Windows üzerinde yerel uygulama sunucusu. Hesap ve bulut işlemleri internet gerektirir.\nMehmet Burak HARPUT'})}]}]));
 window.once('ready-to-show',()=>window.show());
 await window.loadURL(origin);
 if(process.argv.includes('--smoke-test')){const content=await window.webContents.executeJavaScript('document.body.innerText');if(!/Öğretmen Asistanı|giriş|Giriş/.test(content))throw Error('Açılış ekranı doğrulanamadı.');fs.writeFileSync(path.join(app.getPath('temp'),'ogretmen-asistani-startup-check.json'),JSON.stringify({version:app.getVersion(),startup:true,server:true,login:true}));app.quit();}
}
app.whenReady().then(start).catch(e=>{if(process.argv.includes('--smoke-test')){fs.writeFileSync(path.join(app.getPath('temp'),'ogretmen-asistani-startup-check.json'),JSON.stringify({startup:false,error:e.message}));app.exit(1);}else{dialog.showErrorBox('Öğretmen Asistanı açılamadı',e.message);app.quit();}});
app.on('window-all-closed',()=>app.quit());
app.on('will-quit',()=>{if(server&&!server.killed)server.kill();});
