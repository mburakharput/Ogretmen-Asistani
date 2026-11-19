# 5. aşama — 5–8. sınıf soru kökü kalite doğrulaması (1.0.10 geliştirme adayı)

Bu aşamada **otomatik regresyon senaryoları** oluşturuldu. Testler gerçek Qwen3 çıktısı değil, öğretmen tarafından tasarlanmış **temsili kaynak metinleri, soru kökleri ve beklenen cevapları** kullanır. Başarı sonucu, modelin doğal Türkçe ürettiğini veya soruların kazanıma uyduğunu **kanıtlamaz**.

## Otomatik test kapsamı

`node --experimental-strip-types --test app/dinleme-sinavi/question-quality-grade5to8.test.cjs`

Her sınıf (5, 6, 7, 8) için şu senaryolar kontrol edilir:

1. Biçimsel olarak geçerli öneri, öğretmen onayı olmadan uygulanamaz.
2. Beklenen cevabı soru kökünde açıkça veren öneri reddedilir.
3. Soru niyetini (nasıl/neden/nerede gibi) değiştiren öneri reddedilir.
4. Sayı değiştirme ve kaynakta olmayan dayanak reddedilir.
5. Öğretmen düzenlemesiyle eski hâle gelen öneri uygulanamaz.

Ek testler soru uzunluk uyarılarının sınıf düzeyine göre farklılaşmasını, ağır anlatım uyarısını ve otomatik denetimin anlamsal eşdeğerlik garantisi vermediğini sınar.

**Öneri amaçlı sezgisel uzunluk eşikleri:** 5. sınıf 22, 6. sınıf 25, 7. sınıf 28, 8. sınıf 31 sözcük. Bu rakamlar MEB standardı, bir dil bilimsel norm veya katı soru yazım kuralı değildir. Uzunluk tek başına kaliteyi belirlemez.

## Gerçek model kabul çalışması — henüz gerçekleştirilmedi

Windows Electron sürümünde Ollama `qwen3:4b` kurulu ve hazırken, her sınıf için en az beş farklı metin ve beş soru köküyle deneme yapılmalı. Kişisel öğrenci verisi kullanılmamalı. Her sorunun modeli, yanıt süresi ve üretim sonucu kaydedilmeli; model ile değerlendirme ayrı tutulmalı.

Her öneriyi iki öğretmen bağımsız olarak aşağıdaki ölçütlerde **0 / 1 / 2** ile değerlendirsin (0: uygun değil, 1: kısmen, 2: uygun):

| Ölçüt | Neye bakılır? |
|---|---|
| Doğal Türkçe | Türkçenin doğal sözdizimi; yapay ve dolambaçlı ifadeler yok mu? |
| Yaş düzeyine uygunluk | Hedef sınıfın bildiği kelimeler ve anlaşılır cümleler var mı? |
| Sadelik | Gereksiz sözler atılırken gerekli bilgiler korunmuş mu? |
| Anlam/ölçülen beceri | Soru hâlâ aynı bilgiyi ve beceriyi mi ölçüyor? |
| Cevap doğruluğu | Beklenen yanıt değişmiyor ve soru cevabı ele vermiyor mu? |
| Kaynak bağlılığı | Kaynak metinde kanıt var mı; uydurma bilgi eklenmiş mi? |

**Yüksek risk:** Son üç ölçütten herhangi birinde 0 puan varsa öneri reddedilmeli, otomatik uygulanmamalı. Öğretmenler uyuşmazsa ayrı karar kaydı tutulmalı. Toplam puan yalnızca gözlem amaçlıdır; kalite garantisi değildir.

## Test edilen örnek bağlamlar

- 5. sınıf: Ziya Paşa'nın ağaçlandırma çalışmaları
- 6. sınıf: Kütüphanede kitapların düzenlenmesi
- 7. sınıf: Mimar Sinan ve köprü yapısı
- 8. sınıf: Geri dönüşüm çalışmaları

Bunlar gerçek sınavda kullanılan metinler değil, sınır kontrollerinin davranışını değerlendirmek için yazılan kısa test örnekleridir.

## Sınırlamalar ve yayın önkoşulu

- Otomatik kural kontrolleri semantik eşdeğerliği garanti etmez.
- Qwen3 yanıtları donanım, model sürümü ve girdiye bağlı değişebilir.
- Bu aşamada Windows kurulumu, gerçek Qwen3 modeli ile uçtan uca deneme, tam `next build`, yükseltme ve Inno Setup doğrulanmadı.
- Resmî Release öncesi PackagePilotage'ın **Next.js → Electron Builder → ortak Inno Setup** yolunda kurulu 1.0.x üzerine yükseltme ve veri koruma testleri gerekir.
- `desktop/setup.iss` içerisindeki Inno `AppId` ile kurulu 1.0.2/1.0.3 değerleri ayrıca karşılaştırılmalıdır; bu aşamada kurulu uygulamaya veya veri tabanlarına yazılmamıştır.
