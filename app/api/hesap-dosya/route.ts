import {createClient} from "../../../utils/supabase/server";
import {FILE_BUCKET,MAX_FILE_BYTES,fileError,fileType,matchesFileType,fileCategory} from "../../sinavlar/account-files";
export const runtime="nodejs";
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store, private"}});
const unavailable="Dosya arşivine bağlanılamadı. Bağlantını ve bulut dosya kurulumunu kontrol et.";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function GET(request:Request){
 try {
  const db=await createClient(),{data:auth,error:authError}=await db.auth.getUser();
  if(authError||!auth.user)return json({error:"Dosyalarını açmak için hesabına giriş yap."},401);
  const id=new URL(request.url).searchParams.get("id");
  if(id){
   if(!uuid.test(id))return json({error:"Dosya bulunamadı."},404);
   const {data:record,error}=await db.from("account_files").select("id,name,path,mime").eq("user_id",auth.user.id).eq("id",id).abortSignal(AbortSignal.timeout(15000)).maybeSingle();
   if(error)return json({error:unavailable},503);
   if(!record||!record.path.startsWith(auth.user.id+"/"))return json({error:"Dosya bulunamadı."},404);
   const {data:file,error:downloadError}=await db.storage.from(FILE_BUCKET).download(record.path);
   if(downloadError||!file)return json({error:"Dosya indirilemedi. Yeniden dene."},503);
   return new Response(file,{headers:{"Content-Type":record.mime,"Content-Disposition":"attachment; filename=\"dosya\"; filename*=UTF-8''"+encodeURIComponent(record.name),"Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff"}});
  }
  const {data,error}=await db.from("account_files").select("id,name,path,size,created_at").eq("user_id",auth.user.id).order("created_at",{ascending:false}).limit(500).abortSignal(AbortSignal.timeout(15000));
  if(error)return json({error:unavailable},503);
  const scope=new URL(request.url).searchParams.get("scope");
  const files=(data||[]).map(({path,...file})=>({...file,category:fileCategory(file.name,path)}));
  return json({files:scope?files.filter(file=>file.category===scope):files});
 }catch{return json({error:unavailable},503);}
}
export async function POST(request:Request){
 try {
  const origin=request.headers.get("origin");
  if(!origin||new URL(origin).origin!==new URL(request.url).origin)return json({error:"Geçersiz istek."},403);
  const db=await createClient(),{data:auth,error:authError}=await db.auth.getUser();
  if(authError||!auth.user)return json({error:"Dosyayı kaydetmek için hesabına yeniden giriş yap."},401);
  if(Number(request.headers.get("content-length"))>MAX_FILE_BYTES+65536)return json({error:"Dosya 4 MB sınırını aşıyor."},413);
  const form=await request.formData(),file=form.get("file");
  if(!(file instanceof File))return json({error:"Bir dosya seç."},400);
  const name=file.name.replace(/[\u0000-\u001f\u007f/\\]/g,"_").slice(0,180);
  const invalid=fileError(name,file.size);if(invalid)return json({error:invalid},400);
  const mime=fileType(name)!,bytes=new Uint8Array(await file.arrayBuffer());
  if(!matchesFileType(bytes,mime))return json({error:"Dosyanın içeriği uzantısıyla uyuşmuyor veya metin UTF-8 biçiminde değil."},400);
  const scope=form.get("category");
  const category=typeof scope==="string"&&["exam","plan","reading","document"].includes(scope)?scope:"document";
  const id=crypto.randomUUID(),path=auth.user.id+"/"+category+"/"+id+"."+name.toLowerCase().split(".").pop();
  const {error:uploadError}=await db.storage.from(FILE_BUCKET).upload(path,bytes,{contentType:mime,upsert:false});
  if(uploadError)return json({error:"Dosya buluta yüklenemedi. İnternet bağlantısını, dosya alanının kurulumunu ve boş alanı kontrol et."},503);
  const {data:record,error}=await db.from("account_files").insert({id,user_id:auth.user.id,name,path,mime,size:file.size}).select("id,name,size,created_at").single();
  if(error){await db.storage.from(FILE_BUCKET).remove([path]);return json({error:"Dosya arşive kaydedilemedi. Seçtiğin dosya bilgisayarında duruyor."},503);}
  return json({file:{...record,category}},201);
 }catch{return json({error:"Dosya yüklenemedi. Seçtiğin dosya bilgisayarında duruyor; yeniden dene."},503);}
}
export async function DELETE(request:Request){
  try{
    const origin=request.headers.get("origin");

    if(
      !origin ||
      new URL(origin).origin!==new URL(request.url).origin
    ){
      return json({error:"Geçersiz istek."},403);
    }

    const db=await createClient();

    const {
      data:auth,
      error:authError
    }=await db.auth.getUser();

    if(authError||!auth.user){
      return json(
        {error:"Dosyayı silmek için hesabına yeniden giriş yap."},
        401
      );
    }

    const id=new URL(request.url).searchParams.get("id");

    if(!id||!uuid.test(id)){
      return json({error:"Dosya bulunamadı."},404);
    }

    const {
      data:record,
      error:findError
    }=await db
      .from("account_files")
      .select("id,path")
      .eq("user_id",auth.user.id)
      .eq("id",id)
      .abortSignal(AbortSignal.timeout(15000))
      .maybeSingle();

    if(findError){
      return json({error:unavailable},503);
    }

    if(
      !record ||
      !record.path.startsWith(auth.user.id+"/")
    ){
      return json({error:"Dosya bulunamadı."},404);
    }

    const {error:storageError}=await db.storage
      .from(FILE_BUCKET)
      .remove([record.path]);

    if(storageError){
      return json(
        {error:"Dosya buluttan silinemedi. Yeniden dene."},
        503
      );
    }

    const {error:deleteError}=await db
      .from("account_files")
      .delete()
      .eq("user_id",auth.user.id)
      .eq("id",id);

    if(deleteError){
      return json(
        {error:"Dosya kaydı silinemedi. Yeniden dene."},
        503
      );
    }

    return json({ok:true});
  }catch{
    return json(
      {error:"Dosya silinemedi. Yeniden dene."},
      503
    );
  }
}
