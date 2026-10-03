import {spawn} from "node:child_process";
import {existsSync,mkdirSync,openSync,closeSync} from "node:fs";
import path from "node:path";
import {createConnection} from "node:net";
type State={starting:boolean;error:string;promise?:Promise<{running:boolean;starting:boolean}>;pid?:number};
const globalState=globalThis as typeof globalThis & {__teacherComfyService?:State};
const state=globalState.__teacherComfyService??={starting:false,error:""};
function portInUse(){return new Promise<boolean>(resolve=>{const socket=createConnection({host:"127.0.0.1",port:8188});let done=false;const finish=(value:boolean)=>{if(done)return;done=true;socket.destroy();resolve(value);};socket.setTimeout(700,()=>finish(false));socket.once("connect",()=>finish(true));socket.once("error",()=>finish(false));});}
export async function comfyStatus(){
 try{const response=await fetch("http://127.0.0.1:8188/system_stats",{cache:"no-store",signal:AbortSignal.timeout(1500)});if(!response.ok)return {running:false,starting:state.starting,error:state.error};const data=await response.json();if(!data.system||!Array.isArray(data.devices))throw Error();state.starting=false;state.error="";return {running:true,starting:false,error:""};}
 catch{return {running:false,starting:state.starting,error:state.error};}
}
export async function startComfy(){
 if(state.promise)return state.promise;
 state.promise=(async()=>{
  const current=await comfyStatus();if(current.running||current.starting)return current;
  if(state.pid){try{process.kill(state.pid,0);state.starting=true;return {running:false,starting:true};}catch{state.pid=undefined;}}
  if(await portInUse())throw Error("8188 bağlantısı açık ancak ComfyUI henüz yanıt vermiyor. Biraz bekleyip yeniden dene.");
  if(process.platform!=="win32")throw Error("Bu otomatik başlatma Windows bilgisayar için hazırlanmıştır.");
  const directory=process.env.COMFYUI_DIR||"C:\\Users\\MBH\\ComfyUI_windows_portable_nvidia\\ComfyUI_windows_portable";
  const python=path.join(directory,"python_embeded","python.exe"),main=path.join(directory,"ComfyUI","main.py");
  if(!existsSync(python)||!existsSync(main))throw Error("ComfyUI klasörü bulunamadı. Klasör taşındıysa yeni yolu ayarlamalıyız.");
  const logs=path.join(process.cwd(),".next");mkdirSync(logs,{recursive:true});const log=openSync(path.join(logs,"comfy-service.log"),"a");
  state.starting=true;state.error="";
  try{
   const child=spawn(python,["-s",main,"--windows-standalone-build","--disable-auto-launch","--listen","127.0.0.1","--port","8188","--disable-cuda-malloc"],{cwd:directory,windowsHide:true,detached:true,stdio:["ignore",log,log],shell:false});
   child.once("exit",()=>{if(state.pid===child.pid){state.starting=false;state.error="ComfyUI durdu. Bağlantıyı yeniden dene; sorun sürerse başlatma kaydını kontrol edelim.";state.pid=undefined;}});
   await new Promise<void>((resolve,reject)=>{child.once("spawn",resolve);child.once("error",()=>{state.starting=false;state.pid=undefined;state.error="ComfyUI arka planda başlatılamadı.";reject(Error(state.error));});});
   state.pid=child.pid;child.unref();return {running:false,starting:true};
  }finally{closeSync(log);}
 })();
 try{return await state.promise;}finally{state.promise=undefined;}
}
