import {teacherTools} from "../evraklar/araclar/tool-catalog";
import BelgeMenusu from "../components/BelgeMenusu";
export default function Page(){return <BelgeMenusu title="Tören & Etkinlikler" icon="events" description="Belirli günleri takvimde bul; tören programı ve pano setini hazır olarak aç; kulüp ve gezi çalışmalarını yönet." items={[
 {group:"Günler ve haftalar",title:"Belirli Gün ve Haftalar Çizelgesi",description:"MEB EK-8’deki 70 gün ve hafta; aya veya ada göre incele.",href:"/torenler/belirli-gun-ve-haftalar",icon:"calendar"},
 {group:"Hazır programlar",title:"Kutlama ve Anma Programları",description:"Her gün için konuya özgü program akışı, sunucu metni, konuşma ve şiir önerisi.",href:"/torenler/kutlama-ve-torenler",icon:"flag"},
 {group:"Hazır programlar",title:"Belirli Gün ve Hafta Panoları",description:"Her gün için pano kartları, slogan ve öğrenci etkinliği.",href:"/torenler/panolar",icon:"board"},
 {group:"Kulüp ve gezi çalışmaları",title:"Sosyal Kulüp Dosyaları",description:"MEB EK-4’teki 52 kulüp için çalışma dosyaları.",href:"/evraklar/kulup-dosyalari",icon:"star"},
 {group:"Kulüp ve gezi çalışmaları",title:"Sosyal Kulüp Faaliyet Raporları",description:"Kulübü seçerek faaliyet raporu hazırla.",href:"/torenler/kulup-faaliyet-raporlari",icon:"chart"},
 {group:"Kulüp ve gezi çalışmaları",title:teacherTools["sosyal-etkinlik"].title,description:teacherTools["sosyal-etkinlik"].description,href:"/evraklar/araclar/sosyal-etkinlik",icon:"users"},
 {group:"Kulüp ve gezi çalışmaları",title:teacherTools["gezi"].title,description:teacherTools["gezi"].description,href:"/evraklar/araclar/gezi",icon:"map"},
]}/>;}
