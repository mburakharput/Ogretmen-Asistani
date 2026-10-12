import {teacherTools} from "./tool-catalog";
import type {ToolDocument} from "./tool-model";

const guides:Record<string,string>={
 outcomes:"Çıktı kodu ve adı → seçilen süreç bileşeni → hedeflenen öğrenci davranışı. Yıllık planla eşleşmesini kontrol edin.",
 performance:"Öğrencinin bağımsız yapabildiği görev: […]\nGörevin koşulları / kullanılan materyal: […]\nGözlem tarihi ve somut kanıt: […]",
 needs:"Gözlenen öğrenme ihtiyacı: […]\nÖncelik ve dayandığı gözlem: […]\nİhtiyaç duyulan destek: […]",
 adaptation:"İçerik / süre / yönerge / materyal uyarlaması: […]\nDestek alacak öğrenci veya grup: […]\nİzleme ölçütü: […]",
 assessment:"Çıktı / beceri: […]\nKullanılan araç ve uygulama tarihi: […]\nÖğrenci ürünü veya gözlem kanıtı: […]\nBulgu ve sonraki destek adımı: […]",
 methods:"Hazırlık ve ön bilgi: […]\nMetin / materyal üzerinden anlamlandırma: […]\nÖğrencinin üretimi: […]\nGeri bildirim ve değerlendirme: […]",
 skills:"Alan becerisi: […]\nKavramsal beceri ve eğilim: […]\nSosyal duygusal beceri / değer / okuryazarlık: […]\nBunları görünür kılan etkinlik ve kanıt: […]",
 themes:"Tema / içerik çerçevesi: […]\nYıllık plandaki hafta ve tarihler: […]\nGerçekte ele alınan kapsam: […]",
 support:"İhtiyaç ve dayandığı kanıt: […]\nGerçekleşen destek veya uyarlama: […]\nSorumlu ve tarih: […]\nGözlenen değişim / izleme: […]",
 enrichment:"Derinleştirme / araştırma görevi: […]\nÖğrencinin tercih ve üretim alanı: […]\nKaynak, ürün ve değerlendirme ölçütü: […]",
 schoolBased:"Okul / çevre ihtiyacı: […]\nİlgili dersler ve ortak etkinlik: […]\nTakvim, sorumlu, ürün ve kanıt: […]",
 goals:"Hedeflenen davranış: […]\nBaşlangıç durumu: […]\nBaşarı ölçütü ve hedef tarih: […]",
 coordination:"İş birliği yapılacak kişi / birim: […]\nOrtak çalışma ve görev paylaşımı: […]\nGörüşme / izleme takvimi: […]",
 safety:"Öğrenci sayımı ve gözetim görevlileri: […]\nUlaşım / alan güvenliği: […]\nİletişim ve acil durumda izlenecek okul düzenlemesi: […]",
 roles:"Görev / sorumlu: […]\nSeçim veya görevlendirme tarihi: […]\nYedek / iş birliği: […]",
 decisions:"Gündem / karar no: […]\nKarar ve gerekçesi: […]\nSorumlu, hedef tarih ve izleme kanıtı: […]",
 result:"Gerçekleşen çalışma ve tarih: […]\nKatılım ve ortaya çıkan ürün: […]\nKanıt, değerlendirme ve iyileştirme: […]",
 results:"Gerçekleşen çalışma: […]\nSomut bulgu / kanıt: […]\nHedefe ulaşma durumu ve sonraki adım: […]",
 next:"İhtiyaç / güçlük: […]\nPlanlanan önlem: […]\nSorumlu, tarih ve izleme ölçütü: […]",
 materials:"Materyal / kaynak adı ve bağlantısı: […]\nKullanım amacı: […]\nErişim veya uyarlama ihtiyacı: […]",
 family:"Görüşme konusu ve tarih: […]\nPaylaşılan bilgi / alınan görüş: […]\nOrtak destek adımı ve izleme: […]",
 observations:"Tarih ve bağlam: […]\nDoğrudan gözlenen durum: […]\nKanıt ve destek gereksinimi: […]",
 challenges:"Güçlük: […]\nDayanak / olası neden: […]\nUygulanan önlem ve sonuç: […]",
 literacy:"Söz varlığı / dil yapısı / okuryazarlık alanı: […]\nİlişkili çıktı ve metin bağlamı: […]\nEtkinlik, öğrenci ürünü ve gözlem: […]",
 values:"Değer / sosyal duygusal beceri: […]\nEtkinlikte gözlenebilecek davranış: […]\nGerçekleşen uygulama ve kanıt: […]",
};
/** Fills preparation prompts only: never invents participants, observations or results. */
export function preparedGuidance(d:ToolDocument):ToolDocument{
 if(["maarif-aylik","kutlama","pano"].includes(d.kind))return d;
 const fields={...d.fields};
 for(const f of teacherTools[d.kind].fields){
  if(fields[f.key]?.trim()||f.type!=="textarea"||["body","choice","parent","signers","poem","slogans"].includes(f.key))continue;
  fields[f.key]=guides[f.key]||`${f.label}: […]\nTarih / sorumlu: […]\nDayanak, kaynak veya izleme bilgisi: […]`;
 }
 return {...d,fields};
}

/** Exact old preparation prompts are editor help, never printable report content. */
export function reportContent(key:string,value:string):string{
 return value.replace(/\r\n/g,"\n").trim()===guides[key]?.trim()?"":value;
}
