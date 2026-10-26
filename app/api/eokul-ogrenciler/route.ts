import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {createClient} from "../../../utils/supabase/server";
import {classes,school} from "../../data/school";
import {missingRosterStudents,rosterChanges,validateRosterSource,type RosterExisting} from "../../e-okul/roster-sync-model";
import {rosterPlan} from "../../e-okul/roster-plan";
import {readRosterState,rosterStateKey} from "../../e-okul/roster-state";
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store, private"}});
export async function POST(request:Request){
  try {
    const origin=request.headers.get("origin");
    if(!origin||new URL(origin).origin!==new URL(request.url).origin)return json({error:"Geçersiz istek."},403);
    const raw=await request.text();if(Buffer.byteLength(raw)>100000)return json({error:"Liste çok büyük."},413);
    const body=JSON.parse(raw);
    if(!["preview","apply"].includes(body.action)||!classes.some(c=>c.grade===5&&c.id===body.classId)||typeof body.year!=="string"||![1,2].includes(body.term))return json({error:"Sınıf, yıl veya dönem geçersiz."},400);
    // Older automatic clients must never mutate the roster silently.
    if(body.action==="apply"&&(body.automatic===true||body.confirmed!==true))return json({error:"Öğrenci eşleşmelerini kontrol edip güncellemeyi onayla."},400);
    const source=validateRosterSource(body.source),db=await createClient(),auth=await db.auth.getUser();
    if(auth.error||!auth.data.user)return json({error:"Hesabına giriş yap."},401);
    const profile=await db.from("account_preferences").select("payload").eq("user_id",auth.data.user.id).eq("key","profile").maybeSingle();
    if(profile.error)throw Error("Hesap yılı okunamadı.");
    const year=profile.data?.payload?.academicYear??school.academicYear;
    if(body.year.replace(/\D/g,"")!==String(year).replace(/\D/g,""))return json({error:"Hesabın öğretim yılı değişti. Sayfayı yenile."},409);
    const result=await db.from("students").select("id,student_no,first_name,last_name").eq("class_id",body.classId).order("id").abortSignal(AbortSignal.timeout(15000));
    if(result.error)throw Error("Öğrenci listesi okunamadı.");
    const existing:RosterExisting[]=(result.data??[]).map(s=>({...s,id:String(s.id),student_no:String(s.student_no)})).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
    const preference=await db.from("account_preferences").select("payload,revision").eq("user_id",auth.data.user.id).eq("key",rosterStateKey(body.classId,year)).maybeSingle();
    if(preference.error)throw Error("Öğrenci arşiv durumu okunamadı.");
    const state=readRosterState(preference.data?.payload??null),revision=preference.data?.revision??0;
    const changes=rosterChanges(source,existing),missingStudents=missingRosterStudents(source,existing);
    const fingerprint=createHash("sha256").update(JSON.stringify({user:auth.data.user.id,classId:body.classId,year,term:body.term,source,existing,revision,state})).digest("hex");
    if(body.action==="preview")return json({changes,fingerprint,missing:missingStudents.length,missingStudents,inactiveIds:state.inactiveIds});
    if(body.fingerprint!==fingerprint)return json({error:"Liste veya arşiv durumu değişti. Yeniden önizle; kayıtlar korunuyor."},409);
    const plan=rosterPlan(source,existing,body.review,body.inactiveIds??[]);
    const saved=await db.rpc("sync_student_roster_safe",{p_class_id:body.classId,p_year:String(year),p_expected_students:existing,p_source:source,p_plan:plan,p_inactive_ids:body.inactiveIds??[],p_state_revision:revision});
    if(saved.error){
      if(saved.error.code==="PGRST202"||saved.error.code==="42883")return json({error:"Güvenli öğrenci güncellemesi için veritabanı kurulumu gerekli. Hiçbir öğrenci değiştirilmedi."},503);
      return json({error:"Güncelleme tamamlanamadı; işlem geri alındı. Yeniden önizle.",retry:true},409);
    }
    return json(saved.data);
  }catch(error){return json({error:error instanceof Error?error.message:"Öğrenci aktarımı tamamlanamadı."},400);}
}
