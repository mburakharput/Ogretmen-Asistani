import type {Kind,Section,TeacherDocument} from "./document-model";
export const expandedTopics:Record<Kind,{title:string;prompt:string}[]>={
 zumre:[
  {title:"Toplantı kaydı ve katılım",prompt:"Toplantı no | Çağrı tarihi | Katılan öğretmen / branş | Katılmayan / mazeret | Başkan | Yazman\nÇağrı, toplantı ve onay tarihlerini ayrı kaydedin; katılımı gerçek yoklama ile doğrulayın."},
  {title:"Programın yerel koşullara uyarlanması",prompt:"Okul ve çevre koşulları, Atatürkçülük konuları, proje/performans konuları ve sosyal sorumluluk çalışmalarını sınıf düzeyine göre planlayın. Yarışma ve sınav verilerini yalnızca mevcut kanıtlara göre değerlendirin. İhtiyaç duyulan materyal, bütçe ve güvenlik önlemlerini belirtin."},
  {title:"5–8. sınıf düzeyleri ve program kapsamı",prompt:"5. sınıf: tema / çıktı / süreç bileşeni, hazırbulunuşluk ve destek ihtiyacı.\n6. sınıf: program kapsamı, beceri gelişimi ve geçişler.\n7. sınıf: alan becerilerinin derinleştirilmesi ve ürünler.\n8. sınıf: yürürlükteki program, okuma-anlama ve sınava hazırlık ihtiyacı.\nHer düzey için kullanılan program kaynağını ve plan kararını belirtin."},
  {title:"Dört dil becerisi ve dil yapıları",prompt:"Dinleme/izleme, okuma, konuşma ve yazma için ayrı uygulama ve öğrenme kanıtlarını belirleyin. Söz varlığı ve dil yapıları kapsamını ilgili çıktı ve sınıf düzeyiyle ilişkilendirin."},
  {title:"Ortak sınav, senaryo ve kapsam planlaması",prompt:"Sınav dönemi, seçilen senaryo, çıktı/bileşen, soru kurgusu, soru ve cevap tipi, uygulama takvimi, mazeret süreci ve sorumluları belirtin."},
  {title:"Puanlama araçları ve sınav analizi",prompt:"Cevap anahtarı, analitik rubrik, katılım/proje ölçütleri ve öğrenme çıktısı bazındaki analiz sonuçlarını kaydedin. Sonuçlara göre destek adımını belirleyin."},
  {title:"BEP, destekleme ve zenginleştirme",prompt:"Mevcut ihtiyaçları somut kanıtlarıyla açıklayın. Uyarlama, destek/zenginleştirme etkinliği, sorumlu, uygulama tarihi ve izleme ölçütünü yazın."},
  {title:"Okul temelli ve disiplinler arası çalışmalar",prompt:"Okuma kültürü, kütüphane, gezi, proje ve ilgili derslerle iş birliği için amaç, takvim, görevli ve beklenen ürünü belirleyin."},
  {title:"Değerler, okuryazarlık ve sosyal duygusal beceriler",prompt:"Metin ve etkinliklerle ilişkilendirilen değer, okuryazarlık ve sosyal duygusal beceriyi; görünür davranış ve öğrenme kanıtıyla açıklayın."},
  {title:"Kaynaklar, dijital araçlar ve erişilebilirlik",prompt:"Ders kitabı, güvenilir metin/görsel kaynakları, telif/kaynak bilgileri, dijital araçlar ve öğrencilerin erişim koşullarını kaydedin."},
  {title:"Mesleki paylaşım ve uygulama değerlendirmesi",prompt:"Paylaşılacak uygulama, akran gözlemi/ders paylaşımı, geri bildirim ve iyileştirme tarihlerini belirleyin."},
  {title:"Aile iş birliği, katılım ve güvenlik",prompt:"Veli iletişimi, devam ve katılım desteği, okul dışı çalışma güvenliği, kaynak gereksinimi ve görev paylaşımını belirtin."},
  {title:"Karar uygulama ve izleme çizelgesi",prompt:"Karar no / konu | Sorumlu | Hedef tarih | Başarı/kanıt ölçütü | Gerçekleşme durumu\nHer karar için ayrı satır yazın."},
 ],
 sok:[
  {title:"Toplantı kaydı ve branşlara göre katılım",prompt:"Toplantı no | Çağrı / onay tarihi | Başkan | Sınıf rehber öğretmeni | Katılan öğretmen / branş | Mazeret\nRehberlik ve ders öğretmenlerini ayrı kaydedin; görüş ve imzaları gerçek katılımla eşleştirin."},
  {title:"Sağlık, beslenme ve eğitime erişim",prompt:"Öğrenmeyi etkileyen gözlenen sağlık/beslenme, temizlik ve materyale erişim ihtiyaçları | Planlanan destek | Sorumlu | İzleme tarihi\nGereksiz özel bilgi veya doğrulanmamış tanı kaydetmeyin. Destek gereken öğrenciler için okulun ilgili birimleriyle yapılacak çalışmayı belirtin."},
  {title:"Sınıf düzeyine özgü rehberlik ve geçişler",prompt:"5. sınıf: ortaokula uyum, ders/öğretmen değişimleri ve çalışma düzeni.\n6. sınıf: bağımsız öğrenme, sorumluluk ve akran iletişimi.\n7. sınıf: ergenlik döneminde güvenli ilişkiler, öz güven ve hedef belirleme.\n8. sınıf: üst öğrenime geçiş, meslek/ilgi farkındalığı ve sınav hazırlığında dengeli destek.\nYalnızca ilgili düzeyin somut ihtiyacını ve uygulanacak çalışmayı yazın."},
  {title:"Sınıfın hazırbulunuşluğu ve önceki kararlar",prompt:"Sınıf düzeyi (5/6/7/8), şube, öğrenci sayısı ve ilgili önceki kararları kaydedin. Düzey geçişi, uyum veya sınava hazırlık ihtiyacını gözlem/veriyle açıklayın."},
  {title:"Derslere göre öğrenme ve başarı değerlendirmesi",prompt:"Ders / öğretmen | Öğrenme çıktısı veya kapsam | Somut bulgu | İhtiyaç | Planlanan destek\nHer ders öğretmeninin açıklamasını ayrı kaydedin."},
  {title:"Devam, katılım ve çalışma alışkanlıkları",prompt:"Devamsızlık, görev tamamlama, sınıf katılımı ve çalışma alışkanlıklarını somut kayıtlarla açıklayın. Önlem ve izleme tarihini belirleyin."},
  {title:"Öğrenciye özgü destek ve BEP",prompt:"Öğrenci no | Gözlenen ihtiyaç | Uyarlama/destek | İlgili öğretmen/ekip | İzleme tarihi\nTanı yerine eğitsel gözlem ve somut ihtiyaçları kaydedin."},
  {title:"Sosyal gelişim ve güvenli okul ortamı",prompt:"Akran ilişkileri, sınıf kuralları, dayanışma ve güvenli davranışlara ilişkin gözlemleri; rehberlik servisiyle yürütülecek adımları belirtin."},
  {title:"Veli görüşmeleri ve rehberlik iş birliği",prompt:"Görüşme konusu | Görüşülecek kişi | Sorumlu | Tarih | Beklenen destek / izleme\nGerçekleşen ve planlanan görüşmeleri ayırın."},
  {title:"Okuma, etkinlik ve proje katılımı",prompt:"Sınıfın okuma, kulüp, sosyal etkinlik ve proje katılımını değerlendirin. Gerekli görev ve fırsatları belirleyin."},
  {title:"Karar uygulama ve izleme çizelgesi",prompt:"Karar no / konu | Sorumlu | Hedef tarih | Öğrenci/sınıf kapsamı | İzleme kanıtı | Sonuç\nHer karar için ayrı satır yazın."},
 ],
 maarif:[
  {title:"Sınıf düzeyi ve resmî süreç bileşenleri",prompt:"5–8. sınıf düzeyini ve kullanılan öğretim programını belirtin. Öğrenme çıktısı, resmî bileşen ve gerçekleşen etkinliği ilişkilendirin."},
  {title:"Dört beceri, söz varlığı ve dil yapıları",prompt:"Dinleme, okuma, konuşma ve yazma çalışmalarını ayrı açıklayın. Dil yapıları ve söz varlığını ilgili çıktı/bağlamla ilişkilendirin."},
  {title:"Öğrenme kanıtları ve sonuçların yorumlanması",prompt:"Öğrenci ürünleri, kısa değerlendirme, gözlem ve rubrik bulgularını yazın. Veri yoksa sonuç üretmeyin; tamamlanması gereken kanıtı belirtin."},
  {title:"BEP ve erişilebilir öğrenme düzenlemeleri",prompt:"Gerçekleşen uyarlama, destek, materyal ve gözlenen ilerlemeyi açıklayın."},
  {title:"Veli ve zümre iş birliği",prompt:"Gerçekleşen görüşme, ortak çalışma ve paylaşılan materyalleri tarih ve sonuçlarıyla belirtin."},
  {title:"Güçlükler ve sonraki ay eylem planı",prompt:"Güçlük | Olası neden / kanıt | Alınacak önlem | Sorumlu | Tarih | İzleme ölçütü\nPlanlanan işlemleri gerçekleşmiş gibi yazmayın."},
 ],
};
export function expandDocument(d:TeacherDocument):TeacherDocument{
 const existing=new Set(d.sections.map(s=>s.title.trim().toLocaleLowerCase("tr-TR")));
 const additions:Section[]=expandedTopics[d.kind].filter(t=>!existing.has(t.title.toLocaleLowerCase("tr-TR"))).map(t=>({title:t.title,text:""}));
 return {...d,sections:[...d.sections,...additions]};
}
export function sectionPrompt(kind:Kind,title:string){return expandedTopics[kind].find(t=>t.title===title)?.prompt||"";}
