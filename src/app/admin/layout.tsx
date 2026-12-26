import type { Metadata, Viewport } from "next";
import { Golos_Text, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Toaster } from "sonner";
import "./admin.css";

const golos = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-golos", display: "swap" });
// Узкие жирные цифры, как на полочном ценнике
const price = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "cyrillic"], weight: "800", variable: "--font-price", display: "swap" });

export const metadata: Metadata = {
  title: { absolute: "Товары — админка Aimiko" },
  description: null,
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  openGraph: null,
  manifest: "/admin/app.webmanifest",
  icons: { icon: "/admin-icon-192.png", shortcut: "/admin-icon-192.png", apple: "/admin-icon-180.png" },
  appleWebApp: { capable: true, title: "Aimiko товары", statusBarStyle: "black" },
};

export const viewport: Viewport = { themeColor: "#0d0d0d" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`admin min-h-dvh ${golos.variable} ${price.variable}`}>
      {children}
      {/* Сверху: внизу уведомления закрывали бы кнопку «Сохранить» */}
      <Toaster position="top-center" theme="dark" richColors />
    </div>
  );
}
