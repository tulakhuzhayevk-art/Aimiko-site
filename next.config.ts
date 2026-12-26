import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/**
 * Политика безопасности содержимого: откуда страница может грузить скрипты, картинки и данные.
 * - Sanity: фото (cdn.sanity.io) и данные каталога (03olwsys.apicdn/api.sanity.io);
 * - Яндекс Метрика и Вебвизор: mc.yandex.ru / mc.yandex.com / yastatic.net;
 * - 'unsafe-inline' для скриптов нужен встроенным скриптам Next.js и скрипту сезона в <head>.
 * В режиме разработки не применяется (мешает горячей перезагрузке).
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://mc.yandex.ru https://mc.yandex.com https://yastatic.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://mc.yandex.ru https://mc.yandex.com",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self' https://03olwsys.apicdn.sanity.io https://03olwsys.api.sanity.io https://mc.yandex.ru https://mc.yandex.com wss://mc.yandex.ru wss://mc.yandex.com",
  "frame-src https://mc.yandex.ru https://mc.yandex.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Не сообщать в заголовках, на чём сделан сайт
  poweredByHeader: false,
  images: {
    // Фото из Sanity готовит CDN Sanity, а не наш сервер (см. src/lib/image-loader.ts)
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "apicdn.sanity.io" },
    ],
  },
  // Две услуги раньше лежали в каталоге как товары
  async redirects() {
    return ["polnyi-remont-besplatno-krome-motora", "proverka-akkumulyatora"].map((id) => ({
      source: `/catalog/${id}`,
      destination: `/services/${id}`,
      permanent: false,
    }));
  },
  async headers() {
    if (!isProd) return [];
    return [
      { source: "/:path*", headers: securityHeaders },
      // Админка не попадает в поиск
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Ответы API заказа не кэшируются нигде
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
