import { createClient } from "../../utils/local-db/server";
import { preparationCheck, validPreparationContext } from "../sinavlar/exam-preparation";
import { scenarioCatalogKey } from "../sinavlar/meb-scenario-catalog-model";
import { teachingKey } from "../sinavlar/teaching-outcomes-model";
import { getLocalDb } from "../../desktop/local-data/singleton.cjs";

// Yerel SQLite üzerinde sınav hazırlık kayıtlarını doğrular (Supabase bağımlılığı yok).
// Opsiyonel createClientForTest yalnızca izole birim testleri içindir.
export async function requireExamPreparation(
  context: unknown,
  outcomes: string[] = [],
  createClientForTest?: typeof createClient
) {
  if (!validPreparationContext(context)) {
    throw Error("Önce sınav hazırlık bilgilerini ve MEB senaryosunu seçin.");
  }
  if (createClientForTest) {
    const db = await createClientForTest();
    const auth = await db.auth.getUser();
    if (auth.error || !auth.data.user) throw Error("Hesabına giriş yap.");
    const { data, error } = await db
      .from("account_preferences")
      .select("key,payload,revision")
      .eq("user_id", auth.data.user.id)
      .in("key", [scenarioCatalogKey, teachingKey(context.classId)])
      .abortSignal(AbortSignal.timeout(15000));
    if (error) throw Error("Sınav hazırlık kayıtları doğrulanamadı. Üretim başlatılmadı.");
    const catalog = data?.find((r: { key: string }) => r.key === scenarioCatalogKey);
    const teaching = data?.find((r: { key: string }) => r.key === teachingKey(context.classId));
    const checked = preparationCheck(context, catalog?.payload, teaching?.payload, outcomes);
    return { ...checked, catalogRevision: catalog!.revision, teachingRevision: teaching!.revision };
  }
  const db = getLocalDb();
  const catalog = db.getPreference(scenarioCatalogKey);
  const teaching = db.getPreference(teachingKey(context.classId));
  const checked = preparationCheck(context, catalog.payload, teaching.payload, outcomes);
  return { ...checked, catalogRevision: catalog.revision, teachingRevision: teaching.revision };
}
