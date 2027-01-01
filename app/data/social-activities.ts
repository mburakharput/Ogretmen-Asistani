// MEB Türkiye Yüzyılı Maarif Modeli (TYMM) Sosyal Etkinlikler Politika Belgesi & güncel 5 tema / 48 kulüp havuzu.
export const daysSource="https://www.meb.gov.tr/belirli-gun-ve-haftalar-cizelgesi/duyuru/11814.";
export const clubsSource="https://tegm.meb.gov.tr/";
export const sourceChecked="1 Ocak 2027";
export type ClubThemeId="bilim"|"doga-cevre-toplum"|"kultur-dunyamiz"|"sanat"|"spor";
export type OfficialClub={id:string;number:number;title:string;theme:ClubThemeId;mandatory:boolean};
export const clubThemes:{id:ClubThemeId;code:string;title:string}[]=[
  { id: "bilim", code: "B", title: "Bilim" },
  { id: "doga-cevre-toplum", code: "DÇT", title: "Doğa - Çevre - Toplum" },
  { id: "kultur-dunyamiz", code: "KD", title: "Kültür Dünyamız" },
  { id: "sanat", code: "S", title: "Sanat" },
  { id: "spor", code: "SP", title: "Spor" },
];
export const officialClubs:OfficialClub[]=[
  // --- Tüm Okullarda Kurulması Zorunlu 8 Kulüp ---
  { id: "beyazay-kulubu", number: 1, title: "Beyazay Kulübü", theme: "doga-cevre-toplum", mandatory: true },
  { id: "kizilay-kulubu", number: 2, title: "Kızılay Kulübü", theme: "doga-cevre-toplum", mandatory: true },
  { id: "saglikli-yasam-ve-fiziksel-aktivite-kulubu", number: 3, title: "Sağlıklı Yaşam ve Fiziksel Aktivite Kulübü", theme: "spor", mandatory: true },
  { id: "siberay-kulubu", number: 4, title: "Siberay Kulübü", theme: "bilim", mandatory: true },
  { id: "tabiat-ve-yasanabilir-cevre-kulubu", number: 5, title: "Tabiat ve Yaşanabilir Çevre Kulübü", theme: "doga-cevre-toplum", mandatory: true },
  { id: "tarih-ve-kulturel-miras-kulubu", number: 6, title: "Tarih ve Kültürel Miras Kulübü", theme: "kultur-dunyamiz", mandatory: true },
  { id: "yasam-becerileri-kulubu", number: 7, title: "Yaşam Becerileri Kulübü", theme: "doga-cevre-toplum", mandatory: true },
  { id: "yesilay-kulubu", number: 8, title: "Yeşilay Kulübü", theme: "doga-cevre-toplum", mandatory: true },

  // --- Doğa - Çevre - Toplum (DÇT) ---
  { id: "afet-farkindaligi-kulubu", number: 9, title: "Afet Farkındalığı Kulübü", theme: "doga-cevre-toplum", mandatory: false },
  { id: "iyilik-hareketi-kulubu", number: 10, title: "İyilik Hareketi Kulübü", theme: "doga-cevre-toplum", mandatory: false },
  { id: "sifir-atik-kulubu", number: 11, title: "Sıfır Atık Kulübü", theme: "doga-cevre-toplum", mandatory: false },
  { id: "diplomasi-ve-muzakere-kulubu", number: 12, title: "Diplomasi ve Müzakere Kulübü", theme: "doga-cevre-toplum", mandatory: false },
  { id: "hayvanlari-sevme-ve-koruma-kulubu", number: 13, title: "Hayvanları Sevme ve Koruma Kulübü", theme: "doga-cevre-toplum", mandatory: false },
  { id: "cocuk-haklari-kulubu", number: 14, title: "Çocuk Hakları Kulübü", theme: "doga-cevre-toplum", mandatory: false },
  { id: "trafik-guvenligi-ve-ilkyardim-kulubu", number: 15, title: "Trafik Güvenliği ve İlkyardım Kulübü", theme: "doga-cevre-toplum", mandatory: false },

  // --- Kültür Dünyamız (KD) ---
  { id: "medeniyet-ve-dusunce-kulubu", number: 16, title: "Medeniyet ve Düşünce Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "kultur-ve-yayincilik-kulubu", number: 17, title: "Kültür ve Yayıncılık Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "felsefe-ve-munazara-kulubu", number: 18, title: "Felsefe ve Münazara Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "dil-hitabet-ve-iletisim-kulubu", number: 19, title: "Dil, Hitabet ve İletişim Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "gezi-ve-turizm-kulubu", number: 20, title: "Gezi ve Turizm Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "kapsayici-yasam-kulubu", number: 21, title: "Kapsayıcı Yaşam Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "ahilik-ve-futuvvet-kulubu", number: 22, title: "Ahilik ve Fütüvvet Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "kutuphanecilik-kulubu", number: 23, title: "Kütüphanecilik Kulübü", theme: "kultur-dunyamiz", mandatory: false },
  { id: "yabanci-diller-kulubu", number: 24, title: "Yabancı Diller Kulübü", theme: "kultur-dunyamiz", mandatory: false },

  // --- Bilim (B) ---
  { id: "bilim-ve-teknoloji-kulubu", number: 25, title: "Bilim ve Teknoloji Kulübü", theme: "bilim", mandatory: false },
  { id: "yapay-zeka-kulubu", number: 26, title: "Yapay Zekâ Kulübü", theme: "bilim", mandatory: false },
  { id: "dijital-beceriler-kulubu", number: 27, title: "Dijital Beceriler Kulübü", theme: "bilim", mandatory: false },
  { id: "dijital-vatandaslik-ve-guvenli-internet-kulubu", number: 28, title: "Dijital Vatandaşlık ve Güvenli İnternet Kulübü", theme: "bilim", mandatory: false },
  { id: "medya-ve-bilgi-okuryazarligi-kulubu", number: 29, title: "Medya ve Bilgi Okuryazarlığı Kulübü", theme: "bilim", mandatory: false },
  { id: "matematik-kulubu", number: 30, title: "Matematik Kulübü", theme: "bilim", mandatory: false },
  { id: "proje-ve-arastirma-kulubu", number: 31, title: "Proje ve Araştırma Kulübü", theme: "bilim", mandatory: false },
  { id: "girisimcilik-ve-uretkenlik-kulubu", number: 32, title: "Girişimcilik ve Üretkenlik Kulübü", theme: "bilim", mandatory: false },
  { id: "havacilik-ve-uzay-kulubu", number: 33, title: "Havacılık ve Uzay Kulübü", theme: "bilim", mandatory: false },
  { id: "tasarim-ve-muhendislik-kulubu", number: 34, title: "Tasarım ve Mühendislik Kulübü", theme: "bilim", mandatory: false },
  { id: "sosyal-bilimler-kulubu", number: 35, title: "Sosyal Bilimler Kulübü", theme: "bilim", mandatory: false },

  // --- Sanat (S) ---
  { id: "edebiyat-ve-yazarlik-kulubu", number: 36, title: "Edebiyat ve Yazarlık Kulübü", theme: "sanat", mandatory: false },
  { id: "gorsel-sanatlar-kulubu", number: 37, title: "Görsel Sanatlar Kulübü", theme: "sanat", mandatory: false },
  { id: "dijital-sanatlar-kulubu", number: 38, title: "Dijital Sanatlar Kulübü", theme: "sanat", mandatory: false },
  { id: "fotografcilik-ve-film-kulubu", number: 39, title: "Fotoğrafçılık ve Film Kulübü", theme: "sanat", mandatory: false },
  { id: "muzik-kulubu", number: 40, title: "Müzik Kulübü", theme: "sanat", mandatory: false },
  { id: "sahne-sanatlari-kulubu", number: 41, title: "Sahne Sanatları Kulübü", theme: "sanat", mandatory: false },
  { id: "gelenekli-sanatlar-kulubu", number: 42, title: "Gelenekli Sanatlar Kulübü", theme: "sanat", mandatory: false },

  // --- Spor (SP) ---
  { id: "spor-kulubu", number: 43, title: "Spor (Bireysel ve Takım) Kulübü", theme: "spor", mandatory: false },
  { id: "ata-sporlari-kulubu", number: 44, title: "Ata Sporları Kulübü", theme: "spor", mandatory: false },
  { id: "halk-oyunlari-kulubu", number: 45, title: "Halk Oyunları Kulübü", theme: "spor", mandatory: false },
  { id: "izcilik-ve-doga-sporlari-kulubu", number: 46, title: "İzcilik ve Doğa Sporları Kulübü", theme: "spor", mandatory: false },
  { id: "akil-ve-zeka-oyunlari-kulubu", number: 47, title: "Akıl ve Zekâ Oyunları Kulübü", theme: "spor", mandatory: false },
  { id: "cocuk-oyunlari-kulubu", number: 48, title: "Çocuk Oyunları Kulübü", theme: "spor", mandatory: false },
];
export const officialDays=[
  {
    "id": 1,
    "title": "Uluslararası Temiz Hava Günü",
    "date": "7 Eylül",
    "months": [
      9
    ]
  },
  {
    "id": 2,
    "title": "Dünya İlk Yardım Günü",
    "date": "Eylül ayının ikinci cumartesi günü",
    "months": [
      9
    ]
  },
  {
    "id": 3,
    "title": "İlköğretim Haftası",
    "date": "Eylül ayının 3. haftası",
    "months": [
      9
    ]
  },
  {
    "id": 4,
    "title": "Öğrenciler Günü",
    "date": "İlköğretim Haftasının son günü",
    "months": [
      9
    ]
  },
  {
    "id": 5,
    "title": "Gaziler Günü",
    "date": "19 Eylül",
    "months": [
      9
    ]
  },
  {
    "id": 6,
    "title": "15 Temmuz Demokrasi ve Millî Birlik Günü",
    "date": "15 Temmuz; ders yılının başladığı ikinci hafta içerisinde anma programları uygulanır.",
    "months": [
      9,
      7
    ]
  },
  {
    "id": 7,
    "title": "Dünya Okul Sütü Günü",
    "date": "28 Eylül",
    "months": [
      9
    ]
  },
  {
    "id": 8,
    "title": "Disleksi Haftası",
    "date": "Ekim ayının ilk haftası",
    "months": [
      10
    ]
  },
  {
    "id": 9,
    "title": "Dünya Disleksi Günü",
    "date": "Ekim ayının ilk haftasının perşembe günü",
    "months": [
      10
    ]
  },
  {
    "id": 10,
    "title": "Mevlid-i Nebî Haftası",
    "date": "Diyanet İşleri Başkanlığınca belirlenecek haftada",
    "months": [
      0
    ]
  },
  {
    "id": 11,
    "title": "Hayvanları Koruma Günü",
    "date": "4 Ekim",
    "months": [
      10
    ]
  },
  {
    "id": 12,
    "title": "Ahilik Kültürü Haftası",
    "date": "8-12 Ekim",
    "months": [
      10
    ]
  },
  {
    "id": 13,
    "title": "Dünya Afet Azaltma Günü",
    "date": "13 Ekim",
    "months": [
      10
    ]
  },
  {
    "id": 14,
    "title": "Birleşmiş Milletler Günü",
    "date": "24 Ekim",
    "months": [
      10
    ]
  },
  {
    "id": 15,
    "title": "Cumhuriyet Bayramı",
    "date": "29 Ekim",
    "months": [
      10
    ]
  },
  {
    "id": 16,
    "title": "Kızılay Haftası",
    "date": "29 Ekim-4 Kasım",
    "months": [
      10,
      11
    ]
  },
  {
    "id": 17,
    "title": "Organ Bağışı ve Nakli Haftası",
    "date": "3-9 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 18,
    "title": "Lösemili Çocuklar Haftası",
    "date": "2-8 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 19,
    "title": "Atatürk Haftası",
    "date": "10-16 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 20,
    "title": "Dünya Diyabet Günü",
    "date": "14 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 21,
    "title": "Afet Eğitimi Hazırlık Günü",
    "date": "12 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 22,
    "title": "Dünya Felsefe Günü",
    "date": "20 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 23,
    "title": "Dünya Çocuk Hakları Günü",
    "date": "20 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 24,
    "title": "Ağız ve Diş Sağlığı Haftası",
    "date": "21-27 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 25,
    "title": "Öğretmenler Günü",
    "date": "24 Kasım",
    "months": [
      11
    ]
  },
  {
    "id": 26,
    "title": "Dünya Engelliler Günü",
    "date": "3 Aralık",
    "months": [
      12
    ]
  },
  {
    "id": 27,
    "title": "Dünya Madenciler Günü",
    "date": "4 Aralık",
    "months": [
      12
    ]
  },
  {
    "id": 28,
    "title": "Türk Kadınına Seçme ve Seçilme Hakkının Verilişi",
    "date": "5 Aralık",
    "months": [
      12
    ]
  },
  {
    "id": 29,
    "title": "Mevlana Haftası",
    "date": "07-17 Aralık",
    "months": [
      12
    ]
  },
  {
    "id": 30,
    "title": "İnsan Hakları ve Demokrasi Haftası",
    "date": "10 Aralık gününü içine alan hafta",
    "months": [
      12
    ]
  },
  {
    "id": 31,
    "title": "Tutum, Yatırım ve Türk Malları Haftası",
    "date": "12-18 Aralık",
    "months": [
      12
    ]
  },
  {
    "id": 32,
    "title": "Mehmet Akif Ersoy’u Anma Haftası",
    "date": "20-27 Aralık",
    "months": [
      12
    ]
  },
  {
    "id": 33,
    "title": "Enerji Tasarrufu Haftası",
    "date": "Ocak ayının 2. haftası",
    "months": [
      1
    ]
  },
  {
    "id": 34,
    "title": "Vergi Haftası",
    "date": "Şubat ayının son haftası",
    "months": [
      2
    ]
  },
  {
    "id": 35,
    "title": "Yeşilay Haftası",
    "date": "1 Mart gününü içine alan hafta",
    "months": [
      3
    ]
  },
  {
    "id": 36,
    "title": "Girişimcilik Haftası",
    "date": "Mart ayının ilk haftası",
    "months": [
      3
    ]
  },
  {
    "id": 37,
    "title": "Dünya Kadınlar Günü",
    "date": "8 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 38,
    "title": "Bilim ve Teknoloji Haftası",
    "date": "8-14 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 39,
    "title": "İstiklâl Marşı’nın Kabulü ve Mehmet Akif Ersoy’u Anma Günü",
    "date": "12 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 40,
    "title": "Tüketiciyi Koruma Haftası",
    "date": "15-21 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 41,
    "title": "Şehitler Günü",
    "date": "18 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 42,
    "title": "Yaşlılar Haftası",
    "date": "18-24 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 43,
    "title": "Türk Dünyası ve Toplulukları Haftası",
    "date": "21 Mart Nevruz gününü içine alan hafta",
    "months": [
      3
    ]
  },
  {
    "id": 44,
    "title": "Orman Haftası",
    "date": "21-26 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 45,
    "title": "Dünya Su Günü",
    "date": "22 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 46,
    "title": "Dünya Tiyatrolar Günü",
    "date": "27 Mart",
    "months": [
      3
    ]
  },
  {
    "id": 47,
    "title": "Kütüphaneler Haftası",
    "date": "Mart ayının son pazartesi gününü içine alan hafta",
    "months": [
      3
    ]
  },
  {
    "id": 48,
    "title": "Kanser Haftası",
    "date": "1-7 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 49,
    "title": "Dünya Otizm Farkındalık Günü",
    "date": "2 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 50,
    "title": "Kişisel Verileri Koruma Günü",
    "date": "7 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 51,
    "title": "Dünya Sağlık Günü / Dünya Sağlık Haftası",
    "date": "7-13 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 52,
    "title": "Turizm Haftası",
    "date": "15-22 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 53,
    "title": "Ulusal Egemenlik ve Çocuk Bayramı",
    "date": "23 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 54,
    "title": "26 Nisan Dünya Fikrî Mülkiyet Günü",
    "date": "26 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 55,
    "title": "Kût’ül Amâre Zaferi",
    "date": "29 Nisan",
    "months": [
      4
    ]
  },
  {
    "id": 56,
    "title": "Bilişim Haftası",
    "date": "Mayıs ayının ilk haftası",
    "months": [
      5
    ]
  },
  {
    "id": 57,
    "title": "Trafik ve İlkyardım Haftası",
    "date": "Mayıs ayının ilk haftası",
    "months": [
      5
    ]
  },
  {
    "id": 58,
    "title": "İş Sağlığı ve Güvenliği Haftası",
    "date": "4-10 Mayıs",
    "months": [
      5
    ]
  },
  {
    "id": 59,
    "title": "Vakıflar Haftası",
    "date": "Mayıs ayının 2. haftası",
    "months": [
      5
    ]
  },
  {
    "id": 60,
    "title": "Anneler Günü",
    "date": "Mayıs ayının 2 inci pazarı",
    "months": [
      5
    ]
  },
  {
    "id": 61,
    "title": "Engelliler Haftası",
    "date": "10-16 Mayıs",
    "months": [
      5
    ]
  },
  {
    "id": 62,
    "title": "Müzeler Haftası",
    "date": "18-24 Mayıs",
    "months": [
      5
    ]
  },
  {
    "id": 63,
    "title": "Atatürk’ü Anma ve Gençlik ve Spor Bayramı",
    "date": "19 Mayıs",
    "months": [
      5
    ]
  },
  {
    "id": 64,
    "title": "Etik Günü",
    "date": "25 Mayıs",
    "months": [
      5
    ]
  },
  {
    "id": 65,
    "title": "İstanbul’un Fethi",
    "date": "29 Mayıs",
    "months": [
      5
    ]
  },
  {
    "id": 66,
    "title": "Hayat Boyu Öğrenme Haftası",
    "date": "Haziran ayının ilk haftası",
    "months": [
      6
    ]
  },
  {
    "id": 67,
    "title": "Çevre ve İklim Değişikliği Haftası",
    "date": "Haziran ayının 2. haftası",
    "months": [
      6
    ]
  },
  {
    "id": 68,
    "title": "Babalar Günü",
    "date": "Haziran ayının 3 üncü pazarı",
    "months": [
      6
    ]
  },
  {
    "id": 69,
    "title": "Zafer Bayramı",
    "date": "30 Ağustos",
    "months": [
      8
    ]
  },
  {
    "id": 70,
    "title": "Mahallî Kurtuluş Günleri ve Atatürk Günleri ile Tarihî Günler",
    "date": "Gerçekleştiği tarihlerde",
    "months": [
      0
    ]
  }
];
