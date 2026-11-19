# 1.0.9 – 4. aşama: öğretmen onay ekranı

## Değişiklikler
- Soru kökünde mevcut metin ve Qwen3 önerisi yan yana görüntülenir.
- Öğretmen öneriyi düzenleyebilir, model önerisine geri dönebilir, yoksayabilir veya onaylayıp uygulayabilir.
- Düzenlenen öneri; kaynak dayanağı, cevap ifşası, soru niyeti, sayı ve olumsuzluk gibi mevcut kural kontrollerinden yeniden geçer.
- Her düzenlemede öğretmen onayı sıfırlanır. Metin, cevap, kaynak, sınıf veya soru kökü değişirse eski öneri temizlenir; bekleyen yanıtlar geçersiz kılınır.
- Anlamsal eşdeğerlik otomatik kanıtlanmaz. Öğretmenin gerekçeyi, kaynak cümleyi ve cevabı karşılaştırması zorunludur.
- Öğretmenin taslakları, canlı veriler veya uygulama kurulumu değişmez.

## Derleme / yayın
- Paket Kaynak ZIP'tir; Windows Setup EXE'si veya Release değildir.
- PackagePilotage'da Next.js + Electron Builder + ortak Inno Setup hattını kullanın; mevcut 1.0.2+ kurulum kimliğini doğrulayın.
- Tam TypeScript/ESLint, gerçek Windows kurulumu, Qwen3 denemesi ve verileri koruyarak yükseltme testi yapılmadan yayımlamayın.
- GitHub PR #16'ya yerel arşivdeki yeni değişiklikler otomatik aktarılmadı.
