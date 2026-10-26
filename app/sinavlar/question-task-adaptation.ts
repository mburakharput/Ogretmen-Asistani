import {validProcessReadingPacket,isProcessReadingTask} from './reading-process-questions';
import {validVisualQuestion,isVisualQuestionTask} from './reviewed-visual-questions';
import type { Question, Store } from "./model";
import { compactReviewedWording } from "./short-question-wording";
import { reviewQuestion } from "./question-pool-review";
import { resolveTaskTemplatesForSkill, resolveTaskTemplatesForOutcome, historicalTaskBinding } from "./grade5-question-skill-resolution";
import { questionTypeCatalog } from "./outcome-skill-catalog";
import {isApprovedLiteracyOutcome,isApprovedLiteracyTask} from './approved-literacy-catalog';
import {adaptToApprovedPattern} from './approved-question-pattern-migration';

export function taskBindings(q: Question) {
  const available = resolveTaskTemplatesForOutcome(q.outcome);
  return (q.taskTemplateIds || []).map(id => available.find(item => item.template.id === id) || historicalTaskBinding(q.outcome,id));
}
export function paperTaskEligible(q: Question) {
  if(q.grade===5&&isApprovedLiteracyOutcome(q.outcome)&&(!q.taskTemplateIds?.length||!q.taskTemplateIds.every(isApprovedLiteracyTask)))return false;
  return archivedPaperTaskEligible(q);
}
// Reading an existing exam is not permission to select its questions in a new exam.
export function archivedPaperTaskEligible(q: Question) {
  if (!q.taskTemplateIds?.length) return true; // Historical exams and 6–8 records retain their original contract.
  return taskBindings(q).every(item => item?.template.ordinaryPaperQuestionEligible||(!!item&&isVisualQuestionTask(item.template.id)&&validVisualQuestion(q))||(!!item&&isProcessReadingTask(item.template.id)&&validProcessReadingPacket(q)));
}
const graph = "Bir haftada ödünç alınan kitaplar\nHer ■ iki kitabı gösterir.\nÖykü: ■■■■\nŞiir: ■■\nBilim: ■■■";
const normalize = (s: string) => s.replace(/\s+/g," ").trim();
function taskRubric(q:Question,text:string) {
  const criteria:Record<string,Array<[string,number]>>={
    "T.O.5.1":[["Güncellik açısından amaca uygun kaynağı seçme",40],["Kararı iki künyedeki tarih bilgisiyle destekleme",35],["Yayın tarihinin doğruluğu tek başına kanıtlamadığını açıklama",25]],
    "T.O.5.3":text.includes("Görev 1:")?[["Üç görev için amaca uygun okuma derinliğini seçme",50],["Hızlı bilgi arama ile anlamayı/hatırlamayı ayırt eden gerekçeler",30],["Gerekçeleri metindeki görev koşullarıyla ilişkilendirme",20]]:text.startsWith("Ece,")?[["Amaç ve teknik arasındaki uyumsuzluğu belirleme",35],["Amaca uygun yeni tekniği önerme",35],["Tekniğin aranan bilgiye nasıl ulaştıracağını açıklama",30]]:[["Kendi anlatma amacına uygun tekniği seçip gerekçelendirme",40],["Birinci alternatifin bu amaç için sınırlılığını açıklama",30],["İkinci alternatifin bu amaç için sınırlılığını açıklama",30]],
    "T.O.5.4":[["Başlıktan mümkün bir konu/olay tahmini üretme",70],["Tahminin başlığın anlamıyla çelişmemesi",30]],
    "T.O.5.6":[["Yönergede istenen, metinde açıkça verilen bilgileri doğru belirleme",60],["Her bilgiye karşılık gelen kaynak ifadesini doğru gösterme",25],["Gösterilen ifade ile yanıtın ilişkisini açıklama",15]],
    "T.O.5.7":[["Görselde istenen kategori veya değerleri doğru okuma",40],["Birim anahtarını kullanarak istenen farkı doğru hesaplama",30],["Kullanılan sembolleri/birimleri kaynak üzerinde kanıt olarak gösterme",30]],
    "T.O.5.9":[["Metnin bütünüyle tutarlı ana düşünce/duyguyu kendi sözleriyle belirtme",50],["Bu anlamı destekleyen kaynak ifadelerini doğru seçme",30],["Seçilen ifadelerin çıkarılan anlamı nasıl desteklediğini açıklama",20]],
    "T.O.5.13":[["Kişi, yer, zaman ve olay unsurlarını doğru belirleme",50],["Sorun, çözüm ve kişiler arasındaki olay ilişkisini gösterme",30],["Unsurları dayandıkları metin ifadeleriyle eşleştirme",20]],
    "T.O.5.15":[["İstenen sayıdaki anahtar sözcük/söz grubunu doğru belirleme",60],["Seçilen anahtarın konuyu temsil etme nedenini açıklama",20],["Anahtarı metindeki ilgili ifadelerle ilişkilendirme",20]],
    "T.O.5.16":[["Serim, düğüm ve çözümü uygun bölüm sınırlarıyla belirleme",50],["Her bölümde anlatılanı anlamını koruyarak özetleme",30],["Bölüm kararlarını ilgili kaynak ifadeleriyle destekleme",20]],
    "T.O.5.17":[["Dize sayısını doğru belirleme",30],["Dörtlük sayısını doğru belirleme",30],["Şiirden doğru bir dize örneği gösterme",20],["Örneğe dayanarak şiir/düzyazı biçim farkını açıklama",20]],
    "T.O.5.18":[["Tanımlama ve örneklendirme örneklerini doğru belirleme",50],["Tanımlamanın düşünceye katkısını açıklama",25],["Örneklendirmenin düşünceye katkısını açıklama",25]],
    "T.O.5.19":[["Söz sanatını doğru belirleme",50],["Söz sanatını gösteren kaynak ifadesini seçme",25],["İfadenin neden bu söz sanatını gösterdiğini açıklama",25]],
    "T.O.5.20":[["Eş/yakın anlamlı değişiklikle kaynak cümlenin anlamını koruma",35],["Bağlama uygun zıt anlamlı değişiklik yapma",30],["Zıt anlamlı sürümün anlam yönündeki değişikliği açıklama",35]],
    "T.Y.5.1":[["Amaç ve okuyucuya uygun ilk plan/taslak kaydı",30],["İkinci aşamadaki son ürünün planla tutarlılığı",30],["İlk ve son sürümde görünür bir geliştirme",25],["Aşamalardaki seçimleri kendi ürünüyle kanıtlama",15]],
    "T.Y.5.3":[["Giriş-gelişme-sonuç yapısını kendi yazısında uygulama",40],["Seçilen bilgileri/verileri doğru geliştirme",30],["İlk taslak ve son sürümü ayrı kayıtlarla gösterme",15],["İki aşamadaki yapısal değişikliği ürününden kanıtlama",15]],
    "T.Y.5.4":[["Başlık ve sloganı mesajla tutarlı oluşturma",20],["İstenen bilgilendirici yazıyı oluşturma",30],["Yazıyı destekleyen anlamlı görsel oluşturma",30],["Yazı-görsel ilişkisini açıklama; çizim güzelliği puanlanmaz",20]],
    "T.Y.5.5":[["Özgün hayal unsurlarını geliştirme",40],["Gözlem/deneyim ayrıntılarını hikâyeye katma",20],["Tutarlı olay akışı oluşturma",30],["Başlığı ve metni yeni okuyucuya uygun tamamlamak",10]],
    "T.Y.5.6":[["Başlangıç ipucuna dayalı olası devam tahmini",30],["Tahmini yazılı olay akışında geliştirme",35],["Başlangıçtaki kişiler/yer/olayla tutarlılık",20],["Kullandığı ipucunu açıkça belirtme",15]],
    "T.Y.5.8":[["Verilen unsurları doğru gruplandırarak yazma",40],["Grupların ortak özelliklerini yazıyla açıklama",30],["Sınıflandırmayı hedef okuyucu için düzenli bir metne dönüştürme",30]],
    "T.Y.5.13":[["Deyimi hedef anlamına uygun kullanma",50],["Deyimi olay kartının akışı içinde işlevsel yerleştirme",35],["Gereksiz sözcük tekrarlarını azaltma",15]],
    "T.Y.5.15":text.includes("önce, sonra, sonunda")?[["Önce ifadesini ilk aşamayı göstermek için kullanma",30],["Sonra ifadesini sonraki aşamayla ilişkilendirme",30],["Sonunda ifadesini tamamlanmayla ilişkilendirme",30],["Paragrafın anlam bütünlüğünü koruma",10]]:text.includes("örneğin, ayrıca, ancak")?[["Örneğin ifadesini açıklanan düşünceye uygun örnekle kullanma",30],["Ayrıca ifadesini ilişkili ek bilgiyle kullanma",30],["Ancak ifadesini karşıtlık/sınırlılık ilişkisiyle kullanma",30],["Paragrafın anlam bütünlüğünü koruma",10]]:[["Ama ifadesini karşıtlık ilişkisiyle kullanma",30],["Çünkü ifadesini neden ilişkisiyle kullanma",30],["Bu nedenle ifadesini sonuç ilişkisiyle kullanma",30],["Paragrafın anlam bütünlüğünü koruma",10]],
    "T.Y.5.16":[["Büyük harf/özel ada gelen eklerdeki yazım yanlışlarını düzeltme",50],["Cümle anlamına uygun nokta ve soru işaretini kullanma",35],["Düzeltmelerin ilgili kurallarını doğru açıklama",15]],
  };
  let left=q.points;
  return (criteria[q.outcome]||[]).map(([label,weight],i,all)=>{const points=i===all.length-1?left:Math.min(left,Math.round(q.points*weight/100));left-=points;return `${label}: ${points} puan.`;}).join("\n")+`\nAnlamca doğru farklı ifadeler ve tutarlı açık uçlu ürünler kabul edilir. Aynı davranış iki kez puanlanmaz. Toplam: ${q.points} puan.`;
}

