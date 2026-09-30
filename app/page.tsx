const menuItems = [
  ["🏠", "Ana Panel"],
  ["👨‍🎓", "Sınıflarım"],
  ["📘", "Planlama"],
  ["📝", "Sınav Merkezi"],
  ["🧩", "E-Okul Merkezi"],
  ["🧭", "Rehberlik & Sınıf Yönetimi"],
  ["🧠", "Maarif Modeli"],
  ["📑", "Evrak Merkezi"],
  ["🇹🇷", "Tören & Etkinlikler"],
  ["📅", "Takvim"],
  ["⚙️", "Ayarlar"],
];

const classes = [
  { name: "5/A", students: 30, info: "Türkçe" },
  { name: "5/B", students: 29, info: "Türkçe" },
  { name: "5/C", students: 31, info: "Türkçe" },
  { name: "5/D", students: 30, info: "Türkçe • Rehberlik" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">

        {/* SOL MENÜ */}
        <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
          <div className="border-b border-slate-200 px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-xl text-white">
                🎓
              </div>
              <div>
                <h1 className="font-bold">Öğretmen Asistanı</h1>
                <p className="text-xs text-slate-500">2026–2027</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            {menuItems.map(([icon, label], index) => (
              <button
                key={label}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                  index === 0
                    ? "bg-blue-50 font-semibold text-blue-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span className="text-lg">{icon}</span>
                {label}
              </button>
            ))}
          </nav>

          <div className="border-t border-slate-200 p-5">
            <p className="text-sm font-semibold">Türkçe Öğretmeni</p>
            <p className="mt-1 text-xs text-slate-500">
              Karacailyas Ortaokulu
            </p>
          </div>
        </aside>

        {/* ANA İÇERİK */}
        <main className="min-w-0 flex-1">
          <header className="border-b border-slate-200 bg-white px-5 py-4 md:px-8">
            <div className="mx-auto flex max-w-7xl items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">30 Eylül 2026</p>
                <h2 className="text-xl font-bold">İyi akşamlar 👋</h2>
              </div>

              <button className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-slate-50">
                + Hızlı Ekle
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">

            {/* BAŞLIK */}
            <section>
              <h2 className="text-3xl font-bold tracking-tight">
                Bugün & Bu Ay
              </h2>
              <p className="mt-2 text-slate-500">
                Derslerini, evraklarını ve yaklaşan işlerini tek yerden takip et.
              </p>
            </section>

            {/* ÖZET KARTLARI */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon="📚"
                title="Sınıflarım"
                value="4"
                detail="5/A • 5/B • 5/C • 5/D"
              />
              <StatCard
                icon="👨‍🎓"
                title="Öğrenciler"
                value="120"
                detail="Demo öğrenci verisi"
              />
              <StatCard
                icon="📋"
                title="Bekleyen İş"
                value="3"
                detail="Bu ay tamamlanacak"
              />
              <StatCard
                icon="📝"
                title="Yaklaşan Sınav"
                value="1"
                detail="Sınav Merkezi"
              />
            </section>

            <div className="grid gap-6 xl:grid-cols-3">

              {/* YAPILACAKLAR */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold">Bu Ay</h3>
                    <p className="text-sm text-slate-500">
                      Öncelikli işler ve hatırlatmalar
                    </p>
                  </div>
                  <button className="text-sm font-semibold text-blue-600">
                    Tümünü Gör
                  </button>
                </div>

                <div className="space-y-3">
                  <Task
                    color="red"
                    title="Eylül Maarif faaliyetlerini kontrol et"
                    detail="Ayı kapatmadan önce"
                    tag="Maarif"
                  />
                  <Task
                    color="amber"
                    title="5/D rehberlik etkinliğini kaydet"
                    detail="Rehberlik sınıfı"
                    tag="Rehberlik"
                  />
                  <Task
                    color="blue"
                    title="29 Ekim program hazırlığını başlat"
                    detail="Yaklaşan belirli gün"
                    tag="Tören"
                  />
                </div>

                <button className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800">
                  Ayı Kapat
                </button>
              </section>

              {/* HIZLI İŞLEMLER */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">Hızlı İşlemler</h3>
                <p className="mb-5 text-sm text-slate-500">
                  Sık kullanılan araçlar
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <QuickAction icon="📝" text="Sınav Oluştur" />
                  <QuickAction icon="🎲" text="Etkinlik Öner" />
                  <QuickAction icon="📑" text="Evrak Oluştur" />
                  <QuickAction icon="🧩" text="E-Okul" />
                  <QuickAction icon="🪑" text="Oturma Planı" />
                  <QuickAction icon="📚" text="Kitaplık" />
                </div>
              </section>
            </div>

            {/* SINIFLAR */}
            <section>
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <h3 className="text-xl font-bold">Sınıflarım</h3>
                  <p className="text-sm text-slate-500">
                    2026–2027 eğitim öğretim yılı
                  </p>
                </div>
                <button className="text-sm font-semibold text-blue-600">
                  Tüm sınıflar
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {classes.map((item) => (
                  <div
                    key={item.name}
                    className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-700">
                        {item.name}
                      </div>

                      {item.name === "5/D" && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Rehberlik
                        </span>
                      )}
                    </div>

                    <h4 className="mt-5 font-bold">{item.name} Sınıfı</h4>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.students} öğrenci
                    </p>
                    <p className="mt-3 text-xs font-medium text-slate-400">
                      {item.info}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* GELİŞTİRME NOTU */}
            <section className="rounded-2xl border border-dashed border-blue-300 bg-blue-50 p-5">
              <p className="font-semibold text-blue-900">
                🚀 Öğretmen Asistanı v0.1
              </p>
              <p className="mt-1 text-sm text-blue-700">
                İlk geliştirme sürümü çalışıyor. Şimdilik demo verileri
                kullanıyoruz.
              </p>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  title,
  value,
  detail,
}: {
  icon: string;
  title: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-xl">
          {icon}
        </div>
        <span className="text-2xl font-bold">{value}</span>
      </div>
      <p className="mt-4 font-semibold">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

function Task({
  color,
  title,
  detail,
  tag,
}: {
  color: "red" | "amber" | "blue";
  title: string;
  detail: string;
  tag: string;
}) {
  const colors = {
    red: "bg-red-500",
    amber: "bg-amber-500",
    blue: "bg-blue-500",
  };

  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
      <span className={`h-3 w-3 shrink-0 rounded-full ${colors[color]}`} />

      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-slate-500">{detail}</p>
      </div>

      <span className="hidden rounded-lg bg-white px-3 py-1 text-xs font-medium text-slate-500 sm:block">
        {tag}
      </span>
    </div>
  );
}

function QuickAction({
  icon,
  text,
}: {
  icon: string;
  text: string;
}) {
  return (
    <button className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-sm font-semibold transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700">
      <span className="text-2xl">{icon}</span>
      {text}
    </button>
  );
}