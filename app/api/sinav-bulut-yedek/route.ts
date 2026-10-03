import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {createClient} from "../../../utils/supabase/server";
import {decodeStore} from "../../sinavlar/model";
import {stableBackupJSON} from "../../sinavlar/cloud-backup-data";
export const runtime="nodejs";
const table="exam_cloud_backups",metadata="id,created_at,label,bytes,question_count,passage_count,exam_count";
const uuid=(id:string)=>/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);
function fail(error:{message?:string;code?:string}){return error.code==="42P01"||error.code==="PGRST205"?"Bulut yedek tablosu henüz kurulmamış. Hazırlanan SQL dosyasını Supabase SQL Editor’da çalıştır.":"Bulut bağlantısı tamamlanamadı. Oturumunu ve bağlantını kontrol edip yeniden dene.";}
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store, private"}});
export async function GET(request:Request){try{
 const db=await createClient(),auth=await db.auth.getUser();if(auth.error||!auth.data.user)return json({error:"Bulut yedekleme için hesabına giriş yap."},401);const user=auth.data.user,id=new URL(request.url).searchParams.get("id");
 if(id){if(!uuid(id))return json({error:"Yedek kimliği geçersiz."},400);const {data,error}=await db.from(table).select(`${metadata},payload,sha256`).eq("user_id",user.id).eq("id",id).abortSignal(AbortSignal.timeout(15000)).maybeSingle();if(error)return json({error:fail(error)},503);if(!data)return json({error:"Bu hesapta böyle bir yedek bulunamadı."},404);const store=decodeStore(JSON.stringify(data.payload));if(createHash("sha256").update(stableBackupJSON(store)).digest("hex")!==data.sha256)return json({error:"Yedeğin bütünlük kontrolü geçmedi."},422);return json({backup:data,store});}
 const {data,error}=await db.from(table).select(metadata).eq("user_id",user.id).order("created_at",{ascending:false}).limit(100).abortSignal(AbortSignal.timeout(15000));if(error)return json({error:fail(error),userId:user.id},503);return json({userId:user.id,backups:data||[]});
 }catch{return json({error:"Bulut bağlantısı zaman aşımına uğradı. Yeniden dene."},503);}}
export async function POST(request:Request){try{
 if(request.headers.get("origin")&&new URL(request.headers.get("origin")!).host!==new URL(request.url).host)return json({error:"Geçersiz istek."},403);
 const db=await createClient(),auth=await db.auth.getUser();if(auth.error||!auth.data.user)return json({error:"Bulut yedekleme için hesabına giriş yap."},401);
 const raw=await request.text();if(Buffer.byteLength(raw)>10*1024*1024)return json({error:"Bir bulut yedeği en fazla 10 MB olabilir."},413);const body=JSON.parse(raw),label=typeof body.label==="string"?body.label.trim():"Elle oluşturulan yedek";if(!label||label.length>120)return json({error:"Yedek adı 1–120 karakter olmalı."},400);
 let store;try{store=decodeStore(JSON.stringify(body.store));}catch(e){return json({error:e instanceof Error?e.message:"Yedek verisi geçersiz."},400);}const canonical=stableBackupJSON(store),bytes=Buffer.byteLength(canonical);if(bytes>10*1024*1024)return json({error:"Yedek 10 MB sınırını aşıyor."},413);
 const {data,error}=await db.from(table).insert({user_id:auth.data.user.id,label,payload:store,sha256:createHash("sha256").update(canonical).digest("hex"),bytes,question_count:store.questions.length,passage_count:store.passages?.length||0,exam_count:store.exams.length}).select(metadata).abortSignal(AbortSignal.timeout(25000)).single();if(error)return json({error:fail(error)},503);return json({backup:data,userId:auth.data.user.id});
 }catch{return json({error:"Bulut yedeği oluşturulamadı. Kayıtlar bilgisayarında korunuyor."},503);}}
export async function DELETE(request:Request){try{
 if(request.headers.get("origin")&&new URL(request.headers.get("origin")!).host!==new URL(request.url).host)return json({error:"Geçersiz istek."},403);const db=await createClient(),auth=await db.auth.getUser();if(auth.error||!auth.data.user)return json({error:"Hesabına giriş yap."},401);const id=new URL(request.url).searchParams.get("id")||"";if(!uuid(id))return json({error:"Yedek kimliği geçersiz."},400);
 const {data,error}=await db.from(table).delete().eq("user_id",auth.data.user.id).eq("id",id).select("id").abortSignal(AbortSignal.timeout(15000));if(error)return json({error:fail(error)},503);if(!data?.length)return json({error:"Yedek bu hesapta bulunamadı."},404);return json({deleted:true});
 }catch{return json({error:"Bulut yedeği silinemedi."},503);}}
