import { createClient } from "../../utils/supabase/server";
import { preparationCheck, validPreparationContext } from "../sinavlar/exam-preparation";
import { scenarioCatalogKey } from "../sinavlar/meb-scenario-catalog-model";
import { teachingKey } from "../sinavlar/teaching-outcomes-model";

// Never accept verification or teaching status supplied by the browser.
// The optional factory lets regression tests supply an isolated account store.
// HTTP routes do not pass it; production always uses the real Supabase client.
export async function requireExamPreparation(
  context: unknown,
  outcomes: string[] = [],
  createClientForTest: typeof createClient = createClient,
) {
  if (!validPreparationContext(context)) throw Error("Önce sınav hazırlık bilgilerini ve MEB senaryosunu seçin.");
  const db = await createClientForTest();
  const auth = await db.auth.getUser();
  if (auth.error || !auth.data.user) throw Error("Hesabına giriş yap.");
  const { data, error } = await db.from("account_preferences").select("key,payload,revision")
    .eq("user_id", auth.data.user.id).in("key", [scenarioCatalogKey, teachingKey(context.classId)])
    .abortSignal(AbortSignal.timeout(15000));
  if (error) throw Error("Sınav hazırlık kayıtları doğrulanamadı. Üretim başlatılmadı.");
  const catalog = data?.find(r => r.key === scenarioCatalogKey);
  const teaching = data?.find(r => r.key === teachingKey(context.classId));
  const checked = preparationCheck(context, catalog?.payload, teaching?.payload, outcomes);
  return { ...checked, catalogRevision: catalog!.revision, teachingRevision: teaching!.revision };
}
