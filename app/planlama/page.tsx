import BelgeMenusu from "../components/BelgeMenusu";
export default function Page(){return <BelgeMenusu title="Planlama" description="Türkçe dersinin yıllık, haftalık ve günlük planlarını buradan yönet." items={[
{title:"Yıllık planlar",description:"Eğitim öğretim yılına göre Türkçe dersi yıllık planları.",href:"/planlama/yillik"},
{title:"Haftalık planlar",description:"Haftanın dersleri, öğrenme çıktıları ve etkinlikleri.",href:"/planlama/haftalik"},
{title:"Günlük planlar",description:"Dersin işlenişi, etkinlikler ve değerlendirme çalışmaları.",href:"/planlama/gunluk"}
]}/>;}
