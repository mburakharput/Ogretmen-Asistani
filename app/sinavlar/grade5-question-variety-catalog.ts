import {
  officialGradeFiveOutcomes,
  officialGradeFiveProcessComponents,
  type AssessmentContext,
  type OfficialGradeFiveOutcome,
  type SpeechMode,
} from "./meb-2026-official-catalog";

export type ExamType = "written" | "listening-viewing" | "speaking";
export type EvaluationEnvironment =
  | "written-task"
  | "listening-station"
  | "speaking-performance"
  | "reading-aloud-station"
  | "process-observation";
export type ScoringApproach =
  | "analytic-rubric"
  | "answer-key-and-evidence"
  | "process-observation-checklist"
  | "analytic-performance-rubric";

export type AnswerArea = {
  kind: string;
  fields: Array<{ id: string; label: string; required: boolean }>;
  minWords?: number;
  minItems?: number;
  maxCharacters?: number;
  minSentences?: number;
  interaction?: "text-entry" | "table" | "annotation" | "live-performance" | "media-response" | "process-log";
};

export type ResponseFormatDefinition = {
  id: string;
  label: string;
  expectedAnswer: string;
  instructionChange: string;
  answerArea: AnswerArea;
  scoringCriteria: string[];
};

export type TeacherDesignedOutcomeSkill = {
  id: string;
  layer: "teacher-designed";
  outcomeCode: string;
  assessmentContext: AssessmentContext;
  targetProcessComponentIds: string[];
  assessmentAnchor: "process-component" | "learning-outcome";
  name: string;
  measurableBehavior: string;
  requiresProcessObservation: boolean;
  requiresMultipleApplications: boolean;
  eligibleSpeechModes?: SpeechMode[];
};

export type ResponseVariant = {
  responseFormatId: string;
  instruction: string;
  expectedAnswer: string;
  scoringApproach: ScoringApproach;
  scoringCriteria: Array<{ criterion: string; weight: number }>;
  answerArea: AnswerArea;
};

export type QuestionTaskDesign = {
  id: string;
  layer: "teacher-designed";
  outcomeCode: string;
  skillId: string;
  processComponentIds: string[];
  taskArchetypeId: string;
  description: string;
  exampleInstruction: string;
  suitableExamTypes: ExamType[];
  speechMode?: SpeechMode;
  responseFormatIds: string[];
  responseVariants: ResponseVariant[];
  material: { kind: string; requirement: string; requiresAudioOrVideo: boolean };
  mentalOperation: string;
  taskStructure: string;
  evaluationEnvironment: EvaluationEnvironment;
  scoringApproach: ScoringApproach;
  requiresProcessObservation: boolean;
  requiresMultipleApplications: boolean;
  ordinaryPaperQuestionEligible: boolean;
  varietyFingerprint: string;
};

const responseFormatCatalog: ResponseFormatDefinition[] = [
  {
    id: "short-open",
    label: "Kısa açık uçlu cevap",
    expectedAnswer: "Hedef davranışı doğrudan gösteren, kısa ve tek anlamlı yanıt.",
    instructionChange: "Yanıtınızı tek bir kısa cümleyle yazınız.",
    answerArea: { kind: "single-line-text", fields: [{ id: "answer", label: "Yanıt", required: true }], maxCharacters: 280, interaction: "text-entry" },
    scoringCriteria: ["Hedef davranışın doğru gösterilmesi", "Yanıtın materyalle tutarlı olması", "Yanıtın açık ve anlaşılır olması"],
  },
  {
    id: "long-open",
    label: "Uzun açık uçlu cevap",
    expectedAnswer: "Birden fazla ilgili düşünceyi açıklayan, bağlantılı ve gerekçeli yanıt.",
    instructionChange: "Yanıtınızı düşünce basamaklarını açıklayan en az dört cümleyle yazınız.",
    answerArea: { kind: "long-text", fields: [{ id: "answer", label: "Açıklamanız", required: true }], minWords: 45, minSentences: 4, interaction: "text-entry" },
    scoringCriteria: ["Hedef davranışın kapsamlı uygulanması", "Açıklamanın tutarlılığı", "İstenen ayrıntıların tamamlanması"],
  },
  {
    id: "evidence-justified",
    label: "Gerekçeli/kanıtlı cevap",
    expectedAnswer: "Bir yargı veya seçim ile bunu destekleyen somut kanıt ve gerekçe.",
    instructionChange: "Seçiminizi/yargınızı yazınız; ardından materyalden kanıt gösterip gerekçenizi açıklayınız.",
    answerArea: { kind: "claim-evidence-reason", fields: [{ id: "claim", label: "Yargı veya seçim", required: true }, { id: "evidence", label: "Materyalden kanıt", required: true }, { id: "reason", label: "Gerekçe", required: true }], interaction: "text-entry" },
    scoringCriteria: ["Yargı/seçimin uygunluğu", "Kanıtın materyalden doğru seçilmesi", "Kanıt ile gerekçe arasındaki bağ"],
  },
  {
    id: "bullet-list",
    label: "Maddeler hâlinde cevap",
    expectedAnswer: "Bir ölçüte göre sıralanmış veya gruplanmış en az iki kısa madde.",
    instructionChange: "Yanıtınızı numaralı veya madde işaretli en az iki unsurla veriniz.",
    answerArea: { kind: "repeatable-list", fields: [{ id: "items", label: "Maddeler", required: true }], minItems: 2, interaction: "text-entry" },
    scoringCriteria: ["İlgili unsurların seçilmesi", "Maddelerin istenen ölçüte uyması", "Listenin eksiksizliği"],
  },
  {
    id: "table-entry",
    label: "Tabloya yazma",
    expectedAnswer: "Bilgi veya kanıtların önceden tanımlı sütunlara uygun yerleştirilmesi.",
    instructionChange: "Bilgileri ölçüt, kanıt ve sonuç sütunlarını kullanarak tabloya yerleştiriniz.",
    answerArea: { kind: "structured-table", fields: [{ id: "rows", label: "Ölçüt / kanıt / sonuç", required: true }], minItems: 2, interaction: "table" },
    scoringCriteria: ["Bilginin doğru sütuna yerleştirilmesi", "Sütunlar arasındaki ilişkinin kurulması", "Tablonun tamamlanması"],
  },
  {
    id: "paragraph",
    label: "Metin/paragraf oluşturma",
    expectedAnswer: "Amaca ve hedef kitleye uygun, bağlantılı bir paragraf veya kısa metin.",
    instructionChange: "Belirtilen amaç ve hedef kitleyi gözeterek bağlantılı bir paragraf oluşturunuz.",
    answerArea: { kind: "rich-text", fields: [{ id: "draft", label: "Paragrafınız", required: true }], minWords: 50, minSentences: 4, interaction: "text-entry" },
    scoringCriteria: ["Hedef davranışın metinde görünür olması", "İçerik ve yapı tutarlılığı", "Amaç ve hedef kitleye uygunluk"],
  },
  {
    id: "text-completion",
    label: "Metni tamamlama",
    expectedAnswer: "Verilen başlangıç veya boşlukları anlam ve yapı bütünlüğünü koruyarak tamamlama.",
    instructionChange: "Verilen bölümü, metnin anlam ve düşünce akışını koruyarak tamamlayınız.",
    answerArea: { kind: "completion-fields", fields: [{ id: "completion", label: "Tamamlanan bölüm", required: true }], minSentences: 3, interaction: "text-entry" },
    scoringCriteria: ["Tamamlamanın verilen bağlamla tutarlılığı", "Hedef davranışın kullanılması", "Metin bütünlüğünün korunması"],
  },
  {
    id: "text-rewrite",
    label: "Metni yeniden yazma",
    expectedAnswer: "İstenen ölçüt veya yeni koşula göre anlamı koruyarak düzenlenmiş metin.",
    instructionChange: "Verilen metni yeni koşula göre yeniden yazınız; değiştirdiğiniz bölümleri koruyunuz.",
    answerArea: { kind: "source-and-revision", fields: [{ id: "revision", label: "Yeni metin", required: true }, { id: "changes", label: "Yaptığınız değişiklikler", required: true }], minSentences: 3, interaction: "text-entry" },
    scoringCriteria: ["Düzenlemenin istenen ölçütü karşılaması", "Anlam ve bağlamın korunması", "Değişikliklerin tutarlı olması"],
  },
  {
    id: "visual-annotation",
    label: "Görsel veya şema üzerinde cevap",
    expectedAnswer: "İşaretlenmiş, etiketlenmiş veya düzenlenmiş görsel/şema ve gerekli kısa açıklama.",
    instructionChange: "Kanıt veya ilişkileri görsel/şema üzerinde işaretleyip etiketleyiniz.",
    answerArea: { kind: "annotatable-visual", fields: [{ id: "annotations", label: "İşaretler ve etiketler", required: true }, { id: "note", label: "Kısa açıklama", required: false }], interaction: "annotation" },
    scoringCriteria: ["İşaretlerin doğru unsurlara yönelmesi", "Etiketlerin ilişkiyi doğru göstermesi", "Görsel açıklamanın anlaşılır olması"],
  },
  {
    id: "oral-performance",
    label: "Sözlü cevap ve performans",
    expectedAnswer: "Konuşma amacı, hedef kitle ve resmî sözlü üretim/etkileşim kipine uygun performans.",
    instructionChange: "Görevi sözlü olarak gerçekleştiriniz; öğretmen performansı ölçütlere göre gözlemleyecektir.",
    answerArea: { kind: "live-or-recorded-performance", fields: [{ id: "performance", label: "Sözlü performans", required: true }], interaction: "live-performance" },
    scoringCriteria: ["Hedef becerinin sözlü performansta gösterilmesi", "İçerik ve iletişim amacına uygunluk", "Anlaşılır ve etkili sunum/etkileşim"],
  },
  {
    id: "listening-based",
    label: "Dinleme materyaline dayalı cevap",
    expectedAnswer: "Ses/video materyalinden alınan kanıtla desteklenen yanıt veya ürün.",
    instructionChange: "Ses/video materyalini dinleyip/izleyiniz; yanıtınızı yalnızca bu materyaldeki kanıtlarla oluşturunuz.",
    answerArea: { kind: "media-and-response", fields: [{ id: "evidence", label: "Materyalden kanıt", required: true }, { id: "response", label: "Yanıt", required: true }], interaction: "media-response" },
    scoringCriteria: ["Materyalin doğru anlaşılması", "Yanıtın materyal kanıtına dayanması", "İstenen işlemin doğru tamamlanması"],
  },
  {
    id: "process-log",
    label: "Süreç gözlemi ve öz değerlendirme",
    expectedAnswer: "Birden fazla uygulamadan süreç kanıtı, öz değerlendirme ve sonraki adım.",
    instructionChange: "Uygulama basamaklarınızı kaydediniz; son denemeden sonra kanıta dayalı bir öz değerlendirme ve gelişim hedefi yazınız.",
    answerArea: { kind: "multi-stage-process-log", fields: [{ id: "attempts", label: "Uygulama kayıtları", required: true }, { id: "reflection", label: "Öz değerlendirme", required: true }, { id: "nextStep", label: "Sonraki adım", required: true }], minItems: 2, interaction: "process-log" },
    scoringCriteria: ["Süreç kanıtlarının yeterliliği", "Öz değerlendirmenin kanıtla tutarlılığı", "Sonraki adımın hedefe uygunluğu"],
  },
];

