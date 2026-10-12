import BelgeMenusu from "../components/BelgeMenusu";

export default function EvraklarPage() {
  return (
    <BelgeMenusu
      title="Evrak Merkezi"
      icon="documents"
      description="Dilekçe, tutanak, toplantı ve teslim dosyalarını ihtiyacına göre hazırla; kayıtlı evraklarını aç."
      items={[
        {group:"Yazışma ve tutanak",title:"Öğretmen Dilekçeleri",description:"Hazır tür seçerek ayrıntılı dilekçe hazırlayın.",href:"/evraklar/araclar/dilekce",icon:"mail"},
        {group:"Yazışma ve tutanak",title:"Tespit ve teslim tutanakları",description:"Olay, tespit, açıklama, ekler ve imzaları düzenleyin.",href:"/evraklar/araclar/tutanak",icon:"pen"},
        {group:"Yazışma ve tutanak",title:"Öğrenci Tutanak & Dilekçe Formları",description:"Öğrenci seçerek dilekçe, tutanak, yardım ve takip formu hazırlayın.",href:"/evraklar/tutanak-dilekce",icon:"documents"},
        {group:"Toplantı ve teslim",title:"Zümre ve ŞÖK toplantıları",description:"Toplantı türünü ve katılımcıları seçerek başlayın.",href:"/evraklar/toplantilar",icon:"list"},
        {group:"Toplantı ve teslim",title:"Teslim dosyası",description:"Dönem sonu ve sene sonu istenen belgeleri bir araya getirin.",href:"/evraklar/teslim",icon:"folder"},
        {group:"Dosya ve kayıtlar",title:"Öğretmen dosyası kontrolü",description:"Belge durumlarını ve eksikleri takip edin.",href:"/evraklar/araclar/ogretmen-dosyasi",icon:"shield"},
        {group:"Dosya ve kayıtlar",title:"Kulüp Dosyaları",description:"Sosyal kulüple ilgili plan, faaliyet ve toplantı evrakları.",href:"/evraklar/kulup-dosyalari",icon:"star"},
        {group:"Dosya ve kayıtlar",title:"Belge dosyalarım",description:"Yüklediğiniz dilekçe, tutanak ve diğer evrak dosyalarını açın.",href:"/evraklar/dosya-arsivi",icon:"folder"},
        {group:"Dosya ve kayıtlar",title:"Kayıtlı evraklar",description:"Daha önce hesabınıza kaydettiğiniz evrakları açın ve düzenleyin.",href:"/evraklar/arsiv",icon:"bookmark"},
        {group:"Diğer araçlar ve raporlar",title:"Ayrıntılı evrak ve plan araçları",description:"Değerlendirme ölçeği, gezi, rehberlik ve diğer taslakların tam listesi.",href:"/evraklar/araclar",icon:"toolbox"},
        {group:"Diğer araçlar ve raporlar",title:"Aylık Maarif raporları",description:"Maarif Modeli bölümünü açın.",href:"/maarif",icon:"maarif"},
        {group:"Diğer araçlar ve raporlar",title:"Aylık rehberlik raporları",description:"Rehberlik dosyasındaki aylık raporları açın.",href:"/rehberlik/dosya",icon:"guidance"},
      ]}
    />
  );
}
