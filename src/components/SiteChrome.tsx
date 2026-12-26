"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { Providers } from "@/components/Providers";
import { NewYearPreloader, ScrollDrift, Snowfall } from "@/components/newyear";
import { YandexMetrika } from "@/components/analytics/YandexMetrika";
import { CookieNotice } from "@/components/analytics/CookieNotice";

/**
 * Всё, что нужно только покупателям: корзина, снег, cookie-плашка и Метрика.
 * В /admin ничего этого нет. Главное — нет Метрики: Вебвизор записывает экран,
 * и рабочие данные админки уходили бы в Яндекс.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname?.startsWith("/admin/")) return children;

  return (
    <>
      <Providers>
        {children}
        <YandexMetrika />
        <CookieNotice />
      </Providers>
      <Snowfall />
      <ScrollDrift />
      <NewYearPreloader />
      <Toaster position="bottom-center" theme="dark" richColors />
    </>
  );
}
