"use client";
import { useRef } from "react";
import { useAccountProfile } from "./AccountProfile";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AppIcon from "./AppIcon";
import SignOutButton from "./SignOutButton";

const groups = [
 { title: "Çalışma alanım", items: [
  { icon: "home", label: "Ana Panel", href: "/" },
  { icon: "classes", label: "Sınıflarım", href: "/siniflarim" },
  { icon: "plan", label: "Planlama", href: "/planlama" },
  { icon: "exam", label: "Sınav Merkezi", href: "/sinavlar" },
  { icon: "transfer", label: "E-Okul Merkezi", href: "/e-okul" },
 ]},
 { title: "Raporlar ve etkinlikler", items: [
  { icon: "guidance", label: "Rehberlik & Sınıf Yönetimi", href: "/rehberlik" },
  { icon: "book", label: "Maarif Modeli", href: "/maarif" },
  { icon: "documents", label: "Evrak Merkezi", href: "/evraklar" },
  { icon: "events", label: "Tören & Etkinlikler", href: "/torenler" },
  { icon: "calendar", label: "Takvim", href: "/takvim" },
 ]},
 { title: "Hesabım", items: [{ icon: "settings", label: "Ayarlar", href: "/ayarlar" }]},
];

export default function Sidebar() {
 const pathname = usePathname();
 const profile = useAccountProfile();
 const mobileMenu = useRef<HTMLDetailsElement>(null);
 const active = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
 const links = (mobile = false) => groups.map(group => <div key={group.title} className="mb-5">
  <p className="nav-group-title">{group.title}</p>
  <div className={mobile ? "grid gap-1 sm:grid-cols-2" : "space-y-1"}>
   {group.items.map(item => <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined}
     onClick={() => { if (mobileMenu.current) mobileMenu.current.open = false; }}
     className={`nav-item ${active(item.href) ? "is-active" : ""}`}>
     <span className="nav-icon"><AppIcon name={item.icon}/></span>
     <span className="min-w-0 flex-1">{item.label}</span>
     {active(item.href) && <span className="nav-active-dot"/>}
   </Link>)}
   {group.title === "Hesabım" && pathname !== "/giris" && <SignOutButton/>}
  </div>
 </div>);
 const brand = <Link href="/" className="flex items-center gap-3">
  <span className="brand-mark"><AppIcon name="book" className="h-6 w-6"/></span>
  <span><span className="block text-base font-bold tracking-tight">Öğretmen Asistanı</span><span className="block text-xs text-slate-500">{profile.academicYear} · Birlikte daha kolay</span></span>
 </Link>;
 return <>
  <header className="mobile-navigation lg:hidden">
   <div className="flex items-center justify-between gap-3">{brand}
    <details ref={mobileMenu} className="mobile-menu">
     <summary aria-label="Ana menüyü aç" className="mobile-menu-trigger"><AppIcon name="menu"/><span>Menü</span></summary>
     <nav aria-label="Mobil ana menü" className="mobile-menu-panel">{links(true)}</nav>
    </details>
   </div>
  </header>
  <aside className="app-sidebar hidden lg:flex">
   <div className="px-6 pb-7 pt-8">{brand}</div>
   <nav aria-label="Ana menü" className="min-h-0 flex-1 overflow-y-auto px-4">{links()}</nav>
   <div className="profile-card">
    <div className="profile-avatar">{profile.teacherName.trim().split(/\s+/).slice(0,2).map(word => word.charAt(0)).join("")}</div>
    <div className="min-w-0"><p className="text-sm font-semibold">{profile.teacherName}</p><p className="mt-1 text-xs text-slate-500">{profile.branch} Öğretmeni</p><p className="mt-1 text-xs text-slate-500">{profile.schoolName}</p></div>
   </div>
  </aside>
 </>;
}
