import catalog from "./meb-turkce-katalog.json";
import grade5Skills from "./grade5-outcome-skills.json";
import { outcomeQuestionTemplates } from "./outcome-question-templates";
import { skillsFor } from "./soru-becerileri";
import { responseFormats } from "./grade5-question-variety-catalog";

export type QuestionTypeDefinition = {
  id: string;
  name: string;
  description: string;
  expectedAnswerFormat: string;
  status: "teacher-draft";
  assessmentMode?: "written" | "performance";
};

export type OutcomeSkillClassification = {
  id: string;
  outcomeCode: string;
  name: string;
  description: string;
  measurableBehavior: string;
  questionTypeIds: string[];
  expectedAnswerFormat: string;
  suitableTextFeatures: string[];
  sourceTemplateExamples: string[];
  status: "teacher-draft";
};

export const questionTypeCatalog: QuestionTypeDefinition[] = [
  ...[
    ["explanation", "Gerekçeli açıklama", "Kanıt veya gerekçe içeren açıklama."],
    ["comparison", "Karşılaştırma", "Benzerlik ve farklılıkları açıklayan kısa ifadeler."],
    ["paragraph", "Paragraf yazma", "Birbirine bağlı cümlelerden oluşan paragraf."],
    ["sentence-edit", "Cümleyi düzenleme", "Kurallara uygun yeniden yazılmış cümle."],
    ["puzzle-crossword", "Çengel bulmaca", "Anlamına uygun sözcük; gerektiğinde ek gerekçe."],
    ["reading-performance", "Sesli okuma performansı", "Öğretmen gözlemi ve okuma rubriği."],
  ].map(([id,name,expectedAnswerFormat]): QuestionTypeDefinition => ({id,name,description:expectedAnswerFormat,expectedAnswerFormat,status:"teacher-draft",assessmentMode:id === "reading-performance" ? "performance" : "written"})),
  {
    id: "short-answer",
    name: "Kısa yanıt",
    description: "Metinde açıkça verilen tek bir bilgiye kısa cevap verme.",
    expectedAnswerFormat: "Tek sözcük, söz grubu veya kısa cümle.",
    status: "teacher-draft",
  },
  {
    id: "item-list",
    name: "Bilgi listeleme",
    description: "Metinde açıkça belirtilen birden fazla bilgiyi sıralama.",
    expectedAnswerFormat: "Bir veya daha fazla maddeden oluşan liste.",
    status: "teacher-draft",
  },
  {
    id: "event-sequence",
    name: "Olay sıralama",
    description: "Metinde anlatılan olayları gerçekleşme sırasına koyma.",
    expectedAnswerFormat: "Numaralı veya sıralı kısa ifadeler.",
    status: "teacher-draft",
  },
  {
    id: "problem-solution-pair",
    name: "Sorun-çözüm eşleştirme",
    description: "Metinde anlatılan sorunu ve uygulanan çözümü belirleme.",
    expectedAnswerFormat: "Sorun ve çözüm için iki ayrı kısa ifade.",
    status: "teacher-draft",
  },
  ...responseFormats.filter(f => f.id !== "paragraph").map((f): QuestionTypeDefinition => ({
    id: f.id, name: f.label, description: f.expectedAnswer, expectedAnswerFormat: f.expectedAnswer,
    status: "teacher-draft", assessmentMode: ["live-performance", "media-response", "process-log"].includes(f.answerArea.interaction || "") ? "performance" : "written",
  })),
];

const outcomeCode = "T.O.5.6";
const outcome = catalog.outcomes.find((item) => item.code === outcomeCode);
const outcomeProfile = outcome
  ? skillsFor(outcome.grade, catalog.year).find(
      (skill) => skill.outcomeCode === outcomeCode
    )
  : undefined;
const surfaceTemplates = outcomeQuestionTemplates(outcomeCode, "", 5);