type TaskPattern = {
  id: string;
  description: string;
  taskStructure: string;
  materialKind: string;
  materialRequirement: string;
  mentalOperation: string;
  exampleInstruction: string;
  responseFormatIds: string[];
  evaluationEnvironment: EvaluationEnvironment;
  scoringApproach: ScoringApproach;
  requiresProcessObservation?: boolean;
  requiresMultipleApplications?: boolean;
  requiresAudioOrVideo?: boolean;
};

const writtenPatterns: TaskPattern[] = [
  { id: "source-markup", description: "Kaynak üzerindeki işaretlerden kanıt haritası çıkarma.", taskStructure: "annotate-and-link-evidence", materialKind: "metin-veya-görsel-kaynak", materialRequirement: "Öğrenci için kısa bir metin, görsel veya birlikte sunulmuş kaynak paketi.", mentalOperation: "kanıt-bulma-ve-hedef-davranışla-ilişkilendirme", exampleInstruction: "Kaynakta ilgili bulguları işaretleyiniz; her işaretin yanına bulgunun neyi gösterdiğini yazınız.", responseFormatIds: ["short-open", "evidence-justified", "visual-annotation"], evaluationEnvironment: "written-task", scoringApproach: "analytic-rubric" },
  { id: "diagnose-and-repair", description: "Örnek öğrenci yanıtındaki sorunları belirleyip düzeltme.", taskStructure: "diagnose-then-revise", materialKind: "hatalı-örnek-yanıt", materialRequirement: "Hedef davranışta bir veya daha fazla belirgin hata/eksiklik içeren örnek ürün.", mentalOperation: "hata-tanıma-ve-düzeltme", exampleInstruction: "Örnek yanıttaki hedef davranışın eksik veya tutarsız olduğu yeri bulunuz; yanıtı düzelterek gerekçenizi ekleyiniz.", responseFormatIds: ["text-rewrite", "long-open"], evaluationEnvironment: "written-task", scoringApproach: "analytic-rubric" },
  { id: "compare-and-organize", description: "Birden fazla örneği ölçütlere göre karşılaştırıp yapılandırma.", taskStructure: "paired-case-matrix", materialKind: "karşılaştırmalı-iki-örnek", materialRequirement: "Aynı hedef davranışı farklı biçimde gösteren iki kısa metin, görsel veya öğrenci ürünü.", mentalOperation: "karşılaştırma-ve-ölçüte-göre-sınıflandırma", exampleInstruction: "İki örneği verilen ölçüte göre karşılaştırınız; bulguları tabloya yerleştirip hangi örneğin hedefe daha uygun olduğunu belirtiniz.", responseFormatIds: ["table-entry", "bullet-list"], evaluationEnvironment: "written-task", scoringApproach: "analytic-rubric" },
  { id: "constraint-switch", description: "Koşul değiştiğinde önceki kararı veya ürünü uyarlama.", taskStructure: "change-one-constraint", materialKind: "değişen-koşullu-senaryo", materialRequirement: "Başlangıç koşulları ve sonradan değişen tek bir amaç, süre, hedef kitle veya ölçüt.", mentalOperation: "koşul-değişikliğine-göre-uyarlama", exampleInstruction: "Yeni koşul kartını okuyunuz; önceki seçiminizi/ürününüzü gözden geçirip neyi neden değiştirdiğinizi gösteriniz.", responseFormatIds: ["short-open", "long-open", "text-rewrite"], evaluationEnvironment: "written-task", scoringApproach: "analytic-rubric" },
  { id: "transfer-product", description: "Beceriyi yeni bir amaç veya hedef kitle için ürüne aktarma.", taskStructure: "authentic-transfer-product", materialKind: "yeni-amaç-ve-hedef-kitle-kartı", materialRequirement: "Önceki örneklerden farklı bağlam, amaç ve hedef kitle içeren görev kartı.", mentalOperation: "yeni-bağlama-aktarma-ve-ürün-oluşturma", exampleInstruction: "Yeni bağlam ve hedef kitleye uygun bir ürün oluşturunuz; hedef davranışı ürününüzde görünür kılınız.", responseFormatIds: ["paragraph", "text-completion"], evaluationEnvironment: "written-task", scoringApproach: "analytic-rubric" },
];

