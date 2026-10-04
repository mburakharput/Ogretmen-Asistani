export type CalendarKind="school"|"break"|"public"|"religious";
export type CalendarEvent={id:string;title:string;start:string;end:string;kind:CalendarKind;note?:string};
export const verifiedSchoolYear="2026–2027";
export const calendarSources=[
 {title:"MEB çalışma takvimi",href:"https://www.meb.gov.tr/2026-2027-egitim-ogretim-yili-takvimi-aciklandi/haber/41057/tr"},
 {title:"Mersin İl MEM çalışma takvimi",href:"https://mersin.meb.gov.tr/www/mersin-il-milli-egitim-mudurlugu-2026-2027-ogretim-yili-orgun-ve-yaygin-egitim-kurumlari-calisma-takvimi/icerik/7234/tr"},
 {title:"Diyanet 2026 resmî tatilleri",href:"https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=158"},
 {title:"Diyanet 2027 resmî tatilleri",href:"https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=159"},
];
export const calendarEvents:CalendarEvent[]=[
 {id:"professional",title:"Öğretmenlerin mesleki çalışma başlangıcı",start:"2026-09-01",end:"2026-09-01",kind:"school"},
 {id:"adaptation",title:"Okul öncesi ve 1. sınıf uyum eğitimleri",start:"2026-09-07",end:"2026-09-11",kind:"school",note:"Bu tarih aralığı okul öncesi ve ilkokul 1. sınıflar içindir."},
 {id:"term1-start",title:"Birinci dönem başlangıcı",start:"2026-09-14",end:"2026-09-14",kind:"school"},
 {id:"oct-eve",title:"Cumhuriyet Bayramı — yarım gün",start:"2026-10-28",end:"2026-10-28",kind:"public",note:"Saat 13.00’ten itibaren tatil."},
 {id:"republic",title:"Cumhuriyet Bayramı",start:"2026-10-29",end:"2026-10-29",kind:"public"},
 {id:"break1",title:"Birinci dönem ara tatili",start:"2026-11-16",end:"2026-11-20",kind:"break"},
 {id:"newyear",title:"Yılbaşı",start:"2027-01-01",end:"2027-01-01",kind:"public"},
 {id:"term1-end",title:"Birinci dönem sonu",start:"2027-01-22",end:"2027-01-22",kind:"school"},
 {id:"semester",title:"Yarıyıl tatili",start:"2027-01-25",end:"2027-02-05",kind:"break"},
 {id:"term2-start",title:"İkinci dönem başlangıcı",start:"2027-02-08",end:"2027-02-08",kind:"school"},
 {id:"break2",title:"İkinci dönem ara tatili",start:"2027-03-08",end:"2027-03-12",kind:"break"},
 {id:"ramadan-eve",title:"Ramazan Bayramı arifesi — yarım gün",start:"2027-03-08",end:"2027-03-08",kind:"religious",note:"Saat 13.00’ten itibaren tatil."},
 {id:"ramadan1",title:"Ramazan Bayramı · 1. gün",start:"2027-03-09",end:"2027-03-09",kind:"religious"},
 {id:"ramadan2",title:"Ramazan Bayramı · 2. gün",start:"2027-03-10",end:"2027-03-10",kind:"religious"},
 {id:"ramadan3",title:"Ramazan Bayramı · 3. gün",start:"2027-03-11",end:"2027-03-11",kind:"religious"},
 {id:"children",title:"Ulusal Egemenlik ve Çocuk Bayramı",start:"2027-04-23",end:"2027-04-23",kind:"public"},
 {id:"labour",title:"Emek ve Dayanışma Günü",start:"2027-05-01",end:"2027-05-01",kind:"public"},
 {id:"sacrifice-eve",title:"Kurban Bayramı arifesi — yarım gün",start:"2027-05-15",end:"2027-05-15",kind:"religious",note:"Saat 13.00’ten itibaren tatil."},
 {id:"sacrifice1",title:"Kurban Bayramı · 1. gün",start:"2027-05-16",end:"2027-05-16",kind:"religious"},
 {id:"sacrifice2",title:"Kurban Bayramı · 2. gün",start:"2027-05-17",end:"2027-05-17",kind:"religious"},
 {id:"sacrifice3",title:"Kurban Bayramı · 3. gün",start:"2027-05-18",end:"2027-05-18",kind:"religious"},
 {id:"sacrifice4",title:"Kurban Bayramı · 4. gün",start:"2027-05-19",end:"2027-05-19",kind:"religious"},
 {id:"youth",title:"Atatürk’ü Anma ve Gençlik ve Spor Bayramı",start:"2027-05-19",end:"2027-05-19",kind:"public"},
 {id:"year-end",title:"Eğitim öğretim yılı sonu",start:"2027-06-25",end:"2027-06-25",kind:"school"},
 {id:"democracy",title:"Demokrasi ve Millî Birlik Günü",start:"2027-07-15",end:"2027-07-15",kind:"public"},
 {id:"victory",title:"Zafer Bayramı",start:"2027-08-30",end:"2027-08-30",kind:"public"},
];
export const kindLabels:Record<CalendarKind,string>={school:"MEB çalışma takvimi",break:"Ara / yarıyıl tatili",public:"Resmî tatil / millî bayram",religious:"Dinî bayram / arife"};
export function eventsOnDay(date:string){return calendarEvents.filter(event=>event.start<=date&&event.end>=date);}
export function formatCalendarDate(date:string){return new Date(date+"T12:00:00+03:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Istanbul"});}
