import DailyDashboard from '../components/DailyDashboard';
import PageHeader from '../components/PageHeader';
import Link from '../components/OriginLink';
import WorkCalendar from '../takvim/WorkCalendar';
export default function Page(){
 const month=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit'}).format(new Date());
 return <main className="mx-auto max-w-7xl space-y-5 p-4 md:p-6"><PageHeader title="Asistanım" icon="calendar" description="Derslerin, görevlerin ve notların kendi panonda." actions={<Link href="/" className="ui-button ui-button-secondary">← Ana panel</Link>}/><nav aria-label="Asistanım bölümleri" className="flex flex-wrap gap-2">{[['program','Ders programım'],['gorevler','Görevlerim'],['hatirlaticilar','Hatırlatıcılar'],['takvim','Takvim']].map(([id,title])=><a key={id} href={'#'+id} className="ui-button ui-button-secondary">{title}</a>)}</nav><DailyDashboard/><section id="takvim" className="ui-panel scroll-mt-24"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Çalışma takvimim</h2><Link href="/takvim" className="ui-button ui-button-secondary">Resmî takvim ve kaynaklar →</Link></div><WorkCalendar initialMonth={month}/></section></main>;
}
