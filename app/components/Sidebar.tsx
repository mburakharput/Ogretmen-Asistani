"use client";

import {useAccountProfile} from "./AccountProfile";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { icon: "🏠", label: "Ana Panel", href: "/" },
  { icon: "👨‍🎓", label: "Sınıflarım", href: "/siniflarim" },
  { icon: "📘", label: "Planlama", href: "/planlama" },
  { icon: "📝", label: "Sınav Merkezi", href: "/sinavlar" },
  { icon: "🧩", label: "E-Okul Merkezi", href: "/e-okul" },
  {
    icon: "🧭",
    label: "Rehberlik & Sınıf Yönetimi",
    href: "/rehberlik",
  },
  { icon: "🧠", label: "Maarif Modeli", href: "/maarif" },
  { icon: "📑", label: "Evrak Merkezi", href: "/evraklar" },
  { icon: "🇹🇷", label: "Tören & Etkinlikler", href: "/torenler" },
  { icon: "📅", label: "Takvim", href: "/takvim" },
  { icon: "⚙️", label: "Ayarlar", href: "/ayarlar" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const profile=useAccountProfile();

  return (
    <aside className="hidden min-h-screen w-72 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
      <div className="border-b border-slate-200 px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-xl text-white">
            🎓
          </div>

          <div>
            <h1 className="font-bold">Öğretmen Asistanı</h1>
            <p className="text-xs text-slate-500">{profile.academicYear}</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {menuItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                active
                  ? "bg-blue-50 font-semibold text-blue-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-5">
        <p className="text-sm font-semibold">{profile.branch} Öğretmeni · {profile.teacherName}</p>
        <p className="mt-1 text-xs text-slate-500">
          {profile.schoolName}
        </p>
      </div>
    </aside>
  );
}