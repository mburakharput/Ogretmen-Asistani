import {ollamaFetch} from "./ollama";

export async function generateOllamaJSON(payload:Record<string,unknown>,signal:AbortSignal,stage:string):Promise<unknown> {
  for(let attempt=0;attempt<2;attempt++) {
    const options=payload.options as Record<string,unknown>;
    const response=await ollamaFetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},signal,
      body:JSON.stringify({...payload,options:{...options,num_predict:attempt?Math.max(Number(options.num_predict)||900,1800):options.num_predict}})});
    if(!response.ok){
      const detail=await response.text();
      if(detail.includes('token repeat limit reached'))throw Error(stage+' aşamasında model aynı ifadeyi tekrarladığı için Ollama yanıtı durdurdu. Yeniden deneyin.');
      throw Error(stage+' aşamasında yerel model HTTP '+response.status+' hatası verdi.');
    }
    let data:Record<string,unknown>;
    try{data=await response.json();}catch(error){
      if(!(error instanceof SyntaxError))throw error;
      if(!attempt)continue;
      throw Error(stage+" aşamasında yerel servis eksik veya geçersiz yanıt gönderdi. Otomatik yeniden deneme de tamamlanamadı.");
    }
    const output=typeof data.response==="string"?data.response.trim():"";
    try{
      const parsed=JSON.parse(output);
      if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new SyntaxError("Invalid model object");
      return parsed;
    }catch(error){
      if(!(error instanceof SyntaxError))throw error;
      if(!attempt)continue;
      throw Error(stage+(data.done_reason==="length"?" aşamasında model yanıtı uzunluk sınırında kesildi.":!output?" aşamasında model boş yanıt döndürdü.":" aşamasında model geçerli ve tam bir JSON yanıtı oluşturamadı.")+" Otomatik yeniden deneme de tamamlanamadı; tekrar deneyebilirsiniz.");
    }
  }
  throw Error(stage+" tamamlanamadı.");
}
