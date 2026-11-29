import type { MetadataRoute } from "next";
import { getProducts, getServices } from "@/sanity/queries";
import { SITE_URL } from "@/lib/seo";

// Карта сайта пересобирается раз в час: новые товары из Sanity попадают в неё без деплоя
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, services] = await Promise.all([getProducts(), getServices()]);
  const now = new Date();

  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/catalog`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...products
      .filter((p) => p.id)
      .map((p) => ({
        url: `${SITE_URL}/catalog/${encodeURIComponent(p.id)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        ...(p.images[0] ? { images: [p.images[0]] } : {}),
      })),
    ...services
      .filter((s) => s.id)
      .map((s) => ({
        url: `${SITE_URL}/services/${encodeURIComponent(s.id)}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
  ];
}
