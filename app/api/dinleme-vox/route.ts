import {spawn} from "node:child_process";
import {mkdtemp,readFile,rm,stat,writeFile} from "node:fs/promises";
import {existsSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {localOllamaEnabled,validLocalRequestOrigin} from "../../dinleme-sinavi/local-ollama";
import {prepareVoxLines,validateVoxInput} from "../../dinleme-sinavi/voxcpm2-pilot";

export const runtime="nodejs";
const headers={"Cache-Control":"no-store, private"};
const fail=(error:string,status:number)=>Response.json({error},{status,headers});
const desktopHost=()=>process.env.TEACHER_DESKTOP_LOCAL_AI_HOST||"127.0.0.1:38117";
function trusted(request:Request){
 const host=desktopHost();
 return localOllamaEnabled(request.headers.get("host"),process.env.TEACHER_DESKTOP_LOCAL_AI,host)&&
  validLocalRequestOrigin(request.url,request.headers.get("host"),request.headers.get("origin"),request.headers.get("sec-fetch-site"),host);
}
function config(){
 const dir=process.env.TEACHER_VOX_PROJECT_DIR||"";
 const python=process.env.TEACHER_VOX_PYTHON||"";
 const ffmpeg=process.env.TEACHER_VOX_FFMPEG||"";
 const ready=path.isAbsolute(dir)&&path.isAbsolute(python)&&existsSync(/* turbopackIgnore: true */ path.join(dir,"ses_tasarim","oku.py"))&&existsSync(/* turbopackIgnore: true */ python);
 return {dir,python,ffmpeg,ready};
}
export async function GET(request:Request){
 if(!localOllamaEnabled(request.headers.get("host"),process.env.TEACHER_DESKTOP_LOCAL_AI,desktopHost()))return Response.json({desktop:false,available:false,reason:"Yalnızca kurulu Windows uygulamasında kullanılabilir."},{headers});
 const c=config();
 return Response.json({desktop:true,available:c.ready,mp3:c.ready&&path.isAbsolute(c.ffmpeg)&&existsSync(/* turbopackIgnore: true */ c.ffmpeg),reason:c.ready?"VoxCPM2 yerel motor yolu hazır (model ve ekran kartı henüz doğrulanmadı).":"VoxCPM2 kurulumu bulunamadı. TEACHER_VOX_PROJECT_DIR ve TEACHER_VOX_PYTHON ayarlanmalı."},{headers});
}
function run(executable:string,args:string[],cwd:string,signal:AbortSignal,timeoutMs:number){
 return new Promise<void>((resolve,reject)=>{
  const child=spawn(executable,args,{cwd,windowsHide:true,stdio:["ignore","ignore","pipe"],signal});
  let settled=false;let stderr="";
  const finish=(error?:Error)=>{if(settled)return;settled=true;clearTimeout(timer);signal.removeEventListener("abort",abort);error?reject(error):resolve();};
  const abort=()=>child.kill();
  const timer=setTimeout(()=>{child.kill();finish(Error("Ses üretimi zaman aşımına uğradı."));},timeoutMs);
  signal.addEventListener("abort",abort,{once:true});
  child.stderr?.on("data",chunk=>{stderr=(stderr+String(chunk)).slice(-1500);});
  child.on("error",()=>finish(Error("Yerel ses motoru başlatılamadı.")));
  child.on("exit",code=>finish(code===0?undefined:Error(`Yerel ses motoru başarısız oldu (kod ${code}).`)));
 });
}
export async function POST(request:Request){
 if(!trusted(request))return fail("Yerel sese yalnızca kurulu Windows uygulamasından erişilebilir.",403);
 if(request.headers.get("content-type")?.split(";")[0]?.trim()!=="application/json")return fail("JSON isteği gerekli.",415);
 const c=config();if(!c.ready)return fail("VoxCPM2 kurulumu yapılandırılmadı.",503);
 let raw:string;try{raw=await request.text();if(raw.length>18000)return fail("Metin çok uzun.",413);}catch{return fail("İstek okunamadı.",400);}
 let input:ReturnType<typeof validateVoxInput>;
 try{input=validateVoxInput(JSON.parse(raw));}catch(error){return fail(error instanceof Error?error.message:"Geçersiz istek.",400);}
 const haveFfmpeg=path.isAbsolute(c.ffmpeg)&&existsSync(/* turbopackIgnore: true */ c.ffmpeg);
 if(input.format==="mp3"&&!haveFfmpeg)return fail("MP3 için TEACHER_VOX_FFMPEG ayarı gerekli. WAV indirilebilir.",503);
 let dir="";
 try{
  const prepared=prepareVoxLines(input.text,input.pauseMs);
  dir=await mkdtemp(path.join(tmpdir(),"ogretmen-vox-"));
  const inputFile=path.join(dir,"metin.txt");const outputDir=path.join(dir,"ses");
  await writeFile(inputFile,prepared,{encoding:"utf8",flag:"wx"});
  await run(c.python,["-m","ses_tasarim.oku","--ses",`hazir/${input.voice}`,"--dil","tr","--metin",`@${inputFile}`,"--cikti",outputDir],c.dir,request.signal,15*60*1000);
  const wav=path.join(outputDir,"okuma.wav");let file=wav;
  if(input.format==="mp3"){
   file=path.join(dir,"dinleme.mp3");
   await run(c.ffmpeg,["-nostdin","-y","-loglevel","error","-i",wav,"-vn","-codec:a","libmp3lame","-q:a","3",file],dir,request.signal,60000);
  }
  const info=await stat(file);if(info.size<100||info.size>65_000_000)throw Error("Ses çıktısı boyutu geçersiz.");
  const audio=await readFile(file);
  return new Response(new Uint8Array(audio),{headers:{...headers,"Content-Type":input.format==="mp3"?"audio/mpeg":"audio/wav","Content-Disposition":`attachment; filename="dinleme-vox.${input.format}"`}});
 }catch(error){return fail(request.signal.aborted?"Ses üretimi iptal edildi.":error instanceof Error?error.message:"Ses üretimi başarısız.",502);}
 finally{if(dir)await rm(dir,{recursive:true,force:true}).catch(()=>{});}
}
