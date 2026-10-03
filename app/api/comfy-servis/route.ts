import {NextResponse} from "next/server";
import {createClient} from "../../../utils/supabase/server";
import {comfyStatus,startComfy} from "../../../utils/comfy-service";
export const runtime="nodejs";
function localRequest(request:Request){const url=new URL(request.url);return ["localhost","127.0.0.1","[::1]"].includes(url.hostname)&&(!request.headers.get("origin")||request.headers.get("origin")===url.origin);}
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function GET(request:Request){if(!localRequest(request))return json({error:"Yerel servis yalnızca bu bilgisayardan kontrol edilebilir."},403);return json(await comfyStatus());}
export async function POST(request:Request){
 if(!localRequest(request))return json({error:"Yerel servis yalnızca bu bilgisayardan başlatılabilir."},403);
 try{const db=await createClient(),auth=await db.auth.getUser();if(auth.error||!auth.data.user)return json({error:"Otomatik başlatma için hesabına giriş yap."},401);return json(await startComfy());}
 catch(e){return json({error:e instanceof Error?e.message:"ComfyUI başlatılamadı."},503);}
}
