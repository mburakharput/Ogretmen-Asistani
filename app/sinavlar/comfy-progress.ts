type Progress={percent:number|null;stage:string;step?:number;steps?:number};
type Tracker={state:Progress;close:()=>void};
const shared=globalThis as typeof globalThis&{teacherComfyProgress?:Map<string,Tracker>};
const trackers=shared.teacherComfyProgress??=new Map<string,Tracker>();
export function progressEvent(current:Progress,message:{type?:string;data?:{prompt_id?:string;node?:string|null;value?:number;max?:number}},id:string):Progress {
 const data=message.data;if(data?.prompt_id!==id)return current;
 if(message.type==="progress"&&data.node==="3"&&typeof data.value==="number"&&typeof data.max==="number"&&Number.isFinite(data.value)&&Number.isFinite(data.max)&&data.max>0&&data.value>=0){return {percent:Math.min(100,Math.round(data.value/data.max*100)),stage:"Görsel üretiliyor",step:data.value,steps:data.max};}
 if(message.type==="execution_start")return {percent:null,stage:"Model hazırlanıyor"};
 if(message.type==="executing") {
  if(data.node==="8")return {...current,stage:"Görsel çözümleniyor"};
  if(data.node==="9"||data.node===null)return {...current,stage:"Görsel kaydediliyor"};
 }
 if(message.type==="execution_error"||message.type==="execution_interrupted")return {percent:null,stage:"Üretim durdu; ComfyUI’yi kontrol et"};
 return current;
}
export function getProgress(id:string){return trackers.get(id)?.state??{percent:null,stage:"Üretim sürüyor; canlı ilerleme bilgisi yok"};}
export function stopProgress(id:string){trackers.get(id)?.close();}
export async function trackProgress(id:string,clientId:string) {
 while(trackers.size>=32){const oldest=trackers.keys().next().value;if(oldest)trackers.get(oldest)?.close();else break;}
 if(typeof WebSocket==="undefined")return;
 const socket=new WebSocket(`ws://127.0.0.1:8188/ws?clientId=${encodeURIComponent(clientId)}`);
 const tracker:Tracker={state:{percent:null,stage:"Üretim sırası bekleniyor"},close:()=>{clearTimeout(expiry);socket.close();trackers.delete(id);}};
 const expiry=setTimeout(()=>tracker.close(),20*60*1000);expiry.unref?.();trackers.set(id,tracker);
 socket.addEventListener("message",event=>{if(typeof event.data!=="string")return;try{tracker.state=progressEvent(tracker.state,JSON.parse(event.data),id);}catch{/* Binary previews and unrelated messages do not affect progress. */}});
 socket.addEventListener("close",()=>{tracker.state={...tracker.state,stage:"Canlı ilerleme bağlantısı kesildi; sonuç bekleniyor"};});
 try {await new Promise<void>((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error("İlerleme bağlantısı kurulamadı.")),4000);socket.addEventListener("open",()=>{clearTimeout(timeout);resolve();},{once:true});socket.addEventListener("error",()=>{clearTimeout(timeout);reject(new Error("İlerleme bağlantısı kurulamadı."));},{once:true});});}
 catch{tracker.close();}
}