const legacySurfaceSkills: OutcomeSkillClassification[] =
  outcome && outcomeProfile
    ? [
        {
          id: "T.O.5.6.explicit-detail",
          outcomeCode,
          name: "Açık bilgiyi bulma",
          description: `${outcomeProfile.measuredTask} Bu taslak, metinde açıkça verilen tekil bilgileri belirlemeye odaklanır.`,
          measurableBehavior:
            "Soruda istenen kişi, yer, zaman veya eylem bilgisini metindeki açık ifadeye dayanarak belirtir.",
          questionTypeIds: ["short-answer", "item-list"],
          expectedAnswerFormat: "İstenen bilgiye karşılık gelen kısa yanıt veya madde listesi.",
          suitableTextFeatures: [
            "İstenen bilgi metinde doğrudan ve açık biçimde bulunmalı.",
            "Bilgi, öğrencinin dış kaynak bilgisine ihtiyaç duymadan belirlenebilmeli.",
          ],
          sourceTemplateExamples: [surfaceTemplates[1], surfaceTemplates[3]],
          status: "teacher-draft",
        },
        {
          id: "T.O.5.6.event-sequence",
          outcomeCode,
          name: "Olay sırasını belirleme",
          description: `${outcomeProfile.measuredTask} Bu taslak, metinde açıkça anlatılan olayların sırasını belirlemeye odaklanır.`,
          measurableBehavior:
            "Metinde açıkça anlatılan olayları gerçekleşme sırasına göre sıralar.",
          questionTypeIds: ["event-sequence"],
          expectedAnswerFormat: "Olayların numaralandırıldığı sıralı kısa ifadeler.",
          suitableTextFeatures: [
            "Metin, sıralanabilir en az iki açık olay veya işlem içermeli.",
            "Olayların sırası metindeki anlatımdan belirlenebilmeli.",
          ],
          sourceTemplateExamples: [surfaceTemplates[2]],
          status: "teacher-draft",
        },
        {
          id: "T.O.5.6.problem-solution",
          outcomeCode,
          name: "Sorun ve çözümü belirleme",
          description: `${outcomeProfile.measuredTask} Bu taslak, metinde açıkça verilen sorun ve çözüm bilgisini belirlemeye odaklanır.`,
          measurableBehavior:
            "Metinde belirtilen sorunu ve bu soruna yönelik uygulanan çözümü ayrı ayrı ifade eder.",
          questionTypeIds: ["problem-solution-pair"],
          expectedAnswerFormat: "Sorun ve çözüm etiketleri altında iki kısa ifade.",
          suitableTextFeatures: [
            "Metinde açıkça tanımlanmış bir sorun bulunmalı.",
            "Soruna yönelik çözüm metinde doğrudan belirtilmiş olmalı.",
          ],
          sourceTemplateExamples: [surfaceTemplates[4]],
          status: "teacher-draft",
        },
      ]
    : [];

export const outcomeSkillCatalog: OutcomeSkillClassification[] = [
  ...legacySurfaceSkills,
  ...grade5Skills.flatMap(entry => entry.skills.map(skill => ({
    ...skill, outcomeCode: entry.outcomeCode,
    description: skill.measurableBehavior,
    expectedAnswerFormat: skill.questionTypeIds.map(id=>questionTypeCatalog.find(type=>type.id===id)?.expectedAnswerFormat || "").join(" / "),
    status: "teacher-draft" as const,
  }))),
];

export function officialReferenceFor(code: string) {
  return grade5Skills.find(entry => entry.outcomeCode === code);
}

export function outcomeSkillsFor(outcomeCode: string) {
  return outcomeSkillCatalog.filter(
    (skill) => skill.outcomeCode === outcomeCode
  );
}

export function questionTypesForSkill(skillId: string) {
  const skill = outcomeSkillCatalog.find((item) => item.id === skillId);
  if (!skill) return [];
  return questionTypeCatalog.filter((type) =>
    skill.questionTypeIds.includes(type.id)
  );
}
