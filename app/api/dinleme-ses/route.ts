import { createClient } from "../../../utils/supabase/server";

export const runtime = "nodejs";
const escapeXml = (value:string) => value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");

export async function POST(request:Request) {
  const key=process.env.AZURE_SPEECH_KEY;
  const region=process.env.AZURE_SPEECH_REGION;
  if(!key || !region || !/^[a-z0-9-]{2,40}$/i.test(region)) {
    return Response.json({error:"MP3 seslendirme servisi henüz yapılandırılmadı."},{status:503});
  }
  const supabase=await createClient();
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError || !user) return Response.json({error:"MP3 hazırlamak için giriş yapmanız gerekiyor."},{status:401});
  let input:unknown;
  try {input=await request.json();} catch {return Response.json({error:"Geçersiz istek."},{status:400});}
  if(!input || typeof input!=="object") return Response.json({error:"Geçersiz istek."},{status:400});
  const {text,gender,speed}=input as Record<string,unknown>;
  if(typeof text!=="string" || !text.trim() || text.length>8000 || (gender!=="female"&&gender!=="male") || typeof speed!=="number" || !Number.isFinite(speed) || speed<.75 || speed>1.25) {
    return Response.json({error:"Metin, ses veya hız geçersiz (en fazla 8000 karakter)."},{status:400});
  }
  const voice=gender==="male"?"tr-TR-AhmetNeural":"tr-TR-EmelNeural";
  const rate=Math.round((speed-1)*100);
  const ssml=`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="tr-TR"><voice name="${voice}"><prosody rate="${rate>=0?"+":""}${rate}%">${escapeXml(text)}</prosody></voice></speak>`;
  try {
    const response=await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,{
      method:"POST",
      headers:{"Ocp-Apim-Subscription-Key":key,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-160kbitrate-mono-mp3","User-Agent":"Ogretmen-Asistani"},
      body:ssml,
      cache:"no-store",
      signal:AbortSignal.timeout(40000)
    });
    if(!response.ok) return Response.json({error:"Ses servisi MP3 oluşturamadı. Servis ve kota ayarlarını kontrol edin."},{status:502});
    const data=await response.arrayBuffer();
    if(!data.byteLength || data.byteLength>15_000_000) return Response.json({error:"Ses dosyası boyutu beklenen aralıkta değil."},{status:502});
    return new Response(data,{status:200,headers:{"Content-Type":"audio/mpeg","Cache-Control":"no-store, private","Content-Disposition":"attachment; filename=\"dinleme-sinavi.mp3\""}});
  } catch {
    return Response.json({error:"Ses servisine ulaşılamadı. Daha sonra tekrar deneyin."},{status:502});
  }
}
