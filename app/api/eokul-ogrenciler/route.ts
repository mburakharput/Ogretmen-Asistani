import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {createClient} from "../../../utils/supabase/server";
import {classes,school} from "../../data/school";
import {missingRosterStudents,rosterChanges,validateRosterApproval,validateRosterSource} from "../../e-okul/roster-sync-model";
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store, private"}});
export async function POST(request:Request){
 let applied=0,removed=0;
 try {
 const origin=request.headers.get("origin");if(!origin||new URL(origin).origin!==new URL(request.url).origin)return json({error:"Geçersiz istek."},403);
 const raw=await request.text();if(Buffer.byteLength(raw)>100000)return json({error:"Liste çok büyük."},413);
 const body=JSON.parse(raw);if(!["preview","apply"].includes(body.action)||!classes.some(c=>c.grade===5&&c.id===body.classId)||typeof body.year!=="string"||![1,2].includes(body.term))return json({error:"Sınıf, yıl veya dönem geçersiz."},400);
 const source=validateRosterSource(body.source),db=await createClient(),auth=await db.auth.getUser();
 if(auth.error||!auth.data.user)return json({error:"Hesabına giriş yap."},401);
 const profile=await db.from("account_preferences").select("payload").eq("user_id",auth.data.user.id).eq("key","profile").maybeSingle();if(profile.error)throw Error("Hesap yılı okunamadı.");
 const year=profile.data?.payload?.academicYear??school.academicYear;
 if(body.year.replace(/\D/g,"")!==String(year).replace(/\D/g,""))return json({error:"Hesabın öğretim yılı değişti. Sayfayı yenile."},409);
 const result=await db.from("students").select("id,student_no,first_name,last_name").eq("class_id",body.classId).order("id").abortSignal(AbortSignal.timeout(15000));if(result.error)throw Error("Öğrenci listesi okunamadı.");
 const existing=(result.data??[]).map(s=>({...s,id:String(s.id),student_no:String(s.student_no)})),changes=rosterChanges(source,existing);
 const fingerprint=createHash("sha256").update(JSON.stringify({user:auth.data.user.id,classId:body.classId,year,term:body.term,source,existing})).digest("hex");
 const missingStudents=missingRosterStudents(source,existing),missing=missingStudents.length;
 if(body.action==="preview")return json({changes,fingerprint,missing,missingStudents});
 if(body.fingerprint!==fingerprint)return json({error:"Liste veya hesap değişti. Yeniden önizle; kayıtlar korunuyor."},409);
 const review=body.automatic===true?changes.map(change=>({...change,approved:change.kind!=="conflict"})):body.review;
 if(!Array.isArray(review)||review.length!==changes.length)return json({error:"Önizlemeyi kontrol et."},400);
 // Validate all reviewed names before synchronizing the official class roster.
 const removals=body.automatic===true||body.syncOfficialRoster===true?missingStudents:[];
 const reviewed=changes.map((change,index)=>({change,names:change.kind==="same"?null:validateRosterApproval(change,review[index])}));
 for(const {change,names} of reviewed){if(!names)continue;
 if(change.kind==="new"){
 const insert=await db.from("students").insert({class_id:body.classId,student_no:Number(change.no),...names,bep:false,inclusion:false}).select("id");if(insert.error||insert.data?.length!==1)throw Error(change.no+": öğrenci eklenemedi; güncel listeyi kontrol et.");
 }else{
 const old=existing.find(s=>s.id===change.id)!;
 const update=await db.from("students").update(names).eq("id",change.id).eq("class_id",body.classId).eq("student_no",Number(change.no)).eq("first_name",old.first_name).eq("last_name",old.last_name).select("id");if(update.error||update.data?.length!==1)throw Error(change.no+": ad düzeltilemedi; liste değişmiş olabilir.");
 }applied++;
 }
 for(const old of removals){
 const deletion=await db.from("students").delete().eq("id",old.id).eq("class_id",body.classId).eq("student_no",Number(old.student_no)).eq("first_name",old.first_name).eq("last_name",old.last_name).select("id");
 if(deletion.error||deletion.data?.length!==1)throw Error(old.student_no+": öğrenci silinemedi; liste değişmiş veya kayıt silme yetkisi eksik olabilir.");
 removed++;
 }
 return json({applied,removed,missing:missing-removed,skipped:reviewed.filter(r=>r.change.kind!=="same"&&!r.names).length});
 }catch(error){return json({error:error instanceof Error?error.message:"Öğrenci aktarımı tamamlanamadı.",applied,removed,partial:applied+removed>0},applied+removed?409:400);}
}
