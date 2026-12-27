import { decodeStore } from "../sinavlar/model";
import { savedReadingPassage, readingQuestionOptions } from "../sinavlar/reading-question-options";
import type { ReadingText } from "../sinavlar/reading-bank";
import { getLocalDb } from "../../desktop/local-data/singleton.cjs";

export async function requireReadingBankGeneration(
  requested: ReadingText,
  skillId: string,
  taskId: string,
  componentId: string
) {
  const data = getLocalDb().getExamStore();
  if (!data.store) {
    throw Error("Kayıtlı metin doğrulanamadı. Üretim başlatılmadı.");
  }
  const passage = savedReadingPassage(decodeStore(JSON.stringify(data.store)).passages || [], requested.id, requested.text);
  if (
    !readingQuestionOptions(passage).some(
      (o) => o.skill.id === skillId && o.task.template.id === taskId && o.components.includes(componentId)
    )
  ) {
    throw Error("Bu kurgu kayıtlı metnin aday alt bileşenlerine veya mevcut materyaline uygun değil.");
  }
  return passage;
}