// Migration is restricted to question bodies, answers and rubrics manually read in the dated review.
// A teacher-edited or newly imported question never inherits this migration by keyword or outcome alone.
export function adaptReviewedQuestion(q: Question, adaptedAt: string, compact = true): Question | null {
  if(q.grade===5&&isApprovedLiteracyOutcome(q.outcome))return adaptToApprovedPattern(q,adaptedAt);
  if (q.adaptation) {
    const next=adaptReviewedQuestion(q.adaptation.previousQuestion,adaptedAt,compact);
    const previous=adaptReviewedQuestion(q.adaptation.previousQuestion,adaptedAt,false);
    if(compact&&next&&previous&&q.text===previous.text&&q.answer===previous.answer&&q.rubric===previous.rubric&&JSON.stringify(q.taskTemplateIds)===JSON.stringify(previous.taskTemplateIds)&&JSON.stringify(q.sharedPassage)===JSON.stringify(previous.sharedPassage)&&q.text!==next.text)return {...q,text:next.text,answer:next.answer,sharedPassage:next.sharedPassage,approved:false};
    const evidence=q.taskTemplateIds?.some(id=>id.endsWith(":source-markup"));
    const first=Math.round(q.points*.5),second=Math.round(q.points*.3),third=q.points-first-second;
    const originalRubric=`Hedef görevin doğru tamamlanması (${q.answer}): ${first} puan.\n${evidence?"Yanıtları destekleyen doğru kaynak kanıtları":"İstenen karşılaştırma, anlam ilişkisi veya aşama/ürün kanıtları"}: ${second} puan.\n${evidence?"Kanıt ile yanıt arasındaki ilişkinin açıklanması":"Görev amacı ve verilen koşullarla tutarlılık"}: ${third} puan.\nAnlamca doğru farklı ifadeler ve tutarlı açık uçlu ürünler kabul edilir. Aynı kanıt iki kez puanlanmaz. Toplam: ${q.points} puan.`;
    if(!next||q.text!==next.text||q.answer!==next.answer||JSON.stringify(q.taskTemplateIds)!==JSON.stringify(next.taskTemplateIds)||q.rubric===next.rubric||q.rubric!==originalRubric)return null;
    return {...q,rubric:next.rubric,approved:false};
  }
  const review = reviewQuestion(q);
  if (!review || review.decision === "remove") return null;
  let skills = [...review.skillIds], text = q.text, answer = q.answer, type = review.questionType || q.questionType || "explanation";
  let passage = q.sharedPassage;
  const suffixes: Record<string,string> = {};
  let evidence = "Her yanıtın dayandığı sözcük, cümle veya görsel ögesini kaynaktan gösteriniz; bu kanıtın yanıtınızı nasıl desteklediğini kısaca açıklayınız.";
  if (q.outcome === "T.O.5.1") {
    suffixes[skills[0]] = "currency-from-colophon";
    const topic = q.text.split(" konusunda")[0];
    text = `Amaç: ${topic} hakkında bu yılki okul çalışmanız için güncel bilgi edinmek. Kaynak A: Çocuk Bilgi Kitabı, yazar: Deniz Kaya, baskı: 2014. Kaynak B: Okul Bilgi Bülteni, yazar: Ece Yılmaz, baskı: 2026. İki kaynak da aynı konuyu ele alıyor. Hangi kaynağın bu amaç için güncellik bakımından daha uygun olduğunu yazınız; kararınızı künyedeki bilgiye dayandırınız. Tarih bilgisinin tek başına kaynağın doğruluğunu kanıtlayıp kanıtlamadığını açıklayınız.`;
    answer = "Güncellik bakımından B daha uygundur; künyede 2026 yazmaktadır. A'nın 2014 baskısı daha eskidir. Yayın tarihi tek başına doğruluk veya güvenilirlik kanıtı değildir; yazarın uzmanlığı ve bilgilerin dayanakları ayrıca incelenmelidir.";
    evidence = "";
  } else if (q.outcome === "T.O.5.3") {
    suffixes[skills[0]] = "note-marking-technique";
    text = "Amacınız, aşağıdaki kısa metindeki bilgileri yarın bir arkadaşınıza kendi sözlerinizle anlatmak. Metin: 'Kitaplar kuru bir yerde saklanmalıdır. Sayfalar temiz elle çevrilmelidir. Ödünç alınan kitaplar zamanında geri verilmelidir.' Teknik A: yalnızca anahtar sözcüklerin altını çizme. Teknik B: kenara kendi sözlerinizle kısa notlar yazma. Teknik C: her cümleden bir soru oluşturma. Kendi amacınıza en uygun tekniği seçiniz. Seçiminizi gerekçelendiriniz; diğer iki tekniğin sizin amacınız için neden daha az uygun olduğunu açıklayınız.";
    answer = "Örnek: B, bilgiyi kendi sözlerimle yeniden ifade etmeme yardımcı olur. A yalnızca sözcükleri işaretlediğinden anlatımımı hazırlamak için daha az yeterli olabilir. C bilgiyi sorgulamayı sağlar; fakat anlatacağım bilgileri doğrudan düzenlemez. A veya C de amaçla ilişkili, tutarlı karşılaştırma gerekçeleriyle kabul edilir; tek bir zorunlu teknik yoktur.";
    if (q.text.startsWith("Geri dönüşüm")) {
      suffixes[skills[0]]="skim-or-close";
      text="Bilgi metni: 'Okulumuzda kâğıtlar mavi kutuda toplanır. Kutular cuma günü boşaltılır. Atık kâğıtlar yeniden işlenerek yeni kâğıt ürünleri yapılabilir.' Görev 1: Kutuların hangi gün boşaltıldığını hızlıca bulmak. Görev 2: Geri dönüşümün nasıl gerçekleştiğini anlamak. Görev 3: Üç bilgiyi yarın ayrıntılarıyla anlatabilmek. Her görev için göz atarak okuma veya ayrıntılı okumadan uygun olanı seçiniz; seçiminizi görevin amacıyla gerekçelendiriniz.";
      answer="1: Göz atarak okuma, gün bilgisini aramaya yöneliktir. 2: Ayrıntılı okuma, işlemin ilişkilerini anlamaya yardımcı olur. 3: Ayrıntılı okuma, bilgileri öğrenip hatırlamaya daha uygundur. Metin ve görevle tutarlı farklı seçim gerekçeleri de değerlendirilir.";
    } else if (q.text.startsWith("Düzenli okuma")) {
      suffixes[skills[0]]="technique-mismatch-repair";
      text="Ece, bir kitap tanıtımında kitabın kaç sayfa olduğunu öğrenmek istiyor. Bunun için tanıtımın bütün cümlelerini ezberlemeye çalışıyor. Ece'nin seçtiği tekniği okuma amacıyla karşılaştırınız; uyumsuzluğu belirtiniz. Daha uygun bir teknik öneriniz ve bu tekniği hangi bilgiye ulaşmak için nasıl kullanacağını yazınız.";
      answer="Bütün tanıtımı ezberlemek, tek bir sayfa sayısı bilgisini bulma amacı için gereksizdir. Göz atarak/tarayarak sayfa sayısını belirten sayı ve ifadeler aranabilir. Amaç ile önerilen teknik arasındaki ilişki açıklanmalıdır.";
    }
    evidence = "";
  } else if (q.outcome === "T.O.5.4") {
    skills = ["pilot:T.O.5.4:content-prediction"];
    suffixes[skills[0]] = "topic-guess";
    text = q.text.replace(/Tahmininizi başlıktaki bir ipucuyla gerekçelendiriniz\./u,"'Bu metin ... anlatıyor olabilir.' cümlesini tamamlayınız. Tahminin gerçek metinle aynı olması gerekmez.");
    answer = "Başlıkla ilişkili, mümkün ve kendi içinde tutarlı konu tahminleri kabul edilir. Gerçek öykü gösterilmez ve bilinmesi beklenmez; birden fazla makul tahmin olabilir.";
    evidence = "";
  } else if (q.outcome === "T.O.5.20") {
    skills.forEach(id => suffixes[id] = id.endsWith("synonym-near") ? "synonym-replacement" : "antonym-sentence-revision");
    text += "\nEş/yakın anlamlı sözcüğü kaynak cümlede yerine koyarak anlamı koruyan sürümü yazınız. Zıt anlamlı sözcüğü de kaynak cümlede yerine koyunuz; bu ikinci sürümün anlam yönünde ne değiştiğini açıklayınız.";
    answer += " Eş/yakın anlamlı sözcükle yeniden yazılan cümle, kaynak cümlenin anlamını korumalıdır. Zıt anlamlıyla kurulan cümlede ilgili özelliğin tersine döndüğü açıklanmalıdır; yalnızca bağımsız sözcük çifti yazmak yeterli değildir.";
    evidence = "";
  } else if (q.outcome === "T.Y.5.13") {
    suffixes[skills[0]] = "idiom-event-paragraph";
    const event = q.text.includes("göz kulak olmak")?"Komşunuz iki günlüğüne şehir dışına çıkıyor. Kedisine su ve mama vermenizi, iyi olup olmadığını kontrol etmenizi istiyor.":q.text.includes("kulak vermek")?"Arkadaşınız sergi hazırlığındaki bir güçlüğü anlatıyor. Onu dikkatle dinleyip anlattığı ayrıntılara uygun bir öneri sunuyorsunuz.":"Sınıfınız küçük öğrenciler için kitap köşesi hazırlıyor. Raf devrilince arkadaşlarınız görevleri paylaşarak köşeyi yeniden düzenliyor.";
    text = "Olay kartı: "+event+"\n"+q.text+" Deyim, karttaki olayın akışı içinde işlevsel kullanılmalıdır.";
    answer = q.answer+" Olay kartındaki temel durum korunmalı; deyim yalnızca sona iliştirilmek yerine anlatılan eylemi anlam bakımından desteklemelidir.";
    evidence = "";
  } else if (q.outcome === "T.Y.5.1" || q.outcome === "T.Y.5.3") {
    if (!skills.length) skills = ["teacher-skill:T.Y.5.3/b"];
    skills.forEach(id => suffixes[id] = "checkpoint-observation");
    if (review.decision === "repair") {
      text = `Veriler: Öykü 8 kitap, Şiir 4 kitap, Bilim 6 kitap. Küçük öğrencilere kütüphanedeki okuma tercihlerini tanıtan bir bilgilendirici yazı hazırlayınız. Girişte konuyu tanıtınız; gelişmede verilerden en az ikisini kullanınız; sonuçta verilerle ilişkili bir öneri yazınız.`;
      answer = "Girişte okuma tercihleri tanıtılır; gelişmede verilen 8, 4 ve 6 değerlerinden en az ikisi doğru kullanılır; sonuçta bu bilgilerle ilişkili bir öneri yer alır. Öykü en çok, şiir en az ödünç alınmıştır. Farklı tutarlı yazılar kabul edilir.";
      passage = undefined;
    }
    text += "\nİki aşamayı ayrı kaydediniz: (1) Planınızı ve ilk taslağınızı yazınız; seçtiğiniz adımı ve bu adımın taslağınızdaki somut kanıtını belirtiniz. (2) Taslağı gözden geçirip son sürümü yazınız; yaptığınız bir değişikliği önceki/sonraki biçimleriyle gösteriniz. Öğretmen her aşamadaki ürünü ve uygulama kaydını birlikte inceleyecektir.";
    answer += " İki aşamanın plan/taslak ve son ürün kayıtları bulunmalıdır. Öğrenci seçimini kendi ürününden kanıtla göstermeli; ikinci aşamada görünür bir gelişme sunmalıdır. Yalnızca yöntemin adını söylemek süreç kanıtı değildir.";
    evidence = "";
    type = "paragraph";
  } else if (q.outcome === "T.Y.5.16") {
    skills.forEach(id => suffixes[id] = "diagnose-and-repair");
    text += "\nHer değişikliğin yanına düzelttiğiniz yazım veya noktalama sorununu ve ilgili kuralı kısaca yazınız.";
    answer += " Düzeltmeler, kişi/şehir adlarında büyük harf, özel ada gelen ekte kesme ve cümlenin anlamına uygun son işareti kurallarıyla açıklanmalıdır.";
    evidence = "";
  } else if (q.outcome.startsWith("T.Y.")) {
    skills.forEach(id => suffixes[id] = "transfer-product");
    text = "Yeni bağlam: Ürününüz okulun küçük öğrencilerine sunulacak; onların anlayacağı açık bir anlatım kullanınız.\n" + text;
    answer += " Ürün, yeni hedef kitleye sunulabilecek açıklıkta olmalı; belirtilen alt beceri üründe doğrudan görülmelidir.";
    evidence = "";
  } else {
    if (!skills.length && q.outcome === "T.O.5.7") {
      skills = ["teacher-skill:T.O.5.7/b"];
      text = graph + "\nEn çok ve en az kitap alınan türleri yazınız. İki tür arasındaki farkı hesaplayınız; kullandığınız sembol ve birim anahtarını gösteriniz.";
      answer = "En çok öykü: 8; en az şiir: 4. Fark 4 kitaptır. Dört ve iki kare, her kare iki kitap olduğu için 8 ve 4 kitaba karşılık gelir.";
      passage = undefined;
      type = "item-list";
    }
    if (!skills.length && q.outcome === "T.O.5.6") {
      skills = ["teacher-skill:T.O.5.6/b"];
      text = "Metnin ilk cümlesinde doğrudan verilen bilgiyi kendi sözlerinizle yazınız. Yanıtınızı gösteren ifadeyi metinden alıntılayınız.";
      answer = `Doğrudan verilen bilgi: ${q.sharedPassage?.text.split(/(?<=[.!?])\s/u)[0] || ""} Anlamı koruyan kendi sözleriyle ifade kabul edilir; cevapta kaynak ifadeye doğru gönderme bulunmalıdır.`;
      type = "short-answer";
    }
    skills.forEach(id => suffixes[id] = "source-markup");
  }
  const tasks = skills.map(id => resolveTaskTemplatesForSkill(id).find(item => item.template.id.endsWith(":"+suffixes[id])));
  if (!skills.length || tasks.some(item => !item)) return null;
  if (evidence) { text += "\n" + evidence; answer += " Kaynakta yanıtı gösteren ifadeler/ögeler doğru seçilmeli ve yanıtla ilişkilendirilmelidir."; }
  const rubric = taskRubric(q,text);
  const ids = tasks.map(item=>item!.template.id);
  const prior = structuredClone(q);
  const changed = normalize(text)!==normalize(q.text)||normalize(answer)!==normalize(q.answer)||normalize(rubric)!==normalize(q.rubric);
  const result:Question={...q,name:tasks.map(item=>item!.template.description.replace(/\.$/u,"")).join(" + "),taskTemplateIds:ids,
    text,answer,rubric,skillIds:skills,questionType:type,expectedAnswerFormat:questionTypeCatalog.find(item=>item.id===type)?.expectedAnswerFormat,
    sharedPassage:passage,images:review.decision==="repair"?undefined:q.images,layout:undefined,
    source:q.source+" · Güncel kurguya öğretmen tasarımı uyarlama (10.10.2026)",approved:changed?false:q.approved,adaptation:{version:"2026-10-10",adaptedAt,previousQuestion:prior},
    pedagogicalReview:{status:"reviewed",reason:"Materyal, yönerge, beklenen yanıt ve puanlama güncel kurguya birlikte uyarlandı. Öğretmen onayı bekliyor.",reviewedAt:adaptedAt}};
  return compact?compactReviewedWording(result):result;
}
export function adaptQuestionPool(store: Store, adaptedAt: string): Store {
  const removed=[...(store.removedQuestions||[])];const seen=new Set<string>();
  const questions=store.questions.map(q=>adaptReviewedQuestion(q,adaptedAt)||q).filter(q=>{
    if(!q.adaptation)return true;
    const signature=JSON.stringify([q.outcome,q.points,normalize(q.text),normalize(q.answer),normalize(q.rubric),q.sharedPassage?.text,q.images,q.layout,q.taskTemplateIds]);
    if(seen.has(signature)){removed.push({question:structuredClone(q),reason:"Güncel uyarlamadan sonra aynı materyal, yönerge, cevap ve puanlamaya sahip başka soru bulundu. Aynı görev aktif havuzda tek kez tutuldu.",removedAt:adaptedAt});return false;}
    seen.add(signature);return true;
  });
  return {...store,questions,removedQuestions:removed};
}
