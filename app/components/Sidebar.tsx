"use client";
import { useRef } from "react";
import { useAccountProfile } from "./AccountProfile";
import { usePathname } from "next/navigation";
import AppIcon, { iconTone } from "./AppIcon";
import SignOutButton from "./SignOutButton";
import { matches, navGroups, type NavItem } from "./navigation";

export default function Sidebar() {
 const pathname = usePathname();
 const profile = useAccountProfile();
 const mobileMenu = useRef<HTMLDetailsElement>(null);
 const active = (href: string) => matches(pathname, href);
 const close = () => { if (mobileMenu.current) mobileMenu.current.open = false; };
 const entry = (item: NavItem, child = false) => {
  const on = active(item.href) && !(item.children ?? []).some(c => active(c.href));
  return <a key={item.href} href={item.href} aria-current={on ? "page" : undefined} onClick={close}
   className={`nav-item ${on ? "is-active" : ""} ${child ? "nav-child" : ""}`}>
   <span className="nav-icon" style={iconTone(item.icon)}><AppIcon name={item.icon} className="h-[18px] w-[18px]"/></span>
   <span className="min-w-0 flex-1">{item.label}</span>
   {on && <span className="nav-active-dot"/>}
  </a>;
 };
 const links = (mobile = false) => navGroups.map(group => <div key={group.title} className="mb-5" role="group" aria-label={group.title}>
  <p className="nav-group-title">{group.title}</p>
  <div className={mobile ? "grid gap-1 sm:grid-cols-2" : "space-y-1"}>
   {group.items.filter(item => !item.hidden).map(item => <div key={item.href} className={mobile ? "contents" : ""}>{entry(item)}{item.children && active(item.href) && item.children.map(c => entry(c, true))}</div>)}
   {group.title === "Hesabım" && pathname !== "/giris" && <SignOutButton/>}
  </div>
 </div>);
 // eslint-disable-next-line @next/next/no-html-link-for-pages -- full navigation reload is intentional; verified by desktop navigation regression.
 const brand = <a href="/" className="app-brand flex items-center gap-3">
  <span className="brand-mark"><AppIcon name="book" className="h-6 w-6"/></span>
  <span><span className="block text-base font-bold tracking-tight">Öğretmen Asistanı</span><span className="block text-xs text-slate-500">{profile.academicYear} · Birlikte daha kolay</span></span>
 </a>;
 return <>
  <header className="mobile-navigation mobile-sidebar lg:hidden">
   <div className="flex items-center justify-between gap-3">{brand}
    <details ref={mobileMenu} className="mobile-menu">
     <summary aria-label="Ana menüyü aç" className="mobile-menu-trigger"><AppIcon name="menu"/><span>Menü</span></summary>
     <nav aria-label="Mobil ana menü" className="mobile-menu-panel">{links(true)}</nav>
    </details>
   </div>
  </header>
  <aside className="app-sidebar desktop-sidebar hidden lg:flex">
   <div className="px-6 pb-7 pt-8">{brand}</div>
   <nav aria-label="Ana menü" className="min-h-0 flex-1 overflow-y-auto px-4">{links()}</nav>
   <div className="profile-card">
    <div className="profile-avatar">{profile.teacherName.trim().split(/\s+/).slice(0,2).map(word => word.charAt(0)).join("")}</div>
    <div className="min-w-0"><p className="text-sm font-semibold">{profile.teacherName}</p><p className="mt-1 text-xs text-slate-500">{profile.branch} Öğretmeni</p><p className="mt-1 text-xs text-slate-500">{profile.schoolName}</p></div>
   </div>
  </aside>
 </>;
}
