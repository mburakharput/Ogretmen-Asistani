import Link from "./components/OriginLink";
import PageHeader from "./components/PageHeader";
import LiveClock from "./components/LiveClock";
import AppIcon from "./components/AppIcon";
import HomeSearch from "./components/HomeSearch";
import { getStudentCounts } from "./data/students";
import { classes } from "./data/school";

export default async function Home() {
  const { total } = await getStudentCounts();
  const actions = [
    { title: "Dilekçe yaz", href: "/evraklar/araclar/dilekce", icon: "mail" },
    { title: "Tutanak hazırla", href: "/evraklar/araclar/tutanak", icon: "pen" },
    { title: "Sınav hazırla", href: "/sinavlar/islenen-ciktilar", icon: "exam" },
    { title: "Dinleme sınavı", href: "/dinleme-sinavi", icon: "guidance" },
    { title: "Tören & Pano", href: "/torenler", icon: "flag" },
    { title: "Planlama", href: "/planlama", icon: "plan" },
    { title: "Denetim Dosyası", href: "/maarif/denetim-dosyasi", icon: "documents" },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-4 p-4 md:p-5 home-dashboard">
      <PageHeader
        title="Ana Panel"
        icon="home"
        description="Derslerini, hazır taslaklarını ve sınıflarını tek yerden bul ve kullan."
        corner={<LiveClock compact />}
      />

      <HomeSearch />

      <section className="grid gap-4 sm:grid-cols-2">
        {[
          { title: "Sınıflarım", value: classes.length, detail: classes.map((c) => c.name).join(" • "), href: "/siniflarim", icon: "classes" },
          { title: "Öğrenciler", value: total ?? "—", detail: total === null ? "Öğrenci sayısı yüklenemedi" : "Yerel veritabanında kayıtlı", href: "/siniflarim", icon: "guidance" },
        ].map((item) => (
          <Link key={item.title} href={item.href} className="ui-panel flex items-center gap-3 transition hover:shadow-md">
            <AppIcon name={item.icon} />
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">{item.title}</h2>
              <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
            </div>
            <strong className="text-2xl">{item.value}</strong>
          </Link>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="ui-panel lg:col-span-2">
          <h2 className="text-lg font-bold">Hazır taslaklar ve çalışmalar</h2>
          <p className="mt-1 mb-2 text-sm text-slate-500">48 dilekçe, 15 tutanak, 70 tören programı ve 70 pano hazır.</p>
          <div className="space-y-2">
            {[
              { title: "Aylık Maarif raporları", href: "/maarif", icon: "maarif" },
              { title: "Rehberlik faaliyetleri", href: "/rehberlik", icon: "guidance" },
              { title: "Toplantılar ve teslim evrakları", href: "/evraklar", icon: "documents" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm font-semibold hover:bg-indigo-50">
                <AppIcon name={item.icon} />
                <span className="flex-1">{item.title}</span>
                <AppIcon name="arrow" />
              </Link>
            ))}
          </div>
        </section>

        <section className="ui-panel">
          <h2 className="mb-2 text-lg font-bold">Hızlı İşlemler</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {actions.map((item) => (
              <Link key={item.href} href={item.href} className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-sm font-semibold hover:bg-indigo-50">
                <AppIcon name={item.icon} className="h-5 w-5" />
                {item.title}
              </Link>
            ))}
          </div>
        </section>
      </div>

      <Link href="/asistanim" className="ui-panel flex items-center gap-4 border-indigo-200 bg-indigo-50">
        <AppIcon name="calendar" />
        <div className="flex-1">
          <h2 className="text-xl font-bold">Asistanım</h2>
          <p className="mt-1 text-sm">Bugünkü dersler, programım, nöbetim, görevlerim ve hatırlatıcılarım</p>
        </div>
        <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
