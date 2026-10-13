# Kontrollü okuma üretimi

Üç somut kurgu kaynak bağlantılarından soru, cevap ve puanlama oluşturur. Bu kurgularda model çağrılmaz. Doğrulanamayan içerik başka bir beceriye dönüştürülmez; gerekçeli ret döner. Öğretmen son incelemesi korunur.

| Çıktı / alt bileşen | Kurgu | Doğrulanan kaynak bağlantısı |
| --- | --- | --- |
| T.O.5.6/b | Açık tanımdan kavram | Açık tanımlama ifadesi ve kavram aynı kaynak cümlesindedir. |
| T.O.5.6/b | Açık talep veya uyarı | Uyarı/Duyuru/Talep etiketi ve doğrudan istenen davranış birlikte bulunur. |
| T.O.5.14/b | Gelişmelerin zaman ilişkisi | Ayrı yıllara bağlanan gerçekleşmiş gelişmeler sıralanır. |

Sıralama kurgusu katalogdaki zaman ilişkisi hedefidir. T.O.5.6/b'deki “Yönergedeki açık işlem” tüm basamakları sıralama görevine dönüştürülmez.

## Kullanım

1. Çıktıyı açıp yeni soru oluşturun; yukarıdaki kurgulardan birini seçin.
2. Kaynak metin alanındaki “Kontrol metinlerini havuza ekle” düğmesiyle ilgili altı özgün örneği isteğe bağlı ekleyebilirsiniz. Mevcut metinler değiştirilmez.
3. Listeden kaynak metni seçin. Her grupta üç uygun ve üç uygun olmayan örnek vardır.
4. Soruyu hazırlayın. Uygun metinde soru/cevap/ölçüt oluşur; uygun olmayan örnekte somut ret gerekçesi gösterilir.
5. İçeriği kontrol edip öğretmen onayıyla soru havuzuna kaydedin. Örnek metin eklemek soru onaylamak değildir.

## Gerçek sınırlar

- Tanımlar “denir”, “terimi, … anlamına gelir”, “… olarak tanımlanır” bağlantılarıyla çözülür. Kavram başında tırnak olan kalıplara ek olarak son iki kalıbın tırnaksız biçimi desteklenir. Her gerçek tanım yapısı henüz desteklenmez.
- Açık talepte etiket ve doğrudan rica/emir/yasak belirtisi aranır. Etiketsiz gerçek talep de ihtiyatlı biçimde reddedilebilir. Hikâyeden ders çıkarılmaz.
- Zaman ilişkisi 2–4 gelişme için cümle başında “2018 yılında … kuruldu” gibi açık yıl ve desteklenen tamamlanmış eylem kalıplarıyla çalışır. Aynı yıldaki belirsiz sıra, plan/varsayım, tekrarlanan olay ve yalnız bir kısmı çözülebilen yıl bağlantıları reddedilir. Tarihler seçeneklerden çıkarılır; öğrenciden gelişmeleri sıralaması istenir.
- Çoklu ve bulmaca varyasyonları gerekli sayıda kaynak ögesi yoksa reddedilir. Zaman ilişkisi şu an yalnız temel sıralama varyasyonunu sunar.
- Diğer kurgular model taslağı olarak kalır; bu çalışma onların güvenilirliğini doğrulamaz.

Kaynak cümlesinin bulunması, metnin gerçek dünya açısından doğru olduğunu kanıtlamaz. Çözümleyici dışında kalan doğru metinler için ret, “mevcut kod bunu doğrulayamıyor” anlamındadır. Pedagojik doğruluk ve dil öğretmen incelemesine bağlıdır.

## Kontroller

18 referans metin vardır: her kurgu için üç uygun ve üç uygun olmayan. `node scripts/check-controlled-reading.cjs` üretim hattı üzerinden 29 kontrol yapar: kabul/ret, doğru cevap ve kaynak dayanağı, modelin çağrılmaması, tarihler metinde farklı sıralarla verilse de kronolojik cevap, eksik tarih cümlesinde durma ve çoklu talep davranışı. `node scripts/check-explicit-definition-pilot.cjs` önceki 12 tanım/varyasyon kontrolünü korur.

Bu kontroller geçti; TypeScript kontrolü geçti. Gerçek hesap ve tarayıcı testi bu çalışma sırasında yapılmadı. Otomatik olarak metin veya soru havuzuna kayıt yazılmadı; örnekler ancak kullanıcı ekleme düğmesine basarsa kaydedilir.
