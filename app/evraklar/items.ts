import type { MenuHubItem } from "../components/BelgeMenusu";

export const evrakItems: MenuHubItem[] = [
  { group: "Yeni Evrak Oluştur", title: "Öğretmen Dilekçeleri", description: "Hazır tür seçerek ayrıntılı dilekçe hazırla.", href: "/evraklar/araclar/dilekce", icon: "mail" },
  { group: "Yeni Evrak Oluştur", title: "Tespit ve Teslim Tutanakları", description: "Olay, tespit, ekler ve imzaları düzenle.", href: "/evraklar/araclar/tutanak", icon: "pen" },
  { group: "Yeni Evrak Oluştur", title: "Öğrenci Formları", description: "Öğrenci seçerek dilekçe, tutanak ve takip formu.", href: "/evraklar/tutanak-dilekce", icon: "documents" },
  { group: "Yeni Evrak Oluştur", title: "Zümre ve ŞÖK Toplantıları", description: "Toplantı türünü ve katılımcıları seç.", href: "/evraklar/toplantilar", icon: "list" },
  { group: "Yeni Evrak Oluştur", title: "Tüm Evrak Araçları", description: "Gezi, ölçek ve diğer hazır taslakların tam listesi.", href: "/evraklar/araclar", icon: "toolbox" },
  { group: "Dönem ve Kulüp", title: "Müfettiş Denetim & Öğretmen Dosyası Paketi", description: "Maarif denetim, öğretmen ve rehberlik dosyalarını tek tıkla Word/ZIP olarak oluştur.", href: "/maarif/denetim-dosyasi", icon: "shield" },
  { group: "Dönem ve Kulüp", title: "Teslim Dosyası", description: "Dönem sonu ve sene sonu istenen belgeleri birleştir.", href: "/evraklar/teslim", icon: "folder" },
  { group: "Dönem ve Kulüp", title: "Öğretmen Dosyası Kontrolü", description: "Eksik belgeleri ve dosya durumlarını takip et.", href: "/evraklar/araclar/ogretmen-dosyasi", icon: "shield" },
  { group: "Dönem ve Kulüp", title: "Kulüp Dosyaları", description: "Sosyal kulüp plan, faaliyet ve toplantı evrakları.", href: "/evraklar/kulup-dosyalari", icon: "star" },
  { group: "Kayıtlı ve Yüklenenler", title: "Kayıtlı Evraklar", description: "Daha önce bu bilgisayara kaydettiğin taslaklar.", href: "/evraklar/arsiv", icon: "bookmark" },
  { group: "Kayıtlı ve Yüklenenler", title: "Belge Dosyalarım", description: "Yüklediğin PDF, Word ve görsel dosyaları aç.", href: "/evraklar/dosya-arsivi", icon: "folder" },
];
