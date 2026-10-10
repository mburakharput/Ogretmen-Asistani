import { officialGradeFiveOutcomes, officialGradeFiveLanguageStructures, type SpeechMode } from "./meb-2026-official-catalog";
import legacyOutcomeSkillProfiles from "./grade5-outcome-skills.json";
import {
  responseFormats,
  teacherDesignedGradeFiveSkills,
  teacherDesignedGradeFiveTaskDesigns,
  type AnswerArea,
  type EvaluationEnvironment,
  type ExamType,
  type ResponseVariant,
  type ScoringApproach,
} from "./grade5-question-variety-catalog";

export type PilotTaskDraft = {
  id: string;
  outcomeCode: string;
  pilotSkillId: string;
  sourceProcessComponentIds: string[];
  templateStatus: "generator-template";
  templateSlots: string[];
  description: string;
  material: { kind: string; specification: string };
  mentalOperation: string;
  instructionTemplate: string;
  expectedStudentBehavior: string;
  evaluationEvidence: string[];
  scoringCriteria: Array<{ criterion: string; weight: number }>;
  suitableExamTypes: ExamType[];
  evaluationEnvironment: EvaluationEnvironment;
  scoringApproach: ScoringApproach;
  responseFormatIds: string[];
  responseVariants: ResponseVariant[];
  speechModes?: SpeechMode[];
  performanceCriteria?: string[];
  supportingLanguageStructureIds?: string[];
  requiresMultipleApplications: boolean;
  ordinaryPaperQuestionEligible: boolean;
};

export type PilotSkill = {
  id: string;
  outcomeCode: string;
  sourceProcessComponentIds: string[];
  assessmentAnchor: "process-component" | "learning-outcome";
  measurableBehavior: string;
  assessedScope: string;
  legacySkillIds: string[];
  priorVarietySkillIds: string[];
  taskIds: string[];
};

export type LegacySkillRelation = {
  legacySkillId: string;
  pilotSkillIds: string[];
  relation: "equivalent" | "subset-of" | "refined-into";
  rationale: string;
};

export type TaskSpec = {
  id: string;
  description: string;
  materialKind: string;
  materialSpecification: string;
  mentalOperation: string;
  instructionTemplate: string;
  expectedStudentBehavior: string;
  evaluationEvidence: string[];
  scoringCriteria: string[];
  responseFormatIds: string[];
  evaluationEnvironment?: EvaluationEnvironment;
  scoringApproach?: ScoringApproach;
  speechModes?: SpeechMode[];
  performanceCriteria?: string[];
  supportingLanguageStructureIds?: string[];
  requiresMultipleApplications?: boolean;
};

export type SkillSpec = {
  id: string;
  outcomeCode: string;
  components: string[];
  measurableBehavior: string;
  assessedScope: string;
  legacySkillIds?: string[];
  priorVarietySkillIds?: string[];
  tasks: TaskSpec[];
};

export const task = (
  id: string,
  description: string,
  materialKind: string,
  materialSpecification: string,
  mentalOperation: string,
  instructionTemplate: string,
  expectedStudentBehavior: string,
  evaluationEvidence: string[],
  scoringOrFormats: string[],
  formatsOrExtras?: string[] | Partial<Pick<TaskSpec, "evaluationEnvironment" | "scoringApproach" | "speechModes" | "performanceCriteria" | "supportingLanguageStructureIds" | "requiresMultipleApplications">>,
  trailingExtras: Partial<Pick<TaskSpec, "evaluationEnvironment" | "scoringApproach" | "speechModes" | "performanceCriteria" | "supportingLanguageStructureIds" | "requiresMultipleApplications">> = {},
): TaskSpec => {
  const hasExplicitScoring = Array.isArray(formatsOrExtras);
  const responseFormatIds = hasExplicitScoring ? formatsOrExtras : scoringOrFormats;
  const scoringCriteria = hasExplicitScoring
    ? scoringOrFormats
    : [
        "Hedef davranışın görev ürününde doğrudan gösterilmesi: " + expectedStudentBehavior,
        "Kanıtın görev materyali ve bağlamıyla tutarlı olması",
        "Yanıtın görevde istenen ürünü tamamlaması",
      ];
  const extras = hasExplicitScoring ? trailingExtras : (formatsOrExtras ?? {});
  return {
    id,
    description,
    materialKind,
    materialSpecification,
    mentalOperation,
    instructionTemplate,
    expectedStudentBehavior,
    evaluationEvidence,
    scoringCriteria,
    responseFormatIds,
    ...extras,
  };
};

const inferenceEvidence = ["Çıkarımda kullanılan metin/görsel ipucunun doğruluğu", "İpucu ile çıkarım arasındaki anlam bağının açıklanması", "Metinde doğrudan verilen bilgiyle çıkarımın karıştırılmaması"];
const vocabularyEvidence = ["Hedef söz varlığı unsurunun verilen bağlamda doğru belirlenmesi", "Anlam ilişkisinin iki kullanım/örnek üzerinden gösterilmesi", "Yanıtın bağlam dışı ezber tanıma yerine metin kanıtına dayanması"];
const writingEvidence = ["Hedef söz varlığı unsurunun kendi yazılı ürününde görünür ve işlevsel kullanılması", "Kullanımın bağlam, anlam ve hedef kitleyle tutarlı olması", "Yazılı ürünün istenen biçim ve bütünlüğü koruması"];