const writtenProcessPatterns: TaskPattern[] = [
  { id: "plan-and-predict", description: "Üretim/okuma öncesi plan ve strateji seçimini kaydetme.", taskStructure: "pre-task-plan-and-choice", materialKind: "amaç-süre-kaynak-kartı", materialRequirement: "Amaç, süre, kaynak veya hedef kitle kısıtları belirgin bir planlama kartı.", mentalOperation: "koşulları-çözümleme-ve-planlama", exampleInstruction: "Uygulamaya başlamadan önce amacınızı ve koşulları inceleyiniz; seçeceğiniz yolu ve seçiminizin nedenini kaydediniz.", responseFormatIds: ["table-entry", "process-log"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "checkpoint-observation", description: "Gerçek uygulama sırasında strateji ve ilerlemeyi gözlemleme.", taskStructure: "live-checkpoints-and-evidence", materialKind: "basamaklı-uygulama-materyali", materialRequirement: "En az iki aşamada ilerleyen metin, konuşma veya yazma görevi ve gözlem çizelgesi.", mentalOperation: "uygulama-izleme-ve-kanıt-kaydetme", exampleInstruction: "Görevi iki aşamada tamamlayınız; her aşamadaki seçiminizi ve ortaya çıkan kanıtı çizelgeye kaydediniz.", responseFormatIds: ["process-log", "bullet-list"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "adapt-after-obstacle", description: "Engel veya yeni bilgi sonrası yöntemi değiştirme.", taskStructure: "mid-task-obstacle-and-adaptation", materialKind: "beklenmedik-engel-karti", materialRequirement: "İlk denemeden sonra verilen yeni bir bilgi, erişim engeli veya anlam güçlüğü.", mentalOperation: "güçlüğü-tanıma-ve-yöntemi-uyarlama", exampleInstruction: "Yeni engel kartını aldıktan sonra çalışmaya devam ediniz; değiştirdiğiniz adımı ve bunun sonucunu açıklayınız.", responseFormatIds: ["process-log", "evidence-justified"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "peer-observation", description: "Akran gözlemi ve ölçütlü geri bildirimle ürünü geliştirme.", taskStructure: "peer-observe-feedback-revise", materialKind: "akran-ürünü-ve-rubrik", materialRequirement: "Bir akran ürünü, ortak gözlem ölçütleri ve düzeltme için ikinci deneme.", mentalOperation: "ölçüte-göre-değerlendirme-ve-iyileştirme", exampleInstruction: "Akran ürününü ölçütlere göre gözlemleyiniz; kanıta dayalı bir öneri verip kendi ikinci denemenizde bir gelişim hedefi uygulayınız.", responseFormatIds: ["evidence-justified", "text-rewrite"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "portfolio-goal", description: "Birden fazla denemeyi karşılaştırıp sonraki hedefi belirleme.", taskStructure: "multi-attempt-portfolio-review", materialKind: "iki-uygulama-kaydi-ve-öz-değerlendirme", materialRequirement: "Aynı beceri için farklı zamanlarda yapılmış en az iki ürün veya performans kaydı.", mentalOperation: "gelişimi-karşılaştırma-ve-hedef-belirleme", exampleInstruction: "İki uygulama kaydınızı karşılaştırınız; güçlü yönünüzü, gelişim kanıtınızı ve sonraki çalışmanız için ölçülebilir bir hedef yazınız.", responseFormatIds: ["process-log", "long-open"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
];

const listeningPatterns: TaskPattern[] = [
  { id: "segmented-replay", description: "Ses/video bölümlerini duraklatarak kanıt toplama.", taskStructure: "listen-pause-record-resume", materialKind: "bölümlere-ayrılmış-ses-veya-video", materialRequirement: "En az üç anlamlı bölümde durdurulabilen ses/video kaydı ve yeniden dinleme/izleme olanağı.", mentalOperation: "bölüm-bazlı-dinleme-ve-kanıt-seçme", exampleInstruction: "Kaydı bölüm bölüm dinleyiniz/izleyiniz; her durakta hedef davranışla ilgili kanıtı kaydedip son bölümde bulgularınızı birleştiriniz.", responseFormatIds: ["listening-based", "table-entry"], evaluationEnvironment: "listening-station", scoringApproach: "answer-key-and-evidence", requiresAudioOrVideo: true },
  { id: "paired-recordings", description: "İki ses/video kaydını ortak ölçüte göre karşılaştırma.", taskStructure: "paired-clip-comparison", materialKind: "iki-karşılaştırılabilir-ses-video", materialRequirement: "Aynı tema veya amaç çevresinde farklı içerik/konuşmacı içeren iki kayıt.", mentalOperation: "dinleme-kanıtlarını-karşılaştırma", exampleInstruction: "İki kaydı ayrı ayrı dinleyiniz/izleyiniz; ortak ölçüte göre benzerlik ve farklılıkları kanıtlarıyla tabloya aktarınız.", responseFormatIds: ["listening-based", "table-entry", "evidence-justified"], evaluationEnvironment: "listening-station", scoringApproach: "analytic-rubric", requiresAudioOrVideo: true },
  { id: "audio-transcript-audit", description: "Dinlenen kayıt ile eşlik eden yazılı/görsel kaynağı denetleme.", taskStructure: "audio-transcript-mismatch-audit", materialKind: "ses-kaydi-ve-uyuşmazlık-içeren-transkript", materialRequirement: "Kaydı doğru yansıtan ve bir noktada kayıttan ayrılan transkript veya görsel özet.", mentalOperation: "dinleyerek-uyuşmazlık-bulma-ve-düzeltme", exampleInstruction: "Kaydı dinlerken/izlerken transkripti izleyiniz; uyuşmayan bölümü bulun, kayıttan kanıtla düzeltiniz.", responseFormatIds: ["listening-based", "text-rewrite"], evaluationEnvironment: "listening-station", scoringApproach: "answer-key-and-evidence", requiresAudioOrVideo: true },
  { id: "sound-visual-map", description: "Ses/video ile görsel göstergeler arasındaki anlam ilişkisini kurma.", taskStructure: "audio-visual-evidence-map", materialKind: "ses-video-ve-görsel-seçenekleri", materialRequirement: "Bir ses/video kaydı ile eşleşen ve çeldirici görsel/şema seçenekleri.", mentalOperation: "işitsel-görsel-ipuçlarını-bütünleştirme", exampleInstruction: "Kayıttaki ipuçlarını ilgili görsel/şema üzerinde işaretleyiniz; seçiminizi kayıttan bir kanıtla destekleyiniz.", responseFormatIds: ["listening-based", "visual-annotation"], evaluationEnvironment: "listening-station", scoringApproach: "analytic-rubric", requiresAudioOrVideo: true },
  { id: "listen-and-transform", description: "Dinlenen/izlenen içeriği başka bir yapı veya amaca aktarma.", taskStructure: "listen-synthesize-for-new-purpose", materialKind: "yeni-hedef-kitleli-ses-video", materialRequirement: "Daha önce kullanılmamış kayıt ve farklı bir hedef kitle/amaç kartı.", mentalOperation: "dinleme-sentezi-ve-bağlama-aktarma", exampleInstruction: "Kaydı dinleyip/izleyiniz; önemli kanıtları seçerek yeni hedef kitle için istenen ürünü hazırlayınız.", responseFormatIds: ["listening-based", "paragraph", "bullet-list"], evaluationEnvironment: "listening-station", scoringApproach: "analytic-rubric", requiresAudioOrVideo: true },
];

const listeningProcessPatterns: TaskPattern[] = [
  { id: "pre-listening-plan", description: "Dinleme amacı ve koşullarına göre strateji seçme.", taskStructure: "pre-listening-choice-and-reason", materialKind: "dinleme-amacı-süre-kaynak-kartı", materialRequirement: "Bir amaç, ilgi/ihtiyaç, süre ve erişilebilir dinleme stratejileri kartı ile ardından kullanılacak kayıt.", mentalOperation: "dinleme-koşullarını-çözümleyip-strateji-seçme", exampleInstruction: "Kaydı açmadan önce amaç ve koşulları inceleyiniz; kullanacağınız dinleme/izleme yolunu seçip nedenini kaydediniz, ardından seçiminizi kayıt üzerinde deneyiniz.", responseFormatIds: ["listening-based", "process-log", "evidence-justified"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresAudioOrVideo: true, requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "listen-strategy-trial", description: "Aynı içeriği iki stratejiyle deneyip sonuçları karşılaştırma.", taskStructure: "two-strategy-listening-trial", materialKind: "iki-parçalı-ses-video-ve-strateji-kartları", materialRequirement: "Benzer uzunlukta iki kayıt bölümü ve uygulanabilir iki ayrı dinleme/izleme stratejisi.", mentalOperation: "strateji-uygulama-ve-sonuç-karşılaştırma", exampleInstruction: "İki bölümde farklı stratejiler deneyiniz; hatırladığınız/çıkardığınız kanıtları karşılaştırıp hangisinin amaca daha uygun olduğunu belirtiniz.", responseFormatIds: ["listening-based", "table-entry", "process-log"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresAudioOrVideo: true, requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "replay-and-adapt", description: "Anlama güçlüğünde yeniden dinleyip strateji değiştirme.", taskStructure: "difficulty-replay-strategy-change", materialKind: "anlam-güçlüğü-içeren-ses-video", materialRequirement: "İlk dinlemede bir noktası anlaşılmayacak biçimde seçilmiş kayıt ve tekrar dinleme olanağı.", mentalOperation: "güçlüğü-fark-etme-yeniden-dinleme-ve-uyarlama", exampleInstruction: "Anlamadığınız noktayı işaretleyiniz; uygun bir stratejiyle ilgili bölümü yeniden dinleyip değişikliğin işe yarayıp yaramadığını kanıtla açıklayınız.", responseFormatIds: ["listening-based", "process-log"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresAudioOrVideo: true, requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "listener-observation", description: "Dinleme davranışını gözlem ölçütleriyle kaydetme.", taskStructure: "observer-checklist-and-retry", materialKind: "dinleyici-gözlem-çizelgesi-ve-ikinci-kayıt", materialRequirement: "Öğrencinin dinleme adımlarını izleyen gözlem çizelgesi ve karşılaştırılabilir ikinci kayıt.", mentalOperation: "süreç-gözlemi-ve-hedefli-iyileştirme", exampleInstruction: "Dinleme sırasında gözlem çizelgesini doldurunuz; geri bildirimden sonra ikinci kayıtta bir davranışı iyileştirip kanıtı kaydediniz.", responseFormatIds: ["process-log", "listening-based"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresAudioOrVideo: true, requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "listening-portfolio", description: "Farklı dinleme görevlerindeki strateji gelişimini değerlendirme.", taskStructure: "multi-recording-listening-portfolio", materialKind: "farklı-amaçlarda-iki-veya-daha-fazla-kayıt", materialRequirement: "Farklı amaç veya türde en az iki ses/video görevi ve önceki dinleme kayıtları.", mentalOperation: "uygulamalar-arası-gelişim-analizi-ve-hedef", exampleInstruction: "Farklı amaçlardaki kayıtlarınızı ve kanıtlarınızı karşılaştırınız; etkili stratejinizi ve sonraki dinleme için hedefinizi belirleyiniz.", responseFormatIds: ["listening-based", "process-log", "long-open"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresAudioOrVideo: true, requiresProcessObservation: true, requiresMultipleApplications: true },
];

const speakingPatterns: TaskPattern[] = [
  { id: "role-card-exchange", description: "Amaç ve rollerle sözlü etkileşim yürütme.", taskStructure: "paired-role-card-exchange", materialKind: "iki-taraflı-rol-kartları", materialRequirement: "Farklı bilgi veya amaçlara sahip iki konuşmacı için tamamlayıcı rol kartları.", mentalOperation: "soru-cevap-ve-bağlama-uygun-tepki", exampleInstruction: "Rol kartınızdaki amacı gerçekleştirmek için eşinizle konuşunuz; konuşmayı başlatıp sürdürünüz ve uygun biçimde sonlandırınız.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "speaking-performance", scoringApproach: "analytic-performance-rubric" },
  { id: "impromptu-prompt", description: "Beklenmedik çıkış noktasından hazırlıksız sözlü üretim.", taskStructure: "timed-impromptu-from-prompt", materialKind: "rastgele-seçilen-görsel-nesne-olay-kartı", materialRequirement: "Öğrencinin önceden bilmediği görsel, nesne, rol veya kısa olay kartı.", mentalOperation: "anlık-planlama-ve-sözlü-üretim", exampleInstruction: "Kartı gördükten sonra kısa hazırlık süresinde düşüncelerinizi düzenleyiniz ve verilen süre içinde hazırlıksız konuşma yapınız.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "speaking-performance", scoringApproach: "analytic-performance-rubric" },
  { id: "visual-supported-talk", description: "Görsel/çoklu ortam ögesiyle yapılandırılmış sözlü sunum.", taskStructure: "visual-supported-mini-presentation", materialKind: "görsel-veri-şeması-veya-nesne", materialRequirement: "Konuşma amacına hizmet eden, incelenebilir bir görsel, tablo, grafik veya nesne.", mentalOperation: "görsel-kanıtı-sözlü-anlatıma-dönüştürme", exampleInstruction: "Materyaldeki ilgili unsurları seçiniz; bunları amaca uygun bir sözlü sunumda açıklayıp görselle ilişkilendiriniz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "speaking-performance", scoringApproach: "analytic-performance-rubric" },
  { id: "evidence-discussion", description: "Farklı görüşleri kanıtlarla tartışma veya karşılaştırma.", taskStructure: "evidence-backed-discussion-round", materialKind: "karşıt-görüş-ve-kanıt-kartları", materialRequirement: "En az iki görüş ve bunları destekleyen farklı kanıtlar içeren tartışma dosyası.", mentalOperation: "görüş-karşılaştırma-ve-sözlü-gerekçelendirme", exampleInstruction: "Görüşünüzü kanıta dayandırarak açıklayınız; karşı görüşü dinleyip uygun bir sözlü yanıt veriniz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "speaking-performance", scoringApproach: "analytic-performance-rubric" },
  { id: "record-review-retry", description: "Sözlü performansı kaydedip ölçütle değerlendirerek yeniden uygulama.", taskStructure: "record-self-review-and-second-take", materialKind: "konuşma-görevi-kaydı-ve-rubrik", materialRequirement: "Ses/video kaydı alınabilen sözlü görev, açık rubrik ve ikinci uygulama süresi.", mentalOperation: "öz-değerlendirme-ve-performansı-iyileştirme", exampleInstruction: "İlk konuşmanızı kaydediniz; rubrikteki kanıtlara göre bir hedef seçip konuşmayı yeniden gerçekleştiriniz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
];

const speakingProcessPatterns: TaskPattern[] = [
  { id: "rehearse-and-adjust", description: "Prova, gözlem ve geri bildirimle konuşmayı uyarlama.", taskStructure: "plan-rehearse-feedback-revise", materialKind: "konuşma-planı-zamanlayıcı-ve-rubrik", materialRequirement: "Amaç/hedef kitle kartı, prova zamanı, gözlem formu ve ikinci performans.", mentalOperation: "planlama-prova-ve-geri-bildirimle-uyarlama", exampleInstruction: "Konuşma planınızı hazırlayınız; prova sırasında gelen geri bildirime göre bir unsuru değiştirip ikinci performansı sununuz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "audience-shift-talk", description: "Hedef kitle değişikliğine göre sözlü anlatımı dönüştürme.", taskStructure: "same-topic-two-audiences", materialKind: "iki-farklı-hedef-kitle-kartı", materialRequirement: "Aynı konu için farklı yaş, bilgi düzeyi veya amaç taşıyan iki dinleyici kartı.", mentalOperation: "hedef-kitle-analizi-ve-sözlü-uyarlama", exampleInstruction: "Aynı içeriği iki dinleyici kartına göre ayrı ayrı sununuz; dil, örnek veya açıklama tercihlerinizi açıklayınız.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "speaking-performance", scoringApproach: "analytic-performance-rubric", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "live-question-branch", description: "Dinleyici sorusuna göre konuşma akışını sürdürme.", taskStructure: "prepared-talk-with-live-branch", materialKind: "sunum-kartı-ve-dinleyici-soru-kartları", materialRequirement: "Kısa hazırlıklı konuşma konusu ve sunum sırasında çekilecek beklenmedik dinleyici soruları.", mentalOperation: "hazırlıklı-üretimden-etkileşime-geçiş", exampleInstruction: "Kısa konuşmanızı yapınız; sunum sırasında gelen soruları yanıtlayarak konuşma akışını sürdürünüz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "speaking-performance", scoringApproach: "analytic-performance-rubric", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "peer-observed-dialogue", description: "Sözlü etkileşim ölçütleriyle akran konuşmasını gözleyip ikinci turda uygulama.", taskStructure: "observe-dialogue-then-switch-roles", materialKind: "iletişim-görevi-ve-akran-gözlem-formu", materialRequirement: "İki konuşmacının bilgi alışverişi yapacağı görev ve gözlenebilir etkileşim ölçütleri.", mentalOperation: "etkileşim-gözlemi-ve-rol-değiştirerek-uygulama", exampleInstruction: "İlk turda eşinizin iletişim adımlarını gözlemleyiniz; ikinci turda rolleri değiştirip geri bildirimi uygulayınız.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "speech-portfolio-goal", description: "Farklı konuşma kayıtlarından gelişim kanıtı ve hedef çıkarma.", taskStructure: "compare-two-talks-set-goal", materialKind: "iki-konuşma-kaydı-ve-performans-rubriği", materialRequirement: "Öğrencinin iki farklı zaman/amaçtaki konuşma kaydı ve karşılaştırma rubriği.", mentalOperation: "performanslar-arası-gelişim-analizi-ve-hedef", exampleInstruction: "İki konuşma kaydınızı karşılaştırınız; gelişiminizi kanıtla açıklayıp sonraki konuşma için ölçülebilir hedef belirleyiniz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "process-observation", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
];

const readingFluencyPatterns: TaskPattern[] = [
  { id: "accuracy-passage", description: "Yeni kısa metinde sözcük doğruluğunu gözleme.", taskStructure: "first-read-accuracy-check", materialKind: "daha-önce-okunmamış-kısa-bilgi-metni", materialRequirement: "Öğrencinin ilk kez gördüğü, düzeyine uygun kısa bilgilendirici metin ve gözlem çizelgesi.", mentalOperation: "doğru-tanıma-ve-seslendirme", exampleInstruction: "Metni sesli okuyunuz; öğretmen sözcük doğruluğunu ve kendiliğinden düzeltmeleri kaydedecektir.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "reading-aloud-station", scoringApproach: "analytic-performance-rubric", requiresProcessObservation: true },
  { id: "prosody-poem", description: "Şiirde anlam ve noktalama işaretlerine uygun akıcı okuma.", taskStructure: "poem-meaning-and-prosody", materialKind: "dörtlük-ve-duygu-ipuçları", materialRequirement: "Dize/dörtlük düzeni ve anlamı destekleyen duraklama/vurgu ipuçları bulunan kısa şiir.", mentalOperation: "anlamdan-prozodi-seçme", exampleInstruction: "Şiiri sesli okuyunuz; duraklama, vurgu ve tonlamayı şiirin anlamıyla ilişkilendiriniz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "reading-aloud-station", scoringApproach: "analytic-performance-rubric", requiresProcessObservation: true },
  { id: "dialogue-roles", description: "Diyalogda noktalama, sıra ve karakter duygusunu yansıtarak okuma.", taskStructure: "dialogue-role-switch-read", materialKind: "iki-karakterli-diyalog", materialRequirement: "Farklı duygular ve konuşma amaçları içeren kısa diyalog; roller arasında geçiş.", mentalOperation: "noktalama-ve-bağlamdan-seslendirme-seçme", exampleInstruction: "Diyaloğu iki farklı rolü üstlenerek okuyunuz; ses ve duraklamayı karakterlerin amacına göre değiştiriniz.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "reading-aloud-station", scoringApproach: "analytic-performance-rubric", requiresProcessObservation: true },
  { id: "repeat-and-compare", description: "İlk ve ikinci okumayı kayıt üzerinden karşılaştırma.", taskStructure: "recorded-rereading-comparison", materialKind: "kısa-yönerge-ve-ses-kaydı", materialRequirement: "Anlamlı duraklama gerektiren kısa yönerge/metin, ses kaydı ve öz gözlem ölçütleri.", mentalOperation: "öz-izleme-ve-okuma-gelişimini-karşılaştırma", exampleInstruction: "Metni iki kez okuyup kaydediniz; ikinci okumada yaptığınız değişikliği rubrik ölçütlerinden kanıtla açıklayınız.", responseFormatIds: ["oral-performance", "process-log"], evaluationEnvironment: "reading-aloud-station", scoringApproach: "process-observation-checklist", requiresProcessObservation: true, requiresMultipleApplications: true },
  { id: "meaning-preserving-read", description: "Bilgilendirici metinde anlam birimlerini ve akışı koruyarak okuma.", taskStructure: "paragraph-boundary-and-flow-read", materialKind: "başlık-ve-paragraf-bölümlü-metin", materialRequirement: "Paragraf sınırları, noktalama ve anlam geçişleri belirgin kısa metin.", mentalOperation: "anlam-birimlerini-tanıma-ve-akıcı-seslendirme", exampleInstruction: "Metni sesli okuyunuz; anlam birimlerini, paragraf geçişlerini ve noktalama kaynaklı durakları doğru yansıtınız.", responseFormatIds: ["oral-performance"], evaluationEnvironment: "reading-aloud-station", scoringApproach: "analytic-performance-rubric", requiresProcessObservation: true },
];

const noComponentSkills: Record<string, Array<{ id: string; name: string; measurableBehavior: string; requiresProcessObservation: boolean; requiresMultipleApplications: boolean }>> = {
  "T.O.5.2": [
    { id: "accuracy", name: "Sözcük doğruluğu", measurableBehavior: "Öğrenci, yeni bir metindeki sözcükleri doğru tanır ve seslendirir.", requiresProcessObservation: true, requiresMultipleApplications: false },
    { id: "prosody", name: "Akıcılık ve prozodi", measurableBehavior: "Öğrenci, metnin anlamına uygun hız, vurgu, tonlama ve duraklamayla sesli okur.", requiresProcessObservation: true, requiresMultipleApplications: true },
  ],
  "T.K.5.8": [
    { id: "breath-articulation", name: "Nefes ve boğumlama", measurableBehavior: "Öğrenci, konuşurken nefesini kontrol eder ve sesleri anlaşılır biçimde boğumlar.", requiresProcessObservation: true, requiresMultipleApplications: true },
    { id: "pronunciation", name: "Doğru telaffuz", measurableBehavior: "Öğrenci, hedef sözcükleri anlaşılır ve doğru telaffuz eder.", requiresProcessObservation: true, requiresMultipleApplications: true },
    { id: "voice-prosody", name: "Ses düzeyi ve tonlama", measurableBehavior: "Öğrenci, ses düzeyi, duraklama ve tonlamayı mekâna, dinleyiciye ve içeriğe uyarlar.", requiresProcessObservation: true, requiresMultipleApplications: true },
  ],
  "T.K.5.19": [
    { id: "spoken-connectors", name: "Sözlü bağlantı ifadeleri", measurableBehavior: "Öğrenci, konuşmasında bağlantı ifadelerini amaç ve anlam ilişkisine uygun kullanır.", requiresProcessObservation: false, requiresMultipleApplications: false },
  ],
  "T.Y.5.15": [
    { id: "written-connectors", name: "Yazılı bağlantı ifadeleri", measurableBehavior: "Öğrenci, yazısında bağlantı ifadelerini işlevlerine uygun kullanır.", requiresProcessObservation: false, requiresMultipleApplications: false },
  ],
  "T.Y.5.16": [
    { id: "spelling", name: "Yazım kuralları", measurableBehavior: "Öğrenci, 5. sınıf kapsamındaki yazım kurallarını kendi metninde uygular.", requiresProcessObservation: false, requiresMultipleApplications: false },
    { id: "punctuation", name: "Noktalama işaretleri", measurableBehavior: "Öğrenci, 5. sınıf kapsamındaki noktalama işaretlerini metnin anlamına uygun kullanır.", requiresProcessObservation: false, requiresMultipleApplications: false },
  ],
};

function lowerFirst(value: string) {
  const [first = "", ...rest] = Array.from(value);
  return first.toLocaleLowerCase("tr-TR") + rest.join("");
}

function outcomeRequiresObservation(outcome: OfficialGradeFiveOutcome) {
  return /sürecini|strateji|seçimlerini yönet|değerlendirebilme/u.test(outcome.title)
    || outcome.processComponents.some((component) => /süreçte|sürecini|strateji|kendini|gelişmeye açık/u.test(component.text));
}

function skillFamily(text: string): string {
  const value = text.toLocaleLowerCase("tr-TR");
  if (/karşılaştır|benzerlik|farklılık/u.test(value)) return "compare";
  if (/sınıflandır|gruplandır|ölçüte/u.test(value)) return "classify";
  if (/tahmin|çıkarım|ipuç|kanıt|gerekçe/u.test(value)) return "infer-and-justify";
  if (/değerlendir|eleştir|güçlü ve gelişmeye|yargı/u.test(value)) return "evaluate";
  if (/yaz|oluştur|ifade et|sunar|kullanır/u.test(value)) return "produce";
  if (/seç|strateji|yönet|plan|uyarlar/u.test(value)) return "manage-process";
  return "analyze";
}

function processSkill(outcome: OfficialGradeFiveOutcome, componentId: string, letter: string, text: string): TeacherDesignedOutcomeSkill {
  const contextPrefix = outcome.assessmentContext === "listening-viewing"
    ? "dinlediği/izlediği içerikte "
    : outcome.assessmentContext === "speaking"
      ? "konuşma görevinde "
      : outcome.code.startsWith("T.O.")
        ? "verilen metin/görsel üzerinde "
        : "yazma görevinde ";
  const action = /^öğrenci/u.test(text.toLocaleLowerCase("tr-TR")) ? text : `Öğrenci, ${contextPrefix}${lowerFirst(text)}`;
  return {
    id: `teacher-skill:${componentId}`,
    layer: "teacher-designed",
    outcomeCode: outcome.code,
    assessmentContext: outcome.assessmentContext,
    targetProcessComponentIds: [componentId],
    assessmentAnchor: "process-component",
    name: `${letter}) ${text.split(/[.;]/u)[0].slice(0, 96)}`,
    measurableBehavior: action,
    requiresProcessObservation: outcomeRequiresObservation(outcome),
    requiresMultipleApplications: outcomeRequiresObservation(outcome),
    eligibleSpeechModes: outcome.communicationModes,
  };
}

function buildTeacherSkills(): TeacherDesignedOutcomeSkill[] {
  return officialGradeFiveOutcomes.flatMap((outcome) => {
    if (outcome.processComponents.length) {
      return outcome.processComponents.map((component) => processSkill(outcome, component.id, component.letter, component.text));
    }
    return (noComponentSkills[outcome.code] ?? []).map((skill) => ({
      id: `teacher-skill:${outcome.code}:${skill.id}`,
      layer: "teacher-designed" as const,
      outcomeCode: outcome.code,
      assessmentContext: outcome.assessmentContext,
      targetProcessComponentIds: [],
      assessmentAnchor: "learning-outcome" as const,
      name: skill.name,
      measurableBehavior: skill.measurableBehavior,
      requiresProcessObservation: skill.requiresProcessObservation,
      requiresMultipleApplications: skill.requiresMultipleApplications,
      eligibleSpeechModes: outcome.communicationModes,
    }));
  });
}

export const teacherDesignedGradeFiveSkills = buildTeacherSkills();

function examTypeFor(context: AssessmentContext): ExamType {
  return context;
}

function patternsFor(skill: TeacherDesignedOutcomeSkill, outcome: OfficialGradeFiveOutcome): TaskPattern[] {
  if (outcome.code === "T.O.5.2") return readingFluencyPatterns;
  if (outcome.assessmentContext === "listening-viewing") {
    return skill.requiresProcessObservation ? listeningProcessPatterns : listeningPatterns;
  }
  if (outcome.assessmentContext === "speaking") {
    return skill.requiresProcessObservation ? speakingProcessPatterns : speakingPatterns;
  }
  return skill.requiresProcessObservation ? writtenProcessPatterns : writtenPatterns;
}

function variantScoringApproach(formatId: string, pattern: TaskPattern): ScoringApproach {
  if (formatId === "oral-performance") return "analytic-performance-rubric";
  if (formatId === "process-log" || pattern.requiresProcessObservation) return "process-observation-checklist";
  if (formatId === "short-open" || formatId === "listening-based") return "answer-key-and-evidence";
  return "analytic-rubric";
}

function responseVariant(format: ResponseFormatDefinition, skill: TeacherDesignedOutcomeSkill, pattern: TaskPattern): ResponseVariant {
  return {
    responseFormatId: format.id,
    instruction: `${pattern.exampleInstruction} ${format.instructionChange}`,
    expectedAnswer: `${format.expectedAnswer} Ölçülecek öğretmen tasarımı beceri: ${skill.measurableBehavior}`,
    scoringApproach: variantScoringApproach(format.id, pattern),
    scoringCriteria: format.scoringCriteria.map((criterion, index) => ({ criterion, weight: [40, 35, 25][index] })),
    answerArea: { ...format.answerArea, fields: format.answerArea.fields.map((field) => ({ ...field })) },
  };
}

function buildTaskDesigns(skills: TeacherDesignedOutcomeSkill[]): QuestionTaskDesign[] {
  const formats = new Map(responseFormatCatalog.map((format) => [format.id, format]));
  return skills.flatMap((skill) => {
    const outcome = officialGradeFiveOutcomes.find((item) => item.code === skill.outcomeCode)!;
    const patterns = patternsFor(skill, outcome);
    return patterns.map((pattern, index) => {
      const speechModes = skill.eligibleSpeechModes ?? [];
      const speechMode = outcome.assessmentContext === "speaking"
        ? speechModes[index % speechModes.length]
        : undefined;
      const responseVariants = pattern.responseFormatIds.map((formatId) => {
        const format = formats.get(formatId);
        if (!format) throw new Error(`Bilinmeyen cevap biçimi: ${formatId}`);
        return responseVariant(format, skill, pattern);
      });
      const performanceOnly = outcome.assessmentContext === "speaking" || outcome.code === "T.O.5.2";
      const observesProcess = !!pattern.requiresProcessObservation || skill.requiresProcessObservation;
      const evaluationEnvironment = outcome.code === "T.O.5.2"
        ? "reading-aloud-station"
        : outcome.assessmentContext === "listening-viewing" && !observesProcess
          ? "listening-station"
          : outcome.assessmentContext === "speaking" && !observesProcess
            ? "speaking-performance"
            : observesProcess
              ? "process-observation"
              : "written-task";
      const taskStructure = `${skillFamily(skill.measurableBehavior)}:${pattern.taskStructure}`;
      const fingerprint = JSON.stringify([taskStructure, pattern.materialKind, pattern.mentalOperation]);
      return {
        id: `task:${skill.id}:${pattern.id}`,
        layer: "teacher-designed" as const,
        outcomeCode: skill.outcomeCode,
        skillId: skill.id,
        processComponentIds: [...skill.targetProcessComponentIds],
        taskArchetypeId: pattern.id,
        description: pattern.description,
        exampleInstruction: `${pattern.exampleInstruction} Ölçülen öğretmen tasarımı davranışı: ${skill.measurableBehavior}`,
        suitableExamTypes: [examTypeFor(outcome.assessmentContext)],
        speechMode,
        responseFormatIds: [...pattern.responseFormatIds],
        responseVariants,
        material: { kind: pattern.materialKind, requirement: pattern.materialRequirement, requiresAudioOrVideo: !!pattern.requiresAudioOrVideo },
        mentalOperation: pattern.mentalOperation,
        taskStructure,
        evaluationEnvironment,
        scoringApproach: pattern.scoringApproach,
        requiresProcessObservation: observesProcess,
        requiresMultipleApplications: !!pattern.requiresMultipleApplications || skill.requiresMultipleApplications,
        ordinaryPaperQuestionEligible: outcome.assessmentContext === "written" && !performanceOnly && !observesProcess,
        varietyFingerprint: fingerprint,
      };
    });
  });
}

export const teacherDesignedGradeFiveTaskDesigns = buildTaskDesigns(teacherDesignedGradeFiveSkills);
export const responseFormats = responseFormatCatalog;

export function validateDistinctTaskVariety(skillId: string, designs: QuestionTaskDesign[]): string[] {
  const errors: string[] = [];
  if (designs.length < 5) errors.push(`${skillId}: en az beş görev kurgusu gerekli.`);
  if (new Set(designs.map((design) => design.taskStructure)).size < 5) errors.push(`${skillId}: beş farklı görev yapısı yok.`);
  if (new Set(designs.map((design) => design.material.kind)).size < 5) errors.push(`${skillId}: beş farklı materyal kurgusu yok.`);
  if (new Set(designs.map((design) => design.mentalOperation)).size < 5) errors.push(`${skillId}: beş farklı zihinsel işlem yok.`);
  if (new Set(designs.map((design) => design.varietyFingerprint)).size < 5) errors.push(`${skillId}: görev çeşitliliği yalnızca yönerge değişikliğine dayanıyor.`);
  return errors;
}

export function validateGradeFiveQuestionVarietyCatalog(): string[] {
  const errors: string[] = [];
  const outcomes = new Map(officialGradeFiveOutcomes.map((outcome) => [outcome.code, outcome]));
  const skills = new Map(teacherDesignedGradeFiveSkills.map((skill) => [skill.id, skill]));
  const formats = new Set(responseFormats.map((format) => format.id));
  const designsBySkill = new Map<string, QuestionTaskDesign[]>();

  if (new Set(teacherDesignedGradeFiveSkills.map((skill) => skill.id)).size !== teacherDesignedGradeFiveSkills.length) errors.push("Öğretmen beceri kimlikleri benzersiz değil.");
  if (new Set(teacherDesignedGradeFiveTaskDesigns.map((design) => design.id)).size !== teacherDesignedGradeFiveTaskDesigns.length) errors.push("Görev kurgusu kimlikleri benzersiz değil.");

  for (const skill of teacherDesignedGradeFiveSkills) {
    const outcome = outcomes.get(skill.outcomeCode);
    if (!outcome || outcome.grade !== 5) errors.push(`${skill.id}: 5. sınıf öğrenme çıktısı bulunamadı.`);
    if (!skill.measurableBehavior.trim()) errors.push(`${skill.id}: ölçülebilir davranış boş.`);
    if (skill.targetProcessComponentIds.length && skill.assessmentAnchor !== "process-component") errors.push(`${skill.id}: bileşen bağlantısı belirtilmemiş.`);
    if (!skill.targetProcessComponentIds.length && skill.assessmentAnchor !== "learning-outcome") errors.push(`${skill.id}: çıktı düzeyindeki dayanak belirtilmemiş.`);
    for (const componentId of skill.targetProcessComponentIds) {
      if (!outcome?.processComponents.some((component) => component.id === componentId)) errors.push(`${skill.id}: süreç bileşeni öğrenme çıktısına ait değil.`);
    }
  }

  for (const design of teacherDesignedGradeFiveTaskDesigns) {
    const skill = skills.get(design.skillId);
    const outcome = outcomes.get(design.outcomeCode);
    if (!skill || skill.outcomeCode !== design.outcomeCode || !outcome) errors.push(`${design.id}: beceri/çıktı bağlantısı geçersiz.`);
    const designs = designsBySkill.get(design.skillId) ?? [];
    designs.push(design);
    designsBySkill.set(design.skillId, designs);
    if (design.processComponentIds.some((id) => !skill?.targetProcessComponentIds.includes(id))) errors.push(`${design.id}: görevde geçersiz bileşen var.`);
    if (!design.exampleInstruction.trim() || !design.description.trim() || !design.material.requirement.trim()) errors.push(`${design.id}: görev açıklaması eksik.`);
    if (design.responseFormatIds.length !== design.responseVariants.length || !design.responseFormatIds.length) errors.push(`${design.id}: cevap biçimi varyantları eksik.`);
    for (const variant of design.responseVariants) {
      if (!formats.has(variant.responseFormatId) || !design.responseFormatIds.includes(variant.responseFormatId)) errors.push(`${design.id}: cevap biçimi kataloğa bağlı değil.`);
      if (!variant.instruction.trim() || !variant.expectedAnswer.trim() || !variant.answerArea.kind || !variant.scoringCriteria.length) errors.push(`${design.id}: cevap biçimi yapılandırması eksik.`);
      if (variant.scoringCriteria.reduce((sum, criterion) => sum + criterion.weight, 0) !== 100) errors.push(`${design.id}: puanlama ağırlıkları 100 değil.`);
    }
    if (outcome?.assessmentContext === "listening-viewing") {
      if (design.suitableExamTypes.some((type) => type !== "listening-viewing") || !design.material.requiresAudioOrVideo || !design.responseFormatIds.includes("listening-based") || design.ordinaryPaperQuestionEligible) errors.push(`${design.id}: dinleme/izleme görev türü veya materyali geçersiz.`);
    }
    if (outcome?.assessmentContext === "speaking") {
      if (design.suitableExamTypes.some((type) => type !== "speaking") || design.ordinaryPaperQuestionEligible || !design.responseFormatIds.includes("oral-performance") || !design.speechMode || !skill?.eligibleSpeechModes?.includes(design.speechMode)) errors.push(`${design.id}: konuşma görevi sözlü performans olarak doğrulanmamış.`);
    }
    if (outcome?.code === "T.O.5.2" && (design.ordinaryPaperQuestionEligible || design.evaluationEnvironment !== "reading-aloud-station" || !design.requiresProcessObservation)) errors.push(`${design.id}: akıcı okuma performans ortamı eksik.`);
  }

  for (const skill of teacherDesignedGradeFiveSkills) {
    const designs = designsBySkill.get(skill.id) ?? [];
    errors.push(...validateDistinctTaskVariety(skill.id, designs));
    if (skill.assessmentContext === "speaking") {
      const coveredModes = new Set(designs.map((design) => design.speechMode));
      for (const mode of skill.eligibleSpeechModes ?? []) if (!coveredModes.has(mode)) errors.push(`${skill.id}: ${mode} görev kurgusu yok.`);
    }
  }
  for (const outcome of officialGradeFiveOutcomes) {
    if (!teacherDesignedGradeFiveSkills.some((skill) => skill.outcomeCode === outcome.code)) errors.push(`${outcome.code}: öğretmen tasarımı ölçülebilir beceri yok.`);
  }
  for (const component of officialGradeFiveProcessComponents) {
    if (teacherDesignedGradeFiveSkills.filter((skill) => skill.targetProcessComponentIds.includes(component.id)).length !== 1) errors.push(`${component.id}: tam bir öğretmen becerisine bağlanmalı.`);
  }
  return errors;
}

export const gradeFiveQuestionVarietyCoverage = officialGradeFiveOutcomes.map((outcome) => {
  const skills = teacherDesignedGradeFiveSkills.filter((skill) => skill.outcomeCode === outcome.code);
  const skillCoverage = skills.map((skill) => {
    const designs = teacherDesignedGradeFiveTaskDesigns.filter((design) => design.skillId === skill.id);
    return {
      skillId: skill.id,
      name: skill.name,
      taskDesignCount: designs.length,
      responseFormatIds: [...new Set(designs.flatMap((design) => design.responseFormatIds))].sort(),
      taskDesignIds: designs.map((design) => design.id),
    };
  });
  const outcomeDesigns = skillCoverage.flatMap((skill) => skill.taskDesignIds);
  return {
    outcomeCode: outcome.code,
    skillCount: skills.length,
    taskDesignCount: outcomeDesigns.length,
    responseFormatIds: [...new Set(skillCoverage.flatMap((skill) => skill.responseFormatIds))].sort(),
    skills: skillCoverage,
  };
});

export const gradeFiveQuestionVarietyCatalog = {
  version: 1 as const,
  layer: "teacher-designed" as const,
  officialOutcomeCount: officialGradeFiveOutcomes.length,
  officialProcessComponentCount: officialGradeFiveProcessComponents.length,
  skills: teacherDesignedGradeFiveSkills,
  taskDesigns: teacherDesignedGradeFiveTaskDesigns,
  responseFormats,
  coverage: gradeFiveQuestionVarietyCoverage,
};