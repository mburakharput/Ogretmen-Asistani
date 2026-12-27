export type QuickIndexItem = {
  title: string;
  description: string;
  href: string;
  icon: string;
  category: "Dilekçe" | "Tutanak" | "Plan" | "Sınav" | "Tören" | "Ölçek" | "Sınıf" | "Genel";
  keywords: string;
};

export const quickIndex: QuickIndexItem[] = [
  // Dilekçe & Tutanak
  { title: "Öğretmen Dilekçeleri (48 hazır taslak)", description: "Mazeret, izin, nöbet, görev, ek ders ve diğer tüm hazır dilekçeler.", href: "/evraklar/araclar/dilekce", icon: "mail", category: "Dilekçe", keywords: "dilekçe izin mazeret rapor yıllık aylıksız refakat doğum süt evlilik vefat nöbet görev ekders bordro" },
  { title: "Hazır Tutanaklar (15 hazır taslak)", description: "Davranış, ders düzeni, cihaz, hasar, kopya, veli görüşmesi ve arıza tutanakları.", href: "/evraklar/araclar/tutanak", icon: "pen", category: "Tutanak", keywords: "tutanak tespit teslim olay davranış cihaz kopya hasar arıza kayıp veli bildirim" },
  { title: "Öğrenci Tutanak & Dilekçe Formları", description: "Öğrenci seçerek dilekçe, tutanak, yardım ve takip formu hazırla.", href: "/evraklar/tutanak-dilekce", icon: "documents", category: "Tutanak", keywords: "öğrenci dilekçe tutanak yardım takip form" },
  { title: "Zümre ve ŞÖK Toplantıları", description: "Toplantı türü, katılımcılar ve hazır gündem maddeleri.", href: "/evraklar/toplantilar", icon: "list", category: "Tutanak", keywords: "zümre şök toplantı gündem karar kurul" },
  { title: "Teslim Dosyası", description: "Dönem sonu ve sene sonu istenen belgeleri birleştir.", href: "/evraklar/teslim", icon: "folder", category: "Genel", keywords: "teslim dönem sonu sene sonu dosya" },
  { title: "Kayıtlı Evraklar", description: "Bu bilgisayara kaydettiğin tüm taslak evraklar.", href: "/evraklar/arsiv", icon: "bookmark", category: "Genel", keywords: "kayıtlı evrak arşiv taslak" },
  { title: "Belge Dosyalarım", description: "Yüklediğin PDF, Word ve görsel evrak dosyaları.", href: "/evraklar/dosya-arsivi", icon: "folder", category: "Genel", keywords: "dosya arşiv pdf word yükle" },

  // Planlama & Maarif
  { title: "Tüm yıl öğrenme çıktıları", description: "Hafta, tema, çıktı ve süreç bileşenleri.", href: "/planlama/tum-yil", icon: "outcomes", category: "Plan", keywords: "tüm yıl öğrenme çıktısı tema maarif kazanım" },
  { title: "Yıllık Planlar", description: "Öğretim yılına göre Türkçe dersi yıllık planları.", href: "/planlama/yillik", icon: "plan", category: "Plan", keywords: "yıllık plan türkçe" },
  { title: "Haftalık Planlar", description: "Haftanın dersleri, çıktıları ve etkinlikleri.", href: "/planlama/haftalik", icon: "calendar", category: "Plan", keywords: "haftalık plan ders" },
  { title: "Günlük Ders Planı", description: "Yıllık plandan çıktı alıp günlük plan oluştur.", href: "/planlama/gunluk", icon: "list", category: "Plan", keywords: "günlük plan ders işleniş" },
  { title: "5. Sınıf Türkçe Tema Paketleri (87 dosya)", description: "Oyun Dünyası, Atatürk'ü Tanımak ve Duygularımı Tanıyorum hazır paketleri.", href: "/maarif/tema-dosyalari", icon: "folder", category: "Plan", keywords: "tema oyun dünyası atatürk duygularımı tanıyorum maarif çalışma kâğıdı öğretmen formu yansıtma" },
  { title: "Tek Tıkla Denetim / Öğretmen / Rehberlik Dosyası", description: "41 ayrı belge ve arşiv dosyasıyla tek tıkla tam paket ZIP veya Word çıktısı.", href: "/maarif/denetim-dosyasi", icon: "documents", category: "Plan", keywords: "müfettiş denetim öğretmen rehberlik dosyası tek tık zip kapak içindekiler maarif" },
  { title: "Aylık Maarif Raporu", description: "Sınıf ve ay seçerek aylık Maarif raporu hazırla.", href: "/maarif/rapor-hazirla", icon: "maarif", category: "Plan", keywords: "maarif aylık rapor" },
  { title: "BEP Planı", description: "Bireyselleştirilmiş eğitim planı oluştur.", href: "/evraklar/araclar/bep", icon: "guidance", category: "Plan", keywords: "bep özel eğitim plan" },
  { title: "Egzersiz / Ders Dışı Çalışma Planı", description: "Tarih ve katılımcı listeli çalışma planı.", href: "/evraklar/araclar/egzersiz", icon: "clock", category: "Plan", keywords: "egzersiz ders dışı plan" },

  // Sınav & Ölçek
  { title: "Sınav Hazırlama (1 → 4 Sıralı Akış)", description: "İşlenen çıktılar → MEB senaryoları → Kapsam → Sınav.", href: "/sinavlar/islenen-ciktilar", icon: "exam", category: "Sınav", keywords: "sınav yazılı oluştur hazırla senaryo meb" },
  { title: "Dinleme Sınavı", description: "Metin, soru ve yerel seslendirme desteğiyle dinleme sınavı.", href: "/dinleme-sinavi", icon: "guidance", category: "Sınav", keywords: "dinleme sınav ses vox ollama qwen" },
  { title: "Soru Havuzu", description: "Kayıtlı sorularını ara, düzenle ve seç.", href: "/sinavlar/pool", icon: "list", category: "Sınav", keywords: "soru havuzu ekle düzenle" },
  { title: "Metin Havuzu", description: "Kayıtlı okuma metinlerini yönet ve soru üret.", href: "/sinavlar/texts", icon: "book", category: "Sınav", keywords: "metin havuzu okuma" },
  { title: "Hazırlanan Sınavlar", description: "Kayıtlı sınav kâğıtlarını aç, indir ve kopyala.", href: "/sinavlar/exams", icon: "bookmark", category: "Sınav", keywords: "hazırlanan sınavlar geçmiş çıktı" },
  { title: "Notlar ve Başarı Analizi", description: "Öğrenci puanlarını gir ve analiz raporu al.", href: "/sinavlar/grades", icon: "chart", category: "Sınav", keywords: "not puan analiz başarı" },
  { title: "Ders İçi Katılım Ölçeği", description: "Ölçüt bazlı katılım puanlama ölçeği.", href: "/evraklar/araclar/katilim", icon: "list", category: "Ölçek", keywords: "ölçek katılım puan" },
  { title: "Türkçe Performans Rubriği", description: "Okuma, dinleme, konuşma ve yazma rubriği.", href: "/evraklar/araclar/performans", icon: "chart", category: "Ölçek", keywords: "ölçek performans rubrik" },
  { title: "Proje Değerlendirme Rubriği", description: "Araştırma, süreç ve ürün değerlendirme ölçeği.", href: "/evraklar/araclar/proje", icon: "exam", category: "Ölçek", keywords: "ölçek proje rubrik" },

  // Tören & Etkinlik
  { title: "Kutlama ve Anma Programları (70 hazır)", description: "Sunucu metni, konuşma ve şiir önerili hazır törenler.", href: "/torenler/kutlama-ve-torenler", icon: "flag", category: "Tören", keywords: "tören kutlama anma program şiir konuşma sunucu" },
  { title: "Belirli Gün ve Hafta Panoları (70 hazır)", description: "Pano kartları, slogan ve öğrenci etkinlikleri.", href: "/torenler/panolar", icon: "board", category: "Tören", keywords: "pano belirli gün hafta slogan kart" },
  { title: "Belirli Gün ve Haftalar Çizelgesi", description: "MEB EK-8 çizelgesinde aya veya ada göre ara.", href: "/torenler/belirli-gun-ve-haftalar", icon: "calendar", category: "Tören", keywords: "belirli gün hafta çizelge ek-8" },
  { title: "Sosyal Kulüp Dosyaları (52 kulüp)", description: "Kulüp plan, faaliyet ve toplantı evrakları.", href: "/evraklar/kulup-dosyalari", icon: "star", category: "Tören", keywords: "kulüp sosyal faaliyet rapor" },
  { title: "Gezi Planı ve Veli İzin Dosyası", description: "Gezi planı, liste ve öğrenci izin formları.", href: "/evraklar/araclar/gezi", icon: "map", category: "Tören", keywords: "gezi plan veli izin" },

  // Sınıf & Rehberlik
  { title: "Sınıflarım ve Öğrenciler", description: "Sınıf öğrenci listeleri, kitaplık ve sınavlar.", href: "/siniflarim", icon: "classes", category: "Sınıf", keywords: "sınıf öğrenci liste ekle aktar" },
  { title: "Asistanım", description: "Bugünkü dersler, program, nöbet, görevler ve hatırlatıcılar.", href: "/asistanim", icon: "calendar", category: "Genel", keywords: "asistanım ders programı nöbet görev hatırlatıcı" },
  { title: "Çalışma Takvimi", description: "Yıllık MEB çalışma takvimi, sınav ve önemli günler.", href: "/takvim", icon: "calendar", category: "Genel", keywords: "takvim meb tatil ara tatil sınav" },
  { title: "e-Okul Merkezi", description: "Not girişi, katılım ölçeği, karne görüşleri ve gelişim düzeyleri.", href: "/e-okul", icon: "transfer", category: "Genel", keywords: "e-okul not katılım karne görüş gelişim düzeyi" },
  { title: "Hızlı Ders Notu Girişi", description: "Yazılı, dinleme ve konuşma puanlarını hazırla.", href: "/e-okul/not-girisi", icon: "exam", category: "Sınav", keywords: "not girişi dinleme konuşma yazılı" },
  { title: "Ders Etkinliklerine Katılım", description: "Ölçekle değerlendir, üç katılım puanını hazırla.", href: "/e-okul/ders-ici-etkinlik", icon: "list", category: "Ölçek", keywords: "etkinlik katılım ölçek puan e-okul" },
  { title: "Karne Öğretmen Görüşleri", description: "Puan ve gözleme göre dönemlik karne görüşü önerileri.", href: "/e-okul/karne-gorusleri", icon: "documents", category: "Genel", keywords: "karne görüş öğretmen yorum" },
  { title: "Gelişim Düzeyleri Girişi", description: "Tema ve çıktı analizinden gelişim düzeyi önerileri.", href: "/e-okul/gelisim-duzeyleri", icon: "chart", category: "Ölçek", keywords: "gelişim düzeyi tema çıktı maarif" },
  { title: "Oturma Planı", description: "Hazır 5'li/6'lı ve silüetli oturma planı taslakları.", href: "/rehberlik/sinif-yonetimi/oturma-plani", icon: "classes", category: "Sınıf", keywords: "oturma planı sıra düzen" },
  { title: "Nöbet Çizelgesi", description: "Boş ve ikili Excel nöbet çizelgesi taslakları.", href: "/rehberlik/sinif-yonetimi/nobet-cizelgesi", icon: "clock", category: "Sınıf", keywords: "nöbet çizelge excel" },
  { title: "Veli Bilgileri ve Çizelgesi", description: "Hazır veli iletişim ve toplantı listeleri.", href: "/rehberlik/sinif-yonetimi/veli-bilgileri", icon: "users", category: "Sınıf", keywords: "veli bilgi liste iletişim toplantı" },
  { title: "Ödev Kontrol Çizelgesi", description: "Hazır Excel ödev takip listesi.", href: "/rehberlik/sinif-yonetimi/odev-kontrol", icon: "list", category: "Sınıf", keywords: "ödev kontrol çizelge" },
  { title: "Ayarlar ve Yerel Yedekleme", description: "Okul/öğretmen bilgileri ve tam yedek alma.", href: "/ayarlar", icon: "settings", category: "Genel", keywords: "ayar yedek okul öğretmen amblem güncelleme" },
];

export const filterCategories: Array<QuickIndexItem["category"]> = [
  "Dilekçe",
  "Tutanak",
  "Plan",
  "Sınav",
  "Tören",
  "Ölçek",
];
