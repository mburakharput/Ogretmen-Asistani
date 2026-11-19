import {OLLAMA_BASE,OLLAMA_MODEL,localOllamaEnabled,validLocalRequestOrigin,localQuestionsSchema,localQuestionInstructions,normalizeLocalModelOutput,localQuestionFailureReason} from "../../dinleme-sinavi/local-ollama";

export const runtime="nodejs";
const noStore={"Cache-Control":"no-store, private"};
const fail=(error:string,status:number)=>Response.json({error},{status,headers:noStore});

const trustedDesktopHost=()=>process.env.TEACHER_DESKTOP_LOCAL_AI_HOST || "127.0.0.1:38117";
const isDesktop=(request:Request)=>localOllamaEnabled(request.headers.get("host"),process.env.TEACHER_DESKTOP_LOCAL_AI,trustedDesktopHost());

export async function GET(request:Request) {
 if(!isDesktop(request))return Response.json({desktop:false,available:false,reason:"Yerel yapay zekâ yalnızca Öğretmen Asistanı Windows uygulamasında kullanılır."},{headers:noStore});
 try{
  const response=await fetch(`${OLLAMA_BASE}/api/tags`,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(2500)});
  if(!response.ok)return Response.json({desktop:true,available:false,reason:"Ollama yanıt vermiyor."},{headers:noStore});
  const data=await response.json() as {models?:{name?:string;model?:string}[]};
  const installed=Array.isArray(data.models)&&data.models.some(m=>[m.name,m.model].includes(OLLAMA_MODEL));
  return Response.json({desktop:true,available:installed,reason:installed?"Qwen3 4B hazır.":"qwen3:4b modeli yüklü değil. PowerShell'de ollama pull qwen3:4b çalıştırın."},{headers:noStore});
 }catch{return Response.json({desktop:true,available:false,reason:"Ollama çalışmıyor. Ollama uygulamasını açın veya ollama serve komutunu çalıştırın."},{headers:noStore});}
}

export async function POST(request:Request) {
 if(!isDesktop(request)||!validLocalRequestOrigin(request.url,request.headers.get("host"),request.headers.get("origin"),request.headers.get("sec-fetch-site"),trustedDesktopHost()))
  return fail("Yerel yapay zekâya yalnızca kurulu Windows uygulamasından erişilebilir.",403);
 if(request.headers.get("content-type")?.split(";")[0]?.trim()!=="application/json")
  return fail("JSON isteği gerekli.",415);
 let input:unknown;
 try{
  const raw=await request.text();
  if(raw.length>18000)return fail("Dinleme metni çok uzun.",413);
  input=JSON.parse(raw);
 }catch{return fail("Geçersiz istek.",400);}
 if(!input||typeof input!=="object")return fail("Geçersiz istek.",400);
 const {text,grade}=input as Record<string,unknown>;
 if(typeof text!=="string"||text.trim().length<80||text.length>12000||typeof grade!=="number"||![5,6,7,8].includes(grade))
  return fail("En az 80, en fazla 12000 karakterlik metin ve 5–8. sınıf seçin.",400);
 try{
  let failure="Model yanıtı beklenen biçime uygun değil.";
  // Both tries share one deadline; a slow 4B model must not block the user
  // for two consecutive two-minute calls.
  const deadline=Date.now()+150000;
  // En fazla bir düzeltme denemesi. Geçersiz soru öğretmene otomatik aktarılmaz.
  for(let attempt=0;attempt<2;attempt++){
   const remaining=deadline-Date.now();
   if(remaining<15000)break;
   const response=await fetch(`${OLLAMA_BASE}/api/chat`,{
    method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.any([request.signal,AbortSignal.timeout(Math.min(attempt===0?105000:60000,remaining))]),
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
     model:OLLAMA_MODEL,stream:false,think:false,format:localQuestionsSchema,
     options:{temperature:attempt===0?0.1:0,num_ctx:6144,num_predict:2000},
     messages:[
      {role:"system",content:localQuestionInstructions},
      {role:"user",content:`Sınıf: ${grade}\nMETİN BAŞLANGICI\n${text}\nMETİN SONU`},
      ...(attempt===1?[{role:"system",content:`Önceki taslak geçersizdi: ${failure} Düzeltme: Her evidence alanına kaynaktan hiçbir karakterini değiştirmeden tam bir cümle kopyala; sözcük sorusunda kaynak metinde aynen geçen dört farklı sözcük kullan. Tam dört kısa cevap ve bir sözcük sorusu üret. Yalnız JSON ver.`}]:[])
     ]
    })
   });
   if(response.status===404)return fail("qwen3:4b modeli bulunamadı. PowerShell'de ollama pull qwen3:4b çalıştırın.",503);
   if(!response.ok)return fail("Ollama soru üretemedi. Modelin çalıştığını ve bilgisayar belleğini kontrol edin.",502);
   const result=await response.json();
   const questions=normalizeLocalModelOutput(text,result);
   if(questions)return Response.json({questions,notice:"Sorular yerel Qwen3 ile üretildi. Türkçe yazım önerileri uygulandı; anlatım, anlam ve cevapları öğretmen onaylamalıdır."},{headers:noStore});
   failure=localQuestionFailureReason(text,result);
  }
  return fail(`Qwen3 doğrulanmış beş soruyu tamamlayamadı. ${failure} Çevrimdışı taslakla devam edebilir veya soruları elle hazırlayabilirsiniz.`,422);
 }catch(error){
  if(error instanceof Error&&error.name==="TimeoutError")return fail("Yerel modelin yanıt süresi doldu. Daha kısa bir metinle yeniden deneyin.",504);
  return fail("Ollama bağlantısı kurulamadı. Ollama'yı başlatın; gerekirse ollama serve komutunu çalıştırın.",503);
 }
}