const skillSpecs: SkillSpec[] = [
  {
    id: "pilot:T.O.5.8:clue-selection", outcomeCode: "T.O.5.8", components: ["T.O.5.8/a"],
    measurableBehavior: "Öğrenci, metnin sınırlı bölümünde veya ona eşlik eden görselde çıkarımla ilgili ipuçlarını seçer ve ipucunun konumunu gösterir.",
    assessedScope: "Çıkarım sonucunu değil, sınırlı bölümden/görselden ilgili kanıtı bulma ve ayırt etme.",
    legacySkillIds: ["T.O.5.8.local-evidence"], priorVarietySkillIds: ["teacher-skill:T.O.5.8/a"],
    tasks: [
      task("passage-clue-map", "Sınırlı paragrafta ipucu haritalama", "tek-paragraf-ve-kalemle-işaretleme", "Bir veya birkaç cümlelik, çıkarım gerektiren ama sonucu doğrudan söylemeyen kısa bölüm.", "Yerel kanıt seçme ve kanıtı çıkarım sorusuyla eşleme", "Verilen kısa bölümde sorudaki kişi, amaç veya duygu hakkında ipucu taşıyan ifadeleri işaretleyiniz; işaretin yanına hangi soruya kanıt olduğunu yazınız.", "Öğrenci ilgili metin parçasını seçer ve alakasız ayrıntıları dışarıda bırakır.", ["Seçilen metin parçası", "İpucunun bağlandığı soru/unsur", "İlgisiz cümlelerin seçilmemesi"], inferenceEvidence, ["visual-annotation", "short-open"]),
      task("visual-clue-separation", "Görselde kanıt ile dekoratif ayrıntıyı ayırma", "öykü-görseli-ve-ayrıntı-kartları", "Kısa metne eşlik eden görsel; çıkarımı destekleyen ve yalnızca dekoratif olan ayrıntılar birlikte bulunur.", "Görsel ipucunu seçme ve işlevine göre sınıflama", "Görselde çıkarım sorusuna kanıt olabilecek ayrıntıları çerçeve içine alınız; seçtiğiniz ayrıntıların soruyla bağını bir tabloda gösteriniz.", "Öğrenci görseldeki işlevsel kanıtı işaretler ve neden ilgili olduğunu belirtir.", ["İşaretlenen görsel ayrıntıları", "Her ayrıntının çıkarım sorusuyla ilgisi", "Dekoratif ayrıntıların kanıt sayılmaması"], inferenceEvidence, ["visual-annotation", "table-entry"]),
      task("evidence-choice-distractors", "Kanıt seçenekleri arasından ipucu seçme", "dört-alıntı-kartı", "Aynı kısa bölümden alınmış dört ifade; bunlardan yalnızca birkaçı hedef çıkarıma kanıt olur.", "Kanıt seçimi ve çeldirici eleme", "Çıkarım sorusunu okuyunuz; seçeneklerdeki ifadelerden kanıt olanları seçip kanıt olmayan bir seçeneği neden elediğinizi yazınız.", "Öğrenci en ilgili kanıtı seçer ve en az bir çeldiriciyi gerekçeli biçimde eler.", ["Seçilen kanıt seçenekleri", "Elenen çeldirici ve gerekçesi", "Seçim ile soru arasındaki bağ"], inferenceEvidence, ["bullet-list", "evidence-justified"]),
      task("clue-location-replay", "Kanıtın metindeki yerini bulma", "paragraf-ve-satır-numaraları", "Satırları numaralanmış kısa metin; kanıt açık yanıttan farklı cümlede yer alır.", "Metin içinde konum belirleme ve kanıtı alıntılama", "Çıkarımınızı destekleyen satır numarasını yazınız; yalnızca gerekli kısa ifadeyi alıntılayınız.", "Öğrenci kanıtın yerini doğru bulur ve gereksiz uzun alıntı yapmaz.", ["Doğru satır numarası", "Kanıt olan kısa ifade", "Kanıtın çıkarım sorusuyla ilgisi"], inferenceEvidence, ["short-open", "table-entry"]),
      task("clue-conflict-sort", "Birbiriyle çelişen ipuçlarını ayırt etme", "iki-bölümlü-metinden-karışık-kanıt-kartları", "Aynı olayın farklı anlarına ait kartlar; bazı ipuçları ilk izlenimi, bazıları sonraki durumu destekler.", "Kanıtı zaman/bölüm bağlamında konumlandırma", "Kartları metindeki göründükleri sıraya koyunuz; soruda kullanılabilecek kanıtı seçip diğer kartların neden tek başına yeterli olmadığını gösteriniz.", "Öğrenci ipuçlarını bağlamına yerleştirir ve kanıtı zamandan koparmadan seçer.", ["Kart sırası", "Seçilen kanıt", "Kanıtın olayın hangi anına ait olduğu"], inferenceEvidence, ["table-entry", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.8:prior-knowledge-link", outcomeCode: "T.O.5.8", components: ["T.O.5.8/b"],
    measurableBehavior: "Öğrenci, sınırlı bölümdeki ipucuyla konuya ilişkin ön bilgisini ilişkilendirir ve aralarındaki bağı açıklar.",
    assessedScope: "Ön bilgiyi kanıt yerine koymadan ipucuyla ilişkilendirme.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.8/b"],
    tasks: [
      task("prior-clue-two-column", "Ön bilgi ile metin ipucunu ayırma", "kısa-metinden-seçili-kanıt-ve-önbilgi-kartları", "Metinde verilen ipuçları ve konu hakkında öğrenciye sunulan/öğrencinin bildiği bilgiler ayrı sütunlarda.", "Kaynakları ayırt etme ve ilişki kurma", "Tablonun ilk sütununa metindeki ipucunu, ikinciye bu konudaki ön bilginizi yazınız; son sütunda ikisinin nasıl birleştiğini açıklayınız.", "Öğrenci metin kanıtını ön bilgiden ayırır ve aradaki bağı açıklar.", ["Metin kanıtı", "Ön bilgi", "İkisini bağlayan açıklama"], inferenceEvidence, ["table-entry", "long-open"]),
      task("prior-knowledge-card-sort", "İşe yarayan ön bilgiyi seçme", "üç-önbilgi-kartı-ve-kısa-paragraf", "Aynı konuya ilişkin üç ön bilgi kartından biri metin ipucunu anlamlandırmaya yardım eder, diğerleri ilgisizdir.", "İlgili ön bilgiyi seçme ve gerekçelendirme", "Metindeki ipucunu okuyunuz; anlamlandırmaya yardım eden ön bilgi kartını seçip diğer iki kartın neden uygun olmadığını belirtiniz.", "Öğrenci yalnızca metin ipucuyla ilişkili ön bilgiyi kullanır.", ["Seçilen ön bilgi", "Metin ipucuyla ortak yön", "İlgisiz kartların elenme gerekçesi"], inferenceEvidence, ["evidence-justified", "bullet-list"]),
      task("prior-knowledge-bridge", "Eksik bağı tamamlayan açıklama", "ipucu-ve-iki-olası-bağlantı-cümlesi", "Metin ipucu ve ön bilgi verilir; iki bağlantı cümlesinden biri mantıksal bağ kurar, diğeri ilgisiz çağrışım yapar.", "İlişkiyi değerlendirme ve uygun bağı seçme", "İpucu ile ön bilgiyi gerçekten ilişkilendiren cümleyi seçiniz; bağı kendi sözlerinizle yeniden kurunuz.", "Öğrenci çağrışımı kanıtlı ilişkiyle karıştırmaz.", ["Doğru bağlantı cümlesi", "Kendi açıklaması", "İlgisiz çağrışımı reddetme"], inferenceEvidence, ["short-open", "text-rewrite"]),
      task("prior-knowledge-update", "Yeni kanıtla ön bilgiyi güncelleme", "ilk-ipucu-ve-sonradan-eklenen-cümle", "İlk bölüm bir tahmini destekler; sonraki bir cümle ön bilgiyi gözden geçirmeyi gerektirir.", "Yeni kanıtla önceki yorumunu revize etme", "İlk ipucu ve devam cümlesini okuyunuz; hangi ön bilginizin işe yaradığını ve yeni kanıttan sonra yorumunuzda neyi değiştirdiğinizi yazınız.", "Öğrenci önceki bilgisini sabit doğru kabul etmez, yeni kanıtla yorumunu günceller.", ["İlk ilişkilendirme", "Yeni kanıt", "Güncellenmiş açıklama"], inferenceEvidence, ["text-rewrite", "evidence-justified"]),
      task("prior-knowledge-boundary", "Ön bilginin yetmediği noktayı belirleme", "metin-ipucu-ve-bilgi-sınırı-kartı", "Bazı ayrıntılar ön bilgiyle yorumlanabilir, bir ayrıntı ise metinde kanıt olmadan çıkarılamaz.", "Bilgi sınırını fark etme ve kanıtsız iddiadan kaçınma", "Metindeki ipucunun desteklediği sonucu yazınız; hangi ayrıntının yalnız ön bilgiyle kesinleştirilemeyeceğini ayrıca belirtiniz.", "Öğrenci ön bilgiden makul çıkarım yapar ancak kanıtlanmayan ayrıntıyı kesinleştirmez.", ["Desteklenen anlam", "Kesinleştirilemeyen unsur", "Kanıt sınırının açıklaması"], inferenceEvidence, ["evidence-justified", "long-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.8:cause-purpose", outcomeCode: "T.O.5.8", components: ["T.O.5.8/b"],
    measurableBehavior: "Öğrenci, metinde doğrudan söylenmeyen neden veya amacı sınırlı bölümdeki kanıt ve ön bilgisini ilişkilendirerek çıkarır.",
    assessedScope: "Neden ve amaç çıkarımı; sonuç veya duygu çıkarımı bu beceriye karıştırılmaz.",
    legacySkillIds: ["T.O.5.8.local-inference"], priorVarietySkillIds: ["teacher-skill:T.O.5.8/b"],
    tasks: [
      task("cause-sequence-reconstruct", "Neden zincirini yeniden kurma", "üç-olay-kartı-ve-kısa-öykü", "Bir eylem doğrudan anlatılır; nedeni önceki cümledeki küçük bir ipucundan çıkarılır.", "Nedensel sıralama ve eksik nedeni çıkarma", "Kartları olay sırasına koyunuz; kahramanın bu eylemi neden yaptığını metinden bir ipucuyla açıklayınız.", "Öğrenci olay sırasını kurar ve açıkça verilmeyen nedeni kanıta bağlar.", ["Doğru olay sırası", "Çıkarılan neden", "Nedenin metin kanıtıyla ilişkisi"], inferenceEvidence, ["table-entry", "evidence-justified"]),
      task("purpose-tool-match", "Amaç ile eylem aracı eşleştirme", "amaç-kartı-ve-öyküdeki-eylem", "Kahramanın seçtiği araç veya eylem açık; amacı doğrudan söylenmemiştir.", "Eylem/araçtan amaç çıkarma", "Kahramanın seçtiği eylemin hangi amaca hizmet ettiğini çıkarınız; metindeki eylem ayrıntısını kanıt gösteriniz.", "Öğrenci eylem ile olası amaç arasında tutarlı bağ kurar.", ["Amaç çıkarımı", "Eylem kanıtı", "Amaç-araç bağı"], inferenceEvidence, ["short-open", "evidence-justified"]),
      task("cause-counterfactual", "Neden ipucunu değiştirince sonucu sınama", "aynı-olayın-ipucu-değişken-iki-sürümü", "İki kısa sürümde yalnızca neden ipucu değişir; eylem aynı kalır.", "Karşıolgusal karşılaştırma ile neden ipucunun etkisini sınama", "İki sürümde eylemin olası nedenini ayrı ayrı çıkarınız; hangi ipucunun yorumunuzu değiştirdiğini belirtiniz.", "Öğrenci neden çıkarımını sabit cevaptan değil değişen kanıttan üretir.", ["İki neden çıkarımı", "Değişen kanıt", "Yorum farkının gerekçesi"], inferenceEvidence, ["table-entry", "long-open"]),
      task("purpose-interview", "Eylem amacına ilişkin kanıtlı kısa görüşme", "kahraman-alıntısı-ve-soru-kartları", "Kahramanın davranışını gösteren iki kısa alıntı; öğrencinin bir soru seçip cevabı kanıtla kurması gerekir.", "Soruya uygun amaç çıkarımı ve seçili kanıtla yanıt", "Kahramanın neyi başarmaya çalıştığını yanıtlayınız; iki alıntıdan hangisinin amacınızı desteklediğini seçip açıklayınız.", "Öğrenci amaç çıkarır ve ilgili kanıtı seçer.", ["Amaç yanıtı", "Seçilen alıntı", "Alıntının amaca desteği"], inferenceEvidence, ["evidence-justified", "bullet-list"]),
      task("cause-repair", "Nedeni yanlış kuran çıkarımı düzeltme", "öğrenci-çıkarımı-ve-kısa-metin", "Örnek öğrenci yanıtı metindeki sonucu neden sanır veya metin dışı nedeni kesinleştirir.", "Hatalı nedensel bağı teşhis edip kanıta göre düzeltme", "Örnek çıkarımdaki neden-sonuç bağını metinle karşılaştırınız; kanıtın desteklediği nedeni yeniden yazınız.", "Öğrenci metin kanıtını aşan nedensel iddiayı ayıklar ve düzeltir.", ["Hatalı bağın belirlenmesi", "Kanıta dayalı neden", "Düzeltilmiş çıkarım"], inferenceEvidence, ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.8:emotion-trait", outcomeCode: "T.O.5.8", components: ["T.O.5.8/b"],
    measurableBehavior: "Öğrenci, sınırlı bölümdeki söz veya davranış kanıtından anlık duygu ya da belirli karakter özelliği çıkarır.",
    assessedScope: "Anlık duygu ile kalıcı karakter özelliği ayrı işaretlenir; tek olaydan kalıcı kişilik yargısı çıkarılmaz.",
    legacySkillIds: ["T.O.5.8.local-inference"], priorVarietySkillIds: ["teacher-skill:T.O.5.8/b"],
    tasks: [
      task("emotion-action-match", "Davranış ipucundan anlık duygu çıkarma", "kısa-diyalog-ve-duygu-seçenekleri", "Diyalogda duygu adı geçmez; kısa söz ve davranış ipucu verir.", "Davranıştan bağlama uygun duygu çıkarma", "Konuşanın o andaki duygusunu seçiniz; duyguyu düşündüren söz veya davranışı gösteriniz.", "Öğrenci anlık duyguyu çıkarır ve tek bir somut ipucuyla destekler.", ["Duygu seçimi", "Davranış/söz kanıtı", "Kanıt-duygu bağı"], inferenceEvidence, ["short-open", "visual-annotation"]),
      task("emotion-evidence-sort", "Duygu kanıtı ve karşı kanıtı ayırma", "aynı-kişiye-ait-iki-cümle-kartı", "İki cümle farklı duygulara işaret edebilir; soru yalnızca belirli andaki duyguyu sorar.", "Kanıtları zaman ve bağlama göre ayırma", "Sorudaki an için kanıt olan cümleyi seçiniz; diğer cümlenin neden başka bir ana ait olduğunu yazınız.", "Öğrenci farklı zamanlardaki kanıtları aynı duyguya yığmaz.", ["Anlık duyguyu destekleyen cümle", "Diğer cümlenin bağlamı", "Doğru zaman eşlemesi"], inferenceEvidence, ["table-entry", "evidence-justified"]),
      task("trait-vs-state", "Duygu ile karakter özelliğini ayırt etme", "tek-olay-ve-çoklu-olay-kesitleri", "Bir kesit anlık duygu, iki ayrı kesit tekrarlanan davranış gösterir.", "Tekil durumla süreklilik gösteren özelliği ayırma", "Önce kahramanın o andaki duygusunu, sonra farklı kesitlerde tekrar eden davranıştan çıkarılabilecek özelliği yazınız.", "Öğrenci anlık durum ve daha genel özellik için ayrı kanıt gösterir.", ["Anlık duygu", "Genel özellik", "Her biri için ayrı kanıt"], inferenceEvidence, ["table-entry", "long-open"]),
      task("emotion-perspective", "Aynı olaya iki bakış açısından duygu çıkarma", "iki-karakterin-kısa-anlatımı", "Aynı olay iki karakter tarafından farklı ayrıntılarla anlatılır.", "Bakış açısına göre duygu çıkarımını karşılaştırma", "İki karakterin aynı olaya ilişkin duygularını ayrı ayrı çıkarınız; her çıkarımı kendi anlatımındaki ipucuyla destekleyiniz.", "Öğrenci iki bakış açısını karıştırmadan her birine ayrı kanıt bağlar.", ["İki duygu çıkarımı", "Karakter başına kanıt", "Bakış açılarının ayrımı"], inferenceEvidence, ["table-entry", "evidence-justified"]),
      task("trait-claim-audit", "Karakter yargısının kanıt sınırını denetleme", "tek-davranış-ve-üç-karakter-etiketi", "Bir davranıştan aşırı genellenmiş karakter etiketi çıkaran örnek yanıt.", "Genelleme denetimi ve uygun kapsamda çıkarım", "Örnek etiketi metindeki kanıtla karşılaştırınız; tek davranışın desteklediği daha sınırlı çıkarımı yazınız.", "Öğrenci kanıtın desteklemediği kalıcı kişilik yargısını sınırlar.", ["Aşırı genellemenin belirlenmesi", "Sınırlı çıkarım", "Kanıt kapsamının açıklanması"], inferenceEvidence, ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.8:condition-consequence", outcomeCode: "T.O.5.8", components: ["T.O.5.8/b"],
    measurableBehavior: "Öğrenci, metinde açıkça verilmeyen koşul, olası sonuç veya ihtimali sınırlı bölümün ipuçlarından çıkarır.",
    assessedScope: "Koşul/sonuç/ihtimal çıkarımı; kesin bilgi ile olasılık dili ayırt edilir.",
    legacySkillIds: ["T.O.5.8.local-inference"], priorVarietySkillIds: ["teacher-skill:T.O.5.8/b"],
    tasks: [
      task("condition-gap", "Eksik koşulu belirleme", "yarım-bırakılmış-neden-sonuç-cümlesi", "Metinde sonuç anlatılır; sonucun hangi koşulda gerçekleştiği örtük kalır.", "Sonuçtan gerekli koşulu çıkarma", "Metindeki sonucun gerçekleşmesi için gereken koşulu bulunuz; koşulu düşündüren ifadeyi gösteriniz.", "Öğrenci olası koşulu çıkarır ve metin kanıtını belirtir.", ["Koşul çıkarımı", "Koşulu destekleyen ifade", "Koşul ile sonuç bağı"], inferenceEvidence, ["short-open", "evidence-justified"]),
      task("consequence-branch", "Eylemden olası sonuç dalları kurma", "eylem-kartı-ve-iki-devam-seçeneği", "Bir eylem verilir; iki devamdan biri ipucuyla daha tutarlı, diğeri metne aykırıdır.", "Olası sonucu kanıtla değerlendirme", "Eylemden sonra gerçekleşmesi en olası devamı seçiniz; diğer seçeneğin hangi ipucuyla çeliştiğini yazınız.", "Öğrenci olasılığı değerlendirir, seçimini kesin bilgi diye sunmaz.", ["Seçilen olası sonuç", "Metin ipucu", "Çeldiriciyle çelişen kanıt"], inferenceEvidence, ["evidence-justified", "bullet-list"]),
      task("condition-sort", "Koşul ipuçlarını sonuçlarla eşleme", "üç-koşul-ve-üç-sonuç-kartı", "Kısa metindeki durum kartları farklı sonuçlarla ilişkilendirilebilir; bir eşleme metin kanıtına dayanır.", "Koşullu ilişkileri eşleme", "Koşul kartlarını metinde desteklenen sonuçlarla eşleyiniz; her eşleme için kanıt sözcüğünü veya cümlesini belirtiniz.", "Öğrenci koşul ve sonuçları doğru eşler, kanıtsız eşlemeyi dışarıda bırakır.", ["Doğru eşlemeler", "Her eşleme için kanıt", "Desteklenmeyen eşlemenin ayıklanması"], inferenceEvidence, ["table-entry", "visual-annotation"]),
      task("probability-scale", "İhtimali olasılık ölçeğinde gösterme", "metin-ve-dört-basamaklı-olasılık-ölçeği", "Metindeki ipuçları bir olasılığı destekler ancak kesin sonuç vermez.", "Olasılık derecesi belirleme ve belirsizlik gösterme", "Metindeki sonucun ne ölçüde olası olduğunu ölçek üzerinde işaretleyiniz; kesinlik derecenizi belirleyen kanıtı yazınız.", "Öğrenci kesinlik/olasılık dilini kanıt gücüne göre ayarlar.", ["Ölçekteki konum", "Kanıt", "Kesin olmayan noktaların belirtilmesi"], inferenceEvidence, ["visual-annotation", "evidence-justified"]),
      task("consequence-revise", "Yeni koşul gelince sonuç çıkarımını güncelleme", "ilk-sonuç-ve-sonradan-eklenen-koşul", "İlk metin bir sonuç olasılığı verir; eklenen koşul sonucu değiştirir.", "Yeni kanıtla çıkarımı güncelleme", "İlk ve ek bilgiyi birlikte değerlendirin; olası sonucu yeniden belirleyip hangi koşulun kararınızı değiştirdiğini açıklayın.", "Öğrenci yeni koşulu hesaba katar ve önceki çıkarımını gerektiğinde değiştirir.", ["İlk çıkarım", "Ek koşul", "Güncellenen sonuç ve gerekçe"], inferenceEvidence, ["text-rewrite", "long-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:theme-lexicon", outcomeCode: "T.O.5.20", components: ["T.O.5.20/a"],
    measurableBehavior: "Öğrenci, okuduğu metnin temasını yansıtan söz varlığı unsurlarını metin kanıtına dayanarak seçer.",
    assessedScope: "Temayla ilgili sözcüğü metin içinde bulma; dil yapısı adlarını veya DYS maddelerini bağımsız hedef yapmama.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.20/a"],
    tasks: [
      task("theme-word-evidence", "Tema sözcüklerini kanıtla seçme", "kısa-bilgilendirici-metin", "Temayı yansıtan ve yalnızca bir kez geçen sözcüklerin yanında ilgisiz ayrıntı sözcükleri de bulunan metin.", "İçerik temsil gücüne göre sözcük seçme", "Metnin temasını en iyi yansıtan üç sözcüğü seçiniz; her sözcük için metindeki dayanak cümleyi işaretleyiniz.", "Öğrenci tema sözcüklerini sıklığa göre değil içeriği yansıtmasına göre seçer.", vocabularyEvidence, ["bullet-list", "visual-annotation"]),
      task("theme-word-ranking", "Sözcükleri temayı yansıtma gücüne göre sıralama", "beş-sözcük-kartı-ve-tema-başlığı", "Beş sözcük aynı metinden; bazıları ana temayı, bazıları tekil ayrıntıyı yansıtır.", "Temsil gücü bakımından derecelendirme", "Sözcük kartlarını temayı yansıtma gücüne göre sıralayınız; ilk iki seçiminizi metindeki farklı bölümlerle destekleyiniz.", "Öğrenci sözcükleri tematik önem bakımından karşılaştırır.", vocabularyEvidence, ["table-entry", "evidence-justified"]),
      task("theme-word-exclude", "Tema dışı sözcüğü ayıklama", "tema-listesi-ve-dört-aday", "Adaylardan biri metinde geçmesine rağmen yalnızca yan ayrıntıyı adlandırır.", "Tema uygunluğu denetimi ve karşı örnek eleme", "Tema için uygun olmayan adayı bulunuz; metinde geçmesine rağmen neden temayı temsil etmediğini açıklayınız.", "Öğrenci metinde bulunmayı temayı yansıtmayla karıştırmaz.", vocabularyEvidence, ["short-open", "evidence-justified"]),
      task("theme-word-map", "Tema çevresinde söz varlığı haritası", "tema-merkezi-boş-kavram-haritası", "Metinden alınmış sözcükler ve haritada tema/alt konu düğümleri.", "Söz varlığını tema-alt konu ilişkisine göre düzenleme", "Metindeki söz varlığı kartlarını tema haritasındaki uygun düğümlere yerleştiriniz; iki bağlantıyı metin kanıtıyla açıklayınız.", "Öğrenci sözcükleri temayla ve alt konularla ilişkisine göre gruplar.", vocabularyEvidence, ["visual-annotation", "table-entry"]),
      task("theme-headline-choice", "Tema sözcükleriyle başlık kurma", "metin-ve-üç-başlık-adayı", "Üç başlıktan biri metindeki temel söz varlığını ve temayı en iyi yansıtır.", "Söz varlığından tema özeti çıkarma", "Metni en iyi yansıtan başlığı seçiniz; seçiminizde belirleyici olan iki söz varlığı unsurunu yazınız.", "Öğrenci seçtiği başlığı tematik sözcük kanıtıyla açıklar.", vocabularyEvidence, ["short-open", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:synonym-near", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, metindeki sözcüklerin eş veya yakın anlamlılığını bağlamdaki kullanımına göre belirler.",
    assessedScope: "Eş/yakın anlam; bağlamda birbirinin yerine kullanıldığında anlamın korunup korunmadığı.",
    legacySkillIds: ["T.O.5.20.synonym-antonym"], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("synonym-context-pair", "Bağlamda eş/yakın anlam eşleştirme", "iki-cümle-ve-sözcük-çifti", "Aday sözcük çifti yalnız belirli cümlede yakın anlam taşır.", "Bağlam içi anlam karşılaştırma", "Altı çizili sözcüğün yerine aday sözcüğü koyunuz; cümlenin anlamını koruyup korumadığını kanıtla belirtiniz.", "Öğrenci yakın anlamı bağlam içinde sınar.", vocabularyEvidence, ["Hedef sözcüğün bağlam anlamı doğru eşleştirilir", "İkame cümlenin anlamını korur", "Gerekçe metin ipucuna dayanır"], ["text-rewrite", "evidence-justified"]),
      task("synonym-continuum", "Yakın anlam derecelendirmesi", "duygu-cümlesi-ve-anlam-tonu-kartları", "Aynı duygu alanında farklı yoğunluk/ton taşıyan sözcükler.", "Anlam yakınlığını derece ve ton bakımından ayırt etme", "Sözcükleri cümledeki anlama en yakın olandan daha uzak olana sıralayınız; en uygun seçimi açıklayınız.", "Öğrenci yakın anlamlıları tam eşanlamlı saymadan bağlama göre dereceler.", vocabularyEvidence, ["table-entry", "evidence-justified"]),
      task("synonym-replacement", "Anlamı koruyan sözcük değiştirme", "kısa-paragraf-ve-iki-sözcük-havuzu", "Paragrafta değiştirilebilir bir sözcük ve anlamı bozacak çeldiriciler.", "Sözlüksel ikameyi bağlamda doğrulama", "Paragraftaki seçili sözcüğü anlamı koruyan yakın anlamlısıyla değiştiriniz; değişen tonu veya anlamı ayrıca not ediniz.", "Öğrenci uygun ikame yapar ve anlam/ton farkını fark eder.", vocabularyEvidence, ["text-rewrite", "short-open"]),
      task("synonym-evidence-sort", "Yakın anlam ilişkisini metin kanıtıyla sınıflama", "sözcük-çiftleri-ve-cümle-bağlamları", "Üç çiftin birinde yakın anlam, diğerlerinde yalnız konu ilişkisi veya zıtlık bulunur.", "İlişki türünü kanıtla sınıflama", "Sözcük çiftlerini yakın anlam / başka ilişki olarak sınıflayınız; her yakın anlam kararını cümle bağlamından kanıtlayınız.", "Öğrenci aynı konuda olmayı yakın anlamlılıkla karıştırmaz.", vocabularyEvidence, ["table-entry", "bullet-list"]),
      task("synonym-editor-choice", "Metin düzenlemede sözcük seçimi", "iki-düzenleme-sürümü", "İki düzenleme aynı sözcüğü değiştirir; biri anlamı korur, diğeri bağlamı bozar.", "Düzenleme sürümlerini anlam tutarlılığına göre değerlendirme", "İki sürümü karşılaştırınız; bağlamın anlamını koruyanı seçip diğer sürümde oluşan anlam kaymasını belirtiniz.", "Öğrenci ikameyi cümle ve paragraf anlamı üzerinden değerlendirir.", vocabularyEvidence, ["evidence-justified", "text-rewrite"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:antonym", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, metindeki sözcüklerin zıt anlam ilişkisini kullanım bağlamına göre belirler.",
    assessedScope: "Zıtlık ilişkisi; yalnızca sözlük listesi değil, cümle/metin bağlamı.",
    legacySkillIds: ["T.O.5.20.synonym-antonym"], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("antonym-context-select", "Bağlama uygun zıt anlamı seçme", "cümle-ve-dört-aday-sözcük", "Bir sözcüğün olası karşıtlarından yalnız biri cümledeki anlamıyla zıttır.", "Bağlam anlamını çözümleyip karşıt seçme", "Altı çizili sözcüğün cümledeki anlamına karşıt olan seçeneği işaretleyiniz; anlamı belirleyen ipucunu yazınız.", "Öğrenci çok anlamlı sözcüğün bağlamdaki anlamına göre zıtlık kurar.", vocabularyEvidence, ["short-open", "evidence-justified"]),
      task("antonym-pair-audit", "Sözcük çiftinde zıtlık sınama", "karışık-sözcük-çiftleri-ve-cümle", "Çiftler arasında eş, yakın, zıt ve yalnızca aynı temada olan sözcükler vardır.", "İlişkiyi sınıflayıp zıtlık ölçütünü uygulama", "Çiftleri ilişki türüne göre tabloya ayırınız; zıt anlamlı çifti cümlede karşıtlığı koruyacak biçimde kullanınız.", "Öğrenci her farklı sözcük çiftini zıtlık saymaz.", vocabularyEvidence, ["table-entry", "text-completion"]),
      task("antonym-sentence-revision", "Zıt anlamlı kullanımla anlam yönünü değiştirme", "aynı-cümlenin-anlam-yönü-değişen-iki-sürümü", "Bir sözcük karşıtıyla değiştirilince cümlenin değerlendirme yönü değişir.", "Sözcük değişiminin anlam etkisini açıklama", "Sözcüğü bağlama uygun zıt anlamlısıyla değiştiriniz; cümlenin anlam yönünde ne değiştiğini yazınız.", "Öğrenci zıtlığın cümle anlamına etkisini gösterir.", vocabularyEvidence, ["text-rewrite", "short-open"]),
      task("antonym-scale", "Karşıt uçları görsel eksende gösterme", "iki-uçlu-anlam-ekseni-ve-metinden-sözcükler", "Metindeki sözcükler bir özellik ekseninin farklı uçlarını veya ara noktalarını temsil eder.", "Anlam boyutunda karşıtlık ve ara dereceyi konumlandırma", "Sözcükleri eksene yerleştiriniz; karşıt uçları seçip metindeki kullanım kanıtını ekleyiniz.", "Öğrenci karşıtlığı ve derece farkını ayrı gösterir.", vocabularyEvidence, ["visual-annotation", "table-entry"]),
      task("antonym-dialogue-meaning", "Diyalogda karşıt sözcüğün anlamı değiştirmesi", "iki-karakterli-kısa-diyalog", "Bir karakterin sözcüğü karşıtıyla değiştirmesi konuşmanın sonucunu değiştirir.", "Söz varlığı değişiminin bağlamsal sonucunu çıkarma", "Diyalogdaki sözcüğü zıt anlamlısıyla değiştiriniz; karakterlerin anlaşmazlığının nasıl değiştiğini açıklayınız.", "Öğrenci zıt anlam ilişkisini metin içi sonuca bağlar.", vocabularyEvidence, ["text-rewrite", "long-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:homonym", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, eş sesli sözcüğün farklı cümlelerdeki anlamını bağlam ipuçlarıyla ayırt eder.",
    assessedScope: "Aynı ses/yazılışın farklı anlamları; cümle bağlamına dayalı ayırt etme.",
    legacySkillIds: ["T.O.5.20.homonym"], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("homonym-context-sort", "Eş sesli kullanımları bağlama göre ayırma", "üç-cümle-ve-anlam-kartları", "Aynı sözcük üç cümlede kullanılır, her cümlede farklı anlam gösterebilir.", "Bağlam ipucuyla anlam sınıflama", "Aynı sözcüğün geçtiği cümleleri anlam kartlarıyla eşleyiniz; her eşlemede belirleyici cümle ipucunu işaretleyiniz.", "Öğrenci anlamı cümle bağlamından belirler.", vocabularyEvidence, ["table-entry", "visual-annotation"]),
      task("homonym-ambiguous-sentence", "Belirsiz cümleyi ek ipucuyla çözme", "tek-cümle-ve-iki-görsel", "İlk cümle iki anlamı da destekler; ek görsel veya sonraki cümle anlamı belirginleştirir.", "Belirsizliği fark edip yeni bağlamla çözme", "İlk cümlede hangi iki anlamın mümkün olduğunu yazınız; ek ipucundan sonra uygun anlamı seçip dayanağını gösteriniz.", "Öğrenci erken karar vermeden iki olasılığı ayırır ve ek bağlamla seçim yapar.", vocabularyEvidence, ["short-open", "evidence-justified"]),
      task("homonym-two-mini-scenes", "İki anlam için ayrı mikro bağlam üretme", "eş-sesli-sözcük-ve-iki-sahne-kartı", "Bir eş sesli sözcük; iki farklı anlamı görünür kılacak iki sahne.", "Anlam ayrımını karşıt bağlamlarda gösterme", "Sözcüğü iki sahne kartındaki anlamına uygun birer cümlede kullanınız; anlamı belirleyen ipucunu altını çizerek gösteriniz.", "Öğrenci aynı sözcüğü iki anlamda doğru kullanır.", vocabularyEvidence, ["text-completion", "visual-annotation"]),
      task("homonym-misread-repair", "Yanlış anlam seçimini düzeltme", "hatalı-anlamlandırma-ve-kaynak-cümle", "Örnek öğrenci sözcüğün anlamını bağlam dışı seçmiştir.", "Yanlış anlamı teşhis edip bağlam kanıtıyla düzeltme", "Örnek açıklamadaki yanlış anlamı bulunuz; cümledeki bağlam ipucuna göre doğru anlamı yazınız.", "Öğrenci sözlükteki olası anlamlardan bağlama uyanı seçer.", vocabularyEvidence, ["text-rewrite", "evidence-justified"]),
      task("homonym-story-branch", "Eş sesli sözcük seçiminin olay anlamını değiştirmesi", "kısa-öykü-ve-iki-devam", "Bir eş sesli sözcük iki olası devamla farklı olay anlamı kurar.", "Anlam seçiminin metin devamına etkisini karşılaştırma", "İki devamı okuyunuz; her devamın sözcüğe hangi anlamı verdiğini açıklayıp öykü bağlamına uygun olanı seçiniz.", "Öğrenci iki anlamı ayırır ve bağlam tutarlılığına göre seçim yapar.", vocabularyEvidence, ["table-entry", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:literal-metaphorical-term", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, gerçek, mecaz veya terim anlamlı söz varlığı unsurunu metindeki bağlama göre ayırt eder.",
    assessedScope: "Programın 5. sınıf metin bağlamları içindeki anlam ayrımı; dil bilgisi tanımı ezberletme değil.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("meaning-use-highlight", "Sözcüğün gerçek/mecaz kullanımını kanıtla ayırma", "aynı-sözcüğün-iki-kullanımı", "Aynı sözcük bir cümlede gerçek, diğerinde mecaz bağlamda kullanılır.", "Kullanım bağlamından anlam türü çıkarma", "Sözcüğün her cümlede ne anlattığını yazınız; mecaz kullanımı gösteren bağlam ipucunu işaretleyiniz.", "Öğrenci etiketi bağlam kanıtına dayandırır.", vocabularyEvidence, ["table-entry", "visual-annotation"]),
      task("term-context-purpose", "Terim anlamı konu bağlamında bulma", "kısa-tematik-bilgi-metni", "Bir sözcük gündelik anlamıyla ve konuya özgü anlamıyla karıştırılabilir.", "Konu bağlamı ile sözcük anlamını eşleme", "Metindeki hedef sözcüğün hangi konu bilgisini adlandırdığını açıklayınız; gündelik anlamından hangi yönüyle ayrıldığını yazınız.", "Öğrenci terim kullanımını metnin konusu ve cümle bağlamıyla açıklar.", vocabularyEvidence, ["short-open", "long-open"]),
      task("literal-metaphor-image", "Görsel ve cümle arasında anlam eşleştirme", "iki-cümle-ve-anlamı-destekleyen-görsel", "Görsellerden biri gerçek kullanımı, biri mecaz anlatımı destekler.", "Sözcük ve görsel ipucunu çapraz doğrulama", "Her cümleyi anlamını destekleyen görselle eşleyiniz; mecaz kullanımdaki görsel ipucunu açıklayınız.", "Öğrenci sözcüğü yalnızca görsele bakarak değil cümleyle birlikte yorumlar.", vocabularyEvidence, ["visual-annotation", "evidence-justified"]),
      task("meaning-shift-rewrite", "Anlam türü değişince cümleyi yeniden kurma", "gerçek-kullanımdan-mecaz-kullanıma-geçiş-kartı", "Bir cümledeki sözcük mecaz anlam taşıyacak biçimde bağlam içinde değiştirilir.", "Bağlamı ve sözcük anlamını birlikte dönüştürme", "Verilen gerçek anlamlı kullanımı, hedef sözcüğün mecaz anlamı anlaşılacak yeni bir cümlede yeniden yazınız.", "Öğrenci mecaz anlamı yeni bağlamla görünür kılar.", vocabularyEvidence, ["text-rewrite", "paragraph"]),
      task("meaning-type-sort", "Karışık kullanım örneklerini sınıflama", "beş-kısa-cümle-ve-başlıksız-kategoriler", "Cümleler gerçek, mecaz veya konuya özgü terim kullanımı içerir; kategoriler örneklerle doldurulur.", "Bağlam kanıtına göre sınıflama", "Cümleleri kullanım anlamına göre gruplandırınız; her gruptan bir örneğin kararını bağlam ipucuyla açıklayınız.", "Öğrenci her cümleyi bağlamından hareketle sınıflar.", vocabularyEvidence, ["table-entry", "bullet-list"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:associations", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, metindeki sözcüğün çağrıştırdığı başka sözcük veya kavramları metin bağlamına göre belirler.",
    assessedScope: "Çağrışım, metinle ilişki üzerinden gerekçelendirilir; serbest kelime üretimi tek başına puanlanmaz.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("association-web-from-text", "Metindeki sözcükten çağrışım ağı kurma", "hedef-sözcük-ve-boş-kavram-ağı", "Metindeki hedef sözcüğe bağlı, metin tarafından desteklenen ve desteklenmeyen adaylar.", "Çağrışım üretme ve kaynak metinle doğrulama", "Hedef sözcüğün çağrıştırdığı sözcükleri ağa ekleyiniz; her bağlantıyı metindeki bir ayrıntıyla doğrulayınız.", "Öğrenci çağrışımı kişisel serbest ilişki değil metin bağlantısı olarak kurar.", vocabularyEvidence, ["visual-annotation", "evidence-justified"]),
      task("association-card-filter", "İlgili çağrışımı ilgisiz çağrışımdan ayırma", "metin-ve-altı-çağrışım-kartı", "Kartların bir bölümü tema/metinle ilişkili, bir bölümü yalnızca yüzeysel benzerlik taşır.", "İlişkili çağrışımı kanıtla filtreleme", "Metnin desteklediği çağrışım kartlarını seçiniz; bir ilgisiz kartın neden metinle bağ kurmadığını açıklayınız.", "Öğrenci desteklenebilir çağrışımları seçer ve keyfî eşleşmeyi ayıklar.", vocabularyEvidence, ["bullet-list", "evidence-justified"]),
      task("association-theme-bridge", "Çağrışımın metin temasına katkısını açıklama", "metin-parçası-ve-seçili-çağrışım", "Bir çağrışım temayı derinleştirir; bir diğeri metinle zayıf ilişkilidir.", "Çağrışım ile tema arasında semantik bağ açıklama", "Seçilen sözcüğün hangi temayı veya düşünceyi çağrıştırdığını metinden kanıtla açıklayınız.", "Öğrenci çağrışımın tema katkısını metin kanıtına bağlar.", vocabularyEvidence, ["short-open", "long-open"]),
      task("association-image-bridge", "Sözcük çağrışımını görsel göstergelerle eşleme", "metin-sözcüğü-ve-üç-görsel", "Görseller farklı çağrışımları temsil eder; metin yalnızca birini destekler.", "Sözcük, metin ve görsel arasında anlam eşleme", "Sözcüğün metindeki kullanımına en uygun çağrışım görselini seçiniz; diğer görsellerin hangi açıdan ayrıldığını belirtiniz.", "Öğrenci görsel seçimini sözcüğün cümle içindeki kullanımına dayandırır.", vocabularyEvidence, ["visual-annotation", "table-entry"]),
      task("association-rewrite", "Çağrışımı metin cümlesinde kullanma", "bağlam-cümlesi-ve-çağrışım-sözcükleri", "Bir çağrışım sözcüğü cümleye eklenebilir; ekleme ana anlamı desteklemeli.", "Çağrışım sözcüğünü bağlama yerleştirme", "Metindeki cümleye seçtiğiniz çağrışım sözcüğünü anlamı destekleyecek biçimde ekleyiniz; eklemenin anlam katkısını açıklayınız.", "Öğrenci çağrışım sözcüğünü metnin bağlamına uygun kullanır.", vocabularyEvidence, ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:idiom-proverb", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, deyim, atasözü veya kalıp sözün metin bağlamındaki anlamını ve metindeki durumla ilişkisini açıklar.",
    assessedScope: "İfade anlamı bağlam içinde ele alınır; kalıp söz ezberi tek başına hedef değildir.",
    legacySkillIds: ["T.O.5.20.idiom"], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("idiom-context-scene", "Deyimi olay sahnesiyle ilişkilendirme", "kısa-öykü-ve-altı-deyim-seçeneği", "Bir olay/durum deyimin anlamını destekler; benzer görünen seçenekler bağlama uymaz.", "Durumdan deyim anlamı çıkarma", "Olayı en iyi anlatan deyimi seçiniz; deyimin hangi davranış veya durumla eşleştiğini metinden açıklayınız.", "Öğrenci deyimi bağlamdaki olayla eşler.", vocabularyEvidence, ["evidence-justified", "short-open"]),
      task("proverb-situation-match", "Atasözünü durum kartıyla eşleştirme", "üç-günlük-yaşam-durumu-ve-atasözü", "Atasözü bir durumla ilişkilidir; diğer durumlar yalnızca konu olarak benzerdir.", "Genel öğüdü duruma aktarma", "Atasözünün anlamına uyan durumu seçiniz; durumdaki hangi ayrıntının atasözünü desteklediğini yazınız.", "Öğrenci atasözünün anlamını somut durumla ilişkilendirir.", vocabularyEvidence, ["table-entry", "evidence-justified"]),
      task("idiom-literal-vs-context", "Gerçek anlamla deyim anlamını ayırma", "deyimin-geçtiği-cümle-ve-resim-seçenekleri", "Deyimin kelime kelime gerçek anlamı ile cümledeki bağlamsal anlamı ayrılır.", "İfade bütününün anlamını çözümleme", "Deyimi cümledeki bağlama göre açıklayınız; kelimelerin tek tek anlamının neden yeterli olmadığını gösteriniz.", "Öğrenci deyimi sözcüklerin gerçek anlamlarının toplamına indirgemez.", vocabularyEvidence, ["long-open", "visual-annotation"]),
      task("idiom-dialogue-repair", "Deyimi uygun olmayan bağlamdan uygun bağlama taşıma", "uygunsuz-kullanılmış-diyalog-ve-yeni-durum", "Örnek diyalogda deyim anlam bakımından yanlış kullanılmıştır; yeni durum aynı deyime uygundur.", "Bağlam uygunluğunu denetleme ve yeniden bağlama yerleştirme", "Deyimin diyalogdaki kullanımını düzeltiniz; yeni cümlede deyimi uygun olayla ilişkilendiriniz.", "Öğrenci uygun olmayan kullanımın nedenini belirler ve deyimi doğru bağlamda kullanır.", vocabularyEvidence, ["text-rewrite", "text-completion"]),
      task("fixed-expression-intent", "Kalıp sözün iletişim amacını belirleme", "kısa-diyalog-ve-iletişim-durumu-kartları", "Bir kalıp söz teşekkür, dilek, selam veya başka bir sosyal işlev taşır.", "Kalıp sözün bağlamdaki işlevini ayırt etme", "Kalıp sözün konuşmada hangi amaca hizmet ettiğini seçiniz; konuşma durumundan kanıt gösteriniz.", "Öğrenci kalıp sözün bağlamsal işlevini kullanım durumuyla eşler.", vocabularyEvidence, ["short-open", "table-entry"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:reduplication", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, metindeki ikilemenin bağlamda kattığı anlamı belirler.",
    assessedScope: "İkilemenin metne kattığı anlam; biçim etiketini ezberleme değil.",
    legacySkillIds: ["T.O.5.20.word-groups"], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("reduplication-effect-compare", "İkilemeli ve ikilemesiz cümle etkisini karşılaştırma", "aynı-cümlenin-iki-sürümü", "Sürümlerden birinde ikileme vardır; olay/nesne aynıdır.", "Söz varlığı unsurunun anlam yoğunluğu katkısını karşılaştırma", "İki cümlede anlatılan ortak bilgiyi bulunuz; ikilemenin hangi anlamı belirginleştirdiğini karşılaştırınız.", "Öğrenci ikilemenin kattığı anlamı metin farkına dayandırır.", vocabularyEvidence, ["table-entry", "short-open"]),
      task("reduplication-context-sort", "İkilemenin bağlamsal işlevini seçme", "üç-ikileme-ve-bağlam-cümleleri", "İkilemeler farklı bağlamlarda süreklilik, dağılım, yaklaşık miktar veya pekiştirme işlevi taşır.", "Bağlama göre anlam işlevi ayırt etme", "İkilemenin cümlede ne kattığını seçeneklerden belirleyiniz; kararınızı cümledeki ipucuyla eşleyiniz.", "Öğrenci ikilemenin katkısını ilgili bağlamda tanımlar.", vocabularyEvidence, ["table-entry", "bullet-list"]),
      task("reduplication-choose", "Anlamı güçlendiren ikileme seçme", "cümle-boşluğu-ve-üç-ikileme", "Boşluğa gelebilecek ifadelerden biri hedeflenen anlamı doğru güçlendirir.", "Anlam hedefi ile söz varlığı seçimini eşleme", "Cümlede anlatılmak istenen durumu en iyi destekleyen ikilemeyi seçip cümleyi tamamlayınız.", "Öğrenci ikilemeyi yalnızca biçime göre değil anlam katkısına göre seçer.", vocabularyEvidence, ["text-completion", "short-open"]),
      task("reduplication-edit", "İkileme kullanımındaki anlam uyumsuzluğunu düzeltme", "anlamca-uyumsuz-ikileme-kullanılmış-cümle", "Cümledeki ikileme anlatılan durumla uyuşmaz veya gereksizdir.", "Söz varlığı kullanımını bağlam tutarlılığına göre düzenleme", "İkilemenin cümleyle uyuşmayan yönünü gösteriniz; anlamı koruyacak şekilde cümleyi düzenleyiniz.", "Öğrenci ikilemenin uygunluğunu ve değişikliğin gerekçesini açıklar.", vocabularyEvidence, ["text-rewrite", "evidence-justified"]),
      task("reduplication-mini-context", "İkilemeyi yeni cümlede işlevsel kullanma", "durum-kartı-ve-hedef-anlam", "Bir durum ikilemeyle anlatımın belirginleştirilmesine uygundur.", "Söz varlığı unsurunu yeni bağlama aktarma", "Durum kartına uygun bir cümle yazınız; seçtiğiniz ikilemenin anlatıma ne kattığını belirtiniz.", "Öğrenci ikilemeyi yeni cümlede anlamı destekleyecek biçimde kullanır.", vocabularyEvidence, ["text-completion", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.20:intensification", outcomeCode: "T.O.5.20", components: ["T.O.5.20/b"],
    measurableBehavior: "Öğrenci, pekiştirmeli söz varlığı unsurunun metindeki niteliği veya yoğunluğu nasıl belirginleştirdiğini açıklar.",
    assessedScope: "Pekiştirmenin bağlamsal anlam katkısı; biçim kuralı bağımsız ölçme hedefi değildir.",
    legacySkillIds: ["T.O.5.20.word-groups"], priorVarietySkillIds: ["teacher-skill:T.O.5.20/b"],
    tasks: [
      task("intensifier-degree-scale", "Pekiştirme derecesini ölçeğe yerleştirme", "metin-sözcüğü-ve-nitelik-ölçeği", "Metinde pekiştirmeli sıfatın yoğunluğu, çevresindeki bağlamla yorumlanabilir.", "Anlam yoğunluğunu dereceleme", "Pekiştirmeli sözcüğün anlattığı niteliği ölçekte işaretleyiniz; metindeki hangi ipucunun bu dereceyi desteklediğini yazınız.", "Öğrenci pekiştirme unsurunun yoğunluk katkısını metin kanıtıyla gösterir.", vocabularyEvidence, ["visual-annotation", "short-open"]),
      task("intensifier-paraphrase", "Pekiştirmeyi anlamı koruyarak açıklama", "pekiştirmeli-cümle-ve-yeniden-ifade-alanı", "Cümledeki pekiştirmeli sözcük başka ifadeyle açıklanabilir.", "Söz varlığı katkısını kendi ifadesiyle yeniden kurma", "Cümledeki pekiştirmeli sözcüğün anlatıma kattığı anlamı, sözcüğü tekrar etmeden kendi cümlenizle açıklayınız.", "Öğrenci sözcüğün anlam yoğunluğunu eşdeğer açıklamayla verir.", vocabularyEvidence, ["text-rewrite", "long-open"]),
      task("intensifier-context-contrast", "Pekiştirme kullanımını bağlamla karşılaştırma", "iki-benzer-cümle-ve-iki-bağlam", "Bir cümlede pekiştirme bağlama uygundur; diğerinde gereğinden fazla veya anlamca uyumsuzdur.", "Anlam ve kullanım uygunluğunu karşılaştırma", "İki kullanımı karşılaştırınız; pekiştirme unsurunun hangi cümlede bağlama hizmet ettiğini kanıtla seçiniz.", "Öğrenci pekiştirmeyi her durumda uygun kabul etmez.", vocabularyEvidence, ["evidence-justified", "table-entry"]),
      task("intensifier-select-for-description", "Betimleyici bağlam için pekiştirme seçme", "betimlenen-nesne-ve-aday-sözcükler", "Nesnenin niteliği metin ipuçlarıyla verilir; adaylardan biri bağlama uygundur.", "Betimleme kanıtına göre söz varlığı seçme", "Betimlemedeki ipuçlarına uygun pekiştirmeli sözcüğü seçiniz; diğer seçeneğin nesnenin niteliğine neden uymadığını belirtiniz.", "Öğrenci sözcük yoğunluğunu nesne ve bağlamla tutarlı seçer.", vocabularyEvidence, ["short-open", "evidence-justified"]),
      task("intensifier-revision", "Pekiştirme katkısını hedef kitleye göre düzenleme", "aynı-betimlemenin-iki-hedef-kitle-kartı", "Aynı özellik farklı amaç/hedef kitle için farklı yoğunlukta ifade edilebilir.", "İçerik yoğunluğunu hedef kitleye uyarlama", "Betimlemeyi seçilen hedef kitle için yeniden yazınız; pekiştirmeyi koruma veya değiştirme kararınızı anlam katkısıyla açıklayınız.", "Öğrenci pekiştirmeli ifadeyi amaç ve hedef kitleye göre işlevsel kullanır.", writingEvidence, ["text-rewrite", "paragraph"]),
    ],
  },
  {
    id: "pilot:T.Y.5.13:selection", outcomeCode: "T.Y.5.13", components: ["T.Y.5.13/a"],
    measurableBehavior: "Öğrenci, yazısının konusu, amacı ve hedef kitlesine göre kullanacağı söz varlığı unsurlarını seçer.",
    assessedScope: "Söz varlığı seçimi yazma öncesi/üretim içinde görülür; yalnız sözcük anlamını açıklamak yeterli değildir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.Y.5.13/a"],
    tasks: [
      task("writing-word-bank-select", "Taslak öncesi söz varlığı havuzu seçme", "konu-amacı-hedef-kitle-kartı-ve-kelime-havuzu", "Havuzda temaya uygun ve ilgisiz söz varlığı unsurları karışık verilir.", "Amaç/hedef kitleye göre söz varlığı seçimi", "Konu ve hedef kitle kartına göre yazınızda kullanacağınız sözcük/ifade kartlarını seçiniz; seçimlerinizi iki grupta gerekçelendirin.", "Öğrenci yazı amacına hizmet edecek söz varlığı planı oluşturur.", writingEvidence, ["table-entry", "bullet-list"]),
      task("audience-vocabulary-plan", "Aynı konuya iki hedef kitle için söz varlığı planı", "iki-hedef-kitle-ve-ortak-konu-kartı", "Aynı konu küçük yaştaki okura ve bilgi arayan akrana anlatılacaktır.", "Hedef kitleler arasında söz varlığı seçimini uyarlama", "İki hedef kitle için farklı söz varlığı seçimleri yapınız; her seçimden en az birini yazı taslağınızda kullanınız.", "Öğrenci söz varlığı seçimini hedef kitleye uyarlar ve taslakta uygular.", writingEvidence, ["table-entry", "paragraph"]),
      task("purpose-word-filter", "Yazma amacı için uygun sözcükleri ayıklama", "yazma-amacı-ve-karışık-söz-varlığı-listesi", "Liste eş, yakın, terim, mecaz, kalıp söz ve konu dışı unsurlar içerir.", "Amaçla ilgililik ve kullanım amacını tartma", "Verilen yazma amacı için kullanılabilecek unsurları seçiniz; seçtiğiniz üç unsuru hangi bölümde kullanacağınızı taslak planında gösteriniz.", "Öğrenci sözcükleri açıklamakla kalmaz, yazıda nerede ve niçin kullanacağını planlar.", writingEvidence, ["table-entry", "bullet-list"]),
      task("draft-outline-vocabulary", "Paragraf planındaki bölümlere söz varlığı dağıtma", "paragraf-iskeleti-ve-söz-varlığı-kartları", "Giriş, açıklama ve sonuç bölümlerinin işlevleri farklıdır.", "Söz varlığını metin yapısı ve amaca göre dağıtma", "Kartları paragraf iskeletindeki uygun bölümlere yerleştiriniz; seçtiğiniz ifadeleri kullanarak kısa taslak cümleleri yazınız.", "Öğrenci söz varlığını yazının işlevsel bölümlerine göre seçer.", writingEvidence, ["table-entry", "text-completion"]),
      task("word-choice-revision-plan", "Gözden geçirme öncesi sözcük seçimi kararı", "ilk-taslak-ve-seçenekli-söz-varlığı", "Taslakta genel/tekrarlı sözcükler vardır; bağlama uyan daha belirgin seçenekler sunulur.", "Taslak ihtiyacını saptayıp hedefli sözcük seçme", "Taslağınızda güçlendirmek istediğiniz iki yeri seçiniz; her yer için kullanmayı düşündüğünüz söz varlığı unsurunu ve seçme nedenini yazıp taslakta deneyiniz.", "Öğrenci belirlediği yazma ihtiyacına göre söz varlığı seçip taslağa uygular.", writingEvidence, ["text-rewrite", "process-log"]),
    ],
  },
  {
    id: "pilot:T.Y.5.13:semantic-use", outcomeCode: "T.Y.5.13", components: ["T.Y.5.13/b"],
    measurableBehavior: "Öğrenci, eş/yakın/zıt veya gerçek/mecaz/terim anlam ilişkili söz varlığı unsurunu kendi metninde anlamı ve bağlamı koruyarak kullanır.",
    assessedScope: "İlişkinin yazılı üründe doğru ve işlevsel kullanımı; tanım ezberi değildir.",
    legacySkillIds: ["T.Y.5.13.vocabulary-write"], priorVarietySkillIds: ["teacher-skill:T.Y.5.13/b"],
    tasks: [
      task("semantic-pair-paragraph", "Anlam ilişkili iki sözcüğü paragrafta işlevsel kullanma", "iki-sözcük-kartı-ve-kısa-yazma-amacı", "Bir çift eş/yakın/zıt anlam ilişkili sözcük ve açık konu/amaç.", "Anlam ilişkisini üretimde görünür kılma", "İki sözcüğü de anlam ilişkisi anlaşılacak biçimde kısa paragrafınızda kullanınız; bağlam ilişkiyi nasıl gösteriyor belirtiniz.", "Öğrenci iki sözcüğü yalnızca listelemez, metin bağlamında işlevsel kullanır.", writingEvidence, ["paragraph", "evidence-justified"]),
      task("meaning-choice-story-end", "Hikâye sonunu sözcük seçimiyle farklılaştırma", "yarım-öykü-ve-anlamca-ilişkili-adaylar", "Hikâyenin duygusal yönünü değiştiren iki uygun sözcük seçeneği bulunur.", "Söz varlığı tercihiyle yazılı anlam tonu kurma", "Öyküyü seçtiğiniz sözcükle tamamlayınız; seçiminizin karakter veya olayın anlam tonunu nasıl etkilediğini kısa notla açıklayınız.", "Öğrenci seçtiği söz varlığı unsurunu yazılı bağlamda anlamı etkileyerek kullanır.", writingEvidence, ["text-completion", "short-open"]),
      task("semantic-revision-pair", "Taslakta bağlama uymayan sözcük ilişkisini düzeltme", "öğrenci-taslağı-ve-iki-düzeltme-seçeneği", "Taslakta zıt/yakın anlam ilişkisi yanlış veya belirsiz kullanılmıştır.", "Metin içi anlam tutarlılığını düzenleme", "Taslakta ilişkisi bozulmuş sözcükleri bulunuz; bağlamı koruyan seçenekle cümleyi yeniden yazınız.", "Öğrenci sözcük ilişkisini doğru kurar ve cümlenin anlamını korur.", writingEvidence, ["text-rewrite", "evidence-justified"]),
      task("term-word-explainer", "Terim veya mecaz sözcüğü hedef okura açıklama", "konu-paragrafı-ve-okur-profili", "Hedef okur konu terimini bilmiyor veya mecaz kullanımı yanlış anlayabilir.", "Söz varlığını hedef kitle için bağlam içinde kullanma", "Konu paragrafını hedef okura göre tamamlayınız; seçilen terimi veya mecaz ifadeyi cümlenin bağlamında anlaşılır kılınız.", "Öğrenci hedef söz varlığını yazısında doğru kullanır ve bağlamı anlaşılır kurar.", writingEvidence, ["paragraph", "text-completion"]),
      task("semantic-mini-glossary", "Kendi yazısındaki anlam ilişkisini açıklama", "öğrenci-paragrafı-ve-anlam-ilişkisi-etiketleri", "Öğrenci paragrafında en az iki hedef söz varlığı unsuru yer alır.", "Üretim sonrası kullanımını kanıtla çözümleme", "Paragrafınızdan iki hedef ifadeyi işaretleyiniz; her birinin bağlamdaki anlamını ve diğer sözcüklerle ilişkisini açıklayınız.", "Öğrenci kendi yazılı ürünündeki kullanımı doğru çözümleyip örnekler.", writingEvidence, ["visual-annotation", "long-open"]),
    ],
  },
  {
    id: "pilot:T.Y.5.13:homonym-use", outcomeCode: "T.Y.5.13", components: ["T.Y.5.13/b"],
    measurableBehavior: "Öğrenci, eş sesli sözcüğü hedeflenen anlamı okuyucunun bağlamdan çıkarabileceği yazılı cümle veya paragrafta kullanır.",
    assessedScope: "Eş sesli anlamı yazılı bağlamla belirginleştirme.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.Y.5.13/b"],
    tasks: [
      task("homonym-two-sentences", "Eş sesli sözcüğün iki anlamıyla iki cümle yazma", "eş-sesli-sözcük-kartı-ve-iki-anlam-ipucu", "Aynı sözcüğün iki anlamı farklı konu ipuçlarıyla verilir.", "İki anlamı ayrı yazılı bağlamlarda kurma", "Verilen eş sesli sözcüğü iki anlamında kullanarak iki cümle yazınız; okuyucunun anlamı çıkaracağı ipucunu her cümlede belirginleştiriniz.", "Öğrenci her anlam için ayırt edici bir bağlam kurar.", writingEvidence, ["text-completion", "evidence-justified"]),
      task("homonym-short-story", "Eş sesli sözcük anlamını mini öyküde belirginleştirme", "öykü-başlangıcı-ve-eş-sesli-hedef", "Kısa öykü iki anlamdan yalnızca birini bağlamda görünür kılmalıdır.", "Anlamı olay ve çevre ipuçlarıyla kurma", "Öykü başlangıcını hedef sözcüğün belirtilen anlamı anlaşılacak biçimde tamamlayınız; anlamı belirleyen bir cümleyi işaretleyiniz.", "Öğrenci sözcüğün istenen anlamını öykü bağlamına yerleştirir.", writingEvidence, ["text-completion", "visual-annotation"]),
      task("homonym-reader-ambiguity", "Okuyucu belirsizliğini giderme", "belirsiz-kısa-metin-ve-okur-sorusu", "Taslak cümle eş sesli sözcüğün iki anlamını da açık bırakır.", "Okur açısından belirsizlik saptama ve bağlam ekleme", "Taslakta hangi iki anlamın mümkün olduğunu belirtiniz; hedef anlamı netleştirecek bir cümle ekleyerek metni yeniden yazınız.", "Öğrenci okuyucunun belirsizliğini bağlamla giderir.", writingEvidence, ["text-rewrite", "long-open"]),
      task("homonym-wordplay", "Eş sesli anlam farkından yararlanan kısa metin", "eş-sesli-sözcük-ve-yaratıcı-yazma-amacı", "İki anlamı da anlaşılır kılacak kısa bir mizahi veya şaşırtıcı bağlam.", "Çift anlamı kontrollü yazılı üretime dönüştürme", "Hedef sözcüğün iki anlamını da okuyucunun fark edeceği iki cümlelik kısa metin yazınız.", "Öğrenci iki anlamı anlaşılır biçimde kurar; anlam karışıklığı yaratmaz.", writingEvidence, ["paragraph", "short-open"]),
      task("homonym-edit-peer", "Akran taslağındaki eş sesli anlamı düzeltme", "akran-cümlesi-ve-hedef-anlam-kartı", "Akran cümlesinde bağlam hedeflenen anlamı desteklemez.", "Anlam hedefiyle bağlam ipuçlarını eşleştirerek düzenleme", "Cümlede hedeflenen anlamın neden anlaşılmadığını gösteriniz; okuyucunun doğru anlamı çıkaracağı biçimde cümleyi düzenleyiniz.", "Öğrenci düzenlemeyi okur çıkarımını destekleyecek bağlamla yapar.", writingEvidence, ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.Y.5.13:idiom-use", outcomeCode: "T.Y.5.13", components: ["T.Y.5.13/b"],
    measurableBehavior: "Öğrenci, deyim, atasözü veya kalıp sözü anlamına uygun olay ve iletişim bağlamında yazısında kullanır.",
    assessedScope: "İfade, tanımını yazmak için değil metinde işlevsel kullanmak için değerlendirilir.",
    legacySkillIds: ["T.Y.5.13.vocabulary-write"], priorVarietySkillIds: ["teacher-skill:T.Y.5.13/b"],
    tasks: [
      task("idiom-event-paragraph", "Deyimi olay akışına uygun paragrafta kullanma", "olay-kartı-ve-deyim-kartı", "Olay kartı deyimin anlamına uygundur, ancak deyimin metne doğal yerleştirilmesi gerekir.", "Deyimi yazılı bağlamın olayına yerleştirme", "Olay kartından kısa paragraf yazınız; hedef deyimi olayın anlamına uygun yerde kullanınız.", "Öğrenci deyimi metin akışına anlamca uygun yerleştirir.", writingEvidence, ["paragraph"]),
      task("proverb-ending", "Atasözünü metin sonunda işlevsel kullanma", "kısa-olay-ve-atasözü-adayları", "Olayın sonucu bir atasözünün verdiği öğütle ilişkilendirilebilir.", "Olay sonucundan uygun atasözü seçip yazıda kullanma", "Olayı tamamlayan kısa bir sonuç paragrafı yazınız; verilen atasözlerinden uygun olanı metin içinde kullanıp olayla bağlayınız.", "Öğrenci atasözünü bağımsız etiket değil bağlamı özetleyen ifade olarak kullanır.", writingEvidence, ["text-completion", "evidence-justified"]),
      task("idiom-dialogue-writing", "Kalıp sözü yazılı etkileşimde kullanma", "mesajlaşma-durumu-ve-hitap-kartı", "Arkadaşa yazılan kısa mesajda teşekkür, dilek veya özür kalıp sözü bağlama uygun seçilir.", "Sosyal yazışma bağlamında kalıp söz seçimi", "Duruma uygun kısa mesajı yazınız; seçtiğiniz kalıp sözü iletişimin amacıyla uyumlu kullanınız.", "Öğrenci kalıp sözü iletişim amacı ve hedef kitleye uygun kullanır.", writingEvidence, ["text-completion", "paragraph"]),
      task("idiom-misuse-edit", "Deyimin yanlış bağlam kullanımını düzeltme", "deyimi-yanlış-kullanan-paragraf", "Deyim yazıda yer alır ancak olayla anlam ilişkisi kurmaz.", "Bağlam uygunluğunu denetleyerek metni düzenleme", "Paragraftaki deyimin olaya neden uymadığını belirtiniz; deyimi uygun bağlama taşıyarak paragrafı yeniden yazınız.", "Öğrenci deyimi olayla anlamca eşleştirir ve metni tutarlı düzenler.", writingEvidence, ["text-rewrite", "evidence-justified"]),
      task("idiom-reader-effect", "Deyimin yazıdaki anlatım katkısını değerlendirme", "aynı-paragrafın-deyimli-ve-düz-anlatımlı-sürümleri", "İki sürüm aynı olayı anlatır; biri deyim kullanır.", "Söz varlığı seçiminin anlatım etkisini karşılaştırma", "İki paragrafı karşılaştırınız; deyimin anlatıma kattığı anlam veya tonu açıklayıp daha uygun sürümü seçiniz.", "Öğrenci deyim kullanımını yalnız doğru/yanlış değil işlev açısından değerlendirir.", writingEvidence, ["table-entry", "long-open"]),
    ],
  },
  {
    id: "pilot:T.Y.5.13:word-groups", outcomeCode: "T.Y.5.13", components: ["T.Y.5.13/b"],
    measurableBehavior: "Öğrenci, ikileme veya pekiştirmeyi yazısında anlatılmak istenen nitelik ve yoğunluğa uygun kullanır.",
    assessedScope: "Metin üretimindeki anlam katkısı; dil yapısının biçim kuralı bağımsız ölçülmez.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.Y.5.13/b"],
    tasks: [
      task("word-group-description", "İkileme veya pekiştirmeyle betimleme yazma", "nesne-görseli-ve-hedef-nitelik", "Görselde belirgin bir nitelik ve uygun söz varlığı seçenekleri bulunur.", "Niteliği yazılı betimlemede yoğunlaştırma", "Görseli hedef niteliği belirginleştirecek ikileme veya pekiştirmeli sözle betimleyen iki cümle yazınız.", "Öğrenci seçtiği söz varlığı unsurunu görseldeki niteliğe uygun kullanır.", writingEvidence, ["paragraph"]),
      task("word-group-tone-choice", "Metin tonuna göre ikileme seçme", "iki-farklı-ton-kartı-ve-aynı-olay", "Aynı olay neşeli/sakin veya güçlü/hafif tonlarla anlatılabilir.", "Anlatım tonu ile söz varlığı yoğunluğunu eşleme", "Seçtiğiniz ton kartına uygun ikilemeyi kullanarak olayın bir cümlesini yazınız; ton seçiminizi açıklayınız.", "Öğrenci söz varlığı tercihini hedeflenen anlatım tonuna uyarlar.", writingEvidence, ["text-completion", "evidence-justified"]),
      task("word-group-edit-repetition", "Tekrarı azaltıp anlam katkısını koruma", "ikileme-ve-gereksiz-tekrar-içeren-taslak", "Taslakta ikileme ve aynı anlamı yineleyen başka ifade bulunur.", "Anlam katkısını koruyup gereksiz tekrarları düzenleme", "Taslağı gözden geçiriniz; anlam için gerekli ikilemeyi koruyup gereksiz yinelemeyi düzenleyiniz.", "Öğrenci işlevsel ikileme ile gereksiz tekrarı ayırır.", writingEvidence, ["text-rewrite", "evidence-justified"]),
      task("word-group-audience-rewrite", "Pekiştirme düzeyini hedef kitleye göre ayarlama", "aynı-ürün-iki-okur-profili", "Aynı tanıtım metni küçük çocuklara ve okul panosuna göre düzenlenecektir.", "Sözcük yoğunluğunu hedef kitleye uyarlama", "Tanıtım cümlenizi seçilen okur profiline göre yeniden yazınız; ikileme/pekiştirme kullanımınızı bu profile göre ayarlayınız.", "Öğrenci söz varlığının yoğunluğunu hedef kitleye uygun seçer.", writingEvidence, ["text-rewrite", "paragraph"]),
      task("word-group-context-completion", "Metin akışına uygun söz grubu tamamlama", "paragraf-boşluğu-ve-üç-söz-grubu", "Boşluk paragrafın anlam yoğunluğunu belirler; adaylar farklı katkılar yapar.", "Yerel bağlamı ve paragraf anlamını birlikte kullanarak seçme", "Paragrafın boşluğunu anlamı en iyi destekleyen ikileme veya pekiştirmeyle tamamlayınız; seçiminizi metindeki ipucuyla açıklayınız.", "Öğrenci söz varlığı unsurunu paragrafın bütününe uygun seçer.", writingEvidence, ["text-completion", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.Y.5.13:redundancy-contradiction", outcomeCode: "T.Y.5.13", components: ["T.Y.5.13/b"],
    measurableBehavior: "Öğrenci, yazısındaki gereksiz veya anlamca çelişen sözcükleri belirleyip anlamı koruyarak düzeltir.",
    assessedScope: "T.Y.5.13 açıklamasındaki gereksiz/çelişen sözcük sınırı; genel yazım-noktalama hedefi değildir.",
    legacySkillIds: ["T.Y.5.13.clear-sentence"], priorVarietySkillIds: ["teacher-skill:T.Y.5.13/b"],
    tasks: [
      task("redundancy-mark-and-trim", "Gereksiz sözcükleri işaretleyip cümleyi sıkılaştırma", "üç-cümlelik-öğrenci-taslağı", "Bir cümlede gereksiz tekrar vardır; diğer cümlelerde sözcükler gereklidir.", "Gereksizliği bağlam içinde tanıma ve anlamı koruyarak çıkarma", "Anlamı değiştirmeden çıkarılabilecek sözcükleri işaretleyiniz; düzeltilmiş cümleyi yazınız.", "Öğrenci yalnız gerçekten gereksiz sözcüğü çıkarır, gerekli ayrıntıyı korur.", writingEvidence, ["visual-annotation", "text-rewrite"]),
      task("contradiction-repair", "Anlamca çelişen sözcükleri düzeltme", "çelişkili-niteleme-içeren-cümle", "Cümlede birbiriyle uyuşmayan iki söz varlığı unsuru yer alır.", "Anlamsal tutarsızlığı saptama ve amaçlanan anlamı koruma", "Birbiriyle çelişen ifadeleri bulunuz; cümlenin bağlamına uygun olanı koruyarak cümleyi yeniden yazınız.", "Öğrenci çelişkiyi gösterir ve anlamca tutarlı söz varlığı seçer.", writingEvidence, ["text-rewrite", "evidence-justified"]),
      task("editing-markup", "Düzenleme işaretleriyle tekrar/çelişki düzeltme", "paragraf-ve-editör-işaretleri-kılavuzu", "Paragrafta hem gereksiz tekrar hem anlam çelişkisi farklı yerlerde bulunur.", "İki farklı söz varlığı sorununu ayrı teşhis etme", "Paragrafta gereksiz tekrarları ve anlam çelişkilerini farklı işaretlerle gösteriniz; her değişikliği uygulayıp temiz metni yazınız.", "Öğrenci iki hata türünü ayırır ve her birini uygun düzeltmeyle giderir.", writingEvidence, ["visual-annotation", "text-rewrite"]),
      task("peer-edit-reason", "Akran metninde düzeltme kararını gerekçelendirme", "akran-paragrafı-ve-düzenleme-ölçütü", "Taslakta bir gerekli tekrar ve bir gereksiz tekrar ayırt edilmelidir.", "Düzenleme kararını metin işlevine göre değerlendirme", "Akran metnindeki tekrarları inceleyiniz; hangisinin anlam için gerekli, hangisinin gereksiz olduğunu işaretleyip gerekçeli düzeltme öneriniz.", "Öğrenci tekrar sözcüğünü otomatik hata saymadan işlevini değerlendirir.", writingEvidence, ["evidence-justified", "text-rewrite"]),
      task("contradiction-audience-purpose", "Amaç değişince çelişkili niteliği düzeltme", "ürün-açıklaması-ve-yeni-amaç-kartı", "Yeni amaç, önceki cümledeki niteleme ile çelişir veya onu yetersiz kılar.", "Söz varlığı tutarlılığını yeni yazma amacıyla yeniden kurma", "Yeni amaç kartını okuyunuz; cümledeki çelişen/uyumsuz sözcüğü düzeltip yeni amaca uygun cümleyi oluşturunuz.", "Öğrenci söz varlığı seçimini yazma amacıyla tutarlı hale getirir.", writingEvidence, ["text-rewrite", "paragraph"]),
    ],
  },
  {
    id: "pilot:T.Y.5.13:turkish-equivalent", outcomeCode: "T.Y.5.13", components: ["T.Y.5.13/b"],
    measurableBehavior: "Öğrenci, yazısında henüz yaygınlaşmamış yabancı kökenli sözcük yerine bağlamda uygun Türkçe karşılığını kullanır.",
    assessedScope: "5. sınıf açıklamasındaki Türkçe karşılık kullanımı; köken bilgisi/etimoloji sınavı değildir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.Y.5.13/b"],
    tasks: [
      task("turkish-word-revision", "Yazı taslağında Türkçe karşılıkla düzenleme", "taslak-ve-bağlamlı-karşılık-kartı", "Taslakta yabancı kökenli ve henüz yaygınlaşmamış bir sözcük; bağlamda uygun Türkçe karşılık adayları.", "Bağlamda anlamı koruyan Türkçe karşılığı seçme", "Taslağı okuyunuz; hedef sözcüğün anlamını bağlamda koruyan Türkçe karşılığı seçip cümleyi yeniden yazınız.", "Öğrenci anlamı koruyan Türkçe karşılığı kendi metninde kullanır.", writingEvidence, ["text-rewrite", "evidence-justified"]),
      task("turkish-word-audience", "Okur profiline uygun Türkçe ifade seçme", "hedef-kitle-kartı-ve-iki-sözcük-seçeneği", "Bir karşılık anlamca doğru ama hedef kitle için anlaşılması güç olabilir.", "Anlam ve erişilebilirliği birlikte değerlendirme", "Hedef okur için uygun Türkçe karşılığı seçiniz; seçiminizi kısa metnin ilgili cümlesinde kullanınız.", "Öğrenci hem anlamı hem okurun anlayabilirliğini gözetir.", writingEvidence, ["table-entry", "text-completion"]),
      task("turkish-word-gloss", "İlk kullanımda Türkçe karşılığı bağlamla tanıtma", "kısa-bilgilendirici-paragraf", "Metin bir kavramı ilk kez tanıtır; hedef sözcüğe uygun Türkçe ifade kullanılmalıdır.", "Türkçe karşılığı açıklayıcı yazı içine yerleştirme", "Kavramı tanıtan iki cümle yazınız; yabancı sözcük yerine bağlama uygun Türkçe karşılığı kullanınız.", "Öğrenci Türkçe karşılığı açıklayıcı bağlamda açıkça kullanır.", writingEvidence, ["paragraph"]),
      task("turkish-word-choice-audit", "Karşılık seçeneklerini bağlamda doğrulama", "cümle-bağlamı-ve-üç-türkçe-karşılık", "Adaylardan biri sözlükte yakın görünür ama bu cümlenin anlamına uymaz.", "Sözcük karşılığını cümle anlamına göre eleme", "Cümlede anlamı koruyan Türkçe karşılığı seçiniz; uymayan bir seçeneğin anlam kaymasını belirtiniz.", "Öğrenci karşılığı bağlamda sınar.", writingEvidence, ["short-open", "evidence-justified"]),
      task("turkish-word-product", "Türkçe karşılıkları tutarlı kısa ürün içinde kullanma", "tanıtım-notu-ve-kısa-kavram-havuzu", "Kısa ürün birkaç ilgili söz varlığı unsurunu tutarlı biçimde kullanmayı gerektirir.", "Birden fazla uygun Türkçe karşılığı üretimde birleştirme", "Tanıtım notunu verilen konu için yazınız; hedef sözcüklerin Türkçe karşılıklarını metin boyunca tutarlı kullanınız.", "Öğrenci karşılıkları tekil alıştırma değil, tutarlı metin üretimi içinde kullanır.", writingEvidence, ["paragraph", "text-completion"]),
    ],
  },
  {
    id: "pilot:T.K.5.8:breath", outcomeCode: "T.K.5.8", components: [],
    measurableBehavior: "Öğrenci, kısa sözlü görevde nefesini anlam birimlerine uygun kullanır; nefes yetersizliği nedeniyle sözcükleri yutmaz veya cümle bütünlüğünü bozmaz.",
    assessedScope: "Konuşma sırasında nefes kontrolü; ses yüksekliği veya tonlama bu becerinin puan ölçütü değildir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.K.5.8:breath-articulation"],
    tasks: [
      task("breath-phrase-units", "Anlam birimlerine göre nefes planlama", "üç-cümlelik-kısa-konuşma-kartı", "Cümlelerde doğal anlam birimleri ve nefes alınabilecek yerler vardır.", "Nefes yerini anlam birimiyle eşleme", "Karttaki kısa konuyu anlatınız; anlam birimlerini bölmeden nefes aldığınız yerleri öğretmen gözlem çizelgesinde gösteriniz.", "Öğrenci nefesi doğal sınırda alır ve cümlenin anlam birimini korur.", ["Nefes alma noktalarının doğal anlam sınırında olması", "Nefes nedeniyle sözcük/cümle bölünmesi olmaması", "Konuşmanın kesilmeden tamamlanması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Nefes noktası anlam birimine uyar", "Cümle sonu nefes yetersizliğiyle yutulmaz"] }),
      task("breath-dialogue-turn", "Etkileşimde nefes ve söz sırası", "eşli-bilgi-alışverişi-rol-kartı", "Öğrenciler sırayla kısa bilgi isteyip yanıtlar; tur uzunluğu yaş düzeyine uygundur.", "Nefesi kısa etkileşim turuna göre düzenleme", "Eşinizden kartındaki bilgiyi öğreniniz; yanıtınızı tek nefeste zorlamadan, anlamlı söz öbekleriyle verip uygun yerde söz sırasını bırakınız.", "Öğrenci nefesini konuşma turuna göre ayarlar ve anlaşılır yanıt verir.", ["Yanıtın anlaşılır söz öbekleriyle tamamlanması", "Nefes nedeniyle sözün/kelimenin kesilmemesi", "Söz sırasının uygun devri"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Nefes kullanımı kısa turu destekler", "Söz sırası korunur"] }),
      task("breath-repeat-record", "İki kısa anlatımda nefes noktasını iyileştirme", "iki-benzer-konu-ve-ses-kaydı", "Benzer uzunlukta iki kısa sözlü anlatım; ilk kayıtta öğrenci kendi nefes kesilmesini fark eder.", "Öz izleme ve nefes stratejisini ikinci uygulamada deneme", "İki kısa anlatımı kaydediniz; ilkinde nefesin konuşmayı böldüğü yeri belirleyip ikinci anlatımda nefes noktasını değiştiriniz.", "Öğrenci ilk ve ikinci performans arasındaki nefes düzenleme değişikliğini gösterir.", ["İlk kayıtta nefes kesilmesi/nefes noktası", "İkinci kayıttaki hedefli değişiklik", "Anlamlı cümle akışının korunması"], ["oral-performance", "process-log"], { speechModes: ["oral-production"], evaluationEnvironment: "process-observation", performanceCriteria: ["Nefes noktası planlanan yerde", "İkinci uygulamada fark edilir düzenleme"], requiresMultipleApplications: true }),
      task("breath-long-sentence", "Kısa ve uzun söz öbeklerinde nefes yönetimi", "aynı-konunun-iki-sunum-uzunluğu", "Bir sunum kısa maddeler, diğeri biraz daha uzun bağlantılı cümleler gerektirir; süre çocuk düzeyine uygundur.", "Nefes düzenini söz öbeği uzunluğuna uyarlama", "Aynı bilgiyi önce kısa cümlelerle, sonra bağlantılı iki cümleyle anlatınız; uzun cümlede doğal nefes sınırını koruyunuz.", "Öğrenci cümle uzunluğuna göre nefesini ayarlar, tek nefeste zorlamaz.", ["Her iki uzunlukta anlaşılabilirlik", "Nefes sınırında anlamlı durak", "Zorlanma nedeniyle ses/sözcük kaybı olmaması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Nefes cümle uzunluğuna göre ayarlanır", "Anlam birimi bölünmez"] }),
      task("breath-space-adapt", "Mekân ve dinleyiciye göre nefesli anlatım", "yakın-eş-dinleyici-ve-sınıfa-anlatım-kartı", "Aynı kısa açıklama önce eşe, sonra sınıfın önüne sunulur; ses şiddeti puanlanmaz.", "Konuşma süresini ve nefes noktalarını dinleyiciye göre uyarlama", "Açıklamayı önce eşinize, sonra sınıfa sununuz; her sunumda nefes noktalarının doğal kalmasını sağlayınız.", "Öğrenci daha geniş dinleyiciye konuşurken nefes yönetimini korur.", ["İki sunumda doğal nefes noktaları", "Cümlenin anlaşılır tamamlanması", "Nefesin bağırmaya/aceleye neden olmaması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Dinleyici değişse de nefes akışı korunur", "Sözlü ürün tamamlanır"] }),
    ],
  },
  {
    id: "pilot:T.K.5.8:articulation", outcomeCode: "T.K.5.8", components: [],
    measurableBehavior: "Öğrenci, sesleri doğru boğumlayarak hedef sözcük ve cümleleri dinleyicinin anlayabileceği biçimde söyler.",
    assessedScope: "Seslerin anlaşılır boğumlanması; bölgesel ağız özellikleri hata sayılmaz.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.K.5.8:breath-articulation"],
    tasks: [
      task("articulation-minimal-cue", "Anlaşılmayı etkileyen sesi kısa sözlü görevde belirginleştirme", "hedef-ses-içeren-yaş-düzeyine-uygun-kelime-kartları", "Hedef sesler günlük sözcüklerde bulunur; sözcükler tek başına değil anlamlı kısa mesaj içinde söylenir.", "Sesleri anlaşılır boğumlayarak mesaj iletme", "Kartınızdaki sözcükleri anlamlı bir kısa mesajda kullanınız; eşiniz duyduğu sözcükleri forma yazsın, sonra anlaşılmayan yeri tekrar söyleyiniz.", "Öğrenci hedef sesleri sözcük içinde anlaşılır üretir ve gerekirse kendini düzeltir.", ["Dinleyicinin sözcüğü doğru yazması", "Hedef sesin anlaşılır üretimi", "Gerektiğinde kendiliğinden düzeltme"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Hedef sesler anlaşılır", "Sözcükler doğal konuşma içinde söylenir"] }),
      task("articulation-instruction", "Yönergeyi anlaşılır boğumlama ile iletme", "üç-adımlı-nesne-yerleştirme-görevi", "Dinleyici yalnızca sözlü yönergeye göre nesneleri yerleştirir; yazılı gösterge verilmez.", "Boğumlama anlaşılırlığını iletişim sonucu üzerinden sınama", "Eşinize üç adımlı yerleştirme yönergesi veriniz; eşinizin yerleşimi doğru yapıp yapmadığını gözlemleyiniz, anlaşılmayan sözü yeniden söyleyiniz.", "Öğrenci hedef sözcükleri anlaşılır üretir ve iletişim koparsa onarır.", ["Dinleyicinin yönergeyi doğru uygulaması", "Anahtar sözcüklerin anlaşılır boğumlanması", "Onarımın uygun yapılması"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Anahtar sözcükler anlaşılır", "Yanlış anlaşılma sözlü onarımla giderilir"] }),
      task("articulation-story-record", "Kısa anlatımda hedef sesleri gözlemleme", "resim-sıralama-ve-hedef-ses-kartı", "Resim sıralama anlatımında hedef sesleri içeren sözcükleri doğal biçimde kullanma fırsatı vardır.", "Akıcı sözlü üretimde boğumlanmayı öz/öğretmen gözlemiyle inceleme", "Resimleri sıraya koyup kısa öykü anlatınız; öğretmen hedef sözcüklerin anlaşılmasını işaretleyecek, siz de kayıttan bir örnek belirleyeceksiniz.", "Öğrenci hedef sesleri hazırlıksız/az hazırlıklı anlatım içinde anlaşılır söyler.", ["Hedef sözcüklerin doğru algılanması", "Boğumlamanın anlatım akışında korunması", "Kayıttan doğru örneğin seçilmesi"], ["oral-performance", "process-log"], { speechModes: ["oral-production"], evaluationEnvironment: "process-observation", performanceCriteria: ["Hedef sesler doğal anlatımda anlaşılır", "Kayıt kanıtı doğru belirtilir"], requiresMultipleApplications: true }),
      task("articulation-listener-repair", "Dinleyici geri bildirimiyle anlaşılmayan sözcüğü onarma", "bilgi-boşluklu-eşli-görev", "Eşin kartında eksik bilgi vardır; doğru sözcüğü duyması görevin tamamlanması için gereklidir.", "Anlaşılabilir konuşma ve iletişim onarımı", "Eşinize kartınızdaki bilgiyi söyleyiniz; eşiniz duymadığı sözcüğü tekrar etmenizi istediğinde sözcüğü daha anlaşılır boğumlayıp görevi tamamlayınız.", "Öğrenci geri bildirime göre hedef sözcüğü anlaşılır biçimde yeniden üretir.", ["Eksik bilginin doğru alınması", "İstenen sözcüğün anlaşılır tekrarı", "Etkileşimin sürdürülmesi"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Tekrarda anlaşılabilirlik artar", "Etkileşim kesilmeden sürer"] }),
      task("articulation-contrast-listen", "Benzer sesli sözcüklerin anlaşılır ayrımını sağlama", "iki-hedef-sözcük-ve-bağlam-kartı", "Anlamca farklı iki hedef sözcük sözlü talimat içinde kullanılır; görev dinleyicinin doğru seçimine bağlıdır.", "Boğumlamanın anlam ayrımına katkısını değerlendirme", "İki sözcüğü farklı bağlamlarda cümle içinde kullanınız; dinleyicinin hangi anlamı seçtiğini kontrol edip anlaşılmayan sözcüğü tekrar düzenleyiniz.", "Öğrenci sözcük ayrımını sesleri anlaşılır üreterek dinleyiciye aktarır.", ["Dinleyicinin doğru sözcüğü seçmesi", "Ses ayrımının anlaşılır olması", "Gerekirse üretimin onarılması"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Anlam ayrımı dinleyiciye geçer", "Sözcük üretimi anlaşılır"] }),
    ],
  },
  {
    id: "pilot:T.K.5.8:pronunciation", outcomeCode: "T.K.5.8", components: [],
    measurableBehavior: "Öğrenci, düzeyine uygun hedef sözcükleri anlaşılır ve standart sözlük biçimine uygun telaffuz eder.",
    assessedScope: "Hedef sözcüklerin doğru telaffuzu; aksan taklidi veya ağız özelliğini düzeltme hedef değildir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.K.5.8:pronunciation"],
    tasks: [
      task("pronunciation-target-words", "Hedef sözcükleri doğal cümlede telaffuz etme", "tema-sözcük-kartları", "Sözcükler öğrencinin yaş ve tema düzeyine uygundur; cümle içine yerleştirilir.", "Sözcük telaffuzunu anlamlı sözlü üretimde uygulama", "Kartınızdaki sözcükleri kendi cümlelerinizde kullanarak söyleyiniz; öğretmen yalnız hedef sözcüklerin doğru telaffuzunu kaydedecektir.", "Öğrenci hedef sözcükleri doğru ve anlaşılır telaffuz eder.", ["Hedef sözcüğün doğru sesletimi", "Cümle içinde anlaşılır kullanım", "Ağız/aksan özelliğinin hata sayılmaması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Hedef sözcükler doğru telaffuz edilir", "Bireysel ağız özelliği puanlanmaz"] }),
      task("pronunciation-listener-draw", "Söylenen sözcüğü dinleyiciye doğru seçtirme", "iki-benzer-sözcük-resim-kartı", "Dinleyici yalnızca konuşmacının söylediği sözcüğe göre doğru resmi seçer.", "Telaffuzun dinleyici tarafından doğru çözümlenmesini sınama", "Kartınızdaki hedef sözcüğü cümle içinde söyleyiniz; eşiniz duyduğu sözcüğe karşılık gelen resmi seçsin.", "Öğrenci telaffuzuyla hedef sözcüğü dinleyiciye ayırt ettirir.", ["Dinleyicinin doğru resim seçmesi", "Hedef seslerin doğru telaffuzu", "Yanlış anlaşılmada tekrarın anlaşılır olması"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Dinleyici hedef sözcüğü doğru anlar", "Sözlü tekrar anlaşılırdır"] }),
      task("pronunciation-new-word", "Yeni karşılaşılan sözcüğü modelden sonra telaffuz etme", "sesli-model-ve-yeni-sözcük-kartı", "Öğrenci sözcüğü ilk kez görür; öğretmen doğru modeli bir kez sunar.", "İşitsel modeli algılama ve doğru sözlü yineleme", "Model sözcüğü dinleyiniz; sözcüğü önce tek başına, sonra verilen kısa cümlede söyleyiniz.", "Öğrenci modeldeki hedef telaffuzu iki sözlü bağlamda uygular.", ["Model sonrası doğru üretim", "Cümle içinde anlaşılır telaffuz", "Tekrarlar arasındaki tutarlılık"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Modelden sonra sözcük doğru üretilir", "Cümlede telaffuz korunur"] }),
      task("pronunciation-self-correction", "Kayıttan telaffuzunu fark edip ikinci kez düzeltme", "öğrencinin-ses-kaydı-ve-hedef-sözcük-çizelgesi", "Kısa konuşmada hedef sözcükler geçer; öğrenci kaydı dinleyebilir.", "Öz izleme ve telaffuz onarımı", "Kısa anlatımınızı kaydediniz; hedef sözcüklerden anlaşılmayanı belirleyip cümleyi yeniden söyleyiniz.", "Öğrenci kendi telaffuz kanıtını fark eder ve ikinci uygulamada düzeltir.", ["İlk kayıtta hedef sözcük kanıtı", "Öz değerlendirme seçimi", "İkinci üretimdeki düzeltme"], ["oral-performance", "process-log"], { speechModes: ["oral-production"], evaluationEnvironment: "process-observation", performanceCriteria: ["Kayıtta hedef telaffuz doğru belirlenir", "İkinci uygulama hedefli düzeltme içerir"], requiresMultipleApplications: true }),
      task("pronunciation-context-contrast", "Telaffuz farkının anlamı etkilediği durumda anlaşılır söyleme", "hedef-sözcük-ve-anlam-kartları", "Hedef sözcüğün doğru sesletimi anlaşılma için kritik; sözcükler çocuk düzeyinde.", "Telaffuz kanıtını anlam ayrımıyla ilişkilendirme", "Hedef sözcüğü anlam kartına uygun cümlede söyleyiniz; dinleyici hangi anlamı duyduğunu işaretlesin.", "Öğrenci hedef sözcüğü anlamı karıştırmayacak biçimde telaffuz eder.", ["Dinleyicinin doğru anlamı seçmesi", "Hedef sözcüğün doğru sesletimi", "Cümlenin anlaşılır olması"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Telaffuz anlamı doğru aktarır", "Dinleyici yanıtı doğru verir"] }),
    ],
  },
  {
    id: "pilot:T.K.5.8:volume", outcomeCode: "T.K.5.8", components: [],
    measurableBehavior: "Öğrenci, sesinin şiddetini mekânın ve dinleyici uzaklığının gerektirdiği işitilebilir düzeye ayarlar; bağırmadan konuşur.",
    assessedScope: "İşitilebilirlik ve ses şiddeti ayarı; tonlama veya telaffuzla aynı ölçüt değildir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.K.5.8:voice-prosody"],
    tasks: [
      task("volume-distance-cards", "Farklı dinleyici uzaklıklarında ses düzeyini ayarlama", "yakın-orta-uzak-dinleyici-yerleşimi", "Dinleyiciler farklı uzaklıklara oturur; görev kısa bilgi iletimidir.", "Ses şiddetini uzaklığa göre ayarlama", "Aynı kısa bilgiyi üç uzaklıktaki dinleyiciye iletiniz; her dinleyicinin rahatça duyup duymadığını kontrol ediniz, bağırmayınız.", "Öğrenci uzaklık değişince sesi işitilebilir tutar ancak bağırmaz.", ["Her uzaklıktan duyulabilirlik", "Bağırma olmaması", "Ses şiddetinin konuma göre ayarlanması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Uzak dinleyici duyabilir", "Yakın dinleyici için ses aşırı değildir"] }),
      task("volume-room-adapt", "Mekân değişince ses şiddetini uyarlama", "küçük-grup-ve-sınıf-ortamı-kartları", "Aynı açıklama önce küçük gruba, sonra sınıfa yöneltilir.", "Mekân ve dinleyici büyüklüğüne göre projeksiyon", "Kısa açıklamayı önce küçük gruba, sonra sınıfa sununuz; her ortamda anlaşılır işitilebilirliği sağlayınız.", "Öğrenci ses şiddetini ortam ve dinleyici sayısına göre değiştirir.", ["İki ortamda duyulabilirlik", "Ortam değişimine uygun ses ayarı", "Sesin doğal kalması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Ses hedef dinleyiciye ulaşır", "Ses gereksiz yükseltilmez"] }),
      task("volume-partner-interaction", "Eşli konuşmada uygun konuşma şiddetini koruma", "eşli-bilgi-boşluklu-diyalog", "İki öğrenci yan yana bilgi paylaşır; amaç karşılıklı anlaşılmadır.", "Yakın etkileşimde uygun şiddet", "Eşinizle bilgi alışverişi yapınız; yalnız eşinizin duyacağı rahat bir ses düzeyi kullanınız.", "Öğrenci yakın iletişimde gereksiz yüksek ses kullanmadan anlaşılır konuşur.", ["Eşin mesajı doğru alması", "Yakın mesafeye uygun ses şiddeti", "Etkileşimin sürmesi"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Ses eş için yeterince işitilir", "Ses şiddeti etkileşim mesafesine uygundur"] }),
      task("volume-background-adapt", "Hafif arka plan gürültüsünde işitilebilirliği sağlama", "kontrollü-hafif-arka-plan-sesi", "Sınıf ortamına benzer hafif çevresel ses; öğrenci bağırmadan kısa talimat verir.", "İşitilebilirliği kontrollü artırma", "Kısa talimatı hafif arka plan sesi varken söyleyiniz; dinleyicinin duymasını sağlayacak kadar sesinizi ayarlayıp bağırmaktan kaçınınız.", "Öğrenci gürültüye göre sesi ölçülü artırır.", ["Talimatın doğru duyulması", "Bağırmadan işitilebilirlik", "Ses ayarının kontrollü olması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Dinleyici talimatı doğru alır", "Ses bağırma düzeyine çıkmaz"] }),
      task("volume-self-check", "Kayıt/akran geri bildirimiyle ses düzeyini düzeltme", "kısa-sunum-kaydı-ve-dinleyici-geri-bildirim", "İlk sunumda ses ya fazla alçak ya gereğinden yüksektir; akran duyulabilirlik geri bildirimi verir.", "Kanıtla öz izleme ve ses şiddetini yeniden ayarlama", "Kısa sunumunuzu yapınız; dinleyici geri bildirimine göre ses düzeyinizi bir sonraki sunumda ayarlayınız.", "Öğrenci geri bildirimi kullanarak sesini uygun işitilebilirliğe getirir.", ["İlk denemedeki duyulabilirlik kanıtı", "Geri bildirime göre değişiklik", "İkinci denemedeki uygun şiddet"], ["oral-performance", "process-log"], { speechModes: ["oral-production"], evaluationEnvironment: "process-observation", performanceCriteria: ["Ses düzeyi ölçülü değiştirilir", "İkinci sunumda hedef dinleyiciye ulaşır"], requiresMultipleApplications: true }),
    ],
  },
  {
    id: "pilot:T.K.5.8:pausing-intonation", outcomeCode: "T.K.5.8", components: [],
    measurableBehavior: "Öğrenci, kısa sözlü iletide duraklama ve tonlamayı anlamın/duygunun gerektirdiği yerde kullanır.",
    assessedScope: "Vurgu-tonlama ve duraklama; her görevde bütün ses ölçütleri birlikte puanlanmaz.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.K.5.8:voice-prosody"],
    tasks: [
      task("intonation-punctuation", "Noktalama ve anlam birimine göre duraklama", "noktalama-işaretli-kısa-metni-sözlü-anlatma", "Kısa metinde virgül, nokta ve soru cümleleri anlamlı duraklar gerektirir.", "Yazılı noktalama/anlam ipucunu sözlü duraklamaya dönüştürme", "Metni dinleyiciye sesli anlatınız; durakları noktalama ve anlam birimlerine göre kullanınız.", "Öğrenci duraklamayı anlamı bölen yerlerde değil uygun sınırda yapar.", ["Durakların cümle/anlam birimiyle uyumu", "Soru/bitmiş cümle tonunun ayırt edilmesi", "Dinleyicinin anlamı takip edebilmesi"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Duraklama anlam sınırına uyar", "Tonlama cümle amacını destekler"] }),
      task("intonation-intent-pairs", "Aynı sözü iki iletişim amacıyla tonlama", "aynı-cümle-ve-iki-amaç-kartı", "Aynı kısa cümle soru/sürpriz veya rica/bilgi verme gibi farklı amaçlarla söylenebilir.", "Tonlama ile iletişim amacı kurma", "Aynı cümleyi iki amaç kartına göre söyleyiniz; dinleyiciniz hangi amacı duyduğunu seçsin.", "Öğrenci tonlamayla iletişim amacını ayırt edilebilir kılar.", ["Dinleyicinin amacı doğru anlaması", "İki tonlama arasındaki işlevsel fark", "Sözlerin anlaşılır kalması"], ["oral-performance"], { speechModes: ["oral-interaction"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Tonlama amaç farkını yansıtır", "Dinleyici mesaj amacını doğru çözer"] }),
      task("intonation-character-voice", "Karakterin duygusuna uygun tonlama", "iki-karakterli-kısa-diyalog-ve-duygu-kartları", "Diyalogdaki duygu adları yazmaz; söz ve olay bağlamı duyguya ipucu verir.", "Bağlamdan duygu çıkarıp ses tonuna aktarma", "Diyaloğu rolünüzün bağlamdaki duygusuna uygun tonlamayla söyleyiniz; dinleyici hangi duyguyu duyduğunu belirtir.", "Öğrenci bağlamdaki duyguyu tonlama ile anlaşılır biçimde yansıtır.", ["Duygunun bağlamla tutarlılığı", "Tonlamanın dinleyiciye duygu aktarması", "Aşırı/karikatürize tonlamadan kaçınma"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Duygu tonla anlaşılır", "Tonlama içerikle uyumludur"] }),
      task("intonation-information-focus", "Önemli bilgiyi vurgu ve durakla öne çıkarma", "üç-bilgili-kısa-sözlü-açıklama", "Açıklamada bir bilgi diğerlerinden daha önemlidir; öğrenci anahtar kelimeyi belirler.", "Bilgi odağını sözlü vurgu/duraklamayla işaretleme", "Açıklamanızı sununuz; anahtar bilgiyi vurguyla belirginleştirip cümle akışında uygun yerde kısa duraklama yapınız.", "Öğrenci odak bilgiyi ses özellikleriyle dinleyiciye taşır.", ["Anahtar bilginin dinleyici tarafından belirlenmesi", "Vurgunun hedef sözcükte olması", "Duraklamanın akışı bozmaması"], ["oral-performance"], { speechModes: ["oral-production"], evaluationEnvironment: "speaking-performance", performanceCriteria: ["Vurgu hedef bilgiyi belirginleştirir", "Duraklama akıcı anlatımı destekler"] }),
      task("intonation-feedback-retry", "Tonlama/duraklama geri bildirimiyle ikinci performans", "ses-kaydı-ve-anlam-odaklı-geri-bildirim-formu", "Kısa sözlü ürün kaydedilir; form yalnız duraklama ve tonlama ölçütü içerir.", "Rubrik kanıtıyla öz izleme ve yeniden uygulama", "Kısa metni sesli sunup kaydediniz; yalnız duraklama ve tonlama ölçütlerine göre bir hedef seçerek ikinci kez sununuz.", "Öğrenci kayıttan belirlediği ses özelliğini ikinci uygulamada geliştirir.", ["İlk kayıtta hedef ses kanıtı", "Seçilen gelişim hedefi", "İkinci kayıttaki ölçülebilir değişiklik"], ["oral-performance", "process-log"], { speechModes: ["oral-production"], evaluationEnvironment: "process-observation", performanceCriteria: ["Öz değerlendirme kayda dayanır", "İkinci uygulama yalnız seçilen ölçütte iyileşme gösterir"], requiresMultipleApplications: true }),
    ],
  },
];

function expectedByFormat(formatId: string, spec: TaskSpec) {
  const shapes: Record<string, string> = {
    "short-open": "Yanıt, hedef davranışı gösteren kısa ve doğrudan bir ürün olmalıdır.",
    "long-open": "Yanıt, hedef davranışı ve gerekçeyi bağlantılı cümlelerle açıklamalıdır.",
    "evidence-justified": "Yanıt yargı/seçim, ilgili metin veya görev kanıtı ve bu kanıtla kurulan bağı içermelidir.",
    "bullet-list": "Yanıt, istenen unsurları birbirinden ayırt edilen maddeler hâlinde sunmalıdır.",
    "table-entry": "Yanıt, her kanıtı/kararı görevdeki uygun tablo sütununa yerleştirmelidir.",
    paragraph: "Yanıt, hedef söz varlığı/sözlü görev davranışını tutarlı bir metin veya performans ürünü içinde göstermelidir.",
    "text-completion": "Tamamlanan bölüm, verilen bağlamın anlamını koruyarak hedef davranışı görünür kılmalıdır.",
    "text-rewrite": "Yeni sürüm hedef davranışa göre değişmeli ve kaynak anlamla ilgili kısmı korumalıdır.",
    "visual-annotation": "İşaretleme/yerleştirme doğru kanıtı veya ilişkiyi görünür göstermelidir.",
    "oral-performance": "Kayıt/canlı performans, yalnız bu görevin seçtiği sözlü ölçütleri göstermelidir.",
    "listening-based": "Yanıt ses/video materyalinden alınan kanıtı içermeli; dış bilgiyle ikame edilmemelidir.",
    "process-log": "Kayıt ilk uygulamayı, seçilen değişikliği ve sonraki uygulamadaki kanıtı içermelidir.",
  };
  return spec.expectedStudentBehavior + " " + (shapes[formatId] ?? "Yanıt görevin ölçütlerine uygun olmalıdır.");
}

function responseVariantFor(spec: TaskSpec, formatId: string): ResponseVariant {
  const format = responseFormats.find((item) => item.id === formatId);
  if (!format) throw new Error("Bilinmeyen cevap biçimi: " + formatId);
  const criteria = spec.scoringCriteria;
  const formatCriterion: Record<string, string> = {
    "short-open": "Yanıt kısa olsa da hedef davranışın kanıtı açıkça görülür.",
    "long-open": "Açıklama uzunluğu yerine ilgili gerekçe ve bağlantıların niteliği puanlanır.",
    "evidence-justified": "Kanıtın görev kaynağından seçilmesi ve yargıyı gerçekten desteklemesi puanlanır.",
    "bullet-list": "Maddelerin her biri ayrı kanıt/unsur sunar; tekrar maddeler yeni kanıt sayılmaz.",
    "table-entry": "Bilginin doğru sütuna yerleştirilmesi ayrıca puanlanır.",
    paragraph: "Hedef davranış metin ürünü içinde doğru yerde ve amaçla uygulanır.",
    "text-completion": "Tamamlama önceki ve sonraki bağlamla tutarlı olmalıdır.",
    "text-rewrite": "Düzeltme/yeniden yazma hedeflenen davranışı değiştirerek göstermelidir.",
    "visual-annotation": "İşaret veya eşlemenin hedef kanıtla örtüşmesi puanlanır.",
    "oral-performance": "Yalnız görev için seçilmiş performans kriterleri puanlanır.",
    "listening-based": "Kanıtın gerçekten dinlenen/izlenen materyalden gelmesi puanlanır.",
    "process-log": "İlk ve sonraki uygulama arasındaki değişiklik kanıtla gösterilir.",
  };
  return {
    responseFormatId: formatId,
    instruction: spec.instructionTemplate + " " + format.instructionChange,
    expectedAnswer: expectedByFormat(formatId, spec),
    scoringApproach: spec.scoringApproach ?? (spec.evaluationEnvironment === "process-observation" ? "process-observation-checklist" : spec.speechModes ? "analytic-performance-rubric" : "analytic-rubric"),
    scoringCriteria: [
      { criterion: criteria[0], weight: 45 },
      { criterion: formatCriterion[formatId], weight: 30 },
      { criterion: criteria[1], weight: 25 },
    ],
    answerArea: { ...format.answerArea, fields: format.answerArea.fields.map((field) => ({ ...field })) } as AnswerArea,
  };
}

export function skillFromSpec(spec: SkillSpec): PilotSkill {
  const outcome = officialGradeFiveOutcomes.find((item) => item.code === spec.outcomeCode);
  if (!outcome) throw new Error("Resmî çıktı bulunamadı: " + spec.outcomeCode);
  return {
    id: spec.id,
    outcomeCode: spec.outcomeCode,
    sourceProcessComponentIds: [...spec.components],
    assessmentAnchor: spec.components.length ? "process-component" : "learning-outcome",
    measurableBehavior: spec.measurableBehavior,
    assessedScope: spec.assessedScope,
    legacySkillIds: [...(spec.legacySkillIds ?? [])],
    priorVarietySkillIds: [...(spec.priorVarietySkillIds ?? [])],
    taskIds: spec.tasks.map((item) => "pilot-task:" + spec.id + ":" + item.id),
  };
}

export function taskFromSpec(spec: SkillSpec, draft: TaskSpec): PilotTaskDraft {
  const outcome = officialGradeFiveOutcomes.find((item) => item.code === spec.outcomeCode)!;
  const modes = draft.speechModes;
  if (outcome.assessmentContext === "speaking" && (!modes?.length || !modes.every((mode) => outcome.communicationModes?.includes(mode)))) {
    throw new Error(spec.id + "/" + draft.id + ": konuşma kipi resmî sınıflamayla uyuşmuyor.");
  }
  const scoringApproach = draft.scoringApproach
    ?? (draft.evaluationEnvironment === "process-observation" ? "process-observation-checklist" : modes ? "analytic-performance-rubric" : "analytic-rubric");
  const evaluatedDraft: TaskSpec = {
    ...draft,
    evaluationEvidence: [...draft.evaluationEvidence, "Doğrudan gözlenebilir davranış: " + draft.expectedStudentBehavior],
    scoringCriteria: [
      draft.expectedStudentBehavior + " " + draft.scoringCriteria[0],
      "Görev materyalinden kanıt: " + draft.evaluationEvidence[0],
      draft.scoringCriteria[1] ?? "Yanıt görev bağlamıyla tutarlıdır.",
    ],
  };
  const templateSlots: Record<string, string[]> = {
    "T.O.5.8": ["{metinBolumu}", "{cikarimSorusu}", "{gorsel?}"],
    "T.O.5.20": ["{metin}", "{hedefSozVarligi}", "{baglamKaniti}"],
    "T.Y.5.13": ["{yazmaAmaci}", "{hedefKitle}", "{taslakVeyaUrun}"],
    "T.K.5.8": ["{konusmaGorevi}", "{dinleyiciVeOrtam}", "{hedefPerformansOlcutu}"],
    "T.O.5.1": ["{okumaAmaci}", "{materyalSecenekleri}", "{kosullar?}"],
    "T.O.5.2": ["{okumaMetni}", "{gozlemOlcutu}", "{okumaKaydi?}"],
    "T.O.5.3": ["{okumaDurumu}", "{stratejiVeYontemSecenekleri}", "{kosullar?}"],
    "T.O.5.4": ["{baslikGorselVeyaBolum}", "{tahminGorevi}", "{gerekce?}"],
    "T.O.5.5": ["{metin}", "{hedefSozVarligi}", "{baglamKaniti}"],
  };
  const voiceMetricBySkill: Record<string, string> = {
    "pilot:T.K.5.8:breath": "Nefes kontrolü: nefes noktası anlam birimini korur ve sözcük/cümle kesilmesine yol açmaz.",
    "pilot:T.K.5.8:articulation": "Boğumlama: hedef sesler/sözcükler dinleyicinin anlayacağı biçimde doğru boğumlanır.",
    "pilot:T.K.5.8:pronunciation": "Telaffuz: hedef sözcükler anlaşılır ve doğru sesletilir; ağız özelliği hata sayılmaz.",
    "pilot:T.K.5.8:volume": "Ses şiddeti: hedef dinleyici rahatça duyar; öğrenci bağırmadan işitilebilir düzeyi korur.",
    "pilot:T.K.5.8:pausing-intonation": "Duraklama/tonlama: yalnız görevde hedeflenen anlam veya iletişim amacı sesle doğru aktarılır.",
  };
  const performanceCriteria = outcome.code === "T.K.5.8"
    ? [...new Set([voiceMetricBySkill[spec.id], ...(draft.performanceCriteria ?? [])])]
    : draft.performanceCriteria;
  return {
    id: "pilot-task:" + spec.id + ":" + draft.id,
    outcomeCode: spec.outcomeCode,
    pilotSkillId: spec.id,
    sourceProcessComponentIds: [...spec.components],
    templateStatus: "generator-template",
    templateSlots: templateSlots[spec.outcomeCode],
    description: draft.description,
    material: { kind: draft.materialKind, specification: draft.materialSpecification },
    mentalOperation: draft.mentalOperation,
    instructionTemplate: draft.instructionTemplate,
    expectedStudentBehavior: draft.expectedStudentBehavior,
    evaluationEvidence: [...evaluatedDraft.evaluationEvidence],
    scoringCriteria: evaluatedDraft.scoringCriteria.map((criterion, index) => ({ criterion, weight: [45, 30, 25][index] })),
    suitableExamTypes: [outcome.assessmentContext],
    evaluationEnvironment: draft.evaluationEnvironment ?? (outcome.assessmentContext === "speaking" ? "speaking-performance" : "written-task"),
    scoringApproach,
    responseFormatIds: [...draft.responseFormatIds],
    responseVariants: draft.responseFormatIds.map((formatId) => responseVariantFor(evaluatedDraft, formatId)),
    speechModes: modes,
    performanceCriteria: performanceCriteria ? [...performanceCriteria] : undefined,
    supportingLanguageStructureIds: draft.supportingLanguageStructureIds ? [...draft.supportingLanguageStructureIds] : undefined,
    requiresMultipleApplications: !!draft.requiresMultipleApplications,
    ordinaryPaperQuestionEligible: outcome.assessmentContext === "written" && (draft.evaluationEnvironment ?? "written-task") === "written-task",
  };
}

export const gradeFivePilotSkills: PilotSkill[] = skillSpecs.map(skillFromSpec);
export const gradeFivePilotTaskDrafts: PilotTaskDraft[] = skillSpecs.flatMap((spec) => spec.tasks.map((draft) => taskFromSpec(spec, draft)));

export const gradeFivePilotOutcomeReferences = [
  { outcomeCode: "T.O.5.8", pdfPage: 39, officialTitle: "Basit çıkarımlar yoluyla metnin derin anlamını belirleyebilme", catalogTitle: officialGradeFiveOutcomes.find((outcome) => outcome.code === "T.O.5.8")?.title },
  { outcomeCode: "T.O.5.20", pdfPage: 42, officialTitle: "Metinden hareketle söz varlığını geliştirmeye yönelik çözümleme yapabilme", catalogTitle: officialGradeFiveOutcomes.find((outcome) => outcome.code === "T.O.5.20")?.title },
  { outcomeCode: "T.Y.5.13", pdfPage: 55, officialTitle: "Yazısını zenginleştirecek biçimde söz varlığını kullanabilme", catalogTitle: officialGradeFiveOutcomes.find((outcome) => outcome.code === "T.Y.5.13")?.title },
  { outcomeCode: "T.K.5.8", pdfPage: 47, officialTitle: "Konuşmasında sesini uygun şekilde kullanabilme", catalogTitle: officialGradeFiveOutcomes.find((outcome) => outcome.code === "T.K.5.8")?.title, catalogTranscriptionNeedsCorrection: officialGradeFiveOutcomes.find((outcome) => outcome.code === "T.K.5.8")?.title !== "Konuşmasında sesini uygun şekilde kullanabilme" },
].map((reference) => ({ ...reference, pdfPath: "docs/meb-2026-turkce-programi.pdf", sourceYear: 2026 as const }));

export const pilotLegacySkillRelations: LegacySkillRelation[] = [
  { legacySkillId: "teacher-skill:T.O.5.8/a", pilotSkillIds: ["pilot:T.O.5.8:clue-selection"], relation: "equivalent", rationale: "Önceki bileşen becerisi, ipucu bulma davranışıyla korunmuştur." },
  { legacySkillId: "teacher-skill:T.O.5.8/b", pilotSkillIds: ["pilot:T.O.5.8:prior-knowledge-link", "pilot:T.O.5.8:cause-purpose", "pilot:T.O.5.8:emotion-trait", "pilot:T.O.5.8:condition-consequence"], relation: "refined-into", rationale: "Önceki bütünleşik çıkarım becerisi ilişkilendirme ve çıkarım türlerine ayrılmıştır." },
  { legacySkillId: "T.O.5.8.local-evidence", pilotSkillIds: ["pilot:T.O.5.8:clue-selection"], relation: "subset-of", rationale: "Eski becerideki kanıt gösterme, yeni ipucu bulma becerisinin daha dar bir parçasıdır." },
  { legacySkillId: "T.O.5.8.local-inference", pilotSkillIds: ["pilot:T.O.5.8:cause-purpose", "pilot:T.O.5.8:emotion-trait", "pilot:T.O.5.8:condition-consequence"], relation: "refined-into", rationale: "Eski genel yerel çıkarım becerisi neden/amaç, duygu/özellik ve koşul/sonuç hedeflerine ayrılmıştır." },
  { legacySkillId: "teacher-skill:T.O.5.20/a", pilotSkillIds: ["pilot:T.O.5.20:theme-lexicon"], relation: "equivalent", rationale: "Temayla ilgili söz varlığı unsurlarını bulma kapsamı korunmuştur." },
  { legacySkillId: "teacher-skill:T.O.5.20/b", pilotSkillIds: ["pilot:T.O.5.20:synonym-near", "pilot:T.O.5.20:antonym", "pilot:T.O.5.20:homonym", "pilot:T.O.5.20:literal-metaphorical-term", "pilot:T.O.5.20:associations", "pilot:T.O.5.20:idiom-proverb", "pilot:T.O.5.20:reduplication", "pilot:T.O.5.20:intensification"], relation: "refined-into", rationale: "Önceki genel anlam ilişkisi becerisi metindeki farklı söz varlığı ilişkilerine ayrılmıştır." },
  { legacySkillId: "T.O.5.20.synonym-antonym", pilotSkillIds: ["pilot:T.O.5.20:synonym-near", "pilot:T.O.5.20:antonym"], relation: "refined-into", rationale: "Eş/yakın anlam ve zıt anlam ayrı bağlam kanıtlarıyla ölçülür." },
  { legacySkillId: "T.O.5.20.homonym", pilotSkillIds: ["pilot:T.O.5.20:homonym"], relation: "equivalent", rationale: "Eş sesli sözcük kullanımlarındaki anlam ayrımını korur." },
  { legacySkillId: "T.O.5.20.idiom", pilotSkillIds: ["pilot:T.O.5.20:idiom-proverb"], relation: "equivalent", rationale: "Deyim/atasözü/kalıp söz anlamını bağlamda belirleme kapsamını korur." },
  { legacySkillId: "T.O.5.20.word-groups", pilotSkillIds: ["pilot:T.O.5.20:reduplication", "pilot:T.O.5.20:intensification"], relation: "refined-into", rationale: "İkileme ve pekiştirme ayrı kullanım katkılarıyla değerlendirilir." },
  { legacySkillId: "T.Y.5.13.vocabulary-write", pilotSkillIds: ["pilot:T.Y.5.13:semantic-use", "pilot:T.Y.5.13:homonym-use", "pilot:T.Y.5.13:idiom-use", "pilot:T.Y.5.13:word-groups", "pilot:T.Y.5.13:turkish-equivalent"], relation: "refined-into", rationale: "Eski genel bağlama uygun yazılı kullanım becerisi belirli söz varlığı gruplarına ayrılmıştır; yazma amacıyla seçim yeni kapsamı genişletir." },
  { legacySkillId: "T.Y.5.13.clear-sentence", pilotSkillIds: ["pilot:T.Y.5.13:redundancy-contradiction"], relation: "subset-of", rationale: "Gereksiz/çelişen sözcükleri düzeltme, yazıda söz varlığını uygun kullanmanın dar bir uygulamasıdır." },
  { legacySkillId: "teacher-skill:T.Y.5.13/a", pilotSkillIds: ["pilot:T.Y.5.13:selection"], relation: "equivalent", rationale: "Yazı için söz varlığı seçme davranışı korunup amaç/hedef kitleyle somutlaştırılmıştır." },
  { legacySkillId: "teacher-skill:T.Y.5.13/b", pilotSkillIds: ["pilot:T.Y.5.13:semantic-use", "pilot:T.Y.5.13:homonym-use", "pilot:T.Y.5.13:idiom-use", "pilot:T.Y.5.13:word-groups", "pilot:T.Y.5.13:redundancy-contradiction", "pilot:T.Y.5.13:turkish-equivalent"], relation: "refined-into", rationale: "Bağlama uygun yazılı kullanım ayrı söz varlığı grupları ve anlatım sorunlarına göre ayrıştırılmıştır." },
  { legacySkillId: "teacher-skill:T.K.5.8:breath-articulation", pilotSkillIds: ["pilot:T.K.5.8:breath", "pilot:T.K.5.8:articulation"], relation: "refined-into", rationale: "Birleşik eski beceri nefes kontrolü ve boğumlama için ayrı davranışlara ayrılmıştır." },
  { legacySkillId: "teacher-skill:T.K.5.8:pronunciation", pilotSkillIds: ["pilot:T.K.5.8:pronunciation"], relation: "equivalent", rationale: "Telaffuz becerisinin eski ölçülebilir kapsamı korunmuştur." },
  { legacySkillId: "teacher-skill:T.K.5.8:voice-prosody", pilotSkillIds: ["pilot:T.K.5.8:volume", "pilot:T.K.5.8:pausing-intonation"], relation: "refined-into", rationale: "Ses şiddeti, duraklama ve tonlama görevle ilgili kanıtlara göre ayrılmıştır." },
];

export function validateGradeFivePilot(): string[] {
  const errors: string[] = [];
  const pilotCodes = new Set(["T.O.5.8", "T.O.5.20", "T.Y.5.13", "T.K.5.8"]);
  const oldSkillIds = new Set([
    ...teacherDesignedGradeFiveSkills.map((skill) => skill.id),
    ...legacyOutcomeSkillProfiles.flatMap((entry) => entry.skills.map((skill) => skill.id)),
  ]);
  const oldTaskIds = new Set(teacherDesignedGradeFiveTaskDesigns.map((design) => design.id));
  const officialComponentIds = new Set(officialGradeFiveOutcomes.flatMap((outcome) => outcome.processComponents.map((component) => component.id)));
  const skillIds = new Set(gradeFivePilotSkills.map((skill) => skill.id));
  const taskIds = new Set(gradeFivePilotTaskDrafts.map((item) => item.id));

  if (new Set(gradeFivePilotSkills.map((skill) => skill.id)).size !== gradeFivePilotSkills.length) errors.push("Pilot beceri kimliği yineleniyor.");
  if (new Set(gradeFivePilotTaskDrafts.map((item) => item.id)).size !== gradeFivePilotTaskDrafts.length) errors.push("Pilot görev kimliği yineleniyor.");
  if (gradeFivePilotSkills.some((skill) => !pilotCodes.has(skill.outcomeCode)) || gradeFivePilotTaskDrafts.some((item) => !pilotCodes.has(item.outcomeCode))) errors.push("Pilot kapsamı dışındaki bir çıktı değiştiriliyor.");
  if (teacherDesignedGradeFiveSkills.length !== 195 || teacherDesignedGradeFiveTaskDesigns.length !== 975) errors.push("Mevcut 195 beceri/975 görev tabanı değişmiş.");
  if (gradeFivePilotTaskDrafts.some((item) => oldTaskIds.has(item.id)) || gradeFivePilotSkills.some((skill) => oldSkillIds.has(skill.id))) errors.push("Pilot kaydı mevcut kimlikle çakışıyor.");

  for (const skill of gradeFivePilotSkills) {
    if (skill.taskIds.length < 5 || skill.taskIds.some((id) => !taskIds.has(id))) errors.push(skill.id + ": beş görev bağlantısı eksik.");
    if (!skill.measurableBehavior.trim()) errors.push(skill.id + ": davranış tanımı boş.");
    if (skill.assessmentAnchor === "process-component" && (!skill.sourceProcessComponentIds.length || skill.sourceProcessComponentIds.some((id) => !officialComponentIds.has(id)))) errors.push(skill.id + ": resmî süreç bileşeni bağı geçersiz.");
    if (skill.assessmentAnchor === "learning-outcome" && skill.sourceProcessComponentIds.length) errors.push(skill.id + ": bileşensiz çıktı yapay bileşen almış.");
  }
  for (const blueprint of gradeFivePilotTaskDrafts) {
    if (!skillIds.has(blueprint.pilotSkillId) || !gradeFivePilotSkills.find((skill) => skill.id === blueprint.pilotSkillId)?.taskIds.includes(blueprint.id)) errors.push(blueprint.id + ": beceri bağı geçersiz.");
    if (!blueprint.instructionTemplate.trim() || !blueprint.templateSlots.length || !blueprint.expectedStudentBehavior.trim() || !blueprint.evaluationEvidence.length || !blueprint.scoringCriteria.length) errors.push(blueprint.id + ": yönerge/şablon alanı/kanıt/değerlendirme bağı eksik.");
    if (blueprint.responseFormatIds.length !== blueprint.responseVariants.length) errors.push(blueprint.id + ": cevap biçimi varyantı eksik.");
    if (blueprint.scoringCriteria.reduce((sum, criterion) => sum + criterion.weight, 0) !== 100) errors.push(blueprint.id + ": görev puanlama ağırlığı 100 değil.");
    if (blueprint.responseVariants.some((variant) => variant.scoringCriteria.reduce((sum, criterion) => sum + criterion.weight, 0) !== 100)) errors.push(blueprint.id + ": cevap biçimi varyantının puanlaması 100 değil.");
    for (const componentId of blueprint.sourceProcessComponentIds) {
      if (!gradeFivePilotSkills.find((skill) => skill.id === blueprint.pilotSkillId)?.sourceProcessComponentIds.includes(componentId)) errors.push(blueprint.id + ": ilgisiz süreç bileşeni var.");
    }
    if (blueprint.outcomeCode === "T.K.5.8") {
      if (blueprint.ordinaryPaperQuestionEligible || !blueprint.speechModes?.length || !blueprint.performanceCriteria?.length) errors.push(blueprint.id + ": sözlü performans kip/ölçütü eksik.");
      if (blueprint.speechModes?.some((mode) => !officialGradeFiveOutcomes.find((outcome) => outcome.code === blueprint.outcomeCode)?.communicationModes?.includes(mode))) errors.push(blueprint.id + ": konuşma kipi resmî işaretle uyuşmuyor.");
    }
    if (blueprint.outcomeCode === "T.O.5.20" && blueprint.supportingLanguageStructureIds?.some((id) => id.startsWith("DYS."))) errors.push(blueprint.id + ": DYS bağımsız hedef gibi doğrudan eşlenemez.");
  }
  for (const relation of pilotLegacySkillRelations) {
    if (!oldSkillIds.has(relation.legacySkillId) && !["teacher-skill:T.K.5.8:breath-articulation", "teacher-skill:T.K.5.8:pronunciation", "teacher-skill:T.K.5.8:voice-prosody"].includes(relation.legacySkillId)) errors.push(relation.legacySkillId + ": eski kimlik bulunamadı.");
    if (!relation.pilotSkillIds.length || relation.pilotSkillIds.some((id) => !skillIds.has(id))) errors.push(relation.legacySkillId + ": pilot eşdeğerlik hedefi bulunamadı.");
  }
  for (const skill of gradeFivePilotSkills) {
    const tasks = gradeFivePilotTaskDrafts.filter((item) => item.pilotSkillId === skill.id);
    if (tasks.length < 5) errors.push(skill.id + ": en az beş pilot görev şablonu yok.");
    if (new Set(tasks.map((item) => item.material.kind)).size < 5) errors.push(skill.id + ": beş materyal yaklaşımı ayrışmıyor.");
    if (new Set(tasks.map((item) => item.mentalOperation)).size < 5) errors.push(skill.id + ": beş zihinsel işlem ayrışmıyor.");
    if (new Set(tasks.map((item) => item.instructionTemplate)).size < 5) errors.push(skill.id + ": görev yönergeleri ayrışmıyor.");
    if (new Set(tasks.map((item) => item.expectedStudentBehavior)).size < 5) errors.push(skill.id + ": beklenen öğrenci davranışı ayrışmıyor.");
    if (new Set(tasks.map((item) => item.evaluationEvidence.at(-1))).size < 5) errors.push(skill.id + ": değerlendirme kanıtı görev/beceriye göre ayrışmıyor.");
  }
  if (officialGradeFiveLanguageStructures.length !== 17 || officialGradeFiveLanguageStructures.some((item) => item.independentlyAssessed)) errors.push("Ek 1 DYS kayıtları bağımsız ölçme hedefi hâline gelmiş.");
  return errors;
}

export const gradeFiveQuestionVarietyPilot = {
  version: 1 as const,
  status: "pilot-overlay" as const,
  preservedBaseSkillCount: teacherDesignedGradeFiveSkills.length,
  preservedBaseTaskCount: teacherDesignedGradeFiveTaskDesigns.length,
  outcomeCodes: ["T.O.5.8", "T.O.5.20", "T.Y.5.13", "T.K.5.8"],
  skills: gradeFivePilotSkills,
  taskTemplates: gradeFivePilotTaskDrafts,
  legacyRelations: pilotLegacySkillRelations,
  independentLanguageStructureTargets: 0 as const,
};