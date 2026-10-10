import type {ToolDocument} from "./tool-model";
import {isDate} from "../../planlama/plan-scope";
export const bepSteps=["Öğrenci ve okul","Eğitsel tanı","Sınıf ve dersler","Mevcut performans","Eğitim ortamı","Davranış tedbirleri","Amaçlar ve izleme","Önizleme ve çıktı"];
export const diagnoses=["Hafif düzeyde zihinsel yetersizlik","Orta düzeyde zihinsel yetersizlik","Ağır düzeyde zihinsel yetersizlik","Çok ağır düzeyde zihinsel yetersizlik","Hafif düzeyde otizm spektrum bozukluğu","Orta düzeyde otizm spektrum bozukluğu","Ağır düzeyde otizm spektrum bozukluğu","Özel öğrenme güçlüğü","Dikkat eksikliği ve hiperaktivite bozukluğu","Dil ve konuşma güçlüğü","İşitme yetersizliği","Görme yetersizliği","Bedensel yetersizlik","Süreğen hastalık","Duygu ve davranış bozukluğu","Birden fazla yetersizlik","Diğer / rapordaki ifade"];
export const subjects=["Türkçe","Matematik","Fen Bilimleri","Sosyal Bilgiler","T.C. İnkılap Tarihi ve Atatürkçülük","İngilizce","Din Kültürü ve Ahlak Bilgisi","Beden Eğitimi ve Spor","Görsel Sanatlar","Müzik","Bilişim Teknolojileri ve Yazılım","Teknoloji ve Tasarım"];
export const performanceSuggestions=["Kısa bir yönergeyi bağımsız uygular.","Kısa metindeki açık bilgiyi bulur.","Düşüncesini kısa cümlelerle anlatır.","Görsel ipucuyla verilen göreve katılır.","Kısa bir metni sesli okur.","Okuduğu metnin ana düşüncesini belirlerken desteğe ihtiyaç duyar.","Yazılı anlatımda cümle bütünlüğü için desteğe ihtiyaç duyar.","Uzun yönergelerde basamaklandırmaya ihtiyaç duyar.","Dikkatini sürdürmek için kısa çalışma aralıklarına ihtiyaç duyar.","Grupla çalışırken görev ve sıra hatırlatmasına ihtiyaç duyar.","Temel işlemleri somut materyalle yapar.","Günlük yaşam durumlarını örneklerle açıklar."];
export const environmentSuggestions=["Çalışma alanı, öğrencinin dikkatini toplamasını kolaylaştıracak biçimde düzenlenecek.","Yönergeler kısa basamaklar hâlinde sunulacak; anlaşıldığı kontrol edilecek.","Metin ve çalışma kâğıtları öğrencinin okuyabildiği yazı boyutuyla hazırlanacak.","Sözel açıklama uygun görseller ve somut materyallerle desteklenecek.","Görev süresi öğrencinin ihtiyacına göre düzenlenecek.","Çalışmalar arasında planlı kısa molalar verilecek.","Akran desteğinin görevi ve süresi önceden belirlenecek.","Ölçme görevleri BEP amaçlarıyla ilişkilendirilecek.","Ortamın ışık, ses ve fiziksel erişim koşulları öğrencinin ihtiyacına göre düzenlenecek.","Destek eğitim çalışmaları ilgili ekibin planıyla eşleştirilecek."];
export const behaviorSuggestions=["Beklenen davranışlar öğrenciyle birlikte kısa ve anlaşılır biçimde belirlenecek.","Olumlu davranışa yönelik somut ve zamanında geri bildirim verilecek.","Günlük akış ve etkinlik geçişleri önceden açıklanacak.","Davranışın ortaya çıktığı koşullar gözlem çizelgesiyle izlenecek.","Öğrencinin duygu ve ihtiyaçlarını uygun biçimde ifade etmesi desteklenecek.","Öğrenciye başarabileceği sınıf sorumlulukları verilecek.","Gerektiğinde kısa mola isteme ve çalışmaya dönme rutini oluşturulacak.","Aile ve rehberlik servisiyle ortak izleme planı yapılacak.","Güvenlik riski oluşturan durumlarda okulun ilgili birimleriyle belirlenen destek planı uygulanacak."];
export const methods=["Kısa ve basamaklı yönerge","Model olma ve rehberli uygulama","Görsel / somut materyal","Tekrarlı uygulama ve geri bildirim","Akranla yapılandırılmış çalışma"];
export const criteria=["5 fırsatın en az 4'ünde bağımsız","4 denemenin en az 3'ünde destekle","Üç ardışık çalışmada ölçüte uygun","Öğrenciye göre ölçüt yazılacak"];
export const evidence=["Gözlem çizelgesi","Öğrenci ürünü / çalışma kâğıdı","Kısa uygulama görevi","Rubrik / kontrol listesi"];
export const subjectGoals:Record<string,string[]>={
 "Matematik":["Günlük yaşam bağlamında temel işlemleri kullanır.","Bir problemin verilen ve istenen bilgilerini ayırt eder."],
 "Fen Bilimleri":["Gözlemini basit ifadelerle kaydeder.","Günlük bir olayı neden ve sonuçlarıyla açıklar."],
 "Sosyal Bilgiler":["Bir olayın zaman ve yer bilgilerini ayırt eder.","Ortak yaşamda hak ve sorumluluklarına örnek verir."],
 "T.C. İnkılap Tarihi ve Atatürkçülük":["İncelediği olayları zaman sırasına koyar.","Bir tarihsel olayın neden ve sonucunu verilen kaynakla ilişkilendirir."],
 "İngilizce":["Günlük ihtiyaçlarını kısa ifadelerle belirtir.","Görsellerle desteklenen kısa yönergeyi uygular."],
 "Din Kültürü ve Ahlak Bilgisi":["İşlenen kavramı günlük bir örnekle açıklar.","Saygı ve yardımlaşmaya örnek verir."],
 "Beden Eğitimi ve Spor":["Gösterilen hareket dizisini kendi olanaklarıyla uygular.","Etkinliğin sıra ve güvenlik kurallarına uyar."],
 "Görsel Sanatlar":["Seçtiği malzemelerle bir görsel ürün oluşturur.","Ürününü kısa ifadelerle anlatır."],
 "Müzik":["Kısa ritim örüntüsünü tekrar eder.","Müzik etkinliğine sıra ve görevine uygun katılır."],
 "Bilişim Teknolojileri ve Yazılım":["Verilen dijital görevin basamaklarını uygular.","Güvenli teknoloji kullanımına örnek verir."],
 "Teknoloji ve Tasarım":["Bir ihtiyaca yönelik basit tasarım önerir.","Tasarımının malzeme ve uygulama basamaklarını açıklar."],
};
export const splitSelections=(value:string|undefined)=>(value||"").split("\n").filter(Boolean);
export function toggleSuggestion(text:string|undefined,line:string){const lines=(text||"").split("\n");return lines.includes(line)?lines.filter(v=>v!==line).join("\n"):lines.filter(Boolean).concat(line).join("\n");}
export function bepStepError(d:ToolDocument,step:number):string{
 if(step===0&&(!d.school.trim()||!d.year.trim()||!isDate(d.date)||!isDate(d.fields.end)||d.fields.end<d.date))return "Okul, öğretim yılı ve geçerli başlangıç/bitiş tarihlerini tamamlayın.";
 if(step===1&&!splitSelections(d.fields.diagnoses).length)return "Eğitsel değerlendirme raporundaki en az bir tanıyı seçin veya rapordaki ifadeyi yazın.";
 if(step===2&&(![5,6,7,8].includes(Number(d.fields.grade))||!splitSelections(d.fields.subjects).length))return "Sınıf düzeyini ve en az bir dersi seçin.";
 if(step===6&&(!d.rows.length||d.rows.some(r=>r.some(c=>!c.trim()))))return "Amaç çizelgesinde amaç, ölçüt, yöntem, süre/sorumlu ve izleme kanıtını tamamlayın.";
 if(step===6&&d.rows.some(r=>{const grade=r[0].match(/T\.[DOKY]\.([5-8])\./)?.[1];return grade&&grade!==d.fields.grade;}))return "Amaçların öğrenme çıktısı sınıf düzeyiyle uyuşmuyor. Önceki amaçları yeni düzeye göre düzenleyin.";
 return "";
}
