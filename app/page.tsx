import Link from "./components/OriginLink";
import PageHeader from "./components/PageHeader";
import DailyDashboard from "./components/DailyDashboard";
import LiveClock from "./components/LiveClock";
import AppIcon from "./components/AppIcon";
import {getStudentCounts} from "./data/students";
import {classes,teacher} from "./data/school";
export default async function Home(){
 const {total}=await getStudentCounts();
 const actions=[{title:"Sınav oluştur",href:"/sinavlar/wizard",icon:"exam"},{title:"Evrak oluştur",href:"/evraklar",icon:"documents"},{title:"e-Okul işlemleri",href:"/e-okul",icon:"transfer"},{title:"Kitap & Okuma",href:`/siniflarim/${teacher.guidanceClassId}/kitaplar`,icon:"book"},{title:"Tören & Etkinlikler",href:"/torenler",icon:"events"},{title:"Planlama",href:"/planlama",icon:"plan"}];
 return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8"><PageHeader title="Ana Panel" icon="home" description="Derslerini, evraklarını ve sınıflarını tek yerden takip et." corner={<LiveClock compact/>}/>
 <section className="grid gap-4 sm:grid-cols-2">{[{title:"Sınıflarım",value:classes.length,detail:classes.map(c=>c.name).join(" • "),href:"/siniflarim",icon:"classes"},{title:"Öğrenciler",value:total??"—",detail:total===null?"Öğrenci sayısı yüklenemedi":"Kayıtlı öğrenciler",href:"/siniflarim",icon:"guidance"}].map(item=><Link key={item.title} href={item.href} className="ui-panel transition hover:shadow-md"><div className="flex justify-between"><AppIcon name={item.icon}/><strong className="text-3xl">{item.value}</strong></div><h2 className="mt-3 font-semibold">{item.title}</h2><p className="mt-1 text-sm text-slate-500">{item.detail}</p></Link>)}</section>
 <div className="grid gap-6 xl:grid-cols-3"><section className="ui-panel xl:col-span-2"><h2 className="text-lg font-bold">Raporlar ve çalışmalar</h2><p className="mt-1 mb-4 text-sm text-slate-500">İlgili çalışma alanına geç.</p><div className="space-y-3">{[{title:"Aylık Maarif raporları",href:"/maarif",icon:"book"},{title:"Rehberlik faaliyetleri",href:"/rehberlik",icon:"guidance"},{title:"Toplantılar ve teslim evrakları",href:"/evraklar",icon:"documents"}].map(item=><Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 font-semibold hover:bg-indigo-50"><AppIcon name={item.icon}/><span className="flex-1">{item.title}</span><AppIcon name="arrow"/></Link>)}</div></section>
 <section className="ui-panel"><h2 className="mb-4 text-lg font-bold">Hızlı İşlemler</h2><div className="grid grid-cols-2 gap-3">{actions.map(item=><Link key={item.href} href={item.href} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-sm font-semibold hover:bg-indigo-50"><AppIcon name={item.icon} className="h-7 w-7"/>{item.title}</Link>)}</div></section></div>
 <DailyDashboard/></main>;
}
