import type { NextConfig } from "next";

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
};

export default nextConfig;
