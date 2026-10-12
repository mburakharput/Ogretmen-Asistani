const monthlyFocus: Record<number, [string, string, string]> = {
 1: ["dönem boyunca verilen görevlerin sorumluluğunu üstlenme ve kendi çalışmasını değerlendirme", "dönem sonundaki çalışma örnekleri üzerinden okuma ve anlatım alışkanlıklarını birlikte ele alma", "önceki çalışmalarda tekrar eden hataları ayırt etme ve ikinci dönem için öncelik belirleme"],
 2: ["yeniden çalışma düzeni kurma, arkadaşlarını destekleme ve ortak hedeflere katılma", "ikinci dönemin okuma düzeni ve evde sürdürülebilecek kısa çalışmalar konusunda ortak bir yaklaşım geliştirme", "ara sonrasında dikkat, çalışma sürekliliği ve önceki öğrenmeleri hatırlama"],
 3: ["farklı görüşlere saygı gösterme, dayanışma ve düşüncesini gerekçelendirme", "metinler üzerine evde yapılabilecek kısa konuşmalarla öğrencinin düşüncelerini ifade etmesini destekleme", "metindeki bilgiyle kişisel görüşü ayırma ve cevaplarını metinden örneklerle açıklama"],
 4: ["katılım hakkına saygı, birlikte karar verme ve çevresine karşı sorumluluk", "öğrencinin yazı ve sunum hazırlıklarını kendi emeğiyle sürdürmesine yardımcı olacak destekleri paylaşma", "sunum hazırlığında bilgiyi seçme, düşünceleri sıraya koyma ve süreyi dengeli kullanma"],
 5: ["sabır, öz güven ve başladığı çalışmayı tamamlamak için çaba gösterme", "yıl sonuna yaklaşırken çalışma yükünü dengeleme ve düzenli okumayı sürdürme", "uzun metinlerde anlam bütünlüğünü izleme ve birden fazla beceriyi aynı çalışmada kullanma"],
 6: ["yıl boyunca gösterilen emeği değerlendirme, teşekkür etme ve kazanılan alışkanlıkları sürdürme", "yaz döneminde öğrencinin ilgisine uygun kitaplar ve sürdürülebilir bir okuma düzeni üzerinde durma", "yıl içindeki çalışmalar arasında bağlantı kurma ve bağımsız çalışma alışkanlığını sürdürme"],
 7: ["günlük yaşamda duyarlılık, paylaşma ve kişisel sorumluluğu sürdürme", "tatil döneminde isteğe bağlı okumaları ve aile içindeki metin paylaşımını destekleme", "okuma sürekliliğini koruma ve okunanları kısa anlatımlarla ifade etme"],
 8: ["yeni döneme hazırlıkta öz düzenleme ve gerçekçi hedefler belirleme", "yeni dönem öncesinde öğrencinin okuma ilgilerini ve destek ihtiyaçlarını birlikte değerlendirme", "uzun aradan sonra çalışma düzenine dönüş ve önceki becerileri hatırlama"],
 9: ["sınıf içinde güven, saygılı iletişim ve ortak çalışma kurallarına uyum", "öğrencinin okuma alışkanlıklarını tanıma ve okul ile ev arasında sürdürülebilir bir çalışma düzeni kurma", "başlangıç düzeylerini tanıma, yönergeleri izleme ve derse katılım alışkanlığı geliştirme"],
 10: ["birlikte çalışma, görev paylaşımı ve başkasının düşüncesini dikkatle dinleme", "evdeki okuma sürekliliğini destekleme ve zümrede tema çalışmalarının yürütülüşünü birlikte ele alma", "metindeki temel düşünceyi belirleme, yeni kelimeleri bağlamdan anlama ve söz sırasını gözetme"],
 11: ["empati kurma, farklı yaşantıları anlama ve görüşlerini saygılı biçimde paylaşma", "öğrencinin okuma ve anlatım örnekleri üzerinden ihtiyaç duyduğu desteği belirleme", "çıkarım yapma, düşüncesini örneklerle destekleme ve anlatımda konu bütünlüğünü koruma"],
 12: ["ortak ürüne katkı sunma, emeğe saygı ve kendi görevini zamanında tamamlama", "dönemin çalışma örneklerini zümrede karşılaştırma ve evde yapılabilecek kısa tekrarları paylaşma", "biriken öğrenmeleri ilişkilendirme, yazıyı gözden geçirme ve çalışmayı zamanında tamamlama"],
};

export function monthlyContext(month:number, monthName:string, themes:string, skills:string[]) {
 const [values, family, challenges]=monthlyFocus[month]??monthlyFocus[9];
 const scope=themes?`“${themes}” temaları`:`Türkçe dersindeki çalışmalar`;
 const skillText=skills.length?` ${skills.join(", ")} çalışmalarındaki ihtiyaçlar kısa çalışma örnekleri üzerinden ele alındı.`:"";
 return {
  values:`${monthName} ayında ${scope} ile ilişkilendirilebilecek sosyal ve duygusal gelişimde ${values} üzerinde duruldu. Metinlerdeki kişi ve olaylar üzerine konuşma, kısa canlandırmalar ve ortak görevler bu odakla ilişkilendirildi.`,
  family:`${monthName} ayı için veli ve zümre iş birliğinin odağını ${family} oluşturdu. ${scope} çerçevesinde seçilen okuma ve anlatım çalışmaları, öğrencinin okul dışındaki öğrenme alışkanlıklarıyla ilişkilendirildi.`,
  challenges:`${monthName} ayında ${scope} kapsamında ${challenges} üzerinde duruldu. Çalışma temposu, metinlerin uzunluğu ve öğrencilerin önceki öğrenmeleri destekleme çalışmalarında dikkate alındı.${skillText} Destek, kısa yönergeler ve aşamalı görevlerle öğrencinin ihtiyacına göre ele alındı.`,
 };
}
