import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: { absolute: "Товары — админка Aimiko" },
  description: null,
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  openGraph: null,
  manifest: "/admin/app.webmanifest",
  appleWebApp: { capable: true, title: "Aimiko товары", statusBarStyle: "black" },
};

export const viewport: Viewport = { themeColor: "#0d0d0d" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      {children}
      {/* Сверху: внизу уведомления закрывали бы кнопку «Сохранить» */}
      <Toaster position="top-center" theme="dark" richColors />
    </div>
  );
}
