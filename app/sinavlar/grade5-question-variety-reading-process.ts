import { officialGradeFiveLanguageStructures, officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import legacyOutcomeSkillProfiles from "./grade5-outcome-skills.json";
import {
  teacherDesignedGradeFiveSkills,
  teacherDesignedGradeFiveTaskDesigns,
} from "./grade5-question-variety-catalog";
import {
  gradeFivePilotSkills,
  gradeFivePilotTaskDrafts,
  skillFromSpec,
  task,
  taskFromSpec,
  type LegacySkillRelation,
  type SkillSpec,
  type TaskSpec,
} from "./grade5-question-variety-pilot";

export const readingProcessOutcomeCodes = ["T.O.5.1", "T.O.5.2", "T.O.5.3", "T.O.5.4", "T.O.5.5"] as const;

type Extras = Partial<Pick<TaskSpec, "evaluationEnvironment" | "scoringApproach" | "performanceCriteria" | "requiresMultipleApplications">>;

// T.O.5.2: sesli okuma istasyonu; kâğıt üzerinde sıradan soru olarak sunulamaz.
const oral = (performanceCriteria: string[], extra: Extras = {}): Extras => ({
  evaluationEnvironment: "reading-aloud-station",
  scoringApproach: "analytic-performance-rubric",
  performanceCriteria,
  ...extra,
});
// Birden fazla uygulama veya süreç gözlemi gerektiren görevler.
const observed = (performanceCriteria: string[], extra: Extras = {}): Extras => ({
  evaluationEnvironment: "process-observation",
  scoringApproach: "process-observation-checklist",
  performanceCriteria,
  requiresMultipleApplications: true,
  ...extra,
});

const skillSpecs: SkillSpec[] = [
  // ───────────── T.O.5.1 Okumada materyal seçimini yönetebilme ─────────────
  {
    id: "pilot:T.O.5.1:purpose-need-analysis", outcomeCode: "T.O.5.1", components: ["T.O.5.1/a"],
    measurableBehavior: "Öğrenci, verilen okuma durumunda okuma amacını, ilgisini ve ihtiyacını ayrı ayrı çözümleyerek materyal seçimine dayanak olacak görüş oluşturur.",
    assessedScope: "Amaç, ilgi ve ihtiyacın çözümlenmesi; materyal özelliği, süre/erişim ve seçimin kendisi ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.1/a"],
    tasks: [
      task("purpose-from-situation", "Durum ipucundan okuma amacını belirleme", "üç-kısa-okuma-durumu-kartı", "Her kart farklı amaç taşır (bilgi edinme, ödev hazırlama, eğlenme, soruya yanıt arama); amaç doğrudan adlandırılmaz.", "Durum ipucundan amaç çıkarma ve sınıflama", "Kartlardaki okuma durumlarını okuyunuz; her durumdaki öğrencinin okuma amacını belirleyip bu amacı düşündüren ifadeyi gösteriniz.", "Öğrenci okuma amacını durum ipucundan belirler ve amacı materyal türüyle karıştırmaz.", ["Her durum için belirlenen amaç", "Amacı gösteren durum ifadesi", "Amaç ile materyal türünün ayrılması"], ["table-entry", "short-open"]),
      task("interest-vs-need", "İlgi ile ihtiyacı birbirinden ayırma", "öğrenci-profili-ve-ödev-isteği-kartı", "Öğrencinin sevdiği konu ile ödevin gerektirdiği konu birbirinden farklıdır.", "İlgi ve ihtiyaç arasında ayrım yapma ve öncelik belirleme", "Kartta öğrencinin ilgisini çeken konuları ve ödev için ihtiyaç duyduğu bilgileri ayrı ayrı yazınız; okuma kararında hangisinin öncelikli olduğunu gerekçelendiriniz.", "Öğrenci ilgi ve ihtiyacı ayrı kategorilerde belirler ve verilen amaca göre öncelik sırasını açıklar.", ["İlgi ve ihtiyacın ayrı sütunlarda gösterilmesi", "Önceliği belirleyen amaç bilgisi", "Kişisel beğeninin ihtiyaç yerine kullanılmaması"], ["table-entry", "evidence-justified"]),
      task("own-purpose-statement", "Kendi okuma durumunu üç boyutta ifade etme", "okuma-öncesi-durum-notu-ve-cümle-çatısı", "Okunacak konu ve kullanım amacı kısa notla verilir; çatıda amaç, ilgi ve ihtiyaç için ayrı boşluk bulunur.", "Kendi okuma durumunu çözümleme", "Notu okuyunuz; çatıdaki boşluklara okuma amacınızı, bu konuya ilginizi ve ihtiyacınızı ayrı ayrı yazınız.", "Öğrenci kendi okuma durumunu üç ayrı boyutta, birbiriyle çelişmeden ifade eder.", ["Üç boşluğun ayrı içerikle doldurulması", "İfadelerin notla tutarlılığı"], ["text-completion", "short-open"]),
      task("purpose-shift-compare", "Amaç değişince bilgi ihtiyacının değişmesi", "aynı-konu-iki-farklı-okuma-amacı-kartı", "Aynı konu bir kartta ödev hazırlama, diğerinde merak giderme amacıyla verilir.", "Amaç değişimine göre ihtiyaç karşılaştırma", "Aynı konu için verilen iki okuma amacını karşılaştırınız; her amaçta hangi bilgilere ihtiyaç duyulacağını yazınız.", "Öğrenci aynı konuda amaç değişince bilgi ihtiyacının da değiştiğini örneklerle gösterir.", ["İki amaç için ayrı ihtiyaç listesi", "Farkı doğuran amaç bilgisi"], ["table-entry", "long-open"]),
      task("unstated-need-inference", "Söylenmeyen ihtiyacı durumdan çıkarma", "kısa-öğrenci-diyaloğu", "Öğrenci okuma isteğini söyler ancak ihtiyacını açıkça belirtmez; diyalogda dolaylı ipuçları bulunur.", "Dolaylı ihtiyacı ipucundan çıkarma", "Diyalogdan öğrencinin okuma amacını ve açıkça söylemediği ihtiyacını belirleyiniz; hangi sözlerinden çıkardığınızı diyalog üzerinde işaretleyerek gösteriniz.", "Öğrenci dolaylı ihtiyacı diyalog ipucuyla çıkarır, kanıtsız varsayım yapmaz.", ["Çıkarılan ihtiyaç", "İpucu olan söz veya davranış", "Kanıtsız varsayımın bulunmaması"], ["evidence-justified", "visual-annotation"]),
    ],
  },
  {
    id: "pilot:T.O.5.1:material-feature-analysis", outcomeCode: "T.O.5.1", components: ["T.O.5.1/a"],
    measurableBehavior: "Öğrenci, materyalin türü, konusu, düzeyi, yapısı ve güncelliği gibi özelliklerini belirleyip okuma amacıyla ilişkisi bakımından çözümler.",
    assessedScope: "Materyal özelliklerinin çözümlenmesi; amaç/ilgi analizi, süre/erişim ve seçimin kendisi ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.1/a"],
    tasks: [
      task("feature-from-cover", "Künye ögelerinden materyal özelliği çıkarma", "kitap-kapağı-içindekiler-ve-arka-kapak-metni", "Kapak, içindekiler ve arka kapak metni türü, konusu ve hedef okuru dolaylı biçimde belirtir.", "Künye ögelerinden özellik belirleme", "Kapak, içindekiler ve arka kapak bilgilerinden materyalin türünü, konusunu ve hedef okurunu belirleyiniz; her özellik için dayandığınız yeri yazınız.", "Öğrenci her özelliği materyaldeki somut bir künye ögesine dayandırarak belirler.", ["Belirlenen tür, konu ve hedef okur", "Her özelliğin dayandığı künye ögesi"], ["table-entry", "evidence-justified"]),
      task("level-fit-compare", "Metin düzeyini dil özelliklerine göre karşılaştırma", "aynı-konuda-iki-metin-parçası", "Biri sade ve kısa cümleli, diğeri terim yoğun ve uzun cümleli iki parça.", "Zorluk düzeyini somut dil özelliğiyle karşılaştırma", "İki parçayı karşılaştırınız; hangisinin 5. sınıf düzeyinde daha az yardıma ihtiyaç duyduracağını belirtiniz ve kararınızı sözcük ile cümle özelliklerinden gösteriniz.", "Öğrenci düzey kararını metindeki somut dil özelliklerine dayandırır.", ["Karşılaştırılan sözcük ve cümle özellikleri", "Düzey kararının bu özelliklerle tutarlılığı"], ["table-entry", "evidence-justified"]),
      task("currency-from-colophon", "Künyeden güncellik ve kaynak uygunluğu çıkarma", "yayın-tarihli-ve-yazarlı-iki-kaynak-künyesi", "Konu güncel bilgi gerektirir; kaynaklardan biri eski tarihli, diğeri günceldir.", "Künye bilgisinden uygunluk çıkarma", "Konunun güncel bilgi gerektirdiğini göz önüne alarak künye bilgilerinden hangi kaynağın daha uygun olduğunu belirtiniz.", "Öğrenci güncellik özelliğini künye ipucuyla belirleyip amaçla ilişkilendirir.", ["Künyedeki tarih/yazar bilgisi", "Güncellik ile amaç arasındaki bağ"], ["short-open", "evidence-justified"]),
      task("structure-scan", "Yapı ögelerinin amaca hizmetini tarama", "başlıklı-bölümlü-bilgi-metni-ve-grafik", "Başlıklar, alt başlıklar, görseller ve bir grafik içeren iki sayfalık bilgi metni.", "Yapısal ipuçlarının işlevini belirleme", "Materyaldeki başlıkları, görselleri ve grafikleri işaretleyiniz; bunların okuma amacınıza hizmet edip etmediğini yazınız.", "Öğrenci yapı ögelerini amacına göre işlevsel ya da işlevsiz olarak ayırır.", ["İşaretlenen yapı ögeleri", "Her ögenin amaca hizmet durumu"], ["visual-annotation", "short-open"]),
      task("feature-purpose-match", "Amaç ve materyal özelliğini eşleştirme", "amaç-kartları-ve-özellik-etiketleri", "Her amaç kartının yanında dört özellik etiketi bulunur; yalnızca ikisi amaca gerçekten gereklidir.", "Özellik-amaç ilişkisi kurma", "Her amaç kartı için materyalde bulunması gereken iki özelliği etiketlerden seçiniz; seçmediğiniz bir etiketin neden gerekli olmadığını yazınız.", "Öğrenci amaca gereken materyal özelliklerini seçer ve gereksiz olanı gerekçeyle eler.", ["Seçilen iki özellik", "Elenen özelliğin gerekçesi"], ["table-entry", "bullet-list"]),
    ],
  },
  {
    id: "pilot:T.O.5.1:time-access-analysis", outcomeCode: "T.O.5.1", components: ["T.O.5.1/a"],
    measurableBehavior: "Öğrenci, faaliyetin süresini ve bilgiye erişim olanaklarını okuma amacıyla ilişkilendirerek materyal seçiminin uygulanabilirliği hakkında görüş oluşturur.",
    assessedScope: "Süre ve erişim koşullarının çözümlenmesi; amaç/ilgi analizi ve materyal özelliği ayrı becerilerdir.",
    legacySkillIds: ["T.O.5.1.access"], priorVarietySkillIds: ["teacher-skill:T.O.5.1/a"],
    tasks: [
      task("time-feasibility", "Süreye göre uygulanabilirliği değerlendirme", "süre-bilgili-okuma-görevi-ve-iki-materyalin-hacim-bilgisi", "Okuma süresi ve öğrencinin okuma hızı notu verilir; iki materyalin sayfa sayısı farklıdır.", "Süre ile okuma hacmini ilişkilendirme", "Verilen süre ve okuma hızı notuna göre iki materyalden hangisinin süreye sığdığını belirleyiniz; kararınızı hacim bilgisiyle gösteriniz.", "Öğrenci süre ile materyal hacmini ilişkilendirerek uygulanabilir olanı belirler.", ["Süre ve hacim bilgisinin birlikte kullanılması", "Uygulanabilirlik kararı"], ["short-open", "evidence-justified"]),
      task("access-map", "Erişilebilir kaynakları haritalama", "okulda-ve-evde-erişim-durumu-tablosu", "Sınıf kitaplığı var, genel ağ yok, evde ansiklopedi bulunuyor gibi durumlar tabloda verilir.", "Kaynak-erişim eşleştirme", "Erişim tablosunu inceleyerek her kaynağın bu görev için ulaşılabilir olup olmadığını belirleyiniz.", "Öğrenci her kaynağın erişilebilirliğini verilen koşullarla eşleştirir.", ["Kaynak başına erişilebilirlik kararı", "Kararın tablodaki bilgiye dayanması"], ["table-entry", "bullet-list"]),
      task("constraint-conflict", "Süre ve erişim kısıtlarının çatışması", "iki-kısıtlı-okuma-senaryosu", "Aranan bilginin en ayrıntılı olduğu kaynağa erişilemez veya süre yetmez.", "Hangi kısıtın hangi seçeneği elediğini ayırt etme", "Senaryodaki hangi kısıtın hangi kaynağı elediğini belirtiniz; kısıtlara rağmen ulaşılabilir en uygun seçeneği yazınız.", "Öğrenci kısıt ile elenen seçeneği eşler ve kalan en uygun seçeneği gerekçelendirir.", ["Kısıt-elenen seçenek eşleşmesi", "Kalan seçeneğin gerekçesi"], ["evidence-justified", "long-open"]),
      task("time-plan-diagram", "Süreyi okuma aşamalarına dağıtma", "dakika-aralıklı-okuma-planı-şeması", "Tarama, okuma ve not alma aşamaları için boş zaman çubukları olan şema.", "Süreyi aşamalara dağıtma", "Verilen süreyi materyal tarama, okuma ve not alma aşamalarına şemada dağıtınız; süreye sığmayan aşamayı belirtiniz.", "Öğrenci süreyi aşamalara gerçekçi dağıtır ve yetmeyen aşamayı fark eder.", ["Şemadaki süre dağılımı", "Yetmeyen aşamanın belirtilmesi"], ["visual-annotation", "table-entry"]),
      task("access-change-revise", "Erişim değişince görüşü güncelleme", "önce-ve-sonra-erişim-durumu-kartları", "İlk kartta genel ağ yok, ikinci kartta erişim açılmıştır.", "Yeni koşulla görüşü gözden geçirme", "İlk görüşünüzü, erişim durumu değiştikten sonra gözden geçiriniz; değişen ve değişmeyen noktaları yazınız.", "Öğrenci yeni erişim koşuluyla ilk görüşünü günceller ve değişmeyen noktayı da belirtir.", ["İlk ve güncel görüş", "Değişimi doğuran koşul"], ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.1:text-selection", outcomeCode: "T.O.5.1", components: ["T.O.5.1/b"],
    measurableBehavior: "Öğrenci, amaç, ilgi/ihtiyaç, materyal özellikleri ile süre ve erişim analizinin sonuçlarını birlikte kullanarak okuyacağı metni seçer.",
    assessedScope: "Metin seçimi ve gerekçesi; sözlük, genel ağ gibi yardımcı materyal seçimi ayrı beceridir.",
    legacySkillIds: ["T.O.5.1.purpose"], priorVarietySkillIds: ["teacher-skill:T.O.5.1/b"],
    tasks: [
      task("three-text-choice", "Üç metin arasından amaca uygun olanı seçme", "üç-metin-künyesi-ve-ilk-paragraf", "Her metin künyesi ve ilk paragrafıyla verilir; yalnızca biri tüm koşullara uyar.", "Çok ölçütlü eleme", "Amacınıza ve koşullara göre üç metinden birini seçiniz; diğer ikisini hangi ölçütle elediğinizi yazınız.", "Öğrenci seçimini ölçütlere dayandırır ve seçmediği iki metni ölçütle eler.", ["Seçilen metin", "Elenen metinlerin ölçütle gerekçesi"], ["evidence-justified", "table-entry"]),
      task("criteria-weighting", "Ölçütleri amaca göre önceliklendirme", "ölçüt-listesi-ve-iki-yakın-metin", "İki metin farklı ölçütlerde güçlüdür; amaç bir ölçütü öne çıkarır.", "Ölçütlere öncelik vererek seçme", "Verilen ölçütleri okuma amacınıza göre önem sırasına koyunuz; sıralamanıza göre iki metinden birini seçiniz.", "Öğrenci ölçüt sıralamasıyla seçimi tutarlı biçimde ilişkilendirir.", ["Ölçüt sıralaması", "Sıralama ile seçim arasındaki tutarlılık"], ["table-entry", "long-open"]),
      task("no-perfect-option", "Hiçbiri tam uygun değilken en az kayıpla seçme", "eksik-yönleri-olan-üç-metin", "Her metnin amaca göre bir eksiği vardır.", "Ödünleşimi değerlendirme", "Her metnin amacınıza göre eksik yönünü yazınız; en az sorun çıkaracak metni seçip eksiği nasıl dengeleyeceğinizi belirtiniz.", "Öğrenci eksiklikleri tartar ve seçtiği metnin eksiğini giderme yolunu önerir.", ["Her metin için belirlenen eksik", "Dengeleme önerisi"], ["evidence-justified", "long-open"]),
      task("recommend-for-peer", "Başka öğrenci için metin önerme", "arkadaşın-ihtiyaç-notu-ve-metin-listesi", "Arkadaşın amacı, ilgisi ve süresi kısa notla verilir.", "Başkasının okuma durumunu çözümleyip seçme", "Arkadaşınızın notunu okuyunuz; ona önereceğiniz metni ve bu metni önerme nedeninizi yazınız.", "Öğrenci başka bir okurun koşullarına göre metin seçer ve seçimini nottaki bilgiye dayandırır.", ["Önerilen metin", "Notla bağlantılı gerekçe"], ["short-open", "evidence-justified"]),
      task("selection-audit", "Hatalı seçim gerekçesini denetleme", "hatalı-seçim-ve-gerekçesi-örneği", "Örnek öğrenci metni yalnızca ilgi çekici bulduğu için seçmiş, süre koşulunu görmezden gelmiştir.", "Seçim gerekçesini ölçütlerle sınama", "Örnek öğrencinin seçimini amaç ve koşullarla karşılaştırınız; gerekçedeki hatayı bulup seçimi düzelterek yeniden yazınız.", "Öğrenci eksik gerekçeyi teşhis eder ve koşullara uygun metni gerekçesiyle seçer.", ["Gerekçedeki hatanın belirlenmesi", "Düzeltilmiş seçim"], ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.1:support-material-selection", outcomeCode: "T.O.5.1", components: ["T.O.5.1/b"],
    measurableBehavior: "Öğrenci, okuma amacına ve koşullara göre sözlük, genel ağ, çalışma kâğıdı, grafik organize edici gibi yardımcı materyalleri seçer.",
    assessedScope: "Yardımcı materyal seçimi; asıl metni seçme ve yardımcı materyali kullanma ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.1/b"],
    tasks: [
      task("need-tool-match", "Okuma ihtiyacına uygun yardımcı materyali eşleştirme", "ihtiyaç-kartları-ve-yardımcı-materyal-listesi", "Anlam bilinmiyor, ek bilgi gerekiyor, bilgiyi düzenlemek gerekiyor gibi ihtiyaç kartları.", "İhtiyaca uygun aracı seçme", "Her okuma ihtiyacı için listeden uygun yardımcı materyali seçiniz; seçmediğiniz bir aracın bu ihtiyaçta neden gerekmediğini yazınız.", "Öğrenci ihtiyaç türünü uygun yardımcı materyalle eşler.", ["İhtiyaç-materyal eşleşmesi", "Elenen aracın gerekçesi"], ["table-entry", "evidence-justified"]),
      task("dictionary-or-web", "Sözlük mü genel ağ mı seçimi", "bilinmeyen-sözcük-ve-konu-araştırması-senaryoları", "Birinde tek sözcüğün anlamı, diğerinde güncel bir konunun ayrıntıları gerekir.", "Bilgi türüne göre kaynak ayırma", "İki senaryoda hangi yardımcı kaynağı kullanacağınızı seçiniz; diğerinin neden daha az uygun olduğunu belirtiniz.", "Öğrenci aranan bilginin türüne göre kaynak seçer.", ["Senaryo başına seçilen kaynak", "Bilgi türü ile kaynak ilişkisi"], ["short-open", "evidence-justified"]),
      task("organizer-choice", "Metin yapısına uygun grafik organize edici seçme", "metin-yapısı-özeti-ve-üç-organize-edici-şablon", "Karşılaştırma yapısındaki metin; Venn şeması, neden-sonuç zinciri ve zaman çizelgesi şablonları.", "Metin yapısı ile organize edici eşleştirme", "Metnin yapısına uygun grafik organize ediciyi şablonlar üzerinde işaretleyerek seçiniz; uymayan bir şablonun hangi bilgiyi gösteremeyeceğini yazınız.", "Öğrenci organize edici şablonunu metindeki bilgi yapısına göre seçer.", ["Seçilen organize edici", "Uygunsuz şablonun yetersizliği"], ["visual-annotation", "evidence-justified"]),
      task("worksheet-need", "Çalışma kâğıdının amaca hizmetini değerlendirme", "okuma-amacı-ve-iki-çalışma-kâğıdı-örneği", "Bir kâğıt not alma, diğeri yalnızca boşluk doldurma içerir.", "Aracın amaca hizmetini değerlendirme", "Okuma amacınız için hangi çalışma kâğıdının gerekli olduğunu belirtiniz; kâğıdın hangi bölümünün amacınıza hizmet ettiğini yazınız.", "Öğrenci çalışma kâğıdını amacına göre seçer ve ilgili bölümü gösterir.", ["Seçilen kâğıt", "Amaca hizmet eden bölüm"], ["short-open", "evidence-justified"]),
      task("limited-toolkit", "Sınırlı sayıda yardımcı materyal seçme", "üç-araç-kontenjanı-ve-uzun-okuma-görevi", "Altı yardımcı materyal listelenir; yalnızca üçü seçilebilir.", "Kısıt altında önceliklendirme", "Okuma göreviniz için en fazla üç yardımcı materyal seçiniz; önem sırasını ve her birini ne zaman kullanacağınızı yazınız.", "Öğrenci kısıt altında en gerekli araçları sıralar ve kullanım anını belirtir.", ["Seçilen üç araç ve sırası", "Kullanım anının gerekçesi"], ["bullet-list", "table-entry"]),
    ],
  },

  // ───────────── T.O.5.2 Akıcı okuyabilme (resmî süreç bileşeni yok) ─────────────
  {
    id: "pilot:T.O.5.2:word-accuracy", outcomeCode: "T.O.5.2", components: [],
    measurableBehavior: "Öğrenci, daha önce görmediği metinde sözcükleri doğru ayırt eder, tanır ve seslendirir.",
    assessedScope: "Sözcük doğruluğu; hız, duraklama ve tonlama ayrı becerilerdir.",
    legacySkillIds: ["T.O.5.2.accuracy"], priorVarietySkillIds: ["teacher-skill:T.O.5.2:accuracy"],
    tasks: [
      task("first-read-error-record", "İlk okumada sözcük doğruluğu kaydı", "ilk-kez-görülen-kısa-bilgi-metni-ve-gözlem-çizelgesi", "Öğrencinin daha önce görmediği, düzeyine uygun kısa metin; öğretmen için atlama/ekleme/yanlış okuma çizelgesi.", "Sözcüğü tanıyıp seslendirme", "Verilen kısa metni sesli okuyunuz; öğretmen yanlış okunan, atlanan ve eklenen sözcükleri çizelgeye işleyecektir.", "Öğrenci metindeki sözcükleri atlamadan, eklemeden ve yanlış okumadan seslendirir.", ["Çizelgedeki yanlış, atlama ve ekleme sayıları", "Hataların anlamı bozup bozmadığı"], ["oral-performance"], oral(["Sözcük doğruluğu: atlama, ekleme ve yanlış okumanın sıklığı ile anlama etkisi"])),
      task("look-alike-words", "Görünümü benzer sözcükleri ayırt etme", "benzer-görünümlü-sözcükler-içeren-cümleler", "Harf dizisi birbirine yakın, bağlamla ayrışan sözcükler içeren kısa cümleler.", "Harf dizisi ve bağlamla sözcüğü ayırt etme", "Cümleleri sesli okuyunuz; benzer görünümlü sözcükleri bağlama uygun biçimde okuduğunuz gözlenecektir.", "Öğrenci benzer görünümlü sözcükleri bağlamı kullanarak doğru ayırt eder.", ["Benzer sözcüklerin doğru okunması", "Bağlama bakarak düzeltme"], ["oral-performance"], oral(["Benzer görünümlü sözcüklerin doğru ayırt edilmesi"])),
      task("long-unfamiliar-words", "Uzun ve az tanıdık sözcükleri çözme", "uzun-ve-az-tanıdık-sözcükler-içeren-metin", "Hecelemesi zorlayıcı, birkaç uzun ve az rastlanan sözcük içeren metin.", "Uzun sözcüğü bölüp birleştirerek çözme", "Metni sesli okuyunuz; uzun sözcüklerde takılıp takılmadığınız ve nasıl toparlandığınız gözlenecektir.", "Öğrenci uzun sözcükleri doğru seslendirir ve takılma sonrası sözcüğü doğru toparlar.", ["Uzun sözcüklerin doğru seslendirilmesi", "Takılma sonrası toparlanma"], ["oral-performance"], oral(["Uzun sözcüklerin doğru seslendirilmesi", "Takılma sonrası doğru toparlanma"])),
      task("self-correction-meaning", "Anlamı bozan hatayı kendiliğinden düzeltme", "anlamı-bozulduğunda-fark-edilebilecek-kısa-cümleler", "Bir sözcük yanlış okunduğunda cümle anlamının bozulduğu kısa cümleler.", "Anlamı izleyerek hatayı fark etme ve düzeltme", "Cümleleri okuyunuz; okurken anlamın bozulduğunu fark ettiğinizde durup düzelttiğiniz yerler kaydedilecektir.", "Öğrenci anlamı bozan okuma hatasını fark eder ve kendiliğinden düzeltir.", ["Kendiliğinden düzeltmelerin sayısı", "Düzeltmenin anlamı geri kazandırması"], ["oral-performance", "process-log"], oral(["Anlamı bozan hataların fark edilip kendiliğinden düzeltilmesi"], { requiresMultipleApplications: true })),
      task("meaning-of-read-word", "Okunan sözcüğün metindeki anlamını açıklama", "okunan-metinden-seçilmiş-üç-sözcük", "Metinden öğretmen tarafından seçilen, bağlamda anlamı belirgin üç sözcük.", "Seslendirilen sözcüğün anlamını bağlamla ilişkilendirme", "Metni okuduktan sonra öğretmenin seçtiği üç sözcüğün bu metindeki anlamını sözlü olarak açıklayınız.", "Öğrenci okuduğu sözcüğün anlamını metindeki kullanımına göre açıklar.", ["Sözcüğün metindeki anlamının açıklanması", "Açıklamanın bağlamla tutarlılığı"], ["oral-performance"], oral(["Okunan sözcüğün metindeki anlamının sözlü açıklanması"])),
    ],
  },
  {
    id: "pilot:T.O.5.2:reading-rate", outcomeCode: "T.O.5.2", components: [],
    measurableBehavior: "Öğrenci, metni anlamı kaybetmeden normal konuşma hızına yakın bir hızda okur.",
    assessedScope: "Okuma hızı ve hız-doğruluk dengesi; duraklama ve tonlama ayrı becerilerdir. Programda sayısal hız normu verilmediğinden ölçüt öğretmen rubriğine bağlıdır.",
    legacySkillIds: ["T.O.5.2.prosody"], priorVarietySkillIds: ["teacher-skill:T.O.5.2:prosody"],
    tasks: [
      task("timed-read-record", "Süre kaydıyla okuma hızını gözleme", "sözcük-sayısı-bilinen-metin-ve-zaman-kaydı", "Sözcük sayısı bilinen, düzeye uygun kısa metin ve gözlemcinin süre not ettiği kayıt formu.", "Okuma süresiyle akıcılığı ilişkilendirme", "Metni rahat okuma hızınızla sesli okuyunuz; okuma süreniz kaydedilecek ve hızınız konuşma hızına yakınlık bakımından değerlendirilecektir.", "Öğrenci metni konuşma hızına yakın, takılmadan ilerleyen bir hızla okur.", ["Okuma süresi kaydı", "Hızın konuşma akışına yakınlığı"], ["oral-performance"], oral(["Okuma hızının normal konuşma hızına yakınlığı", "Hız artarken sözcük doğruluğunun korunması"])),
      task("speech-vs-read-rate", "Konuşma hızıyla okuma hızını karşılaştırma", "aynı-içeriğin-anlatım-ve-okuma-kaydı", "Öğrencinin konuyu kendi sözleriyle anlattığı kayıt ve aynı bilgiyi içeren metni okuduğu kayıt.", "Okuma hızını kendi konuşma hızıyla kıyaslama", "Önce konuyu kendi sözlerinizle anlatınız; sonra aynı bilgiyi içeren metni okuyunuz. İki kayıttaki hız farkı öğretmenle birlikte incelenecektir.", "Öğrenci okuma hızını kendi doğal konuşma hızına yaklaştırır.", ["İki kayıttaki hız farkı", "Okumanın konuşma akışına yakınlığı"], ["oral-performance", "process-log"], oral(["Okuma hızının öğrencinin kendi konuşma hızına yakınlığı"], { requiresMultipleApplications: true })),
      task("speed-accuracy-balance", "Hız ile doğruluk dengesini yönetme", "üç-farklı-hızda-okuma-kaydı-ve-ölçüt-kartı", "Aynı kısa metnin yavaş, rahat ve hızlı okunduğu üç kayıt.", "Hız-doğruluk dengesini sınama", "Metni yavaş, rahat ve hızlı olmak üzere üç kez okuyunuz; anlamın ve doğruluğun en iyi korunduğu hızı kayıtlara bakarak seçiniz.", "Öğrenci hız arttıkça doğruluğun ve anlamın nasıl değiştiğini kayıtla gösterir ve dengeli hızı seçer.", ["Üç okumadaki hata ve anlam durumu", "Dengeli hız seçimi"], ["oral-performance", "process-log"], observed(["Hız-doğruluk dengesi", "Dengeli hızın kayıtla gerekçelendirilmesi"], { evaluationEnvironment: "reading-aloud-station" })),
      task("genre-rate", "Metin türüne göre hızı ayarlama", "diyalog-ve-bilgilendirici-metin-çifti", "Aynı uzunlukta bir diyalog ve bir bilgilendirici metin.", "Metin türüne göre hızı uyarlama", "Diyalog ve bilgilendirici metni okuyunuz; iki metinde hızınızı neden aynı veya farklı tuttuğunuz gözlemlenecektir.", "Öğrenci okuma hızını metin türünün gerektirdiği akışa göre ayarlar.", ["İki metindeki hız farkı", "Farkın türle ilişkisi"], ["oral-performance"], oral(["Okuma hızının metin türüne uygun ayarlanması"])),
      task("sustained-rate", "Uzun metin boyunca hızı sürdürme", "iki-bölümlü-metin-ve-bölüm-süreleri", "İlk ve son bölümü benzer güçlükte, birkaç paragraflık metin.", "Hız tutarlılığını sürdürme", "Metnin ilk ve son bölümünü aynı akışla okuyunuz; iki bölümdeki hız farkı kaydedilecektir.", "Öğrenci okuma hızını metnin başından sonuna dengeli biçimde sürdürür.", ["Bölümler arası süre farkı", "Sona doğru takılma veya hızlanma"], ["oral-performance"], oral(["Okuma hızının metin boyunca tutarlılığı"], { requiresMultipleApplications: true })),
    ],
  },
  {
    id: "pilot:T.O.5.2:punctuation-pausing", outcomeCode: "T.O.5.2", components: [],
    measurableBehavior: "Öğrenci, sesli okurken noktalama işaretlerine ve anlam birimlerine göre duraklamalarını düzenler.",
    assessedScope: "Duraklama; hız, sözcük doğruluğu ve vurgu/tonlama ayrı becerilerdir.",
    legacySkillIds: ["T.O.5.2.prosody"], priorVarietySkillIds: ["teacher-skill:T.O.5.2:prosody"],
    tasks: [
      task("punctuation-cues", "Noktalama işaretine göre duraklama", "virgül-nokta-ünlem-ve-soru-işaretli-metin", "Farklı işaretlerin farklı sürede duraklama gerektirdiği kısa metin.", "Noktalama işaretini duraklamaya çevirme", "Metni sesli okuyunuz; her noktalama işaretinde uygun süre duraklamanız gözlenecektir.", "Öğrenci noktalama işaretlerine uygun sürelerde durur ve işaret olmayan yerde gereksiz durmaz.", ["İşaretlerde yapılan duraklamalar", "Gereksiz duraklamalar"], ["oral-performance"], oral(["Noktalama işaretlerine uygun duraklama"])),
      task("meaning-unit-chunking", "Anlam birimlerine göre duraklama planı", "noktalamasız-uzun-cümle-ve-anlam-birimi-notları", "Virgülle ayrılmamış, anlam birimlerine bölünerek okunması gereken uzun cümleler.", "Cümleyi anlam birimlerine ayırma", "Cümleyi okumadan önce duraklama yerlerini işaretleyiniz; ardından işaretlerinize göre sesli okuyunuz.", "Öğrenci cümleyi anlam birimlerine ayırarak okur ve duraklamalarını planına uygun yapar.", ["İşaretlenen duraklama yerleri", "Okumadaki duraklamaların plana uyması"], ["visual-annotation", "oral-performance"], oral(["Anlam birimlerine göre duraklama"])),
      task("punctuation-meaning-shift", "Noktalamanın anlam farkını duraklamayla gösterme", "aynı-sözcüklerin-farklı-noktalamayla-yazıldığı-iki-cümle", "Virgülün yeri değişince anlamı değişen iki cümle.", "Noktalama farkını seslendirmeye yansıtma", "İki cümleyi okuyunuz; noktalama farkından doğan anlam farkını duraklamanızla gösteriniz.", "Öğrenci aynı sözcük dizisini noktalamaya göre farklı duraklamayla seslendirerek anlam farkını yansıtır.", ["İki okumadaki duraklama farkı", "Farkın anlamı yansıtması"], ["oral-performance"], oral(["Noktalama farkının duraklamayla yansıtılması"])),
      task("list-and-dialogue-marks", "Sıralama ve diyalog işaretlerinde duraklama", "virgülle-sıralı-ögeler-ve-konuşma-çizgili-diyalog", "Sıralı öğeler içeren cümle ve konuşma çizgisiyle ayrılmış kısa diyalog.", "İşaret işlevine göre duraklamayı ayırt etme", "Sıralamayı ve diyaloğu okuyunuz; virgül ve konuşma çizgisi için duraklamalarınızı ayrı ayrı yapınız.", "Öğrenci sıralama virgülü ile konuşma çizgisinin gerektirdiği duraklamaları farklı biçimlerde uygular.", ["Sıralama duraklamaları", "Konuşma çizgisinde konuşan değişimi"], ["oral-performance"], oral(["İşaretin işlevine göre duraklamanın ayırt edilmesi"])),
      task("pause-repair-from-recording", "Duraklama hatasını kayıttan teşhis edip düzeltme", "duraklama-hatalı-örnek-okuma-kaydı-ve-metin", "Anlamı bozacak yerde duraklayan kısa örnek okuma kaydı.", "Kayıttan duraklama hatasını teşhis etme", "Örnek okumayı dinleyiniz; duraklamanın anlamı bozduğu yeri belirleyiniz ve aynı bölümü doğru duraklamayla okuyunuz.", "Öğrenci örnekteki duraklama hatasını bulur ve aynı bölümü doğru duraklamayla yeniden okur.", ["Belirlenen duraklama hatası", "Düzeltilmiş okuma"], ["oral-performance", "process-log"], oral(["Duraklama hatasının belirlenip düzeltilmesi"], { requiresMultipleApplications: true })),
    ],
  },
  {
    id: "pilot:T.O.5.2:stress-intonation", outcomeCode: "T.O.5.2", components: [],
    measurableBehavior: "Öğrenci, sesli okurken vurgu ve tonlamayı metnin türüne, anlamına ve noktalama işaretlerine göre düzenler.",
    assessedScope: "Vurgu ve tonlama; hız, doğruluk ve duraklama ayrı becerilerdir.",
    legacySkillIds: ["T.O.5.2.prosody"], priorVarietySkillIds: ["teacher-skill:T.O.5.2:prosody"],
    tasks: [
      task("poem-feeling", "Şiirde duyguya göre tonlama", "duygu-ipuçlu-kısa-şiir", "Sevinç, özlem veya merak gibi duygusu belirgin dize/dörtlük.", "Duyguyu sese yansıtma", "Şiiri duygusunu yansıtarak sesli okuyunuz; tonlamanızı dizelerdeki duyguyla ilişkilendiriniz.", "Öğrenci şiirin duygusunu tonlama ve vurguyla yansıtır.", ["Duyguya uygun tonlama", "Önemli sözcüklerde vurgu"], ["oral-performance"], oral(["Şiirin duygusunu yansıtan tonlama"])),
      task("dialogue-character", "Diyalogda karakter duygusuna göre okuma", "iki-karakterli-farklı-duygulu-diyalog", "Bir karakter öfkeli, diğeri sakin konuşan kısa diyalog.", "Karakter duygusuna göre ses ayırma", "Diyaloğu iki rolü de okuyarak seslendiriniz; karakterlerin duygusunu sesinizle ayırt ediniz.", "Öğrenci iki karakterin duygusunu farklı vurgu ve tonlamayla ayırt edilebilir kılar.", ["İki karakter arasındaki ses farkı", "Duygunun metin ipucuyla uyumu"], ["oral-performance"], oral(["Karakter duygusuna göre tonlama"])),
      task("genre-stress", "Metin türüne göre vurgu ayarlama", "aynı-konulu-bilgilendirici-ve-öyküleyici-parça", "Aynı konuyu bir kez bilgi, bir kez öykü diliyle anlatan kısa parçalar.", "Türe göre vurgu seçme", "İki parçayı okuyunuz; vurguyu bilgilendirici parçada ve öyküleyici parçada farklı biçimde kullanınız.", "Öğrenci vurguyu metin türüne göre farklı yerlere ve biçimlerde yerleştirir.", ["İki parçadaki vurgu farkı", "Farkın türle ilişkisi"], ["oral-performance"], oral(["Metin türüne uygun vurgu"])),
      task("question-exclamation-tone", "Soru ve ünlem cümlelerinde tonlama", "soru-ve-ünlem-cümleleri-içeren-kısa-metin", "Soru, ünlem ve düz cümlelerin art arda geldiği kısa metin.", "Cümle türünü tonlamaya çevirme", "Metni okuyunuz; soru ve ünlem cümlelerini düz cümlelerden tonlamanızla ayırt ediniz.", "Öğrenci soru ve ünlem cümlelerinin tonlamasını düz cümlelerden ayırt edilebilir biçimde yapar.", ["Soru cümlelerinde tonlama", "Ünlem cümlelerinde tonlama"], ["oral-performance"], oral(["Cümle türüne göre tonlama"])),
      task("meaning-focus-stress", "Anlam odağına göre vurgu kaydırma", "tek-cümle-ve-farklı-odak-soruları", "Aynı cümle için 'Kim?', 'Ne?', 'Ne zaman?' odaklı üç soru.", "Anlam odağına göre vurguyu kaydırma", "Aynı cümleyi her soruya yanıt olacak biçimde okuyunuz; vurguyu sorunun odağına taşıyınız.", "Öğrenci vurguyu cümlenin farklı sözcüklerine kaydırarak anlam odağını değiştirir.", ["Her okumada vurgulanan sözcük", "Vurgunun soruyla uyumu"], ["oral-performance"], oral(["Vurgunun anlam odağına göre yerleştirilmesi"], { requiresMultipleApplications: true })),
    ],
  },
  {
    id: "pilot:T.O.5.2:silent-reading-fluency", outcomeCode: "T.O.5.2", components: [],
    measurableBehavior: "Öğrenci, sessiz okurken okuma hızını ve duraklamalarını anlamı yansıtacak biçimde düzenler.",
    assessedScope: "Sessiz okuma akıcılığı süre, geri dönüş ve duraklama kayıtlarıyla izlenir; sessiz okuma doğrudan gözlenemediğinden ortam süreç gözlemidir.",
    legacySkillIds: [], priorVarietySkillIds: [],
    tasks: [
      task("timed-silent-read-check", "Süre kaydı ve anlam kontrolüyle sessiz okuma", "zamanlı-sessiz-okuma-metni-ve-kayıt-formu", "Düzeye uygun kısa metin; başlangıç/bitiş süresi ve öğretmenin sorduğu iki anlam kontrol sorusu için kayıt formu.", "Hız ve anlama dengesini kanıtlama", "Metni sessiz okuyunuz ve bitirme sürenizi not ediniz; ardından öğretmenin sorduğu iki soruyla okuduğunuzu anlayıp anlamadığınız gözlenecektir.", "Öğrenci sessiz okumada anlamı kaybetmeden uygun sürede metni bitirir.", ["Süre kaydı", "Anlam kontrol yanıtlarının metne uygunluğu"], ["process-log"], observed(["Sessiz okuma süresi", "Anlam kontrolüyle hız-anlam dengesi"])),
      task("backtrack-marking", "Takılma ve geri dönüş yerlerini işaretleme", "satır-aralıklı-kopya-metin", "Öğrencinin işaretleme yapabileceği, satır aralığı geniş kopya metin.", "Okuma sırasındaki takılmaları izleme", "Metni sessiz okurken yavaşladığınız veya geri döndüğünüz yerleri işaretleyiniz; her işaret için olası nedeni yazınız.", "Öğrenci sessiz okuma sırasında takıldığı yerleri fark eder ve nedenini belirtir.", ["İşaretlenen takılma yerleri", "Nedenlerin metindeki özellikle ilişkisi"], ["visual-annotation", "process-log"], observed(["Takılma ve geri dönüşlerin farkında olma"])),
      task("meaning-pause-points", "Anlamı kuran duraklama noktaları", "anlam-yoğun-paragraf-ve-duraklama-işareti-kartı", "Düşünce geçişleri belirgin, bir paragraflık metin.", "Anlamı yansıtan duraklamaları belirleme", "Metni sessiz okurken anlamı kurmak için durduğunuz yerleri işaretleyiniz; bir duraklamanın anlamı nasıl desteklediğini yazınız.", "Öğrenci sessiz okumada duraklamalarını anlam geçişlerine göre yapar.", ["İşaretlenen duraklama noktaları", "Duraklama-anlam ilişkisi"], ["visual-annotation", "process-log"], observed(["Anlam geçişlerine bağlı duraklamalar"])),
      task("text-type-silent-rate", "Metin türüne göre sessiz okuma hızı", "bilgi-metni-ve-öykü-parçası-ile-süre-çizelgesi", "Eşit uzunlukta bir bilgi metni ve bir öykü parçası.", "Hızı metin türüne göre uyarlama", "İki metni sessiz okuyunuz; süre ve duraklama farkını çizelge üzerinde işaretleyip nedenini açıklayınız.", "Öğrenci sessiz okuma hızını ve duraklamalarını metin türüne göre uyarlar.", ["İki metindeki süre farkı", "Farkın nedeni"], ["process-log", "visual-annotation"], observed(["Sessiz okuma hızının metin türüne uyarlanması"])),
      task("silent-vs-aloud", "Sessiz ve sesli okumayı karşılaştırma", "aynı-metnin-sessiz-ve-sesli-okuma-kayıtları", "Aynı kısa metin için iki okuma kaydı formu.", "Okuma biçimlerinin akıcılığını karşılaştırma", "Metni önce sessiz, sonra sesli okuyunuz; iki okumadaki hız ve duraklama farklarını kayıtlarla karşılaştırınız.", "Öğrenci sessiz ve sesli okumasındaki hız ve duraklama farkını kayıtla açıklar.", ["İki okumanın kayıtları", "Farkın açıklaması"], ["process-log", "oral-performance"], observed(["Sessiz ve sesli okumadaki hız/duraklama farkını açıklama"])),
    ],
  },
  {
    id: "pilot:T.O.5.2:fluency-progress-monitoring", outcomeCode: "T.O.5.2", components: [],
    measurableBehavior: "Öğrenci, farklı zamanlardaki akıcı okuma kayıtlarını rubrik veya ölçeğe göre izleyerek güçlü ve gelişmeye açık yönlerini belirler.",
    assessedScope: "Zaman içindeki gelişim; tek bir ölçüm gelişim kanıtı sayılmaz. Tanılama ve izleme öğretmen sorumluluğundadır; bu beceri öğrencinin izlemeye katılımını ölçer.",
    legacySkillIds: [], priorVarietySkillIds: [],
    tasks: [
      task("baseline-vs-recheck", "Tanılama ve izleme okumasını karşılaştırma", "aynı-düzeyde-iki-metin-ve-akıcı-okuma-rubriği", "Dönem başında ve sonradan alınmış iki okuma kaydı; öğretmenin kullandığı rubrik.", "Gelişimi rubrik kanıtıyla karşılaştırma", "Dönem başındaki ve şimdiki okuma kayıtlarını rubriğe göre karşılaştırınız; en çok gelişen ölçütü kanıtla gösteriniz.", "Öğrenci iki ölçüm arasındaki gelişimi rubrik ölçütü ve kayıt örneğiyle belirtir.", ["İki kaydın rubrik karşılaştırması", "Gelişen ölçütün kayıt örneği"], ["process-log", "oral-performance"], observed(["İki ölçüm arasındaki gelişimin rubrikle gösterilmesi"])),
      task("rubric-self-check", "Kendi okumasını ölçeğe göre değerlendirme", "akıcı-okuma-öz-değerlendirme-ölçeği-ve-kayıt", "Öğrencinin kendi okuma kaydı ve ölçüt başına üç düzeyli öz değerlendirme ölçeği.", "Ölçüte göre öz izleme", "Kendi okumanızı dinleyiniz ve ölçeği işaretleyiniz; her işaretinizin kayıtta hangi örneğe dayandığını yazınız.", "Öğrenci öz değerlendirmesini kayıttan örnekle destekler.", ["Ölçek işaretleri", "Her işaretin kayıttaki örneği"], ["process-log"], observed(["Öz değerlendirmenin kayıtla tutarlılığı"])),
      task("peer-feedback", "Eş gözleminden gelişim hedefi çıkarma", "eşli-okuma-ve-gözlem-kartı", "Eşin işaretlediği kısa gözlem kartı ve öğrencinin kendi okuması.", "Dış geri bildirimden hedef türetme", "Eşinize metni okuyunuz; eşinizin gözlem kartındaki geri bildirimi kullanarak bir gelişim hedefi yazınız.", "Öğrenci eş geri bildirimini kullanarak ölçülebilir bir gelişim hedefi belirler.", ["Gözlem kartındaki geri bildirim", "Geri bildirimle bağlantılı hedef"], ["process-log", "oral-performance"], observed(["Geri bildirime dayalı gelişim hedefi belirleme"])),
      task("repeated-reading-cycle", "Tekrarlı okuma döngüsünde gelişimi izleme", "aynı-metnin-üç-tekrarlı-okuma-kaydı", "Aynı kısa metnin üç ardışık okuma kaydı ve her okuma için tek ölçüt seçim formu.", "Tekrarla gelişimi izleme", "Aynı metni üç kez okuyunuz; her okumadan sonra bir ölçütü iyileştirmeyi deneyip değişimi kayıtlarla gösteriniz.", "Öğrenci tekrarlı okumada seçtiği ölçütteki değişimi kayıtla gösterir.", ["Üç okuma kaydı", "Seçilen ölçütteki değişim"], ["process-log", "oral-performance"], observed(["Tekrarlı okumada seçilen ölçütün gelişimi"])),
      task("goal-and-method", "Rubrik sonucundan hedef ve çalışma yöntemi belirleme", "rubrik-sonucu-ve-çalışma-yöntemi-listesi", "Gelişmeye açık bir ölçütü gösteren rubrik sonucu ve eşli okuma, koro okuma, tekrarlı okuma gibi yöntemler.", "Sonuçtan hedef ve yöntem türetme", "Rubrik sonucunuzdaki gelişmeye açık ölçütü seçiniz; bir sonraki ölçüm için hedefinizi ve çalışma yönteminizi yazınız.", "Öğrenci gelişmeye açık ölçütüne uygun bir hedef ve çalışma yöntemi seçer.", ["Seçilen ölçüt", "Hedef ve yöntemin ölçütle uyumu"], ["process-log"], observed(["Hedef ve yöntemin gelişmeye açık ölçütle uyumu"])),
    ],
  },

  // ───────────── T.O.5.3 Okumada strateji, yöntem ve teknik seçimlerini yönetebilme ─────────────
  {
    id: "pilot:T.O.5.3:reading-situation-analysis", outcomeCode: "T.O.5.3", components: ["T.O.5.3/a"],
    measurableBehavior: "Öğrenci, okuma amacını, ilgi ve ihtiyacını ve metnin özelliklerini birlikte çözümleyerek okuma sürecinde nelere dikkat edeceği konusunda görüş oluşturur.",
    assessedScope: "Okuma durumunun ve metin özelliklerinin çözümlenmesi; süre/erişim analizi ve strateji/yöntem seçimi ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.3/a"],
    tasks: [
      task("text-demand-profile", "Metnin okuma gereksinimi profilini çıkarma", "kısa-metin-ve-gereksinim-çizelgesi", "Yapısı, zor sözcükleri, uzunluğu ve görselleri belirgin kısa metin.", "Metin özelliklerinden okuma gereksinimi çıkarma", "Metnin yapısını, zor sözcüklerini ve uzunluğunu çizelgeye işleyiniz; bu özelliklerin okurken hangi dikkati gerektirdiğini yazınız.", "Öğrenci metin özelliklerini belirler ve her birinin okuma sürecine etkisini açıklar.", ["Çizelgedeki metin özellikleri", "Özellik-okuma gereksinimi ilişkisi"], ["table-entry", "short-open"]),
      task("same-text-two-purposes", "Aynı metin için iki farklı amaçla dikkat noktaları", "tek-metin-ve-iki-farklı-amaç-kartı", "Aynı metin 'sınava hazırlanma' ve 'merakla okuma' amaçlarıyla verilir.", "Amaca göre dikkat noktalarını değiştirme", "Aynı metni iki amaçla okurken dikkat edeceğiniz noktaları karşılaştırınız.", "Öğrenci amaç değişince okurken dikkat edeceği noktaların da değiştiğini gösterir.", ["İki amaç için dikkat noktaları", "Farkı doğuran amaç"], ["table-entry", "long-open"]),
      task("reader-text-fit", "Okur özelliği ile metin özelliğini eşleştirme", "öğrenci-not-kartı-ve-metin-özeti", "Öğrencinin bazı terimleri bilmediği ama konuya ilgisinin yüksek olduğu kısa not.", "Okur durumu ile metin özelliğini ilişkilendirme", "Öğrencinin ilgi ve ihtiyaç notunu metnin özellikleriyle karşılaştırınız; okumayı kolaylaştıracak ve zorlaştıracak durumları yazınız.", "Öğrenci okurun durumunu metin özellikleriyle birlikte değerlendirir.", ["Kolaylaştıran ve zorlaştıran durumlar", "Notla metin arasındaki ilişki"], ["table-entry", "evidence-justified"]),
      task("structure-recognition", "Metin yapısını tanıyarak okuma gereksinimi belirleme", "karşılaştırma-neden-sonuç-ve-sıralama-yapılı-üç-paragraf", "Her biri farklı yapıda üç kısa paragraf.", "Metin yapısı ipucunu belirleme", "Paragrafların yanına yapılarını işaretleyerek belirleyiniz; her yapının okurken hangi bilgilere dikkat etmenizi gerektirdiğini yazınız.", "Öğrenci metin yapısını ipucuyla belirler ve okuma dikkatini yapıya göre ayarlar.", ["Belirlenen yapı ve ipucu", "Yapıya bağlı dikkat noktası"], ["visual-annotation", "short-open"]),
      task("pre-read-scan", "Taramayla okuma öncesi analiz", "başlık-alt-başlık-görsel-ve-ilk-cümleler", "Okunmadan önce yalnızca başlık, alt başlık, görsel ve ilk cümleler gösterilir.", "Tarama bilgisinden metin özelliğini kestirme", "Metni okumadan önce başlık, alt başlık ve görsellere bakarak metnin özelliklerini ve amacınıza uygunluğunu yazınız.", "Öğrenci tarama ipuçlarından metnin özelliklerini ve amaçla ilişkisini çıkarır.", ["Taramadan çıkarılan özellikler", "Amaca uygunluk kararı"], ["bullet-list", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.3:time-resource-analysis", outcomeCode: "T.O.5.3", components: ["T.O.5.3/a"],
    measurableBehavior: "Öğrenci, okuma faaliyetinin süresini ve gerekirse farklı kaynaklardan bilgiye erişim olanaklarını, okuma sürecini sınırlayan veya genişleten koşullar olarak çözümler.",
    assessedScope: "Koşulların okuma sürecine etkisi; materyal seçimi (T.O.5.1) ve strateji/yöntem seçimi ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.3/a"],
    tasks: [
      task("short-time-limit", "Kısıtlı sürenin okuma derinliğine etkisi", "on-dakikalık-okuma-durumu-kartı", "Uzun bir metin ve kısa bir okuma süresi.", "Sürenin okuma sürecine etkisini çıkarma", "Okuma için süreniz kısıtlıdır; bu sürenin metnin hangi bölümlerini ayrıntılı okumanıza izin vermeyeceğini yazınız.", "Öğrenci sürenin okuma derinliğini nasıl sınırladığını somut bölümlerle açıklar.", ["Süre-derinlik ilişkisi", "Sınırlanan bölümler"], ["short-open", "evidence-justified"]),
      task("extra-info-access", "Ek bilgiye erişim yollarını belirleme", "ek-bilgi-gereksinimi-ve-erişim-durumu-listesi", "Metinde bir bilgi eksiktir; erişim yolları listelenir (sözlük, kitaplık, yetişkin, genel ağ).", "Gerektiğinde bilgiye ulaşma yollarını belirleme", "Metindeki eksik bilgiye ulaşmak için erişebileceğiniz yolları belirleyiniz ve okuma sırasında bunları ne zaman kullanacağınızı yazınız.", "Öğrenci erişilebilir kaynakları belirler ve okuma akışındaki kullanım yerini söyler.", ["Belirlenen erişim yolları", "Okuma akışında kullanım anı"], ["bullet-list", "evidence-justified"]),
      task("deadline-split", "Teslim tarihine göre okumayı bölümleme", "uzun-metin-ve-üç-günlük-teslim-planı", "Üç gün içinde bitirilmesi gereken uzun metin ve günlük okuma süreleri.", "Süreyi okuma aşamalarına yayma", "Verilen günlük sürelere göre metni nasıl bölümleyeceğinizi şemada işaretleyiniz; hangi bölümleri tarayarak geçeceğinizi belirtiniz.", "Öğrenci okuma sürecini sürelere göre bölümler ve gerekli yerde tarama kararı verir.", ["Bölümleme planı", "Tarama kararının süreye dayanması"], ["table-entry", "visual-annotation"]),
      task("offline-online", "Erişim durumuna göre okuma sürecini yeniden kurma", "genel-ağ-erişimi-olan-ve-olmayan-iki-senaryo", "Aynı okuma görevi iki erişim durumunda verilir.", "Erişim koşuluna göre süreci uyarlama", "İki senaryoda okuma sürecinizin nerelerde farklılaşacağını karşılaştırınız.", "Öğrenci erişim koşulunun okuma sürecinde hangi adımları değiştirdiğini gösterir.", ["İki senaryo için süreç farkı", "Farkın erişim koşuluyla ilişkisi"], ["table-entry", "long-open"]),
      task("constraint-priority", "Koşullar arasında öncelik belirleme", "süre-erişim-ve-ilgi-kartları", "Süre kısa, erişim sınırlı ve öğrencinin ilgisi yüksektir; koşullar birbirini zorlar.", "Birden çok koşulu önceliklendirme", "Verilen koşulların okuma sürecinizi nasıl etkilediğini sıralayınız; hangi koşulu önce hesaba katacağınızı gerekçelendiriniz.", "Öğrenci koşulları önem sırasına koyar ve önceliğini gerekçelendirir.", ["Koşul sıralaması", "Önceliğin gerekçesi"], ["bullet-list", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.3:strategy-selection", outcomeCode: "T.O.5.3", components: ["T.O.5.3/b"],
    measurableBehavior: "Öğrenci, okuma durumunun analizine göre ön bilgileri harekete geçirme, tahmin etme, görselleştirme, çıkarım yapma, özetleme, soru sorma veya metin yapısını çözümleyip bilgileri organize etme stratejilerinden uygun olanı seçer.",
    assessedScope: "Stratejinin seçimi ve gerekçesi; stratejiyi uygulama ve strateji adlarını ezberleme hedef değildir. Yöntem/teknik seçimi ayrı beceridir.",
    legacySkillIds: ["T.O.5.3.strategy"], priorVarietySkillIds: ["teacher-skill:T.O.5.3/b"],
    tasks: [
      task("goal-strategy-match", "Okuma amacına uygun stratejiyi seçme", "dört-okuma-amacı-ve-yedi-strateji-kartı", "Amaçlar: bilgiyi hatırlama, tahmin yürütme, konuyu özetleme, anlamadığı yeri çözme.", "Amaç-strateji eşleştirme", "Her okuma amacı için strateji kartlarından uygun olanı seçiniz; seçtiğiniz stratejinin amaca nasıl hizmet ettiğini yazınız.", "Öğrenci amaca hizmet eden stratejiyi seçer ve nedenini açıklar.", ["Amaç-strateji eşleşmesi", "Stratejinin amaca hizmet gerekçesi"], ["table-entry", "evidence-justified"]),
      task("structure-organize-choice", "Metin yapısına göre bilgi düzenleme stratejisi seçme", "karşılaştırma-yapılı-metin-ve-strateji-seçenekleri", "Karşılaştırma ve neden-sonuç yapılı iki kısa metin; strateji seçenekleri arasında yapı çözümleme ve organize etme de vardır.", "Metin yapısı ipucuyla strateji seçme", "Metnin yapısını belirleyiniz; bilgileri düzenlemek için hangi stratejiyi seçeceğinizi ve nedenini yazınız.", "Öğrenci metin yapısını belirler ve bilgileri organize etmeye uygun stratejiyi seçer.", ["Belirlenen metin yapısı", "Yapıya uygun strateji gerekçesi"], ["short-open", "evidence-justified"]),
      task("unfamiliar-topic-strategy", "Konuya yabancı olunca strateji seçme", "bilinmeyen-konuda-başlık-ve-ilk-paragraf", "Öğrencinin ön bilgisinin az olduğu bir konu.", "Bilgi eksikliğine göre strateji seçme", "Bu konuda az bilgi sahibi olduğunuzu varsayarak okumaya başlamadan hangi stratejiyi seçeceğinizi ve ilk adımınızı yazınız.", "Öğrenci bilgi eksikliğine uygun stratejiyi seçer ve ilk adımını belirtir.", ["Seçilen strateji", "İlk adımın stratejiyle uyumu"], ["short-open", "evidence-justified"]),
      task("strategy-sequence", "Okuma öncesi, sırası ve sonrası için strateji sıralama", "uzun-metin-ve-karışık-strateji-kartları", "Okuma öncesi, sırası ve sonrasına yerleştirilebilecek strateji kartları.", "Stratejileri okuma aşamasına göre sıralama", "Kartları okuma öncesi, okuma sırası ve okuma sonrası sütunlarına yerleştiriniz; birini neden o sütuna koyduğunuzu yazınız.", "Öğrenci stratejileri uygun okuma aşamasına yerleştirir.", ["Sütunlara yerleştirme", "Bir yerleştirmenin gerekçesi"], ["table-entry", "evidence-justified"]),
      task("strategy-misfit-repair", "Amaca uymayan strateji seçimini düzeltme", "yanlış-strateji-seçmiş-öğrenci-örneği", "Örnek öğrenci kısa bir bilgiyi bulmak için metnin tamamını özetlemeye çalışır.", "Seçim-amaç uyumsuzluğunu teşhis etme", "Örnek öğrencinin stratejisini amacıyla karşılaştırınız; uyumsuzluğu belirtip daha uygun stratejiyi düzelterek yeniden yazınız.", "Öğrenci strateji-amaç uyumsuzluğunu fark eder ve uygun stratejiyi gerekçesiyle önerir.", ["Uyumsuzluğun belirlenmesi", "Önerilen strateji"], ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.3:method-technique-selection", outcomeCode: "T.O.5.3", components: ["T.O.5.3/b"],
    measurableBehavior: "Öğrenci, okuma amacı, metin ve kendi okuma düzeyine göre sesli, sessiz, eşli, koro, tekrarlı, göz atarak, not alarak, işaretleyerek gibi yöntem ve tekniklerden uygun olanı seçer.",
    assessedScope: "Yöntem ve tekniğin seçimi ve gerekçesi; strateji seçimi ayrı beceridir.",
    legacySkillIds: ["T.O.5.3.strategy"], priorVarietySkillIds: ["teacher-skill:T.O.5.3/b"],
    tasks: [
      task("skim-or-close", "Göz atarak mı ayrıntılı mı okuma kararı", "üç-okuma-görevi-ve-iki-teknik-kartı", "Görevler: bir bilgiyi bulma, konuyu anlama, ayrıntı hatırlama.", "Göreve göre okuma tekniğini seçme", "Her görev için göz atarak okuma ile ayrıntılı okumadan uygun olanı seçiniz; seçiminizin nedenini yazınız.", "Öğrenci görevin gerektirdiği okuma derinliğine göre teknik seçer.", ["Görev başına seçilen teknik", "Seçimin görevle ilişkisi"], ["table-entry", "evidence-justified"]),
      task("level-based-technique", "Okuma düzeyine göre yöntem seçme", "üç-öğrenci-profili", "Biri akıcı okumada güçlük çeken, biri hızlı okuyan, biri yeni konuyla karşılaşan öğrenci.", "Öğrenci düzeyini yönteme çevirme", "Her öğrenci profili için sesli, eşli, tekrarlı, sessiz okuma yöntemlerinden uygun olanı seçiniz; nedenini profil bilgisiyle açıklayınız.", "Öğrenci okuma düzeyini yöntem seçiminin dayanağı olarak kullanır.", ["Profil başına yöntem", "Profil bilgisine dayalı gerekçe"], ["table-entry", "evidence-justified"]),
      task("note-marking-technique", "Not alma ve işaretleme tekniğini ayırt etme", "bilgi-metni-ve-üç-teknik-örneği", "Anahtar sözcük işaretleme, kenar notu ve soru yazma örnekleri.", "Tekniğin amaçla uygunluğunu değerlendirme", "Metin için hangi tekniğin kendi amacınıza en uygun olduğunu seçiniz; diğer iki tekniğin sizin için neden daha az uygun olduğunu yazınız.", "Öğrenci tekniği kendi amacına göre seçer ve diğerlerini gerekçeyle eler.", ["Seçilen teknik", "Elenen tekniklerin gerekçesi"], ["short-open", "evidence-justified"]),
      task("group-reading-fit", "Grup okuma yöntemlerinin metne uygunluğu", "diyalog-ve-şiir-metni-ve-grup-okuma-seçenekleri", "Koro, okuma tiyatrosu, eşli okuma ve bireysel okuma seçenekleri.", "Metin türüne uygun grup yöntemi seçme", "Metinlerden her biri için uygun grup okuma yöntemini seçiniz; metnin hangi özelliğinin bu yöntemi uygun kıldığını yazınız.", "Öğrenci metin türünün özelliğine uygun grup okuma yöntemini seçer.", ["Metin başına seçilen yöntem", "Metin özelliğine dayalı gerekçe"], ["table-entry", "short-open"]),
      task("technique-mismatch-repair", "Uygun olmayan tekniği düzeltme", "hatalı-teknik-seçmiş-öğrenci-örneği", "Örnek öğrenci tek bir bilgi arayışında tüm metni ezberlemeye çalışır.", "Teknik-amaç uyumsuzluğunu teşhis etme", "Örnek öğrencinin tekniğini amacıyla karşılaştırınız; uyumsuzluğu belirtip seçimi daha uygun teknikle düzelterek yeniden yazınız.", "Öğrenci uyumsuz tekniği fark eder ve amaca uygun bir teknik önerir.", ["Uyumsuzluğun belirlenmesi", "Önerilen teknik"], ["text-rewrite", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.3:choice-revision", outcomeCode: "T.O.5.3", components: ["T.O.5.3/b"],
    measurableBehavior: "Öğrenci, okuma sırasında anlamama veya amacına ulaşamama gibi bir sorunla karşılaştığında strateji, yöntem veya tekniğini değiştirir ya da gerekçesiyle sürdürür.",
    assessedScope: "Seçimi sorun karşısında gözden geçirme; ilk seçim ayrı beceridir. Programda bu davranış 'değişikliğe gidebilir' biçiminde isteğe bağlı olduğundan öğretmen onayına tabidir.",
    legacySkillIds: ["T.O.5.3.adapt"], priorVarietySkillIds: ["teacher-skill:T.O.5.3/b"],
    tasks: [
      task("stuck-diagnosis", "Anlama sorununun nedenini bulma", "okuma-günlüğü-parçası", "Öğrencinin bir paragrafta anlamadığını yazdığı kısa günlük notu.", "Sorunun kaynağını çözümleme", "Günlük notunu okuyunuz; öğrencinin anlama sorununun olası nedenini belirleyiniz ve bunu notun hangi ifadesinden çıkardığınızı yazınız.", "Öğrenci sorunu bir okuma güçlüğüne bağlar ve çıkarımını nottaki ifadeyle destekler.", ["Belirlenen sorun nedeni", "Notun dayanak ifadesi"], ["evidence-justified", "short-open"]),
      task("switch-decision", "Seçimi değiştirme kararı verme", "iki-aşamalı-okuma-senaryosu", "İlk aşamada seçilen sessiz okuma tekniği ikinci aşamada anlamayı güçleştirir.", "Sorun karşısında seçimi yeniden değerlendirme", "Okuyucunun ikinci aşamada yaşadığı sorunu belirleyiniz; yöntem/tekniği nasıl değiştireceğini ve nedenini yazınız.", "Öğrenci sorun karşısında yöntem veya tekniği değiştirir ve değişikliği gerekçelendirir.", ["Belirlenen sorun", "Yeni seçim ve gerekçesi"], ["evidence-justified", "table-entry"]),
      task("think-aloud-log", "Okurken süreç kaydı tutma", "okuma-sırasında-kayıt-formu", "Öğrencinin üç durakta ne yaptığını, ne zaman takıldığını ve ne değiştirdiğini yazdığı form; öğretmen gözlemiyle desteklenir.", "Okuma sürecini izleyip kaydetme", "Metni okurken üç durakta durup ne yaptığınızı, takıldığınız yeri ve gerekirse neyi değiştirdiğinizi forma yazınız.", "Öğrenci okuma sürecini izler, takıldığında değişiklik yapar ve bunu kayda geçirir.", ["Durak kayıtları", "Sorun ve değişiklik ilişkisi"], ["process-log"], observed(["Okuma sırasında seçimi izleme ve değiştirme"])),
      task("option-bank", "Sorun karşısında alternatif seçenek üretme", "sorun-kartı-ve-yöntem-bankası", "Sözcük anlamı bilinmiyor, bölüm çok karışık, amaç değişti gibi sorun kartları.", "Soruna uygun alternatif seçmek", "Her sorun kartı için yöntem bankasından uygun bir alternatif seçiniz; alternatifin sorunu nasıl çözeceğini yazınız.", "Öğrenci soruna uygun alternatif strateji veya yöntem seçer.", ["Sorun-alternatif eşleşmesi", "Alternatifin soruna katkısı"], ["table-entry", "short-open"]),
      task("when-not-to-switch", "Seçimi sürdürmenin uygun olduğu durumu ayırt etme", "sorunsuz-ilerleyen-okuma-kaydı", "Bir okuyucunun kayıtları yalnızca küçük bir yavaşlama gösterir; amacına ulaşmaktadır.", "Değiştirme-sürdürme ayrımı yapma", "Kayıtları inceleyiniz; okuyucunun seçimini değiştirmesi gerekip gerekmediğini kanıtla belirtiniz.", "Öğrenci amaca ulaşılıyorsa seçimin sürdürülebileceğini kanıtla gösterir.", ["Değiştirme/sürdürme kararı", "Kararı destekleyen kayıt"], ["evidence-justified", "short-open"]),
    ],
  },

  // ───────────── T.O.5.4 Okuyacağı metnin içeriğine yönelik tahminde bulunabilme ─────────────
  {
    id: "pilot:T.O.5.4:clue-identification", outcomeCode: "T.O.5.4", components: ["T.O.5.4/a"],
    measurableBehavior: "Öğrenci, okuyacağı metnin başlığı, görseli veya belirli bir bölümünden içerikle ilgili ipuçlarını belirler.",
    assessedScope: "İpucunu bulma ve ayırt etme; ön bilgiyle ilişkilendirme, tahmin ve gerekçe ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.4/a"],
    tasks: [
      task("title-clue-hunt", "Başlıktaki ipuçlarını bulma", "başlık-ve-alt-başlık", "İçeriği dolaylı düşündüren sözcükler içeren başlık ve alt başlık.", "Başlık sözcüklerinden içerik ipucu çıkarma", "Başlığı ve alt başlığı inceleyiniz; içerik hakkında ipucu veren sözcükleri işaretleyiniz ve her birinin neyi düşündürdüğünü yazınız.", "Öğrenci başlık sözcüklerini içerik ipucu olarak seçer ve ne düşündürdüğünü belirtir.", ["İşaretlenen başlık sözcükleri", "Her sözcüğün düşündürdüğü içerik"], ["visual-annotation", "table-entry"]),
      task("illustration-detail", "Görseldeki içerik ipuçlarını ayırt etme", "metin-görseli-ve-ayrıntı-listesi", "Görselde içerikle ilgili ayrıntılar ile yalnızca süsleyici ayrıntılar birlikte bulunur.", "Görsel ayrıntıyı işlevine göre ayırma", "Görseldeki ayrıntılardan metnin içeriği hakkında ipucu verenleri işaretleyiniz; süsleyici bir ayrıntıyı neden elediğinizi yazınız.", "Öğrenci içerik ipucu veren görsel ayrıntıyı süsleyici olandan ayırır.", ["İşaretlenen ayrıntılar", "Elenen ayrıntının gerekçesi"], ["visual-annotation", "evidence-justified"]),
      task("section-sample-clues", "Metinden alınan belirli bölümde ipucu bulma", "metnin-ilk-paragrafı", "Metnin yalnızca ilk paragrafı verilir; devamı bilinmez.", "Sınırlı bölümden içerik ipucu belirleme", "İlk paragrafı okuyunuz; metnin devamında anlatılacaklar hakkında ipucu veren ifadeleri işaretleyiniz.", "Öğrenci verilen bölümdeki içerik ipuçlarını işaretler ve ipucu olmayan ayrıntıları dışarıda bırakır.", ["İşaretlenen ifadeler", "İpucu olmayanların seçilmemesi"], ["visual-annotation", "bullet-list"]),
      task("clue-strength-rank", "İpuçlarının gücünü derecelendirme", "güçlü-ve-zayıf-ipucu-kartları", "Bir içeriği güçlü destekleyen, bir içeriği zayıf destekleyen ve belirsiz ipucu kartları.", "İpucunun belirleyiciliğini değerlendirme", "İpucu kartlarını içerik hakkında en güçlüden en zayıfa sıralayınız; en zayıf kartın neden belirsiz olduğunu yazınız.", "Öğrenci ipuçlarını içeriği belirleme gücüne göre sıralar.", ["İpucu sıralaması", "Zayıf ipucunun gerekçesi"], ["table-entry", "evidence-justified"]),
      task("source-clue-compare", "Başlık, görsel ve bölümden gelen ipuçlarını karşılaştırma", "aynı-metne-ait-başlık-görsel-ve-ilk-paragraf", "Üç kaynak farklı ipuçları verir; biri en çok bilgi taşır.", "Kaynaklara göre ipucu karşılaştırma", "Her kaynaktan bir ipucu belirleyiniz; hangi kaynağın içerik hakkında en çok bilgi verdiğini yazınız.", "Öğrenci üç kaynaktan ayrı ipuçları belirler ve en çok bilgi vereni belirtir.", ["Kaynak başına ipucu", "En bilgilendirici kaynağın gerekçesi"], ["table-entry", "short-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.4:clue-prior-knowledge-link", outcomeCode: "T.O.5.4", components: ["T.O.5.4/a"],
    measurableBehavior: "Öğrenci, belirlediği içerik ipuçlarını konuyla ilgili ön bilgileriyle ilişkilendirir.",
    assessedScope: "İpucu ile ön bilgi arasında ilişki kurma; ipucu bulma ve tahmin ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.4/a"],
    tasks: [
      task("clue-knowledge-table", "İpucu ve ön bilgiyi yan yana yazma", "ipucu-listesi-ve-iki-sütunlu-tablo", "Başlık veya görselden alınmış üç ipucu ve ön bilgi sütunu.", "İpucunu ön bilgiyle eşleme", "Her ipucunun yanına konuyla ilgili bildiğiniz bir bilgiyi yazınız; ikisinin nasıl bağlandığını belirtiniz.", "Öğrenci her ipucunu kendi ön bilgisiyle ilişkilendirir ve bağı açıklar.", ["İpucu-ön bilgi eşleşmesi", "Bağın açıklaması"], ["table-entry", "short-open"]),
      task("knowledge-web", "Ön bilgi ağı kurma", "ipucu-merkezli-boş-kavram-ağı", "Merkezde bir başlık/görsel ipucu, çevresinde boş düğümler.", "Ön bilgiyi ipucu çevresinde örgütleme", "İpucunun çağrıştırdığı bildiklerinizi ağa yazınız; iki bağlantı için nedenini belirtiniz.", "Öğrenci ipucuyla ilişkili ön bilgilerini örgütler ve bağlantı nedenini açıklar.", ["Ağdaki ön bilgiler", "Bağlantı nedeni"], ["visual-annotation", "evidence-justified"]),
      task("relevant-knowledge-filter", "İşe yarayan ön bilgiyi ayıklama", "ipucu-ve-altı-ön-bilgi-kartı", "Kartların bir kısmı ipucuyla ilgili, bir kısmı yalnızca konuya uzak çağrışımdır.", "İlgili ön bilgiyi seçme", "İpucunu anlamlandırmaya yardım eden ön bilgi kartlarını seçiniz; ilgisiz bir kartın neden yardımcı olmadığını yazınız.", "Öğrenci yalnızca ipucunu anlamlandıran ön bilgiyi seçer.", ["Seçilen kartlar", "İlgisiz kartın gerekçesi"], ["bullet-list", "evidence-justified"]),
      task("knowledge-gap-notice", "Ön bilginin yetmediği yeri fark etme", "ipucu-ve-bilgi-sınırı-notu", "Bir ipucunun ön bilgiyle anlaşılamadığı, başka bilgi gerektirdiği durum.", "Ön bilginin sınırını fark etme", "İpucuyla ilişkilendirebildiğiniz ve ilişkilendiremediğiniz yerleri ayırınız; eksik olan bilgiyi nasıl tamamlayabileceğinizi yazınız.", "Öğrenci ön bilgisinin yettiği ve yetmediği yeri ayırt eder.", ["Yetmeyen bilgi noktası", "Tamamlama önerisi"], ["table-entry", "long-open"]),
      task("different-prior-knowledge", "Farklı ön bilgilerin farklı bağlantı kurması", "aynı-ipucu-ve-iki-öğrencinin-ön-bilgi-notu", "İki öğrencinin aynı ipucuyla ilgili farklı yaşantılara dayanan notları.", "Ön bilgi farkının ilişkilendirmeye etkisini karşılaştırma", "İki öğrencinin ipucunu nasıl farklı ilişkilendirdiğini karşılaştırınız; kendi ön bilginizle yaptığınız bağlantıyı da yazınız.", "Öğrenci aynı ipucunun farklı ön bilgiyle farklı ilişkilendirilebileceğini gösterir.", ["İki bağlantının karşılaştırması", "Kendi bağlantısı"], ["table-entry", "long-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.4:content-prediction", outcomeCode: "T.O.5.4", components: ["T.O.5.4/b"],
    measurableBehavior: "Öğrenci, ipuçlarına dayanarak metnin konusu, kişileri, ortamı veya ana düşüncesine ilişkin mantıklı tahminde bulunur.",
    assessedScope: "Metnin genel içeriğine ilişkin tahmin; sonraki bölümlere ilişkin tahmin ve gerekçelendirme ayrı becerilerdir.",
    legacySkillIds: ["T.O.5.4.clues"], priorVarietySkillIds: ["teacher-skill:T.O.5.4/b"],
    tasks: [
      task("topic-guess", "Başlıktan konuyu tahmin etme", "yalnızca-başlık-gösterilen-metin", "Metnin yalnızca başlığı verilir; metin gizlidir.", "Başlıktan konu çıkarma", "Başlığı okuyunuz; 'Bu metin ... anlatıyor olabilir.' cümlesini tamamlayarak metnin ne anlatabileceğini tahmin ediniz.", "Öğrenci başlıktan makul bir konu tahmini yapar.", ["Konu tahmini", "Tahminin başlıkla uyumu"], ["short-open", "text-completion"]),
      task("who-where-what", "Görselden kişi, ortam ve olay tahmini", "metin-görseli", "Kişiler, mekân ve bir eylem içeren görsel; metin gizlidir.", "Görseli olay örgüsüne çevirme", "Görsele bakarak metindeki kişileri, olayın geçtiği ortamı ve olabilecek olayı tahmin ediniz.", "Öğrenci görselden kişi, ortam ve olayı ayrı ayrı tahmin eder.", ["Kişi, ortam ve olay tahminleri", "Tahminlerin görselle uyumu"], ["table-entry", "bullet-list"]),
      task("prediction-plausibility-rank", "Tahminleri olabilirliğe göre sıralama", "ipucu-ve-dört-olası-tahmin", "Bir tahmin ipuçlarıyla çok uyumlu, biri kısmen uyumlu, biri hiç uyumsuzdur.", "Tahminleri ipuçlarıyla sınama", "Tahminleri ipucuyla uyumuna göre en olabilirden en az olabilire sıralayınız; en az olabilir olanın neden uyumsuz olduğunu yazınız.", "Öğrenci tahminlerin ipucuyla uyumunu değerlendirir ve uyumsuz tahmini eler.", ["Tahmin sıralaması", "Uyumsuz tahminin gerekçesi"], ["table-entry", "evidence-justified"]),
      task("genre-purpose-guess", "Metin türü ve yazma amacını tahmin etme", "başlık-ve-ilk-iki-cümle", "Üslup ve ilk cümleler bilgilendirici veya öyküleyici olabilir.", "Üslup ipucundan tür tahmini", "Başlığa ve ilk iki cümleye bakarak metnin türünü ve yazarın amacını tahmin ediniz.", "Öğrenci tür ve amaç tahminini üslup ipucuna dayandırır.", ["Tür ve amaç tahmini", "Dayanak üslup ipucu"], ["short-open", "evidence-justified"]),
      task("implausible-filter", "Metinle bağdaşmayan tahmini ayıklama", "ipucu-ve-hazır-tahmin-listesi", "Listede ipuçlarıyla çelişen bir veya iki tahmin vardır.", "Tahmin-ipucu çelişkisini fark etme", "Listedeki tahminlerden ipuçlarıyla çelişenleri işaretleyiniz; çelişen ipucunu yazınız.", "Öğrenci ipuçlarıyla çelişen tahmini bulur ve çelişen ipucunu gösterir.", ["İşaretlenen tahmin", "Çelişen ipucu"], ["visual-annotation", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.4:next-section-prediction", outcomeCode: "T.O.5.4", components: ["T.O.5.4/b"],
    measurableBehavior: "Öğrenci, okuduğu bölümün ipuçlarından metnin sonraki bölümlerinde neler olabileceğine ilişkin mantıklı tahminde bulunur.",
    assessedScope: "Metnin devamına ilişkin tahmin; genel içerik tahmini ve gerekçelendirme ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.4/b"],
    tasks: [
      task("continuation-choice", "Olası devamı seçme", "yarıda-kesilmiş-öykü-ve-üç-devam-önerisi", "Bir devam öneri ipuçlarıyla tutarlı, biri çelişir, biri belirsizdir.", "Devamın tutarlılığını değerlendirme", "Öyküyü okuyunuz; sonraki bölümde en olası görünen devamı seçiniz ve diğer birinin neden olası olmadığını yazınız.", "Öğrenci devam seçeneklerini ipuçlarına göre değerlendirir ve tutarlı olanı seçer.", ["Seçilen devam", "Elenen devamın gerekçesi"], ["evidence-justified", "short-open"]),
      task("open-ending-completion", "Yarım bırakılan bölümü tahminle tamamlama", "son-cümlesi-yarım-bırakılmış-paragraf", "Son cümle bir gelişmeyi hazırlar ama sonucu göstermez.", "Devam cümlesi kurarak tahmin gösterme", "Paragrafı okuyunuz; bir sonraki bölümde olacağını düşündüğünüz gelişmeyi paragraf ipucuna dayanarak tamamlayınız.", "Öğrenci paragraf ipucuyla uyumlu bir devam yazar.", ["Tamamlanan devam", "Devamın ipucuyla uyumu"], ["text-completion", "evidence-justified"]),
      task("next-information-guess", "Bilgilendirici metinde sonraki bilgiyi tahmin etme", "bilgilendirici-metnin-ilk-iki-bölümü-ve-alt-başlık-listesi", "Sonraki bölümün alt başlığı gizlenmiştir.", "Metin yapısından sonraki bilgiyi çıkarma", "Önceki iki bölümün düzenine bakarak sonraki bölümde hangi bilginin yer alabileceğini tahmin ediniz.", "Öğrenci metnin yapısından sonraki bilginin türünü tahmin eder.", ["Tahmin edilen bilgi", "Yapı ipucu"], ["short-open", "evidence-justified"]),
      task("story-branching", "Olay örgüsünde olası dalları ayırma", "kritik-bir-karar-anında-kesilen-öykü", "Kahramanın iki seçeneği vardır; ipuçları birini daha olası kılar.", "Olası gelişmeleri ipuçlarına göre ayırma", "Kahramanın karar anındaki iki seçeneğini yazınız; ipuçlarına göre hangisinin daha olası olduğunu belirtiniz.", "Öğrenci iki olası gelişmeyi ayırır ve ipucuna göre olası olanı seçer.", ["İki seçenek", "Olasılık gerekçesi"], ["table-entry", "evidence-justified"]),
      task("stop-point-updates", "Duraklarda tahmini güncelleme", "üç-duraklı-metin-ve-tahmin-çizelgesi", "Metin üç durakta bölünür; her durakta tahmin yazılır.", "Yeni bilgiyle tahmini gözden geçirme", "Her durakta sonraki bölüm için tahmininizi yazınız; yeni bölümü okuyunca tahmininizin değişip değişmediğini belirtiniz.", "Öğrenci her durakta sonraki bölüm tahmini yapar ve yeni bilgiyle tahminini günceller.", ["Duraklardaki tahminler", "Güncellemenin yeni bilgiye dayanması"], ["table-entry", "evidence-justified"]),
    ],
  },
  {
    id: "pilot:T.O.5.4:prediction-justification", outcomeCode: "T.O.5.4", components: ["T.O.5.4/c"],
    measurableBehavior: "Öğrenci, tahminini metin, başlık veya görsel ipucuna ve ön bilgisine dayandırarak gerekçelendirir.",
    assessedScope: "Tahminin gerekçesini kurma; tahmini üretmek ayrı beceridir.",
    legacySkillIds: ["T.O.5.4.justify"], priorVarietySkillIds: ["teacher-skill:T.O.5.4/c"],
    tasks: [
      task("claim-clue-knowledge", "Tahmin, ipucu ve ön bilgi üçlüsü", "verilen-tahmin-ve-ipucu-materyali", "Hazır bir tahmin ve onu destekleyen başlık/görsel ipucu verilir.", "Tahmin-ipucu-ön bilgi bağını kurma", "Verilen tahminin dayandığı ipucunu gösteriniz; bu ipucunu ön bilginizle birleştirerek tahmini gerekçelendiriniz.", "Öğrenci tahmin, ipucu ve ön bilgiyi birbirine bağlayan gerekçe kurar.", ["Gösterilen ipucu", "Ön bilgiyle kurulan bağ"], ["evidence-justified", "long-open"]),
      task("weak-justification-repair", "Zayıf gerekçeyi güçlendirme", "tahmin-ve-yalnızca-'bence-öyle'-diyen-gerekçe", "Örnek gerekçe somut ipucu içermez.", "Dayanaksız gerekçeyi ipuçlu hale getirme", "Örnek gerekçeyi inceleyiniz; eksiğini belirtip gerekçeyi metindeki bir ipucuyla yeniden yazınız.", "Öğrenci dayanaksız gerekçeyi somut ipucuyla güçlendirir.", ["Eksik gerekçenin belirlenmesi", "Yeniden yazılan gerekçe"], ["text-rewrite", "evidence-justified"]),
      task("best-justification-choice", "En güçlü gerekçeyi seçme", "aynı-tahmin-için-üç-gerekçe", "Biri somut ipucu ve ön bilgiyle, biri yalnızca ipucuyla, biri kişisel tercihle desteklenir.", "Gerekçelerin gücünü karşılaştırma", "Üç gerekçeyi karşılaştırınız; en güçlüsünü seçip diğerlerinin neden daha zayıf olduğunu yazınız.", "Öğrenci gerekçeleri dayanak niteliğine göre karşılaştırır ve en güçlüsünü seçer.", ["Seçilen gerekçe", "Zayıf gerekçelerin değerlendirmesi"], ["evidence-justified", "table-entry"]),
      task("one-clue-two-predictions", "Aynı ipucundan iki farklı tahmini gerekçelendirme", "tek-ipucu-ve-iki-farklı-tahmin", "Belirsiz bir görsel ipucu iki farklı içeriği destekleyebilir.", "Aynı ipucunu iki yönde yorumlama", "İpucunun desteklediği iki farklı tahmini yazınız; her tahmin için ipucunu nasıl yorumladığınızı gerekçelendiriniz.", "Öğrenci aynı ipucunun farklı tahminleri destekleyebileceğini gösterir.", ["İki tahmin", "Her tahmin için yorum"], ["table-entry", "long-open"]),
      task("reason-to-prediction", "Gerekçeden tahmine ulaşma", "gerekçe-kartı-ve-üç-tahmin", "Gerekçe belirli bir tahmini destekler; üç tahminden yalnızca biri uyar.", "Gerekçenin desteklediği tahmini belirleme", "Gerekçeyi okuyunuz; destekleyen tahmini seçip gerekçenin hangi kısmının onu desteklediğini işaretleyiniz.", "Öğrenci gerekçeyle tahmin arasındaki mantıksal uyumu ters yönde de kurar.", ["Seçilen tahmin", "Gerekçenin ilgili kısmı"], ["visual-annotation", "evidence-justified"]),
    ],
  },

  // ───────────── T.O.5.5 Bilmediği söz varlığı unsurlarının anlamını tahmin edebilme ─────────────
  {
    id: "pilot:T.O.5.5:context-clue-identification", outcomeCode: "T.O.5.5", components: ["T.O.5.5/a"],
    measurableBehavior: "Öğrenci, bilmediği söz varlığı unsurunun geçtiği cümlenin ve çevresindeki cümlelerin bağlam ipuçlarını belirler.",
    assessedScope: "Bağlam ipuçlarını bulma; ön bilgiyle ilişkilendirme, anlam tahmini ve kontrol ayrı becerilerdir. Sözcük listesi bilgisi ölçülmez; anlam bağlamdan çıkarılır.",
    legacySkillIds: ["T.O.5.5.evidence"], priorVarietySkillIds: ["teacher-skill:T.O.5.5/a"],
    tasks: [
      task("surrounding-sentence-scan", "Önceki ve sonraki cümlelerde ipucu arama", "bilinmeyen-sözcüklü-üç-cümlelik-bölüm", "Hedef sözcüğün öncesi ve sonrasında anlam ipucu bulunan kısa bölüm.", "Çevre cümlelerden ipucu çıkarma", "Altı çizili sözcüğün geçtiği cümlenin öncesini ve sonrasını okuyunuz; sözcüğün anlamıyla ilgili ipuçlarını işaretleyiniz.", "Öğrenci hedef sözcüğün yanındaki cümlelerde anlamla ilgili ipuçlarını bulur.", ["İşaretlenen ipuçları", "İpucunun sözcüğün anlamıyla ilgisi"], ["visual-annotation", "short-open"]),
      task("clue-type-sort", "Bağlam ipucu türlerini ayırt etme", "farklı-ipucu-türü-içeren-dört-kısa-bölüm", "İpuçları tanım, örnek, karşıtlık ve yineleme biçimindedir.", "İpucu türünü sınıflama", "Her bölümdeki hedef sözcük için ipucunu bulunuz; ipucunun tanım, örnek, karşıtlık veya yineleme türünden hangisi olduğunu belirtiniz.", "Öğrenci ipucunu bulur ve hangi ilişkiyle anlam verdiğini ayırt eder.", ["Her bölüm için ipucu", "İpucu türü"], ["table-entry", "evidence-justified"]),
      task("clue-vs-distractor", "İpucu ile çeldirici cümleyi ayırma", "hedef-sözcüklü-metin-ve-ilgisiz-cümleler", "Çevre cümlelerin bazıları anlamla ilgili, bazıları konu dışı ayrıntıdır.", "İlgili ve ilgisiz bilgiyi ayırma", "Cümleler arasından sözcüğün anlamına ipucu verenleri seçiniz; birinin neden ipucu olmadığını yazınız.", "Öğrenci anlama ipucu veren cümleyi çeldiriciden ayırır.", ["Seçilen ipucu cümleleri", "Elenen cümlenin gerekçesi"], ["bullet-list", "evidence-justified"]),
      task("visual-clue-use", "Görsel veya şemadan ipucu bulma", "hedef-sözcüğü-destekleyen-görsel-ve-cümle", "Görsel hedef sözcüğün gösterdiği nesneyi veya durumu dolaylı verir.", "Görsel ile sözcüğü ilişkilendirme", "Cümleyi ve görseli birlikte inceleyiniz; sözcüğün anlamıyla ilgili görseldeki ipucunu işaretleyiniz.", "Öğrenci görsel ipucunu metindeki sözcükle ilişkilendirir.", ["Görseldeki ipucu", "İpucu ile sözcük arasındaki bağ"], ["visual-annotation", "short-open"]),
      task("clue-position", "İpucunun öncesinde mi sonrasında mı olduğunu belirleme", "açıklama-sonradan-gelen-ve-önceden-verilen-iki-örnek", "Bir örnekte ipucu sözcükten önce, diğerinde sonra gelir.", "İpucu konumunu belirleme", "İki örnekte ipucunun hedef sözcükten önce mi sonra mı geldiğini belirleyiniz; ipucunu alıntılayınız.", "Öğrenci ipucunun yerini belirler ve gerekli ise cümlenin sonrasını da okur.", ["İpucunun konumu", "Alıntılanan ipucu"], ["table-entry", "short-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.5:clue-prior-knowledge-link", outcomeCode: "T.O.5.5", components: ["T.O.5.5/a"],
    measurableBehavior: "Öğrenci, bağlam ipuçlarını bilmediği söz varlığı unsurunun anlamına ulaşmak için ön bilgileriyle ilişkilendirir.",
    assessedScope: "Bağlam ipucunu ön bilgiyle ilişkilendirme; anlam tahmini ayrı beceridir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.5/a"],
    tasks: [
      task("clue-knowledge-bridge", "İpucu ile ön bilgiyi bağlama", "ipucu-cümlesi-ve-ön-bilgi-kartları", "İpucu cümlesi bir konuya gönderme yapar; kartlar öğrencinin bilebileceği bilgilerdir.", "İpucu-ön bilgi bağı kurma", "İpucu cümlesini okuyunuz; ona yardımcı olan ön bilgi kartını seçip ikisini nasıl bağladığınızı yazınız.", "Öğrenci ipucunu ilgili ön bilgisiyle ilişkilendirir.", ["Seçilen ön bilgi", "Bağın açıklaması"], ["evidence-justified", "short-open"]),
      task("known-word-relation", "Bildiği benzer sözcükle ilişki kurma", "hedef-sözcük-ve-yapısı-benzer-tanıdık-sözcükler", "Hedef sözcüğün bir bölümü öğrencinin bildiği sözcüklerle benzerlik taşır.", "Tanıdık sözcüklerle benzerlik kurma", "Hedef sözcüğün bildiğiniz hangi sözcüklere benzediğini yazınız; bu benzerliğin bağlamla uyuşup uyuşmadığını belirtiniz.", "Öğrenci benzer sözcüklerden çıkardığı ilişkiyi bağlamla sınar.", ["Benzer sözcükler", "Bağlamla uyum kararı"], ["table-entry", "evidence-justified"]),
      task("topic-knowledge-narrowing", "Konu bilgisiyle seçenekleri daraltma", "konuya-ilişkin-bilgi-notu-ve-beş-olası-anlam", "Konu bilgisi beş olası anlamdan ikisini eler.", "Ön bilgiyle olasılıkları daraltma", "Konu bilginizi kullanarak beş olası anlamdan uygun olmayanları eleyiniz; elediklerinizin nedenini yazınız.", "Öğrenci konu bilgisini olasılıkları daraltmak için kullanır.", ["Elenen anlamlar", "Eleme nedeni"], ["table-entry", "evidence-justified"]),
      task("misleading-prior-knowledge", "Ön bilginin yanıltabildiği durumu fark etme", "gündelik-anlamı-bağlamda-geçerli-olmayan-sözcük", "Sözcüğün öğrencinin bildiği gündelik anlamı metin bağlamına uymaz.", "Ön bilgiyi bağlamla çatıştırma", "Sözcüğün bildiğiniz anlamının bu bağlamda neden uymadığını gösteriniz; bağlamın düşündürdüğü anlamı yazınız.", "Öğrenci ön bilgisi bağlamla çeliştiğinde bağlama öncelik verir.", ["Uymayan ön bilgi", "Bağlamın düşündürdüğü anlam"], ["evidence-justified", "long-open"]),
      task("experience-scene-link", "Yaşantıyla ilişkilendirme", "kısa-sahne-anlatımı-ve-yaşantı-kartı", "Sahne öğrencilerin yaşantılarına yakın bir durumu anlatır.", "Yaşantıyı bağlam ipucuyla ilişkilendirme", "Sahneyi okuyunuz; benzer bir yaşantınızı yazıp bu yaşantının hedef sözcüğün anlamı hakkında ne düşündürdüğünü belirtiniz.", "Öğrenci kendi yaşantısını bağlam ipucuyla ilişkilendirerek anlam hakkında ipucu çıkarır.", ["Yaşantı ile sahne arasındaki ilişki", "Anlam hakkında çıkarım"], ["short-open", "long-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.5:word-meaning-guess", outcomeCode: "T.O.5.5", components: ["T.O.5.5/b"],
    measurableBehavior: "Öğrenci, bilmediği sözcüğün anlamını bağlam ipuçlarından mantıklı biçimde tahmin eder.",
    assessedScope: "Tek sözcüğün bağlamdan anlam tahmini; deyim/atasözü gibi çok sözcüklü unsurlar ve kontrol ayrı becerilerdir.",
    legacySkillIds: ["T.O.5.5.context"], priorVarietySkillIds: ["teacher-skill:T.O.5.5/b"],
    tasks: [
      task("meaning-from-context", "Bağlamdan sözcüğün anlamını tahmin etme", "bilinmeyen-sözcüklü-kısa-paragraf", "Hedef sözcük tanım veya örnekle desteklenir; öğrencinin bilmediği, metin içinde anlamı çıkarılabilir sözcüktür.", "Bağlamdan anlam çıkarma", "Altı çizili sözcüğün anlamını metinden yararlanarak tahmin ediniz ve tahmininizi yazınız.", "Öğrenci sözcüğün anlamını bağlamdan çıkarır ve açık bir tahmin yazar.", ["Anlam tahmini", "Tahminin bağlamla uyumu"], ["short-open", "evidence-justified"]),
      task("substitution-test", "Tahmini yerine koyarak sınama", "hedef-sözcüklü-cümle-ve-aday-anlamlar", "Aday anlamlardan yalnızca biri cümleye yerleştirildiğinde anlam bütünlüğü bozulmaz.", "Tahmini cümlede doğrulama", "Aday anlamları sözcüğün yerine koyarak cümleyi yeniden okuyunuz; anlamı bozmayanı seçip nedenini yazınız.", "Öğrenci tahminini sözcüğün yerine koyarak sınar.", ["Yerine koyma sonuçları", "Seçilen anlamın cümleyi bozmaması"], ["table-entry", "evidence-justified"]),
      task("role-in-sentence", "Sözcüğün cümledeki işlevinden anlam çıkarma", "hedef-sözcüğün-adlandırma-niteleme-eylem-rolünü-gösteren-cümleler", "Sözcük bir cümlede varlık, diğerinde nitelik, bir diğerinde eylem olarak işlev görür.", "Cümle işlevinden anlam yönü çıkarma", "Sözcüğün cümlede ne anlattığını (varlık, nitelik, eylem) belirleyiniz; bu işleve göre anlamını tahmin ediniz.", "Öğrenci sözcüğün cümledeki işlevini anlam tahmininde kullanır.", ["Belirlenen işlev", "İşleve dayalı anlam tahmini"], ["table-entry", "short-open"]),
      task("progressive-narrowing", "Üç cümleyle tahmini daraltma", "aynı-sözcüğün-geçtiği-üç-cümle", "Her cümle anlamı biraz daha belirginleştirir.", "Ardışık ipuçlarıyla tahmini inceltme", "Üç cümleyi sırayla okuyunuz; her cümleden sonra tahmininizi yazınız ve nasıl değiştiğini belirtiniz.", "Öğrenci yeni bağlam ipucuyla tahminini adım adım inceltir.", ["Üç aşamalı tahmin", "Değişimin ipucuna dayanması"], ["table-entry", "evidence-justified"]),
      task("image-supported-guess", "Görselle desteklenen anlam tahmini", "hedef-sözcüklü-cümle-ve-ilgili-resim", "Resim sözcüğün anlamını tek başına vermez; cümleyle birlikte yorumlanır.", "Resim ve cümleyi birleştirerek tahmin etme", "Cümleyi ve resmi birlikte inceleyiniz; sözcüğün anlamını tahmin edip resimde yararlandığınız ayrıntıyı işaretleyiniz.", "Öğrenci tahminini hem cümle hem görsel ipucuyla destekler.", ["Görsel destekli anlam tahmini", "Kullanılan görsel ayrıntı"], ["short-open", "visual-annotation"]),
    ],
  },
  {
    id: "pilot:T.O.5.5:phrase-meaning-guess", outcomeCode: "T.O.5.5", components: ["T.O.5.5/b"],
    measurableBehavior: "Öğrenci, bilmediği deyim, atasözü veya kalıp sözün anlamını geçtiği bağlamdan mantıklı biçimde tahmin eder.",
    assessedScope: "Birden çok sözcükten oluşan söz varlığı unsurlarının anlam tahmini; tek sözcük tahmini ve kontrol ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.5/b"],
    tasks: [
      task("situation-meaning", "Olay durumundan deyimin anlamını çıkarma", "bilinmeyen-deyimli-kısa-öykü", "Olay, deyimin anlamını dolaylı gösterir.", "Olaydan bütünsel anlam çıkarma", "Öyküdeki altı çizili deyimin ne anlattığını olay akışından yararlanarak tahmin ediniz.", "Öğrenci deyimin anlamını olay durumundan çıkarır.", ["Deyim anlam tahmini", "Olay ipucuyla ilişki"], ["short-open", "evidence-justified"]),
      task("literal-rejection", "Kelime kelime anlamı reddetme", "deyimli-cümle-ve-iki-olası-anlam", "Birinci anlam sözcüklerin gerçek anlamlarının toplamı, ikinci anlam bağlamsal anlamdır.", "Gerçek anlam yorumunu bağlamla çürütme", "Deyimi gerçek anlamıyla yorumlamanın bağlama neden uymadığını gösteriniz; bağlama uyan anlamı seçiniz.", "Öğrenci deyimin sözcük sözcük anlamının bağlama uymadığını gösterir ve bağlamsal anlamı seçer.", ["Gerçek anlamın reddi", "Seçilen bağlamsal anlam"], ["evidence-justified", "table-entry"]),
      task("proverb-advice-extraction", "Atasözünden öğüdü çıkarma", "bilinmeyen-atasözlü-diyalog", "Diyalogdaki durum atasözünün öğüdünü dolaylı gösterir.", "Duruma bakarak genel öğüde ulaşma", "Diyalogda kullanılan atasözünün ne öğütlediğini durumdan yararlanarak tahmin ediniz.", "Öğrenci atasözünün genel öğüdünü durumdan çıkarır.", ["Öğüt tahmini", "Durum ipucu"], ["short-open", "long-open"]),
      task("paraphrase-explanation", "Kendi sözleriyle açıklama", "kalıp-sözlü-cümle-ve-açıklama-çatısı", "Kalıp söz bir sosyal işlev taşır (teşekkür, dilek, uyarı).", "Bağlamdan işlev çıkarma ve yeniden ifade etme", "Açıklama çatısını ('Bu söz ... anlamına gelir; konuşmada ... için kullanılır.') tamamlayarak kalıp sözü kendi sözlerinizle açıklayınız.", "Öğrenci kalıp sözün anlamını ve işlevini kendi sözleriyle açıklar.", ["Kendi sözleriyle açıklama", "İşlevin bağlamla uyumu"], ["text-completion", "short-open"]),
      task("dialogue-reaction-cue", "Diyalogdaki tepkiden anlam çıkarma", "bilinmeyen-ifadeli-kısa-diyalog", "Konuşmacının tepkisi ifadenin olumlu veya olumsuz anlamını gösterir.", "Karşı tarafın tepkisinden anlam yönünü çıkarma", "Diyalogdaki ifadeye verilen tepkiyi inceleyiniz; ifadenin olumlu mu olumsuz mu bir anlam taşıdığını yazınız ve dayandığınız tepkiyi diyalogda işaretleyiniz.", "Öğrenci ifadenin anlam yönünü diyalogdaki tepkiye dayanarak belirler.", ["Anlam yönü", "Dayanak tepki"], ["evidence-justified", "visual-annotation"]),
    ],
  },
  {
    id: "pilot:T.O.5.5:source-check", outcomeCode: "T.O.5.5", components: ["T.O.5.5/c"],
    measurableBehavior: "Öğrenci, anlam tahminini sözlük, başvuru kitabı veya genel ağ gibi kaynaklardan kontrol eder.",
    assessedScope: "Kaynakla kontrol; ebeveyn/öğretmen yardımıyla kontrol ve yargıya ulaşma ayrı becerilerdir. Yazılı sınavda kaynak materyalle birlikte sunulur.",
    legacySkillIds: ["T.O.5.5.verify"], priorVarietySkillIds: ["teacher-skill:T.O.5.5/c"],
    tasks: [
      task("dictionary-entry-compare", "Sözlük maddesiyle tahmini karşılaştırma", "tahmin-kartı-ve-sözlük-maddesi", "Öğrencinin daha önce yazdığı tahmin ve sözlük maddesi.", "Tahmini kaynakla karşılaştırma", "Tahmininizi verilen sözlük maddesiyle karşılaştırınız; uyuşan ve uyuşmayan yönleri yazınız.", "Öğrenci tahminini kaynak bilgisiyle yan yana koyarak karşılaştırır.", ["Uyuşan ve uyuşmayan yönler", "Kaynaktan alınan ifade"], ["table-entry", "evidence-justified"]),
      task("polysemy-pick", "Çok anlamlı maddede bağlama uygun anlamı bulma", "çok-anlamlı-sözlük-maddesi-ve-bağlam-cümlesi", "Sözlük maddesi birkaç anlam verir; yalnızca biri bağlama uyar.", "Kaynak içinden bağlama uygun bilgiyi seçme", "Sözlük maddesindeki anlamlardan metindeki kullanıma uyanı seçiniz; diğerlerinin neden uymadığını yazınız.", "Öğrenci kaynak maddesindeki anlamlar arasından bağlama uyanı seçer.", ["Seçilen anlam", "Uymayan anlamların gerekçesi"], ["evidence-justified", "short-open"]),
      task("source-type-choice", "Doğru kaynak türüne başvurma", "üç-anlam-sorusu-ve-sözlük-ansiklopedi-genel-ağ-seçenekleri", "Sorular günlük sözcük, terim ve güncel kavram gerektirir.", "Bilgi türüne göre kaynak seçme", "Her anlam sorusu için başvuracağınız kaynak türünü seçiniz; nedenini yazınız.", "Öğrenci aranan bilgi türüne uygun kaynağa başvurur.", ["Soru başına kaynak", "Kaynak seçim gerekçesi"], ["table-entry", "short-open"]),
      task("web-result-evaluation", "Genel ağ sonucunu bağlama göre değerlendirme", "iki-arama-sonucu-özeti-ve-bağlam-cümlesi", "Sonuçlardan biri bağlama uyan anlamı verir, diğeri başka alana aittir.", "Kaynağın uygunluğunu bağlamla sınama", "İki arama sonucunu bağlam cümlesiyle karşılaştırınız; hangisinin tahmininizi kontrol etmeye uygun olduğunu belirtiniz.", "Öğrenci genel ağ sonucunu bağlamla sınayarak uygun olanı seçer.", ["Seçilen sonuç", "Bağlamla uyum gerekçesi"], ["evidence-justified", "table-entry"]),
      task("lookup-process-log", "Kaynak tarama sürecini kaydetme", "kaynak-tarama-kayıt-formu-ve-gerçek-sözlük", "Öğrencinin sınıf sözlüğüyle gerçekten anlam aradığı kısa etkinlik; öğretmen gözlemiyle desteklenir.", "Arama sürecini izleyip kaydetme", "Verilen sözlük veya başvuru kaynağında sözcüğü arayınız; aradığınız maddeyi, bulduğunuz anlamı ve tahmininizle karşılaştırmanızı forma yazınız.", "Öğrenci kaynakta sözcüğü bulur ve bulduğu anlamı tahminiyle karşılaştırarak kaydeder.", ["Aranan madde ve bulunan anlam", "Tahminle karşılaştırma notu"], ["process-log"], observed(["Kaynakta arama ve bulunan bilgiyi tahminle karşılaştırma"])),
    ],
  },
  {
    id: "pilot:T.O.5.5:assisted-check", outcomeCode: "T.O.5.5", components: ["T.O.5.5/c"],
    measurableBehavior: "Öğrenci, anlam tahminini ebeveyn veya öğretmenden yardım alarak kontrol eder.",
    assessedScope: "Yardım isteme ve alınan açıklamayı tahminle karşılaştırma; gerçek ebeveyn/öğretmen yardımı sınav ortamında kurgulanır veya süreç gözlemiyle izlenir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.5/c"],
    tasks: [
      task("good-question-writing", "Yardım isterken iyi soru kurma", "tahmin-ve-ipucu-notu", "Öğrencinin tahmini ve dayandığı ipucu önceden verilir.", "Tahmini ve ipucunu açıkça belirterek soru sorma", "Soru çatısını ('... sözcüğünün anlamı ... olabilir; çünkü ... ipucu bunu gösteriyor.') tamamlayarak öğretmeninize veya yetişkine soracağınız soruyu yazınız.", "Öğrenci yardım isterken tahminini ve ipucunu açıkça belirten bir soru kurar.", ["Soruda sözcük, tahmin ve ipucu", "Sorunun açıklığı"], ["short-open", "text-completion"]),
      task("explanation-compare", "Verilen açıklamayı tahminle karşılaştırma", "öğretmen-açıklaması-kartı-ve-öğrenci-tahmini", "Öğretmen açıklaması tahminle kısmen örtüşür.", "Yardımla alınan bilgiyi tahminle karşılaştırma", "Öğretmenin açıklamasını tahmininizle karşılaştırınız; örtüşen ve farklı yönleri yazınız.", "Öğrenci alınan açıklamayı tahminiyle karşılaştırır.", ["Örtüşen ve farklı yönler", "Açıklamadan alınan ifade"], ["table-entry", "evidence-justified"]),
      task("help-interview-log", "Yetişkinle kısa görüşmeyi kaydetme", "görüşme-kayıt-formu", "Öğrencinin evde veya sınıfta bir yetişkine tahminini sorduğu kısa etkinlik; sonuç forma yazılır ve öğretmen görür.", "Gerçek yardımı kayda geçirme", "Bir yetişkine sözcüğü ve tahmininizi sorunuz; yetişkinin açıklamasını ve tahmininizin durumunu forma yazınız.", "Öğrenci yetişkinden yardım alır, açıklamayı kaydeder ve tahminiyle karşılaştırır.", ["Yetişkinin açıklaması", "Tahminle karşılaştırma"], ["process-log"], observed(["Yardım alarak kontrol sürecini kaydetme"])),
      task("choose-helper", "Kime veya neye başvuracağını seçme", "üç-durum-kartı-ve-yardım-kaynakları", "Sınıfta öğretmen var, evde yetişkin var, sözlük uzakta gibi durumlar.", "Duruma uygun yardım kaynağını seçme", "Her durumda tahmininizi kimden veya neden yararlanarak kontrol edeceğinizi seçiniz; nedenini yazınız.", "Öğrenci duruma uygun yardım kaynağını seçer.", ["Durum başına seçilen kaynak", "Seçimin durumla uyumu"], ["table-entry", "evidence-justified"]),
      task("conflicting-help", "Çelişen açıklamaları değerlendirme", "iki-yetişkinin-farklı-açıklamaları-ve-bağlam-cümlesi", "İki açıklamadan yalnızca biri bağlama uyar.", "Çelişen yardımı bağlamla sınama", "İki açıklamayı bağlam cümlesine göre değerlendiriniz; hangisinin tahmininizi desteklediğini veya düzelttiğini belirtiniz.", "Öğrenci çelişen açıklamaları bağlamla sınayarak uygun olanı seçer.", ["Seçilen açıklama", "Bağlamla uyum"], ["evidence-justified", "short-open"]),
    ],
  },
  {
    id: "pilot:T.O.5.5:verification-judgment", outcomeCode: "T.O.5.5", components: ["T.O.5.5/c"],
    measurableBehavior: "Öğrenci, kontrol sonunda tahmininin doğru, kısmen doğru veya yanlış olduğuna ilişkin yargıya ulaşır ve gerekirse anlamı düzeltir.",
    assessedScope: "Kontrol sonrası karar ve düzeltme; kaynağa bakma ve yardım alma ayrı becerilerdir.",
    legacySkillIds: [], priorVarietySkillIds: ["teacher-skill:T.O.5.5/c"],
    tasks: [
      task("verdict-table", "Tahmin-kaynak karar tablosu", "tahmin-ve-kaynak-bilgisi-çiftleri", "Üç sözcük için tahmin ve kaynak bilgisi; biri doğru, biri kısmen doğru, biri yanlıştır.", "Tahmin ve kaynağı karşılaştırıp karar verme", "Her tahmini kaynak bilgisiyle karşılaştırınız; doğru, kısmen doğru veya yanlış olarak işaretleyiniz.", "Öğrenci tahmin ile kaynak bilgisini karşılaştırır ve karar verir.", ["Karar işaretleri", "Kararı destekleyen kaynak ifadesi"], ["table-entry", "evidence-justified"]),
      task("partial-correct", "Kısmen doğru tahmini ayırt etme", "tahmin-ve-daha-ayrıntılı-sözlük-anlamı", "Tahmin genel alanı doğru yakalar, ancak sözcüğün özel anlamını kaçırır.", "Doğru ve eksik yönü ayırma", "Tahmininizin kaynakla örtüşen ve eksik kalan yönlerini ayrı ayrı yazınız.", "Öğrenci kısmen doğru tahmindeki doğru ve eksik yönü ayırt eder.", ["Doğru yön", "Eksik yön"], ["table-entry", "short-open"]),
      task("corrected-sentence-rewrite", "Düzeltilen anlamla cümleyi yeniden yazma", "yanlış-tahmini-içeren-öğrenci-cümlesi-ve-doğru-anlam", "Öğrenci cümlesi sözcüğü yanlış anlamla kullanmıştır.", "Düzeltilmiş anlamı uygulama", "Kaynaktaki doğru anlamı kullanarak örnek cümleyi yeniden yazınız; neyi değiştirdiğinizi belirtiniz.", "Öğrenci doğrulanan anlamla cümleyi düzeltir.", ["Yeniden yazılan cümle", "Yapılan değişiklik"], ["text-rewrite", "short-open"]),
      task("error-source-analysis", "Yanılgının kaynağını bulma", "yanlış-tahmin-ve-bağlam-ipuçları", "Öğrenci yanlış bir ipucuna veya ön bilgiye dayanmıştır.", "Hatanın nedenini çözümleme", "Tahmininizin neden yanlış çıktığını bağlam ipuçlarına bakarak açıklayınız; hangi ipucunun sizi yanılttığını gösteriniz.", "Öğrenci yanlış tahminine yol açan ipucunu veya ön bilgiyi belirler.", ["Yanılgıya yol açan ipucu", "Yanılgının açıklaması"], ["evidence-justified", "long-open"]),
      task("confidence-after-check", "Kontrol sonrası güven düzeyini belirleme", "tahmin-kaynak-ve-güven-ölçeği", "Aynı tahmin için iki farklı kaynak sonucu verilir; biri destekler, biri kısmen çelişir.", "Kanıta göre yargının kesinliğini ayarlama", "Kaynak sonuçlarına göre tahmininizin ne kadar doğru olduğunu ölçekte işaretleyiniz; bu düzeyi belirleyen kanıtı yazınız.", "Öğrenci yargısının kesinliğini kaynak kanıtlarına göre ayarlar.", ["Ölçekteki konum", "Konumu belirleyen kanıt"], ["visual-annotation", "evidence-justified"]),
    ],
  },
];

export const gradeFiveReadingProcessSkills = skillSpecs.map(skillFromSpec);
export const gradeFiveReadingProcessTaskDrafts = skillSpecs.flatMap((spec) => spec.tasks.map((draft) => taskFromSpec(spec, draft)));

const skillIdsFor = (outcomeCode: string, ...names: string[]) => names.map((name) => `pilot:${outcomeCode}:${name}`);

export const readingProcessLegacySkillRelations: LegacySkillRelation[] = [
  { legacySkillId: "teacher-skill:T.O.5.1/a", pilotSkillIds: skillIdsFor("T.O.5.1", "purpose-need-analysis", "material-feature-analysis", "time-access-analysis"), relation: "refined-into", rationale: "Birleşik analiz bileşeni amaç/ilgi/ihtiyaç, materyal özellikleri ve süre/erişim olmak üzere üç bağımsız ölçülebilir davranışa ayrılmıştır." },
  { legacySkillId: "teacher-skill:T.O.5.1/b", pilotSkillIds: skillIdsFor("T.O.5.1", "text-selection", "support-material-selection"), relation: "refined-into", rationale: "Metin seçimi ile yardımcı materyal seçimi ayrı kanıt ve görev gerektirir." },
  { legacySkillId: "T.O.5.1.purpose", pilotSkillIds: skillIdsFor("T.O.5.1", "text-selection"), relation: "subset-of", rationale: "Eski beceri yalnızca amaca göre seçmeyi kapsar; yeni beceri tüm analiz sonuçlarını birlikte kullanır." },
  { legacySkillId: "T.O.5.1.access", pilotSkillIds: skillIdsFor("T.O.5.1", "time-access-analysis"), relation: "subset-of", rationale: "Eski beceri süre/erişime göre seçimi tek kararla ölçer; yeni beceri süre ve erişimin çözümlenmesini bağımsız ele alır." },
  { legacySkillId: "teacher-skill:T.O.5.2:accuracy", pilotSkillIds: skillIdsFor("T.O.5.2", "word-accuracy"), relation: "equivalent", rationale: "Sözcük tanıma ve seslendirme kapsamı korunmuştur." },
  { legacySkillId: "teacher-skill:T.O.5.2:prosody", pilotSkillIds: skillIdsFor("T.O.5.2", "reading-rate", "punctuation-pausing", "stress-intonation"), relation: "refined-into", rationale: "Birleşik akıcılık/prozodi becerisi hız, duraklama ve vurgu/tonlama olarak ayrı gözlenebilir davranışlara ayrılmıştır." },
  { legacySkillId: "T.O.5.2.accuracy", pilotSkillIds: skillIdsFor("T.O.5.2", "word-accuracy"), relation: "equivalent", rationale: "Sesli okumada sözcükleri doğru seslendirme kapsamı korunmuştur." },
  { legacySkillId: "T.O.5.2.prosody", pilotSkillIds: skillIdsFor("T.O.5.2", "reading-rate", "punctuation-pausing", "stress-intonation"), relation: "refined-into", rationale: "Hız, vurgu ve duraklama ayrı rubrik ölçütleriyle gözlenir." },
  { legacySkillId: "teacher-skill:T.O.5.3/a", pilotSkillIds: skillIdsFor("T.O.5.3", "reading-situation-analysis", "time-resource-analysis"), relation: "refined-into", rationale: "Okuma durumu/metin özelliği analizi ile süre/erişim analizi ayrı davranışlardır." },
  { legacySkillId: "teacher-skill:T.O.5.3/b", pilotSkillIds: skillIdsFor("T.O.5.3", "strategy-selection", "method-technique-selection", "choice-revision"), relation: "refined-into", rationale: "Strateji seçimi, yöntem/teknik seçimi ve seçimi gözden geçirme ayrı davranışlara bölünmüştür." },
  { legacySkillId: "T.O.5.3.strategy", pilotSkillIds: skillIdsFor("T.O.5.3", "strategy-selection", "method-technique-selection"), relation: "refined-into", rationale: "Eski 'yöntem seçme' becerisi strateji ile yöntem/teknik seçimine ayrılmıştır." },
  { legacySkillId: "T.O.5.3.adapt", pilotSkillIds: skillIdsFor("T.O.5.3", "choice-revision"), relation: "equivalent", rationale: "Anlamayı güçleştiren durumda seçimi değiştirme kapsamı korunmuştur." },
  { legacySkillId: "teacher-skill:T.O.5.4/a", pilotSkillIds: skillIdsFor("T.O.5.4", "clue-identification", "clue-prior-knowledge-link"), relation: "refined-into", rationale: "İpucu belirleme ile ön bilgiyle ilişkilendirme ayrı davranışlardır." },
  { legacySkillId: "teacher-skill:T.O.5.4/b", pilotSkillIds: skillIdsFor("T.O.5.4", "content-prediction", "next-section-prediction"), relation: "refined-into", rationale: "Genel içerik tahmini ile sonraki bölüm tahmini farklı zihinsel işlemler gerektirir." },
  { legacySkillId: "teacher-skill:T.O.5.4/c", pilotSkillIds: skillIdsFor("T.O.5.4", "prediction-justification"), relation: "equivalent", rationale: "Tahmini gerekçelendirme kapsamı korunmuştur." },
  { legacySkillId: "T.O.5.4.clues", pilotSkillIds: skillIdsFor("T.O.5.4", "content-prediction"), relation: "subset-of", rationale: "Eski beceri yalnızca başlık/görselden içerik tahminini kapsar; yeni beceri konu, kişi, ortam ve ana düşünce tahminini içerir." },
  { legacySkillId: "T.O.5.4.justify", pilotSkillIds: skillIdsFor("T.O.5.4", "prediction-justification"), relation: "subset-of", rationale: "Eski beceri tek somut ipucuyla destekleme ister; yeni beceri ön bilgiyle birleşik gerekçeyi de kapsar." },
  { legacySkillId: "teacher-skill:T.O.5.5/a", pilotSkillIds: skillIdsFor("T.O.5.5", "context-clue-identification", "clue-prior-knowledge-link"), relation: "refined-into", rationale: "Bağlam ipucu belirleme ile ön bilgiyle ilişkilendirme ayrı davranışlardır." },
  { legacySkillId: "teacher-skill:T.O.5.5/b", pilotSkillIds: skillIdsFor("T.O.5.5", "word-meaning-guess", "phrase-meaning-guess"), relation: "refined-into", rationale: "Tek sözcük ile çok sözcüklü söz varlığı unsurlarının anlam tahmini farklı ipuçları gerektirir." },
  { legacySkillId: "teacher-skill:T.O.5.5/c", pilotSkillIds: skillIdsFor("T.O.5.5", "source-check", "assisted-check", "verification-judgment"), relation: "refined-into", rationale: "Kaynakla kontrol, yardım alarak kontrol ve yargıya ulaşma ayrı davranışlardır." },
  { legacySkillId: "T.O.5.5.context", pilotSkillIds: skillIdsFor("T.O.5.5", "word-meaning-guess"), relation: "equivalent", rationale: "Sözcüğün anlamını bağlamdan tahmin etme kapsamı korunmuştur." },
  { legacySkillId: "T.O.5.5.evidence", pilotSkillIds: skillIdsFor("T.O.5.5", "context-clue-identification"), relation: "subset-of", rationale: "Eski beceri dayanak ifadeyi göstermeyi ölçer; yeni beceri ipucu türlerini ve konumunu da kapsar." },
  { legacySkillId: "T.O.5.5.verify", pilotSkillIds: skillIdsFor("T.O.5.5", "source-check"), relation: "subset-of", rationale: "Eski beceri verilen sözlük açıklamasıyla karşılaştırmayı ölçer; yeni beceri kaynak türü seçimini ve kaynak değerlendirmeyi de içerir." },
];

const allowedFormatsForFluency = new Set(["oral-performance", "process-log", "visual-annotation"]);
const forbiddenFormatsForReadingProcess = new Set(["paragraph", "listening-based"]);

export function validateGradeFiveReadingProcessLayer(): string[] {
  const errors: string[] = [];
  const codes = new Set<string>(readingProcessOutcomeCodes);
  const oldSkillIds = new Set([
    ...teacherDesignedGradeFiveSkills.map((skill) => skill.id),
    ...legacyOutcomeSkillProfiles.flatMap((entry) => entry.skills.map((skill) => skill.id)),
  ]);
  const oldTaskIds = new Set(teacherDesignedGradeFiveTaskDesigns.map((design) => design.id));
  const pilotSkillIds = new Set(gradeFivePilotSkills.map((skill) => skill.id));
  const pilotTaskIds = new Set(gradeFivePilotTaskDrafts.map((item) => item.id));
  const skillIds = new Set(gradeFiveReadingProcessSkills.map((skill) => skill.id));
  const taskIds = new Set(gradeFiveReadingProcessTaskDrafts.map((item) => item.id));

  if (skillIds.size !== gradeFiveReadingProcessSkills.length) errors.push("Beceri kimliği yineleniyor.");
  if (taskIds.size !== gradeFiveReadingProcessTaskDrafts.length) errors.push("Görev kimliği yineleniyor.");
  if (gradeFiveReadingProcessSkills.some((skill) => !codes.has(skill.outcomeCode)) || gradeFiveReadingProcessTaskDrafts.some((item) => !codes.has(item.outcomeCode))) errors.push("Kapsam dışı öğrenme çıktısı değiştiriliyor.");
  if (gradeFiveReadingProcessSkills.some((skill) => oldSkillIds.has(skill.id) || pilotSkillIds.has(skill.id)) || gradeFiveReadingProcessTaskDrafts.some((item) => oldTaskIds.has(item.id) || pilotTaskIds.has(item.id))) errors.push("Yeni kayıt mevcut kimlikle çakışıyor.");

  for (const code of readingProcessOutcomeCodes) {
    const outcome = officialGradeFiveOutcomes.find((item) => item.code === code);
    if (!outcome || outcome.grade !== 5) { errors.push(code + ": resmî 5. sınıf çıktısı bulunamadı."); continue; }
    const covered = new Set(gradeFiveReadingProcessSkills.filter((skill) => skill.outcomeCode === code).flatMap((skill) => skill.sourceProcessComponentIds));
    for (const component of outcome.processComponents) if (!covered.has(component.id)) errors.push(component.id + ": hiçbir ayrıntılı beceri tarafından kapsanmıyor.");
    if (!outcome.processComponents.length && gradeFiveReadingProcessSkills.some((skill) => skill.outcomeCode === code && skill.sourceProcessComponentIds.length)) errors.push(code + ": bileşensiz çıktıya yapay bileşen bağlanmış.");
  }

  const officialComponentIds = new Set(officialGradeFiveOutcomes.flatMap((outcome) => outcome.processComponents.map((component) => component.id)));
  for (const skill of gradeFiveReadingProcessSkills) {
    if (!skill.measurableBehavior.trim()) errors.push(skill.id + ": davranış tanımı boş.");
    if (skill.assessmentAnchor === "process-component" && (!skill.sourceProcessComponentIds.length || skill.sourceProcessComponentIds.some((id) => !officialComponentIds.has(id) || !id.startsWith(skill.outcomeCode + "/")))) errors.push(skill.id + ": süreç bileşeni bağı geçersiz.");
    const tasks = gradeFiveReadingProcessTaskDrafts.filter((item) => item.pilotSkillId === skill.id);
    if (tasks.length < 5 || skill.taskIds.length !== tasks.length || skill.taskIds.some((id) => !taskIds.has(id))) errors.push(skill.id + ": en az beş görev bağlantısı eksik.");
    if (new Set(tasks.map((item) => item.material.kind)).size < 5) errors.push(skill.id + ": beş materyal kurgusu ayrışmıyor.");
    if (new Set(tasks.map((item) => item.mentalOperation)).size < 5) errors.push(skill.id + ": beş zihinsel işlem ayrışmıyor.");
    if (new Set(tasks.map((item) => item.instructionTemplate)).size < 5) errors.push(skill.id + ": yönergeler ayrışmıyor.");
    if (new Set(tasks.map((item) => item.expectedStudentBehavior)).size < 5) errors.push(skill.id + ": beklenen davranış ayrışmıyor.");
    if (new Set(tasks.map((item) => item.evaluationEvidence[0])).size < 5) errors.push(skill.id + ": birincil kanıt ayrışmıyor.");
  }

  for (const item of gradeFiveReadingProcessTaskDrafts) {
    const skill = gradeFiveReadingProcessSkills.find((entry) => entry.id === item.pilotSkillId);
    if (!skill || !skill.taskIds.includes(item.id)) errors.push(item.id + ": beceri bağı geçersiz.");
    if (item.sourceProcessComponentIds.some((id) => !skill?.sourceProcessComponentIds.includes(id))) errors.push(item.id + ": ilgisiz süreç bileşeni var.");
    if (!item.instructionTemplate.trim() || !item.templateSlots.length || !item.expectedStudentBehavior.trim() || item.evaluationEvidence.length < 2) errors.push(item.id + ": şablon alanı, yönerge veya kanıt eksik.");
    if (item.responseFormatIds.length !== item.responseVariants.length || !item.responseFormatIds.length) errors.push(item.id + ": cevap biçimi varyantı eksik.");
    if (item.scoringCriteria.reduce((sum, criterion) => sum + criterion.weight, 0) !== 100 || item.responseVariants.some((variant) => variant.scoringCriteria.reduce((sum, criterion) => sum + criterion.weight, 0) !== 100)) errors.push(item.id + ": puanlama ağırlığı 100 değil.");
    if (item.responseFormatIds.some((id) => forbiddenFormatsForReadingProcess.has(id))) errors.push(item.id + ": okuma çıktısı için uygun olmayan cevap biçimi.");
    if (item.responseFormatIds.includes("oral-performance") && item.outcomeCode !== "T.O.5.2" && item.outcomeCode !== "T.O.5.3") errors.push(item.id + ": sözlü performans bu çıktı için uygun değil.");
    if (item.outcomeCode === "T.O.5.2") {
      if (item.ordinaryPaperQuestionEligible || !["reading-aloud-station", "process-observation"].includes(item.evaluationEnvironment)) errors.push(item.id + ": akıcı okuma performans ortamına bağlanmamış.");
      if (item.responseFormatIds.some((id) => !allowedFormatsForFluency.has(id))) errors.push(item.id + ": akıcı okuma görevi yazılı cevap biçimi taşıyor.");
      if (!item.performanceCriteria?.length || item.performanceCriteria.length > 3) errors.push(item.id + ": performans ölçütü eksik veya fazla.");
      if (item.scoringApproach === "answer-key-and-evidence") errors.push(item.id + ": akıcı okuma anahtarla puanlanamaz.");
    }
    if (item.supportingLanguageStructureIds?.length) errors.push(item.id + ": DYS bu görevlerde bağımsız veya destekleyici hedef yapılmamalıdır.");
  }

  for (const relation of readingProcessLegacySkillRelations) {
    if (!oldSkillIds.has(relation.legacySkillId)) errors.push(relation.legacySkillId + ": eski kimlik bulunamadı.");
    if (!relation.pilotSkillIds.length || relation.pilotSkillIds.some((id) => !skillIds.has(id))) errors.push(relation.legacySkillId + ": hedef beceri bulunamadı.");
  }
  if (officialGradeFiveLanguageStructures.some((item) => item.independentlyAssessed)) errors.push("DYS bağımsız ölçme hedefi hâline gelmiş.");
  return errors;
}

export const gradeFiveQuestionVarietyReadingProcess = {
  version: 1 as const,
  status: "pilot-overlay" as const,
  outcomeCodes: [...readingProcessOutcomeCodes],
  skills: gradeFiveReadingProcessSkills,
  taskTemplates: gradeFiveReadingProcessTaskDrafts,
  legacyRelations: readingProcessLegacySkillRelations,
  independentLanguageStructureTargets: 0 as const,
};
