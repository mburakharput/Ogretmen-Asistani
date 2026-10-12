import {teacherTools} from "../evraklar/araclar/tool-catalog";
import BelgeMenusu from "../components/BelgeMenusu";
export default function Page(){return <BelgeMenusu title="Planlama" icon="plan" description="Türkçe dersinin yıllık kapsamını, haftalık ve günlük planlarını buradan yönet." items={[
 {group:"Yıllık kapsam",title:"Tüm yıl öğrenme çıktıları",description:"Hafta, tema, öğrenme çıktısı ve resmî süreç bileşenleri; haftalık notlar.",href:"/planlama/tum-yil",icon:"outcomes"},
 {group:"Yıllık kapsam",title:"Yıllık planlar",description:"Eğitim öğretim yılına göre Türkçe dersi yıllık planları.",href:"/planlama/yillik",icon:"plan"},
 {group:"Ders planları",title:"Haftalık planlar",description:"Haftanın dersleri, öğrenme çıktıları ve etkinlikleri.",href:"/planlama/haftalik",icon:"calendar"},
 {group:"Ders planları",title:"Günlük planlar",description:"Dersin işlenişi, etkinlikler ve değerlendirme çalışmaları.",href:"/planlama/gunluk",icon:"list"},
 {group:"Ders planları",title:"Plan dosyalarım",description:"Yüklediğiniz ders ve yıllık plan dosyaları.",href:"/planlama/dosya-arsivi",icon:"folder"},
 {group:"Destek ve ders dışı planlar",title:teacherTools["egzersiz"].title,description:teacherTools["egzersiz"].description,href:"/evraklar/araclar/egzersiz",icon:"clock"},
 {group:"Destek ve ders dışı planlar",title:teacherTools["bep"].title,description:teacherTools["bep"].description,href:"/evraklar/araclar/bep",icon:"guidance"},
 {group:"Destek ve ders dışı planlar",title:teacherTools["rehberlik-plani"].title,description:teacherTools["rehberlik-plani"].description,href:"/evraklar/araclar/rehberlik-plani",icon:"users"},
]}/>;}
