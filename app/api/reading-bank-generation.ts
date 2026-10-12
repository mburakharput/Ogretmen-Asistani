import {createClient} from "../../utils/supabase/server";
import {decodeStore} from "../sinavlar/model";
import {savedReadingPassage,readingQuestionOptions} from "../sinavlar/reading-question-options";
import type {ReadingText} from "../sinavlar/reading-bank";
export async function requireReadingBankGeneration(requested:ReadingText,skillId:string,taskId:string,componentId:string){
 const db=await createClient(),auth=await db.auth.getUser();
 if(auth.error||!auth.data.user)throw Error("Hesabına giriş yap.");
 const {data,error}=await db.from("exam_account_store").select("payload").eq("user_id",auth.data.user.id).abortSignal(AbortSignal.timeout(15000)).maybeSingle();
 if(error||!data)throw Error("Kayıtlı metin doğrulanamadı. Üretim başlatılmadı.");
 const passage=savedReadingPassage(decodeStore(JSON.stringify(data.payload)).passages||[],requested.id,requested.text);
 if(!readingQuestionOptions(passage).some(o=>o.skill.id===skillId&&o.task.template.id===taskId&&o.components.includes(componentId)))throw Error("Bu kurgu kayıtlı metnin aday alt bileşenlerine veya mevcut materyaline uygun değil.");
 return passage;
}
