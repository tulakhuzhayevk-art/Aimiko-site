import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Toaster } from "sonner";
import { NewYearPreloader, ScrollDrift, Snowfall, newYearHeadScript } from "@/components/newyear";
import { YandexMetrika } from "@/components/analytics/YandexMetrika";
import { CookieNotice } from "@/components/analytics/CookieNotice";

// Фирменный шрифт с кириллицей. next/font скачивает его при сборке и отдаёт с нашего сайта
const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aimiko.ru"),
  title: {
    default: "Aimiko — Оптовые цены на электротранспорт",
    template: "%s | Aimiko",
  },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Aimiko",
    locale: "ru_RU",
    url: "/",
    title: "Aimiko — Оптовые цены на электротранспорт",
    description:
      "Электровелосипеды, электросамокаты, аккумуляторы EVE, DMEGC, BMS DALY. Опт и розница. Самовывоз в Москве, доставка по России и СНГ.",
    images: [{ url: "/hero-poster.jpg", alt: "Aimiko M1 Pro" }],
  },
  description:
    "Электровелосипеды, электросамокаты, аккумуляторы EVE, DMEGC, BMC DALY. Опт и розница. Самовывоз в Москве, доставка по России и СНГ.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/apple-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Aimiko",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#00FF99",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
        {/* Новогодний сезон: выполняется до отрисовки, чтобы ничего не мелькало */}
        <script dangerouslySetInnerHTML={{ __html: newYearHeadScript }} />
      </head>
      <body className={onest.variable}>
        <Providers>
          {children}
          <YandexMetrika />
          <CookieNotice />
        </Providers>
        <Snowfall />
        <ScrollDrift />
        <NewYearPreloader />
        <Toaster position="bottom-center" theme="dark" richColors />
      </body>
    </html>
  );
}