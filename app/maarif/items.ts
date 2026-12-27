import type { MenuHubItem } from "../components/BelgeMenusu";

export const maarifItems: MenuHubItem[] = [
  { group: "Denetim ve Dosya Paketi", title: "Müfettiş Denetim, Öğretmen & Rehberlik Dosyası", description: "Ortak bilgilerden tek tıkla 3 kapsamlı dosyayı Word (.docx) / ZIP paketi olarak indir.", href: "/maarif/denetim-dosyasi", icon: "shield" },
  { group: "Tema çalışma paketleri", title: "5. Sınıf Türkçe tema paketleri (1–3. Tema)", description: "Oyun Dünyası, Atatürk'ü Tanımak ve Duygularımı Tanıyorum — 87 hazır Word/Excel dosyası.", href: "/maarif/tema-dosyalari", icon: "folder" },
  { group: "Öğretim programı", title: "2026 öğrenme çıktıları ve alt bileşenler", description: "5. sınıf Türkçe programındaki bütün alanları incele; çıktı ve süreç bileşenlerinde ara.", href: "/maarif/ogrenme-ciktilari", icon: "maarif" },
  { group: "Aylık rapor", title: "Aylık Maarif raporu hazırla", description: "Sınıf ve ayı seç; plan, çıktı ve kayıtlardan taslak oluşsun, düzenle, kaydet, indir.", href: "/maarif/rapor-hazirla", icon: "maarif" },
  { group: "Aylık rapor", title: "Kayıtlı Maarif raporları", description: "Bu bilgisayarda kayıtlı raporları aç ve düzenle.", href: "/maarif/kayitli-raporlar", icon: "bookmark" },
  { group: "Yıl sonu ve etkinlik", title: "Maarif yıl sonu değerlendirme raporu", description: "Öğretim çalışmalarını, öğrenme kanıtlarını ve gelecek yıl önerilerini kaydet.", href: "/evraklar/araclar/yil-sonu", icon: "chart" },
  { group: "Yıl sonu ve etkinlik", title: "Sosyal etkinlik ve toplum hizmeti planı", description: "Maarif kapsamındaki sosyal etkinlik çalışmalarını planla.", href: "/evraklar/araclar/sosyal-etkinlik", icon: "users" },
];
