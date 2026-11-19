# Dinleme sınavı: nöral ses ve yapay zekâ soru önerisi

Bu dosya proje yöneticisinin **sunucu yapılandırmasını** tamamlaması içindir. Anahtarları GitHub kaynaklarına, Windows/Electron istemcisine veya Vercel'in `NEXT_PUBLIC_*` değişkenlerine koymayın.

## Gereken sunucu ortam değişkenleri

| Ad | Amaç | Zorunluluk |
| --- | --- | --- |
| `OPENAI_API_KEY` | Dinleme metninden 4 kısa cevap ve 1 sözcük anlamı sorusu önerisi | Soru önerisi için |
| `OPENAI_LISTENING_MODEL` | İsteğe bağlı model seçimi; yoksa kod varsayılanını kullanır | İsteğe bağlı |
| `AZURE_SPEECH_KEY` | Azure Speech nöral MP3 üretimi | Nöral ses için |
| `AZURE_SPEECH_REGION` | Azure Speech kaynağının bölgesi (örn. sağlayıcı hesabındaki gerçek bölge) | Nöral ses için |

- Bu değerleri dağıtılan uygulamanın **sunucu ortam değişkenleri** olarak tanımlayın ve ilgili dağıtımı yeniden başlatın/yayımlayın. Değerleri sohbetlerde veya loglarda paylaşmayın.
- Kullanıcı giriş yaptıktan sonra `GET /api/dinleme-servis-durumu` yalnızca yapılandırma bayraklarını döndürür; anahtar veya bölge açıklamaz.
- Yapılandırma bayrağının `true` olması sağlayıcının gerçekten yanıt verebildiğini **kanıtlamaz**. Gerçek yetkili uçtan uca test ve kota kontrolü ayrıca gerekir.
- Nöral ses için öğretmenin **dinle/MP3 hazırla** eyleminde metin sunucu üzerinden Azure'a, yapay zekâ soru önerisinde metin sunucu üzerinden OpenAI'a gider. Öğrenci isimlerini veya kişisel verileri bu alanlara koymayın.
- Her iki servis giriş yapılmış kullanıcı gerektirir. Sınav kayıtları öneri sırasında otomatik güncellenmez.
- Uygulamanın yerel tarayıcı seslendirmesi isteğe bağlı çevrimiçi hizmetten bağımsız çalışır.

## Manuel kabul testi

1. Giriş yapın; hizmet durumunda beklenen bayrakları doğrulayın.
2. Kişisel veri içermeyen örnek Türkçe metin girin.
3. **Doğal sesi hazırla ve dinle** ile üretim yapın. Duraklama, ses perdesi, hız ve `Ziyâ = Ziya` gibi okunuş düzeltmelerini sınayın. Yazılı metnin değişmediğini doğrulayın.
4. Oluşturulan sesi dinleyin, ardından MP3 indirin. Ayar değişince eski önizlemenin yeni sesmiş gibi çalınmadığını doğrulayın.
5. **Yapay zekâ ile soru öner** düğmesinin 4 kısa cevaplı ve 4–5 sözcüklü tek anlam sorusu ürettiğini gözleyin; her cevabı metinle karşılaştırın.
6. Servis kapalıyken/anahtar eksikken anlayışlı hata mesajı ve güvenli çevrimdışı alternatif bulunduğunu doğrulayın.
7. Kaynak metin ve soru/cevap değişikliklerinin öğretmen onayı olmadan kaydedilmediğini doğrulayın.

## Yayın engelleri

Bu paket PR #13–#16 geliştirme zinciri ile seçilmiş yerel düzeltmeleri içerir. Birleştirilmiş kaynak için CI ve mevcut Windows 1.0.0 kurulumundan izole yükseltme testi bitmeden `master` veya Release'e taşınmamalıdır.
