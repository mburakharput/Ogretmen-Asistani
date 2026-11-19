import {AccountProfileProvider} from "./components/AccountProfile";
import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "./components/Sidebar";

export const metadata: Metadata = {
  title: "Öğretmen Asistanı",
  description: "Öğretmenler için akıllı çalışma ve yönetim sistemi",
  icons: {icon: "/ogretmen-asistani-icon.png", apple: "/ogretmen-asistani-icon.png"},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body><AccountProfileProvider>
        <div className="app-shell min-h-screen text-slate-900">
          <div className="flex min-h-screen flex-col lg:flex-row">
            <Sidebar />

            <div className="min-w-0 flex-1">
              {children}
            </div>
          </div>
        </div>
      </AccountProfileProvider></body>
    </html>
  );
}