"use client";
import {useParams} from "next/navigation";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import SectionMenu,{type SectionMenuGroup} from "../../components/SectionMenu";
import {getClassById} from "../../data/school";
export default function SinifAltMenu({section}:{section:"students"|"analysis"|"books"|"exams"}){
 const {classId}=useParams<{classId:string}>(),schoolClass=getClassById(classId),base=`/siniflarim/${classId}`;
 if(!schoolClass)return <main className="p-8">Sınıf bulunamadı.</main>;
 const titles={students:"Öğrenciler",analysis:"Başarı Analizi",books:"Kitap & Okuma",exams:"Sınavlar"};
 let groups:SectionMenuGroup[]=[];
 if(section==="students"){
  groups=[{title:"Öğrenci işlemleri",items:[
   {id:"list",title:"Öğrenci listesi",description:"Öğrenci bilgilerini aç, düzenle ve yönet.",href:base+"/ogrenciler/liste",icon:"classes"},
   {id:"add",title:"Öğrenci ekle",description:"Sınıfa yeni öğrenci kaydet.",href:base+"/ekle",icon:"classes"},
   {id:"import",title:"Excel’den öğrenci aktar",description:"Öğrenci listesini dosyadan yükle.",href:base+"/aktar",icon:"transfer"},
  ]}];
  groups[0].items.push({id:"homework-class",title:"Ödev Kontrolü",href:"/sinif-taslaklar/odev-kontrol?sinif="+classId,icon:"documents"});if(schoolClass.guidance)groups.push({title:"Rehberlik ve sınıf yönetimi",items:[
   {id:"guidance",title:"Sınıf yönetimi",description:"Rehberlik sınıfına ait çalışma alanını aç.",href:"/rehberlik/sinif-yonetimi",icon:"guidance"},
   {id:"file",title:"Rehberlik dosyası",description:"Plan ve rapor menüsünü aç.",href:"/rehberlik/dosya",icon:"documents"},
   {id:"seating",title:"Oturma Planı",href:"/rehberlik/sinif-yonetimi/oturma-plani",icon:"classes"},{id:"duty",title:"Nöbet Listesi",href:"/rehberlik/sinif-yonetimi/nobet-cizelgesi",icon:"guidance"},{id:"parents-table",title:"Veli Bilgileri Çizelgesi",href:"/rehberlik/sinif-yonetimi/veli-cizelgesi",icon:"guidance"},{id:"karne-gorusleri",title:"Karne Görüşleri",description:"Güncel puan ve gözlemlerden dönemlik öğretmen görüşü önerileri.",href:`/e-okul/karne-gorusleri?sinif=${encodeURIComponent(classId)}`,icon:"transfer"},{id:"gelisim-duzeyleri",title:"Gelişim Düzeyleri",description:"Tema ve çıktı analizinden öneri al veya kendin değerlendir; e-Okul’a işle.",href:`/e-okul/gelisim-duzeyleri?sinif=${encodeURIComponent(classId)}`,icon:"transfer"},{id:"veli-gorusmeleri",title:"Veli Görüşmesi ve Ziyaret Formları",description:"Veli görüşme tutanağı, ev ziyareti ve veliye ulaşamama belgeleri.",href:"/evraklar/tutanak-dilekce/veli-gorusme",icon:"documents"},
  ]});
 }
 if(section==="analysis")groups=[{items:[
  {id:"results",title:"Sınıf ve kazanım analizi",description:"Bu sınıfın kayıtlı sınavlarını ve kazanım sonuçlarını incele.",href:base+"/basari-analizi/sonuclar",icon:"exam"},
  {id:"student",title:"Öğrenci bazında sonuçlar",description:"Listeden öğrenciyi seçerek bireysel sonuçlarını aç.",href:base+"/ogrenciler/liste",icon:"classes"},
 ]}];
 if(section==="books")groups=[{title:"Kitaplık ve okuma",items:[
  {id:"library",title:"Sınıf kitaplığı",description:"Kitapları, kayıtları ve sınıf kitaplığını yönet.",href:base+"/kitaplar/kitaplik",icon:"book"},
  {id:"reading",title:"Okuma özeti ve öğrenci takibi",description:"Okunan kitapları, sayfaları ve öğrenci durumlarını gör.",href:base+"/kitaplar/okuma-ozeti",icon:"book"},
  {id:"distribute",title:"Kitap dağıtımı",description:"Öğrencilere kitap dağıtımını yönet.",href:base+"/kitaplar/kitaplik/dagit",icon:"classes"},
  {id:"book-forms",title:"Kitap Değerlendirme Formları",description:"Okuma dosyası, özet, olay ve öğretmen değerlendirme formları.",href:base+"/kitaplar/degerlendirme",icon:"book"},{id:"tracking",title:"Okuma durumlarını güncelle",description:"Dağıtılan kitapların okuma durumlarını takip et.",href:base+"/kitaplar/kitaplik/oku",icon:"book"},
{id:"book-period",title:"Dönem Kitap Dosyaları ve Değerlendirme",description:"Öğrencilerin dönem boyunca okudukları kitapları, doldurdukları formları ve öğretmen değerlendirmelerini yönet.",href:base+"/kitaplar/degerlendirme/donem",icon:"book"}, 
]},{title:"e-Okul aktarımı",items:[
  {id:"library-export",title:"Kitaplığı e-Okul’a aktar",href:base+"/kitaplar/eokul?bolum=library",icon:"transfer"},
  {id:"reading-export",title:"Okunan kitapları e-Okul’a aktar",href:base+"/kitaplar/eokul?bolum=reading",icon:"transfer"},
 ]}];
 if(section==="exams")groups=[{title:"Sınav merkezi",items:[
  {id:"prepare",title:"Sınav hazırla",description:"Sınav merkezini aç; hazırlama ekranında bu sınıfı seç.",href:`/sinavlar/wizard?sinif=${encodeURIComponent(classId)}`,icon:"exam"},
  {id:"saved",title:"Kayıtlı sınavlar",description:"Sınav merkezindeki kayıtlı sınavlarını aç.",href:`/sinavlar/exams?sinif=${encodeURIComponent(classId)}`,icon:"documents"},
  {id:"grades",title:"Puan girişi ve analiz",description:"İşlem yapacağın sınıfın sınavını seçerek puan gir.",href:`/sinavlar/grades?sinif=${encodeURIComponent(classId)}`,icon:"exam"},
  {id:"class-results",title:"Bu sınıfın sınav sonuçları",description:"Yalnız bu sınıfa ait sonuçları incele.",href:base+"/basari-analizi/sonuclar",icon:"exam"},
 ]},{title:"e-Okul not ve tarih aktarımı",items:[
  {id:"eokul-sync",title:"Not ve sınav tarihi aktarımı",description:"Sınav notlarını ve proje tarihlerini e-Okul ile iki yönde aktar; ilgili sınıf otomatik seçilir.",href:`/e-okul/esitle?sinif=${encodeURIComponent(classId)}`,icon:"transfer"},
  {id:"eokul-grades",title:"Hızlı ders notu girişi",description:"Yazılı, dinleme ve konuşma puanlarını hazırla; e-Okul’a aktar.",href:`/e-okul/not-girisi?sinif=${encodeURIComponent(classId)}`,icon:"transfer"},
  {id:"eokul-activity",title:"Ders etkinliğine katılım",description:"Değerlendirme ölçeği ve üç katılım puanını e-Okul’a işle.",href:`/e-okul/ders-ici-etkinlik?sinif=${encodeURIComponent(classId)}`,icon:"transfer"},
 ]}];
 return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8"><PageHeader title={`${schoolClass.name} · ${titles[section]}`} icon={section==="books"?"book":section==="students"?"classes":"exam"} description="Yapmak istediğin işlemi seç." actions={<ReturnLink fallbackHref={base} className="ui-button ui-button-secondary">← Sınıfa dön</ReturnLink>}/><SectionMenu groups={groups} label={titles[section]+" alt menüsü"}/></main>;
}
