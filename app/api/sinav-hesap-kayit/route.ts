import {NextResponse} from "next/server";
import {createClient} from "../../../utils/supabase/server";
import {decodeStore} from "../../sinavlar/model";
export const runtime="nodejs";
const json=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store, private"}});
const failure="Hesap kayıtlarına bağlanılamadı. SQL kurulumu ve internet bağlantısını kontrol et.";
export async function GET(){try{
 const db=await createClient(),auth=await db.auth.getUser();
 if(auth.error||!auth.data.user)return json({error:"Kayıtlarını açmak için hesabına giriş yap."},401);
 const {data,error}=await db.from("exam_account_store").select("revision,updated_at,payload").eq("user_id",auth.data.user.id).abortSignal(AbortSignal.timeout(15000)).maybeSingle();
 if(error)return json({error:failure},503);
 let store=null;
 if(data){try{store=decodeStore(JSON.stringify(data.payload));}catch(error){return json({error:`Hesap kayıtları alındı ancak kayıt biçimi açılamadı. ${error instanceof Error?error.message:'Kayıt uyumluluğunu kontrol edin.'} Kayıtlarınız değiştirilmedi.`,code:'STORE_DECODE_FAILED'},422);}}
 return json({userId:auth.data.user.id,revision:data?.revision||0,updatedAt:data?.updated_at||null,store});
 }catch{return json({error:failure},503);}}
export async function PUT(request:Request){try{
 if(request.headers.get("origin")&&new URL(request.headers.get("origin")!).host!==new URL(request.url).host)return json({error:"Geçersiz istek."},403);
 const db=await createClient(),auth=await db.auth.getUser();if(auth.error||!auth.data.user)return json({error:"Hesabına yeniden giriş yap. Bekleyen kayıtlar bilgisayarında korunuyor."},401);
 if((Number(request.headers.get("content-length"))||0)>12*1024*1024)return json({error:"Kayıt 10 MB sınırını aşıyor."},413);
 const raw=await request.text();if(Buffer.byteLength(raw)>12*1024*1024)return json({error:"Kayıt 10 MB sınırını aşıyor."},413);const body=JSON.parse(raw);
 if(body.userId!==auth.data.user.id)return json({error:"Hesap değişti. Bu kayıt diğer hesaba aktarılmadı."},409);
 if(!Number.isSafeInteger(body.revision)||body.revision<0)return json({error:"Kayıt sürümü geçersiz."},400);
 let store;try{store=decodeStore(JSON.stringify(body.store));}catch{return json({error:"Kayıt biçimi geçersiz."},400);}if(Buffer.byteLength(JSON.stringify(store))>10*1024*1024)return json({error:"Kayıt 10 MB sınırını aşıyor. Büyük görselleri küçült."},413);
 const {data,error}=await db.rpc("save_exam_account_store",{expected_revision:body.revision,next_payload:store}).abortSignal(AbortSignal.timeout(25000));if(error)return json({error:failure},503);if(!data?.length)return json({error:"Başka cihazda yeni kayıt var. Üzerine yazılmadı; bilgisayarındaki kopyayı indirip güncel kayıtları aç."},409);return json({userId:auth.data.user.id,revision:data[0].revision,updatedAt:data[0].updated_at});
 }catch{return json({error:"Buluta kaydetme tamamlanamadı. Bekleyen kayıtlar bilgisayarında korunuyor."},503);}}
