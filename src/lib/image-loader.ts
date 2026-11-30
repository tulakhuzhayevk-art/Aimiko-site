"use client";

/**
 * Загрузчик картинок для next/image.
 * Фото из Sanity ужимает и переводит в WebP/AVIF сам CDN Sanity (cdn.sanity.io),
 * а не наш сервер: раньше каждое фото готовилось на VPS по 2–4 секунды.
 * Локальные файлы из /public отдаются как есть.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://cdn.sanity.io/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality || 75));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    return url.toString();
  }
  // Локальные файлы: ширина в адресе нужна только чтобы srcset различал варианты
  return src.includes("?") ? src : `${src}?w=${width}`;
}
