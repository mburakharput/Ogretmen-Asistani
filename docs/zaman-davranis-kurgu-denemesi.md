# Zaman–davranış kurgusu: dar düzeltme ve gerçek deneme

Hedef yalnız `reviewed-reading:T.O.5.13:b:4`. 245 kurgu kaydı topluca değiştirilmedi.

## Değişiklik

Planlama, üretim ve inceleme talimatına uygun/uygun olmayan karşıt örnekler eklendi. Zamanın davranışı etkilemesi ile yalnız olay sırası ayrıldı. Plan, zaman koşulu, davranış ve ikisini bağlayan neden için üç ayrı gerçek metin alıntısı istiyor. Kaynakta bulunmayan alıntı üretimi durdurur. Bu kontrol, alıntının metinde olduğunu doğrular; ilişkinin anlamsal olarak doğru olduğunu tek başına kanıtlamaz.

## Gerçek deneme

Üretici Qwen3:4b; inceleyici Gemma3:4b. Sıcaklık 0, düşünme kapalı, uygulamadaki bağlam uzunluğu politikası, denemeye özgü `keep_alive:0`. Karşıt öğretim örnekleriyle veya birim testiyle aynı olmayan metinler kullanıldı. Beklenen kararlar modele gönderilmedi. Ham kayıt: `time-behavior-pilot.json`.

| Metin | Beklenen | Sonuç ve asistan incelemesi |
|---|---|---|
| Karınca ile Güvercin | Ret | Model yine zaman ilişkisi var dedi; zaman alıntısına kaynakta olmayan “av. avcısı” ekledi. Kod durdurdu. Bu, doğru anlamsal ret değildir. |
| Defter | Ret | Yalnız olay sırasını zaman etkisinden ayırıp doğru ret verdi; soru üretmedi. |
| Sabah Alışverişi | Kabul | Uygunluk kabul edildi, fakat “ekmek kabı kalmıyordu” gibi kaynakta olmayan neden alıntısı üretildi. Kod durdurdu; soru yok. |
| Çiçekleri Görmek | Kabul | Soru yerine zaman–davranış talimatının paragrafını kopyaladı. Cevap ve ölçüt de öğretmen kullanımına uygun değil. Gemma bütün kontrolleri olumlu işaretleyerek hatayı kaçırdı. |

Bu turda kullanıma hazır soru yok. Bir doğru ret var; iki kayıt alıntı doğrulamasında durdu; bir hatalı taslak ikinci model tarafından kabul edildi. Teknik durdurmalar, modelin doğru uygunluk kararı verdiği anlamına gelmez. Bu tek tur modelin genel yeteneğinin ölçümü değildir.

## Uygulamadaki karar

Bu kurgunun normal otomatik üretimi kapatıldı; model çağrısı yapılmadan açıklayıcı ret döndürülür. Öğretmen elle soru hazırlayabilir veya başka uygun kurguyu seçebilir. Dar yerel değerlendirme betiği açıkça deneysel çağrı yaparak kapalı kurguyu yeniden sınayabilir. Bu geçiş API istek gövdesine açılmadı; uygulamanın normal yolu kullanmaz.

## Elle hazırlanmış karşılık

Model taslağı değildir; öğretmen incelemesi bekler.

**Soru:** Selim bahçeye neden sabah gitmiştir?

**Beklenen cevap:** Çiçekler güneş doğunca açıldığı ve onları açık görmek istediği için sabah gitmiştir.

**Ölçüt:** Çiçeklerin açılma zamanını, Selim’in onları açık görme isteği ve sabah gitme seçimiyle ilişkilendirme. Yalnız “sabah” veya “çiçek görmek için” cevabı zaman bağlantısını tam karşılamaz.

**Dayanak:** “Bahçedeki çiçekler yalnız güneş doğunca açılıyordu. Selim çiçekleri açık görmek istediği için bahçeye sabah gitti.”

## Kontroller

13 üretim akışı testi ve TypeScript kontrolü geçti. Yeni testler, uydurma zaman alıntısının reddini, desteklenen ilişkinin deneysel akıştan geçmesini ve normal kapalı akışta sıfır model çağrısını doğrular. Bu birim testleri gerçek modelin doğru soru ürettiği anlamına gelmez; gerçek deneme yukarıda ayrıca değerlendirilmiştir.

Tekrar deneme: `node scripts/run-time-behavior-pilot.cjs`. Betik mevcut deneme JSON dosyasını günceller; önceki turu saklamak istenirse dosya ayrıca korunmalıdır. Öğretmen onayı verilmedi, aktif soru havuzuna ekleme ve GitHub gönderimi yapılmadı.
