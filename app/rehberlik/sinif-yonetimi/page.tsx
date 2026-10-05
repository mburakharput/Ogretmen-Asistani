import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import SectionMenu from "../../components/SectionMenu";
import {teacher,getClassById} from "../../data/school";

export default function Page(){
 const classId=teacher.guidanceClassId;
 const label=getClassById(classId)?.name ?? classId;
 return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
  <PageHeader title="Sınıf Yönetimi" icon="guidance" meta={`Rehberlik sınıfım · ${label}`} description="Rehberlik sınıfının öğrenci ve sınıf işlemlerine ulaş." actions={<ReturnLink fallbackHref="/rehberlik" className="ui-button ui-button-secondary">← Rehberlik & Sınıf Yönetimi</ReturnLink>}/>
  <SectionMenu label="Sınıf Yönetimi alt menüsü" groups={[{items:[
    {id:"class",title:"Sınıf işlemleri ve öğrenciler",description:`${label} sınıfının öğrenci listesi ve sınıfa ait işlem menüsü.`,href:`/siniflarim/${classId}`,icon:"classes"},
    {id:"books",title:"Kitap & Okuma",description:"Sınıf kitaplığı ve öğrencilerin okuma kayıtları.",href:`/siniflarim/${classId}/kitaplar`,icon:"book"},
    {id:"eokul",title:"e-Okul işlemleri",description:"Rehberlik sınıfının e-Okul işlem menüsü.",href:"/e-okul",icon:"transfer"},
  ]},{title:"Sınıf Yönetimi Evrakları",items:[
{id:"oturma",title:"Oturma Planı Oluştur",description:"5’li / 6’lı düzenler ve silüetli taslaklar.",href:"/rehberlik/sinif-yonetimi/oturma-plani",icon:"classes"},{id:"nobet",title:"Öğrenci Nöbet Listesi Oluştur",description:"Nöbetleri dağıt, düzenle ve Excel olarak indir.",href:"/rehberlik/sinif-yonetimi/nobet-cizelgesi",icon:"guidance"},{id:"odev",title:"Ödev Kontrol Çizelgesi",description:"Dört sınıfın ödev takibini hazırla.",href:"/rehberlik/sinif-yonetimi/odev-kontrol",icon:"documents"},{id:"veli-cizelge",title:"Veli Bilgileri Çizelgeleri",description:"Anne/baba bilgilerini asıl Word taslağına yerleştir.",href:"/rehberlik/sinif-yonetimi/veli-cizelgesi",icon:"guidance"},{id:"kitap-form",title:"Kitap Değerlendirme Formları",href:`/siniflarim/${classId}/kitaplar/degerlendirme`,icon:"book"},{id:"veliler",title:"Veli Bilgileri",href:"/rehberlik/sinif-yonetimi/veli-bilgileri",icon:"guidance"},{id:"gorev",title:"Sınıf Öğrenci Görev Dağılımı",href:"/rehberlik/sinif-yonetimi/gorev-dagilimi",icon:"documents"},{id:"devamsizlik",title:"Devamsızlık Evrakları",href:"/rehberlik/sinif-yonetimi/devamsizlik",icon:"documents"},{id:"veli",title:"Veli Görüşmesi ve Ziyaret Formları",href:"/evraklar/tutanak-dilekce/veli-gorusme",icon:"documents"},{id:"yardim",title:"Öğrenci Yardım Listeleri",href:"/evraklar/tutanak-dilekce",icon:"documents"}
  ]}]}/>
 </main>;
}
