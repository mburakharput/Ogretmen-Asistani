"use client";
import { usePathname } from "next/navigation";
import { locate } from "./navigation";
export default function NavGroupLabel() {
 const place = locate(usePathname());
 return <>{place ? `${place.group} · ${place.label}` : "Öğretmen çalışma alanı"}</>;
}
