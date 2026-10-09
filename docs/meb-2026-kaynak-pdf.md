# 2026 MEB Ortaokul Türkçe Öğretim Programı kaynak PDF'si

Depo bu PDF'yi içermez (`.gitignore`); yalnızca yerel bilgisayarda tutulur.

- **Kaynak:** https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- **Yerel yol:** `docs/meb-2026-turkce-programi.pdf` (depo kökünden)

## PDF ne zaman gerekir?

| İşlem | PDF gerekli mi? |
|---|---|
| Uygulamayı çalıştırma (`npm run dev`, `npm start`) | Hayır |
| `npm run build` | Hayır |
| Testler (kayıtlı JSON kataloğunu kullanır) | Hayır |
| `node scripts/extract-meb-2026-grade5-catalog.mjs --check` | **Evet** |
| `node scripts/extract-meb-2026-grade5-catalog.mjs` (kataloğu yeniden üretir) | **Evet** |

## `--check` ne zaman çalıştırılır?

Kaydedilmiş `app/sinavlar/meb-2026-grade5-official-catalog.json` dosyasını PDF ile karşılaştırır. Şu durumlarda çalıştırın:

- Resmî katalog JSON'una veya çıkarım betiğine dokunduktan sonra,
- MEB programın yeni sürümünü yayımladığında (PDF'yi değiştirdikten sonra),
- Katalogdaki bir kaydın PDF'ye uygunluğundan şüphelendiğinizde.

Başarılı sonuç: `Official catalog matches the 2026 PDF source.` Fark çıkarsa JSON'u elle düzeltmeyin; betiği `--check` olmadan çalıştırıp farkı gözden geçirin.
