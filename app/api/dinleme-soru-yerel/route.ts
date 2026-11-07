import {OLLAMA_BASE,OLLAMA_MODEL,localOllamaEnabled,validLocalRequestOrigin,localQuestionsSchema,localQuestionInstructions,normalizeLocalModelOutput} from "../../dinleme-sinavi/local-ollama";

export const runtime="nodejs";
const noStore={"Cache-Control":"no-store, private"};
const fail=(error:string,status:number)=>Response.json({error},{status,headers:noStore});

const isDesktop=(request:Request)=>localOllamaEnabled(request.headers.get("host"),process.env.TEACHER_DESKTOP_LOCAL_AI);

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
 if(!isDesktop(request)||!validLocalRequestOrigin(request.url,request.headers.get("host"),request.headers.get("origin"),request.headers.get("sec-fetch-site")))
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
  const response=await fetch(`${OLLAMA_BASE}/api/chat`,{
   method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(120000),
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({
    model:OLLAMA_MODEL,stream:false,think:false,format:localQuestionsSchema,
    options:{temperature:0.2,num_ctx:8192,num_predict:2800},
    messages:[
     {role:"system",content:localQuestionInstructions},
     {role:"user",content:`Sınıf: ${grade}\nMETİN BAŞLANGICI\n${text}\nMETİN SONU`}
    ]
   })
  });
  if(response.status===404)return fail("qwen3:4b modeli bulunamadı. PowerShell'de ollama pull qwen3:4b çalıştırın.",503);
  if(!response.ok)return fail("Ollama soru üretemedi. Modelin çalıştığını ve bilgisayar belleğini kontrol edin.",502);
  const result=await response.json();
  const questions=normalizeLocalModelOutput(text,result);
  if(!questions)return fail("Modelin ürettiği soruların tamamı metne ve beklenen beş soruluk yapıya uygun değil. Metni ayrıntılandırıp yeniden deneyin veya soruları elle hazırlayın.",422);
  return Response.json({questions,notice:"Sorular yerel Qwen3 ile üretildi. Türkçe yazım önerileri uygulandı; anlatım, anlam ve cevapları öğretmen onaylamalıdır."},{headers:noStore});
 }catch(error){
  if(error instanceof Error&&error.name==="TimeoutError")return fail("Yerel modelin yanıt süresi doldu. Daha kısa bir metinle yeniden deneyin.",504);
  return fail("Ollama bağlantısı kurulamadı. Ollama'yı başlatın; gerekirse ollama serve komutunu çalıştırın.",503);
 }
}
